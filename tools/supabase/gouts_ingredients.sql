-- 6.12.9 : goûts réels de la communauté par aliment, d'après le jeu « Entraîne Daily » (journal anonyme, type 'predit', p = 'jeu').
-- Agrégé uniquement, et seulement les aliments répondus par au moins 5 appareils différents (rien d'individuel ne sort).
-- Sert à recalculer le profil moyen franco-belge dans l'app (js/gout.js) au lieu de l'estimation de départ.
create or replace function public.gouts_ingredients()
returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_object_agg(i, jsonb_build_array(aime, naime, personnes)), '{}'::jsonb) from (
    select extra->>'i' i,
      count(distinct appareil) filter (where extra->>'rep'='aime') aime,
      count(distinct appareil) filter (where extra->>'rep'='naime') naime,
      count(distinct appareil) personnes
    from public.evenements
    where type='predit' and extra->>'p'='jeu' and extra->>'rep' in ('aime','naime') and extra->>'i' is not null
    group by 1 having count(distinct appareil) >= 5) x;
$$;
revoke all on function public.gouts_ingredients() from public;
grant execute on function public.gouts_ingredients() to anon, authenticated;
