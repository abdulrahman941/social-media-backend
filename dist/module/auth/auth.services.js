"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_1 = require("../../Database/models/user.model");
const error_response_1 = require("../../utils/Response/error.response");
const generateOTP_1 = require("../../utils/generateOTP");
const hash_1 = require("../../utils/secuirty/hash");
const email_event_1 = require("../../utils/events/email.event");
const token_1 = require("../../utils/secuirty/token");
const success_response_1 = require("../../utils/Response/success.response");
const send_email_1 = require("../../utils/Email/send.email");
const bcrypt_1 = __importDefault(require("bcrypt"));
const user_enum_1 = require("../../utils/enums/user.enum");
const config_services_1 = require("../../config/config.services");
const google_auth_library_1 = require("google-auth-library");
class AuthService {
    constructor() { }
    signup = async (req, res) => {
        const { username, email, password } = req.body;
        const checkUserExists = await user_model_1.UserModel.findOne({ email }).select("email");
        if (checkUserExists)
            throw new error_response_1.ConflictException("user already exist");
        const otp = (0, generateOTP_1.generateOTP)();
        const [user] = await user_model_1.UserModel.create([
            {
                username,
                email,
                password: await (0, hash_1.generateHash)(password),
                confirmEmailOTP: otp
            },
        ], { validateBeforeSave: true });
        email_event_1.EmailEvents.emit("confirmEmail", {
            to: email,
            username,
            otp,
        });
        return (0, success_response_1.createSuccessResponse)({ res, status: 201, message: "user registerd successfully", data: user });
    };
    confirmEmail = async (req, res) => {
        const { email, otp } = req.body;
        const user = await user_model_1.UserModel.findOne({ email, confirmEmailOTP: { $exists: true }, confirmedAt: { $exists: false } });
        if (!user || !user.confirmEmailOTP)
            throw new error_response_1.NotFoundException("Invalid account");
        // if(!await compareHash(otp,user.confirmEmailOTP)) throw new BadRequestException("Invalid OTP")
        if (String(otp) !== String(user.confirmEmailOTP)) {
            throw new error_response_1.BadRequestException("Invalid OTP");
        }
        await user_model_1.UserModel.updateOne({ email }, { confirmedAt: new Date(), $unset: { confirmEmailOTP: true }, $inc: { _v: 1 } });
        return (0, success_response_1.successResponse)({ res, status: 200, message: "user registerd successfully" });
    };
    Login = async (req, res) => {
        const { email, password } = req.body;
        const user = await user_model_1.UserModel.findOne({ email, confirmedAt: { $exists: true } });
        if (!user)
            throw new error_response_1.NotFoundException("Invalid account");
        if (!await (0, hash_1.compareHash)(password, user.password))
            throw new error_response_1.BadRequestException("Invalid password");
        const data = (0, token_1.createLoginCredentials)(user);
        return (0, success_response_1.successResponse)({ res, status: 200, message: "user login successfully", data: data });
    };
    registerDeviceToken = async (req, res) => {
        const userId = req.user._id;
        const { deviceToken } = req.body;
        if (!deviceToken || typeof deviceToken !== "string" || !deviceToken.trim()) {
            throw new error_response_1.BadRequestException("deviceToken is required");
        }
        await user_model_1.UserModel.updateOne({ _id: userId }, { $addToSet: { deviceTokens: deviceToken.trim() } });
        return (0, success_response_1.successResponse)({ res, status: 200, message: "Device token registered successfully" });
    };
    forgetpassword = async (req, res) => {
        const { email } = req.body;
        const otp = (0, generateOTP_1.generateOTP)().toString();
        const user = await user_model_1.UserModel.findOneAndUpdate({ email, confirmedAt: { $exists: true }, provider: user_enum_1.providersEnum.SYSTEM }, { $set: { forgetPasswordOTP: otp } }, { returnDocument: "after" });
        if (!user)
            throw new error_response_1.NotFoundException("user not found");
        await (0, send_email_1.sendEmail)({
            to: user.email,
            subject: "Reset password for saraha-app",
            html: `<p>Your OTP code is: <strong>${otp}</strong></p><p>Expires in 10 minutes.</p>`,
        });
        return (0, success_response_1.successResponse)({
            res,
            message: "send to verification code to email successfully"
        });
    };
    resetpassword = async (req, res) => {
        const { otp, newpassword, email } = req.body;
        const user = await user_model_1.UserModel.findOne({ email, provider: user_enum_1.providersEnum.SYSTEM, confirmedAt: { $exists: true }, forgetPasswordOTP: { $exists: true } });
        if (!user)
            throw new error_response_1.NotFoundException("user not found");
        if (String(user.forgetPasswordOTP).trim() !== (String(otp).trim()))
            throw new error_response_1.BadRequestException("Invalid otp");
        const hashedNewpassword = await bcrypt_1.default.hash(newpassword, Number(config_services_1.env.salt));
        await user_model_1.UserModel.updateOne({ email }, { $set: { password: hashedNewpassword }, $unset: { forgetPasswordOTP: "" } });
        return (0, success_response_1.successResponse)({ res, message: "change now for password successfully and you can login again" });
    };
    updatepassword = async (req, res) => {
        const { oldpassword, newpassword } = req.body;
        const user = await user_model_1.UserModel.findById(req.user._id);
        if (!user || !user.password)
            throw new error_response_1.NotFoundException("user not found");
        const isvalidpassword = await (0, hash_1.compareHash)(oldpassword, user.password);
        if (!isvalidpassword)
            throw new error_response_1.BadRequestException("Invalid old password");
        const hashedNewpassword = await bcrypt_1.default.hash(newpassword, Number(config_services_1.env.salt));
        await user_model_1.UserModel.updateOne({ _id: req.user._id }, { $set: { password: hashedNewpassword } });
        return (0, success_response_1.successResponse)({ res, message: "password updated successfully" });
    };
    verifyGoogleAccount = async (idToken) => {
        const client = new google_auth_library_1.OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: config_services_1.env.client_id,
        });
        const payload = ticket.getPayload();
        if (!payload)
            throw new error_response_1.BadRequestException("Invalid Google token payload");
        return payload;
    };
    loginwithgoogle = async (req, res) => {
        const { idToken } = req.body;
        const { email, email_verified, given_name, family_name, picture } = await this.verifyGoogleAccount(idToken);
        if (!email_verified)
            throw new error_response_1.BadRequestException("email not verified");
        const user = await user_model_1.UserModel.findOne({ filter: { email } });
        if (user) {
            //login
            if (user.provider == user_enum_1.providersEnum.GOOGLE) {
                const credentials = await (0, token_1.createLoginCredentials)(user);
                return (0, success_response_1.successResponse)({ res, status: 200, message: "Login successfully", data: { credentials } });
            }
        }
        //create user
        const createdUsers = await user_model_1.UserModel.create([{
                firstName: given_name,
                lastName: family_name,
                email,
                profilePicture: picture,
                provider: user_enum_1.providersEnum.GOOGLE,
            }]);
        const newuser = createdUsers[0];
        if (!newuser)
            throw new error_response_1.BadRequestException("Failed to create Google user");
        const credentials = await (0, token_1.createLoginCredentials)(newuser);
        return (0, success_response_1.successResponse)({ res, status: 201, message: "Login successfully", data: { credentials } });
    };
}
// email, email_verified, given_name, family_name, picture, name
exports.default = new AuthService();
//DTO Data tranfer object
