create or replace function private.notify_maree_payment_evidence_correction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_admin_id uuid;
begin
  if old.status = 'declared_paid'
    and new.status = 'declared_paid'
    and (old.payment_method is distinct from new.payment_method
      or old.payment_reference is distinct from new.payment_reference) then
    for v_admin_id in
      select p.id from public.profiles p where p.role = 'admin'::public.app_role
      union
      select au.user_id from private.admin_users au
    loop
      insert into public.notifications (user_id,event_type,title,body,href,metadata,dedupe_key)
      values (
        v_admin_id,
        'maree_invoice_payment_evidence_updated',
        'Justificatif de paiement Marée corrigé',
        'Un restaurant a modifié le mode ou la référence d’un relevé déjà déclaré. Vérifiez les informations actuelles.',
        '/admin',
        jsonb_build_object(
          'invoice_id',new.id,
          'restaurant_id',new.restaurant_id,
          'payment_method',new.payment_method,
          'payment_reference',new.payment_reference
        ),
        'maree-invoice:' || new.id::text || ':evidence:' || pg_catalog.gen_random_uuid()::text || ':' || v_admin_id::text
      )
      on conflict (dedupe_key) do nothing;
    end loop;
  end if;
  return new;
end;
$function$;

revoke all on function private.notify_maree_payment_evidence_correction() from public, anon, authenticated;

drop trigger if exists maree_invoice_payment_evidence_correction on public.maree_monthly_commission_invoices;
create trigger maree_invoice_payment_evidence_correction
  after update of payment_method,payment_reference on public.maree_monthly_commission_invoices
  for each row execute function private.notify_maree_payment_evidence_correction();
