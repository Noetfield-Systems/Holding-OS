# Holding OS — Cloudflare-first Infrastructure Fabric

NEXORA (working brand), independent venture-network software. Primary deployment target: Cloudflare Workers + Static Assets + D1 + Cron. Vercel is retained as an eligible frontend and preview provider, using the same Cloudflare API through `HOLDING_API_ORIGIN`. GitHub Actions is the engineering and deployment layer. No paid host required by the Cloudflare path. No private venture affiliations or investment rights asserted.

## Activation
See [Cloudflare setup](docs/CLOUDFLARE.md) and [deployment workflow](.github/workflows/cloudflare.yml). Account-scoped credentials are required in GitHub secrets. Local: `npx --yes wrangler@4 d1 migrations apply DB --local`, then `npx --yes wrangler@4 dev --local` with a private `.dev.vars` file.

## Product
Public explorer, Genesis membership, referrals, contributions, inquiries, operator console, informational index, accounting, hourly tasks and daily snapshots. Legacy Node/Postgres source retained for continuity; Cloudflare runtime does not use it. Production deployment and live Founder OS integration not yet verified.

## Multi-provider strategy
[Infrastructure Fabric](docs/INFRASTRUCTURE-FABRIC.md) · [Provider policy](infra/provider-policy.json) · [Resource selector](infra/resource-router.mjs). Default incremental infrastructure budget: USD 0. No automatic paid upgrades. Provider entitlements, capacity and actual cost must be verified. Vercel Hobby is non-commercial only; use a suitable plan for commercial hosting.
