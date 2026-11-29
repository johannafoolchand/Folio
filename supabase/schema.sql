-- FOLIO : schéma initial. À exécuter dans Supabase > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade,display_name text,currency text not null default 'EUR',created_at timestamptz not null default now());
create table if not exists public.invoices(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,supplier text not null,title text,category text,amount numeric(12,2) not null check(amount>=0),invoice_date date,due_date date,status text not null default 'review' check(status in('to_pay','paid','overdue','review')),storage_path text,extracted_data jsonb not null default '{}'::jsonb,created_at timestamptz not null default now());
create table if not exists public.budgets(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,category text not null,monthly_limit numeric(12,2) not null check(monthly_limit>=0),month date not null,unique(user_id,category,month));
create table if not exists public.subscriptions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,name text not null,category text,amount numeric(12,2) not null check(amount>=0),frequency text not null default 'monthly',next_due_date date,active boolean not null default true);
create table if not exists public.savings_goals(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,name text not null,target_amount numeric(12,2) not null check(target_amount>0),current_amount numeric(12,2) not null default 0,target_date date);
create table if not exists public.reminders(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,invoice_id uuid references public.invoices(id) on delete cascade,remind_at timestamptz not null,channel text not null default 'in_app',sent_at timestamptz);
alter table public.profiles enable row level security;alter table public.invoices enable row level security;alter table public.budgets enable row level security;alter table public.subscriptions enable row level security;alter table public.savings_goals enable row level security;alter table public.reminders enable row level security;
create policy "profile owner" on public.profiles for all using(auth.uid()=id) with check(auth.uid()=id);
create policy "invoice owner" on public.invoices for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "budget owner" on public.budgets for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "subscription owner" on public.subscriptions for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "savings owner" on public.savings_goals for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "reminder owner" on public.reminders for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
-- Créer un bucket privé "folio-invoices" dans Storage, puis appliquer les policies :
create policy "private invoice select" on storage.objects for select to authenticated using(bucket_id='folio-invoices' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "private invoice insert" on storage.objects for insert to authenticated with check(bucket_id='folio-invoices' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "private invoice delete" on storage.objects for delete to authenticated using(bucket_id='folio-invoices' and (storage.foldername(name))[1]=auth.uid()::text);
