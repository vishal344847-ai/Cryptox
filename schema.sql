create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  mobile text not null,
  email text not null unique,
  password_hash text not null default '',
  role text not null default 'user',
  status text not null default 'active',
  kyc_status text not null default 'not_submitted',
  security_settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token text primary key,
  user_id uuid not null references users(id) on delete cascade,
  device_label text not null default 'Unknown device',
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists offers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  merchant text not null,
  type text not null,
  asset text not null,
  price text not null,
  limits_text text not null,
  payment text not null,
  note text not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  full_name text not null,
  pair text not null,
  side text not null,
  order_type text not null,
  price text not null,
  quantity text not null,
  total text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists wallet_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  full_name text not null,
  kind text not null,
  asset text not null,
  amount text not null,
  method text not null default '',
  reference text not null default '',
  destination text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  kind text not null,
  asset text not null,
  amount text not null,
  note text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  body text not null,
  tone text not null default 'info',
  category text not null default 'general',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists kyc_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  full_name text not null,
  email text not null,
  document_type text not null,
  document_number text not null,
  national_id text not null,
  city text not null,
  address text not null,
  document_front text not null,
  document_back text not null,
  selfie_document text not null,
  status text not null default 'pending',
  review_note text not null default '',
  review_history jsonb not null default '[]'::jsonb,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  full_name text not null,
  email text not null,
  subject text not null,
  category text not null,
  message text not null,
  attachment text not null default '',
  offer_id text not null default '',
  priority text not null default 'normal',
  status text not null default 'open',
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id text not null default '',
  actor_name text not null default '',
  actor_role text not null default 'system',
  action text not null,
  entity_type text not null,
  entity_id text not null,
  summary text not null,
  created_at timestamptz not null default now()
);
