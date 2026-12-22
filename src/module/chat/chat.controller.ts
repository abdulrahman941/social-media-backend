import { Router } from "express";
import { authentication } from "../../middleware/authentication.middleware";
import * as validators from "./chat.validation";
import chatService from "./chat.services";
import { validation } from "../../middleware/validation.middleware";

const router = Router();

router.use(authentication());

router.get(
  "/",
  validation(validators.conversationsSchema),
  chatService.listConversation
);

router.get("/unread-count", chatService.unreadCount);

router.get(
  "/:userId",
  validation(validators.getMessageSchema),
  chatService.getMessage
);

export default router;