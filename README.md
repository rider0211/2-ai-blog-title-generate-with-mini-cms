# AI‑Powered Blog Title Generator & Mini CMS (React + Express + TypeScript + Tailwind v4 + SQLite)

## 1) Summary

A full‑stack web app where users enter a topic and get AI‑generated blog title ideas, then manage them in a small CMS.

**Client**: React (Vite) + Tailwind v4

**Server**: Express + TypeScript + SQLite (via `better-sqlite3`)

**AI**: OpenAI Responses API (`gpt-4o-mini` by default)

### Features

* Enter topic → generate **5 titles** from OpenAI
* Saves **topic + title + tag + timestamp** in SQLite
* **Regenerate** titles, avoiding duplicates (including saved)
* **Past titles list** with search and tag filter
* **Edit** and **Delete** saved titles
* Dark gradient UI with toasts and modals

### Project Structure

```
ai-blog-title-cms/
├─ server/           # Express + TS + SQLite
│  ├─ src/
│  │  ├─ index.ts    # routes & server bootstrap
│  │  ├─ routes.ts   # /api/generate, /api/titles, /api/tags
│  │  ├─ db.ts       # SQLite init & queries
│  │  ├─ openai.ts   # OpenAI client & parsing
│  │  └─ schema.sql  # schema auto‑run
│  └─ .env.example
└─ client/           # React + Vite + Tailwind v4
   ├─ src/
   │  ├─ App.tsx
   │  ├─ components/
   │  │  ├─ Generator.tsx    # Generate & save with Tag modal
   │  │  ├─ SavedList.tsx    # List + search + filters
   │  │  ├─ TitleCard.tsx    # Edit/Delete
   │  │  └─ ui/Modal|TagModal|ConfirmModal.tsx
   │  └─ lib/types.ts
   ├─ index.css
   └─ vite.config.ts
```

---

## 2) Installation

### Prerequisites

* **Node** v22.15.0
* An **OpenAI API key**

### Clone & install

```bash
git clone https://github.com/rider0211/2-ai-blog-title-generate-with-mini-cms.git
cd 2-ai-blog-title-generate-with-mini-cms.git
```

**Server**

```bash
cd server
cp .env.example .env
# edit .env to add your OpenAI key
npm install
npm i -D tsx   # dev runner
```

**Client**

```bash
cd ../client
npm install
# Tailwind v4 already wired; if not: npm i tailwindcss @tailwindcss/vite
```

### Environment variables

**`server/.env`**

```ini
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
PORT=4000
CORS_ORIGIN=http://localhost:5173
DB_PATH=./data.db
```

**`client/.env` optional**

```ini
# Only needed if your API is not on http://localhost:4000
VITE_API_URL=http://localhost:4000/api
```

---

## 3) How to Run

### Development

**Start the server**

```bash
cd server
npx tsx src/index.ts
# or add script: "dev": "tsx watch src/index.ts"
npm run dev
# → http://localhost:4000
```

**Start the client**

```bash
cd ../client
npm run dev -- --host 0.0.0.0
# → http://localhost:5173
```

Open the client, type a topic, and click **Generate 5**.

### API reference (quick testing)

**Generate titles**

```bash
curl -X POST http://localhost:4000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"topic":"online poker strategies"}'
```

**List titles**

```bash
curl "http://localhost:4000/api/titles?q=poker&tag=SEO"
```

**Save title**

```bash
curl -X POST http://localhost:4000/api/titles \
  -H "Content-Type: application/json" \
  -d '{"topic":"poker","title":"10 GTO Poker Lines","tag":"SEO"}'
```

**Update title**

```bash
curl -X PATCH http://localhost:4000/api/titles/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"10 GTO Poker Lines for Micro Stakes","tag":"Poker"}'
```

**Delete title**

```bash
curl -X DELETE http://localhost:4000/api/titles/1
```

**List tags**

```bash
curl http://localhost:4000/api/tags
```

### SQLite schema (auto‑created)

```sql
CREATE TABLE IF NOT EXISTS titles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic TEXT NOT NULL,
  title TEXT NOT NULL UNIQUE,
  tag TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4) Bonus Points in This Project

* **Regenerate avoiding duplicates** (excludes existing + DB)
* **Edit & Delete** flows with confirm modal
* **Search & tag filters** for managing saved titles
* **Dark gradient UI** with spinners, toasts, modals
* **Robust OpenAI parsing** handles fenced JSON or lists

---

## Troubleshooting

* **`ERR_UNKNOWN_FILE_EXTENSION ".ts"`**: run with `tsx`

  ```bash
  npm i -D tsx
  npx tsx src/index.ts
  ```
* **Tailwind v4**: use `@import "tailwindcss";` in CSS + `@tailwindcss/vite` plugin
* **OpenAI returning fenced JSON**: `openai.ts` parser strips fences
* **SQLite error `no such column: ""`**: ensure `/api/tags` uses `tag <> ''`
* **CORS**: set `CORS_ORIGIN` in `server/.env`

---

## Tech Stack

* **Frontend**: React 18, Vite, Tailwind v4
* **Backend**: Node.js, Express, TypeScript
* **DB**: SQLite (`better-sqlite3`)
* **AI**: OpenAI (`gpt-4o-mini`)
