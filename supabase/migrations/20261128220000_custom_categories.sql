-- Catégories créées par l'utilisateur (clé « c:… », nom, poste, couleur) et catégories fixes masquées
-- (ligne avec seulement key + hidden = true). Voir docs/superpowers/specs/2026-11-28-memoire-classement-design.md
create table public.custom_categories (
  key        text primary key,
  label      text check (label is null or length(trim(label)) between 1 and 40),
  grp        text,
  color      text,
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.custom_categories enable row level security;
grant select, insert, update, delete on public.custom_categories to authenticated;
create policy "propriétaire" on public.custom_categories for all to authenticated
  using (public.is_app_user()) with check (public.is_app_user());
