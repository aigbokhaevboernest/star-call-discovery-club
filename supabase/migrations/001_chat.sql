-- CelebConnect: private management-team chat
-- Run in Supabase SQL editor. Enable Realtime on these tables after creating them.

create extension if not exists "pgcrypto";

-- Conversations (one fan ↔ celebrity management team workspace)
create table if not exists public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  celebrity_id text,
  celebrity_name text not null,
  subject text default 'Management team',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_participants (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('fan', 'manager', 'admin')),
  last_read_at timestamptz,
  joined_at timestamptz not null default now(),
  unique (conversation_id, user_id)
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null,
  body text not null default '',
  reply_to uuid references public.chat_messages(id) on delete set null,
  attachment_url text,
  attachment_type text, -- image | video | pdf | audio | file
  attachment_name text,
  edited_at timestamptz,
  deleted_at timestamptz,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_conversation_created_idx
  on public.chat_messages (conversation_id, created_at);

create table if not exists public.chat_reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null,
  created_at timestamptz not null default now(),
  unique (message_id, user_id, emoji)
);

create table if not exists public.chat_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'offline' check (status in ('online', 'away', 'offline')),
  last_seen timestamptz not null default now()
);

create or replace function public.set_chat_conversation_updated_at()
returns trigger
language plpgsql
as $$
begin
  update public.chat_conversations
  set updated_at = now()
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists chat_messages_touch_conversation on public.chat_messages;
create trigger chat_messages_touch_conversation
after insert on public.chat_messages
for each row execute function public.set_chat_conversation_updated_at();

-- RLS: participants can only see their conversations
alter table public.chat_conversations enable row level security;
alter table public.chat_participants enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_reactions enable row level security;
alter table public.chat_presence enable row level security;

create policy "participants read conversations"
  on public.chat_conversations for select
  using (
    exists (
      select 1 from public.chat_participants p
      where p.conversation_id = id and p.user_id = auth.uid()
    )
  );

create policy "participants insert conversations"
  on public.chat_conversations for insert
  with check (auth.uid() is not null);

create policy "participants read members"
  on public.chat_participants for select
  using (
    exists (
      select 1 from public.chat_participants p
      where p.conversation_id = conversation_id and p.user_id = auth.uid()
    )
  );

create policy "users insert self as participant"
  on public.chat_participants for insert
  with check (user_id = auth.uid());

create policy "participants update own last_read"
  on public.chat_participants for update
  using (user_id = auth.uid());

create policy "participants read messages"
  on public.chat_messages for select
  using (
    exists (
      select 1 from public.chat_participants p
      where p.conversation_id = conversation_id and p.user_id = auth.uid()
    )
  );

create policy "participants send messages"
  on public.chat_messages for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.chat_participants p
      where p.conversation_id = conversation_id and p.user_id = auth.uid()
    )
  );

create policy "senders edit own messages"
  on public.chat_messages for update
  using (sender_id = auth.uid());

create policy "participants react"
  on public.chat_reactions for all
  using (
    exists (
      select 1 from public.chat_messages m
      join public.chat_participants p on p.conversation_id = m.conversation_id
      where m.id = message_id and p.user_id = auth.uid()
    )
  )
  with check (user_id = auth.uid());

create policy "presence read"
  on public.chat_presence for select
  using (true);

create policy "presence upsert self"
  on public.chat_presence for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- After migration: Dashboard → Database → Replication → enable Realtime
-- for chat_messages, chat_conversations, chat_participants, chat_reactions, chat_presence.
