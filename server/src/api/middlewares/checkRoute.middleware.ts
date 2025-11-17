import express, { Request, Response, NextFunction } from "express";

export const checkWebhookRoute = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.originalUrl.startsWith("/api/v1/cloudinary/webhook")) {
    next();
  } else {
    express.json()(req, res, next);
  }
};
