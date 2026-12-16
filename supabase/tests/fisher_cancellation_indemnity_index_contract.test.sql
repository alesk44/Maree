begin;

create extension if not exists pgtap with schema extensions;
select plan(2);

select ok(exists (
  select 1
  from pg_catalog.pg_index idx
  join pg_catalog.pg_class tbl on tbl.oid = idx.indrelid
  join pg_catalog.pg_namespace ns on ns.oid = tbl.relnamespace
  join pg_catalog.pg_class index_rel on index_rel.oid = idx.indexrelid
  join pg_catalog.pg_am am on am.oid = index_rel.relam
  where idx.indexrelid = to_regclass('public.fisher_cancellation_indemnities_fisher_id_idx')
    and ns.nspname = 'public'
    and tbl.relname = 'fisher_cancellation_indemnities'
    and am.amname = 'btree'
    and idx.indisvalid
    and idx.indisready
    and not idx.indisunique
    and idx.indnkeyatts = 1
    and idx.indpred is null
    and pg_catalog.pg_get_indexdef(idx.indexrelid, 1, true) = 'fisher_id'
), 'fisher cancellation indemnity fisher_id foreign key has a valid B-tree index');

select ok(exists (
  select 1
  from pg_catalog.pg_index idx
  join pg_catalog.pg_class tbl on tbl.oid = idx.indrelid
  join pg_catalog.pg_namespace ns on ns.oid = tbl.relnamespace
  join pg_catalog.pg_class index_rel on index_rel.oid = idx.indexrelid
  join pg_catalog.pg_am am on am.oid = index_rel.relam
  where idx.indexrelid = to_regclass('public.fisher_cancellation_indemnities_paid_by_idx')
    and ns.nspname = 'public'
    and tbl.relname = 'fisher_cancellation_indemnities'
    and am.amname = 'btree'
    and idx.indisvalid
    and idx.indisready
    and not idx.indisunique
    and idx.indnkeyatts = 1
    and idx.indpred is null
    and pg_catalog.pg_get_indexdef(idx.indexrelid, 1, true) = 'paid_by'
), 'fisher cancellation indemnity paid_by foreign key has a valid B-tree index');

select * from finish();
rollback;
