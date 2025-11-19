import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { prisma } from "../lib/db";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const getDocProcessingStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { docId } = req.params;
    const userId = req.headers["userId"] as string;
    if (!docId) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "Document ID is missing");
    }
    if (!userId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized user");
    }
    try {
      const doc = await prisma.document.findUnique({
        where: { cloudinaryAssetId: docId, userId },
        select: { id: true, status: true, fileName: true },
      });
      if (!doc) {
        throw new ApiError(
          StatusCodes.NOT_FOUND,
          `Document with id ${docId} not found`
        );
      }
      res.status(StatusCodes.OK).json(new ApiResponse({ ...doc }, "success"));
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Failed to get status"
      );
    }
  }
);
