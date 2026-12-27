-- Classmates (800 a month) get the same 12, 15 and 18 percent off the 3, 6 and 12 month plans as everyone else.
create or replace function public._plan_naira(p text, p_class boolean) returns integer
language sql immutable as $function$
  select case when p_class then case p when 'bronze' then 800 when 'silver' then 2112 when 'gold' then 4080 when 'diamond' then 7872 end
              else case p when 'bronze' then 1600 when 'silver' then 4224 when 'gold' then 8160 when 'diamond' then 15744 end end $function$;
