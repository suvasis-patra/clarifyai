import express from "express";
import { errorHandler } from "./middlewares/error.middleware";
import imagekitRouter from "./routes/imagekit.route";

const app = express();

app.use(express.json());

app.use("/api/v1/imagekit", imagekitRouter);

app.use(errorHandler);

export { app };
