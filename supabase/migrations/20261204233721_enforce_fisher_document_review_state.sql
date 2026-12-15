-- Applicants may attach evidence, but only admins may set review decisions.
revoke insert on table public.verification_documents from authenticated;
grant insert (
  request_id,
  user_id,
  document_type,
  file_path,
  original_filename,
  mime_type,
  size_bytes,
  expires_at
) on table public.verification_documents to authenticated;

drop policy if exists "Owners can attach documents to own requests"
  on public.verification_documents;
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
