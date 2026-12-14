import { HydratedDocument, model, Model, Schema, Types } from "mongoose"
import { StatusOrder } from "../../utils/enums/user.enum"


export interface IFriendRequest{
    _id:Types.ObjectId
    sendBy:Types.ObjectId
    sendTo:Types.ObjectId
    status:StatusOrder
    createdAt:Date
    updatedAt?:Date
}

export const friendRequestSchema=new Schema<IFriendRequest>({
    
sendBy:{type:Schema.Types.ObjectId,ref:"User",required:true},
sendTo:{type:Schema.Types.ObjectId,ref:"User",required:true},
status: {type:String, default:StatusOrder.PENDING}


},{timestamps:true})

//compound index
friendRequestSchema.index({sendBy:1,sendTo:1})


export const FriendRequestModel:Model<IFriendRequest>=model<IFriendRequest>("FriendRequest",friendRequestSchema)
export type HFriendRequestDocuments=HydratedDocument<IFriendRequest>