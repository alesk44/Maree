-- Admin authorization is an identity allowlist plus a fresh Supabase AAL2 claim.
-- Keep the identity-only RPC for UI routing; never use it as an authorization gate.
create or replace function private.is_current_user_admin_identity()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from private.admin_users a
      where a.user_id = (select auth.uid())
    );
$function$;

revoke all on function private.is_current_user_admin_identity() from public, anon, service_role;
grant usage on schema private to authenticated;
grant execute on function private.is_current_user_admin_identity() to authenticated;

create or replace function private.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select (select auth.uid()) is not null
    and coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
    and private.is_current_user_admin_identity();
$function$;

revoke all on function private.is_current_user_admin() from public, anon, service_role;
grant execute on function private.is_current_user_admin() to authenticated;

-- This public predicate is only an identity/UI hint. All database authorization
-- below calls the private AAL2 predicate instead.
create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select private.is_current_user_admin_identity();
$function$;

revoke all on function public.is_current_user_admin() from public, anon, service_role;
grant execute on function public.is_current_user_admin() to authenticated;

-- Admin-only notification rows contain private request and payment metadata.
-- Keep ordinary own-notification access, but require AAL2 for those event types.
drop policy if exists "Users can read their own notifications" on public.notifications;
create policy "Users can read their own notifications"
on public.notifications for select to authenticated
using (
  user_id = (select auth.uid())
  and (
    event_type not in (
      'verification_request_received',
      'maree_invoice_payment_declared',
      'maree_invoice_payment_evidence_updated'
    )
    or (select private.is_current_user_admin())
  )
);

drop policy if exists "Users can mark their own notifications as read" on public.notifications;
create policy "Users can mark their own notifications as read"
on public.notifications for update to authenticated
using (
  user_id = (select auth.uid())
  and (
    event_type not in (
      'verification_request_received',
      'maree_invoice_payment_declared',
      'maree_invoice_payment_evidence_updated'
    )
    or (select private.is_current_user_admin())
  )
)
with check (
  user_id = (select auth.uid())
  and (
    event_type not in (
      'verification_request_received',
      'maree_invoice_payment_declared',
      'maree_invoice_payment_evidence_updated'
    )
    or (select private.is_current_user_admin())
  )
);

-- Replace the legacy profile.role='admin' escape hatches. Owners keep their
-- existing self access, while broad reviewer access requires allowlist + AAL2.
drop policy if exists "Admins can read verification requests" on public.verification_requests;
drop policy if exists "Users can read their own verification requests" on public.verification_requests;
drop policy if exists "Owners and admins can read verification requests" on public.verification_requests;
create policy "Owners and AAL2 admins can read verification requests"
on public.verification_requests for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.is_current_user_admin())
);

drop policy if exists "Admins can review verification requests" on public.verification_requests;
create policy "AAL2 admins can review verification requests"
on public.verification_requests for update to authenticated
using ((select private.is_current_user_admin()))
with check ((select private.is_current_user_admin()));

drop policy if exists "Admins can review verification documents" on public.verification_documents;
drop policy if exists "Owners can view own verification documents" on public.verification_documents;
drop policy if exists "Owners and admins can read verification documents" on public.verification_documents;
drop policy if exists "Owners can attach documents to own requests" on public.verification_documents;
drop policy if exists "Admins can update verification document reviews" on public.verification_documents;
create policy "Owners and AAL2 admins can read verification documents"
on public.verification_documents for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.is_current_user_admin())
);
create policy "Owners can attach documents to own requests"
on public.verification_documents for insert to authenticated
with check (
  user_id = (select auth.uid())
  and review_status = 'pending'
  and reviewer_note is null
  and reviewed_at is null
  and reviewed_by is null
  and exists (
    select 1
    from public.verification_requests vr
    where vr.id = request_id
      and vr.user_id = (select auth.uid())
      and vr.status = 'pending'
  )
);
create policy "AAL2 admins can update verification document reviews"
on public.verification_documents for update to authenticated
using ((select private.is_current_user_admin()))
with check ((select private.is_current_user_admin()));

-- Preserve the transactional validations while removing the historical role
-- fallback. The central predicate also protects the related private RLS paths.
create or replace function public.review_verification_request(
  p_request_id uuid,
  p_status public.verification_status,
  p_reviewer_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_admin uuid := (select auth.uid());
  v_req public.verification_requests%rowtype;
begin
  if v_admin is null or not private.is_current_user_admin() then
    raise exception 'Admin access required';
  end if;
  if p_status not in ('approved'::public.verification_status, 'rejected'::public.verification_status) then
    raise exception 'Invalid review status';
  end if;
  if p_reviewer_note is not null and length(p_reviewer_note) > 2000 then
    raise exception 'Reviewer note is too long';
  end if;
  select * into v_req
  from public.verification_requests
  where id = p_request_id
  for update;
  if not found then raise exception 'Verification request not found'; end if;
  if v_req.status <> 'pending' then raise exception 'Request has already been reviewed'; end if;

  update public.verification_requests
  set status = p_status,
      reviewer_note = nullif(trim(p_reviewer_note), ''),
      reviewed_by = v_admin,
      reviewed_at = now()
  where id = p_request_id;

  if p_status = 'approved' then
    update public.profiles
    set role = v_req.requested_role
    where id = v_req.user_id;
  end if;
end;
$function$;

revoke all on function public.review_verification_request(uuid, public.verification_status, text) from public, anon;
grant execute on function public.review_verification_request(uuid, public.verification_status, text) to authenticated;

-- Email decisions now require an authenticated, allowlisted AAL2 admin. Token
-- locking, one-time consumption, expiry, action binding, and pending-state checks
-- remain inside the same transaction.
create or replace function public.review_verification_request_by_email_token(
  p_token_hash text,
  p_expected_action text
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_action_token private.verification_email_action_tokens%rowtype;
  v_req public.verification_requests%rowtype;
begin
  if (select auth.uid()) is null or not private.is_current_user_admin() then
    raise exception 'Admin access required';
  end if;
  if p_token_hash is null or length(p_token_hash) <> 64
    or p_expected_action is null
    or p_expected_action not in ('approved', 'rejected') then
    raise exception 'Invalid or expired approval link';
  end if;

  select * into v_action_token
  from private.verification_email_action_tokens
  where token_hash = p_token_hash
  for update;

  if not found or v_action_token.consumed_at is not null or v_action_token.expires_at <= now() then
    raise exception 'This approval link is invalid, expired, or already used';
  end if;

  if v_action_token.action::text <> p_expected_action then
    raise exception 'Action does not match this confirmation link';
  end if;

  select * into v_req
  from public.verification_requests
  where id = v_action_token.request_id
  for update;

  if not found or v_req.status <> 'pending' then
    raise exception 'This request has already been reviewed';
  end if;

  update private.verification_email_action_tokens
  set consumed_at = now()
  where id = v_action_token.id;

  update public.verification_requests
  set status = v_action_token.action,
      reviewer_note = case when v_action_token.action = 'approved'
        then 'Approved from the administrator email confirmation link.'
        else 'Rejected from the administrator email confirmation link.' end,
      reviewed_by = null,
      reviewed_at = now()
  where id = v_req.id;

  if v_action_token.action = 'approved' then
    update public.profiles
    set role = v_req.requested_role
    where id = v_req.user_id;
  end if;

  return v_action_token.action::text;
end;
$function$;

revoke all on function public.review_verification_request_by_email_token(text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.review_verification_request_by_email_token(text, text)
  to authenticated;
