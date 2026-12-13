import admin from "firebase-admin";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { env } from "../../config/config.services";

let messaging: admin.messaging.Messaging | null = null;

export const intializeFirebase = (): void => {
  if (admin.apps.length) {
    messaging ??= admin.messaging();
    return;
  }

  const rawValue = env.firebase_service_account?.trim();
  if (!rawValue) {
    throw new Error("firebase_service_account is missing");
  }

  let serviceAccount: admin.ServiceAccount;

  if (rawValue.startsWith("{")) {
    serviceAccount = JSON.parse(rawValue) as admin.ServiceAccount;
  } else {
    const keyPath = resolve(rawValue);
    if (!existsSync(keyPath)) {
      throw new Error(`firebase service amount key file not found at path:${keyPath}`);
    }
    serviceAccount = JSON.parse(readFileSync(keyPath, "utf-8")) as admin.ServiceAccount;
  }

  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    messaging = admin.messaging();
    console.log("[firebase] admin SDK intialized successfully");
  } catch (error) {
    console.log("[firebase] Error intializing admin SDK:", error);
  }
};

export const getmessaging = (): admin.messaging.Messaging | null => messaging;

export { admin };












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
