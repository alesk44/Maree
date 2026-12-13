begin;

create extension if not exists pgtap with schema extensions;
select plan(70);

insert into auth.users (id,email) values
  ('00000000-0000-4000-8000-000000000091','aal2-admin@test.local'),
  ('00000000-0000-4000-8000-000000000092','legacy-role-admin@test.local'),
  ('00000000-0000-4000-8000-000000000093','aal2-fisher-owner@test.local'),
  ('00000000-0000-4000-8000-000000000094','aal2-review-subject@test.local'),
  ('00000000-0000-4000-8000-000000000095','aal2-restaurant@test.local'),
  ('780bc2e2-b40f-45f9-87b1-4ccec3391454','legacy-bootstrap-admin@test.local'),
  ('00000000-0000-4000-8000-000000000096','mareejersey@gmail.com')
on conflict (id) do nothing;

-- Preserve the existing grant until the exact owner Gmail identity is confirmed.
insert into private.admin_users(user_id)
values ('780bc2e2-b40f-45f9-87b1-4ccec3391454')
on conflict (user_id) do nothing;
insert into private.admin_users(user_id)
values ('00000000-0000-4000-8000-000000000091')
on conflict (user_id) do nothing;
select is((select count(*) from private.admin_users
  where user_id='780bc2e2-b40f-45f9-87b1-4ccec3391454'::uuid),
  1::bigint,'legacy admin grant remains while owner Gmail is unconfirmed');
select is((select count(*) from private.admin_users
  where user_id='00000000-0000-4000-8000-000000000096'::uuid),
  0::bigint,'unconfirmed owner Gmail signup receives no admin grant');
set local role authenticated;
set local "request.jwt.claim.sub"='780bc2e2-b40f-45f9-87b1-4ccec3391454';
set local "request.jwt.claims"='{"sub":"780bc2e2-b40f-45f9-87b1-4ccec3391454","role":"authenticated","aal":"aal1"}';
select ok(not private.is_current_user_admin(),
  'preserved legacy grant still requires AAL2 and cannot authorize an AAL1 session');
reset role;
update auth.users
set email_confirmed_at=now()
where id='00000000-0000-4000-8000-000000000096'::uuid;
select is((select count(*) from private.admin_users
  where user_id='00000000-0000-4000-8000-000000000096'::uuid),
  1::bigint,'confirmed owner Gmail signup receives its admin grant');
select is((select count(*) from private.admin_users
  where user_id='780bc2e2-b40f-45f9-87b1-4ccec3391454'::uuid),
  0::bigint,'legacy admin grant is revoked only after confirmed owner bootstrap');
select is((select count(*) from private.admin_users
  where user_id='00000000-0000-4000-8000-000000000091'::uuid),
  1::bigint,'bootstrap revocation leaves unrelated explicit admins intact');

update public.profiles set role='restaurant'
where id in ('00000000-0000-4000-8000-000000000091','00000000-0000-4000-8000-000000000095');
update public.profiles set role='admin'
where id='00000000-0000-4000-8000-000000000092';
update public.profiles set role='fisher'
where id='00000000-0000-4000-8000-000000000093';

insert into public.catches
  (id,fisher_id,species,zone,caught_at,landed_at,quantity_kg,remaining_kg,
   price_per_kg,method,storage_instructions,status)
values
  ('10000000-0000-4000-8000-000000000091',
   '00000000-0000-4000-8000-000000000093','Pollock','North coast',
   now()-interval '2 hours',now()-interval '1 hour',1,1,8.50,'Line caught',
   'Keep chilled at 0–4°C','available');

insert into public.orders
  (id,catch_id,restaurant_id,quantity_kg,requested_slot,fulfilment,status,
   fisher_id_snapshot,delivered_at)
values
  ('20000000-0000-4000-8000-000000000091',
   '10000000-0000-4000-8000-000000000091',
   '00000000-0000-4000-8000-000000000095',0.5,now()+interval '1 day',
   'collection','delivered','00000000-0000-4000-8000-000000000093',now()-interval '1 hour');

insert into storage.objects(bucket_id,name,metadata)
values (
  'fisher-compliance',
  '00000000-0000-4000-8000-000000000093/aal2-contract-object.pdf',
  '{"mimetype":"application/pdf","size":128}'::jsonb
);

