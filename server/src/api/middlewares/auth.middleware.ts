import { StatusCodes } from "http-status-codes";
import { NextFunction, Request, Response } from "express";

import { auth } from "../lib/auth";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const checkUserAuth = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const fetchHeaders = new Headers();

    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === "string") {
        fetchHeaders.append(key, value);
      }
    }
    const session = await auth.api.getSession({ headers: fetchHeaders });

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
