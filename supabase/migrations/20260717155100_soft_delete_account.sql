-- Add deleted_at column to public.profiles
alter table public.profiles
add column deleted_at timestamptz default null;

-- Enable pg_cron extension if not exists
create extension if not exists pg_cron;

-- Create cron job to delete users whose profiles were soft deleted more than 30 days ago
-- This will run every day at midnight.
select cron.schedule(
  'hard-delete-soft-deleted-users',
  '0 0 * * *',
  $$
    delete from auth.users 
    where id in (
      select id from public.profiles 
      where deleted_at < now() - interval '30 days'
    )
  $$
);
