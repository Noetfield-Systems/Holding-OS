# Operations and integration contract

## Independent ownership
The public registry is empty until an operator records explicit publication authorization. Rights references are private; authorization is not proof of ownership. No shared treasury, CRM or customer data is assumed.

## Endpoints
GET /api/health, /api/catalog, /api/portfolio. POST /api/join (email, role, consent, referral); returns a one-time member token. POST /api/missions (missionId, HTTPS evidence) with member bearer token. POST /api/interest (email, message, consent) records inquiry only.

Operator endpoints require Authorization: Bearer OPERATOR_KEY. GET /api/operator/overview; POST /api/operator/venture (id, name, lane, description, publicAuthorized, rightsReference); /metric (ventureId, metric, score, evidence, verifier, verified); /ledger (ventureId, category, amountMinor, currency, externalId, evidence); /review (id,status); /receipt (ventureId, missionId, source, evidence, verifier).
Do not place operator credentials in a public browser or repository. External IDs prevent duplicate ledger entries. Metrics require an evidence reference and verifier assertion; the API does not independently validate the source. The index equally weights four 0–100 component scores; publish a measurement rubric before collecting scores. No index is shown for incomplete data.

## Founder OS adapter
Existing execution system can POST independently verified receipts and metrics using the operator API. A scheduler, native authentication and live integration have not been connected. Keep mission orchestration, agents, and verification in their existing systems. Do not create parallel autonomous execution.

## Production activation
Dedicated PostgreSQL database, migration, secret configuration, operator identity and contact in privacy notice, abuse controls (rate limiting/email verification), member token recovery, integration smoke test, operator rights review. These are specific launch tasks, not prerequisites to publishing the static experience. No payments or investment subscriptions are supported. A separate lawful capital route and real issued assets are needed for investment/liquidity functionality.

## Commercial path
Use the partnership inquiry for actual scoped software/service conversations. Record confirmed operating receipts separately from financing and liquidity. No fabricated metrics, token price, NAV, AUM, rewards or community counts.
