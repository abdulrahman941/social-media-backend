"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const error_response_1 = require("../../utils/Response/error.response");
const user_model_1 = require("../../Database/models/user.model");
const FriendRequest_model_1 = require("../../Database/models/FriendRequest.model");
const notification_event_1 = require("../../utils/events/notification.event");
const success_response_1 = require("../../utils/Response/success.response");
const cloud_multer_1 = require("../../utils/multer/cloud.multer");
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
class UserService {
    constructor() { }
    sendFriendRequest = async (req, res) => {
        const { userId } = req.params;
        const senderId = req.user?._id;
        if (userId === senderId.toString())
            throw new error_response_1.BadRequestException("yuo cannot add youself");
        const target = await user_model_1.UserModel.findById(userId);
        if (!target)
            throw new error_response_1.NotFoundException("user not found");
        if (target.blockedusers?.some((id) => id.equals(senderId)) || req.user?.blockedusers?.some((id) => id.equals(target._id)))
            throw new error_response_1.ForbiddenException("cannot send request to this user");
        if (target.friends?.some((id) => id.equals(senderId)))
            throw new error_response_1.ConflictException("yuo are already friends");
        const existing = await FriendRequest_model_1.FriendRequestModel.findOne({ $or: [{ sendBy: senderId, sendTo: userId }, { sendBy: userId, sendTo: senderId }], });
        if (existing)
            throw new error_response_1.ConflictException("Friend request already exists");
        const friendRequest = await FriendRequest_model_1.FriendRequestModel.create({ sendBy: senderId, sendTo: userId });
        notification_event_1.notificationEvent.emit("friendRequest", {
            to: target._id,
            sender: req.user,
            requestId: friendRequest._id,
        });
        return (0, success_response_1.createSuccessResponse)({ res, status: 201, message: "friend request send successfully", data: friendRequest });
    };
    listFriendRequest = async (req, res) => {
        const friendRequest = await FriendRequest_model_1.FriendRequestModel.find({ sendTo: req.user?._id }).populate("sendBy", "firstName lastName email -_id").lean();
        return res.status(200).json({ message: "Done", data: { friendRequest } });
    };
    acceptFriendRequest = async (req, res) => {
        const { requestId } = req.params;
        const friendRequest = await FriendRequest_model_1.FriendRequestModel.findOne({ _id: requestId, sendTo: req.user._id, });
        if (!friendRequest)
            throw new error_response_1.NotFoundException("friend request not found");
        //update parallel in two person
        await Promise.all([
            user_model_1.UserModel.updateOne({ _id: friendRequest.sendBy }, { $addToSet: { friends: friendRequest.sendTo } }),
            user_model_1.UserModel.updateOne({ _id: friendRequest.sendTo }, { $addToSet: { friends: friendRequest.sendBy } }),
        ]);
        await FriendRequest_model_1.FriendRequestModel.deleteOne({ _id: requestId });
        notification_event_1.notificationEvent.emit("friendAccepted", {
            to: friendRequest.sendBy,
            sender: req.user
        });
        return (0, success_response_1.successResponse)({ res, status: 200, message: "friend request accepted successfully" });
    };
    rejectFriendRequest = async (req, res) => {
        const { requestId } = req.params;
        const friendRequest = await FriendRequest_model_1.FriendRequestModel.findOneAndDelete({ _id: requestId, $or: [{ sendTo: req.user._id }, { sendBy: req.user._id }] });
        if (!friendRequest)
            throw new error_response_1.NotFoundException("friend request not found");
        return res.status(200).json({ message: "friend request removed" });
    };
    removeFriend = async (req, res) => {
        const { userId } = req.params;
        const myId = req.user._id;
        await Promise.all([
            user_model_1.UserModel.updateOne({ _id: myId }, { $pull: { friends: userId } }),
            user_model_1.UserModel.updateOne({ _id: userId }, { $pull: { friends: myId } }),
        ]);
        return (0, success_response_1.successResponse)({ res, status: 200, message: "friend removed successfully" });
    };
    blockUser = async (req, res) => {
        const { userId } = req.params;
        const myId = req.user._id;
        if (userId === myId.toString())
            throw new error_response_1.BadRequestException("you cannot block yourself");
        const target = await user_model_1.UserModel.findById(userId);
        if (!target)
            throw new error_response_1.NotFoundException("user not found");
        //push blockeduser ---$pull friends
        await Promise.all([
            user_model_1.UserModel.updateOne({ _id: myId }, { $addToSet: { blockedusers: userId }, $pull: { friends: userId } }),
            user_model_1.UserModel.updateOne({ _id: userId }, { $pull: { friends: myId } }),
            FriendRequest_model_1.FriendRequestModel.deleteMany({
                $or: [
                    { sendBy: myId, sendTo: userId },
                    { sendBy: userId, sendTo: myId }
                ],
            }),
        ]);
        return (0, success_response_1.successResponse)({ res, status: 200, message: "user blocked successfully" });
    };
    unblockUser = async (req, res) => {
        const { userId } = req.params;
        const updated = await user_model_1.UserModel.updateOne({ _id: req.user._id }, { $pull: { blockedusers: userId } });
        if (!updated)
            throw new error_response_1.BadRequestException("user not found or invalid unblocked user");
        return (0, success_response_1.successResponse)({ res, status: 200, message: "user unblock successfully" });
    };
    uploadProfilePicture = async (req, res) => {
        // 1. Get user ID
        const userId = req.user._id;
        // 2. Upload image if provided (optional)
        let profilePicture;
        if (req.file) {
            const uploaded = await (0, cloud_multer_1.uploadBufferToCloudinary)(req.file.buffer, `users/${userId}/profile-picture`);
            profilePicture = uploaded.secure_url;
        }
        // 3. Update user profile picture only if a new picture was uploaded
        const updatePayload = profilePicture ? { profilePicture } : {};
        const updatedUser = await user_model_1.UserModel.findByIdAndUpdate(userId, updatePayload, {
            new: true,
            runValidators: true,
        }).select("-password -confirmEmailOTP -resetPasswordOTP");
        // 4. Check user
        if (!updatedUser) {
            throw new error_response_1.BadRequestException("User not found");
        }
        // 5. Return response
        return (0, success_response_1.successResponse)({
            res,
            status: 200,
            message: req.file
                ? "Profile picture uploaded successfully"
                : "No new profile picture provided",
            data: { profilePicture: updatedUser.profilePicture ?? null },
        });
    };
    getProfile = async (req, res) => {
        const userId = req.user._id;
        // 1. جلب بيانات المستخدم مع مصفوفة الأصدقاء من UserModel وعمل populate لها
        const userDoc = await user_model_1.UserModel.findById(userId)
            .select("_id firstName lastName username email friends")
            .populate("friends", "_id firstName lastName username email");
        if (!userDoc) {
            throw new error_response_1.BadRequestException("User not found");
        }
        const userObj = userDoc.toObject();
        const friends = Array.isArray(userObj.friends) ? userObj.friends : [];
        delete userObj.friends;
        // 2. جلب طلبات الصداقة المعلقة الخاصة بالمستخدم (الواردة والمرسلة) إن وُجدت
        const friendRequests = await FriendRequest_model_1.FriendRequestModel.find({
            status: { $in: ["PENDING", "pending"] },
            $or: [
                { sender: userId },
                { receiver: userId },
                { senderId: userId },
                { receiverId: userId },
            ],
        }).populate("sender receiver", "_id firstName lastName username email");
        return (0, success_response_1.successResponse)({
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
    searchUsers = async (req, res) => {
        try {
            const { q = "", page = "1", limit = "10" } = req.query;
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
                user_model_1.UserModel.find(filter)
                    .select("-password -__v") // مترجعش الباسورد
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limitNum)
                    .lean(),
                user_model_1.UserModel.countDocuments(filter),
            ]);
            return (0, success_response_1.successResponse)({ res, status: 200, message: "all people in your database", data: { total, page: pageNum, totalPages: Math.ceil(total / limitNum), users, } });
        }
        catch (error) {
            return res.status(500).json({ success: false, message: "Server error" });
        }
    };
}
exports.default = new UserService();
//DTO Data tranfer object
//Toggle Like --> Like -->Reacts
//friends[]-->usermodel
//Blockeduser []-->usermodel
