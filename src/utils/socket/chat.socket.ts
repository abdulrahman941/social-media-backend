import { Types } from "mongoose";
import { HUserDocument, UserModel } from "../../Database/models/user.model";
import { BadRequestException, ForbiddenException, NotFoundException } from "../Response/error.response";
import { ConversationModel } from "../../Database/models/conversation.model";
import { Server } from "socket.io";
import { AuthedSocket } from "./socket.service";
import { handleEvent } from "./socket.helper";
import * as validators from "../../module/chat/chat.validation";
import { MessageModel } from "../../Database/models/message.model";
import { isUserOnline } from "./connected.user";

const getChatPartner = async (me: HUserDocument, otherId: string): Promise<HUserDocument> => {
  if (otherId === me._id.toString()) throw new BadRequestException("you cannot chat wiith yourself");
  const other = await UserModel.findById(otherId);
  if (!other) throw new NotFoundException("user not found");
  const iBlockedHim = me.blockedusers?.some((id) => id.equals(other._id));
  const heBlockedMe = other.blockedusers?.some((id) => id.equals(me._id));
  if (iBlockedHim || heBlockedMe) throw new ForbiddenException("you cannot message this user");
  if (!me.friends?.some((id) => id.equals(other._id))) throw new ForbiddenException("you can only chats with friends");
  return other;
};

const findOrCreateConversation = async (userA: Types.ObjectId, userB: Types.ObjectId) => {
  const existing = await ConversationModel.findOne({
    participants: { $all: [userA, userB] },
  });
  if (existing) return existing;

  const conversation = await ConversationModel.create({
    participants: [userA, userB],
  });
  return conversation;
};

export const registerChatEvents = (io: Server, socket: AuthedSocket): void => {
  const user = socket.user!;
  const userId = user?._id.toString();

  socket.on(
    "sendMessage",
    handleEvent(socket, "sendMessage", validators.sendMessageSchema, async (data) => {
      const reciver = await getChatPartner(user, data.to);
      const conversation = await findOrCreateConversation(user._id, reciver._id);
      const message = await MessageModel.create({
        conversationId: conversation._id,
        senderId: user._id,
        recievirId: reciver._id,
        content: data.content,
      });
      await ConversationModel.updateOne(
        { _id: conversation._id },
        { lastMessage: message.content, lastMessageAt: message.createdAt, lastMessageBy: user._id },
      );
      const payload = {
        _id: message._id,
        conversationId: conversation._id,
        content: message.content,
        createdAt: message.createdAt,
        receiverId: reciver._id,
        reciverId: reciver._id,
        sender: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
        },
      };
      io.to(data.to).emit("newMessage", payload);
      io.to(userId).emit("messageSent", {
        ...payload,
        delivered: isUserOnline(data.to),
        deliverd: isUserOnline(data.to),
      });
    }),
  );

  socket.on(
    "typing",
    handleEvent(socket, "typing", validators.typingSchema, (data) => {
      io.to(data.to).emit("userTyping", { userId, firstName: user.firstName });
    }),
  );

  socket.on(
    "stopTyping",
    handleEvent(socket, "stopTyping", validators.typingSchema, (data) => {
      io.to(data.to).emit("userStopTyping", { userId, firstName: user.firstName });
    }),
  );

  socket.on(
    "markAsRead",
    handleEvent(socket, "markAsRead", validators.markAsReadSchema, async (data) => {
      const readAt = Date.now();
      const results = await MessageModel.updateMany(
        {
          senderId: data.from,
          recievirId: user._id,
          readAt: { $exists: false },
        },
        { readAt },
      );
      if (results.modifiedCount > 0) {
        io.to(data.from).emit("messageRead", {
          by: userId,
          readAt,
          count: results.modifiedCount,
        });
      }
    }),
  );
};



// import { Types } from "mongoose";
// import { HUserDocument, UserModel } from "../../Database/models/user.model";
// import { BadRequestException, ForbiddenException, NotFoundException } from "../Response/error.response";
// import { ConversationModel } from "../../Database/models/conversation.model";
// import { Server } from "socket.io";
// import { AuthedSocket } from "./socket.service";
// import { handleEvent } from "./socket.helper";
// import { ZodType } from "zod";
// import * as validators from "../../module/chat/chat.validation"
// import { MessageModel } from "../../Database/models/message.model";
// import { isUserOnline } from "./connected.user";


// const getChatPartner=async(me:HUserDocument,otherId:string):Promise<HUserDocument>=>{
// if(otherId===me._id.toString()) throw new BadRequestException("you cannot chat wiith yourself")
// const other=await UserModel.findById(otherId)
// if(!other)throw new NotFoundException("user not found")
// const iBlockedHim=me.blockedusers?.some((id)=>id.equals(other._id))
// const heBlockedMe=other.blockedusers?.some((id)=>id.equals(me._id))
// if(iBlockedHim||heBlockedMe)throw new ForbiddenException("you cannot message this user")
// if(!me.friends?.some((id)=>id.equals(other._id)))throw new ForbiddenException("you can only chats with friends")
// return other


// }

// const findOrCreateConversation=async(userA:Types.ObjectId,userB:Types.ObjectId)=>{
//     return ConversationModel.findOneAndUpdate({participants:{$all:[userA,userB]}},{$setOnInsert:{participants:[userA,userB]}},{upsert:true,new:true})
// }
// export const registerChatEvents=(io:Server,socket:AuthedSocket):void=>{
//     const user=socket.user!
//     const userId=user?._id.toString()
//     socket.on("sendMessage",handleEvent(socket,"sendMessage",validators.sendMessageSchema,async(data)=>{
//      const reciver= await getChatPartner(user,data.to)
//      const conversation=await findOrCreateConversation(user._id,reciver._id)
//      const message=await MessageModel.create({
//         conversationId:conversation._id,
//         senderId:user._id,
//         recievirId:reciver._id,
//         content:data.content,
//      })
//      await ConversationModel.updateOne({_id:conversation._id},{lastMessage:message.content,lastMessageAt:message.createdAt,lastMessageBy:user._id})
//      const payload={_id:message._id,conversationId:conversation._id,content:message.content,createdAt:message.createdAt,reciverId:reciver._id,sender:{
//         _id:user._id,
//         firstName:user.firstName,
//         lastName:user.lastName,
//      }}
//      io.to(data.to).emit("newMessage",payload)
//      io.to(userId).emit("messageSent",{
//         ...payload,deliverd:isUserOnline(data.to)
//      })
//     }))
//     socket.on("typing",handleEvent(socket,"typing",validators.typingSchema,(data)=>{
//         io.to(data.to).emit("userTyping",{userId,firstName:user.firstName})
//     }))
//     socket.on("stopTyping",handleEvent(socket,"stopTyping",validators.typingSchema,(data)=>{
//         io.to(data.to).emit("userStopTyping",{userId,firstName:user.firstName})
//     }))
//      socket.on("markAsRead",handleEvent(socket,"markAsRead",validators.markAsReadSchema,async(data)=>{
//         const readAt=Date.now()
//         const results=await MessageModel.updateMany({
//             senderId:data.from,
//             recievirId:user._id,
//             readAt:{$exists:false},
//            },
//            {readAt},
//         )
//         if(results.modifiedCount>0){
//             io.to(data.from).emit("messageRead",{
//                 by:userId,
//                 readAt,
//                 count:results.modifiedCount,
//             })
//         }
//     }))
// }