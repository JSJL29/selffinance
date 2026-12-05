-- Classement à la main gardé quand la banque réécrit le libellé (replace_transactions).
-- À exécuter tel quel : tout est annulé. Renvoie 'OK'.
begin;
insert into public.bank_sessions (session_id, bank, country, valid_until) values ('test-rw', 'TestBank', 'FR', now() + interval '30 days');
insert into public.accounts (uid, bank, session_id, currency) values ('test-rw-acc', 'TestBank', 'test-rw', 'EUR');

do $$
declare k_old text := public.tx_fingerprint('test-rw-acc', '2026-01-10', -100, null, 'VIREMENT EN LIGNE REF 1');
begin
  perform public.replace_transactions('test-rw-acc', '2026-01-01', '[
    {"booking_date":"2026-01-10","amount":-100,"currency":"EUR","raw":{},"description":"VIREMENT EN LIGNE REF 1"},
    {"booking_date":"2026-01-12","amount":-100,"currency":"EUR","raw":{},"description":"AUTRE"}]');
  insert into public.tx_transfers (tx_key, manual_account_id) values (k_old, null);
  insert into public.tx_categories (tx_key, category) values (k_old, 'courses');

  -- Libellé et date réécrits par la banque ; l'autre opération de même montant ne change pas.
  perform public.replace_transactions('test-rw-acc', '2026-01-01', '[
    {"booking_date":"2026-01-11","amount":-100,"currency":"EUR","raw":{},"description":"VIR EUROPEEN 1"},
    {"booking_date":"2026-01-12","amount":-100,"currency":"EUR","raw":{},"description":"AUTRE"}]');

  if not exists (select 1 from public.transactions where account_uid = 'test-rw-acc' and description = 'VIR EUROPEEN 1' and is_internal) then
    raise exception 'virement interne perdu après réécriture du libellé';
  end if;
  if exists (select 1 from public.transactions where account_uid = 'test-rw-acc' and description = 'AUTRE' and is_internal) then
    raise exception 'classement passé sur une autre opération';
  end if;
  if not exists (select 1 from public.tx_categories
                 where tx_key = public.tx_fingerprint('test-rw-acc', '2026-01-11', -100, null, 'VIR EUROPEEN 1')) then
    raise exception 'catégorie perdue après réécriture du libellé';
  end if;
end $$;

select 'OK' as resultat;
rollback;
