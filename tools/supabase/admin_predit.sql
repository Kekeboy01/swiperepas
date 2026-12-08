-- 6.12.8 : onglet admin « 🔮 Daily Prédit » — lecture seule du journal anonyme (table evenements).
-- Paris de Daily (type 'predit' : p = non | auto, ok = 1 si juste), réponses (type 'raison' : k = predit_confirme | predit_infirme | erreur_daily | predit_evite),
-- et vitesse de décision au swipe (type oui/non, extra.ms).
create or replace function public.admin_predit(jours integer default 28)
returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.est_staff() then raise exception 'refuse'; end if;
  return jsonb_build_object(
    'paris', coalesce((select jsonb_agg(x order by x.total desc) from (
        select coalesce(extra->>'p','non') sorte, count(*) total, count(*) filter (where (extra->>'ok')='1') justes, count(distinct appareil) personnes
        from public.evenements where type='predit' and jour >= current_date - jours group by 1) x), '[]'),
    'reponses', coalesce((select jsonb_agg(x order by x.fois desc) from (
        select extra->>'k' k, count(*) fois, count(distinct appareil) personnes
        from public.evenements where type='raison' and extra->>'k' in ('predit_confirme','predit_infirme','erreur_daily','predit_evite') and jour >= current_date - jours group by 1) x), '[]'),
    'ingredients', coalesce((select jsonb_agg(x order by x.personnes desc, x.paris desc) from (
        select i, count(*) filter (where t='predit' and p='non') paris, count(*) filter (where t='predit' and p='non' and ok) justes,
          count(*) filter (where t='predit' and p='auto' and ok) auto_ok, count(*) filter (where t='predit' and p='auto' and not ok) auto_ko,
          count(*) filter (where k='predit_confirme') confirme, count(*) filter (where k in ('predit_infirme','erreur_daily')) infirme,
          count(distinct appareil) personnes
        from (select appareil, type t, extra->>'i' i, coalesce(extra->>'p','non') p, (extra->>'ok')='1' ok, extra->>'k' k
              from public.evenements where jour >= current_date - jours and extra ? 'i'
                and (type='predit' or (type='raison' and extra->>'k' in ('predit_confirme','predit_infirme','erreur_daily','predit_evite')))) e
        where i is not null group by i order by personnes desc limit 200) x), '[]'),
    'vitesse', (select jsonb_build_object('decisions', count(*),
        'ms_oui', percentile_cont(0.5) within group (order by (extra->>'ms')::int) filter (where type='oui'),
        'ms_non', percentile_cont(0.5) within group (order by (extra->>'ms')::int) filter (where type='non'),
        'eclair', count(*) filter (where (extra->>'ms')::int < 1500), 'hesite', count(*) filter (where (extra->>'ms')::int > 8000))
      from public.evenements where type in ('oui','non') and jour >= current_date - jours and (extra->>'ms') is not null));
end $$;
revoke all on function public.admin_predit(integer) from public, anon;
grant execute on function public.admin_predit(integer) to authenticated;
