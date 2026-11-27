# Infrastructure Fabric V1.0 — Cloudflare-first, multi-provider

## Design
Cloudflare is the primary public runtime and sole authoritative D1 writer. GitHub is engineering, build and repository automation. Vercel remains an eligible frontend/preview channel using HOLDING_API_ORIGIN (HTTPS Cloudflare base URL); its API proxies to the same D1 backend, does not retry mutations, and fails explicitly when upstream is unavailable. The legacy standalone Postgres adapter is optional for isolated deployments, never a second live writer. Do not set a production ledger replica to accept writes.

## Economic routing
Default incremental monthly budget USD 0. Prefer already entitled resources and free quota; no automatic paid upgrade, no quota evasion, no unknown-cost provider treated as free. Resource selection uses availability, capability, commercial entitlement, data suitability, quality, remaining capacity, cost and priority; see infra/resource-router.mjs. It is a pure selector, not a live metering service. Use existing Founder OS HDIR for cross-venture routing, reservations and actual cost receipts; do not duplicate its orchestration.

## Workload placement
| Workload | Primary | Alternative / trigger |
|---|---|---|
| Static web / public API | Cloudflare Workers + Assets | Vercel UI when plan permits; same upstream |
| Persistent transactions | D1 | Postgres/Neon only isolated or controlled migration, no dual writes |
| Hourly and daily operations | Cron + D1 task state | Cloudflare Workflows for durable multi-step tasks |
| Asynchronous delivery | D1 outbox | Queues when event fanout / retries justify it; retain durable state beyond queue retention |
| Engineering | GitHub Actions standard public runners | Local runner for private heavy workloads, no public untrusted PR execution on personal machine |
| AI extraction and categorization | Workers AI eligible models | Existing HF station, approved low-cost model provider via HDIR |
| Large artifacts | R2 if billing/allowance suitable | Existing approved storage, encrypted backups |
| Cache and settings | KV / Cache API | D1 for authoritative values |
| Concurrent coordination | SQLite Durable Objects | D1 atomic conditional writes |
| Abuse prevention | Turnstile and server validation | rate limits, consent, email verification |
| Analytics | D1 aggregates / native provider usage | existing observability tools |

## Free vs paid notes (reviewed 2026-11-27)
Cloudflare Workflows and Queues are available on Free, but limits apply. Workers AI free allocation is 10,000 neurons/day; certain models require Paid. D1 enforces account-level daily read/write limits. R2 is usage-metered with a monthly free allowance and possible overage; do not enable billing without checking. Vercel Hobby permits personal/non-commercial use only, so use eligible previews or an already entitled commercial plan; production can remain on Cloudflare. Public standard GitHub runners are free for repository-related workloads, not a generic compute service. Hugging Face inference is credit/plan dependent, and existing subscription does not imply unlimited inference. Gemini free data handling may use input to improve products; do not route confidential CRM/financial data there without appropriate terms. Neon/Upstash are optional, not mandatory duplicates.

Official sources:
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/
- https://developers.cloudflare.com/workflows/reference/pricing/
- https://developers.cloudflare.com/queues/platform/pricing/
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/r2/pricing/
- https://vercel.com/docs/plans/hobby
- https://docs.github.com/en/actions/concepts/billing-and-usage
- https://huggingface.co/docs/inference-providers/pricing
- https://neon.com/pricing
- https://upstash.com/pricing/redis
- https://ai.google.dev/gemini-api/docs/pricing

## Delivery sequence
P0: activate existing Cloudflare credentials via GitHub Secrets, verify deployment and D1 transactions. Vercel frontend configuration remains available; set HOLDING_API_ORIGIN only after verified upstream. Keep commercial traffic on eligible hosting.
P1: provider metering, cost receipts, per-job reservations, actual HDIR adapter and budget telemetry; persistent outbox/retry/dead-letter and Workflows; Turnstile + membership recovery. Verify each with fault-injection.
P2: AI extraction and public market research, cache, secure artifacts and backup restore. Only add providers when a measured use case requires them.
P3: native payment reconciliation and independent evidence, then cost-per-verified-outcome evaluation. No simulated revenue or investment receipts.

Status: configuration, selector and Vercel adapter source implemented; no provider activation, real metering or paid services claimed. Account-level resource capacity and billing need live verification.
