require("dns").setDefaultResultOrder("ipv4first");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const normalizeOrigin = (value) => {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};
const allowedOrigins = [
  "http://localhost:5173",
  "https://page-and-pine-app.vercel.app",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
  optionsSuccessStatus: 204
}));
const SUPPORTED_LANGUAGES = {
  English: { name: "English", script: "Latin" },
  Hindi: { name: "Hindi", script: "Devanagari" },
  Bengali: { name: "Bengali", script: "Bengali" },
  Tamil: { name: "Tamil", script: "Tamil" },
  Telugu: { name: "Telugu", script: "Telugu" },
  Kannada: { name: "Kannada", script: "Kannada" },
  Malayalam: { name: "Malayalam", script: "Malayalam" },
  Marathi: { name: "Marathi", script: "Devanagari" },
  Gujarati: { name: "Gujarati", script: "Gujarati" },
  Punjabi: { name: "Punjabi", script: "Gurmukhi" },
  Odia: { name: "Odia", script: "Odia" }
};

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, false);
    return callback(null, allowedOrigins.has(normalizeOrigin(origin)));
  }
}));
app.use(express.json({ limit: "1mb" }));

// Check whether backend is running
app.get("/", (req, res) => {
  res.json({
    message: "Page & Pine backend is running!"
  });
});

// AI Book Assistant
app.post("/api/ask-book", async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        error: "Please send a JSON object with your reading question."
      });
    }

    const { question, bookTitle, passage } = body;
    const requestedLanguage = body.language;
    const language =
      requestedLanguage === undefined
        ? "English"
        : typeof requestedLanguage === "string" &&
            Object.prototype.hasOwnProperty.call(
              SUPPORTED_LANGUAGES,
              requestedLanguage
            )
          ? requestedLanguage
          : null;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        error: "Please enter a question."
      });
    }

    if (
      (bookTitle !== undefined && typeof bookTitle !== "string") ||
      (passage !== undefined && typeof passage !== "string")
    ) {
      return res.status(400).json({
        error: "Book title and passage must be text."
      });
    }

    if (!language) {
      return res.status(400).json({
        error: "Please choose a supported explanation language."
      });
    }

    if (!process.env.SARVAM_API_KEY) {
      return res.status(500).json({
        error: "Sarvam API key is not configured."
      });
    }

    const response = await fetch(
      "https://api.sarvam.ai/v2/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": process.env.SARVAM_API_KEY
        },
        body: JSON.stringify({
          model: "sarvam-105b",
          messages: [
            {
              role: "system",
              content: `You are Page & Pine, a friendly and thoughtful reading companion. Explain the reader's question entirely in ${SUPPORTED_LANGUAGES[language].name}, using its natural ${SUPPORTED_LANGUAGES[language].script} writing script. Do not switch to English or another language. Preserve the supplied passage's meaning accurately, explain difficult ideas simply, and do not invent information or unsupported examples about the book. If the supplied passage does not contain enough information, say so in ${SUPPORTED_LANGUAGES[language].name}.`
            },
            {
              role: "user",
              content: `Book: ${bookTitle || "Not specified"}

Passage:
${passage || "No passage provided"}

Reader's question:
${question}

Please answer in a clear, reader-friendly way entirely in ${SUPPORTED_LANGUAGES[language].name}, using the ${SUPPORTED_LANGUAGES[language].script} script.`
            }
          ],
          temperature: 0.5
        })
      }
    );

    if (!response.ok) {
      console.error(`Sarvam API returned HTTP ${response.status}.`);
      return res.status(502).json({
        error: "Sarvam AI could not complete the request. Please try again."
      });
    }

    let data;
    try {
      data = await response.json();
    } catch {
      return res.status(502).json({
        error: "Sarvam AI returned an unreadable response."
      });
    }

    const answer = data?.choices?.[0]?.message?.content;

    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(502).json({
        error: "Sarvam AI returned an invalid or empty answer."
      });
    }

    return res.json({ answer: answer.trim() });

  } catch (error) {
    console.error("Unable to complete the Sarvam request:", error?.name);

    return res.status(502).json({
      error: "Unable to contact Sarvam AI right now. Please try again."
    });
  }
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Request body must be valid JSON."
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      error: "Request body is too large."
    });
  }

  console.error("Request could not be processed.");
  return res.status(500).json({
    error: "The request could not be processed."
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Page & Pine backend running on port ${PORT}`);
});