-- 7.2.0 : onglet admin « 📏 Bilan Daily » — Daily prévoit-il bien ? Lecture seule du journal anonyme (table evenements).
-- Avant chaque oui/non, l'app note sa prévision dans extra : p (chance gardé, 0 à 1), s (score brut), d (1 = carte découverte).
-- Ex æquo de score : rang moyen (AUC exacte).
-- Par version du moteur (colonne moteur) et par semaine :
--   decisions, gardes, prevision_moyenne, bonnes (p >= 0,5 et gardé, ou p < 0,5 et refusé),
--   brier (erreur moyenne au carré, plus bas = mieux), auc (Daily classe-t-il les plats gardés au-dessus des refusés ? 0,5 = hasard, 1 = parfait),
--   decouvertes / decouvertes_gardees.
create or replace function public.admin_bilan_daily(jours integer default 28)
returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.est_staff() then raise exception 'refuse'; end if;
  return (with d as (
      select moteur, date_trunc('week', jour)::date semaine, appareil, (type='oui')::int y,
             (extra->>'p')::numeric p, (extra->>'s')::numeric s, coalesce((extra->>'d')::int,0) dec
      from public.evenements
      where type in ('oui','non') and jour >= current_date - jours and extra ? 'p'
        and coalesce(extra->>'ph','meal')='meal'),
    r as (select d.*, rank() over (partition by moteur order by s) + (count(*) over (partition by moteur, s) - 1) / 2.0 rg_v,
                        rank() over (partition by moteur, semaine order by s) + (count(*) over (partition by moteur, semaine, s) - 1) / 2.0 rg_s from d),
    agg as (select moteur, null::date semaine, count(*) n, sum(y) g, avg(p) pm, sum(case when (p>=0.5)=(y=1) then 1 else 0 end) bonnes,
             avg((p-y)^2) brier, sum(rg_v) filter (where y=1) sr, count(distinct appareil) personnes,
             count(*) filter (where dec=1) nd, count(*) filter (where dec=1 and y=1) gd
            from r group by moteur
           union all
           select moteur, semaine, count(*), sum(y), avg(p), sum(case when (p>=0.5)=(y=1) then 1 else 0 end),
             avg((p-y)^2), sum(rg_s) filter (where y=1), count(distinct appareil), count(*) filter (where dec=1), count(*) filter (where dec=1 and y=1)
            from r group by moteur, semaine)
    select jsonb_build_object(
      'lignes', coalesce(jsonb_agg(jsonb_build_object(
          'moteur', moteur, 'semaine', semaine, 'decisions', n, 'gardes', g, 'personnes', personnes,
          'prevision_moyenne', round(pm,3), 'bonnes', bonnes, 'brier', round(brier,3),
          'auc', case when g>0 and n-g>0 then round((sr - g*(g+1)/2.0)/(g*(n-g)),3) end,
          'decouvertes', nd, 'decouvertes_gardees', gd) order by moteur desc, semaine desc nulls first), '[]'),
      'sans_prevision', (select count(*) from public.evenements where type in ('oui','non') and jour >= current_date - jours and not (extra ? 'p')))
    from agg);
end $$;
revoke all on function public.admin_bilan_daily(integer) from public, anon;
grant execute on function public.admin_bilan_daily(integer) to authenticated;
