-- Supabase active pg-safeupdate pour les requêtes de l'API : un UPDATE sans WHERE y est refusé
-- (« UPDATE requires a WHERE clause »). reclassify_all, lancé par les triggers de tx_transfers et
-- manual_accounts depuis l'app, échouait donc. `where true` passe le contrôle sans rien changer d'autre.
create or replace function public.reclassify_all() returns integer
language plpgsql set search_path = '' as $$
declare n integer;
begin
  update public.transactions set description = description where true;
  get diagnostics n = row_count;
  return n;
end $$;
