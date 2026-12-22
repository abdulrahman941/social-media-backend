import { Server, Socket } from "socket.io";
import { HUserDocument } from "../../Database/models/user.model";
import {Server as httpServer}from "node:http"
import { decodeToken } from "../secuirty/token";
import { registerPresenceEvent } from "./presence.socket";
import { registerChatEvents } from "./chat.socket";

export interface AuthedSocket extends Socket{
user?:HUserDocument

}
let io:Server|null=null

export const getIo=():Server|null=>io
//we need to look to return server
export const intializesocket=(httpServer:httpServer)=>{
io=new Server(httpServer,{
    cors:{
        origin:"*",
    },
})
//middleware of socket
io.use(async(socket:AuthedSocket,next)=>{
    try {
     const authorization=socket.handshake.auth?.token as string|undefined
     const {user}=await decodeToken({authorization})
     socket.user=user
     next()  
    } catch (error) {
        next(new Error((error as Error).message)||"unauthorized socket")
    }
})
    

io.on("connection",(socket:AuthedSocket)=>{
    const user=socket.user
    const userId=user?._id.toString() as string
    console.log(`socket connected ${user?.firstName}(${socket.id})`);
    socket.join(userId)
    registerPresenceEvent(io!,socket)
    registerChatEvents(io!,socket)
})
console.log("[socket] socket.io server is ready");
return io














}
