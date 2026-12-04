-- Reconnexion : un compte du même IBAN que la banque ne partage plus (ex. sous-compte GBP Revolut fermé)
-- est masqué, sinon il garde l'ancienne session, échoue à chaque synchro et laisse la carte en erreur.
-- Repartagé plus tard : il réapparaît. La synchro ignore les comptes masqués.
create or replace function public.adopt_bank_session(p jsonb) returns text[]
language plpgsql set search_path = '' as $$
declare
  v_bank text := p->>'bank';
  v_sid  text := p->>'session_id';
  acc    jsonb;
  v_uid  text;
  v_iban text;
  v_cur  text;
  v_old  text;
  v_new  text[] := '{}';
begin
  insert into public.bank_sessions (session_id, bank, country, valid_until)
  values (v_sid, v_bank, coalesce(p->>'country', 'FR'), (p->>'valid_until')::timestamptz)
  on conflict (session_id) do update set valid_until = excluded.valid_until;

  for acc in select * from jsonb_array_elements(p->'accounts') loop
    v_uid  := acc->>'uid';
    v_iban := nullif(acc->>'iban', '');
    v_cur  := nullif(nullif(acc->>'currency', ''), 'XXX');
    v_old  := null;

    if exists (select 1 from public.accounts where uid = v_uid) then
      update public.accounts set session_id = v_sid, last_error = null, hidden = false where uid = v_uid;
      continue;
    end if;

    if v_iban is not null then
      -- même banque + même IBAN (+ même devise : Revolut a un compte par devise)
      select uid into v_old from public.accounts
      where bank = v_bank and iban = v_iban and currency is not distinct from v_cur
      limit 1;
      if v_old is null and v_cur is null then
        select uid into v_old from public.accounts
        where bank = v_bank and iban = v_iban
          and (select count(*) from public.accounts a2 where a2.bank = v_bank and a2.iban = v_iban) = 1;
      end if;
    end if;

    if v_old is not null then
      update public.accounts set uid = v_uid, session_id = v_sid, last_error = null, hidden = false where uid = v_old;
    else
      insert into public.accounts (uid, bank, session_id, name, iban, currency)
      values (v_uid, v_bank, v_sid, nullif(acc->>'name', ''), v_iban, v_cur);
      v_new := v_new || v_uid;
    end if;
  end loop;

  update public.accounts a set hidden = true, last_error = null
  where a.bank = v_bank and a.session_id is distinct from v_sid
    and a.iban in (select nullif(x->>'iban', '') from jsonb_array_elements(p->'accounts') x);

  -- Les anciennes sessions de cette banque qui n'ont plus de compte disparaissent.
  delete from public.bank_sessions s
  where s.bank = v_bank and s.session_id <> v_sid
    and not exists (select 1 from public.accounts a where a.session_id = s.session_id);

  return v_new;
end $$;
revoke execute on function public.adopt_bank_session(jsonb) from public, anon, authenticated;
grant execute on function public.adopt_bank_session(jsonb) to service_role;
