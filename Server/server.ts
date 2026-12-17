import { MulterError } from "multer";
import type { ErrorRequestHandler } from "express";
import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import aiRouter from "./routes/aiRoutes.js";
import connectCloudinary from "./config/cloudinary.js";
import userRouter from "./routes/userRoutes.js";

const app = express();
connectCloudinary();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.get("/health", (_req, res) => { res.json({ ok: true }); });
app.use(clerkMiddleware());

app.use("/api/ai", aiRouter);
app.use("/api/user", userRouter);

const onError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof MulterError) {
    res.status(400).json({ success: false, message: "Invalid upload. Maximum file size is 4 MB." });
    return;
  }
  res.status(500).json({ success: false, message: "Request failed" });
};
app.use(onError);

export default app;
