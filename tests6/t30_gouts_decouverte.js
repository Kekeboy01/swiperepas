// 7.3.0 : étape 2 (caractéristiques des plats : croustillant, fromagé, copieux…) + étape 3 (découverte ~3 cartes sur 10, invisible)
const {R,ok,ERR,H,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
ctx.MutationObserver=ctx.MutationObserver||function(){return{observe(){},disconnect(){}}};ctx.document.head=ctx.document.head||{appendChild(){}};
for(const f of ['js/envies.js','js/gout.js']){try{vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f})}catch(e){ERR.push(f+': '+e.message)}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const J=JSON.parse(fs.readFileSync(path.join(base,'data/moteur.json'),'utf8'));
(async()=>{await wait(2500);
 ok(R('SRGout.version()')===J.version&&J.parametres.part_decouverte===0.3,'moteur '+J.version+' : découverte réglée à 3 cartes sur 10');
 R("SRGout._reset()");
 const MEALS="state.recipes.filter(r=>r&&allowedBase(r)&&searchType(r)==='meal')";
 // 1. caractéristiques
 const pane=R(`(${MEALS}.find(r=>/pané|panée|nuggets/i.test(r[1]))||[])[1]`);
 ok(pane&&R(`SRGout.caracteristiques(state.recipes.find(r=>r&&r[1]===${JSON.stringify(pane)})).includes('g:croustillant')`),'« '+pane+' » : croustillant');
 const fro=R(`(${MEALS}.find(r=>/raclette|tartiflette/i.test(r[1]))||[])[1]`);
 ok(fro&&R(`(c=>c.includes('g:fromage')&&c.includes('g:fondant'))(SRGout.caracteristiques(state.recipes.find(r=>r&&r[1]===${JSON.stringify(fro)})))`),'« '+fro+' » : fromagé et fondant');
 const D=JSON.parse(fs.readFileSync(path.join(base,'data/desire.json'),'utf8')).p;const tl=Object.keys(D).find(t=>/\blight:[6-9]/.test(D[t])&&R(`!!${MEALS}.find(r=>r[1]===${JSON.stringify(t)})`));
 ok(tl&&R(`SRGout.caracteristiques(state.recipes.find(r=>r&&r[1]===${JSON.stringify(tl)})).includes('g:leger')`),'étiquette du Desire Engine (PC) reprise : « '+tl+' » léger');
 const part=R(`(L=>L.filter(r=>SRGout.caracteristiques(r).length).length/L.length)(${MEALS})`);
 ok(part>0.5,'plus de la moitié des plats ont au moins une caractéristique ('+Math.round(part*100)+' %)');
 // 2. retrouver un goût dans des plats jamais vus : on garde du croustillant (porc, poisson, bœuf…), on refuse du non-croustillant
 const pr=k=>`SRGout.traits(r).includes('p:${k}')`,cr="SRGout.caracteristiques(r).includes('g:croustillant')";
 const essai=JSON.parse(R(`JSON.stringify((()=>{const L=${MEALS};const A=L.filter(r=>${pr('poulet')}&&${cr}).sort((x,y)=>SRGout.score(x)-SRGout.score(y)),a=A[Math.floor(A.length/2)],b=L.filter(r=>${pr('poulet')}&&!${cr}&&!SRGout.traits(r).includes('t:pane')).slice(-1)[0];return [a&&a[1],b&&b[1]]})())`));
 ok(essai[0]&&essai[1],'deux plats de poulet jamais vus : « '+essai[0]+' » (croustillant) et « '+essai[1]+' »');
 R(`(()=>{const L=${MEALS}.filter(r=>!${pr('poulet')});const oui=L.filter(r=>${cr}).slice(0,4),non=L.filter(r=>!${cr}).filter((r,i)=>i%7===0).slice(0,4);
   oui.forEach(r=>SRGout.episode(r,1,'swipe',false));non.forEach(r=>SRGout.episode(r,-0.6,'swipe',false));const W=SRGout.moment().w;for(const k in W)delete W[k]})()`);   // on regarde la mémoire longue (la série du moment est remise à zéro)
 ok(R("SRGout.memoire().w['g:croustillant']")>0,'Daily a appris « croustillant » ('+R("SRGout.memoire().w['g:croustillant']").toFixed(2)+')');
 // ce que les caractéristiques apportent à deux plats de poulet jamais vus (le reste du score est identique dans les deux cas)
 const sc=t=>R(`SRGout.score(state.recipes.find(r=>r&&r[1]===${JSON.stringify(t)}))`);
 const a1=sc(essai[0]),b1=sc(essai[1]);R("SRGout.reglages().parametres.poids_caracteristiques=0");const a0=sc(essai[0]),b0=sc(essai[1]);R("SRGout.reglages().parametres.poids_caracteristiques="+J.parametres.poids_caracteristiques);
 ok(a1-a0>0.1&&a1-a0>b1-b0,`le poulet croustillant jamais vu gagne grâce à ce que la famille aime (+${(a1-a0).toFixed(2)}, l’autre ${(b1-b0>=0?'+':'')+(b1-b0).toFixed(2)})`);
 // 3. découverte ~3 sur 10 chez une famille qui a déjà beaucoup swipé
 R("SRGout._reset()");
 R(`(()=>{const L=${MEALS};for(let i=0;i<L.length&&i<1400;i+=9){const r=L[i];SRGout.episode(r,(i%4)?1:-0.6,'swipe',false)}})()`);
 const deck=()=>JSON.parse(R("Object.assign(state.week,{midMeals:0,eveMeals:7,petitdej:0,collations:0,entrees:0,desserts:0,detox:0,energy:0,potage:0,potageMid:0,antigaspi:0,envies:[]});state.saved=[];startWeek();state.phaseIndex=state.phases.findIndex(p=>p.type==='meal');loadPhase();JSON.stringify(state.deck.slice(0,30).map(r=>[SRGout.decouverte(r),allowed(r)?1:0,r[1]]))"));
 const d1=deck(),p1=d1.filter(x=>x[0]).length/d1.length;
 R("SRGout.reglages().parametres.part_decouverte=0");const d0=deck(),p0=d0.filter(x=>x[0]).length/d0.length;R("SRGout.reglages().parametres.part_decouverte=0.3");
 console.log('   découvertes dans les 30 premières cartes : '+Math.round(p1*100)+' % (sans quota : '+Math.round(p0*100)+' %)');
 ok(p1>=0.2&&p1<=0.45,'environ 3 cartes sur 10 sont des découvertes ('+Math.round(p1*100)+' %)');
 const fen=[0,10,20].map(i=>d1.slice(i,i+10).filter(x=>x[0]).length);
 ok(fen.every(n=>n>=2&&n<=4),'dans chaque série de 10 cartes : 2 à 4 découvertes ('+fen.join(', ')+')');
 ok(d1.every(x=>x[1]),'découverte ou pas, chaque carte respecte allergies, régime, matériel');
 // 4. invisible
 R("state.view='swipe';render()");ok(!/découverte|nouveauté|expérience|jamais goûté/i.test(H()),'rien à l’écran ne dit qu’un plat est une découverte');
 // 5. sécurité : allergie + régime avec quota de découverte
 R("state.profile.allergies=['poisson','lait'];state.profile.diet='vegetarien';save()");
 const ds=deck();const mauvais=R(`JSON.stringify(state.deck.filter(r=>allergyHit(r)||!dietOk(r)).map(r=>r[1]).slice(0,3))`);
 ok(ds.length>0&&mauvais==='[]','allergies poisson + lait et végétarien : aucun plat interdit dans le paquet, quota de découverte compris '+(mauvais!=='[]'?mauvais:''));
 R("state.profile.allergies=[];state.profile.diet='';save()");
 // 6. retour en arrière : avec le fichier 7.2.0, ni quota ni caractéristiques (même les goûts déjà appris sur le téléphone)
 const V0=JSON.parse(fs.readFileSync(path.join(base,'archives/moteur/moteur-gout-7.2.0.json'),'utf8'));
 const cur=JSON.stringify(J.parametres);R(`(()=>{const c=SRGout.reglages();c.parametres=${JSON.stringify(V0.parametres)}})()`);
 R("SRGout.memoire().w['g:croustillant']=5;SRGout.memoire().w['g:fromage']=-5");
 const memes=R(`(()=>{const L=${MEALS}.slice(0,300),a=L.map(r=>SRGout.score(r));const W=SRGout.memoire().w,sv={};for(const k in W)if(k.startsWith('g:')){sv[k]=W[k];delete W[k]}const b=L.map(r=>SRGout.score(r));Object.assign(W,sv);return a.every((x,i)=>Math.abs(x-b[i])<1e-9)})()`);
 ok(memes,'avec l’ancien fichier de réglages, les caractéristiques apprises ne comptent plus');
 const dr=deck(),pr0=dr.filter(x=>x[0]).length/dr.length;console.log('   ancien fichier : '+Math.round(pr0*100)+' % de découvertes (sans quota)');
 R(`(()=>{const c=SRGout.reglages();c.parametres=${cur}})()`);
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
 process.exit(process.exitCode||0)
})();
