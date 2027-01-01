-- January 2027 only: everyone pays the class rate (every plan and discount). Ends by itself on 1 February, Lagos time.
create or replace function public._class_rate(p_user uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select now() < timestamptz '2027-02-01 00:00+01'
    or exists (select 1 from auth.users u join class_rate_emails c on public._email_key(c.email) = public._email_key(u.email) where u.id = p_user)
$$;
