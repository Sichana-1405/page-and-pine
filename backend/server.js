require("dns").setDefaultResultOrder("ipv4first");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = 5000;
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
  origin: [
    "http://localhost:5173",
    process.env.FRONTEND_URL
  ].filter(Boolean)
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
    const { question, bookTitle, passage } = req.body || {};
    const requestedLanguage = req.body?.language;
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

    const data = await response.json();

    if (!response.ok) {
      console.error("Sarvam API error:", data);
      return res.status(response.status).json({
        error: data.message || data.error?.message ||
          "Sarvam AI request failed. Please check your API access."
      });
    }

    const answer = data.choices?.[0]?.message?.content;

    if (!answer) {
      return res.status(502).json({
        error: "Sarvam returned an empty response."
      });
    }

    res.json({ answer });

  } catch (error) {
    console.error("Server error:", error);

    res.status(500).json({
      error: "Something went wrong while contacting the AI service."
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Page & Pine backend running on port ${PORT}`);
});