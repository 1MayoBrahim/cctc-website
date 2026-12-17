create trigger intake_status_changed after update of status on public.service_intakes
 for each row when (old.status is distinct from new.status)
 execute function public.log_review_status();
