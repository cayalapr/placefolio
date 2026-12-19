-- AI agents in the admin: saved conversations and Product Owner notes.
-- No RLS policies on purpose: only the service role (server-side admin code) can read or write.

CREATE TABLE IF NOT EXISTS agent_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id text NOT NULL,
  title text NOT NULL DEFAULT 'New conversation',
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS agent_threads_agent_idx ON agent_threads (agent_id, updated_at DESC);
ALTER TABLE agent_threads ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS agent_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL UNIQUE,
  body text NOT NULL,
  author_agent text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE agent_notes ENABLE ROW LEVEL SECURITY;
