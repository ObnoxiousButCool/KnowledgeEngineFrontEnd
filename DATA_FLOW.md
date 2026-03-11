# Knowledge Engine — Data Flow & Integration Guide

> This document describes how data moves through the Knowledge Engine system, where credentials
> are set, which databases are used, and which files to look at for each integration point.
> **No code changes are required here — this is a reference-only document.**

---

## 1. System Overview

```
Browser (React Frontend)
        │  HTTP / SSE  (localhost:5173 → localhost:8000)
        ▼
FastAPI Backend (localhost:8000)
        │                            │
        ▼                            ▼
  SQLite (ke.db)            Qdrant Vector DB (localhost:6333)
  Users, Sessions,          State-specific legal document
  Messages, Contexts        embeddings
        │
        ▼
  Ollama LLM (localhost:11434)
  qwen2.5:7b  (or configured model)
```

---

## 2. Credentials

### 2.1 Default Admin Account

The admin account is created by running `seed.py` in the backend for the very first time.

| Field    | Value                  |
|----------|------------------------|
| Email    | `admin@example.com`    |
| Password | `admin123`             |
| Role     | `admin`                |

**How to change the default password:**
Edit `seed.py` in the `KnowledgeEngine/` backend folder, locate the `create_admin()` function,
and update the `password` argument before running `python seed.py`.

> [!IMPORTANT]
> `seed.py` only creates the user if it does **not already exist**. To reset the password
> you must either delete `ke.db` and re-seed, or update the hash directly in the database.

### 2.2 Regular User Accounts

Regular (non-admin) users currently have no self-registration flow. They must be added directly
to SQLite via a backend admin script or the `seed.py` helper.  
Role value for regular users: `"user"`

### 2.3 JWT Secret Key

The JWT signing secret is set in `KnowledgeEngine/config.py`:

```
SECRET_KEY = "..."         # change before production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24   # 24 hours
```

Tokens are **Bearer tokens** passed in the `Authorization` header on every authenticated request.

### 2.4 Frontend Token Storage

- **File:** `src/context/AuthContext.jsx`
- On successful login the frontend stores `{ token, role, email }` in **`localStorage`** under the key **`ke_auth`**.
- On every page load `AuthContext` calls `GET /auth/me` to validate the stored token. If the call fails, the token is wiped and the user is redirected to `/login`.
- On logout the key is removed from `localStorage`.

---

## 3. Databases

### 3.1 SQLite — Relational Store

| Detail  | Value |
|---------|-------|
| File    | `KnowledgeEngine/ke.db` (auto-created on first run) |
| ORM     | SQLAlchemy (sync) |
| Config  | `KnowledgeEngine/database.py` |
| Models  | `KnowledgeEngine/models.py` |

**Tables:**

| Table      | Purpose |
|------------|---------|
| `users`    | Stores `id`, `email`, `hashed_password`, `role` (`user` / `admin`) |
| `sessions` | Chat sessions — `id`, `user_id`, `title`, `contexts` (JSON list of state names), `created_at` |
| `messages` | Chat history — `id`, `session_id`, `role` (`user` / `assistant`), `content`, `created_at` |
| `contexts` | Available state/UT context names (seeded from `seed.py`) |

### 3.2 Qdrant — Vector Store

