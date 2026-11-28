-- Mémoire des classements : une opération classée à la main classe aussi les opérations semblables.
-- Voir docs/superpowers/specs/2026-11-28-memoire-classement-design.md
-- Clé de ressemblance = compte | sens | libellé simplifié (minuscules, sans accents, nombres → #).
-- null si le libellé est trop générique (« VIR 38972423 ») : seul le choix exact vaut alors.
create function public.tx_rule_key(p_uid text, p_amount numeric, p_cp text, p_desc text)
returns text language sql immutable set search_path = '' as $$
  select case when length(regexp_replace(
           regexp_replace(' ' || s.txt || ' ',
             ' (vir|virement|virements|sepa|prlv|prelevement|cb|carte|de|du|des|vers|a|au|inst|instantane|recu|emis|ref|motif|le|la|les|pour|par|faveur|en|sct|nr|x|#)(?= )',
             ' ', 'g'),
           '[^a-z]', '', 'g')) >= 4
    then p_uid || '|' || case when p_amount > 0 then 'in' else 'out' end || '|' || s.txt
  end
  -- références mêlant lettres et chiffres (a3efbed9…, per2024) → # : sinon chaque opération aurait sa clé
  from (select regexp_replace(trim(regexp_replace(regexp_replace(
          translate(lower(coalesce(p_cp, '') || ' ' || coalesce(p_desc, '')),
                    'àâäáãåçéèêëíìîïñóòôöõúùûüýÿ', 'aaaaaaceeeeiiiinooooouuuuyy'),
          '[0-9]+', '#', 'g'), '[^a-z#]+', ' ', 'g')), '[a-z#]*#[a-z#]*', '#', 'g') as txt) s
$$;

-- Classement : choix exact, puis règle (« r: » || clé), puis libellé du compte manuel, puis règles génériques.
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
  where x.tx_key in (
    public.tx_fingerprint(new.account_uid, new.booking_date, new.amount, new.counterparty, new.description),
    'r:' || public.tx_rule_key(new.account_uid, new.amount, new.counterparty, new.description))
  order by x.tx_key like 'r:%'   -- l'exact d'abord
  limit 1;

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

-- L'app lit la clé pour les catégories (même règle qu'ici, définie une seule fois).
create or replace view public.transaction_view with (security_invoker = true) as
select
  t.id, t.account_uid, t.booking_date, t.amount, t.currency, t.counterparty, t.description,
  t.status, t.is_internal, t.internal_label, a.bank, a.iban,
  round(t.amount / fx.per_eur, 2) as amount_eur,
  public.tx_rule_key(t.account_uid, t.amount, t.counterparty, t.description) as rule_key
from public.transactions t
join public.accounts a on a.uid = t.account_uid
left join public.fx_rates fx on fx.currency = t.currency;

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
      select lower(coalesce(t.counterparty, '') || ' ' || coalesce(t.description, '')) as txt
    ) x
    left join public.tx_transfers fe
      on fe.tx_key = public.tx_fingerprint(t.account_uid, t.booking_date, t.amount, t.counterparty, t.description)
    left join public.tx_transfers fr
      on fe.tx_key is null and fr.tx_key = 'r:' || public.tx_rule_key(t.account_uid, t.amount, t.counterparty, t.description)
    where a.sync_source is null
      and t.booking_date > a.transfers_from
      and case
        -- fr n'est joint que sans exact : coalesce prend donc le compte du choix retenu
        when coalesce(fe.tx_key, fr.tx_key) is not null then coalesce(fe.manual_account_id, fr.manual_account_id) = a.id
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
