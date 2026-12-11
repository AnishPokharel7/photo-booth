-- Create profile on user signup
-- This trigger automatically creates a profile when a new user signs up via Supabase Auth

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data->>'display_name'), ''),
      nullif(btrim(new.raw_user_meta_data->>'full_name'), ''),
      'User'
    )
  );
  return new;
end;
$$;

-- Drop existing trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Create trigger for new user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Also handle profile updates when user metadata changes
create or replace function public.handle_user_metadata_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.raw_user_meta_data is distinct from new.raw_user_meta_data then
    update public.profiles
    set display_name = coalesce(
          nullif(btrim(new.raw_user_meta_data->>'display_name'), ''),
          nullif(btrim(new.raw_user_meta_data->>'full_name'), '')
        ),
        updated_at = now()
    where id = new.id
      and coalesce(
        nullif(btrim(new.raw_user_meta_data->>'display_name'), ''),
        nullif(btrim(new.raw_user_meta_data->>'full_name'), '')
      ) is not null;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_metadata_update on auth.users;

create trigger on_auth_user_metadata_update
  after update on auth.users
  for each row execute function public.handle_user_metadata_update();