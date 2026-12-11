# BudgetBuddy

Production-oriented MERN personal finance platform built with React 19, Vite, Express 5, Mongoose, MongoDB, and TypeScript.

## Highlights

- Argon2id authentication, TOTP MFA, 15-minute access tokens, rotating refresh cookies, and replay detection.
- Strict Zod validation, MongoDB operator rejection, Helmet CSP/HSTS, CORS allowlisting, and tiered rate limits.
- Integer minor-unit ledger, user-scoped CRUD, server-side budget burn rates, goal projections, and MongoDB analytics.
- Privacy-preserving AI coach with aggregate-only metrics and graceful offline behavior.
- English, Spanish, Hindi, and Tamil i18next dictionaries and locale-aware formatting.
- OpenAPI 3.0 documentation, integration tests, nginx TLS 1.3 configuration, Docker Compose, and production docs.

## Repository layout

```text
budgetbuddy/
├── client/             React + Vite + Tailwind + Radix
├── server/             Express + Mongoose + Zod
├── nginx/nginx.conf    TLS 1.3 reverse proxy
├── docker-compose.yml  Local production-like stack
├── SECURITY.md         Threat model and disclosure policy
└── README.md
```

## Local setup

Prerequisites: Node 22+, npm 10+, MongoDB 8+.

```powershell
npm install
Copy-Item server/.env.example server/.env
npm run dev
```

The client runs on `http://localhost:5173`; the API runs on `http://localhost:4000`. Update `server/.env` with random secrets:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run the full validation:

```powershell
npm run build
npm run test
```

## API

OpenAPI is available at `server/docs/swagger.yaml` and live Swagger UI at `/docs`.

Core endpoints:

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/mfa/setup`
- `GET|POST /api/v1/transactions`
- `PATCH|DELETE /api/v1/transactions/:id`
- `GET|POST /api/v1/budgets`
- `GET|POST /api/v1/goals`
- `GET /api/v1/analytics/summary`
- `GET /api/v1/analytics/cash-flow`
- `POST /api/v1/ai-coach/stream`
- `GET /api/v1/learn/modules`

## Docker

Place TLS certificates in `nginx/certs/fullchain.pem` and `nginx/certs/privkey.pem`, then:

```powershell
docker compose up --build
```

For production MongoDB, set `MONGODB_URI` to a `mongodb+srv://` URI or a `tls=true` URI with a trusted CA.

## Architecture decisions

- Money is stored as integer minor units. The server computes totals and percentages.
- Resource queries combine resource IDs with the authenticated `userId`.
- Refresh-token cookie data is hashed at rest; replay revokes the family.
- AI provider calls are intentionally isolated from core routes. The current coach endpoint emits an aggregate-only SSE response and can be replaced by provider adapters without changing the client contract.
