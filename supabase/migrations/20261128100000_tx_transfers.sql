-- Opération classée « virement interne » à la main (SG → Livret A, Fortuneo → PEA…), vers un compte manuel
-- ou simplement entre ses banques (manual_account_id null).
-- Clé = empreinte de l'opération (comme tx_categories) : la synchro réinsère les opérations avec un nouvel id.
-- Le solde du compte manuel suit : la vue manual_account_view compte ces opérations comme les virements par libellé.
create table public.tx_transfers (
  tx_key            text primary key,
  manual_account_id uuid references public.manual_accounts on delete cascade,
  updated_at        timestamptz not null default now()
);

alter table public.tx_transfers enable row level security;
grant select, insert, update, delete on public.tx_transfers to authenticated;
create policy "propriétaire" on public.tx_transfers for all to authenticated
  using (public.is_app_user()) with check (public.is_app_user());

-- Même empreinte que txKey() dans l'app (account_uid|jour|montant|contrepartie|libellé).
create function public.tx_fingerprint(p_uid text, p_day date, p_amount numeric, p_cp text, p_desc text)
returns text language sql immutable set search_path = '' as $$
  select p_uid || '|' || to_char(p_day, 'YYYY-MM-DD') || '|' || trim_scale(p_amount)::text
         || '|' || coalesce(p_cp, '') || '|' || coalesce(p_desc, '')
$$;

-- Le classement à la main passe avant le libellé du compte manuel et les règles génériques.
create or replace function public.classify_transaction() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_label  text;
  v_forced boolean;
  v_text   text := coalesce(new.counterparty, '') || ' ' || coalesce(new.description, '');
begin
  select true, m.name into v_forced, v_label
  from public.tx_transfers x
  left join public.manual_accounts m on m.id = x.manual_account_id
  where x.tx_key = public.tx_fingerprint(new.account_uid, new.booking_date, new.amount, new.counterparty, new.description);

  if v_forced then
    v_label := coalesce(v_label, 'Virement interne');
  else
    select m.name into v_label
    from public.manual_accounts m
    where m.sync_source is null
      and nullif(trim(m.transfer_pattern), '') is not null
      and strpos(lower(v_text), lower(trim(m.transfer_pattern))) > 0
    order by length(trim(m.transfer_pattern)) desc, m.id
    limit 1;

    if v_label is null then
      select r.label into v_label
      from public.internal_rules r
      where v_text ~* r.pattern
        and (r.direction is null or (r.direction = 'in') = (new.amount > 0))
      order by r.priority, r.id
      limit 1;
    end if;
  end if;

  new.is_internal := v_label is not null;
  new.internal_label := v_label;
  return new;
end $$;

-- Un classement ajouté, changé ou retiré reclasse les opérations (même fonction que pour les libellés).
create trigger tx_transfers_reclassify
after insert or update or delete on public.tx_transfers
for each row execute function public.reclassify_on_transfer_pattern();

-- Vue : les opérations classées à la main comptent pour leur compte (et pour lui seul) ; les autres, par libellé.
create or replace view public.manual_account_view with (security_invoker = true) as
select
  a.*,
  round((a.cash_balance + tr.transfers) / fx.per_eur, 2) as cash_eur,
  coalesce(s.positions_value_eur, 0) as positions_value_eur,
  coalesce(s.invested_eur, 0) as invested_eur,
  coalesce(s.pnl_eur, 0) as pnl_eur,
  case when s.invested_eur > 0 then s.pnl_eur / s.invested_eur end as pnl_pct,
  round((a.cash_balance + tr.transfers) / fx.per_eur, 2) + coalesce(s.positions_value_eur, 0) as value_eur,
  coalesce(s.missing_prices, 0) as missing_prices,
  coalesce(s.positions, 0) as positions,
  tr.transfers
from public.manual_accounts a
left join public.fx_rates fx on fx.currency = a.currency
left join lateral (
  select
    sum(pv.value_eur) filter (where pv.value_eur is not null and pv.invested_eur is not null) as positions_value_eur,
    sum(pv.invested_eur) filter (where pv.value_eur is not null and pv.invested_eur is not null) as invested_eur,
    sum(pv.pnl_eur) as pnl_eur,
    count(*) filter (where pv.value_eur is null or pv.invested_eur is null)::int as missing_prices,
    count(*)::int as positions
  from public.position_view pv where pv.account_id = a.id
) s on true
cross join lateral (
  select case
    when a.sync_source is not null then 0::numeric
    when count(c.v) < count(*) then null
    else coalesce(sum(c.v), 0)
  end as transfers
  from (
    select public.fx_convert(-t.amount, t.currency, a.currency) as v
    from public.transactions t
    cross join lateral (
      select lower(coalesce(t.counterparty, '') || ' ' || coalesce(t.description, '')) as txt,
             public.tx_fingerprint(t.account_uid, t.booking_date, t.amount, t.counterparty, t.description) as k
    ) x
    left join public.tx_transfers f on f.tx_key = x.k
    where a.sync_source is null
      and t.booking_date > a.transfers_from
      and case
        when f.tx_key is not null then f.manual_account_id = a.id
        else nullif(trim(a.transfer_pattern), '') is not null
          and strpos(x.txt, lower(trim(a.transfer_pattern))) > 0
          and not exists (
            select 1 from public.manual_accounts m
            where m.id <> a.id and m.sync_source is null
              and nullif(trim(m.transfer_pattern), '') is not null
              and strpos(x.txt, lower(trim(m.transfer_pattern))) > 0
              and (length(trim(m.transfer_pattern)) > length(trim(a.transfer_pattern))
                   or (length(trim(m.transfer_pattern)) = length(trim(a.transfer_pattern)) and m.id < a.id))
          )
      end
  ) c
) tr;
