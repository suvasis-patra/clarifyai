import express, { Router } from "express";
import {
  generateSignedURL,
  handleCloudinaryWebhook,
} from "../controllers/cloudinary.controller";
import { checkUserAuth } from "../middlewares/auth.middleware";

const router = Router();

router.route("/signed-url").get(checkUserAuth, generateSignedURL);
router
  .route("/webhook")
  .post(express.raw({ type: "application/json" }), handleCloudinaryWebhook);

export default router;
