import express, { Router } from "express";
import {
  generateSignedURL,
  handleCloudinaryWebhook,
} from "../controllers/cloudinary.controller";

const router = Router();

router.route("/signed-url").get(generateSignedURL);
router
  .route("/webhook")
  .post(express.raw({ type: "application/json" }), handleCloudinaryWebhook);

export default router;
