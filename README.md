# 🚀 Quick.ai – Full Stack AI SaaS Platform

An advanced Full Stack AI SaaS application built using the **PERN Stack** with multiple AI-powered tools like image generation, background removal, object removal, blog generation, and resume review.

## 🌐 Live Features

* ✍️ AI Blog Title Generator
* 📝 AI Article Writer
* 🎨 AI Image Generator
* 🖼️ AI Background Remover
* ❌ AI Object Remover
* 📄 AI Resume Reviewer
* 🌍 Community Image Sharing
* 🔐 Authentication with Clerk
* ☁️ Cloudinary Image Storage
* ⚡ Responsive Modern UI

---

## Run locally with Node 22

The React/Vite frontend and Express API use strict TypeScript. Use two terminals from the repository root. Copy each directory’s `.env.example` to `.env` and fill in the values before starting. The server expects a Neon database with the existing `creations` table and Clerk configured with the `premium` plan.

| Directory | Start | Check |
| --- | --- | --- |
| `Server` | `npm ci` then `npm run dev` | `npm run build` then `npm test` |
| `client` | `npm ci` then `npm run dev` | `npm run lint` then `npm run build` |

Open http://localhost:5173. The API listens on port 3000 by default. The smoke tests use dummy values and make no external service calls.

## Deploy both projects on Vercel

Import the same GitHub repository twice. Select a branch containing the TypeScript migration. Use Node 22 and the framework defaults for both projects.

1. Set the API root to `Server` (capital S) and choose Express. Set the variables from [Server/.env.example](Server/.env.example) with fresh credentials. Use the frontend origin for `CLIENT_URL`, without a trailing slash. The API exports the Express app from `server.ts`. Only `local.ts` starts a listener.
2. Set the frontend root to `client` and choose Vite. Set `VITE_BASE_URL` to the HTTPS API origin without `/api`. Set `VITE_CLERK_PUBLISHABLE_KEY` to the publishable key from the same Clerk instance. All VITE_ values are public.
3. Confirm the assigned frontend domain in Clerk and update `CLIENT_URL` on the API if necessary. Redeploy after changing environment variables. Configure preview origins and credentials separately if using previews.
4. Check `/health` on the API, refresh `/ai/write-article` on the frontend, then sign in and generate an article. Confirm it appears in your history. Uploads are limited to 4 MB.

Keep database credentials, Clerk secret, Groq key and Cloudinary credentials on the server only. Revoke any secret previously committed to Git. Do not reuse old values.

# 🔥 Features Breakdown

## 📝 AI Writing Tools

* Blog Title Generation
* Full Article Writing
* SEO Friendly Content

## 🎨 AI Image Tools

* AI Image Generation
* Remove Background
* Remove Objects from Images

## 📄 Resume AI

* Resume Review
* Skill Suggestions
* ATS Optimization

## 🌍 Community Section

* Publish AI Creations
* Explore Community Posts
* Share Generated Images

---

# 🔐 Authentication

This project uses **Clerk Authentication** for:

* Sign In / Sign Up
* Session Management
* User Protection
* Secure APIs

---

# ☁️ Cloudinary Integration

Cloudinary is used for:

* Image Hosting
* Image Optimization
* AI Image Transformations

---

# 📦 API Routes

## AI Routes

```bash
/api/ai/generate-article
/api/ai/generate-blog-title
/api/ai/generate-image
/api/ai/remove-image-background
/api/ai/remove-image-object
/api/ai/resume-review
```

---

## User Routes

```bash
/api/user/get-user-creations
/api/user/get-published-creations
/api/user/toggle-like-creations
```

---

# 📈 Future Improvements

* 💳 Stripe Subscription System
* 🤖 AI Chat Assistant
* 📊 Analytics Dashboard
* 🧠 Multiple AI Model Support
* 🌐 Social Sharing
* 📱 Mobile Responsive Improvements

---

# 🤝 Contributing

Pull requests are welcome.

For major changes, please open an issue first to discuss what you would like to change.

---

# 📄 License

MIT License

---

# 👨‍💻 Author

## Dhiraj Kumar

* GitHub: https://github.com/Offical-Dhiraj
* LinkedIn: Add Your LinkedIn
* Portfolio: Add Your Portfolio

---

# ⭐ Support

If you like this project:

* ⭐ Star the repository
* 🍴 Fork the project
* 🛠️ Contribute improvements
* 📢 Share with others
