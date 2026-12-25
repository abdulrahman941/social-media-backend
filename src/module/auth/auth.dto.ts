import {z} from "zod"
import { confirmEmailSchema, forgetpasswordSchema, loginSchema, loginwithgoogleSchema, resetpasswordSchema, signupSchema, updatepasswordSchema } from "./auth.validation"

export type ISignupDTO=z.infer<typeof signupSchema.body>
export type IConfirmEmailDTO=z.infer<typeof confirmEmailSchema.body>
export type ILoginDTO=z.infer<typeof loginSchema.body>
export type IForgetPasswordDTO=z.infer<typeof forgetpasswordSchema.body>
export type IResetPasswordDTO=z.infer<typeof resetpasswordSchema.body>
export type IUpdatePasswordDTO=z.infer<typeof updatepasswordSchema.body>
export type ILoginWithGoogleDTO=z.infer<typeof loginwithgoogleSchema.body>


