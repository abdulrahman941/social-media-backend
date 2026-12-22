const client=io("http://127.0.0.1:4000")
client.on("connect",()=>{
    console.log(`server establish connected successfully`);
    
})
// //ack achnologement
// client.emit("sayHi","hello from socket io from frontend to backend",(result)=>{
//     console.log(result);
    
    
// })
client.on("product",(data,callback)=>{
    callback("I receve this message",data)
})