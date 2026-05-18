# ClarityAI — Document Intelligence

Upload any PDF and get a structured summary (key points, entities, dates, risks), ask natural language questions using RAG, and export reports as JSON or PDF.

**Stack:** FastAPI · LangChain · Ollama (llama3) · ChromaDB · React 19 · Tailwind CSS · Docker

---

## Local Setup

### Prerequisites

- [Ollama](https://ollama.com) installed and running
- [Miniconda](https://docs.anaconda.com/miniconda/) installed
- Node.js 18+

### Step 1 — Pull models

```zsh
ollama pull llama3
ollama pull nomic-embed-text
```

Ollama runs as a background service on macOS after installation — no need to start it manually.

### Step 2 — Backend

```zsh
cd backend
conda env create -f environment.yml
conda activate clarityai
cp .env.example .env
uvicorn main:app --reload --port 8000
```

API docs: `http://localhost:8000/docs`

### Step 3 — Frontend

```zsh
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

---

## Docker

Ollama must be running on your host machine first.

```zsh
docker compose up --build
```

Open `http://localhost:80`

**Dev mode with hot-reload:**
```zsh
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

---

## Deployment (Render.com)

**Backend (Web Service):**
- New Web Service → connect repo → Root Directory: `backend` → Environment: Docker
- Add Disk: Mount path `/app/storage`, 1 GB
- Set environment variable: `CORS_ORIGIN=https://your-frontend.onrender.com`
- Set `OLLAMA_BASE_URL` to a hosted Ollama endpoint

**Frontend (Static Site):**
- New Static Site → same repo → Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Set environment variable: `VITE_API_URL=https://your-backend.onrender.com`

---

## Project Structure

```
ClarityAI/
├── backend/
│   ├── main.py               # FastAPI app + routes
│   ├── config.py             # Settings (env vars)
│   ├── schemas.py            # Pydantic models
│   ├── routers/              # documents, summary, qa, export
│   ├── services/             # ingest, RAG pipeline, summarizer, exporter
│   └── prompts/              # LLM prompt templates
├── frontend/
│   └── src/
│       ├── types/api.ts      # API client + TypeScript types
│       ├── hooks/            # useUpload, useSummary, useChat
│       └── components/       # All UI components
├── docker-compose.yml
└── docker-compose.dev.yml
```