| Detail   | Value |
|----------|-------|
| Binary   | Native `qdrant.exe` (Windows) — download from [qdrant/releases](https://github.com/qdrant/qdrant/releases) |
| Default URL | `http://localhost:6333` |
| Data directory | `./storage/` (next to the Qdrant binary) |
| Config   | `KnowledgeEngine/vector_store.py` |

**Collection design:**
- A single Qdrant collection stores all state documents.
- Each vector point has a `state` payload field (e.g., `"maharashtra"`) that is used as a **filter** during retrieval so documents from other states are never returned.
- Embedding model: `BAAI/bge-small-en-v1.5` (HuggingFace, runs locally via `embedder.py`).

### 3.3 In-Memory — User Document Store

User-uploaded documents (compliance checks) are **not** persisted to disk or Qdrant.  
They live in a Python `dict` keyed by `session_id` in `KnowledgeEngine/routes/upload.py`.  
They are lost when the FastAPI server restarts.

---

## 4. Backend Integration Points

### 4.1 Base URL

Defined in one place in the frontend:

| File | Line | Value |
|------|------|-------|
| `src/api.js` | line 1 | `const BASE = "http://localhost:8000"` |

To point the frontend at a different backend server, change only this constant.

### 4.2 API Reference — All Endpoints Consumed by the Frontend

All calls are made through **`src/api.js`**. The SSE streaming call is made directly in **`src/pages/ChatPage.jsx`** (line 171).

#### Authentication

| Method | Endpoint | Frontend function | Backend file |
|--------|----------|-------------------|--------------|
| `POST` | `/auth/login` | `api.login(email, password)` | `auth.py` |
| `GET`  | `/auth/me`    | `api.getMe(token)` | `auth.py` |

**Login request body:**
```json
{ "email": "admin@example.com", "password": "admin123" }
```
**Login response:**
```json
{ "access_token": "<jwt>", "token_type": "bearer", "role": "admin", "email": "admin@example.com" }
```

#### Contexts

| Method | Endpoint | Frontend function | Backend file |
|--------|----------|-------------------|--------------|
| `GET`  | `/context/list` | `api.getContexts(token)` | `routes/context.py` |

Returns an array of state/UT name strings, e.g. `["Maharashtra", "Karnataka", ...]`.

#### Chat Sessions

| Method  | Endpoint | Frontend function | Backend file |
|---------|----------|-------------------|--------------|
| `POST`  | `/chat/session` | `api.createSession(token, title, contexts)` | `routes/chat.py` |
| `GET`   | `/chat/sessions` | `api.getSessions(token)` | `routes/chat.py` |
| `GET`   | `/chat/session/{id}` | `api.getSession(token, sessionId)` | `routes/chat.py` |
| `PATCH` | `/chat/session/{id}/context` | `api.switchContext(token, sessionId, contexts)` | `routes/chat.py` |

**Create session body:**
```json
{ "title": "Maharashtra, Karnataka", "contexts": ["Maharashtra", "Karnataka"] }
```

#### Streaming Chat Message (SSE)

| Method | Endpoint | Where called | Backend file |
|--------|----------|--------------|--------------|
| `POST` | `/chat/{session_id}/message` | `ChatPage.jsx` (line 171) directly with `fetch()` | `routes/chat.py` |

**Request body:** `{ "content": "What are the working hour rules?" }`

**Response:** `text/event-stream` — newline-delimited events:
```
data: {"type": "token", "content": "The "}
data: {"type": "token", "content": "working hours..."}
data: {"type": "done"}
```
The frontend reads these with `ReadableStream` and appends each `token` chunk to the assistant message in real time.

#### User Document Upload

| Method   | Endpoint | Frontend function | Backend file |
|----------|----------|-------------------|--------------|
| `POST`   | `/upload/{session_id}` | `api.uploadDoc(token, sessionId, file)` | `routes/upload.py` |
| `DELETE` | `/upload/{session_id}` | `api.clearUpload(token, sessionId)` | `routes/upload.py` |

Accepts multipart form with field name `file`. Accepted formats: `.pdf`, `.docx`, `.txt`.  
The uploaded doc is parsed and stored **in-memory only** (see §3.3).

#### Admin Endpoints (admin role required)

| Method   | Endpoint | Frontend function | Backend file |
|----------|----------|-------------------|--------------|
| `GET`    | `/admin/contexts` | `api.adminGetContexts(token)` | `routes/admin.py` |
| `POST`   | `/admin/context/{state}/ingest` | `api.adminIngest(token, state, file)` | `routes/admin.py` |
| `DELETE` | `/admin/context/{state}/doc/{filename}` | `api.adminDeleteDoc(token, state, filename)` | `routes/admin.py` |
| `GET`    | `/admin/ingestion/status` | `api.adminGetIngestionStatus(token)` | `routes/admin.py` |

Ingest runs as a **background task** — the response returns immediately with a job ID while the
embedding + Qdrant upsert happens asynchronously.

---

## 5. Full Data Flow — Step by Step

### 5.1 User Login

```
LoginPage.jsx
  → api.login(email, password)
  → POST /auth/login
  ← { access_token, role, email }
  → AuthContext stores { token, role, email } in localStorage['ke_auth']
  → if role === 'admin'  →  navigate('/admin')
  → else                 →  navigate('/chat')
```

### 5.2 New Chat Session

```
ChatPage.jsx (handleContextApply)
  → api.createSession(token, title, contexts)
  → POST /chat/session  body: { title, contexts }
  ← { id, title, contexts, created_at }
  → api.getSession(token, id)
  → GET /chat/session/{id}
  ← { messages: [], contexts: [...] }
  → messages array rendered in ChatWindow.jsx
```

### 5.3 Sending a Message (SSE streaming)

```
ChatWindow.jsx  (user types + hits Enter)
  → onSend(text) → ChatPage.jsx handleSend()
  → optimistic UI: user message appended immediately
  → fetch POST /chat/{session_id}/message  { content: text }
  → ReadableStream reader loops:
       data: {"type":"token","content":"..."} → append to assistant bubble
       data: {"type":"done"}                  → mark streaming=false
  → message saved to SQLite by backend (routes/chat.py)
  → RAG pipeline on backend: embed → Qdrant filter query → rerank → Ollama stream
```

### 5.4 Context Switch (mid-chat)

```
ContextSelector.jsx  (user clicks Change → selects new states → Apply)
  → ChatPage.jsx handleSwitchContext(newContexts)
  → api.switchContext(token, sessionId, newContexts)
  → PATCH /chat/session/{id}/context  { contexts: ["Kerala"] }
  ← updated session
  → system message injected in UI: "Context switched to: Kerala"
  → subsequent messages use the new context filter in Qdrant
```

### 5.5 User Document Upload

```
UploadButton.jsx  (user clicks paperclip, selects file)
  → ChatPage.jsx handleUpload(file)
  → api.uploadDoc(token, sessionId, file)
  → POST /upload/{session_id}  multipart: field "file"
  ← { doc_id, filename }
  → uploadedDoc chip shown in ChatWindow.jsx input bar
  → next chat message RAG also searches the uploaded doc (in-memory)
```

### 5.6 Admin Document Ingestion

```
AdminIngestion.jsx  (admin fills state + picks file → clicks Ingest)
  → api.adminIngest(token, state, file)
  → POST /admin/context/{state}/ingest  multipart: field "file"
  ← { job_id, status: "queued" }
  → backend BackgroundTask: parse → chunk → embed → Qdrant upsert
  → AdminPage.jsx polls GET /admin/ingestion/status to show progress
```

---

## 6. Frontend File Map

| File | Responsibility |
|------|----------------|
| `src/api.js` | **Single source of truth** for all HTTP calls and `BASE_URL` |
| `src/context/AuthContext.jsx` | Global auth state, token persistence, login/logout |
| `src/hooks/useToast.jsx` | Toast notifications + `ToastContainer` component |
| `src/components/ProtectedRoute.jsx` | Route guard — redirects unauthenticated or non-admin users |
| `src/components/ContextSelector.jsx` | State multi-select dropdown; calls `GET /context/list` |
| `src/components/ChatWindow.jsx` | Message list + textarea input bar |
| `src/components/MessageBubble.jsx` | Renders user / assistant / system messages with Markdown |
| `src/components/SessionSidebar.jsx` | Session list + New Chat + logout |
| `src/components/UploadButton.jsx` | File picker trigger; calls `POST /upload/{session_id}` |
| `src/components/AdminIngestion.jsx` | Admin upload form; calls `POST /admin/context/{state}/ingest` |
| `src/pages/LoginPage.jsx` | Login form + role-based redirect |
| `src/pages/ChatPage.jsx` | **Main page** — orchestrates sessions, SSE send, upload, context switch |
| `src/pages/AdminPage.jsx` | Admin dashboard — Ingest tab + Manage Contexts tab |
| `src/App.jsx` | React Router routes: `/login`, `/chat`, `/admin` |

---

## 7. Backend File Map

| File | Responsibility |
|------|----------------|
| `config.py` | All settings: `SECRET_KEY`, DB path, model names, Qdrant URL |
| `database.py` | SQLAlchemy engine + session factory for `ke.db` |
| `models.py` | ORM models: `User`, `Session`, `Message`, `Context` |
| `main.py` | FastAPI app entry point, lifespan startup, router registration |
| `auth.py` | JWT creation/validation, bcrypt hashing, `get_current_user`, `require_admin` |
| `embedder.py` | `BAAI/bge-small-en-v1.5` singleton (HuggingFace, local) |
| `reranker.py` | `cross-encoder/ms-marco-MiniLM-L-6-v2` singleton (local) |
| `llm.py` | OpenAI-compatible client pointed at Ollama (`qwen2.5:7b`) |
| `vector_store.py` | Qdrant client: search (with state filter), upsert, delete |
| `rag.py` | Full RAG pipeline: embed → retrieve → rerank → LLM stream |
| `parser.py` | PDF / DOCX / TXT → plain text |
| `chunker.py` | Sliding window chunker with word-count overlap |
| `seed.py` | Creates default admin user + seeds 36 state/UT contexts |
| `routes/auth.py` | `POST /auth/login`, `GET /auth/me` |
| `routes/chat.py` | Session CRUD + `POST /chat/{id}/message` (SSE stream) |
| `routes/context.py` | `GET /context/list` |
| `routes/upload.py` | `POST/DELETE /upload/{session_id}` — in-memory doc scope |
| `routes/admin.py` | Ingest, delete docs, job status |

---

## 8. Startup Checklist

```bash
# 1. Start Qdrant
.\qdrant.exe                                  # listens on localhost:6333

# 2. Start Ollama with the LLM
ollama run qwen2.5:7b                         # listens on localhost:11434

# 3. Start the FastAPI backend
cd KnowledgeEngine
uvicorn main:app --reload --port 8000

# 4. Seed the database (first time only)
python seed.py
# → Admin created: admin@example.com / admin123
# → 36 state contexts seeded

# 5. Start the React frontend
cd KnowledgeEngFrontEnd
npm run dev                                   # listens on localhost:5173
```

Open `http://localhost:5173` and log in with `admin@example.com` / `admin123`.

---

## 9. Where to Change Key Configuration

| What to change | File | Key |
|----------------|------|-----|
| Backend base URL (frontend) | `src/api.js` line 1 | `const BASE` |
| JWT secret | `KnowledgeEngine/config.py` | `SECRET_KEY` |
| Token expiry | `KnowledgeEngine/config.py` | `ACCESS_TOKEN_EXPIRE_MINUTES` |
| SQLite DB path | `KnowledgeEngine/config.py` | `DATABASE_URL` |
| Qdrant host/port | `KnowledgeEngine/config.py` | `QDRANT_HOST`, `QDRANT_PORT` |
| Embedding model | `KnowledgeEngine/config.py` | `EMBED_MODEL` |
| LLM model name | `KnowledgeEngine/config.py` | `LLM_MODEL` |
| Admin seed credentials | `KnowledgeEngine/seed.py` | `create_admin()` call args |
