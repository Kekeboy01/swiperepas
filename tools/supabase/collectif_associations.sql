-- 7.4.0 : étape 4 du plan d'évolution de Daily — INTELLIGENCE COLLECTIVE calculée chaque nuit par Supabase (sans le PC).
-- « Les familles qui gardent X gardent aussi Y » : à partir du journal anonyme (table evenements, appareils tirés au hasard,
-- effacés après 90 jours), on compte les plats gardés (oui, cuisiné, favori) ensemble sur un même appareil.
-- Confidentialité : une association n'est publiée que si AU MOINS 5 appareils différents ont gardé les deux plats ; aucun
-- identifiant ne sort ; jamais d'allergie, de santé ni de régime (ils ne sont pas dans le journal).
-- Résultat : un petit document (table moteur_collectif) lu par l'app une fois par jour et gardé sur le téléphone :
-- si le serveur ou le PC est éteint, Daily continue avec le dernier résultat.
create table if not exists public.moteur_collectif (nom text primary key, contenu jsonb not null, version text, maj timestamptz not null default now());
alter table public.moteur_collectif enable row level security;   -- aucune politique : accès seulement par les fonctions ci-dessous
revoke all on public.moteur_collectif from anon, authenticated;

create or replace function public.calculer_associations(min_familles integer default 5)
returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare res jsonb;
begin
  with g as (select distinct appareil, plat from public.evenements
             where type in ('oui','cuisine','fav') and plat is not null and jour >= current_date - 90
               and coalesce(extra->>'ph','meal') = 'meal'),
    nb as (select count(distinct appareil)::numeric n from g),
    pop as (select plat, count(*)::numeric c from g group by plat having count(*) >= min_familles),
    paires as (select a.plat pa, b.plat pb, count(*)::numeric c
               from g a join g b on a.appareil = b.appareil and a.plat <> b.plat
               where a.plat in (select plat from pop) and b.plat in (select plat from pop)
               group by 1, 2 having count(*) >= min_familles),
    lift as (select p.pa, p.pb, p.c, round(p.c * nb.n / (x.c * y.c), 2) l
             from paires p, nb, pop x, pop y where x.plat = p.pa and y.plat = p.pb),
    top as (select pa, pb, c, l, row_number() over (partition by pa order by l desc, c desc) rg from lift where l >= 1.2)
  select jsonb_build_object('maj', now(), 'familles', (select n from nb), 'min_familles', min_familles,
           'paires', coalesce((select jsonb_object_agg(pa, liste) from (
               select pa, jsonb_agg(jsonb_build_array(pb, l, c) order by rg) liste from top where rg <= 12 group by pa) t), '{}'::jsonb))
    into res;
  insert into public.moteur_collectif(nom, contenu, version, maj) values ('associations', res, 'COLLECTIF_0.1', now())
    on conflict (nom) do update set contenu = excluded.contenu, version = excluded.version, maj = now();
  return jsonb_build_object('familles', res->'familles', 'plats', (select count(*) from jsonb_object_keys(res->'paires')));
end $$;
revoke all on function public.calculer_associations(integer) from public, anon, authenticated;

-- lecture publique du dernier résultat (aucune donnée personnelle dedans)
create or replace function public.associations_collectives()
returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce((select contenu from public.moteur_collectif where nom = 'associations'),
                  jsonb_build_object('paires', '{}'::jsonb, 'familles', 0)) $$;
revoke all on function public.associations_collectives() from public;
grant execute on function public.associations_collectives() to anon, authenticated;

-- chaque nuit à 3 h 37 (heure du serveur, UTC), après la purge du journal (3 h 17)
select cron.schedule('collectif_associations', '37 3 * * *', 'select public.calculer_associations()');
