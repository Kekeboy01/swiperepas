-- DeliSwipe 6.12.0 — « Suggestions de la communauté » (demande de Jérémy, 08/12/2026)
-- Dans la fenêtre « Changer <ingrédient> » d'une recette, chacun peut proposer un autre ingrédient (ex. sanglier
-- à la place du porc dans la carbonade). Une suggestion s'affiche chez tout le monde selon le réglage
-- reglages.suggestions_mode : 'validation' (défaut : seulement après accord dans l'admin), 'auto3' (dès 3 appareils
-- différents, sauf refus), 'direct' (tout de suite, sauf refus). Aucune donnée personnelle : un identifiant d'appareil
-- tiré au hasard (celui du journal) sert seulement à compter les personnes.
-- Appliqué sur le projet le 08/12/2026 (migrations suggestions_communaute + suggestions_communaute_fix_ambiguite).

create table if not exists public.suggestions_communaute(
  id bigserial primary key,
  recette text not null,            -- titre d'origine de la recette (ou plat:ID pour un plat assemblé)
  de text not null,                 -- ingrédient remplacé
  vers text not null,               -- ingrédient proposé (texte libre, nettoyé)
  statut text not null default 'a_valider' check (statut in ('a_valider','valide','refuse')),
  personnes int not null default 0,
  cree_le timestamptz not null default now(),
  maj timestamptz not null default now(),
  decide_par uuid
);
create unique index if not exists suggestions_communaute_cle on public.suggestions_communaute(recette, de, lower(vers));
create table if not exists public.suggestions_votes(
  suggestion_id bigint not null references public.suggestions_communaute(id) on delete cascade,
  appareil text not null,
  cree_le timestamptz not null default now(),
  primary key (suggestion_id, appareil)
);
alter table public.suggestions_communaute enable row level security;
alter table public.suggestions_votes enable row level security;
-- pas de politique : tout passe par les fonctions ci-dessous

insert into public.reglages(cle, valeur) values ('suggestions_mode', '"validation"'::jsonb) on conflict (cle) do nothing;

create or replace function public.suggerer_ingredient(recette text, de text, vers text, appareil text)
returns text language plpgsql security definer set search_path to '' as $$
#variable_conflict use_column
declare v text; r text; d text; a text; sid bigint; begin
  r := left(trim(coalesce(suggerer_ingredient.recette,'')),140); d := left(trim(coalesce(suggerer_ingredient.de,'')),60); a := left(coalesce(suggerer_ingredient.appareil,''),64);
  v := lower(regexp_replace(trim(coalesce(suggerer_ingredient.vers,'')), '\s+', ' ', 'g'));
  if length(v) < 2 or length(v) > 40 or v !~ '^[a-zà-öø-ÿœæ'' -]+$' then return 'invalide'; end if;
  if length(r) < 2 or length(d) < 2 or length(a) < 8 then return 'invalide'; end if;
  if lower(d) = v then return 'invalide'; end if;
  if (select count(*) from public.suggestions_votes x where x.cree_le > now() - interval '1 hour') > 300 then return 'trop'; end if;
  if (select count(*) from public.suggestions_votes x where x.appareil = a and x.cree_le > now() - interval '1 day') >= 20 then return 'trop'; end if;
  insert into public.suggestions_communaute as s(recette, de, vers) values (r, d, v)
    on conflict (recette, de, lower(vers)) do update set maj = now() returning s.id into sid;
  insert into public.suggestions_votes(suggestion_id, appareil) values (sid, a) on conflict do nothing;
  update public.suggestions_communaute s set personnes = (select count(*) from public.suggestions_votes x where x.suggestion_id = sid) where s.id = sid;
  return 'ok'; end $$;

create or replace function public.suggestions_recette(recette text)
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare m text; begin
  m := coalesce((select r.valeur #>> '{}' from public.reglages r where r.cle = 'suggestions_mode'), 'validation');
  return coalesce((select jsonb_agg(jsonb_build_object('de', s.de, 'vers', s.vers, 'personnes', s.personnes) order by s.personnes desc, s.cree_le)
    from public.suggestions_communaute s
    where s.recette = suggestions_recette.recette and s.statut <> 'refuse'
      and (s.statut = 'valide' or (m = 'auto3' and s.personnes >= 3) or m = 'direct')), '[]'::jsonb); end $$;

create or replace function public.admin_suggestions(filtre text default 'a_valider')
returns jsonb language plpgsql stable security definer set search_path to '' as $$ begin
  if not public.est_staff() then raise exception 'refuse'; end if;
  return coalesce((select jsonb_agg(to_jsonb(s) order by s.personnes desc, s.cree_le desc) from (
    select id, recette, de, vers, statut, personnes, cree_le from public.suggestions_communaute
    where filtre = 'tout' or statut = filtre order by personnes desc, cree_le desc limit 500) s), '[]'::jsonb); end $$;

create or replace function public.admin_suggestion_decider(sid bigint, decision text)
returns void language plpgsql security definer set search_path to '' as $$ begin
  if not public.est_staff() then raise exception 'refuse'; end if;
  if decision not in ('valide','refuse','a_valider') then raise exception 'decision inconnue'; end if;
  update public.suggestions_communaute set statut = decision, maj = now(), decide_par = auth.uid() where id = sid; end $$;

revoke all on function public.suggerer_ingredient(text,text,text,text) from public;
revoke all on function public.suggestions_recette(text) from public;
revoke all on function public.admin_suggestions(text) from public;
revoke all on function public.admin_suggestion_decider(bigint,text) from public;
grant execute on function public.suggerer_ingredient(text,text,text,text) to anon, authenticated;
grant execute on function public.suggestions_recette(text) to anon, authenticated;
grant execute on function public.admin_suggestions(text) to authenticated;
grant execute on function public.admin_suggestion_decider(bigint,text) to authenticated;
