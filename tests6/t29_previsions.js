// 7.2.0 : Daily note sa prévision avant chaque oui/non (prévoir puis vérifier) + réglages versionnés (data/moteur.json)
const {R,ok,ERR,click,store,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
ctx.MutationObserver=ctx.MutationObserver||function(){return{observe(){},disconnect(){}}};ctx.crypto=ctx.crypto||{randomUUID:()=>require('crypto').randomUUID()};
ctx.document.visibilityState='visible';ctx.document.head=ctx.document.head||{appendChild(){}};
for(const f of ['js/envies.js','js/gout.js','js/journal.js']){try{vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f})}catch(e){ERR.push(f+': '+e.message)}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(2500);
 const J=JSON.parse(fs.readFileSync(path.join(base,'data/moteur.json'),'utf8'));
 ok(R('SRGout.version()')===J.version&&/^gout-/.test(J.version),'version du moteur lue dans data/moteur.json ('+R('SRGout.version()')+')');
 // chaque réglage du fichier = valeur par défaut du code : le moteur range les cartes exactement comme avant
 const src=fs.readFileSync(path.join(base,'js/gout.js'),'utf8'),def={};for(const m of src.matchAll(/PRM\('([a-z_]+)',([0-9.\-]+)\)/g))def[m[1]]=Number(m[2]);
 const diff=Object.keys(J.parametres).filter(k=>def[k]!==J.parametres[k]);
 ok(Object.keys(def).length>=9&&!diff.length,'les '+Object.keys(def).length+' réglages du fichier = valeurs du moteur d’avant'+(diff.length?' (différent : '+diff.join(', ')+')':''));
 ok(Object.keys(def).every(k=>J.explications&&J.explications[k]),'chaque réglage est expliqué en français dans le fichier');
 ok(fs.existsSync(path.join(base,'archives/moteur/moteur-'+J.version+'.json')),'copie de la version gardée dans archives/moteur/ (retour en arrière)');
 // prévision
 R("SRGout._reset()");
 const P=JSON.parse(R("JSON.stringify(state.recipes.filter(r=>r&&allowedBase(r)&&searchType(r)==='meal').slice(0,40).map(r=>[r[1],SRGout.prevoir(r)]))"));
 ok(P.length===40&&P.every(([t,x])=>x.p>0&&x.p<1&&typeof x.s==='number'),'prévision entre 0 et 1 pour chaque plat');
 ok(P.every(([t,x])=>Math.abs(x.p-1/(1+Math.exp(-(J.parametres.calibration_a*x.s+J.parametres.calibration_b))))<0.002),'prévision = calibration du fichier appliquée au score');
 const t0=R("(state.recipes.find(r=>r&&allowedBase(r)&&searchType(r)==='meal'&&SRGout.traits(r).includes('p:poisson'))||[])[1]");
 ok(R(`SRGout.decouverte(state.recipes.find(r=>r&&r[1]===${JSON.stringify(t0)}))`)===1,'nouvel utilisateur : un plat de poisson jamais vu = découverte');
 R(`(()=>{const r=state.recipes.find(x=>x&&x[1]===${JSON.stringify(t0)});SRGout.episode(r,1,'swipe',true)})()`);
 ok(R(`SRGout.decouverte(state.recipes.find(r=>r&&r[1]===${JSON.stringify(t0)}))`)===0,'le même plat, une fois vu, n’est plus une découverte');
 // prévoir AVANT d'apprendre, puis le journal l'envoie avec le geste
 store.deliswipe_stats_ok='1';store.deliswipe_journal_file='[]';
 R("Object.assign(state.week,{midMeals:0,eveMeals:3,petitdej:0,collations:0,entrees:0,desserts:0,detox:0,energy:0,potage:0,potageMid:0,antigaspi:0});state.saved=[];startWeek();state.phaseIndex=state.phases.findIndex(p=>p.type==='meal');loadPhase();state.view='swipe';render()");
 const avant=JSON.parse(R("JSON.stringify(SRGout.prevoir(state.deck[state.deckIndex]))")),titre=R("state.deck[state.deckIndex][1]");
 await click({'data-swipe':'no'});await wait(50);
 let L=JSON.parse(store.deliswipe_journal_file||'[]');let e=L.filter(x=>x.t==='non').pop();
 ok(e&&e.p===titre,'le refus est noté dans le journal');
 ok(e&&e.x&&e.x.p===avant.p&&e.x.s===avant.s,'avec la prévision faite AVANT que Daily apprenne du refus (p='+(e&&e.x&&e.x.p)+')');
 ok(e&&e.m===J.version,'avec la version du moteur ('+(e&&e.m)+')');
 ok(e&&JSON.stringify(e.x).length<=300,'ligne assez courte pour le serveur (≤ 300 caractères)');
 const t2=R("state.deck[state.deckIndex][1]");await click({'data-swipe':'yes'});await wait(50);
 L=JSON.parse(store.deliswipe_journal_file||'[]');e=L.filter(x=>x.t==='oui').pop();
 ok(e&&e.p===t2&&e.x&&typeof e.x.p==='number','le « oui » porte aussi sa prévision');
 // sans accord : rien n'est noté
 store.deliswipe_stats_ok='0';store.deliswipe_journal_file='[]';await click({'data-swipe':'no'});await wait(50);
 ok(JSON.parse(store.deliswipe_journal_file||'[]').length===0,'sans accord « statistiques », rien n’est noté');
 ok(!JSON.stringify(L).match(/allerg|enceinte|grossesse|sante/i),'aucune allergie ni santé dans le journal');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
 process.exit(process.exitCode||0)
})();
