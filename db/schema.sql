-- Chạy lại nhiều lần được: npm run db:setup
create table if not exists chat_conversations (
  id bigint generated always as identity primary key,
  key uuid not null unique default gen_random_uuid(), -- khoá bí mật nằm ở trình duyệt của khách
  locale text not null,
  email text,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  admin_read_at timestamptz,
  notified_at timestamptz -- null = lượt hỏi này chưa báo mail
);
create index if not exists chat_conversations_recent on chat_conversations (last_message_at desc);
create index if not exists chat_conversations_ip on chat_conversations (ip_hash, created_at);

create table if not exists chat_messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references chat_conversations (id) on delete cascade,
  sender text not null check (sender in ('user', 'admin')),
  text text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_conversation on chat_messages (conversation_id, id);

create table if not exists chat_settings (
  id int primary key default 1 check (id = 1),
  online boolean not null default false,
  admin_seen_at timestamptz
);
insert into chat_settings (id) values (1) on conflict do nothing;

create table if not exists chat_login_failures (
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_login_failures_ip on chat_login_failures (ip_hash, created_at);
