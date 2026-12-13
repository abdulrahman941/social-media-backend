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
const getServiceAccount = () => {
    if (config_services_1.env.firebase_service_account_json) {
        return JSON.parse(config_services_1.env.firebase_service_account_json);
    }
    if (config_services_1.env.firebase_project_id &&
        config_services_1.env.firebase_client_email &&
        config_services_1.env.firebase_private_key) {
        return {
            projectId: config_services_1.env.firebase_project_id,
            clientEmail: config_services_1.env.firebase_client_email,
            privateKey: config_services_1.env.firebase_private_key.replace(/\\n/g, "\n"),
        };
    }
    if (!config_services_1.env.firebase_service_account) {
        throw new Error("Missing Firebase service account configuration");
    }
    const keyPath = (0, node_path_1.resolve)(process.cwd(), config_services_1.env.firebase_service_account);
    if (!(0, node_fs_1.existsSync)(keyPath)) {
        throw new Error(`firebase service account key file not found at path:${keyPath}`);
    }
    return JSON.parse((0, node_fs_1.readFileSync)(keyPath, "utf-8"));
};
const intializeFirebase = () => {
    if (firebase_admin_1.default.apps.length) {
        messaging ??= firebase_admin_1.default.messaging();
        return;
    }
    try {
        const serviceAccount = getServiceAccount();
        firebase_admin_1.default.initializeApp({
            credential: firebase_admin_1.default.credential.cert(serviceAccount),
        });
        messaging = firebase_admin_1.default.messaging();
        console.log("[firebase] admin SDK initialized successfully");
    }
    catch (error) {
        console.log("[firebase] Error initializing admin SDK:", error);
        throw error;
    }
};
exports.intializeFirebase = intializeFirebase;
const getmessaging = () => messaging;
exports.getmessaging = getmessaging;
// import admin from "firebase-admin"
// import { existsSync,readFileSync } from "node:fs"
// import {resolve} from "node:path"
// import {env} from "../../config/config.services"
// let messaging:admin.messaging.Messaging|null=null
// export const intializeFirebase=():void=>{
//     if (admin.apps.length) {
//         messaging ??= admin.messaging()
//         return
//     }
//     const keyPath=resolve(env.firebase_service_account)
//     if(!existsSync(keyPath)){
//         throw new Error(`firebase service amount key file not found at path:${keyPath}`)
//     }
//     try {
//         const serviceAccount=JSON.parse(readFileSync(keyPath,"utf-8"))as admin.ServiceAccount
//         admin.initializeApp({
//             credential:admin.credential.cert(serviceAccount)
//         })
//          messaging=admin.messaging()
//         console.log("[firebase] admin SDK intialized successfully")
//     } catch (error) {
//         console.log("[firebase] Error intializing admin SDK:",error)
//     }
// }
// export const getmessaging=():admin.messaging.Messaging |null=>messaging
// export {admin}
