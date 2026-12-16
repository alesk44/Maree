begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

select is((select confdeltype::text from pg_constraint where conrelid='public.catch_traceability_codes'::regclass and conname='catch_traceability_codes_catch_id_fkey' and contype='f' and convalidated), 'r', 'catch_traceability_codes_catch_id_fkey preserves traceability on deletion');
select is((select confdeltype::text from pg_constraint where conrelid='public.catch_traceability_codes'::regclass and conname='catch_traceability_codes_scanned_by_fkey' and contype='f' and convalidated), 'r', 'catch_traceability_codes_scanned_by_fkey preserves traceability on deletion');
select is((select confdeltype::text from pg_constraint where conrelid='public.catch_traceability_events'::regclass and conname='catch_traceability_events_catch_id_fkey' and contype='f' and convalidated), 'r', 'catch_traceability_events_catch_id_fkey preserves traceability on deletion');
select is((select confdeltype::text from pg_constraint where conrelid='public.catch_traceability_events'::regclass and conname='catch_traceability_events_order_id_fkey' and contype='f' and convalidated), 'r', 'catch_traceability_events_order_id_fkey preserves traceability on deletion');
select is((select confdeltype::text from pg_constraint where conrelid='public.catch_traceability_events'::regclass and conname='catch_traceability_events_actor_id_fkey' and contype='f' and convalidated), 'r', 'catch_traceability_events_actor_id_fkey preserves traceability on deletion');
select ok(exists(select 1 from pg_constraint where conrelid='public.catch_traceability_codes'::regclass and conname='catch_traceability_codes_source_url_check' and contype='c' and convalidated), 'HTTPS source check has the canonical name');
select is((select regexp_replace(lower(pg_get_constraintdef(oid)), '[[:space:]]|[()]|::text', '', 'g') from pg_constraint where conrelid='public.catch_traceability_codes'::regclass and conname='catch_traceability_codes_source_url_check' and contype='c' and convalidated), $expected$checksource_urlisnullorsource_url~*'^https://[^[:space:]]+
select is((select count(*)::int from pg_constraint where conrelid in ('public.catch_traceability_codes'::regclass,'public.catch_traceability_events'::regclass) and contype='f' and convalidated),6,'All traceability foreign keys are validated');

select * from finish();
rollback;
$expected$, 'HTTPS source check preserves the canonical validation expression');
select is((select count(*)::int from pg_constraint where conrelid in ('public.catch_traceability_codes'::regclass,'public.catch_traceability_events'::regclass) and contype='f' and convalidated),6,'All traceability foreign keys are validated');

select * from finish();
rollback;
