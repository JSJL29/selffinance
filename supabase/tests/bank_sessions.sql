-- Reconnexion d'une banque (adopt_bank_session). À exécuter tel quel : tout est annulé. Renvoie 'OK'.
begin;
insert into public.bank_sessions (session_id, bank, country, valid_until) values ('test-s1', 'TestBank', 'FR', now() + interval '30 days');
insert into public.accounts (uid, bank, session_id, iban, currency, balance) values
  ('test-eur', 'TestBank', 'test-s1', 'TEST-IBAN', 'EUR', 10),
  ('test-gbp', 'TestBank', 'test-s1', 'TEST-IBAN', 'GBP', 0),
  ('test-other', 'TestBank', 'test-s1', 'TEST-IBAN-2', 'EUR', 5);
update public.accounts set last_error = 'Account not found' where uid = 'test-gbp';

do $$
begin
  -- La banque ne repartage que l'EUR (nouvel uid) : le GBP du même IBAN est masqué, l'autre IBAN n'est pas touché.
  perform public.adopt_bank_session('{"session_id":"test-s2","bank":"TestBank","country":"FR","valid_until":"2099-01-01",
    "accounts":[{"uid":"test-eur2","iban":"TEST-IBAN","currency":"EUR"}]}');
  if not exists (select 1 from public.accounts where uid = 'test-eur2' and session_id = 'test-s2' and not hidden) then
    raise exception 'compte repartagé non repris';
  end if;
  if not exists (select 1 from public.accounts where uid = 'test-gbp' and hidden and last_error is null) then
    raise exception 'compte plus partagé non masqué';
  end if;
  if exists (select 1 from public.accounts where uid = 'test-other' and hidden) then
    raise exception 'compte d''un autre IBAN masqué';
  end if;

  -- Repartagé plus tard : il réapparaît.
  perform public.adopt_bank_session('{"session_id":"test-s3","bank":"TestBank","country":"FR","valid_until":"2099-01-01",
    "accounts":[{"uid":"test-eur2","iban":"TEST-IBAN","currency":"EUR"},{"uid":"test-gbp","iban":"TEST-IBAN","currency":"GBP"}]}');
  if not exists (select 1 from public.accounts where uid = 'test-gbp' and not hidden and session_id = 'test-s3') then
    raise exception 'compte repartagé toujours masqué';
  end if;
end $$;

select 'OK' as resultat;
rollback;
