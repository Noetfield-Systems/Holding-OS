# Holding OS

Working public brand: **NEXORA — The Venture Economy**. Independent venture-network software, not a fund or an investment offer. Brand clearance is pending.

## Run
Node 22+, PostgreSQL. `npm install`, configure DATABASE_URL and a random 32+ character OPERATOR_KEY, run `npm run migrate`, then `npm start`. `npm test` runs pure domain tests; `npm run build` generates the static site in dist. Without a DB, the public experience remains readable and writes explicitly return 503.

## Product
- Public venture explorer, Genesis registration, contribution missions, referral attribution and evidence-based informational index.
- Persistent member/mission records; operator-only venture registry, evidence, capital interest and ledger API.
- Operating revenue, capital, liquidity and expenses are separate. No funds accepted or token issued by this software.
- Only explicitly authorized public ventures are exposed. No candidate affiliations or ownership implied.

## Deployment
Vercel static output + Node API; configure secrets in the deployment environment and migrate a dedicated PostgreSQL database before opening registrations. No paid service is provisioned by this repository. See docs/OPERATIONS.md for API and external execution adapters.

## Status
Initial implementation, not an assertion of production deployment, real community, approved financing, or completed OS integration. All metrics without evidence are unknown.
