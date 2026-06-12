# Game Lore RAG Assistant

RAG-бот по лору игр (Elden Ring, Witcher, Mass Effect). Отвечает на вопросы **только по контексту** из wiki-чанков и показывает **источники**.

## Stack

- **NestJS** — modular monolith по DDD
- **PostgreSQL + pgvector** — vector store
- **Redis + BullMQ** — async ingest pipeline
- **OpenAI** — embeddings + chat (нужен только `OPENAI_API_KEY`)

## DDD Architecture

```
src/
├── shared/                    # Shared Kernel (ports, infra)
│   ├── domain/
│   └── infrastructure/
│       ├── database/
│       └── openai/
├── knowledge/                 # Bounded Context: ingest & index lore
│   ├── domain/                # LoreChunk aggregate, VO, repository port
│   ├── application/           # Commands (CQRS), LoreSearchService facade
│   ├── infrastructure/        # TypeORM repo, BullMQ processor
│   └── presentation/          # POST /ingest/*
└── conversation/              # Bounded Context: Q&A
    ├── domain/                # LoreAnswer, Citation, LoreRetrievalPort
    ├── application/           # Queries (CQRS), RagAnswerService
    ├── infrastructure/        # KnowledgeLoreRetrievalAdapter (ACL)
    └── presentation/          # POST /ask, GET / (chat UI)
```

**Cross-context:** Conversation BC зависит от `LoreRetrievalPort` (domain port).  
`KnowledgeLoreRetrievalAdapter` (infrastructure) переводит Knowledge → Conversation модели — Anti-Corruption Layer.

## Quick Start

### Docker (recommended)

```bash
cp .env.example .env
# → set OPENAI_API_KEY

docker compose up --build
# или: npm run docker:up
```

При сохранении файлов в `src/`, `public/`, `data/` NestJS автоматически пересобирает и перезапускает app (watch mode + volume mount).

Production-образ без watch:

```bash
npm run docker:prod
```

Open **http://localhost:$APP_HOST_PORT** — chat UI (порт из `.env`, по умолчанию `3000`).

### Local dev

```bash
docker compose up -d postgres redis

cp .env.example .env
# → set OPENAI_API_KEY

npm install
npm run start:dev
```

При локальном запуске `DATABASE_PORT` и `REDIS_PORT` должны совпадать с `POSTGRES_HOST_PORT` и `REDIS_HOST_PORT` из `.env`.

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Chat UI |
| `POST` | `/ask` | `{ "question": "...", "gameId?": "elden-ring" }` |
| `POST` | `/ingest/wiki` | `{ "gameId": "...", "articles": [...] }` |
| `POST` | `/ingest/sample` | Load demo lore from `data/sample/` |
| `GET` | `/ingest/stats` | Chunk counts per game |

### Example flow

```bash
# Index sample Elden Ring lore
curl -X POST http://localhost:3000/ingest/sample \
  -H 'Content-Type: application/json' \
  -d '{"gameId":"elden-ring"}'

# Ask (wait ~10s for BullMQ to finish indexing)
curl -X POST http://localhost:3000/ask \
  -H 'Content-Type: application/json' \
  -d '{"question":"Who is Malenia?","gameId":"elden-ring"}'
```

Response:

```json
{
  "answer": "...",
  "citations": [{ "title": "...", "url": "...", "excerpt": "...", "score": 0.87 }],
  "grounded": true
}
```

## Anti-hallucination

- System prompt запрещает выдумывать факты
- Ответ строится только из top-k retrieved chunks
- Если similarity < 0.3 — возвращается «не знаю по доступному лору»
- Citations с URL и score в каждом ответе