insert into public.notifications
  (user_id,event_type,title,body,href,metadata,dedupe_key)
values
  ('00000000-0000-4000-8000-000000000091','verification_request_received',
   'Contract fixture','A request awaits review.','/admin',
   '{"request_id":"30000000-0000-4000-8000-000000000091"}'::jsonb,'aal2-contract-admin-verification'),
  ('00000000-0000-4000-8000-000000000091','maree_invoice_payment_declared',
   'Contract fixture','A payment is awaiting review.','/admin',
   '{"payment_reference":"PRIVATE-ADMIN-REFERENCE"}'::jsonb,'aal2-contract-admin-payment'),
  ('00000000-0000-4000-8000-000000000092','maree_invoice_payment_evidence_updated',
   'Contract fixture','Payment evidence changed.','/admin',
   '{"payment_reference":"LEGACY-ROLE-REFERENCE"}'::jsonb,'aal2-contract-legacy-payment');

insert into public.verification_requests
  (id,user_id,requested_role,business_name,contact_name,phone,evidence_note,status)
values
  ('30000000-0000-4000-8000-000000000091',
   '00000000-0000-4000-8000-000000000094','fisher',
   'AAL2 Fisher Ltd','Test Contact','+441534000091',
   'Isolated contract fixture for administrator AAL2 authorization.','pending'),
  ('30000000-0000-4000-8000-000000000092',
   '00000000-0000-4000-8000-000000000094','fisher',
   'Email Token Fisher Ltd','Test Contact','+441534000092',
   'Separate pending fixture for the administrator email token workflow.','pending');

insert into public.verification_documents
  (id,request_id,user_id,document_type,file_path,original_filename,mime_type,size_bytes)
values
  ('40000000-0000-4000-8000-000000000091',
   '30000000-0000-4000-8000-000000000091',
   '00000000-0000-4000-8000-000000000094',
   'other','00000000-0000-4000-8000-000000000094/aal2-test.pdf',
   'aal2-test.pdf','application/pdf',100);

insert into private.verification_email_action_tokens
  (id,request_id,action,token_hash,expires_at)
values
  ('50000000-0000-4000-8000-000000000091',
   '30000000-0000-4000-8000-000000000092','approved',repeat('b',64),now()+interval '1 day'),
  ('50000000-0000-4000-8000-000000000092',
   '30000000-0000-4000-8000-000000000092','approved',repeat('c',64),now()-interval '1 second');

insert into public.fisher_monthly_invoices
  (id,restaurant_id,fisher_id,period_start,period_end,due_date,subtotal)
values
  ('60000000-0000-4000-8000-000000000091',
   '00000000-0000-4000-8000-000000000095','00000000-0000-4000-8000-000000000093',
   '2026-10-01','2026-10-31','2026-11-07',250.00),
  ('60000000-0000-4000-8000-000000000092',
   '00000000-0000-4000-8000-000000000095','00000000-0000-4000-8000-000000000093',
   '2026-11-01','2026-11-30','2026-12-07',300.00);

insert into public.maree_monthly_commission_invoices
  (id,restaurant_id,period_start,period_end,due_date,commission_total,delivery_total,
   status,declared_at,declared_by,payment_method,payment_reference)
values
  ('70000000-0000-4000-8000-000000000091',
   '00000000-0000-4000-8000-000000000095',
   '2026-11-01','2026-11-30','2026-12-07',6.50,20.00,
   'declared_paid',now(),'00000000-0000-4000-8000-000000000095',
   'bank_transfer','AAL2-ADMIN-CONTRACT');

select ok((select prosecdef and proconfig @> array['search_path=""']
  from pg_proc where oid='private.is_current_user_admin()'::regprocedure),
  'private admin authorizer is SECURITY DEFINER with an empty search_path');
select ok(has_function_privilege('authenticated','private.is_current_user_admin()','EXECUTE')
  and not has_function_privilege('anon','private.is_current_user_admin()','EXECUTE'),
  'private admin authorizer is callable only by authenticated client role');
