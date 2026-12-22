import { HydratedDocument, model, Model, Schema, Types } from "mongoose"

export interface IConversation{
    _id:Types.ObjectId
    participants:Types.ObjectId[]
    lastMessage?:string
    lastMessageAt?:Date
    lastMessageBy?:Types.ObjectId
    createdAt:Date
    updatedAt?:Date
}

export const conversationSchema=new Schema<IConversation>({
   participants:[{
    type:Schema.Types.ObjectId,ref:"User",required:true
   }],
   lastMessage:{type:String},
   lastMessageAt:{type:Date},
   lastMessageBy:{ type:Schema.Types.ObjectId,ref:"User"},



},{timestamps:true})

//compound index

export const ConversationModel:Model<IConversation>=model<IConversation>("Conversation",conversationSchema)
export type HConversationDocuments=HydratedDocument<IConversation>