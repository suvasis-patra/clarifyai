import express, { Request, Response, NextFunction } from "express";

export const checkWebhookRoute = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.originalUrl.startsWith("/api/v1/cloudinary/webhook")) {
    return express.raw({ type: "*/*" })(req, res, next);
  }

  return express.json()(req, res, next);
};
