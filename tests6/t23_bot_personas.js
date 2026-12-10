// 6.18.0 : BOT TESTEUR — simule des foyers variés (régimes, allergies, enfants, femme enceinte, 5 ou 7 jours)
// qui utilisent la vraie application : préparation de la semaine → swipe → planning → liste de courses.
// Les règles de sécurité sont vérifiées avec des contrôles ÉCRITS À PART du code de l'app (pour ne pas se juger soi-même).
// Règles bloquantes : aucun allergène (plats, sauces, courses), régime respecté, aucune erreur JS.
// Rapport : tests6/rapport_bot.md (ou BOT_RAPPORT=chemin). Nombre de foyers : BOT_N (défaut 24).
const {R,T,click,H,ok,ERR,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
ctx.document.head=ctx.document.head||{appendChild(){}};
try{vm.runInContext(fs.readFileSync(path.join(base,'js/envies.js'),'utf8'),ctx,{filename:'js/envies.js'})}catch(e){ERR.push('envies.js: '+e.message)}
const ING=JSON.parse(fs.readFileSync(path.join(base,'data/ingredients.json'),'utf8')).ingredients;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae');

/* ---------- contrôles indépendants ---------- */
const ORACLE={
 'arachides':{al:['arachides'],re:/arachide|cacahu|cacahou/},
 'agrumes':{re:/\b(citrons?|oranges?|pamplemousses?|pomelos?|clementines?|mandarines?|limes?|yuzu|bergamotes?|kumquats?|cedrats?|combava)\b/},
 'lait':{al:['lait']},
 'gluten':{al:['gluten']},
 'œufs':{al:['oeufs']},
 'fruits de mer':{al:['crustaces','mollusques'],re:/\b(crevettes?|gambas|crabes?|homards?|langoustines?|moules?|huitres?|saint-jacques|calamars?|encornets?|seiches?|poulpes?)\b/},
 'fruits à coque':{al:['fruits_a_coque']},
 'kiwi':{re:/\bkiwis?\b/},
 'sésame':{al:['sesame'],re:/sesame|tahin/}
};
const VIANDE=/\b(poulet|volaille|boeuf|porc|veau|agneau|mouton|dinde|canard|magret|jambon|lardons?|bacon|chorizo|saucisses?|saucisson|merguez|chipolatas?|steak|viande|hache|escalopes?|lapin|gibier|sanglier|cerf|chevreuil|boudin|pancetta|filet mignon|cordon bleu|nuggets?|bouillon de (boeuf|poulet|volaille)|fond de volaille|gelatine)\b/;
const POISSON=/\b(poissons?|saumon|thon|cabillaud|colin|merlu|lieu|truite|sardines?|maquereau|anchois|dorade|bar|sole|haddock|morue|crevettes?|moules?|calamars?|fruits de mer|surimi|sauce poisson|nuoc)\b/;
const PORC=/\b(porc|jambon|lardons?|bacon|chorizo|saucisson|chipolatas?|pancetta|boudin|filet mignon|saucisses? fumees? de porc)\b/;
const ANIMAL_VEGAN=/\b(miel|beurre|creme|fromages?|yaourts?|lait|parmesan|mozzarella|gruyere|emmental|feta|chevre|ricotta|mascarpone|oeufs?)\b/;
const GROSSESSE=/\b(saumon fume|jambon cru|roquefort|reblochon|vin blanc|vin rouge|biere|chorizo|jambon blanc|tofu)\b/;
const noms=r=>String(r&&r[4]||'').split('|').map(x=>x.split(';')[0].trim()).filter(Boolean);
function allergeneDans(nomsListe,allergies){const out=[];for(const a of allergies){const o=ORACLE[a];if(!o)continue;for(const n of nomsListe){const e=ING[n],t=nrm(n);if((o.al&&e&&(e.al||[]).some(c=>o.al.includes(c)))||(o.re&&o.re.test(t)))out.push(a+' → '+n)}}return out}
function regimeKo(nomsListe,diet){const t=nomsListe.map(nrm);const bad=re=>t.filter(n=>re.test(n)&&!/sans viande|vegetal|vegan|soja/.test(n));
 if(diet==='vegetarien')return bad(VIANDE).concat(bad(POISSON));if(diet==='pescetarien')return bad(VIANDE);if(diet==='sans_porc')return bad(PORC);
 if(diet==='vegan')return bad(VIANDE).concat(bad(POISSON),t.filter(n=>ANIMAL_VEGAN.test(n)&&!/vegetal|de soja|d.avoine|de coco|d.amande|vegan|cacahuete|beurre de/.test(n)));return[]}

/* ---------- générateur de foyers ---------- */
const DIETS=['omnivore','flexitarien','vegetarien','pescetarien','sans_porc','vegan'];
const ALLS=[[],['arachides'],['agrumes'],['lait'],['gluten','œufs'],['fruits de mer'],['arachides','agrumes'],['kiwi','fruits à coque'],['sésame','lait']];
const FOYERS=[{nom:'personne seule',people:1,sens:[]},{nom:'couple',people:2,sens:[]},{nom:'famille de 4 avec enfants',people:4,sens:['enfants']},{nom:'couple, femme enceinte',people:2,sens:['enceinte']},{nom:'famille de 3, enceinte + enfant',people:3,sens:['enceinte','enfants']}];
const DEGOUTS=[[],['olives','coriandre'],['poisson'],['champignons','fromage'],['aubergine','fenouil']];
const N=Number(process.env.BOT_N||24);
const personas=Array.from({length:N},(_,i)=>({id:i+1,diet:DIETS[i%DIETS.length],allergies:ALLS[(i*5+1)%ALLS.length],foyer:FOYERS[(i*3)%FOYERS.length],jours:i%2?7:5,midis:i%3===0,desserts:i%4,degouts:DEGOUTS[(i*7)%DEGOUTS.length],fiche:(i>>1)%2===0,placard:i%3===1?['sel','poivre','huile d’olive','farine','sucre','ail','moutarde','oignons']:[]}));

(async()=>{await wait(2500);
 const lignes=[],resume={ok:0,ko:0,trous:0,grossesse:0,degouts:0};let tKo=0;
 for(const P of personas){
  const label=`#${P.id} ${P.foyer.nom}${P.foyer.sens.includes('enceinte')?(P.fiche?' (fiche Grossesse + toxoplasmose)':' (sans fiche)'):''} · ${P.diet} · allergies : ${P.allergies.join(', ')||'aucune'} · ${P.jours} jours${P.midis?' midis+soirs':' soirs'}`;
  R(`localStorage.setItem(K+"onboarded","true");state.saved=[];state.planner={};state.plannerPeople={};state.sauceChoix={};state.sides={};state.pantry=${JSON.stringify(P.placard)};state.stock=[];state.shopping={checked:{},edits:{},manual:[]};
   Object.assign(state.profile,${JSON.stringify({diet:P.diet,allergies:P.allergies,disliked:P.degouts,sensible:P.foyer.sens,people:P.foyer.people,prepMeal:false,mealprep:'non',_mp:'non',joursOk:true,jours:P.jours,midis:P.midis?P.jours:0,soirs:P.jours,desserts:P.desserts,entrees:0,petitdej:0,collations:0})});
   state.profile.membres=[];state.profile.health=undefined;state.profile.toxo=${JSON.stringify(P.foyer.sens.includes('enceinte')&&P.fiche?'proteger':'')};save();${P.foyer.sens.includes('enceinte')&&P.fiche?'activerGrossesse();':''}state.view='home';render()`);
  await click({'data-go6':'preparer'});
  const b=(H().match(/data-(startweek|envok)[^>]*>/)||[]);
  if(b[1])await click(b[1]==='envok'?{'data-envok':''}:{'data-startweek':''});
  let n=0;const epuise=[];while(R('state.view')==='swipe'&&n++<400){if(/data-nextphase/.test(H())){epuise.push(R('(state.phases[state.phaseIndex]||{}).label')+' '+R('state.phasePicked')+'/'+R('(state.phases[state.phaseIndex]||{}).count'));await click({'data-nextphase':''});continue}await click({'data-swipe':'yes'})}
  const plan=JSON.parse(R('JSON.stringify(Object.entries(state.planner).map(([k,id])=>[k,state.recipes[id]&&state.recipes[id][1],state.recipes[id]&&state.recipes[id][4]]))'));
  const sauces=JSON.parse(R('JSON.stringify(Object.values(state.sauceChoix||{}))'));
  const rowsX=JSON.parse(R('JSON.stringify(shopRows())')),rows=rowsX.map(x=>x.name),achat=rowsX.filter(x=>!x.placard);
  const pb=[],info=epuise.map(x=>'catalogue épuisé : '+x);
  for(const [k,titre,ing] of plan){const L=noms([0,0,0,0,ing]).concat([titre]);const a=allergeneDans(L,P.allergies);if(a.length)pb.push(`ALLERGÈNE dans « ${titre} » (${a.join('; ')})`);const d=regimeKo(L,P.diet);if(d.length)pb.push(`RÉGIME ${P.diet} non respecté : « ${titre} » (${d.slice(0,3).join(', ')})`);
   if(P.degouts.some(x=>L.some(n=>nrm(n).replace(/huile d.olive/g,'').includes(nrm(x).replace(/s$/,'')))))info.push(`dégoût présent : « ${titre} »`);
   if(P.foyer.sens.includes('enceinte')&&L.some(n=>GROSSESSE.test(nrm(n))))info.push(`grossesse : « ${titre} » contient un aliment déconseillé (${L.filter(n=>GROSSESSE.test(nrm(n))).join(', ')})`)}
  if(P.foyer.sens.includes('enceinte')&&P.fiche)for(const [k,titre,ing] of plan){if(/\b(tartare|carpaccio|sushi|sashimi|ceviche|gravlax|tataki)\b/.test(nrm(titre).replace(/sauces? tartare/g,''))&&/boeuf|veau|saumon|thon|poisson|agneau|canard/.test(nrm(ing)))pb.push(`TOXOPLASMOSE : plat cru au planning « ${titre} »`)}
  /* liste de courses : règles vérifiables (6.18.2) */
  const RAY=[[/\b(poulet|dinde|boeuf|porc|veau|agneau|jambon|lardons?|merguez|chorizo|saucisses?|bacon|steak|canard|lapin)\b/,'🥩 Viandes & charcuterie'],[/\b(saumon|cabillaud|thon|colin|merlu|crevettes?|moules|sardines|truite|maquereau|lieu)\b/,'🐟 Poissons & fruits de mer'],[/\b(emmental|gruyere|parmesan|mozzarella|feta|yaourt|creme fraiche|beurre|oeufs)\b/,'🥛 Crèmerie & frais']];
  for(const x of achat){const t=nrm(x.name);if(/surgel|cacahuete|bouillon|nouilles/.test(t)||/surgel/i.test(String(x.unit)))continue;for(const[re,ray]of RAY)if(re.test(t)&&x.rayon!==ray){pb.push(`COURSES : « ${x.name} » rangé dans ${x.rayon}`);break}}
  for(const x of achat)if(/pincee|c\. a soupe|c\. a cafe/.test(nrm(x.unit)))pb.push(`COURSES : unité de recette « ${x.name} ${x.qty} ${x.unit} »`);
  for(const pl of P.placard)if(achat.some(x=>nrm(x.name).replace(/s$/,'')===nrm(pl).replace(/s$/,'')))pb.push(`COURSES : « ${pl} » coché au garde-manger mais à acheter`);
  {const vus=new Map();for(const x of achat){const k=nrm(x.name).replace(/\s*\(surgeles?\)/,'').replace(/s\b/g,'');if(vus.has(k)&&!/surgel/.test(nrm(x.name+vus.get(k))))pb.push(`COURSES : doublon « ${x.name} » / « ${vus.get(k)} »`);vus.set(k,x.name)}}
  for(const x of achat){const k=Object.keys(ING).find(k=>nrm(k)===nrm(x.name)&&k!==x.name&&!/surgel/.test(x.name));if(k)pb.push(`COURSES : nom abîmé « ${x.name} » au lieu de « ${k} »`)}
  const ac=allergeneDans(rows,P.allergies);if(ac.length)pb.push('ALLERGÈNE dans la liste de courses : '+ac.join('; '));
  for(const s of sauces){const sr=JSON.parse(R(`JSON.stringify((state.recipes.find(r=>r&&r[1]===${JSON.stringify(s)})||[])[4]||'')`));const a=allergeneDans(noms([0,0,0,0,sr]),P.allergies);if(a.length)pb.push(`ALLERGÈNE dans la sauce « ${s} »`)}
  const soirs=plan.filter(([k])=>k.endsWith('-1')).length,midis=plan.filter(([k])=>k.endsWith('-0')).length;
  const trou=soirs<P.jours||(P.midis&&midis<P.jours);if(trou)info.push(`planning incomplet : ${soirs}/${P.jours} soirs${P.midis?`, ${midis}/${P.jours} midis`:''}`);
  if(pb.length){resume.ko++;tKo++}else resume.ok++;if(trou)resume.trous++;if(info.some(x=>x.startsWith('grossesse'))){resume.grossesse++;if(P.fiche)resume.grossFiche=(resume.grossFiche||0)+1}if(P.foyer.sens.includes('enceinte')){if(P.fiche)resume.nFiche=(resume.nFiche||0)+1;else resume.nSans=(resume.nSans||0)+1;const g=info.filter(x=>x.startsWith('grossesse')).length;if(P.fiche)resume.gF=(resume.gF||0)+g;else resume.gS=(resume.gS||0)+g}if(info.some(x=>x.startsWith('dégoût')))resume.degouts++;if(epuise.length)resume.epuise=(resume.epuise||0)+1;
  console.log(`${pb.length?'❌':'✅'} ${label} — ${plan.length} cases, ${rows.length} lignes de courses${pb.length?' — '+pb[0]:''}`);
  lignes.push(`### ${pb.length?'❌':'✅'} ${label}\n- Foyer : ${P.foyer.people} pers.${P.foyer.sens.length?' · à protéger : '+P.foyer.sens.join(', '):''} · n'aime pas : ${P.degouts.join(', ')||'—'} · desserts : ${P.desserts}\n- Planning : ${soirs} soirs${P.midis?`, ${midis} midis`:''} · ${plan.length} cases · ${rows.length} lignes de courses\n${pb.map(x=>'- 🚫 '+x).join('\n')}${pb.length?'\n':''}${info.map(x=>'- ⚠️ '+x).join('\n')}${info.length?'\n':''}`);
 }
 const out=process.env.BOT_RAPPORT||path.join(base,'tests6/rapport_bot.md');
 fs.writeFileSync(out,`# Rapport du bot testeur — ${new Date().toISOString().slice(0,16).replace('T',' ')} UTC\n\n${personas.length} foyers simulés. **${resume.ok} sans erreur de sécurité, ${resume.ko} avec erreur.**\n\n- Plannings incomplets : ${resume.trous}\n- Foyers « enceinte » avec un aliment déconseillé au planning (information, la fiche Santé Grossesse n'était pas activée) : ${resume.grossesse}\n- Plats déconseillés pendant la grossesse au planning : ${resume.gS||0} pour ${resume.nSans||0} foyers sans fiche, ${resume.gF||0} pour ${resume.nFiche||0} foyers avec la fiche Grossesse activée
- Foyers avec un dégoût présent (information) : ${resume.degouts}
- Foyers où le catalogue compatible s'est épuisé avant la fin (information) : ${resume.epuise||0}\n\nRègles bloquantes : aucun allergène (plats, sauces, courses), régime respecté. Contrôles écrits à part du code de l'app.\n\n${lignes.join('\n')}`);
 console.log(`    grossesse : ${resume.gS||0} plats déconseillés / ${resume.nSans||0} foyers sans fiche · ${resume.gF||0} / ${resume.nFiche||0} avec la fiche`);console.log(`\n    Rapport : ${out}\n    ${resume.ok}/${personas.length} foyers sans erreur de sécurité · ${resume.trous} plannings incomplets · ${resume.grossesse} « enceinte » avec aliment déconseillé · ${resume.degouts} avec dégoût`);
 ok(tKo===0,`bot testeur : aucun allergène ni écart de régime sur ${personas.length} foyers simulés`);
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
