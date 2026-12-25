"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const validation_middleware_1 = require("../../middleware/validation.middleware");
const validators = __importStar(require("./auth.validation"));
const auth_services_1 = __importDefault(require("./auth.services"));
const express_1 = require("express");
const authentication_middleware_1 = require("../../middleware/authentication.middleware");
const router = (0, express_1.Router)();
router.post("/signup", (0, validation_middleware_1.validation)(validators.signupSchema), auth_services_1.default.signup);
router.patch("/confirm-email", (0, validation_middleware_1.validation)(validators.confirmEmailSchema), auth_services_1.default.confirmEmail);
router.post("/login", (0, validation_middleware_1.validation)(validators.loginSchema), auth_services_1.default.Login);
router.patch("/device-token", (0, authentication_middleware_1.authentication)(), auth_services_1.default.registerDeviceToken);
router.patch("/forgetpassword", (0, validation_middleware_1.validation)(validators.forgetpasswordSchema), auth_services_1.default.forgetpassword);
router.patch("/resetpassword", (0, validation_middleware_1.validation)(validators.resetpasswordSchema), auth_services_1.default.resetpassword);
router.patch("/updatepassword", (0, validation_middleware_1.validation)(validators.updatepasswordSchema), (0, authentication_middleware_1.authentication)(), auth_services_1.default.updatepassword);
router.post("/social-login", auth_services_1.default.loginwithgoogle);
exports.default = router;
