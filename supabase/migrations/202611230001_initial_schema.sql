-- SaveWise Phase 2: user-owned planning data.
-- Apply this file in the Supabase SQL Editor.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  currency_code text not null default 'USD' check (currency_code ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.income_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  monthly_amount numeric(12, 2) not null check (monthly_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  monthly_budget numeric(12, 2) not null default 0 check (monthly_budget >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

alter table public.expense_categories
  add constraint expense_categories_id_user_unique unique (id, user_id);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.expense_categories (id) on delete set null,
  kind text not null check (kind in ('income', 'expense')),
  description text not null check (char_length(trim(description)) between 1 and 200),
  amount numeric(12, 2) not null check (amount > 0),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_category_owner foreign key (category_id, user_id)
    references public.expense_categories (id, user_id) on delete set null (category_id)
);

create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  target_amount numeric(12, 2) not null check (target_amount > 0),
  current_amount numeric(12, 2) not null default 0 check (current_amount >= 0),
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (current_amount <= target_amount)
);

create index income_sources_user_id_idx on public.income_sources (user_id);
create index expense_categories_user_id_idx on public.expense_categories (user_id);
create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc);
create index transactions_category_id_idx on public.transactions (category_id);
create index savings_goals_user_id_idx on public.savings_goals (user_id);

-- Keep updated_at consistent for edits made through any client.
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger income_sources_set_updated_at before update on public.income_sources
  for each row execute function public.set_updated_at();
create trigger expense_categories_set_updated_at before update on public.expense_categories
  for each row execute function public.set_updated_at();
create trigger transactions_set_updated_at before update on public.transactions
  for each row execute function public.set_updated_at();
create trigger savings_goals_set_updated_at before update on public.savings_goals
  for each row execute function public.set_updated_at();

-- Every row is private to its owner. Row ownership must match the verified JWT,
-- even when a client includes user_id in an insert or update.
alter table public.profiles enable row level security;
alter table public.income_sources enable row level security;
alter table public.expense_categories enable row level security;
alter table public.transactions enable row level security;
alter table public.savings_goals enable row level security;

create policy "Users manage their own profile" on public.profiles
  for all using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
create policy "Users manage their own income" on public.income_sources
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users manage their own categories" on public.expense_categories
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users manage their own transactions" on public.transactions
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users manage their own goals" on public.savings_goals
  for all using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- The category_id foreign key clears a deleted category; the composite key
-- enforces that any non-null category belongs to the transaction's owner.

-- Provision a profile when a new auth user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
