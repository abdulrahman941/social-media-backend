"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginwithgoogleSchema = exports.updatepasswordSchema = exports.resetpasswordSchema = exports.forgetpasswordSchema = exports.signupSchema = exports.confirmEmailSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = {
    body: zod_1.z.strictObject({
        email: zod_1.z.email({ error: "invalid email address" }),
        password: zod_1.z.string().regex(/^\d{6}$/),
    })
};
exports.confirmEmailSchema = {
    body: zod_1.z.strictObject({
        email: zod_1.z.email({ error: "invalid email address" }),
        otp: zod_1.z.string({ error: "otp must be required" }).min(6, { error: "otp must be at least 6 character long" }).max(64, { error: "password must be at most 64 character long" }),
    })
};
exports.signupSchema = {
    body: exports.loginSchema.body.extend({
        username: zod_1.z.string({ error: "username must be required" }).min(2, { error: "username must be at least 2 character long" }).max(25, { error: "username must be at most 25 character long" }),
        confirmpassword: zod_1.z.string({ error: "password must be required" }).min(6, { error: "password must be at least 6 character long" }).max(64, { error: "password must be at most 64 character long" }),
        // otp:z.string().regex(/^\d{6}$/),
        // role:z.enum(["USER","ADMIN"]).default("USER"),
        // gender:z.enum(["MALE","FEMALE"]).default("MALE"),
    }).superRefine((data, ctx) => {
        if (data.confirmpassword !== data.password) {
            ctx.addIssue({
                code: "custom",
                path: ["confirmpassword"],
                message: "password misMatch",
            });
        }
    })
};
exports.forgetpasswordSchema = {
    body: zod_1.z.strictObject({
        email: zod_1.z.email({ error: "invalid email address" }),
    })
};
exports.resetpasswordSchema = {
    body: zod_1.z.strictObject({
        otp: zod_1.z.string({ error: "otp must be required" }).min(6, { error: "otp must be at least 6 character long" }).max(64, { error: "password must be at most 64 character long" }),
        newpassword: zod_1.z.string().regex(/^\d{6}$/),
        email: zod_1.z.email({ error: "invalid email address" }),
    })
};
exports.updatepasswordSchema = {
    body: zod_1.z.strictObject({
        oldpassword: zod_1.z.string({ error: "oldpassword is required" }).min(6),
        newpassword: zod_1.z.string({ error: "newpassword is required" }).min(6),
        confirmnewpassword: zod_1.z.string({ error: "confirmnewpassword is required" }),
    })
        .refine((data) => data.newpassword === data.confirmnewpassword, {
        message: "Passwords match",
        path: ["confirmnewpassword"],
    }),
};
exports.loginwithgoogleSchema = {
    body: zod_1.z.strictObject({
        idToken: zod_1.z.string()
    })
};
// export const signupschema={
// body:z.strictObject({
//     username:z.string({error:"username must be required"}).min(2,{error:"username must be at least 2 character long"}).max(25,{error:"username must be at most 25 character long"}),
//     email:z.email({error:"invalid email address"}),
//     password:z.string({error:"password must be required"}).min(6,{error:"password must be at least 6 character long"}).max(64,{error:"password must be at most 64 character long"}),
//     confirmpassword:z.string({error:"password must be required"}).min(6,{error:"password must be at least 6 character long"}).max(64,{error:"password must be at most 64 character long"}),
//     // otp:z.string().regex(/^\d{6}$/),
//     // role:z.enum(["USER","ADMIN"]).default("USER"),
//     // gender:z.enum(["MALE","FEMALE"]).default("MALE"),
// }).superRefine((data,ctx)=>{
//     if(data.password!==data.confirmpassword){
//         ctx.addIssue({
//             code:"custom",
//             path:["confirmpassword"],
//             message:"password misMatch",
//         })
//     }
// })
// }
