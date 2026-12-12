"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendNotificationToMany = exports.sendNotification = void 0;
const notification_model_1 = require("../../Database/models/notification.model");
const user_model_1 = require("../../Database/models/user.model");
const firebase_config_1 = require("./firebase.config");
//function value to be string because there is a condition of notification to be string
const buildData = (payload) => {
    const data = {
        type: payload.type,
        senderId: payload.senderId.toString(),
    };
    if (payload.postId)
        data.postId = payload.postId?.toString();
    if (payload.commentId)
        data.commentId = payload.commentId?.toString();
    if (payload.requestId)
        data.requestId = payload.requestId?.toString();
    return data;
};
const sendNotification = async (payload) => {
    try {
        if (payload.userId.equals(payload.senderId))
            return;
        const recipient = await user_model_1.UserModel.findById(payload.userId).select("deviceTokens notificationEnabled blockedusers");
        if (!recipient)
            return;
        //check if user block each other
        if (recipient.blockedusers?.some((id) => id.equals(payload.senderId)))
            return;
        //store notification in database
        await notification_model_1.NotificationModel.create({
            userId: payload.userId,
            senderId: payload.senderId,
            type: payload.type,
            title: payload.title,
            body: payload.body,
            ...(payload.postId && { postId: payload.postId }),
            ...(payload.commentId && { postId: payload.commentId }),
            ...(payload.requestId && { postId: payload.requestId }),
        });
        if (recipient.notificationEnabled === false) {
            console.log("[push] skipped - user has notification disabled");
            return;
        }
        const tokens = recipient.deviceTokens ?? [];
        if (!tokens.length) {
            console.log("[push] skipped - user has no registerd device");
            return;
        }
        const messaging = (0, firebase_config_1.getmessaging)();
        if (!messaging) {
            console.log("[push] skipped - firebase is not intialized");
            return;
        }
        const response = await messaging.sendEachForMulticast({
            tokens,
            notification: { title: payload.title, body: payload.body },
            data: buildData(payload)
        });
        console.log(`[push] success-${response.successCount},failure:${response.failureCount}`);
    }
    catch (error) {
        console.log("[push] failed to send notification:", error);
    }
};
exports.sendNotification = sendNotification;
const sendNotificationToMany = async (userId, payload) => {
    await Promise.all(userId.map((userId) => (0, exports.sendNotification)({ ...payload, userId })));
};
exports.sendNotificationToMany = sendNotificationToMany;
