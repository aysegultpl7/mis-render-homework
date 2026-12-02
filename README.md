# Interactive Chatbot-Supported CV / Resume Page

A modern, single-service **Management Information Systems (MIS)** CV/Resume web application powered by **Google Gemini (`gemini-3.5-flash-lite` with automatic `gemini-3.8-flash` fallback)** and deployed on **Render**.

- **Live Demo**: [https://mis-render-homework-ihmb.onrender.com](https://mis-render-homework-ihmb.onrender.com)
- **Repository**: [https://github.com/aysegultpl7/mis-render-homework](https://github.com/aysegultpl7/mis-render-homework)

## Features

- **Single Source of Truth (`data/cv.json`)**: Edit one JSON file to update both the visual CV webpage and the AI chatbot's grounded knowledge base.
- **Grounded AI CV Assistant**: Uses the official `@google/genai` SDK and the **Interactions API**, streaming responses in real time over Server-Sent Events (SSE) and maintaining multi-turn context via `previous_interaction_id`.
- **Responsive & Print-Ready**: Sticky side-by-side chat on desktop, slide-up drawer on mobile, light/dark theme toggle, and `@media print` styling for clean PDF export.
- **Built-in Safeguards**: Server-side API key isolation, input length validation, per-IP rate limiting, and strict `.gitignore` secret hygiene.

## Project Structure

```text
.
├── data/
│   └── cv.json          # Editable CV data powering both UI and chatbot
├── public/
│   ├── index.html       # Semantic CV layout + AI assistant panel
│   ├── styles.css       # Light/dark editorial theme & print CSS
│   └── app.js           # Dynamic CV rendering + SSE streaming chat client
├── server.js            # Express server + Gemini Interactions API proxy
├── render.yaml          # Render Web Service configuration reference
├── .env.example         # Environment variable template (safe to commit)
├── .gitignore           # Excludes .env, node_modules, and OS files
└── package.json
```

## Local Setup

1. Install dependencies (Node.js 20+ required):
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Google AI Studio API key:
   ```bash
   cp .env.example .env
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Customizing Your CV

Edit `data/cv.json` with your own name, education, internships, projects, skills, certifications, and suggested recruiter questions. Restart the server (or push to GitHub for automatic Render redeploy) and both the resume page and the chatbot will immediately reflect your updates.

## Deployment on Render

This project runs as a single Render **Node.js Web Service**:
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Required Environment Variable**: `GEMINI_API_KEY` (configured in Render Dashboard / API — never committed to GitHub)
