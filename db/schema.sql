CREATE TABLE IF NOT EXISTS members (
 id uuid PRIMARY KEY, email text UNIQUE NOT NULL, role text NOT NULL CHECK(role IN ('builder','explorer','partner')), referral_code text UNIQUE NOT NULL, referred_by uuid REFERENCES members(id), consent_at timestamptz NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ventures (
 id text PRIMARY KEY, name text NOT NULL, lane text NOT NULL, description text NOT NULL, public_authorized boolean NOT NULL DEFAULT false, rights_reference text, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS submissions (
 id uuid PRIMARY KEY, member_id uuid NOT NULL REFERENCES members(id), mission_id text NOT NULL, evidence text NOT NULL, status text NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','verified','rejected')), created_at timestamptz DEFAULT now(), UNIQUE(member_id,mission_id,evidence)
);
CREATE TABLE IF NOT EXISTS capital_interest (
 id uuid PRIMARY KEY, email text NOT NULL, message text NOT NULL, consent_at timestamptz NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS evidence_metrics (
 venture_id text REFERENCES ventures(id), metric text CHECK(metric IN ('product','community','revenue','engineering')), score integer CHECK(score BETWEEN 0 AND 100), evidence text NOT NULL, verifier text NOT NULL, verified boolean NOT NULL DEFAULT false, observed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(venture_id,metric)
);
CREATE TABLE IF NOT EXISTS ledger (
 id uuid PRIMARY KEY, venture_id text REFERENCES ventures(id), category text CHECK(category IN ('operating_revenue','capital_inflow','liquidity_inflow','expense')), amount_minor bigint CHECK(amount_minor>0), currency char(3) NOT NULL, external_id text NOT NULL, evidence text NOT NULL, created_at timestamptz DEFAULT now(), UNIQUE(venture_id,external_id)
);
CREATE TABLE IF NOT EXISTS execution_receipts (
 id uuid PRIMARY KEY, venture_id text REFERENCES ventures(id), mission_id text NOT NULL, source text NOT NULL, evidence text NOT NULL, verifier text NOT NULL, created_at timestamptz DEFAULT now(), UNIQUE(venture_id,mission_id,source)
);
CREATE TABLE IF NOT EXISTS member_tokens (
 token_hash text PRIMARY KEY, member_id uuid REFERENCES members(id) ON DELETE CASCADE, created_at timestamptz DEFAULT now()
);
