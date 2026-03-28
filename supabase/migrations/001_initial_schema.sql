-- ─────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────
create table public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  display_name        text not null default '',
  bio                 text,
  age                 int check (age >= 18 and age <= 99),
  gender              text,
  seeking             text[] default '{}',
  city                text,
  state               text,
  latitude            float,
  longitude           float,
  denomination        text,
  church_involvement  text default 'occasional'
                        check (church_involvement in ('inactive', 'occasional', 'regular', 'leader')),
  affirmation_badges  text[] default '{}',
  theological_prompts jsonb default '{}',
  photo_urls          text[] default '{}',
  is_visible          boolean default true,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- is_complete as a generated column (requires pg 12+)
alter table public.profiles
  add column is_complete boolean
  generated always as (
    display_name <> ''
    and age is not null
    and array_length(photo_urls, 1) >= 1
  ) stored;

-- ─────────────────────────────────────────
-- SWIPES
-- ─────────────────────────────────────────
create table public.swipes (
  id          uuid primary key default gen_random_uuid(),
  swiper_id   uuid not null references public.profiles(id) on delete cascade,
  swiped_id   uuid not null references public.profiles(id) on delete cascade,
  direction   text not null check (direction in ('like', 'pass', 'super_like')),
  created_at  timestamptz default now(),
  unique(swiper_id, swiped_id)
);

-- ─────────────────────────────────────────
-- MATCHES
-- ─────────────────────────────────────────
create table public.matches (
  id          uuid primary key default gen_random_uuid(),
  user_a      uuid not null references public.profiles(id) on delete cascade,
  user_b      uuid not null references public.profiles(id) on delete cascade,
  matched_at  timestamptz default now(),
  is_active   boolean default true,
  check (user_a < user_b)
);

create unique index matches_pair_idx on public.matches(user_a, user_b);

-- ─────────────────────────────────────────
-- MESSAGES
-- ─────────────────────────────────────────
create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  match_id    uuid not null references public.matches(id) on delete cascade,
  sender_id   uuid not null references public.profiles(id) on delete cascade,
  content     text not null,
  read_at     timestamptz,
  created_at  timestamptz default now()
);

create index messages_match_id_idx on public.messages(match_id, created_at desc);

-- ─────────────────────────────────────────
-- BLOCKS
-- ─────────────────────────────────────────
create table public.blocks (
  id          uuid primary key default gen_random_uuid(),
  blocker_id  uuid not null references public.profiles(id) on delete cascade,
  blocked_id  uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz default now(),
  unique(blocker_id, blocked_id)
);

-- ─────────────────────────────────────────
-- TRIGGER: auto-create profile on signup
-- ─────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, display_name)
  values (NEW.id, coalesce(NEW.raw_user_meta_data->>'full_name', ''));
  return NEW;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────
-- TRIGGER: auto-match on mutual like
-- ─────────────────────────────────────────
create or replace function public.create_match_if_mutual()
returns trigger language plpgsql security definer as $$
begin
  if NEW.direction in ('like', 'super_like') then
    if exists (
      select 1 from public.swipes
      where swiper_id = NEW.swiped_id
        and swiped_id = NEW.swiper_id
        and direction in ('like', 'super_like')
    ) then
      insert into public.matches (user_a, user_b)
      values (
        least(NEW.swiper_id::text, NEW.swiped_id::text)::uuid,
        greatest(NEW.swiper_id::text, NEW.swiped_id::text)::uuid
      )
      on conflict do nothing;
    end if;
  end if;
  return NEW;
end;
$$;

create trigger on_swipe_inserted
  after insert on public.swipes
  for each row execute function public.create_match_if_mutual();

-- ─────────────────────────────────────────
-- TRIGGER: updated_at
-- ─────────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────
alter table public.profiles  enable row level security;
alter table public.swipes    enable row level security;
alter table public.matches   enable row level security;
alter table public.messages  enable row level security;
alter table public.blocks    enable row level security;

-- PROFILES: read visible complete profiles (excluding blocks)
create policy "profiles_select_others" on public.profiles
  for select using (
    auth.uid() is not null
    and is_visible = true
    and is_complete = true
    and id != auth.uid()
    and id not in (
      select blocked_id from public.blocks where blocker_id = auth.uid()
      union
      select blocker_id from public.blocks where blocked_id = auth.uid()
    )
  );

-- PROFILES: always read own profile
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());

create policy "profiles_insert" on public.profiles
  for insert with check (id = auth.uid());

create policy "profiles_update" on public.profiles
  for update using (id = auth.uid());

-- SWIPES
create policy "swipes_insert" on public.swipes
  for insert with check (swiper_id = auth.uid());

create policy "swipes_select_own" on public.swipes
  for select using (swiper_id = auth.uid());

-- MATCHES
create policy "matches_select" on public.matches
  for select using (user_a = auth.uid() or user_b = auth.uid());

-- MESSAGES: select within own matches
create policy "messages_select" on public.messages
  for select using (
    exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

-- MESSAGES: insert within own active matches
create policy "messages_insert" on public.messages
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
        and m.is_active = true
    )
  );

-- MESSAGES: update own messages (for read_at) — allow either party
create policy "messages_update" on public.messages
  for update using (
    exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

-- BLOCKS
create policy "blocks_all" on public.blocks
  for all using (blocker_id = auth.uid())
  with check (blocker_id = auth.uid());

-- ─────────────────────────────────────────
-- STORAGE BUCKET (run in Supabase dashboard or via API)
-- ─────────────────────────────────────────
-- insert into storage.buckets (id, name, public) values ('profile-photos', 'profile-photos', true);
--
-- create policy "profile_photos_upload" on storage.objects
--   for insert with check (bucket_id = 'profile-photos' and auth.uid()::text = (storage.foldername(name))[1]);
--
-- create policy "profile_photos_public_read" on storage.objects
--   for select using (bucket_id = 'profile-photos');
--
-- create policy "profile_photos_delete_own" on storage.objects
--   for delete using (bucket_id = 'profile-photos' and auth.uid()::text = (storage.foldername(name))[1]);
