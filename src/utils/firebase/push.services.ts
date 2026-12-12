import { Types } from "mongoose";
import { NotificationModel, NotificationTypeEnum } from "../../Database/models/notification.model";
import { UserModel } from "../../Database/models/user.model";
import { getmessaging } from "./firebase.config";

export interface INotificationPayload{
  userId:Types.ObjectId
  senderId:Types.ObjectId
  type:NotificationTypeEnum
  title:string
  body:string
  postId?:Types.ObjectId
  commentId?:Types.ObjectId
  requestId?:Types.ObjectId
}
//function value to be string because there is a condition of notification to be string
const buildData=(payload:INotificationPayload):Record<string,string>=>{
const data:Record<string,string>={
    type:payload.type,
    senderId:payload.senderId.toString(),
}
if(payload.postId)data.postId=payload.postId?.toString()
if(payload.commentId)data.commentId=payload.commentId?.toString()
if(payload.requestId)data.requestId=payload.requestId?.toString()
    return data
}

export const sendNotification=async(payload:INotificationPayload):Promise<void>=>{
    try {
        if(payload.userId.equals(payload.senderId))return
        const recipient=await UserModel.findById(payload.userId).select("deviceTokens notificationEnabled blockedusers")
        if(!recipient)return
        //check if user block each other
        if(recipient.blockedusers?.some((id)=>id.equals(payload.senderId)))return
        
        //store notification in database
        await NotificationModel.create({
            userId:payload.userId,
            senderId:payload.senderId,
            type:payload.type,
            title:payload.title,
            body:payload.body,
            ...(payload.postId&&{postId:payload.postId}),
            ...(payload.commentId&&{postId:payload.commentId}),
            ...(payload.requestId&&{postId:payload.requestId}),
        })
        if(recipient.notificationEnabled===false){
            console.log("[push] skipped - user has notification disabled");
            return
        }
        const tokens=recipient.deviceTokens??[]
        if(!tokens.length){
            console.log("[push] skipped - user has no registerd device");
            return
        }
        const messaging=getmessaging()
        if(!messaging){
            console.log("[push] skipped - firebase is not intialized");
            return
        }
        const response=await messaging.sendEachForMulticast({
            tokens,
            notification:{title:payload.title,body:payload.body},
            data:buildData(payload)
        })

         console.log(`[push] success-${response.successCount},failure:${response.failureCount}`);
    } catch (error) {
        console.log("[push] failed to send notification:",error);
        
    }
}

export const sendNotificationToMany=async(userId:Types.ObjectId[],payload:Omit<INotificationPayload,"userId">):Promise<void>=>{
    await Promise.all(userId.map((userId)=>sendNotification({...payload,userId})))
}