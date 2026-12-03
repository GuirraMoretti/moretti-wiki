-- Add category and featured fields to news for matheus.wiki-style News page.

alter table public.news add column if not exists category text not null default 'Update';
alter table public.news add column if not exists featured boolean not null default false;

update public.news set category = 'Press', featured = true where id = '20000000-0000-4000-8000-000000000006';
update public.news set category = 'Conference', featured = true where id = '20000000-0000-4000-8000-000000000001';
update public.news set category = 'Publication', featured = true where id = '20000000-0000-4000-8000-000000000002';
update public.news set category = 'Milestone' where id = '20000000-0000-4000-8000-000000000003';
update public.news set category = 'Certification' where id = '20000000-0000-4000-8000-000000000004';
update public.news set category = 'Award' where id = '20000000-0000-4000-8000-000000000005';
