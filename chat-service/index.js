/**
 * chat-service/index.js
 *
 * Local replacement for supabase/functions/chat edge function.
 * Exposes:  POST /chat   (same interface the frontend expects)
 * Streams:  text/event-stream  (Server-Sent Events, same as original)
 * Model:    Llama 3.3 70B (via Groq)
 */

import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Groq from "groq-sdk";
import cors from "cors";
import express from "express";

// Load .env from the project root (one level up from chat-service/)
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const app = express();
const PORT = process.env.PORT || 3100;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// ── Middleware ──────────────────────────────────────────────────
app.use(express.json());
app.use(
  cors({
    origin: "*",
    allowedHeaders: [
      "authorization",
      "x-client-info",
      "apikey",
      "content-type",
      "x-supabase-client-platform",
      "x-supabase-client-platform-version",
      "x-supabase-client-runtime",
      "x-supabase-client-runtime-version",
    ],
  })
);

// ── Health check ────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", model: "llama-3.3-70b-versatile" });
});

// ── Chat endpoint ───────────────────────────────────────────────
app.post("/chat", async (req, res) => {
  if (!GROQ_API_KEY) {
    return res.status(500).json({
      error: "GROQ_API_KEY is not configured in the chat service",
    });
  }

  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array is required" });
  }

  // ── SSE headers ───────────────────────────────────────────────
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.flushHeaders();

  const SYSTEM_PROMPT = `You are Smart Bot, an AI learning assistant for SkillForge, an AI-powered learning management platform.
You help students with course content, answer questions about their studies, assist with assessments,
and provide guidance on skill development and career placements. Be concise, encouraging, and educational.`;

  try {
    const groq = new Groq({ apiKey: GROQ_API_KEY });

    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const ssePayload = {
        choices: [
          {
            delta: chunk.choices[0]?.delta ?? {},
            index: 0,
            finish_reason: chunk.choices[0]?.finish_reason ?? null,
          },
        ],
      };
      res.write(`data: ${JSON.stringify(ssePayload)}\n\n`);
    }

    res.write("data: [DONE]\n\n");
    res.end();

  } catch (err) {
    console.error("Groq stream error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message ?? "Unknown error" });
    } else {
      res.write(`data: ${JSON.stringify({ error: err.message ?? "Unknown error" })}\n\n`);
      res.end();
    }
  }
});

// ── Start ───────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Chat service running on http://localhost:${PORT}`);
  console.log(`    POST http://localhost:${PORT}/chat`);
  if (!GROQ_API_KEY) {
    console.warn("⚠️    GROQ_API_KEY not set — requests will fail!");
  }
});
