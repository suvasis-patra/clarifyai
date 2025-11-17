import { ImageKit } from "@imagekit/nodejs";
import { asyncHandler } from "../utils/asyncHandler";
import { Request, Response } from "express";
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { ApiResponse } from "../utils/ApiResponse";

export const getImagekitAuthParams = asyncHandler(
  async (_: Request, res: Response) => {
    const client = new ImageKit({
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
    });

    const { expire, signature, token } =
      client.helper.getAuthenticationParameters();
    res
      .status(StatusCodes.OK)
      .json(new ApiResponse({ expire, signature, token }, ReasonPhrases.OK));
  }
);
