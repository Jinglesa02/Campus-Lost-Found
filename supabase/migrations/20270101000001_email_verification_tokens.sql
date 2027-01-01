-- Email verification tokens table (server-only via service role; zero direct client access).
-- Stores ONLY SHA-256 hashes of links/OTPs — never plaintext tokens.

create table if not exists public.email_verification_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  email text not null,
  token_hash text not null unique,
  code_hash text not null,
  expires_at timestamptz not null,
  code_expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_email_verification_tokens_email
  on public.email_verification_tokens (lower(email), created_at desc);

alter table public.email_verification_tokens enable row level security;

-- Lock down from direct browser/anon/authenticated reads.
revoke all on public.email_verification_tokens from anon, authenticated;
