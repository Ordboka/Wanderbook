-- The whole database: one row for each visitor who logs in. Paste it into the SQL editor of a new Supabase project.
-- The key in the web page is public, so these rules are all that keeps people out of each other's rows.

create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- What is in it is described by Doc in src/core/sync.ts. The limit is far above everything there is to find.
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 300000),
  -- Goes up by one each time, so that two devices cannot overwrite each other.
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;
grant select, insert, update on public.progress to authenticated;

create policy "Read your own" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add your own" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change your own" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.touch() from public, anon, authenticated;
create trigger touch before update on public.progress for each row execute function public.touch();

-- Deletes whoever asks, and nobody else. Their row in progress goes with them.
create function public.delete_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

-- Something harmless to ask for: a free project is paused after a week without visitors (.github/workflows/awake.yml).
create function public.awake() returns boolean language sql set search_path = '' as $$ select true $$;
grant execute on function public.awake() to anon;
