create table if not exists public.questions (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null default auth.uid(),
  level text not null check (level in ('basic', 'intermediate', 'advanced')),
  topic text not null default 'その他',
  title text not null,
  tags text[] not null default '{}',
  answer text not null,
  practice text not null default '',
  created_at timestamptz not null default now()
);

alter table public.questions enable row level security;

drop policy if exists "Questions are visible to everyone" on public.questions;
create policy "Questions are visible to everyone"
  on public.questions for select using (true);

drop policy if exists "Signed-in users can add their own questions" on public.questions;
create policy "Signed-in users can add their own questions"
  on public.questions for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "Owners can update their own questions" on public.questions;
create policy "Owners can update their own questions"
  on public.questions for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "Owners can delete their own questions" on public.questions;
create policy "Owners can delete their own questions"
  on public.questions for delete to authenticated
  using (owner_id = (select auth.uid()));

grant select on public.questions to anon, authenticated;
grant insert, update, delete on public.questions to authenticated;
