-- Match simplePageBlocks exactly. Reconstructing the expected JSON also rejects
-- extra keys and additional blocks without assuming that legacy JSON is an array.
create function public.is_single_prose(content jsonb)
returns boolean language sql immutable strict set search_path = '' as $$
  select coalesce(
    jsonb_typeof(content #> '{0,text}') = 'string'
    and content = jsonb_build_array(jsonb_build_object('type','prose','text',content #> '{0,text}')),
    false
  );
$$;
revoke all on function public.is_single_prose(jsonb) from public,anon;
grant execute on function public.is_single_prose(jsonb) to authenticated;

-- Existing permissive staff policy still controls who may edit. Check both
-- versions to prevent replacing an advanced page with a simple one or vice versa.
create policy "pages restrict advanced creation" on public.pages
  as restrictive for insert to authenticated
  with check (public.is_admin(auth.uid()) or public.is_single_prose(blocks));
create policy "pages restrict advanced edits" on public.pages
  as restrictive for update to authenticated
  using (public.is_admin(auth.uid()) or public.is_single_prose(blocks))
  with check (public.is_admin(auth.uid()) or public.is_single_prose(blocks));
