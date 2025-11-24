import cloudinary from "cloudinary";
import { Request, Response } from "express";
import { DocumentStatus } from "@prisma/client";
import { StatusCodes, ReasonPhrases } from "http-status-codes";

import { prisma } from "../lib/db";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { verifySignature } from "../utils/cloudinary";
import { processingQueue } from "../../queue/processingQueue";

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
          url: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/raw/upload`,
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
    const data = JSON.parse(payload.toString("utf8"));
    const fileMetadata = {
      userId: data.asset_folder.split("/")[1],
      cloudinaryPublicId: data.public_id,
      cloudinaryUrl: data.secure_url,
      fileName: data.original_filename,
      mimeType: `application/${data.format}`,
      fileSize: data.bytes,
      pageCount: data.pages,
      status: DocumentStatus.UPLOADED,
      cloudinaryAssetId: data.asset_id,
    };
    try {
      const file = await prisma.document.create({ data: { ...fileMetadata } });
      await processingQueue.add("pdf-processing", {
        docId: file.id,
        cloudinaryPublicId: file.cloudinaryPublicId,
        cloudinaryAssetId: file.cloudinaryAssetId,
        userId: fileMetadata.userId,
      });
    } catch (error) {
      console.log(error);
    }
    console.log(data);
    res.status(StatusCodes.OK).json({ received: true });
  }
);
