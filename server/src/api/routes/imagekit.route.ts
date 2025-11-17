import express, { Router } from "express";
import {
  getImagekitAuthParams,
  handleImagekitWebhook,
} from "../controllers/imagekit.controller";

const router = Router();

router.route("/auth").get(getImagekitAuthParams);
router
  .route("/webhook")
  .post(express.raw({ type: "application/json" }), handleImagekitWebhook);

export default router;
