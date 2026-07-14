/**
 * Kin database schema — run when DATABASE_URL is available.
 * These statements create the tables needed for the MVP.
 * Run each via `neon()` or `team-db` SQL execution.
 */

export const CREATE_TABLES = `
CREATE TABLE IF NOT EXISTS waitlist_signups (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  first_name TEXT,
  city TEXT NOT NULL DEFAULT '',
  referrer TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quiz_responses (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL REFERENCES waitlist_signups(email) ON DELETE CASCADE,
  question_key TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(email, question_key)
);

CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  event_date TIMESTAMPTZ NOT NULL,
  venue TEXT NOT NULL,
  venue_address TEXT DEFAULT '',
  city TEXT NOT NULL,
  max_participants INTEGER NOT NULL DEFAULT 8,
  price_cents INTEGER NOT NULL DEFAULT 1999,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL REFERENCES waitlist_signups(email) ON DELETE CASCADE,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(email, event_id)
);
`;

/**
 * Run schema setup against a neon() sql tag.
 * Usage: await setupSchema(sql)
 */
export async function setupSchema(sql: (strings: TemplateStringsArray) => Promise<unknown[]>) {
  // Split into individual statements and run each
  const statements = CREATE_TABLES
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const stmt of statements) {
    await sql([stmt as unknown as TemplateStringsArray[0]]);
  }
}