select ok(has_function_privilege('authenticated','public.review_verification_request_by_email_token(text,text)','EXECUTE')
  and not has_function_privilege('anon','public.review_verification_request_by_email_token(text,text)','EXECUTE')
  and not has_function_privilege('service_role','public.review_verification_request_by_email_token(text,text)','EXECUTE'),
  'email decision RPC is granted only to authenticated callers');
select ok((select pg_get_functiondef('public.mark_order_paid(uuid,text,text)'::regprocedure)
    like '%private.is_current_user_admin()%')
  and (select pg_get_functiondef('public.mark_fisher_invoice_paid(uuid,text,text)'::regprocedure)
    like '%private.is_current_user_admin()%')
  and (select pg_get_functiondef('public.update_maree_commercial_settings(numeric,numeric,text)'::regprocedure)
    like '%private.is_current_user_admin()%')
  and (select pg_get_functiondef('public.update_maree_commercial_settings(numeric,numeric,text,numeric)'::regprocedure)
    like '%private.is_current_user_admin()%'),
  'payment admin branches and both settings overloads use the AAL2 authorizer');

-- A registered admin with only AAL1 must not obtain administrative visibility
-- or mutate reviewer, billing, payment, or one-time email decision state.
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000091';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000091","role":"authenticated","aal":"aal1"}';
select ok(not private.is_current_user_admin(), 'allowlisted AAL1 session is not an authorized admin');
select ok(public.is_current_user_admin(), 'identity-only public predicate remains suitable for admin UI routing');
select is((select count(*) from public.verification_requests),0::bigint,'AAL1 admin cannot read broad verification requests');
select is((select count(*) from public.verification_documents),0::bigint,'AAL1 admin cannot read verification documents');
select is((select count(*) from public.notifications
  where event_type='maree_invoice_payment_declared'),0::bigint,
  'AAL1 admin cannot read payment evidence from admin notifications');
select is((select count(*) from public.notifications
  where event_type='verification_request_received'),0::bigint,
  'AAL1 admin cannot read verification details from admin notifications');
select is((select count(*) from public.orders
  where id='20000000-0000-4000-8000-000000000091'),0::bigint,
  'AAL1 admin cannot read unrelated orders through RLS');
select is((select count(id) from public.profiles
  where id='00000000-0000-4000-8000-000000000095'),0::bigint,
  'AAL1 admin cannot read an unrelated restaurant profile through RLS');
select is((select count(*) from storage.objects
  where bucket_id='fisher-compliance'
    and name='00000000-0000-4000-8000-000000000093/aal2-contract-object.pdf'),0::bigint,
  'AAL1 admin cannot read another user’s compliance object through Storage RLS');
select lives_ok(
  $$update public.notifications set read_at=now() where event_type='maree_invoice_payment_declared'$$,
  'AAL1 admin update statement is filtered by notification RLS'
);
select lives_ok(
  $$update public.verification_requests set reviewer_note='AAL1 write must be denied' where id='30000000-0000-4000-8000-000000000091'$$,
  'AAL1 admin update statement is filtered by verification request RLS'
);
select lives_ok(
  $$update public.verification_documents set review_status='approved' where id='40000000-0000-4000-8000-000000000091'$$,
  'AAL1 admin update statement is filtered by verification document RLS'
);
select is((select count(*) from public.fisher_monthly_invoices),0::bigint,'AAL1 admin cannot read fisher statements');
select is((select count(*) from public.maree_monthly_commission_invoices),0::bigint,'AAL1 admin cannot read Marée statements');
select throws_ok(
  $$select public.review_verification_request('30000000-0000-4000-8000-000000000091','approved',null)$$,
  'P0001','Admin access required','AAL1 admin cannot review a verification request'
);
select throws_ok(
  $$select public.verify_maree_commission_invoice_paid('70000000-0000-4000-8000-000000000091')$$,
  'P0001','Admin access required','AAL1 admin cannot verify a Marée statement'
);
select throws_ok(
  $$select public.update_maree_commercial_settings(6.5,20,'buyer')$$,
  'P0001','Admin access required','AAL1 admin cannot call the three-argument settings overload'
);
select throws_ok(
  $$select public.update_maree_commercial_settings(6.5,20,'buyer',19.99)$$,
  'P0001','Admin access required','AAL1 admin cannot call the four-argument settings overload'
);
select throws_ok(
  $$select public.mark_order_paid('20000000-0000-4000-8000-000000000091','bank_transfer','AAL1-ADMIN')$$,
  'P0001','Only the owning fisher or an admin can confirm this payment',
  'AAL1 admin cannot settle an unrelated fisher order'
);
select throws_ok(
  $$select public.mark_fisher_invoice_paid('60000000-0000-4000-8000-000000000092','bank_transfer','AAL2-ADMIN')$$,
  'P0001','Only the invoice fisher or an admin can confirm payment',
  'AAL1 admin cannot use the non-owner fisher invoice branch'
);
select throws_ok(
  $$select public.review_verification_request_by_email_token(repeat('b',64),'approved')$$,
  'P0001','Admin access required','AAL1 admin cannot decide a verification request by email token'
);
reset role;
select ok((select read_at is null from public.notifications where dedupe_key='aal2-contract-admin-payment'),
  'AAL1 admin update leaves payment notification unread');
