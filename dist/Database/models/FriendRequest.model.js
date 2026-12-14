"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestModel = exports.friendRequestSchema = void 0;
const mongoose_1 = require("mongoose");
const user_enum_1 = require("../../utils/enums/user.enum");
exports.friendRequestSchema = new mongoose_1.Schema({
    sendBy: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    sendTo: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, default: user_enum_1.StatusOrder.PENDING }
}, { timestamps: true });
//compound index
exports.friendRequestSchema.index({ sendBy: 1, sendTo: 1 });
exports.FriendRequestModel = (0, mongoose_1.model)("FriendRequest", exports.friendRequestSchema);
