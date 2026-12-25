import { IConfirmEmailDTO, IForgetPasswordDTO, ILoginDTO, ILoginWithGoogleDTO, IResetPasswordDTO, ISignupDTO, IUpdatePasswordDTO } from "./auth.dto"
import { UserModel } from "../../Database/models/user.model"
import { BadRequestException, ConflictException, NotFoundException } from "../../utils/Response/error.response"
import { generateOTP } from "../../utils/generateOTP"
import { compareHash, generateHash } from "../../utils/secuirty/hash"
import { EmailEvents } from "../../utils/events/email.event"
import { Request, Response } from "express"
import { createLoginCredentials } from "../../utils/secuirty/token"
import { createSuccessResponse, successResponse } from "../../utils/Response/success.response"
import { sendEmail } from "../../utils/Email/send.email"
import bcrypt from "bcrypt";
import { providersEnum } from "../../utils/enums/user.enum"
import { env } from "../../config/config.services"
import { after } from "node:test"
import{OAuth2Client, TokenPayload} from 'google-auth-library'
import { string } from "zod"

class AuthService{
    constructor(){}
      signup=async(req:Request,res:Response):Promise<Response>=>{
        const{username,email,password}:ISignupDTO=req.body
        const checkUserExists=await UserModel.findOne({email}).select("email")
        if(checkUserExists) throw new ConflictException("user already exist")
        const otp=generateOTP()
        const [user]=await UserModel.create(
            [
            {
            username,
            email,
            password:await generateHash(password),
            confirmEmailOTP:otp
        },
    ],
          {validateBeforeSave:true},
)
EmailEvents.emit("confirmEmail",{
    to:email,
    username,
    otp,
})
return createSuccessResponse({res,status:201,message:"user registerd successfully",data:user})
     }

      confirmEmail=async(req:Request,res:Response):Promise<Response>=>{
        const{email,otp}:IConfirmEmailDTO=req.body
        const user=await UserModel.findOne({email,confirmEmailOTP:{$exists:true},confirmedAt:{$exists:false}})
        if(!user ||!user.confirmEmailOTP) throw new NotFoundException("Invalid account")
        // if(!await compareHash(otp,user.confirmEmailOTP)) throw new BadRequestException("Invalid OTP")
        if (String(otp) !== String(user.confirmEmailOTP)) {
        throw new BadRequestException("Invalid OTP");
        }   
        await UserModel.updateOne({email},{confirmedAt:new Date(),$unset:{confirmEmailOTP:true},$inc:{_v:1}})
        return successResponse({res,status:200,message:"user registerd successfully"})

      }
     Login=async(req:Request,res:Response):Promise<Response>=>{
        const{email,password}:ILoginDTO=req.body
        const user=await UserModel.findOne({email,confirmedAt:{$exists:true}})
        if(!user) throw new NotFoundException("Invalid account")
        if(!await compareHash(password,user.password)) throw new BadRequestException("Invalid password")
     
            const data=createLoginCredentials(user)
           return successResponse({res,status:200,message:"user login successfully",data:data})

          }
     registerDeviceToken = async (req: Request, res: Response): Promise<Response> => {
  const userId = req.user!._id;
  const { deviceToken } = req.body as { deviceToken?: string };

  if (!deviceToken || typeof deviceToken !== "string" || !deviceToken.trim()) {
    throw new BadRequestException("deviceToken is required");
  }

  await UserModel.updateOne(
    { _id: userId },
    { $addToSet: { deviceTokens: deviceToken.trim() } }
  );

return successResponse({res,status:200,message:"Device token registered successfully"})

};
forgetpassword=async(req:Request,res:Response):Promise<Response>=>{
  const {email}:IForgetPasswordDTO=req.body
  const otp=generateOTP().toString()
  const user=await UserModel.findOneAndUpdate({email,confirmedAt:{$exists:true},provider:providersEnum.SYSTEM},{$set:{forgetPasswordOTP:otp}},{returnDocument:"after"})
  if(!user)throw new NotFoundException("user not found")
    await sendEmail({
      to:user.email,
      subject:"Reset password for saraha-app",
      html: `<p>Your OTP code is: <strong>${otp}</strong></p><p>Expires in 10 minutes.</p>`, 
      })
    return successResponse({
      res,
      message:"send to verification code to email successfully"
})
}

  resetpassword=async(req:Request,res:Response):Promise<Response>=>{
    const {otp,newpassword,email}:IResetPasswordDTO=req.body
const user = await UserModel.findOne({email,provider:providersEnum.SYSTEM,confirmedAt:{$exists:true},forgetPasswordOTP:{$exists:true}})
if(!user) throw new NotFoundException("user not found")
  if(String(user.forgetPasswordOTP).trim()!==(String(otp).trim()))throw new BadRequestException("Invalid otp")
    const hashedNewpassword=await bcrypt.hash(newpassword,Number(env.salt))
await UserModel.updateOne({ email }, { $set: { password: hashedNewpassword }, $unset: { forgetPasswordOTP: "" } })
   return successResponse({res,message:"change now for password successfully and you can login again"}) 
  }
  updatepassword=async(req:Request,res:Response):Promise<Response>=>{

    const {oldpassword,newpassword}:IUpdatePasswordDTO=req.body
    const user=await UserModel.findById(req.user._id)
    if(!user||!user.password)throw new NotFoundException("user not found")
    const isvalidpassword=await compareHash(oldpassword,user.password)
    if(!isvalidpassword)throw new BadRequestException("Invalid old password")
    const hashedNewpassword=await bcrypt.hash(newpassword,Number(env.salt))
  await UserModel.updateOne(
    {_id:req.user._id},
    {$set:{password:hashedNewpassword}}
  )
  return successResponse({res,message:"password updated successfully"})
  }
   private verifyGoogleAccount=async(idToken:string):Promise<TokenPayload>=>{
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken,
      audience: env.client_id,  
     });
     const payload = ticket.getPayload();
     if (!payload) throw new BadRequestException("Invalid Google token payload");
  
     return payload
   }
  loginwithgoogle=async(req:Request,res:Response):Promise<Response>=>{
    const{idToken}:ILoginWithGoogleDTO=req.body
    const  {email,email_verified,given_name,family_name,picture} =await this.verifyGoogleAccount(idToken)
    if(!email_verified)throw new BadRequestException("email not verified")
    const user=await UserModel.findOne({filter:{email}})   
    if(user){
      //login
      if(user.provider==providersEnum.GOOGLE){
        const credentials=await createLoginCredentials(user)
       return successResponse({res,status:200,message:"Login successfully",data:{credentials}})
      }
    }
    //create user
    const createdUsers=await UserModel.create([{
      firstName:given_name,
      lastName:family_name,
      email,
      profilePicture:picture,
      provider:providersEnum.GOOGLE,

    }])
    const newuser=createdUsers[0]
    if (!newuser) throw new BadRequestException("Failed to create Google user");
     const credentials=await createLoginCredentials(newuser)
       return successResponse({res,status:201,message:"Login successfully",data:{credentials}})
     }
    }

// email, email_verified, given_name, family_name, picture, name


export default new AuthService()


//DTO Data tranfer object