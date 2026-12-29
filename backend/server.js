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

function redactLogText(value) {
  let text = String(value);
  const apiKey = process.env.SARVAM_API_KEY;
  if (apiKey) text = text.split(apiKey).join("[REDACTED]");

  return text
    .replace(/\bBearer\s+[^\s,;"}]+/gi, "Bearer [REDACTED]")
    .replace(
      /((?:api[-_]?subscription[-_]?key|api[_-]?key|authorization|access[_-]?token|refresh[_-]?token|token|secret|credential)s?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^,\r\n;]+)/gi,
      "$1[REDACTED]"
    )
    .slice(0, 2000);
}

function redactLogValue(value) {
  if (Array.isArray(value)) {
    return value.map((item) => redactLogValue(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        /key|authorization|token|secret|credential|cookie/i.test(key)
          ? "[REDACTED]"
          : redactLogValue(item)
      ])
    );
  }

  return typeof value === "string" ? redactLogText(value) : value;
}

function safeErrorDetails(error) {
  if (error instanceof Error) {
    return redactLogValue({
      name: error.name,
      message: error.message,
      stack: error.stack
    });
  }

  return redactLogValue({ error });
}

function logSafeError(context, error) {
  console.error(`${context}: ${JSON.stringify(safeErrorDetails(error))}`);
}

function safeSarvamErrorResponse(responseText) {
  if (!responseText) return "No response body";

  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch {
    return redactLogText(responseText);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return redactLogText(responseText);
  }

  const safeResponse = {};
  for (const field of ["message", "code", "type", "request_id"]) {
    if (typeof parsed[field] === "string" || typeof parsed[field] === "number") {
      safeResponse[field] = parsed[field];
    }
  }

  if (typeof parsed.error === "string") {
    safeResponse.error = parsed.error;
  } else if (parsed.error && typeof parsed.error === "object") {
    const safeError = {};
    for (const field of ["message", "code", "type"]) {
      if (
        typeof parsed.error[field] === "string" ||
        typeof parsed.error[field] === "number"
      ) {
        safeError[field] = parsed.error[field];
      }
    }
    if (Object.keys(safeError).length > 0) safeResponse.error = safeError;
  }

  return Object.keys(safeResponse).length > 0
    ? redactLogValue(safeResponse)
    : "JSON error response had no safe summary fields";
}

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
      let responseText = "";
      try {
        responseText = await response.text();
      } catch (error) {
        logSafeError("Unable to read Sarvam error response", error);
      }

      console.error(`Sarvam API request failed: ${JSON.stringify({
        status: response.status,
        response: safeSarvamErrorResponse(responseText)
      })}`);
      return res.status(502).json({
        error: "Sarvam AI could not complete the request. Please try again."
      });
    }

    let data;
    try {
      data = await response.json();
    } catch (error) {
      logSafeError("Unable to parse successful Sarvam response", error);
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
    logSafeError("Unable to complete the Sarvam request", error);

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

  logSafeError("Request could not be processed", error);
  return res.status(500).json({
    error: "The request could not be processed."
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Page & Pine backend running on port ${PORT}`);
});