-- 'other' mezclaba las monetarias con bienes sin categoría: pasa a ser solo la de las monetarias.
alter type public.donation_category rename value 'other' to 'money';

alter table public.donations alter column category drop default;

alter table public.donations
  add constraint donations_money_category check ((category = 'money') = (amount is not null));
