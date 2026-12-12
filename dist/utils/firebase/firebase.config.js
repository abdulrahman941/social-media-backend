"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.admin = exports.getmessaging = exports.intializeFirebase = void 0;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
exports.admin = firebase_admin_1.default;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const config_services_1 = require("../../config/config.services");
let messaging = null;
const intializeFirebase = () => {
    if (firebase_admin_1.default.apps.length) {
        messaging ??= firebase_admin_1.default.messaging();
        return;
    }
    const keyPath = (0, node_path_1.resolve)(config_services_1.env.firebase_service_account);
    if (!(0, node_fs_1.existsSync)(keyPath)) {
        throw new Error(`firebase service amount key file not found at path:${keyPath}`);
    }
    try {
        const serviceAccount = JSON.parse((0, node_fs_1.readFileSync)(keyPath, "utf-8"));
        firebase_admin_1.default.initializeApp({
            credential: firebase_admin_1.default.credential.cert(serviceAccount)
        });
        messaging = firebase_admin_1.default.messaging();
        console.log("[firebase] admin SDK intialized successfully");
    }
    catch (error) {
        console.log("[firebase] Error intializing admin SDK:", error);
    }
};
exports.intializeFirebase = intializeFirebase;
const getmessaging = () => messaging;
exports.getmessaging = getmessaging;
