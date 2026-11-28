-- Virements vers / depuis les comptes manuels. À exécuter tel quel : tout est annulé. Renvoie 'OK'.
begin;
delete from public.fx_rates where currency = 'ZZZ';
insert into public.accounts (uid, bank, currency, balance) values ('test-mt', 'Test', 'EUR', 0);
insert into public.manual_accounts (id, name, kind, envelope, currency, cash_balance, transfer_pattern, transfers_from) values
  ('00000000-0000-0000-0000-0000000004a1', 'Livret test', 'savings', 'livret', 'EUR', 1000, 'LIVRET TEST', '2026-01-10'),
  ('00000000-0000-0000-0000-0000000004a2', 'Livret vide', 'savings', 'livret', 'EUR', 500, '  ', '2026-01-10'),
  ('00000000-0000-0000-0000-0000000004a3', 'Livret devise', 'savings', 'livret', 'EUR', 10, 'ZZZTEST', '2026-01-10');
insert into public.transactions (account_uid, booking_date, amount, currency, description, raw) values
  ('test-mt', '2026-01-11', -300, 'EUR', 'VIR VERS LIVRET TEST', '{}'),
  ('test-mt', '2026-01-12', 100, 'EUR', 'VIR DE livret test', '{}'),
  ('test-mt', '2026-01-10', -50, 'EUR', 'VIR LIVRET TEST', '{}'),   -- jour de la saisie : déjà dans le solde
  ('test-mt', '2026-01-11', -999, 'EUR', 'CB CARREFOUR', '{}'),
  ('test-mt', '2026-01-11', -20, 'ZZZ', 'VIR ZZZTEST', '{}');

do $$
declare r record;
begin
  select transfers, cash_eur, value_eur into r from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004a1';
  if r.transfers is distinct from 200 or r.cash_eur is distinct from 1200 or r.value_eur is distinct from 1200 then
    raise exception 'somme des virements : %', row_to_json(r);
  end if;

  if not exists (select 1 from public.transactions where account_uid = 'test-mt' and amount = -300
                 and is_internal and internal_label = 'Livret test') then
    raise exception 'virement vers le livret non classé interne';
  end if;
  if exists (select 1 from public.transactions where account_uid = 'test-mt' and amount = -999 and is_internal) then
    raise exception 'opération sans rapport classée interne';
  end if;

  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004a2') is distinct from 0 then
    raise exception 'libellé vide : virements comptés';
  end if;
  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004a3') is not null then
    raise exception 'taux absent replié sur une valeur';
  end if;

  -- Ré-enregistrer le formulaire (solde virements compris, départ = 12/01) : pas de double compte
  update public.manual_accounts set cash_balance = 1200, transfers_from = '2026-01-12'
  where id = '00000000-0000-0000-0000-0000000004a1';
  select transfers, cash_eur into r from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004a1';
  if r.transfers is distinct from 0 or r.cash_eur is distinct from 1200 then
    raise exception 'ré-enregistrement : %', row_to_json(r);
  end if;

  -- Libellé retiré : les opérations sont reclassées
  update public.manual_accounts set transfer_pattern = null where id = '00000000-0000-0000-0000-0000000004a1';
  if exists (select 1 from public.transactions where account_uid = 'test-mt' and amount = -300 and internal_label = 'Livret test') then
    raise exception 'opérations non reclassées après changement de libellé';
  end if;
end $$;

-- Correctifs de la relecture : libellé trop court, libellés qui se chevauchent, reclassement inutile.
insert into public.manual_accounts (id, name, kind, envelope, currency, cash_balance, transfer_pattern, transfers_from) values
  ('00000000-0000-0000-0000-0000000004b1', 'Large', 'savings', 'livret', 'EUR', 0, 'EPARGNE', '2026-01-10'),
  ('00000000-0000-0000-0000-0000000004b2', 'Précis', 'savings', 'livret', 'EUR', 0, 'EPARGNE B2', '2026-01-10');
insert into public.transactions (account_uid, booking_date, amount, currency, description, raw) values
  ('test-mt', '2026-01-11', -70, 'EUR', 'VIR EPARGNE B2', '{}'),
  ('test-mt', '2026-01-11', -5, 'EUR', 'XYZREGLE TEST', '{}');

do $$
begin
  -- Un libellé de moins de 4 caractères est refusé
  begin
    update public.manual_accounts set transfer_pattern = 'PEA' where id = '00000000-0000-0000-0000-0000000004b1';
    raise exception 'libellé de 3 caractères accepté';
  exception when check_violation then null;
  end;

  -- Libellés qui se chevauchent (« EPARGNE » ⊂ « EPARGNE B2 ») : l'opération ne compte que pour le plus long
  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004b2') is distinct from 70 then
    raise exception 'libellé précis : virement non compté';
  end if;
  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004b1') is distinct from 0 then
    raise exception 'libellés qui se chevauchent : virement compté deux fois';
  end if;

  -- Enregistrer un compte sans changer son libellé ne reclasse pas toutes les opérations
  insert into public.internal_rules (pattern, label) values ('XYZREGLE', 'Règle test');
  update public.manual_accounts set cash_balance = 10, transfer_pattern = 'EPARGNE'
  where id = '00000000-0000-0000-0000-0000000004b1';
  if exists (select 1 from public.transactions where description = 'XYZREGLE TEST' and is_internal) then
    raise exception 'reclassement lancé sans changement de libellé';
  end if;
  update public.manual_accounts set transfer_pattern = 'EPARGNE X' where id = '00000000-0000-0000-0000-0000000004b1';
  if not exists (select 1 from public.transactions where description = 'XYZREGLE TEST' and is_internal) then
    raise exception 'pas de reclassement après changement de libellé';
  end if;
