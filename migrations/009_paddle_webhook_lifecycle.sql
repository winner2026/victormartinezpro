-- Paddle webhook lifecycle storage. Review before applying to the production Neon database.
-- Dedicated tables keep Paddle recurring subscriptions separate from Hotmart one-time purchases.

CREATE TABLE IF NOT EXISTS paddle_customers (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  email TEXT,
  name TEXT,
  raw_status TEXT,
  last_event_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS paddle_customers_user_id_idx ON paddle_customers(user_id);
CREATE INDEX IF NOT EXISTS paddle_customers_email_idx ON paddle_customers(email);

CREATE TABLE IF NOT EXISTS paddle_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  customer_id TEXT NOT NULL REFERENCES paddle_customers(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  status TEXT NOT NULL,
  price_id TEXT,
  product_id TEXT,
  scheduled_change_action TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  last_transaction_id TEXT,
  last_event_at TIMESTAMPTZ,
  raw_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS paddle_subscriptions_user_status_idx ON paddle_subscriptions(user_id, status);
CREATE INDEX IF NOT EXISTS paddle_subscriptions_customer_id_idx ON paddle_subscriptions(customer_id);

CREATE TABLE IF NOT EXISTS paddle_webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  occurred_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('processed','ignored','failed')),
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  error_message TEXT
);
CREATE INDEX IF NOT EXISTS paddle_webhook_events_processed_at_idx ON paddle_webhook_events(processed_at DESC);
