require("dns").setDefaultResultOrder("ipv4first");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: "http://localhost:5173"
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
    const { question, bookTitle, passage } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        error: "Please enter a question."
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
              content:
                "You are Page & Pine, a friendly and thoughtful reading companion. Help readers understand books clearly. Explain difficult ideas in simple language, give useful examples, and avoid inventing information about a book. If the supplied passage does not contain enough information, say so."
            },
            {
              role: "user",
              content: `Book: ${bookTitle || "Not specified"}

Passage:
${passage || "No passage provided"}

Reader's question:
${question}

Please answer in a clear, reader-friendly way.`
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
app.listen(PORT, () => {
  console.log(`Page & Pine backend running at http://localhost:${PORT}`);
});