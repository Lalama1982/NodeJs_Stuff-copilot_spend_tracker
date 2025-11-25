-- Create users and expenses tables
CREATE TABLE IF NOT EXISTS "users" (
  id SERIAL PRIMARY KEY,
  github_id TEXT UNIQUE,
  username TEXT,
  display_name TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "expenses" (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  category TEXT,
  note TEXT,
  spent_on DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Session store table will be created by connect-pg-simple automatically by default
