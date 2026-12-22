import { HydratedDocument, model, Model, Schema, Types } from "mongoose"

export interface IMessage{
    _id:Types.ObjectId
    conversationId:Types.ObjectId
    senderId:Types.ObjectId
    recievirId:Types.ObjectId
    content:string
    readAT:Date
    createdAt:Date
    updatedAt?:Date
}

export const messageSchema=new Schema<IMessage>({
    content:{
        type:String,
        minLength:1,
        maxLength:50000,
        required:true,
        trim:true,
        },
    senderId:{type:Schema.Types.ObjectId,ref:"User",required:true},
    recievirId:{type:Schema.Types.ObjectId,ref:"User",required:true},
    conversationId:{type:Schema.Types.ObjectId,ref:"Conversation",required:true},
    readAT:{type:Date},


},{timestamps:true})

//compound index
messageSchema.index({conversationId:1,createdAt:-1})
messageSchema.index({recievirId:1,readAT:-1})
//hooks
messageSchema.pre("validate",async function(){
    if(this.content) this.content=this.content.trim()
})
export const MessageModel:Model<IMessage>=model<IMessage>("Message",messageSchema)
export type HMessageDocuments=HydratedDocument<IMessage>