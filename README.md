# AI SupportOps Dashboard

A full-stack interview portfolio project for support operations teams. Users can manage support tickets, upload internal text documents, and ask grounded AI questions through a RAG workflow.

## Screenshots

### Login

![Login screen](docs/screenshots/login.png)

### Dashboard

![Dashboard screen](docs/screenshots/dashboard.png)

### Tickets

![Tickets screen](docs/screenshots/tickets.png)

### Upload

![Upload screen](docs/screenshots/upload.png)

### Ask AI

![Ask AI screen](docs/screenshots/ask-ai.png)

## Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL with Prisma
- Vector search: JSON-backed embeddings behind a repository/service abstraction, with Docker using the `pgvector` Postgres image for an easy future pgvector migration
- AI: OpenAI-compatible provider interface plus a deterministic mock provider
- Auth: JWT-based auth
- Testing: Jest backend unit tests
- DevOps: Docker Compose and GitHub Actions

## Project Structure

```txt
.
├── backend
│   ├── prisma
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src
│   │   ├── controllers
│   │   ├── middleware
│   │   ├── repositories
│   │   ├── routes
│   │   ├── services
│   │   ├── utils
│   │   └── validators
│   └── tests
├── frontend
│   └── src
│       ├── app
│       ├── components
│       ├── lib
│       └── types
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## Quick Start

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
npm run db:up
npm run prisma:migrate -w backend
npm run prisma:seed -w backend
npm run dev:backend
npm run dev:frontend
```

The frontend runs at `http://localhost:3000`. The API runs at `http://localhost:4000`. Docker publishes Postgres on host port `55432` to avoid collisions with a local Postgres install on `5432`.

Seeded demo account:

```txt
email: demo@supportops.dev
password: password123
```

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tickets`
- `POST /api/tickets`
- `GET /api/tickets/:id`
- `PUT /api/tickets/:id`
- `DELETE /api/tickets/:id`
- `POST /api/documents/upload`
- `GET /api/documents`
- `POST /api/ai/ask`
- `GET /api/ai/history`
- `GET /api/analytics/summary`

## RAG Flow

Document upload:

1. Extract UTF-8 text from supported text-like files.
2. Split content into overlapping chunks.
3. Generate embeddings through the configured embedding provider.
4. Store document, chunks, metadata, and embeddings in PostgreSQL.

Question answering:

1. Generate an embedding for the question.
2. Retrieve top matching chunks for the authenticated user.
3. Build a grounded prompt from retrieved context.
4. Generate an answer through the AI provider.
5. Return the answer, confidence score, and source snippets.
6. Persist the query and answer in `AIQuery`.

Responsible AI behavior:

- If no relevant context is found, the API returns an insufficient-context answer instead of guessing.
- Generated answers include source snippets in the API response and frontend.
- Confidence is derived from retrieval similarity.
- AI and embedding providers are replaceable through interfaces.

## AI Provider Modes

Default local mode uses mock AI and mock embeddings:

```env
AI_PROVIDER=mock
```

OpenAI-compatible mode:

```env
AI_PROVIDER=openai-compatible
OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_API_KEY=your_key
OPENAI_COMPATIBLE_CHAT_MODEL=gpt-4o-mini
OPENAI_COMPATIBLE_EMBEDDING_MODEL=text-embedding-3-small
```

## Useful Commands

```bash
npm run dev:backend
npm run dev:frontend
npm run lint
npm run test
npm run build
npm run screenshots
npm run db:up
npm run db:down
```

## Notes for Interview Reviewers

- Backend code is organized by routes, controllers, services, repositories, validators, middleware, and utilities.
- Zod validates request inputs.
- Error handling is centralized through Express middleware.
- Request logging uses `pino-http`.
- The RAG retrieval layer is isolated so JSON-vector search can be replaced by native pgvector, Chroma, or FAISS without rewriting controllers.
- The app runs without paid API keys using mock providers.
