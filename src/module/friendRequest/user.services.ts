import { Request, Response } from "express"
import { IRequestIdParamsDTO, IUserIdParamsDTO } from "./user.dto"
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from "../../utils/Response/error.response"
import { UserModel } from "../../Database/models/user.model"
import { FriendRequestModel } from "../../Database/models/FriendRequest.model"
import {  Types } from "mongoose"
import { notificationEvent } from "../../utils/events/notification.event"
import { createSuccessResponse, successResponse } from "../../utils/Response/success.response"
import { uploadBufferToCloudinary } from "../../utils/multer/cloud.multer"

const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

class UserService{
    constructor(){}
      sendFriendRequest=async(req:Request,res:Response):Promise<Response>=>{
       const{userId}:IUserIdParamsDTO=req.params as {userId:string}
       const senderId=req.user?._id
       if(userId===senderId.toString())throw new BadRequestException("yuo cannot add youself")
        const target=await UserModel.findById(userId)
      if(!target)throw new NotFoundException("user not found")
      if(target.blockedusers?.some((id)=>id.equals(senderId))||req.user?.blockedusers?.some((id:Types.ObjectId)=>id.equals(target._id))) throw new ForbiddenException("cannot send request to this user")
      if(target.friends?.some((id)=>id.equals(senderId)))throw new ConflictException("yuo are already friends")
      const existing=await FriendRequestModel.findOne({$or:[{sendBy:senderId,sendTo:userId},{sendBy:userId,sendTo:senderId}],})
      if(existing)throw new ConflictException("Friend request already exists")
      const friendRequest=await FriendRequestModel.create({sendBy:senderId,sendTo:userId})
      notificationEvent.emit("friendRequest",{
        to:target._id,
        sender:req.user!,
        requestId:friendRequest._id,

      })

return createSuccessResponse({res,status:201,message:"friend request send successfully",data:friendRequest})

      
      }
      listFriendRequest=async(req:Request,res:Response):Promise<Response>=>{
        const friendRequest=await FriendRequestModel.find({sendTo:req.user?._id}).populate("sendBy","firstName lastName email -_id").lean()
        return res.status(200).json({message:"Done",data:{friendRequest}})
      }
      acceptFriendRequest=async(req:Request,res:Response):Promise<Response>=>{
      const{requestId}:IRequestIdParamsDTO=req.params as {requestId:string}
      const friendRequest=await FriendRequestModel.findOne({_id:requestId,sendTo:req.user!._id,})
      if(!friendRequest)throw new NotFoundException("friend request not found")
      //update parallel in two person
      await Promise.all([
        UserModel.updateOne({_id:friendRequest.sendBy},{$addToSet:{friends:friendRequest.sendTo}}),
        UserModel.updateOne({_id:friendRequest.sendTo},{$addToSet:{friends:friendRequest.sendBy}}),
        ])
      
      await FriendRequestModel.deleteOne({_id:requestId})
       notificationEvent.emit("friendAccepted",{
        to:friendRequest.sendBy,
        sender:req.user!        
      })

return successResponse({res,status:200,message:"friend request accepted successfully"})
      }
      rejectFriendRequest=async(req:Request,res:Response):Promise<Response>=>{
      const{requestId}:IRequestIdParamsDTO=req.params as {requestId:string}
      const friendRequest=await FriendRequestModel.findOneAndDelete({_id:requestId,$or:[{sendTo:req.user!._id},{sendBy:req.user!._id}]})
      if(!friendRequest)throw new NotFoundException("friend request not found")
      return res.status(200).json({message:"friend request removed"})
      }
      removeFriend=async(req:Request,res:Response):Promise<Response>=>{
      const{userId}:IUserIdParamsDTO=req.params as {userId:string}
      const myId=req.user!._id 
      await Promise.all([
        UserModel.updateOne({_id:myId},{$pull:{friends:userId}}),
        UserModel.updateOne({_id:userId},{$pull:{friends:myId}}),
      ])
return successResponse({res,status:200,message:"friend removed successfully"})
      }
      blockUser=async(req:Request,res:Response):Promise<Response>=>{
        const{userId}:IUserIdParamsDTO=req.params as {userId:string}
        const myId=req.user!._id
        if(userId===myId.toString())throw new BadRequestException("you cannot block yourself")
          const target=await UserModel.findById(userId)
        if(!target) throw new NotFoundException("user not found")
          //push blockeduser ---$pull friends
        await Promise.all([
          UserModel.updateOne(
            {_id:myId},
            {$addToSet:{blockedusers:userId},$pull:{friends:userId}},
          ),
           UserModel.updateOne(
            {_id:userId},
            {$pull:{friends:myId}},
          ),
           FriendRequestModel.deleteMany({
          $or:[
            {sendBy:myId,sendTo:userId},
            {sendBy:userId,sendTo:myId}
          ],
        }),
        ])
       
return successResponse({res,status:200,message:"user blocked successfully"})
      }
      unblockUser=async(req:Request,res:Response):Promise<Response>=>{
        const{userId}:IUserIdParamsDTO=req.params as {userId:string}
        const updated=await UserModel.updateOne({_id:req.user!._id},{$pull:{blockedusers:userId}})
       if(!updated)throw new BadRequestException("user not found or invalid unblocked user")

return successResponse({res,status:200,message:"user unblock successfully"})
      }
     uploadProfilePicture = async (req: Request, res: Response): Promise<Response> => {
  // 1. Get user ID
  const userId = req.user!._id;

  // 2. Upload image if provided (optional)
  let profilePicture: string | undefined;

  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(
      req.file.buffer,
      `users/${userId}/profile-picture`
    );
    profilePicture = uploaded.secure_url;
  }

