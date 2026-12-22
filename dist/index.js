"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_controller_1 = require("./app.controller");
const express_1 = __importDefault(require("express"));
const config_services_1 = require("./config/config.services");
const socket_service_1 = require("./utils/socket/socket.service");
const app = (0, express_1.default)();
(0, app_controller_1.bootstrap)(app).catch((error) => {
    console.log("failed to srart application", error);
    process.exit(1);
});
const httpServer = app.listen(config_services_1.env.port, () => {
    console.log(`server is running on port ${process.env.port}`);
});
(0, socket_service_1.intializesocket)(httpServer);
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
exports.default = app;
