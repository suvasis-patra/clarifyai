import { Router } from "express";

import { checkUserAuth } from "../middlewares/auth.middleware";
import {
  getDocProcessingStatus,
  handleChatWithDocs,
} from "../controllers/document.controller";

const router = Router();

router.route("/status/:docId").get(checkUserAuth, getDocProcessingStatus);
router.route("/chat/:docId").get(checkUserAuth, handleChatWithDocs);

export default router;
