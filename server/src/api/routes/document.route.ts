import { Router } from "express";

import { checkUserAuth } from "../middlewares/auth.middleware";
import { getDocProcessingStatus } from "../controllers/document.controller";

const router = Router();

router.route("/status/:docId").get(checkUserAuth, getDocProcessingStatus);

export default router;
