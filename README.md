# Holding OS — Cloudflare Free

NEXORA (working brand), independent venture-network software. Primary deployment target: Cloudflare Workers + Static Assets + D1 + Cron. No paid host required by the Cloudflare path. No private venture affiliations or investment rights asserted.

## Activation
See [Cloudflare setup](docs/CLOUDFLARE.md) and [deployment workflow](.github/workflows/cloudflare.yml). Account-scoped credentials are required in GitHub secrets. Local: `npx --yes wrangler@4 d1 migrations apply DB --local`, then `npx --yes wrangler@4 dev --local` with a private `.dev.vars` file.

## Product
Public explorer, Genesis membership, referrals, contributions, inquiries, operator console, informational index, accounting, hourly tasks and daily snapshots. Legacy Node/Postgres source retained for continuity; Cloudflare runtime does not use it. Production deployment and live Founder OS integration not yet verified.
