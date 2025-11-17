import express from "express";
import cors from "cors";
import { errorHandler } from "./middlewares/error.middleware";
import cloudinaryRouter from "./routes/cloudinary.route";
import { checkWebhookRoute } from "./middlewares/checkRoute.middleware";

const app = express();

app.use(checkWebhookRoute);

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use("/api/v1/cloudinary", cloudinaryRouter);

app.use(errorHandler);

export { app };
