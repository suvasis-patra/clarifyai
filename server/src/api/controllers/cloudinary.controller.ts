import cloudinary from "cloudinary";
import { Request, Response } from "express";
import { StatusCodes, ReasonPhrases } from "http-status-codes";

import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { verifySignature } from "../utils/cloudinary";

export const generateSignedURL = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.headers["userId"] as string;
    if (!userId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized user");
    }
    const timestamp = Math.floor(new Date().getTime() / 1000) - 50 * 60;
    const signature = cloudinary.v2.utils.api_sign_request(
      { timestamp, folder: `user_asset/${userId}` },
      process.env.CLOUDINARY_API_SECRET!
    );

    res.status(StatusCodes.OK).json(
      new ApiResponse(
        {
          timestamp,
          signature,
          url: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
          apiKey: process.env.CLOUDINARY_API_KEY,
          folder: `user_asset/${userId}`,
        },
        ReasonPhrases.OK
      )
    );
  }
);

export const handleCloudinaryWebhook = asyncHandler(
  async (req: Request, res: Response) => {
    const payload = req.body;
    const timestamp = req.header("X-Cld-Timestamp");
    const signature = req.header("X-Cld-Signature");
    if (!timestamp || !signature) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "Missing signature headers");
    }
    const rawBodyString = payload.toString("utf8");
    const isSignatureValid = verifySignature({
      reqBody: rawBodyString,
      signature,
      timestamp: parseInt(timestamp, 10),
    });

    if (!isSignatureValid) {
      throw new ApiError(StatusCodes.BAD_REQUEST, ReasonPhrases.BAD_REQUEST);
    }
    console.log(JSON.parse(payload.toString("utf8")));
    res.status(StatusCodes.OK).json({ received: true });
  }
);
