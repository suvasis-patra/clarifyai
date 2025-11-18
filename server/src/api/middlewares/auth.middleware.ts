import { StatusCodes } from "http-status-codes";
import { NextFunction, Request, Response } from "express";

import { auth } from "../lib/auth";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { getUserInfo } from "../utils/user";

export const checkUserAuth = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const session = await getUserInfo(req);

    if (!session || !session.user) {
      res
        .status(StatusCodes.UNAUTHORIZED)
        .json(new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized user"));
      return;
    }
    req.headers["userId"] = session.user.id;

    next();
  }
);
