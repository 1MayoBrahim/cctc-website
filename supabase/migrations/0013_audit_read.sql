-- Keep the original admin policy. Never expose diff payloads through Data API clients.
revoke all on public.audit_log from public, anon, authenticated;
revoke select (diff) on public.audit_log from public, anon, authenticated;
grant select (id, at, actor_id, action, entity_type, entity_id)
  on public.audit_log to authenticated;
alter policy "audit admin read" on public.audit_log to authenticated
  using (public.is_admin(auth.uid()));
