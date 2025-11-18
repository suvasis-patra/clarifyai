import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { errorHandler } from "./middlewares/error.middleware";
import cloudinaryRouter from "./routes/cloudinary.route";
import { auth } from "./lib/auth";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use("/api/v1/cloudinary", cloudinaryRouter);

app.use(errorHandler);

export { app };