select is((select status::text from public.verification_requests
  where id='30000000-0000-4000-8000-000000000091'),
  'pending'::text,'AAL1 admin update leaves the verification request pending');
select is((select review_status from public.verification_documents
  where id='40000000-0000-4000-8000-000000000091'),
  'pending'::text,'AAL1 admin update leaves the document review pending');
select ok((select consumed_at is null from private.verification_email_action_tokens
  where token_hash=repeat('b',64)),'AAL1 denial leaves the one-time email token unconsumed');

-- A historical profile role alone is not an administrator grant, even at AAL2.
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000092';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000092","role":"authenticated","aal":"aal2"}';
select ok(not private.is_current_user_admin(),'legacy profile.role=admin without allowlist is denied');
select is((select count(*) from public.verification_requests),0::bigint,'legacy role alone cannot read verification requests');
select is((select count(*) from public.verification_documents),0::bigint,'legacy role alone cannot read verification documents');
select is((select count(*) from public.orders
  where id='20000000-0000-4000-8000-000000000091'),0::bigint,
  'legacy role alone cannot read unrelated orders through RLS');
select is((select count(id) from public.profiles
  where id='00000000-0000-4000-8000-000000000095'),0::bigint,
  'legacy role alone cannot read an unrelated restaurant profile through RLS');
select is((select count(*) from storage.objects
  where bucket_id='fisher-compliance'
    and name='00000000-0000-4000-8000-000000000093/aal2-contract-object.pdf'),0::bigint,
  'legacy role alone cannot read another user’s compliance object through Storage RLS');
select is((select count(*) from public.notifications
  where event_type='maree_invoice_payment_evidence_updated'),0::bigint,
  'legacy role alone cannot read admin payment notifications');
select throws_ok(
  $$select public.review_verification_request('30000000-0000-4000-8000-000000000091','approved',null)$$,
  'P0001','Admin access required','legacy role alone cannot review a verification request'
);
select throws_ok(
  $$select public.mark_order_paid('20000000-0000-4000-8000-000000000091','bank_transfer','LEGACY-ADMIN')$$,
  'P0001','Only the owning fisher or an admin can confirm this payment',
  'legacy role alone cannot settle a fisher order'
);
reset role;

-- The allowlisted user succeeds only after the signed session carries AAL2.
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000091';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000091","role":"authenticated","aal":"aal2"}';
select ok(private.is_current_user_admin(),'allowlisted AAL2 session is authorized');
select is((select count(*) from public.verification_requests),2::bigint,'AAL2 admin can read broad verification requests');
select is((select count(*) from public.verification_documents),1::bigint,'AAL2 admin can read verification documents');
select is((select count(*) from public.orders
  where id='20000000-0000-4000-8000-000000000091'),1::bigint,
  'AAL2 admin can read unrelated orders through RLS');
select is((select count(id) from public.profiles
  where id='00000000-0000-4000-8000-000000000095'),1::bigint,
  'AAL2 admin can read an unrelated restaurant profile through RLS');
select is((select count(*) from storage.objects
  where bucket_id='fisher-compliance'
    and name='00000000-0000-4000-8000-000000000093/aal2-contract-object.pdf'),1::bigint,
  'AAL2 admin can read another user’s compliance object through Storage RLS');
