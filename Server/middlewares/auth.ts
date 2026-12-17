import { getAuth } from "@clerk/express";
import type { RequestHandler } from "express";

export const auth: RequestHandler = (req, res, next) => {
  const { userId, has } = getAuth(req);
  if (!userId) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }
  res.locals.userId = userId;
  res.locals.plan = has({ plan: "premium" }) ? "premium" : "free";
  next();
};

export type ProtectedHandler<Body = unknown> = RequestHandler<
  Record<string, string>, unknown, Body, Record<string, string>,
  { userId: string; plan: "premium" | "free" }
>;
