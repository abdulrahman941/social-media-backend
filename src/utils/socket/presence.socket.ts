import { Server, Socket } from "socket.io";
import { HUserDocument, UserModel } from "../../Database/models/user.model";
import { addConnection, getOnlineUserId, removeConnection } from "./connected.user";
import { AuthedSocket } from "./socket.service";
import { handleEvent } from "./socket.helper";
import { ZodType } from "zod";
import { emptySchema } from "../../module/chat/chat.validation";
import * as validators from "../../module/chat/chat.validation"


const getOnlineFriendId=(user:HUserDocument):string[]=>{
 const onlineId=getOnlineUserId()
 return (user.friends??[]).map((friendId)=>friendId.toString()).filter((friendId)=>onlineId.includes(friendId))
}
const notifyFriends=(io:Server,user:HUserDocument,event:string,payload:Record<string,unknown>):void=>{
(user.friends??[]).forEach((friendId)=>{
    io.to(friendId.toString()).emit(event,payload)
})
}

export const registerPresenceEvent=(io:Server,socket:AuthedSocket):void=>{
const user=socket.user!
const userId=user?._id.toString()
const  isFirstDevice=addConnection(userId,socket.id)
if(isFirstDevice){
    notifyFriends(io,user,"userOnline",{
        userId,
        firstName:user?.firstName,
        lastName:user?.lastName,
    })
}
socket.emit("onlineFriends",{friend:getOnlineFriendId})
socket.on("getOnlineFriends",handleEvent(socket,"getOnlineFriends",validators.emptySchema,()=>{
socket.emit("onlineFriends",{friend:getOnlineFriendId})

}))

socket.on("disconnect",async()=>{
    console.log(`[socket] disconnected:${user.firstName}(${socket.id})`);
    const islastDevice=removeConnection(userId,socket.id)
    if(islastDevice)return
    const lastSeen=new Date()
    await UserModel.updateOne({_id:userId},{lastSeen})
    notifyFriends(io,user,"useroffline",{userId,lastSeen})
})
}