import { ImageKit } from "@imagekit/nodejs";
import { Request, Response } from "express";
import { StatusCodes, ReasonPhrases } from "http-status-codes";

import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

export const getImagekitAuthParams = asyncHandler(
  async (_: Request, res: Response) => {
    const client = new ImageKit({
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
    });

    const { expire, signature, token } =
      client.helper.getAuthenticationParameters();
    res.status(StatusCodes.OK).json(
      new ApiResponse(
        {
          expire,
          signature,
          token,
          publicKey: process.env.IMAGEKIT_PUBLIC_KEY! || "",
        },
        ReasonPhrases.OK
      )
    );
  }
);

export const handleImagekitWebhook = asyncHandler(
  async (req: Request, res: Response) => {
    console.log("inside webhook handler");
    const client = new ImageKit({
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
      webhookSecret: process.env.IMAGEKIT_WEBHOOK_SECRET!,
    });
    try {
      const sanitizedHeaders = Object.fromEntries(
        Object.entries(req.headers).filter(([_, v]) => typeof v === "string")
      ) as Record<string, string>;

      const event = client.webhooks.unwrap(req.body, {
        headers: sanitizedHeaders,
      });
      console.log("Verified webhook event:", event.type);
      switch (event.type) {
        case "upload.post-transform.success":
          console.log("Post-transform success:", event.data.url);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
      res.json({ received: true });
    } catch (error: any) {
      console.log("Webhook error: ", error);
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        `Webhook error: ${error.message}`
      );
    }
  }
);
