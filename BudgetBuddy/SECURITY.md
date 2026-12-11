# BudgetBuddy Security

## Security model

BudgetBuddy treats every financial record as a tenant-scoped object. The authenticated principal is derived exclusively from a signed access token. Resource repositories always combine the resource ID with `userId: req.user.id`.

## Controls

- Argon2id password hashing with memory-hard parameters.
- 15-minute JWT access tokens and rotating refresh tokens.
- Refresh-token families, replay detection, and family revocation.
- TOTP MFA secrets encrypted with AES-256-GCM.
- Sensitive notes encrypted at rest with AES-256-GCM.
- Strict Zod validation for body, query, and params.
- MongoDB operator rejection and request-size limits.
- Tiered auth and AI rate limits.
- Helmet CSP/HSTS, CORS allowlist, and nginx TLS 1.3 termination.
- Structured Pino logs with authorization, cookie, password, token, and payload redaction.
- Integer minor-unit ledger math performed only on the server.

## Threat model

Primary threats are account takeover, refresh-token replay, broken object-level authorization, MongoDB operator injection, XSS, CSRF, log disclosure, and provider outage.

Mitigations:

- CSRF is reduced by `SameSite=Strict`, credentialed CORS, and bearer access tokens.
- BOLA is prevented by compound user-scoped queries and integration tests.
- Refresh replay revokes the entire token family.
- CSP and frame denial reduce script and clickjacking exposure.
- AI requests receive aggregate metrics without names, emails, notes, or raw records.
- Core ledger, budgets, goals, and analytics do not depend on AI availability.

## Production transport

Use TLS 1.3 at the nginx edge and terminate TLS before proxying to the Express container. Configure MongoDB with `mongodb+srv://` or `tls=true` and a trusted CA. Never enable `tlsAllowInvalidCertificates` in production.

## Disclosure

Report suspected vulnerabilities privately to security@budgetbuddy.example. Include reproduction details and avoid accessing another user's data. Acknowledge within 3 business days and provide remediation timing after triage.
