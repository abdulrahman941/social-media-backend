import { bootstrap } from "./app.controller";
import express, { Express} from 'express';
import { env } from "./config/config.services";
import { intializesocket } from "./utils/socket/socket.service";

const app:Express=express()

bootstrap(app).catch((error:unknown)=>{
    console.log("failed to srart application",error);
    process.exit(1)
})



const httpServer=app.listen(env.port,()=>{
    console.log(`server is running on port ${process.env.port}`);    
})
intializesocket(httpServer)

// //cors
// const io=new Server(httpServer,{
//     cors:{
//         origin:"*",
//     }
// })
// io.on("connection",(socket:Socket)=>{
// console.log(socket.id);
// socket.on("sayHi",(data,callback)=>{
//     console.log(data);
//     callback(`hello clien side i have recieve this message`);
// })
// io.use(async(socket:Socket,next)=>{
//     console.log(socket.handshake.headers.authorization);
    
//     console.log("hello from socker middleware");
//     console.log(socket.id);
//     next()
// })
// socket.emit("product",{productId:"asffffffsd",productName:"Laptop",price:50000},(resuilt:string)=>{
//     console.log(resuilt);
    
// })
// socket.on("disconnect",()=>{
//     console.log(`Logout from:${socket.id}`);
    
// })
// io.of("/admin").on("connection",(socket:Socket)=>{
//     console.log(`admin cjennel`,socket.id);
//     socket.on("disconnect",()=>{
//     console.log(`Logout from:${socket.id}`);
    
// })
// })

// socket.emit send to the current connected client
// io.emit send to the all server connected client 
//socket.broadcast send to all except the sender
//io.(to or except) 
// })


export default app