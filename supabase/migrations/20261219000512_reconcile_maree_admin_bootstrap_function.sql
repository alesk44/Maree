-- Reconcile databases that recorded the initial admin migration before its
-- confirmed-owner cleanup was present in the function body.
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

    delete from private.admin_users a
    where a.user_id = '780bc2e2-b40f-45f9-87b1-4ccec3391454'::uuid
      and a.user_id <> new.id;
  end if;
  return new;
end;
$function$;

revoke all on function private.sync_initial_maree_admin() from public, anon, authenticated;

insert into private.admin_users (user_id)
select id
from auth.users
where lower(coalesce(email, '')) = 'mareejersey@gmail.com'
  and email_confirmed_at is not null
on conflict (user_id) do nothing;

delete from private.admin_users a
where a.user_id = '780bc2e2-b40f-45f9-87b1-4ccec3391454'::uuid
  and exists (
    select 1
    from auth.users u
    join private.admin_users owner_admin on owner_admin.user_id = u.id
    where u.id <> a.user_id
      and lower(coalesce(u.email, '')) = 'mareejersey@gmail.com'
      and u.email_confirmed_at is not null
  );
