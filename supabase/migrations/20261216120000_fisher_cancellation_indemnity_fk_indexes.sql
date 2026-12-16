-- Add B-tree coverage for both foreign keys on cancellation indemnities.
-- The parties index starts with restaurant_id, so it cannot serve fisher_id-only
-- lookups; paid_by also needs its own index for efficient FK checks on auth.users.
create index if not exists fisher_cancellation_indemnities_fisher_id_idx
  on public.fisher_cancellation_indemnities using btree (fisher_id);

create index if not exists fisher_cancellation_indemnities_paid_by_idx
  on public.fisher_cancellation_indemnities using btree (paid_by);