  // 3. Update user profile picture only if a new picture was uploaded
  const updatePayload = profilePicture ? { profilePicture } : {};

  const updatedUser = await UserModel.findByIdAndUpdate(
    userId,
    updatePayload,
    {
      new: true,
      runValidators: true,
    }
  ).select("-password -confirmEmailOTP -resetPasswordOTP");

  // 4. Check user
  if (!updatedUser) {
    throw new BadRequestException("User not found");
  }

  // 5. Return response
  return successResponse({
    res,
    status: 200,
    message: req.file
      ? "Profile picture uploaded successfully"
      : "No new profile picture provided",
    data: { profilePicture: updatedUser.profilePicture ?? null },
  });
};
getProfile = async (req: Request, res: Response): Promise<Response> => {
  const userId = req.user!._id;

  // 1. جلب بيانات المستخدم مع مصفوفة الأصدقاء من UserModel وعمل populate لها
  const userDoc = await UserModel.findById(userId)
    .select("_id firstName lastName username email friends")
    .populate("friends", "_id firstName lastName username email");

  if (!userDoc) {
    throw new BadRequestException("User not found");
  }

  const userObj = userDoc.toObject();
  const friends = Array.isArray(userObj.friends) ? userObj.friends : [];
  delete userObj.friends;

  // 2. جلب طلبات الصداقة المعلقة الخاصة بالمستخدم (الواردة والمرسلة) إن وُجدت
  const friendRequests = await FriendRequestModel.find({
    status: { $in: ["PENDING", "pending"] },
    $or: [
      { sender: userId },
      { receiver: userId },
      { senderId: userId },
      { receiverId: userId },
    ],
  }).populate("sender receiver", "_id firstName lastName username email");

  return successResponse({
    res,
    status: 200,
    message: "Profile fetched successfully",
    data: {
      user: userObj,
      friends,
      friendRequests,
    },
  });
};
 searchUsers = async (req: Request, res: Response) => {
  try {
    const { q = "", page = "1", limit = "10" } = req.query as Record<string, string>;

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    const keyword = q.trim();

    // لو مفيش كلمة بحث يرجّع كل اليوزرز
    const filter = keyword
      ? {
          $or: [
            { firstName: { $regex: escapeRegex(keyword), $options: "i" } },
            { lastName: { $regex: escapeRegex(keyword), $options: "i" } },
            { username: { $regex: escapeRegex(keyword), $options: "i" } },
            { email: { $regex: escapeRegex(keyword), $options: "i" } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      UserModel.find(filter)
        .select("-password -__v")      // مترجعش الباسورد
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      UserModel.countDocuments(filter),
    ]);
    return successResponse({res,status:200,message:"all people in your database",data:{total,page: pageNum,totalPages: Math.ceil(total / limitNum),users,}})
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

 
}


export default new UserService()


//DTO Data tranfer object
//Toggle Like --> Like -->Reacts
//friends[]-->usermodel
//Blockeduser []-->usermodel