// 7.4.0 : étape 4 — associations collectives (« les familles qui gardent X gardent aussi Y »), calcul de nuit, dernier résultat gardé
const {R,ok,ERR,store,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
ctx.MutationObserver=ctx.MutationObserver||function(){return{observe(){},disconnect(){}}};ctx.document.head=ctx.document.head||{appendChild(){}};
for(const f of ['js/envies.js','js/gout.js','js/collectif.js']){try{vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f})}catch(e){ERR.push(f+': '+e.message)}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const J=JSON.parse(fs.readFileSync(path.join(base,'data/moteur.json'),'utf8'));
(async()=>{await wait(2500);
 ok(R('SRGout.version()')===J.version&&J.parametres.poids_collectif>0,'moteur '+J.version+' : associations collectives allumées');
 const SQL=fs.readFileSync(path.join(base,'tools/supabase/collectif_associations.sql'),'utf8');
 ok(/min_familles integer default 5/.test(SQL)&&/having count\(\*\) >= min_familles/.test(SQL),'serveur : une association n’est publiée qu’à partir de 5 familles');
 ok(!/allerg|sante|enceinte|diet|regime/i.test(SQL.replace(/^--.*$/gm,'')),'serveur : aucun champ allergie, santé ni régime dans le calcul');
 ok(/cron\.schedule\('collectif_associations'/.test(SQL),'serveur : calcul programmé chaque nuit');
 R("SRGout._reset()");
 const MEALS="state.recipes.filter(r=>r&&allowedBase(r)&&searchType(r)==='meal')";
 const [A,B,C]=JSON.parse(R(`JSON.stringify(${MEALS}.slice(100,103).map(r=>r[1]))`));
 const sc=t=>R(`SRGout.score(state.recipes.find(r=>r&&r[1]===${JSON.stringify(t)}))`);
 ok(R(`SRGout.bonusCollectif(state.recipes.find(r=>r&&r[1]===${JSON.stringify(B)}))`)===0,'sans données du serveur (première visite, hors connexion) : aucun effet, aucune erreur');
 store.deliswipe_associations=JSON.stringify({_recu:Date.now(),familles:40,paires:{[A]:[[B,2.5,12],[C,1.3,5]]}});
 const b0=sc(B);R(`SRGout.memoire().gardes=[${JSON.stringify(A)}]`);const b1=sc(B),c1=R(`SRGout.bonusCollectif(state.recipes.find(r=>r&&r[1]===${JSON.stringify(C)}))`);
 ok(b1>b0,`la famille a gardé « ${A} » : « ${B} » (gardé avec lui par 12 familles) remonte (+${(b1-b0).toFixed(2)})`);
 ok(c1>0&&c1<b1-b0,'une association plus faible (5 familles, lien moins fort) compte moins (+'+c1.toFixed(2)+')');
 store.deliswipe_associations=JSON.stringify({_recu:Date.now(),paires:{[A]:[[B,500,999]]}});R(`SRGout.memoire().gardes=[${JSON.stringify(A)},'x']`);
 ok(R(`SRGout.bonusCollectif(state.recipes.find(r=>r&&r[1]===${JSON.stringify(B)}))`)<=J.parametres.poids_collectif+1e-9,'plafonné : le collectif oriente, les goûts de la famille décident');
 R("SRGout.reglages().parametres.poids_collectif=0");ok(R(`SRGout.bonusCollectif(state.recipes.find(r=>r&&r[1]===${JSON.stringify(B)}))`)===0,'réglage à 0 (ou ancien fichier) : éteint');R("SRGout.reglages().parametres.poids_collectif="+J.parametres.poids_collectif);
 const V0=JSON.parse(fs.readFileSync(path.join(base,'archives/moteur/moteur-gout-7.3.0.json'),'utf8')).parametres;
 ok(!('poids_collectif' in V0)&&/PRM\('poids_collectif',0\)/.test(fs.readFileSync(path.join(base,'js/gout.js'),'utf8')),'retour à la 7.3.0 : le réglage absent vaut 0 (éteint)');
 // sécurité : une association vers un plat interdit ne le fait jamais revenir
 const poisson=R(`(${MEALS}.find(r=>/saumon|cabillaud/i.test(r[1]))||[])[1]`);
 store.deliswipe_associations=JSON.stringify({_recu:Date.now(),paires:{[A]:[[poisson,9,50]]}});R(`SRGout.memoire().gardes=[${JSON.stringify(A)},'y']`);
 R("state.profile.allergies=['poisson'];save()");
 const dans=R(`Object.assign(state.week,{midMeals:0,eveMeals:7,petitdej:0,collations:0,entrees:0,desserts:0,detox:0,energy:0,potage:0,potageMid:0,antigaspi:0,envies:[]});state.saved=[];startWeek();state.phaseIndex=state.phases.findIndex(p=>p.type==='meal');loadPhase();state.deck.some(r=>r[1]===${JSON.stringify(poisson)}||allergyHit(r))`);
 ok(poisson&&dans===false,'allergie au poisson : « '+poisson+' » reste exclu malgré une association très forte');
 R("state.profile.allergies=[];save()");
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
 process.exit(process.exitCode||0)
})();
