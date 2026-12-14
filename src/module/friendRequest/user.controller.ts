import {Router} from "express"
import { authentication } from "../../middleware/authentication.middleware"
import { validation } from "../../middleware/validation.middleware"
import * as validators from "./user.validation"
import userServices from "./user.services"
import { cloudFileUpload, fileValidation } from "../../utils/multer/cloud.multer"


const router=Router()

router.use(authentication())
router.post("/friend-request/:userId",validation(validators.userIdParamsSchema),userServices.sendFriendRequest)
router.get("/friend-request",userServices.listFriendRequest)
router.patch("/friend-request/:requestId/accept",validation(validators.requestIdParamsSchema),userServices.acceptFriendRequest)
router.delete("/friend-request/:requestId/reject",validation(validators.requestIdParamsSchema),userServices.rejectFriendRequest)
router.delete("/friend/:userId",validation(validators.userIdParamsSchema),userServices.removeFriend)
router.patch("/block/:userId",validation(validators.userIdParamsSchema),userServices.blockUser)
router.patch("/unblock/:userId",validation(validators.userIdParamsSchema),userServices.unblockUser)
router.post("/upload-picture",cloudFileUpload({validation:fileValidation.image,maxSizeMB: 5,}).single("profilePicture"),userServices.uploadProfilePicture)
router.get("/get-profile",userServices.getProfile)
router.get('/search',userServices.searchUsers);
export default router