import { ImageKit } from "@imagekit/nodejs";
import { Request, Response } from "express";
import { StatusCodes, ReasonPhrases } from "http-status-codes";

import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const getImagekitAuthParams = asyncHandler(
  async (_: Request, res: Response) => {
    console.log("hello world");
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
