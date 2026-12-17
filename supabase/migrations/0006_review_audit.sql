-- Only status changes are logged. No contact content or applicant details.
create function public.log_review_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log(actor_id, action, entity_type, entity_id, diff)
  values (auth.uid(), 'status_change', tg_table_name, new.id,
    jsonb_build_object('before', old.status, 'after', new.status));
  return new;
end $$;
revoke all on function public.log_review_status() from public, anon, authenticated;
create trigger member_status_changed after update of status on public.members
  for each row when (old.status is distinct from new.status) execute function public.log_review_status();
create trigger volunteer_status_changed after update of status on public.volunteers
  for each row when (old.status is distinct from new.status) execute function public.log_review_status();
create trigger contact_status_changed after update of status on public.contact_requests
  for each row when (old.status is distinct from new.status) execute function public.log_review_status();

-- Preserve a previously recorded background check when no date is supplied.
create or replace function public.review_volunteer(application_id uuid, decision text, checked_at timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff(auth.uid()) then raise insufficient_privilege; end if;
  if decision is null or decision not in ('approved', 'rejected') then
    raise invalid_parameter_value;
  end if;
  update public.volunteers
    set status = decision, background_check_at = coalesce(checked_at, background_check_at)
    where id = application_id and profile_id <> auth.uid() and status = 'pending';
  if not found then raise no_data_found; end if;
end $$;
