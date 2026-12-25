import {z} from "zod"


export const loginSchema={
    body:z.strictObject({
        email:z.email({error:"invalid email address"}),
        password:z.string().regex(/^\d{6}$/) ,
    })
}


export const confirmEmailSchema={
    body:z.strictObject({
        email:z.email({error:"invalid email address"}),
        otp:z.string({error:"otp must be required"}).min(6,{error:"otp must be at least 6 character long"}).max(64,{error:"password must be at most 64 character long"}),
    })
}

export const signupSchema={
body:loginSchema.body.extend({
    username:z.string({error:"username must be required"}).min(2,{error:"username must be at least 2 character long"}).max(25,{error:"username must be at most 25 character long"}),
    confirmpassword:z.string({error:"password must be required"}).min(6,{error:"password must be at least 6 character long"}).max(64,{error:"password must be at most 64 character long"}),
    // otp:z.string().regex(/^\d{6}$/),
    // role:z.enum(["USER","ADMIN"]).default("USER"),
    // gender:z.enum(["MALE","FEMALE"]).default("MALE"),
}).superRefine((data,ctx)=>{
    if(data.confirmpassword!==data.password){
        ctx.addIssue({
            code:"custom",
            path:["confirmpassword"],
            message:"password misMatch",

        })
    }
})
}
export const forgetpasswordSchema={
    body:z.strictObject({
    email:z.email({error:"invalid email address"}),
    })
}

export const resetpasswordSchema={
    body:z.strictObject({
        otp:z.string({error:"otp must be required"}).min(6,{error:"otp must be at least 6 character long"}).max(64,{error:"password must be at most 64 character long"}),
        newpassword:z.string().regex(/^\d{6}$/),
        email:z.email({error:"invalid email address"}),

    })  
}
export const updatepasswordSchema = {
  body: z.strictObject({
      oldpassword: z.string({ error: "oldpassword is required" }).min(6),
      newpassword: z.string({ error: "newpassword is required" }).min(6),
      confirmnewpassword: z.string({ error: "confirmnewpassword is required" }),
    })
    .refine((data) => data.newpassword === data.confirmnewpassword, {
      message: "Passwords match",
      path: ["confirmnewpassword"],
    }),
};
export const loginwithgoogleSchema={
    body:z.strictObject({
        idToken:z.string()
    })
}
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



