# 🌿 Page & Pine

### Read deeply. Remember beautifully.

**Page & Pine** is an AI-powered multilingual reading companion built to help people understand, remember, and revise what they read.

Powered by Sarvam AI, it transforms reading into an interactive learning experience through contextual explanations, multilingual assistance, personal reading memories, and smart flashcards.

## ✨ Features

### 🤖 AI Reading Companion
- Ask questions about book passages.
- Get simple, contextual explanations.
- Understand difficult concepts with AI assistance.
- Powered by Sarvam-105B.

### 🌍 Multilingual Reading Assistance
Choose your preferred language for AI-generated explanations.

Supported language options:
- English
- Hindi
- Bengali
- Tamil
- Telugu
- Kannada
- Malayalam
- Marathi
- Gujarati
- Punjabi
- Odia

### 📚 Reading Memory
- Save important questions and AI-generated answers.
- Add personal notes.
- Revisit previously saved reading insights.
- Store memories using browser Local Storage.

### 🧠 Smart Flashcards
- Automatically create flashcards from saved reading memories.
- Reveal answers when ready.
- Navigate between questions.
- Practise active recall and revision.

### ✍️ Answer Practice
- Write your own answers before revealing the saved answer.
- Encourage independent thinking and better retention.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| AI Model | Sarvam-105B |
| AI Integration | Sarvam Chat Completions API |
| Storage | Browser Local Storage |
| Version Control | Git and GitHub |

## 🤖 How Sarvam AI Powers Page & Pine

Page & Pine integrates Sarvam AI through its Chat Completions API.

When a reader asks a question, the frontend sends the book title, passage, question, and selected explanation language to the Express backend.

The backend securely communicates with Sarvam-105B and returns the generated response.

The model is instructed to provide clear, contextual explanations in the reader's selected language while preserving the meaning of the supplied passage.

The API key is stored securely as a backend environment variable and is not exposed in frontend code.

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Sarvam AI API key

### 1. Clone the repository

```bash
git clone https://github.com/Sichana-1405/page-and-pine.git
cd page-and-pine
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Configure the API key

Create a `.env` file inside the `backend` folder.

Add:

```env
SARVAM_API_KEY=your_sarvam_api_key
FRONTEND_URL=https://your-deployed-vercel-origin.vercel.app
```

Replace the placeholder with your actual API key.
Set `FRONTEND_URL` to the exact deployed Vercel origin (scheme and hostname, no path). For multiple approved frontend origins, separate them with commas. The backend also allows `http://localhost:5173` for local development. On Render, set `SARVAM_API_KEY` and `FRONTEND_URL` in the service's Environment settings; a local `.env` file does not configure Render.

**Security:** Never commit your real `.env` file or API key to GitHub.

### 5. Start the backend

From the `backend` directory:

```bash
npm start
```

Backend address:

`http://localhost:5000`

### 6. Start the frontend

Open a second terminal in the main project directory:

```bash
npm run dev
```

Open the local development URL displayed in the terminal, usually:

`http://localhost:5173`

Production builds always use the deployed Render API, even if a Vercel environment variable is accidentally set to localhost. To use a local backend during development, create a root `.env.local` file with:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Vercel does not need `VITE_API_BASE_URL`; production builds use `https://page-and-pine.onrender.com` directly. Redeploy the frontend after updating the code.

## 📁 Project Structure

```text
page-and-pine/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── src/
│   ├── App.tsx
│   ├── App.css
│   └── index.css
│
├── public/
├── index.html
├── package.json
├── .gitignore
└── README.md
```

## 🎯 Our Vision

We believe reading should be more than simply finishing a book.

Page & Pine aims to make reading accessible, interactive, and meaningful by helping people understand complex ideas, learn in their preferred languages, retain important information, and build lasting reading habits.

**Read more. Understand better. Remember longer.**

---

## 🔗 Project Links

- **GitHub Repository:** https://github.com/Sichana-1405/page-and-pine

---

**Built with ❤️ for the Sarvam AI Year-End Hackathon 2026.**