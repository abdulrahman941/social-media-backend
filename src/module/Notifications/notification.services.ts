import { Request, Response } from "express"
import { IDeviceTokenDTO, IListNotificationDTO, INotificationParamsDTO } from "./notification.dto"
import { UserModel } from "../../Database/models/user.model"
import { NotificationModel } from "../../Database/models/notification.model"
import { NotFoundException } from "../../utils/Response/error.response"

class notificationService{

  deviceToken=async(req:Request,res:Response)=>{
   const {token}:IDeviceTokenDTO=req.body

   await UserModel.updateOne(
    {_id:req.user?._id},
    {$addToSet:{deviceToken:token}}
  )
   return res.status(200).json({message:"Device Registered Successfully"})
  }
   removeDeviceToken=async(req:Request,res:Response)=>{
   const {token}:IDeviceTokenDTO=req.body

   await UserModel.updateOne(
    {_id:req.user?._id},
    {$pull:{deviceToken:token}}
  )
   return res.status(200).json({message:"Device removed Successfully"})
  }
  listAllNotification=async(req:Request,res:Response)=>{
    const{page,limit,unreadOnly}:IListNotificationDTO=req.query as unknown as {page:number,limit:number,unreadOnly:boolean}
    const skip=(page-1)*limit
    const filter={
      userId:req.user?._id,
      ...(unreadOnly&&{readAt:{$exists:false}}),
    }
    const [notification,total,unread]=await Promise.all([
    NotificationModel.find(filter).sort({createdAt:-1}).skip(skip).limit(limit),
    NotificationModel.countDocuments(filter),
    NotificationModel.countDocuments({
      userId:req.user?._id,
      readAt:{$exists:false},
    }),
    ])
    return res.status(200).json({message:"Done",data:{
      notification,
      unread,
      pagination:{page,limit,total,pages:Math.ceil(total/limit)}
    }})
  }
unreadCount=async(req:Request,res:Response)=>{
    const unread=await NotificationModel.countDocuments({
      userId:req.user?._id,
      readAt:{$exists:false},
    })
    return res.status(200).json({message:"Done",data:{unread}
    })
  }
  markAsRead=async(req:Request,res:Response)=>{
    const {notificationId}:INotificationParamsDTO=req.params as {notificationId:string}
    const notification=await NotificationModel.findOneAndUpdate(
    { _id:notificationId,
      userId:req.user?._id,
    },{readAt:new Date()},
    {new:true},
  )
  if(!notification) throw new NotFoundException("notification not found")
    return res.status(200).json({message:"Done",data:{notification}
    })
  }
 markAllAsRead=async(req:Request,res:Response)=>{
    await NotificationModel.updateMany(
    {
      userId:req.user?._id,
      readAT:{$exists:false},
    },{readAt:new Date()},
  )
    return res.status(200).json({message:"All Notification marked as read"
    })
  }
deleteNotification=async(req:Request,res:Response)=>{
    const {notificationId}:INotificationParamsDTO=req.params as {notificationId:string}
   const deleted= await NotificationModel.findOneAndDelete(
    { _id:notificationId,
      userId:req.user?._id,
    })
    if(!deleted) throw new NotFoundException("notification not found")
    return res.status(200).json({message:"Notification deleted"
    })
  }
    clearall=async(req:Request,res:Response)=>{
     await NotificationModel.deleteMany(
    { 
      userId:req.user?._id,
    })
    return res.status(200).json({message:"All Notification deleted"
    })
  }














































}








export default new notificationService