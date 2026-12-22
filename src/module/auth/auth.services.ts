import { IConfirmEmailDTO, ILoginDTO, ISignupDTO } from "./auth.dto"
import { UserModel } from "../../Database/models/user.model"
import { BadRequestException, ConflictException, NotFoundException } from "../../utils/Response/error.response"
import { generateOTP } from "../../utils/generateOTP"
import { compareHash, generateHash } from "../../utils/secuirty/hash"
import { EmailEvents } from "../../utils/events/email.event"
import { Request, Response } from "express"
import { createLoginCredentials } from "../../utils/secuirty/token"
import { createSuccessResponse, successResponse } from "../../utils/Response/success.response"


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
}




export default new AuthService()


//DTO Data tranfer object