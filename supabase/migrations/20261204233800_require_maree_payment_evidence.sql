-- Require enough payment evidence for a human to reconcile external Revolut/bank payments.
create or replace function public.declare_maree_commission_invoice_paid(
  p_invoice_id uuid,
  p_payment_method text default null,
  p_payment_reference text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := (select auth.uid());
  v_restaurant_id uuid;
  v_role public.app_role;
  v_payment_method text := nullif(btrim(coalesce(p_payment_method, ''), E' \t\n\r\f' || pg_catalog.chr(11)), '');
  v_payment_reference text := nullif(btrim(coalesce(p_payment_reference, ''), E' \t\n\r\f' || pg_catalog.chr(11)), '');
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  select p.role into v_role from public.profiles p where p.id = v_user_id;
  if v_role is distinct from 'restaurant'::public.app_role then
    raise exception 'Only restaurant accounts can declare this payment';
  end if;
  select i.restaurant_id into v_restaurant_id
  from public.maree_monthly_commission_invoices i
  where i.id = p_invoice_id and i.status in ('open', 'declared_paid')
  for update;
  if not found or v_restaurant_id <> v_user_id then
    raise exception 'Open commission invoice not found';
  end if;
  if v_payment_method is null then
    raise exception 'Payment method is required';
  end if;
  if v_payment_reference is null then
    raise exception 'Payment reference is required';
  end if;
  if pg_catalog.char_length(v_payment_method) > 80 then
    raise exception 'Payment method must be 80 characters or fewer';
  end if;
  if pg_catalog.char_length(v_payment_reference) > 160 then
    raise exception 'Payment reference must be 160 characters or fewer';
  end if;

  update public.maree_monthly_commission_invoices
  set status = 'declared_paid',
      declared_at = coalesce(declared_at, now()),
      declared_by = coalesce(declared_by, v_user_id),
      payment_method = v_payment_method,
      payment_reference = v_payment_reference
  where id = p_invoice_id;
end;
$function$;

revoke all on function public.declare_maree_commission_invoice_paid(uuid, text, text) from public, anon;
grant execute on function public.declare_maree_commission_invoice_paid(uuid, text, text) to authenticated;
