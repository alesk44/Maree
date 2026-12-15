begin;

create extension if not exists pgtap with schema extensions;
select plan(42);

insert into auth.users (id,email) values
  ('00000000-0000-4000-8000-000000000051','maree-payment-owner@test.local'),
  ('00000000-0000-4000-8000-000000000052','maree-payment-other@test.local'),
  ('00000000-0000-4000-8000-000000000053','maree-payment-admin@test.local'),
  ('00000000-0000-4000-8000-000000000054','maree-payment-legacy-owner@test.local')
on conflict (id) do nothing;

update public.profiles set role='restaurant'
where id in ('00000000-0000-4000-8000-000000000051','00000000-0000-4000-8000-000000000052',
             '00000000-0000-4000-8000-000000000054');
update public.profiles set role='admin'
where id='00000000-0000-4000-8000-000000000053';

insert into private.admin_users(user_id)
values ('00000000-0000-4000-8000-000000000053')
on conflict (user_id) do nothing;

insert into public.maree_monthly_commission_invoices (
  id,restaurant_id,period_start,period_end,due_date,commission_total,delivery_total,status
) values (
  '40000000-0000-4000-8000-000000000051',
  '00000000-0000-4000-8000-000000000051',
  '2026-09-01','2026-09-30','2026-10-07',6.50,20.00,'open'
);

-- Simulate pre-evidence declarations. Restaurants must be able to correct these
-- rows, while the admin verification RPC must reject them until both fields exist.
insert into public.maree_monthly_commission_invoices (
  id,restaurant_id,period_start,period_end,due_date,commission_total,delivery_total,
  status,declared_at,declared_by,payment_method,payment_reference
) values
  ('40000000-0000-4000-8000-000000000052',
   '00000000-0000-4000-8000-000000000052',
   '2026-09-01','2026-09-30','2026-10-07',4.00,0.00,
   'declared_paid',now(),'00000000-0000-4000-8000-000000000052',null,'LEGACY-REFERENCE-ONLY'),
  ('40000000-0000-4000-8000-000000000053',
   '00000000-0000-4000-8000-000000000054',
   '2026-09-01','2026-09-30','2026-10-07',5.00,0.00,
   'declared_paid',now(),'00000000-0000-4000-8000-000000000054','bank_transfer',null);

select ok((select prosecdef and proconfig @> array['search_path=""']
  from pg_proc where oid='public.declare_maree_commission_invoice_paid(uuid,text,text)'::regprocedure),
  'restaurant declaration RPC is SECURITY DEFINER with an empty search_path');
select ok((select prosecdef and proconfig @> array['search_path=""']
  from pg_proc where oid='public.verify_maree_commission_invoice_paid(uuid)'::regprocedure),
  'admin verification RPC is SECURITY DEFINER with an empty search_path');
select ok(
  has_function_privilege('authenticated','public.declare_maree_commission_invoice_paid(uuid,text,text)','EXECUTE')
  and not has_function_privilege('anon','public.declare_maree_commission_invoice_paid(uuid,text,text)','EXECUTE')
  and has_function_privilege('authenticated','public.verify_maree_commission_invoice_paid(uuid)','EXECUTE')
  and not has_function_privilege('anon','public.verify_maree_commission_invoice_paid(uuid)','EXECUTE'),
  'payment RPCs are available to authenticated users but not anonymous users'
);
select ok(
  (select prosecdef and proconfig @> array['search_path=""'] from pg_proc
    where oid='private.notify_maree_payment_evidence_correction()'::regprocedure)
  and not has_function_privilege('anon','private.notify_maree_payment_evidence_correction()','EXECUTE')
  and not has_function_privilege('authenticated','private.notify_maree_payment_evidence_correction()','EXECUTE')
  and exists (select 1 from pg_trigger where tgname='maree_invoice_payment_evidence_correction' and not tgisinternal),
  'payment correction trigger is private, hardened, and installed'
);

set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000052';
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051','bank_transfer','WRONG-OWNER')$$,
  'P0001','Open commission invoice not found',
  'a different restaurant cannot declare another restaurant payment'
);
reset role;

set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000051';
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051',null,'MAREE-TEST-001')$$,
  'P0001','Payment method is required',
  'restaurant must record the method used to pay Marée'
);
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051','revolut','   ')$$,
  'P0001','Payment reference is required',
  'restaurant must record a payment reference for manual reconciliation'
);
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051',E'\t\n','MAREE-TEST-001')$$,
  'P0001','Payment method is required',
  'whitespace-only payment methods are rejected'
);
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051','revolut',E'\t\n')$$,
  'P0001','Payment reference is required',
  'whitespace-only payment references are rejected'
);
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051',repeat('x',81),'MAREE-TEST-001')$$,
  'P0001','Payment method must be 80 characters or fewer',
  'overlong payment methods are rejected instead of being truncated'
);
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051','revolut',repeat('x',161))$$,
  'P0001','Payment reference must be 160 characters or fewer',
  'overlong payment references are rejected instead of being truncated'
);
select lives_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051','bank_transfer','MAREE-TEST-001')$$,
  'invoice-owning restaurant can declare payment'
);
reset role;

