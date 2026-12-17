import OpenAI from "openai";
import sql from "../config/db.js";
import type { ProtectedHandler } from "../middlewares/auth.js";
import { v2 as cloudinary } from "cloudinary";
import { PDFParse } from "pdf-parse";
import type { UploadApiOptions, UploadApiResponse } from "cloudinary";

function uploadImage(buffer: Buffer, options: UploadApiOptions = {}) {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) reject(error ?? new Error("Image upload failed"));
      else resolve(result);
    }).end(buffer);
  });
}

type Prompt = { prompt: string; length?: number; publish?: boolean };

// ================= AI SETUP =================
const AI = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// ================= ARTICLE =================
export const generateArticle: ProtectedHandler<Prompt> = async (req, res) => {
  try {
    const { userId } = res.locals;
    const { prompt, length } = req.body;

    if (!prompt) {
      return res.json({ success: false, message: "Prompt required" });
    }

    const response = await AI.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: Number(length) || 200,
    });

    const content = response.choices[0]?.message.content;
    if (!content) throw new Error("Empty AI response");

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'article')
    `;

    res.json({ success: true, content });

  } catch {
    res.json({ success: false, message: "Unable to complete this request" });
  }
};

// ================= BLOG TITLE =================
export const generateBlogTitle: ProtectedHandler<Prompt> = async (req, res) => {
  try {
    const { userId } = res.locals;
    const { prompt } = req.body;

    if (!prompt) {
      return res.json({ success: false, message: "Prompt required" });
    }

    const response = await AI.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 50,
    });

    const content = response.choices[0]?.message.content;
    if (!content) throw new Error("Empty AI response");

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'blog-title')
    `;

    res.json({ success: true, content });

  } catch {
    res.json({ success: false, message: "Unable to complete this request" });
  }
};

// ================= IMAGE GENERATION =================
export const generateImage: ProtectedHandler<Prompt> = async (req, res) => {
  try {
    const { userId } = res.locals;
    const { prompt, publish } = req.body;

    if (!prompt) {
      return res.json({ success: false, message: "Prompt required" });
    }

    if (res.locals.plan !== "premium") {
      return res.json({
        success: false,
        message: "Premium only feature",
      });
    }

    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;

    const upload = await cloudinary.uploader.upload(imageUrl);

    await sql`
      INSERT INTO creations (user_id, prompt, content, type, publish)
      VALUES (${userId}, ${prompt}, ${upload.secure_url}, 'image', ${publish ?? false})
    `;

    res.json({
      success: true,
      content: upload.secure_url,
    });

  } catch {
    res.json({ success: false, message: "Unable to complete this request" });
  }
};

// ================= REMOVE BACKGROUND =================
export const removeImageBackground: ProtectedHandler = async (req, res) => {
  try {
    const { userId } = res.locals;
    const image = req.file;
    const plan = res.locals.plan;

    if (!image) {
      return res.json({ success: false, message: "Image required" });
    }

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "Premium only feature",
      });
    }

    const { secure_url } = await uploadImage(image.buffer, {
      transformation: [
        {
          effect: "background_removal",
          background_removal: "remove_the_background",
        },
      ],
    });

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, 'Remove background', ${secure_url}, 'image')
    `;

    res.json({
      success: true,
      content: secure_url,
    });

  } catch {
    res.json({ success: false, message: "Unable to complete this request" });
  }
};

// ================= REMOVE OBJECT =================
export const removeImageObject: ProtectedHandler<{ object: string }> = async (req, res) => {
  try {
    const { userId } = res.locals;
    const { object } = req.body;
    const image = req.file;
    const plan = res.locals.plan;

    if (!image || !object) {
      return res.json({ success: false, message: "Image and object required" });
    }

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "Premium only feature",
      });
    }

    const { public_id } = await uploadImage(image.buffer);

    const imageUrl = cloudinary.url(public_id, {
      transformation: [{ effect: `gen_remove:${object}` }],
      resource_type: "image",
    });

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${`Removed ${object}`}, ${imageUrl}, 'image')
    `;

    res.json({
      success: true,
      content: imageUrl,
    });

  } catch {
    res.json({ success: false, message: "Unable to complete this request" });
  }
};

// ================= RESUME REVIEW =================
export const resumeReview: ProtectedHandler = async (req, res) => {
  try {
    const { userId } = res.locals;
    const resume = req.file;
    const plan = res.locals.plan;

    if (!resume) {
      return res.json({ success: false, message: "Resume required" });
    }

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "Premium only feature",
      });
    }

    const pdf = new PDFParse({ data: resume.buffer });
    const pdfData = await pdf.getText().finally(() => pdf.destroy());

    const prompt = `Review this resume and give feedback:\n\n${pdfData.text}`;

    const response = await AI.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message.content;
    if (!content) throw new Error("Empty AI response");

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, 'Resume review', ${content}, 'resume-review')
    `;

    res.json({
      success: true,
      content,
    });

  } catch {
    res.json({ success: false, message: "Unable to complete this request" });
  }
};
