import {Router} from "express"
import { authentication } from "../../middleware/authentication.middleware"
import { validation } from "../../middleware/validation.middleware"
import * as validators from "./notification.validation"
import notificationServices from "./notification.services"
const router=Router()
router.use(authentication())
//api for update device token
router.post("/device-token",validation(validators.deviceTokenSchema),notificationServices.deviceToken)
router.delete("/remove-token",validation(validators.deviceTokenSchema),notificationServices.removeDeviceToken)
//----------------------------------------------------------------------------------------------------------------------
router.get("/",validation(validators.listNotificationSchema),notificationServices.listAllNotification)
router.get("/unread-count",notificationServices.unreadCount)
router.patch("/mark-as-read/:notificationId",validation(validators.notificationParamsSchema),notificationServices.markAsRead)
router.patch("/mark-all-as-read",notificationServices.markAllAsRead)
router.delete("/delete/:notificationId",validation(validators.notificationParamsSchema),notificationServices.deleteNotification)
router.delete("/delete",notificationServices.clearall)

export default router