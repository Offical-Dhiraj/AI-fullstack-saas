import type { RequestHandler } from "express";
import sql from "../config/db.js";
import type { ProtectedHandler } from "../middlewares/auth.js";

export const getUserCreations: ProtectedHandler = async (_req, res) => {
  const creations = await sql`
    SELECT * FROM creations WHERE user_id = ${res.locals.userId}
    ORDER BY created_at DESC`;
  res.json({ success: true, message: creations });
};

export const getPublishedCreations: RequestHandler = async (_req, res) => {
  const creations = await sql`
    SELECT id, prompt, content, type, created_at FROM creations
    WHERE publish = true ORDER BY created_at DESC`;
  res.json({ success: true, message: creations });
};

export const toggleLikeCreation: ProtectedHandler<{ id: number | string }> = async (req, res) => {
  const { userId } = res.locals;
  const [creation] = await sql`
    UPDATE creations SET likes = CASE
      WHEN ${userId} = ANY(likes) THEN array_remove(likes, ${userId}::text)
      ELSE array_append(likes, ${userId}::text)
    END
    WHERE id = ${req.body.id} AND publish = true
    RETURNING ${userId} = ANY(likes) AS liked`;
  if (!creation) {
    res.status(404).json({ success: false, message: "Creation not found" });
    return;
  }
  res.json({ success: true, message: creation.liked ? "Creation liked" : "Creation unliked" });
};
