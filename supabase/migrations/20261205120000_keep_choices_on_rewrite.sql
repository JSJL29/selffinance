-- Un classement à la main (tx_transfers, tx_categories) est rattaché à l'empreinte de l'opération,
-- qui contient le libellé et la date. Or certaines banques (Société Générale) réécrivent le libellé
-- d'une opération déjà reçue (« VIREMENT EN LIGNE REF… » → « 000001 VIR EUROPEEN EMIS… ») : le
-- classement était perdu et le virement disparaissait du compte manuel pendant quelques jours.
-- À chaque remplacement, un classement dont l'opération a disparu suit l'opération nouvelle du même
-- compte, même montant, à 5 jours près (la plus proche en date), qui n'est pas déjà classée.
create or replace function public.replace_transactions(p_account text, p_from date, p_rows jsonb)
returns integer
language plpgsql set search_path = '' as $$
declare
  n     integer;
  o     record;
  v_new text;
begin
  for o in
    select t.booking_date, t.amount, k.k
    from public.transactions t
    cross join lateral (
      select public.tx_fingerprint(t.account_uid, t.booking_date, t.amount, t.counterparty, t.description) as k
    ) k
    where t.account_uid = p_account and t.booking_date >= p_from
      and (exists (select 1 from public.tx_transfers x where x.tx_key = k.k)
        or exists (select 1 from public.tx_categories c where c.tx_key = k.k))
      and not exists (
        select 1 from jsonb_to_recordset(p_rows) as r(booking_date date, amount numeric, counterparty text, description text)
        where public.tx_fingerprint(p_account, r.booking_date, r.amount, r.counterparty, r.description) = k.k)
    order by t.booking_date
  loop
    select x.f into v_new
    from jsonb_to_recordset(p_rows) as r(booking_date date, amount numeric, counterparty text, description text)
    cross join lateral (
      select public.tx_fingerprint(p_account, r.booking_date, r.amount, r.counterparty, r.description) as f
    ) x
    where r.booking_date >= p_from and r.amount = o.amount and abs(r.booking_date - o.booking_date) <= 5
      and not exists (select 1 from public.tx_transfers where tx_key = x.f)
      and not exists (select 1 from public.tx_categories where tx_key = x.f)
      -- vraiment nouvelle : pas une opération déjà là et inchangée
      and not exists (
        select 1 from public.transactions t2
        where t2.account_uid = p_account and t2.booking_date >= p_from
          and public.tx_fingerprint(t2.account_uid, t2.booking_date, t2.amount, t2.counterparty, t2.description) = x.f)
    order by abs(r.booking_date - o.booking_date), r.booking_date
    limit 1;

    if v_new is not null then
      update public.tx_transfers set tx_key = v_new where tx_key = o.k;
      update public.tx_categories set tx_key = v_new where tx_key = o.k;
    end if;
  end loop;

  delete from public.transactions where account_uid = p_account and booking_date >= p_from;
  insert into public.transactions
    (account_uid, entry_reference, booking_date, value_date, amount, currency,
     counterparty, description, status, bank_code, raw)
  select p_account, r.entry_reference, r.booking_date, r.value_date, r.amount, r.currency,
         r.counterparty, r.description, r.status, r.bank_code, r.raw
  from jsonb_to_recordset(p_rows) as r(
    entry_reference text, booking_date date, value_date date, amount numeric, currency text,
    counterparty text, description text, status text, bank_code text, raw jsonb)
  where r.booking_date >= p_from;
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function public.replace_transactions(text, date, jsonb) from public, anon, authenticated;
grant execute on function public.replace_transactions(text, date, jsonb) to service_role;