end $$;

-- Opération classée à la main : vers un compte manuel sans libellé, puis entre banques, puis retirée.
insert into public.manual_accounts (id, name, kind, envelope, currency, cash_balance, transfers_from) values
  ('00000000-0000-0000-0000-0000000004c1', 'Livret manuel', 'savings', 'livret', 'EUR', 100, '2026-01-10');
insert into public.transactions (account_uid, booking_date, amount, currency, description, raw) values
  ('test-mt', '2026-01-11', -400, 'EUR', 'VIR SG TEST C1', '{}');

do $$
declare k text := public.tx_fingerprint('test-mt', '2026-01-11', -400, null, 'VIR SG TEST C1');
begin
  if exists (select 1 from public.transactions where description = 'VIR SG TEST C1' and is_internal) then
    raise exception 'opération classée interne sans classement';
  end if;

  insert into public.tx_transfers (tx_key, manual_account_id) values (k, '00000000-0000-0000-0000-0000000004c1');
  if not exists (select 1 from public.transactions where description = 'VIR SG TEST C1' and is_internal and internal_label = 'Livret manuel') then
    raise exception 'classement à la main non appliqué';
  end if;
  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004c1') is distinct from 400 then
    raise exception 'virement classé à la main non compté';
  end if;

  -- la synchro réinsère l'opération (nouvel id) : le classement reste
  delete from public.transactions where description = 'VIR SG TEST C1';
  insert into public.transactions (account_uid, booking_date, amount, currency, description, raw)
    values ('test-mt', '2026-01-11', -400, 'EUR', 'VIR SG TEST C1', '{}');
  if not exists (select 1 from public.transactions where description = 'VIR SG TEST C1' and internal_label = 'Livret manuel') then
    raise exception 'classement perdu après réinsertion';
  end if;

  -- entre mes banques : interne, mais sans compte manuel
  update public.tx_transfers set manual_account_id = null where tx_key = k;
  if not exists (select 1 from public.transactions where description = 'VIR SG TEST C1' and is_internal and internal_label = 'Virement interne') then
    raise exception 'virement entre banques non classé';
  end if;
  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004c1') is distinct from 0 then
    raise exception 'virement entre banques compté dans un compte manuel';
  end if;

  delete from public.tx_transfers where tx_key = k;
  if exists (select 1 from public.transactions where description = 'VIR SG TEST C1' and is_internal) then
    raise exception 'classement retiré mais opération toujours interne';
  end if;
end $$;

-- Mémoire : une règle (« r: » || clé) classe les opérations semblables, l'exact passe avant.
insert into public.manual_accounts (id, name, kind, envelope, currency, cash_balance, transfers_from) values
  ('00000000-0000-0000-0000-0000000004d1', 'Livret mémoire', 'savings', 'livret', 'EUR', 0, '2026-01-10');

do $$
declare k text := public.tx_rule_key('test-mt', -50, null, 'VIR LIVRET MEMO 0425');
begin
  if public.tx_rule_key('test-mt', -10, null, 'VIR 38972423') is not null then
    raise exception 'libellé générique : clé non nulle';
  end if;
  if k is distinct from public.tx_rule_key('test-mt', -70, null, 'Vir Livret Mémo 0526') then
    raise exception 'libellés semblables : clés différentes';
  end if;
  if k = public.tx_rule_key('test-mt', 50, null, 'VIR LIVRET MEMO 0425') then
    raise exception 'sens opposé : même clé';
  end if;

  insert into public.tx_transfers (tx_key, manual_account_id) values ('r:' || k, '00000000-0000-0000-0000-0000000004d1');
  insert into public.transactions (account_uid, booking_date, amount, currency, description, raw) values
    ('test-mt', '2026-01-11', -50, 'EUR', 'VIR LIVRET MEMO 0425', '{}'),
    ('test-mt', '2026-01-12', -70, 'EUR', 'VIR LIVRET MEMO 0526', '{}');
  if (select count(*) from public.transactions where description like 'VIR LIVRET MEMO%' and internal_label = 'Livret mémoire') <> 2 then
    raise exception 'règle non appliquée aux nouvelles opérations';
  end if;
  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004d1') is distinct from 120 then
    raise exception 'règle : virements non comptés';
  end if;

  -- un choix exact « entre mes banques » l'emporte sur la règle
  insert into public.tx_transfers (tx_key, manual_account_id)
    values (public.tx_fingerprint('test-mt', '2026-01-12', -70, null, 'VIR LIVRET MEMO 0526'), null);
  if not exists (select 1 from public.transactions where description = 'VIR LIVRET MEMO 0526' and internal_label = 'Virement interne') then
    raise exception 'exact non prioritaire sur la règle';
  end if;
  if (select transfers from public.manual_account_view where id = '00000000-0000-0000-0000-0000000004d1') is distinct from 50 then
    raise exception 'exact : compté par la règle';
  end if;
  if not exists (select 1 from public.transaction_view where description = 'VIR LIVRET MEMO 0425' and rule_key = k) then
    raise exception 'rule_key absente de transaction_view';
  end if;
end $$;

select 'OK' as resultat;
rollback;
