-- Catégorie choisie à la main pour une dépense (diagramme « Où part l'argent » de l'onglet Transactions).
-- Clé = empreinte de l'opération (compte|jour|montant|contrepartie|libellé, calculée par l'app, txKey) :
-- la synchro supprime et réinsère les opérations récentes (nouvel id), l'empreinte reste.
create table public.tx_categories (
  tx_key     text primary key,
  category   text not null,
  updated_at timestamptz not null default now()
);

alter table public.tx_categories enable row level security;
grant select, insert, update, delete on public.tx_categories to authenticated;
create policy "propriétaire" on public.tx_categories for all to authenticated
  using (public.is_app_user()) with check (public.is_app_user());
