import { EventEmitter } from "node:events";
import {Types} from "mongoose"
import { sendNotification } from "../firebase/push.services";
import { NotificationTypeEnum } from "../../Database/models/notification.model";

export const notificationEvent=new EventEmitter()

interface IActor{
    _id:Types.ObjectId
    firstName:string
    lastName:string
}

const fullName=(user:IActor):string=>{
    return `${user.firstName} ${user.lastName}`.trim()
}

notificationEvent.on("friendRequest",async(data:{to:Types.ObjectId,sender:IActor,requestId:Types.ObjectId})=>{
    await sendNotification({
        userId:data.to,
        senderId:data.sender._id,
        type:NotificationTypeEnum.RRIEND_REQUEST,
        title:"new Friend Request",
        body:`${fullName(data.sender)} send you a friend request`,
        requestId:data.requestId,

    })
})


notificationEvent.on("friendAccepted",async(data:{to:Types.ObjectId,sender:IActor})=>{
    await sendNotification({
        userId:data.to,
        senderId:data.sender._id,
        type:NotificationTypeEnum.FRIEND_ACCEPTED,
        title:"new Request Accepted",
        body:`${fullName(data.sender)}accepted your friend request`,

    })
})

notificationEvent.on("postLike",async(data:{to:Types.ObjectId,sender:IActor,postId:Types.ObjectId})=>{
    await sendNotification({
        userId:data.to,
        senderId:data.sender._id,
        type:NotificationTypeEnum.POST_LIKE,
        title:"new Like",
        body:`${fullName(data.sender)} liked your post`,
        postId:data.postId,

    })
})

notificationEvent.on("posComment",async(data:{to:Types.ObjectId,sender:IActor,postId:Types.ObjectId,commentId:Types.ObjectId,content:string})=>{
    await sendNotification({
        userId:data.to,
        senderId:data.sender._id,
        type:NotificationTypeEnum.POST_COMMENT,
        title:"new Comment",
        body:`${fullName(data.sender)} Commented:${data.content}`,
        postId:data.postId,
        commentId:data.commentId,
    })
})

notificationEvent.on("commentReply",async(data:{to:Types.ObjectId,sender:IActor,postId:Types.ObjectId,commentId:Types.ObjectId,content:string})=>{
    await sendNotification({
        userId:data.to,
        senderId:data.sender._id,
        type:NotificationTypeEnum.COMMENT_REPLY,
        title:"new Reply",
        body:`${fullName(data.sender)} replyed:${data.content}`,
        postId:data.postId,
        commentId:data.commentId,
    })
})