select is((select count(*) from public.notifications
  where event_type='maree_invoice_payment_declared'),1::bigint,
  'AAL2 admin can read its payment evidence notification');
select is((select count(*) from public.notifications
  where dedupe_key='aal2-contract-admin-verification'),1::bigint,
  'AAL2 admin can read its verification request notification');
select lives_ok(
  $$update public.verification_documents set review_status='approved',reviewer_note='Reviewed at AAL2' where id='40000000-0000-4000-8000-000000000091'$$,
  'AAL2 admin can update a document review through RLS'
);
select is((select count(*) from public.fisher_monthly_invoices),2::bigint,'AAL2 admin can read fisher statements');
select is((select count(*) from public.maree_monthly_commission_invoices),1::bigint,'AAL2 admin can read Marée statements');
select lives_ok(
  $$select public.update_maree_commercial_settings(7,18,'fisher')$$,
  'AAL2 admin can use the three-argument settings overload'
);
select lives_ok(
  $$select public.update_maree_commercial_settings(7.5,17,'buyer',24.99)$$,
  'AAL2 admin can use the four-argument settings overload'
);
select lives_ok(
  $$select public.verify_maree_commission_invoice_paid('70000000-0000-4000-8000-000000000091')$$,
  'AAL2 admin can verify a declared Marée statement'
);
select lives_ok(
  $$select public.review_verification_request('30000000-0000-4000-8000-000000000091','approved','AAL2 approved')$$,
  'AAL2 admin can review a pending verification request'
);
select lives_ok(
  $$select public.mark_fisher_invoice_paid('60000000-0000-4000-8000-000000000092','bank_transfer','AAL2-ADMIN')$$,
  'AAL2 admin can use the non-owner fisher invoice branch'
);
select lives_ok(
  $$select public.mark_order_paid('20000000-0000-4000-8000-000000000091','bank_transfer','AAL2-ADMIN')$$,
  'AAL2 admin can settle an unrelated fisher order'
);
select throws_ok(
  $$select public.review_verification_request_by_email_token(repeat('b',64),'rejected')$$,
  'P0001','Action does not match this confirmation link',
  'AAL2 email decision still validates the action bound to the token'
);
select lives_ok(
  $$select public.review_verification_request_by_email_token(repeat('b',64),'approved')$$,
  'AAL2 admin can consume a valid matching email decision token'
);
reset role;
select is((select review_status from public.verification_documents
  where id='40000000-0000-4000-8000-000000000091'),
  'approved'::text,'AAL2 document review update is persisted');

select ok((select consumed_at is not null from private.verification_email_action_tokens
  where token_hash=repeat('b',64)),'matching email decision consumes the token exactly once');
select is((select status::text from public.verification_requests
  where id='30000000-0000-4000-8000-000000000092'),
  'approved'::text,'email token approves its separate pending request');
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000091';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000091","role":"authenticated","aal":"aal2"}';
select throws_ok(
  $$select public.review_verification_request_by_email_token(repeat('b',64),'approved')$$,
  'P0001','This approval link is invalid, expired, or already used',
  'a consumed email decision token cannot be used a second time'
);
select throws_ok(
  $$select public.review_verification_request_by_email_token(repeat('c',64),'approved')$$,
  'P0001','This approval link is invalid, expired, or already used',
  'AAL2 email decision rejects expired tokens'
);
reset role;

-- The owner fisher path remains valid at AAL1; only its non-owner admin branch
-- above depends on AAL2.
set local role authenticated;
set local "request.jwt.claim.sub"='00000000-0000-4000-8000-000000000093';
set local "request.jwt.claims"='{"sub":"00000000-0000-4000-8000-000000000093","role":"authenticated","aal":"aal1"}';
select lives_ok(
  $$select public.mark_fisher_invoice_paid('60000000-0000-4000-8000-000000000091','bank_transfer','FISHER-OWNER')$$,
  'invoice-owning fisher can still confirm payment at AAL1'
);
reset role;
select is((select status from public.fisher_monthly_invoices
  where id='60000000-0000-4000-8000-000000000091'),
  'paid','owner fisher AAL1 payment flow remains intact');

select * from finish();
rollback;
