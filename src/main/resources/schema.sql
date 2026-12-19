create table if not exists readers(
 id bigint generated always as identity primary key,
 name varchar(80) not null,
 email varchar(254) not null unique,
 password_hash text not null,
 role text not null default 'READER' check(role in ('READER','ADMIN'))
);
create table if not exists categories(
 id bigint generated always as identity primary key,
 name varchar(35) not null check(length(trim(name))>0)
);
create unique index if not exists unique_topic on categories(lower(name));
create table if not exists articles(
 id bigint generated always as identity primary key,
 title varchar(180) not null,
 description varchar(450) not null,
 content text not null,
 thumbnail varchar(600) not null,
 author varchar(80) not null,
 category_id bigint not null references categories(id),
 published_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists recent on articles(published_at desc,id desc);
create index if not exists by_category on articles(category_id,published_at desc);
create table if not exists bookmarks(
 reader_id bigint references readers(id) on delete cascade,
 article_id bigint references articles(id) on delete cascade,
 saved_at timestamptz not null default now(),
 primary key(reader_id,article_id)
);
create index if not exists trending on bookmarks(article_id,saved_at);
