-- Align hosted traceability foreign keys with the repository's restrictive
-- deletion rules. Existing rows are preserved and each replacement is validated.
set local lock_timeout = '5s';

do $migration$
declare
  spec record;
  existing record;
  local_att smallint;
  target_att smallint;
  target_rel regclass;
begin
  for spec in select * from (values
    ('catch_traceability_codes','catch_traceability_codes_catch_id_fkey','catch_id','public','catches','id'),
    ('catch_traceability_codes','catch_traceability_codes_scanned_by_fkey','scanned_by','auth','users','id'),
    ('catch_traceability_events','catch_traceability_events_catch_id_fkey','catch_id','public','catches','id'),
    ('catch_traceability_events','catch_traceability_events_order_id_fkey','order_id','public','orders','id'),
    ('catch_traceability_events','catch_traceability_events_actor_id_fkey','actor_id','auth','users','id')
  ) as s(table_name, constraint_name, column_name, target_schema, target_table, target_column)
  loop
    target_rel := to_regclass(format('%I.%I', spec.target_schema, spec.target_table));
    select a.attnum into local_att from pg_attribute a
      where a.attrelid=to_regclass(format('public.%I', spec.table_name))
        and a.attname=spec.column_name and not a.attisdropped;
    select a.attnum into target_att from pg_attribute a
      where a.attrelid=target_rel and a.attname=spec.target_column and not a.attisdropped;
    select k.confrelid,k.conkey,k.confkey,k.confdeltype,k.confupdtype,k.confmatchtype,k.condeferrable,k.convalidated
      into existing from pg_constraint k
      where k.conrelid=to_regclass(format('public.%I', spec.table_name))
        and k.conname=spec.constraint_name and k.contype='f';
    if not found or local_att is null or target_att is null
       or existing.confrelid is distinct from target_rel
       or existing.conkey is distinct from array[local_att]::smallint[]
       or existing.confkey is distinct from array[target_att]::smallint[]
       or existing.confupdtype <> 'a' or existing.confmatchtype <> 's' or existing.condeferrable then
      raise exception 'Unexpected traceability foreign key: %', spec.constraint_name;
    end if;
    if existing.confdeltype <> 'r' then
      execute format('alter table public.%I drop constraint %I', spec.table_name, spec.constraint_name);
      execute format('alter table public.%I add constraint %I foreign key (%I) references %I.%I(%I) on delete restrict not valid',
        spec.table_name,spec.constraint_name,spec.column_name,spec.target_schema,spec.target_table,spec.target_column);
      execute format('alter table public.%I validate constraint %I', spec.table_name, spec.constraint_name);
    elsif not existing.convalidated then
      execute format('alter table public.%I validate constraint %I', spec.table_name, spec.constraint_name);
    end if;
  end loop;

  -- The hosted project used a different name for the same HTTPS check.
  -- Compare its normalized expression before changing the constraint name.
  if exists (select 1 from pg_constraint where conrelid='public.catch_traceability_codes'::regclass
      and conname='catch_traceability_codes_https_only' and contype='c') then
    if not exists (select 1 from pg_constraint where conrelid='public.catch_traceability_codes'::regclass
        and conname='catch_traceability_codes_https_only' and contype='c' and convalidated
        and regexp_replace(lower(pg_get_constraintdef(oid)), '[[:space:]]|[()]|::text', '', 'g')
            = $expected$checksource_urlisnullorsource_url~*'^https://[^[:space:]]+$'$expected$) then
      raise exception 'Unexpected HTTPS source constraint definition';
    end if;
    if exists (select 1 from pg_constraint where conrelid='public.catch_traceability_codes'::regclass
        and conname='catch_traceability_codes_source_url_check') then
      raise exception 'Both hosted and canonical HTTPS source constraint names exist';
    end if;
    alter table public.catch_traceability_codes rename constraint catch_traceability_codes_https_only
      to catch_traceability_codes_source_url_check;
  elsif not exists (select 1 from pg_constraint where conrelid='public.catch_traceability_codes'::regclass
      and conname='catch_traceability_codes_source_url_check' and contype='c' and convalidated
      and regexp_replace(lower(pg_get_constraintdef(oid)), '[[:space:]]|[()]|::text', '', 'g')
          = $expected$checksource_urlisnullorsource_url~*'^https://[^[:space:]]+$'$expected$) then
    raise exception 'Canonical HTTPS source constraint is missing or has an unexpected definition';
  end if;
end;
$migration$;
