# Workforce AI Website

A responsive React + Vite marketing website with linked pages for the Workforce AI platform.

## Requirements
- Node.js 18+ (Node 20 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Production build
```bash
npm run build
npm run preview
```

## Video AI Agents backend

The Video Agents dashboard connects to a separately hosted FastAPI `agent-api`; this repository contains the React frontend, not that backend. Set `VITE_API_BASE_URL` to the API origin (see `.env.example`) and sign in so requests include the workspace bearer token.

The API must provide:
- `GET/POST /video-agents`, `PATCH/DELETE /video-agents/{id}`
- `GET /video-agents/conversations`, `POST /video-agents/{id}/conversations`, and `PATCH /video-agents/conversations/{conversation_id}/end`
- `GET /integrations` and `PUT /integrations/Tavus`

The Tavus integration response should include `provider`, `is_connected`, and `has_secret`. The `PUT` route accepts the integration category and secret; the backend must store the secret securely and use it server-side when creating a conversation. The conversation route should return `conversation_id` and `conversation_url`. Do not send Tavus credentials to the browser or call Tavus directly from the frontend.

## Workflow Builder and Tasks API

The authenticated dashboard uses the same `agent-api` base URL and bearer-token authentication for these routes:

- Workflows: `GET/POST /workflows`, `PATCH/DELETE /workflows/{id}`, `POST /workflows/{id}/toggle`, and `POST /workflows/{id}/run`.
- Tasks: `GET/POST /tasks`, `PATCH/DELETE /tasks/{id}`.
- Team: `GET /organizations/current/members`, `PATCH/DELETE /organizations/current/members/{id}`, `GET/POST /organizations/current/invitations`, `DELETE /organizations/current/invitations/{id}`, and `POST /organizations/invitations/accept`.

Workflow list/create responses should be JSON arrays/objects containing `id`, `name`, `trigger`, `agent`, `nodes`, `status`, and `runs`; run responses should include `run_id`, `duration_ms`, and `tokens`. Task responses should include `id`, `title`, `agent`, `priority`, `status`, and `due`. Task creation accepts those task fields, and status changes use `PATCH` with `{ "status": "Completed" }` or `{ "status": "Todo" }`. Task updates may return the updated task or `204 No Content`.

These requests use the separately located FastAPI `agent-api` and require a signed-in workspace token, except for invitation acceptance. Team invitations generate a seven-day single-use link; email delivery is not configured, so an Owner or Admin must share that link.

## Knowledge Base and Integrations API

The authenticated Knowledge Base page uses these `agent-api` routes:

- Knowledge sources: `GET /knowledge`, `POST /knowledge/upload`, `POST /knowledge/text`, `POST /knowledge/website`, `POST /knowledge/search`, and `DELETE /knowledge/{source_id}`.
- Search accepts `{ "query": "..." }` and returns matching stored chunks. Uploaded files and pasted text are chunked server-side; website entries currently save URL metadata and do not crawl page content.
- Integrations: `GET /integrations`, `PUT /integrations/{provider}`, and `DELETE /integrations/{provider}`. Responses report connection/configuration metadata and `has_secret`, never the secret itself.

Integration credentials are sent only to `agent-api` and stored encrypted server-side. These endpoints manage the credential vault; each provider still needs a backend adapter to perform provider-specific actions.

## Executions and Monitoring API

The authenticated Executions & Monitoring page uses `GET /executions` for organization-scoped run logs, aggregate counts, and seven-day daily outcomes. It supports `state`, `search`, `limit`, and `offset` query parameters for filtering and pagination. `GET /executions/{run_id}` loads the selected run details and trace. The dashboard refreshes live data automatically every 30 seconds; signed-out demo data is labeled as illustrative.

The authenticated dashboard Overview uses `GET /overview` for workspace totals, seven-day execution activity, recent runs, top workflows from the last 30 days, and tasks awaiting human review. Selecting the 30- or 90-day chart range loads the corresponding trend from `GET /analytics?range=30d|90d`. Usage costs and historical comparisons are not shown because the backend does not provide authoritative figures for them.

## Analytics and Reports API

The authenticated Analytics & Reports page calls `GET /analytics?range=7d|30d|90d`. The response contains organization-scoped current/previous-period execution metrics, a seven-bucket success/failure/review trend, and a top-agent/workflow breakdown. The page can export the returned report as CSV. Time-saved, cost, ROI, and department attribution are omitted because those measurements are not currently stored by `agent-api`.

## Billing and Settings APIs

Billing reads `GET /billing/overview` for the locally tracked plan/status and organization-scoped usage counts for the current UTC calendar month. Owners and Admins can update plan metadata with `PATCH /billing/subscription`, or mark the local subscription status canceled/resumed with `POST /billing/subscription/cancel` and `/resume`. No payment provider is configured, so these changes do not charge users, change provider access, or create payment methods or invoices.

Settings uses `GET/PATCH /settings/workspace` for organization preferences and `GET/POST /settings/api-keys` plus `DELETE /settings/api-keys/{id}` for workspace keys. Organization profile changes use `/organizations/current`. These management actions require an Owner or Admin. API key secrets are returned only once, stored hashed, and accepted as bearer credentials. Security toggles are stored preferences only; MFA enforcement and sign-in alert delivery require separate identity-provider/notification integrations.

## Team Management API

Team management uses the organization members and invitation endpoints listed above. Owners and Admins can update member roles, remove members, create invitations, and revoke pending invitations. Invitation links are single-use and expire after seven days; email delivery is not configured.

## Pages
The site uses hash-based routes, so page navigation works without a routing dependency:

- Home: `#/`
- Solutions overview: `#/solutions`
- AI Receptionist detail: `#/solutions/ai-receptionist`
- Features: `#/features`
- Use Cases: `#/use-cases`
- Pricing: `#/pricing`
- Resources: `#/resources`
- About Us: `#/about`
- Contact Us: `#/contact`
- Sign In: `#/sign-in`
- Register: `#/register`
- FAQ: `#/faq`

## Customization
- Update page content and shared data in `src/App.jsx`.
- Change colors, spacing, and responsive breakpoints in `src/styles.css`.

This repository contains the frontend implementation. Public account, contact, and pricing-page subscription forms are not connected to a backend service; the authenticated dashboard's workspace plan metadata and settings use the `agent-api` endpoints documented above.
