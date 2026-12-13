import admin from "firebase-admin"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { env } from "../../config/config.services"

let messaging: admin.messaging.Messaging | null = null

const getServiceAccount = (): admin.ServiceAccount => {
    if (env.firebase_service_account_json) {
        return JSON.parse(env.firebase_service_account_json) as admin.ServiceAccount
    }

    if (
        env.firebase_project_id &&
        env.firebase_client_email &&
        env.firebase_private_key
    ) {
        return {
            projectId: env.firebase_project_id,
            clientEmail: env.firebase_client_email,
            privateKey: env.firebase_private_key.replace(/\\n/g, "\n"),
        } as admin.ServiceAccount
    }

    if (!env.firebase_service_account) {
        throw new Error("Missing Firebase service account configuration")
    }

    const keyPath = resolve(process.cwd(), env.firebase_service_account)
    if (!existsSync(keyPath)) {
        throw new Error(`firebase service account key file not found at path:${keyPath}`)
    }

    return JSON.parse(readFileSync(keyPath, "utf-8")) as admin.ServiceAccount
}

export const intializeFirebase = (): void => {
    if (admin.apps.length) {
        messaging ??= admin.messaging()
        return
    }

    try {
        const serviceAccount = getServiceAccount()
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        })
        messaging = admin.messaging()
        console.log("[firebase] admin SDK initialized successfully")
    } catch (error) {
        console.log("[firebase] Error initializing admin SDK:", error)
        throw error
    }
}

export const getmessaging = (): admin.messaging.Messaging | null => messaging

export { admin }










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
