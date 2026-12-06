/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import net from "net";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
const hasExplicitPort = Boolean(process.env.PORT);
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Middleware
app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes FIRST
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Streetwear styling advice route using Gemini API
app.post("/api/get-fit-advice", async (req, res) => {
  try {
    const { heightCm, preferredSize, fitTitle, itemNames, vibe } = req.body;

    if (!heightCm || !preferredSize || !fitTitle || !itemNames) {
      return res.status(400).json({ error: "Missing required style context values" });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      // Graceful fallback description when key is not actual or missing
      return res.json({
        advice: `### ⚠️ ATELIER SECURE BYPASS\n\nTo unlock bespoke AI digital draping advice curated instantly for your profile, configure your **GEMINI_API_KEY** secret in Google AI Studio via the **Settings > Secrets** menu.\n\n#### Direct Atelier Sizing Advice for **${fitTitle}**:\n- For a customer of **${heightCm} CM**, our measurements recommend **Size ${preferredSize}** to maintain the designer's intended proportions.\n- Under an **${vibe}** preference, the fluid linens and silk gabardine exhibit a beautiful draping curve. Consider styling these pieces loosely without buttoning the outerwear. View more details inside your secure shopping bag.`
      });
    }

    const systemInstruction = 
      "You are an elite master couturier and personal stylist for 'BHƎИDƎ', an ultra-exclusive luxury fashion and fine jewelry label. " +
      "You speak with refined, intellectual, warm, and highly expert authority, similar to master tailors in Milan, Mumbai, and Paris. " +
      "No amateur language, no buzzwords. Keep recommendations focused on architectural silhouette curves, luxury linen and silk textures, and bespoke jewelry placements.";

    const prompt = 
      `Deliver bespoke styling and drape advice for the look lookbook: "${fitTitle}".\n` +
      `The look consists of these fine garments: ${itemNames}.\n\n` +
      `Customer profile:\n` +
      `- Height: ${heightCm} cm\n` +
      `- Standard size preference: ${preferredSize}\n` +
      `- Alignment vibe preference: "${vibe}"\n\n` +
      `In extremely polished and structured Markdown, please deliver:\n` +
      `1. **ARCHITECTURAL SILHOUETTE ANALYSIS**: Explain how these pieces visually fall on a ${heightCm} cm frame, advising whether to stick with ${preferredSize} or resize for a pristine "${vibe}" silhouette.\n` +
      `2. **LUXURY DECORATION COMPOSITION**: Give one highly precise designer styling secret (e.g. cuff folding patterns, necklace coordination, or open-belt cascades) to wear these items with red-carpet ready elegant presence.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    const advice = response.text || "No recommendations generated.";
    return res.json({ advice });

  } catch (error: any) {
    console.error("Gemini API Error in backend:", error);
    return res.status(500).json({
      error: "Failed to generate styling advice",
      details: error.message || error
    });
  }
});

/** Find the first free TCP port starting at `startPort` to avoid HMR port collisions. */
function findAvailablePort(startPort: number, maxAttempts = 20): Promise<number> {
  return new Promise((resolve, reject) => {
    const attempt = (port: number, remaining: number) => {
      const probe = net.createServer();
      probe.unref();
      probe.once("error", (err: NodeJS.ErrnoException) => {
        if (err.code === "EADDRINUSE" && remaining > 0) {
          attempt(port + 1, remaining - 1);
        } else {
          reject(err);
        }
      });
      probe.listen(port, () => {
        probe.close(() => resolve(port));
      });
    };
    attempt(startPort, maxAttempts);
  });
}

/** Bind the Express HTTP server, falling back to subsequent ports when `PORT` is unset. */
function listenWithFallback(port: number, maxAttempts = 20) {
  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`BHƎИDƎ Server running successfully on http://localhost:${port}`);
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE" && !hasExplicitPort && maxAttempts > 0) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is in use; trying port ${nextPort}...`);
      listenWithFallback(nextPort, maxAttempts - 1);
      return;
    }
    throw err;
  });
}

// Setup Vite Development Server or Static Build Server
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite middleware for development mode...");
    if (!process.env.HMR_PORT && process.env.DISABLE_HMR !== "true") {
      process.env.HMR_PORT = String(await findAvailablePort(24679));
    }
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Setting up Express static handlers for production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  listenWithFallback(PORT);
}

setupVite();
