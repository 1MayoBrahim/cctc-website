-- Test-only ledger. No donation, campaign or tax receipt is created.
create table public.stripe_test_payments (
  id uuid not null,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  amount_cents integer not null check (amount_cents between 100 and 1000000 and amount_cents % 100 = 0),
  currency text not null default 'CAD' check (currency='CAD'),
  created_at timestamptz not null default now(),
  event_id text not null unique check (event_id ~ '^evt_[A-Za-z0-9]+$'),
  checkout_session_id text not null unique check (checkout_session_id ~ '^cs_test_[A-Za-z0-9]+$'),
  payment_intent_id text not null unique check (payment_intent_id ~ '^pi_[A-Za-z0-9]+$'),
  primary key (profile_id, id)
);
alter table public.stripe_test_payments enable row level security;
revoke all on public.stripe_test_payments from public, anon, authenticated, service_role;
grant insert (profile_id, id, amount_cents, event_id, checkout_session_id, payment_intent_id)
  on public.stripe_test_payments to service_role;
grant select (profile_id, id, amount_cents, currency, created_at)
  on public.stripe_test_payments to authenticated;
create policy "test payment owners only" on public.stripe_test_payments for select to authenticated
  using (profile_id = auth.uid());
