import { validation } from "../../middleware/validation.middleware";
import * as validators from "./auth.validation"
import authServices from "./auth.services";
import {Router} from "express"
import { authentication } from "../../middleware/authentication.middleware";

const router=Router()

router.post("/signup",validation(validators.signupSchema),authServices.signup)
router.patch("/confirm-email",validation(validators.confirmEmailSchema),authServices.confirmEmail)
router.post("/login",validation(validators.loginSchema),authServices.Login)
router.patch("/device-token",authentication(),authServices.registerDeviceToken);
router.patch("/forgetpassword",validation(validators.forgetpasswordSchema),authServices.forgetpassword)
router.patch("/resetpassword",validation(validators.resetpasswordSchema),authServices.resetpassword)
router.patch("/updatepassword",validation(validators.updatepasswordSchema),authentication(),authServices.updatepassword)
router.post("/social-login",authServices.loginwithgoogle)

export default router