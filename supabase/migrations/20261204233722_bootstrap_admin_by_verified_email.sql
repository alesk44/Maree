-- Provision the owner-designated admin without relying on a deployment-specific UUID.
-- The email must be verified by Supabase Auth; unverified registrations get no admin access.
create or replace function private.sync_initial_maree_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if lower(coalesce(new.email, '')) = 'mareejersey@gmail.com'
     and new.email_confirmed_at is not null then
    insert into private.admin_users (user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$function$;

revoke all on function private.sync_initial_maree_admin() from public, anon, authenticated;

drop trigger if exists sync_initial_maree_admin on auth.users;
create trigger sync_initial_maree_admin
after insert or update of email, email_confirmed_at on auth.users
for each row execute function private.sync_initial_maree_admin();

-- Reconcile the previously seeded admin UUID with the owner-designated identity.
-- Keep it only when it is the verified Gmail account; preserve other explicit admin grants.
delete from private.admin_users a
where a.user_id = '780bc2e2-b40f-45f9-87b1-4ccec3391454'::uuid
  and not exists (
    select 1
    from auth.users u
    where u.id = a.user_id
      and lower(coalesce(u.email, '')) = 'mareejersey@gmail.com'
      and u.email_confirmed_at is not null
  );

-- Also cover the case where the owner has already verified their Auth account.
insert into private.admin_users (user_id)
select id
from auth.users
where lower(coalesce(email, '')) = 'mareejersey@gmail.com'
  and email_confirmed_at is not null
on conflict (user_id) do nothing;
