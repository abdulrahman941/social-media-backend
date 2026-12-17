"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOptions = void 0;
exports.corsOptions = {
    origin: (origin, callback) => {
        return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "token"],
};
// import {CorsOptions} from "cors"
// import { env } from "../../config/config.services"
// const whitelist:string[]=env.whitelist.split(",")
// export const corsOptions:CorsOptions ={
// origin:(origin,callback)=>{
//     if(!origin){
//     return callback(null,true)
//     }
//     if(whitelist.includes(origin)){
//         return callback(null,true)
//     }
//     return callback(new Error("not allowed by cors"))
// },
// credentials:true,
// methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
// allowedHeaders:["Content-Type","Authorization"]
// }
