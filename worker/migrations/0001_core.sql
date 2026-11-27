CREATE TABLE IF NOT EXISTS members (
 id text PRIMARY KEY, email text UNIQUE NOT NULL, role text NOT NULL CHECK(role IN ('builder','explorer','partner')), referral_code text UNIQUE NOT NULL, referred_by text REFERENCES members(id), consent_at text NOT NULL, created_at text DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ventures (
 id text PRIMARY KEY, name text NOT NULL, lane text NOT NULL, description text NOT NULL, public_authorized integer NOT NULL DEFAULT 0, rights_reference text, created_at text DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS submissions (
 id text PRIMARY KEY, member_id text NOT NULL REFERENCES members(id), mission_id text NOT NULL, evidence text NOT NULL, status text NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','verified','rejected')), created_at text DEFAULT CURRENT_TIMESTAMP, UNIQUE(member_id,mission_id,evidence)
);
CREATE TABLE IF NOT EXISTS capital_interest (
 id text PRIMARY KEY, email text NOT NULL, message text NOT NULL, consent_at text NOT NULL, created_at text DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS evidence_metrics (
 venture_id text REFERENCES ventures(id), metric text CHECK(metric IN ('product','community','revenue','engineering')), score integer CHECK(score BETWEEN 0 AND 100), evidence text NOT NULL, verifier text NOT NULL, verified integer NOT NULL DEFAULT 0, observed_at text NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(venture_id,metric)
);
CREATE TABLE IF NOT EXISTS ledger (
 id text PRIMARY KEY, venture_id text REFERENCES ventures(id), category text CHECK(category IN ('operating_revenue','capital_inflow','liquidity_inflow','expense')), amount_minor integer CHECK(amount_minor>0), currency text NOT NULL, external_id text NOT NULL, evidence text NOT NULL, created_at text DEFAULT CURRENT_TIMESTAMP, UNIQUE(venture_id,external_id)
);
CREATE TABLE IF NOT EXISTS execution_receipts (
 id text PRIMARY KEY, venture_id text REFERENCES ventures(id), mission_id text NOT NULL, source text NOT NULL, evidence text NOT NULL, verifier text NOT NULL, created_at text DEFAULT CURRENT_TIMESTAMP, UNIQUE(venture_id,mission_id,source)
);
CREATE TABLE IF NOT EXISTS member_tokens (
 token_hash text PRIMARY KEY, member_id text REFERENCES members(id) ON DELETE CASCADE, created_at text DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS routine_tasks(id text PRIMARY KEY,kind text NOT NULL,source_id text NOT NULL,state text NOT NULL DEFAULT 'open',created_at text DEFAULT CURRENT_TIMESTAMP,UNIQUE(kind,source_id));
CREATE TABLE IF NOT EXISTS routine_runs(id text PRIMARY KEY,kind text NOT NULL,scheduled_at text NOT NULL,result text NOT NULL);
CREATE TABLE IF NOT EXISTS daily_snapshots(day text PRIMARY KEY,report text NOT NULL);
CREATE INDEX IF NOT EXISTS submissions_status ON submissions(status,created_at);
CREATE INDEX IF NOT EXISTS ventures_public ON ventures(public_authorized);
CREATE INDEX IF NOT EXISTS ledger_group ON ledger(venture_id,category,currency);
