import express from "express";
import cors from "cors";
import { errorHandler } from "./middlewares/error.middleware";
import imagekitRouter from "./routes/imagekit.route";

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use("/api/v1/imagekit", imagekitRouter);

app.use(errorHandler);

export { app };
