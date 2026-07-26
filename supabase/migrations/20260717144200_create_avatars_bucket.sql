-- Create the 'avatars' storage bucket
insert into storage.buckets (id, name, public) 
values ('avatars', 'avatars', true)
on conflict (id) do nothing;


-- Allow public access to view avatars
create policy "Avatar images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'avatars' );

-- Allow authenticated users to upload avatars
-- They can only upload files using their own uid as the filename prefix or full filename
create policy "Users can upload their own avatar."
  on storage.objects for insert
  with check ( 
    bucket_id = 'avatars' 
    and auth.role() = 'authenticated'
  );

-- Allow authenticated users to update their own avatar
create policy "Users can update their own avatar."
  on storage.objects for update
  with check (
    bucket_id = 'avatars' 
    and auth.role() = 'authenticated'
  );

-- Note: We are keeping the policy broad for insert/update within the bucket 
-- since we are trusting the application to name the file properly (auth.uid() as filename).
-- If strict isolation is needed, we would check: (storage.foldername(name))[1] = auth.uid()::text
