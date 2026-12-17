-- Staff retain preview access through the existing staff policies.
alter policy "posts public read" on public.posts
  using (status = 'published' and published_at <= now());
alter policy "events public read" on public.events
  using (status = 'published' and published_at <= now());
