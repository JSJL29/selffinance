-- Historique : un virement vers un compte de placement (cash du PEA…) est un apport, pas une plus-value.
-- Montant « investi » photographié chaque soir = titres au PRU + liquidités − gains déjà encaissés en liquidités
-- (plus-values de ventes, dividendes nets, retenues). Un achat ne change rien, une vente garde son gain.

-- Gains encaissés en liquidités sur le compte, en EUR (au taux du jour de l'opération).
create function public.cash_gains_eur(p_account uuid) returns numeric
language sql stable set search_path = '' as $$
  select coalesce(round(sum(case o.kind
           when 'sell' then coalesce(o.realized, 0)
           when 'dividend' then o.amount - o.tax_withheld
           when 'withholding' then o.amount
           else 0 end / o.fx_per_eur), 2), 0)
  from public.operations o where o.account_id = p_account
$$;
revoke execute on function public.cash_gains_eur(uuid) from public, anon;

create or replace function public.take_wealth_snapshot(p_date date default (now() at time zone 'Europe/Paris')::date)
returns integer language plpgsql set search_path = '' as $$
declare n integer; m integer;
begin
  delete from public.wealth_snapshots where date = p_date;
  insert into public.wealth_snapshots (date, bank_uid, value_eur)
  select p_date, a.uid, a.balance_eur from public.account_view a;
  get diagnostics n = row_count;
  insert into public.wealth_snapshots (date, manual_id, value_eur, invested_eur, missing)
  select p_date, a.id, a.value_eur,
         case when a.kind = 'investment' then a.invested_eur + a.cash_eur - public.cash_gains_eur(a.id) end,
         a.missing_prices
  from public.manual_account_view a;
  get diagnostics m = row_count;
  return n + m;
end $$;
revoke execute on function public.take_wealth_snapshot(date) from public, anon, authenticated;
grant execute on function public.take_wealth_snapshot(date) to service_role;

-- Rattrapage des photos déjà prises (sinon le changement de définition ferait un faux apport aujourd'hui).
-- shortcut: le cash passé est inconnu ; on prend le cash actuel moins les virements arrivés après la photo
-- (reconnus par leur libellé interne = nom du compte). Exact pour les virements, approché pour le reste.
update public.wealth_snapshots s
set invested_eur = s.invested_eur + a.cash_eur - public.cash_gains_eur(a.id) + coalesce((
      -- virements arrivés après la photo : débits côté banque, donc négatifs
      select sum(round(t.amount / fx.per_eur, 2))
      from public.transactions t
      join public.fx_rates fx on fx.currency = t.currency
      where a.sync_source is null and t.internal_label = a.name
        and t.booking_date > greatest(s.date, a.transfers_from)
    ), 0)
from public.manual_account_view a
where a.id = s.manual_id and a.kind = 'investment' and s.invested_eur is not null and a.cash_eur is not null;
