"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_1 = require("../../Database/models/user.model");
const notification_model_1 = require("../../Database/models/notification.model");
const error_response_1 = require("../../utils/Response/error.response");
const success_response_1 = require("../../utils/Response/success.response");
class notificationService {
    deviceToken = async (req, res) => {
        const { token } = req.body;
        await user_model_1.UserModel.updateOne({ _id: req.user?._id }, { $addToSet: { deviceToken: token } });
        return (0, success_response_1.createSuccessResponse)({ res, status: 201, message: "Device Registed successfully" });
    };
    removeDeviceToken = async (req, res) => {
        const { token } = req.body;
        await user_model_1.UserModel.updateOne({ _id: req.user?._id }, { $pull: { deviceToken: token } });
        return (0, success_response_1.successResponse)({ res, status: 200, message: "Device removed successfully" });
    };
    listAllNotification = async (req, res) => {
        const { page, limit, unreadOnly } = req.query;
        const skip = (page - 1) * limit;
        const filter = {
            userId: req.user?._id,
            ...(unreadOnly && { readAt: { $exists: false } }),
        };
        const [notification, total, unread] = await Promise.all([
            notification_model_1.NotificationModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
            notification_model_1.NotificationModel.countDocuments(filter),
            notification_model_1.NotificationModel.countDocuments({
                userId: req.user?._id,
                readAt: { $exists: false },
            }),
        ]);
        return (0, success_response_1.successResponse)({ res, status: 200, message: "Done", data: {
                notification,
                unread,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) }
            } });
    };
    unreadCount = async (req, res) => {
        const unread = await notification_model_1.NotificationModel.countDocuments({
            userId: req.user?._id,
            readAt: { $exists: false },
        });
        return (0, success_response_1.successResponse)({ res, status: 200, message: "Done", data: { unread } });
    };
    markAsRead = async (req, res) => {
        const { notificationId } = req.params;
        const notification = await notification_model_1.NotificationModel.findOneAndUpdate({ _id: notificationId,
            userId: req.user?._id,
        }, { readAt: new Date() }, { new: true });
        if (!notification)
            throw new error_response_1.NotFoundException("notification not found");
        return (0, success_response_1.successResponse)({ res, status: 200, message: "notification mark as read", data: { notification } });
    };
    markAllAsRead = async (req, res) => {
        await notification_model_1.NotificationModel.updateMany({
            userId: req.user?._id,
            readAT: { $exists: false },
        }, { readAt: new Date() });
        return (0, success_response_1.successResponse)({ res, status: 200, message: "all notification mark as read" });
    };
    deleteNotification = async (req, res) => {
        const { notificationId } = req.params;
        const deleted = await notification_model_1.NotificationModel.findOneAndDelete({ _id: notificationId,
            userId: req.user?._id,
        });
        if (!deleted)
            throw new error_response_1.NotFoundException("notification not found");
        return (0, success_response_1.successResponse)({ res, status: 200, message: "notification deleted successfully" });
    };
    clearall = async (req, res) => {
        await notification_model_1.NotificationModel.deleteMany({
            userId: req.user?._id,
        });
        return (0, success_response_1.successResponse)({ res, status: 200, message: "all notification deleted successfully" });
    };
}
exports.default = new notificationService;
