import { Router } from "express";
import { getImagekitAuthParams } from "../controllers/imagekit.controller";

const router = Router();

router.route("/auth").get(getImagekitAuthParams);

export default router;
