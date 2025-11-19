import cors from "cors";
import express from "express";
import { toNodeHandler } from "better-auth/node";

import { auth } from "./lib/auth";
import documentRouter from "./routes/document.route";
import cloudinaryRouter from "./routes/cloudinary.route";
import { errorHandler } from "./middlewares/error.middleware";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use("/api/v1/cloudinary", cloudinaryRouter);
app.use("/api/v1/documents", documentRouter);

app.use(errorHandler);

export { app };