select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'declared_paid','restaurant declaration does not itself mark invoice as received');
select is((select payment_method from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'bank_transfer','payment method is retained for reconciliation');
select is((select payment_reference from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'MAREE-TEST-001','payment reference is retained for reconciliation');
select is((select count(*) from public.notifications
  where user_id='00000000-0000-4000-8000-000000000053'
    and event_type='maree_invoice_payment_declared'
    and metadata->>'invoice_id'='40000000-0000-4000-8000-000000000051'),
  1::bigint,'admin receives a notification when restaurant first declares payment');
create temporary table maree_payment_declaration_snapshot as
  select declared_at,declared_by from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051';
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000051';
select lives_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051',repeat('m',80),repeat('r',160))$$,
  'restaurant can correct payment evidence while admin verification is pending and exact limits are accepted'
);
reset role;
select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'declared_paid','correcting evidence keeps the invoice pending admin verification');
select is((select char_length(payment_method) from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  80,'payment method at the 80-character limit is accepted without truncation');
select is((select char_length(payment_reference) from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  160,'payment reference at the 160-character limit is accepted without truncation');
select is((select count(*) from public.notifications
  where user_id='00000000-0000-4000-8000-000000000053'
    and event_type='maree_invoice_payment_evidence_updated'
    and metadata->>'invoice_id'='40000000-0000-4000-8000-000000000051'),
  1::bigint,'admin receives a fresh notification when declared payment evidence changes');
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000051';
select lives_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051','revolut','MAREE-TEST-002')$$,
  'restaurant can correct payment evidence while admin verification is pending'
);
reset role;
select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'declared_paid','correcting evidence keeps the invoice pending admin verification');
select is((select payment_method from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'revolut','corrected payment method is retained');
select is((select payment_reference from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'MAREE-TEST-002','corrected payment reference is retained');
select is((select count(*) from public.notifications
  where user_id='00000000-0000-4000-8000-000000000053'
    and event_type='maree_invoice_payment_evidence_updated'
    and metadata->>'invoice_id'='40000000-0000-4000-8000-000000000051'),
  2::bigint,'admin is notified for every distinct correction to declared payment evidence');
select is((select declared_at from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  (select declared_at from maree_payment_declaration_snapshot),
  'correcting payment evidence preserves the original declaration timestamp');

set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000051';
select throws_ok(
  $$select public.verify_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051')$$,
  'P0001','Admin access required',
  'a restaurant cannot verify its own payment declaration'
);
reset role;

set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000053';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000053","role":"authenticated","aal":"aal2"}';
select lives_ok(
  $$select public.verify_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051')$$,
  'Marée admin can verify the declared payment'
);
reset role;
select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  'paid','admin verification is the only step that marks the commission invoice paid');
select is((select verified_by from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000051'),
  '00000000-0000-4000-8000-000000000053'::uuid,'admin identity is recorded as verifier');
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000051';
select throws_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000051','revolut','TOO-LATE')$$,
  'P0001','Open commission invoice not found',
  'restaurant cannot change payment evidence after an admin has verified the invoice'
);
reset role;

set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000053';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000053","role":"authenticated","aal":"aal2"}';
select throws_ok(
  $$select public.verify_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000052')$$,
  'P0001','Payment method and reference are required before verification',
  'AAL2 admin cannot verify a legacy declaration missing its payment method'
);
select throws_ok(
  $$select public.verify_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000053')$$,
  'P0001','Payment method and reference are required before verification',
  'AAL2 admin cannot verify a legacy declaration missing its payment reference'
);
reset role;
select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000052'),
  'declared_paid','rejected verification leaves a declaration missing method unchanged');
select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000053'),
  'declared_paid','rejected verification leaves a declaration missing reference unchanged');

set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000052';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000052","role":"authenticated"}';
select lives_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000052','revolut','LEGACY-CORRECTED-052')$$,
  'restaurant owner can correct a legacy declaration missing its payment method'
);
reset role;
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000054';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000054","role":"authenticated"}';
select lives_ok(
  $$select public.declare_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000053','bank_transfer','LEGACY-CORRECTED-053')$$,
  'restaurant owner can correct a legacy declaration missing its payment reference'
);
reset role;

set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000053';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000053","role":"authenticated","aal":"aal2"}';
select lives_ok(
  $$select public.verify_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000052')$$,
  'AAL2 admin can verify a legacy declaration after evidence correction'
);
select lives_ok(
  $$select public.verify_maree_commission_invoice_paid('40000000-0000-4000-8000-000000000053')$$,
  'AAL2 admin can verify a second legacy declaration after evidence correction'
);
reset role;
select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000052'),
  'paid','corrected method allows final invoice verification');
select is((select status from public.maree_monthly_commission_invoices
  where id='40000000-0000-4000-8000-000000000053'),
  'paid','corrected reference allows final invoice verification');

select * from finish();
rollback;
