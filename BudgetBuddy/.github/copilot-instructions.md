# BudgetBuddy architecture and UX rules

- Preserve the institutional white-and-blue visual system: pure white surfaces, cool alabaster canvas, slate ink, cobalt actions, emerald positive states, coral alerts.
- Never introduce dark-mode neon grids, gradients, decorative blobs, blur glassmorphism, or heavy shadows.
- Use 1px `#E2E8F0` borders, 24–32px spacing, 150ms transitions, Inter UI copy, and JetBrains Mono tabular numerals.
- Keep a 240px collapsible sidebar and 64px sticky top bar.
- All money is stored and transmitted as integer minor units. Never compute financial totals in the client.
- Every resource query must include both `_id` and `userId` from the authenticated principal. Never trust `userId` from request input.
- Validate body, query, and params with strict Zod schemas. Reject mass assignment and MongoDB operators.
- Keep refresh tokens in `HttpOnly; Secure; SameSite=Strict` cookies. Never use localStorage for credentials.
- Keep pino logging redacted and never log raw financial payloads or credentials.
- Keep API behavior documented in `server/docs/swagger.yaml`.
