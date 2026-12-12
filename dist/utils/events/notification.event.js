"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationEvent = void 0;
const node_events_1 = require("node:events");
const push_services_1 = require("../firebase/push.services");
const notification_model_1 = require("../../Database/models/notification.model");
exports.notificationEvent = new node_events_1.EventEmitter();
const fullName = (user) => {
    return `${user.firstName} ${user.lastName}`.trim();
};
exports.notificationEvent.on("friendRequest", async (data) => {
    await (0, push_services_1.sendNotification)({
        userId: data.to,
        senderId: data.sender._id,
        type: notification_model_1.NotificationTypeEnum.RRIEND_REQUEST,
        title: "new Friend Request",
        body: `${fullName(data.sender)} send you a friend request`,
        requestId: data.requestId,
    });
});
exports.notificationEvent.on("friendAccepted", async (data) => {
    await (0, push_services_1.sendNotification)({
        userId: data.to,
        senderId: data.sender._id,
        type: notification_model_1.NotificationTypeEnum.FRIEND_ACCEPTED,
        title: "new Request Accepted",
        body: `${fullName(data.sender)}accepted your friend request`,
    });
});
exports.notificationEvent.on("postLike", async (data) => {
    await (0, push_services_1.sendNotification)({
        userId: data.to,
        senderId: data.sender._id,
        type: notification_model_1.NotificationTypeEnum.POST_LIKE,
        title: "new Like",
        body: `${fullName(data.sender)} liked your post`,
        postId: data.postId,
    });
});
exports.notificationEvent.on("posComment", async (data) => {
    await (0, push_services_1.sendNotification)({
        userId: data.to,
        senderId: data.sender._id,
        type: notification_model_1.NotificationTypeEnum.POST_COMMENT,
        title: "new Comment",
        body: `${fullName(data.sender)} Commented:${data.content}`,
        postId: data.postId,
        commentId: data.commentId,
    });
});
exports.notificationEvent.on("commentReply", async (data) => {
    await (0, push_services_1.sendNotification)({
        userId: data.to,
        senderId: data.sender._id,
        type: notification_model_1.NotificationTypeEnum.COMMENT_REPLY,
        title: "new Reply",
        body: `${fullName(data.sender)} replyed:${data.content}`,
        postId: data.postId,
        commentId: data.commentId,
    });
});
