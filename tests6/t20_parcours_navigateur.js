// 6.16.1 : parcours complet dans un vrai navigateur (téléphone simulé). Hors action GitHub (il faut Chromium + Playwright).
// Lancer depuis la racine : python3 -m http.server 8765 &  puis  node tests6/t20_parcours_navigateur.js
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['Pixel 7']});const p=await ctx.newPage();const errs=[],cons=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/supabase|Failed to load resource|ERR_/.test(m.text()))cons.push(m.text())});
const log=(...a)=>console.log(...a);const ev=f=>p.evaluate(f);
await p.goto('http://localhost:8765/');await p.waitForFunction(()=>typeof state!=='undefined'&&state.recipes.length>100&&window.SRJeuDaily&&SRJeuDaily.pret(),null,{timeout:40000});
log('1 accueil vue =',await ev(()=>state.view));
// présentation : clique les vrais boutons
for(let k=0;k<30;k++){const v=await ev(()=>state.view);if(v!=='daily'||await ev(()=>!!state.demoJeu))break;
 const f=await p.$('[data-dfinish]');if(f){await f.click();await p.waitForTimeout(300);continue}
 // choisir quelque chose si étape à choix
 const pick=await p.$('[data-dpick]');const nxt=await p.$('[data-dnext]');if(pick&&k%2===0){await pick.click().catch(()=>{});await p.waitForTimeout(150)}
 if(nxt){await nxt.click();await p.waitForTimeout(200)}else break}
log('2 jeu démo =',await ev(()=>!!state.demoJeu),await ev(()=>SRJeuDaily._plats()&&SRJeuDaily._plats().k));
const cdp=await ctx.newCDPSession(p);
for(let k=0;k<12;k++){const c=await p.$('[data-jpcarte]');if(!c)break;const bb=await c.boundingBox();const x=bb.x+bb.width/2,y=bb.y+bb.height/2,dx=(k%3?160:-160);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/8,y}]});await p.waitForTimeout(12)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(350)}
log('3 fin du jeu =',await ev(()=>SRJeuDaily._plats().fini),'score',await ev(()=>SRJeuDaily._plats().score));
await p.click('[data-ddemofin]');await p.waitForTimeout(400);log('4 après C’est parti vue =',await ev(()=>state.view),'onboarded',await ev(()=>localStorage.getItem('sr517_onboarded')));
// profil : journée complète, kcal, budget, dégoûts
await ev(()=>{Object.assign(state.profile,{petitdej:7,collations:5,entrees:3,kcalJour:2000,budget:'petit',disliked:['fromage'],allergies:['arachides'],equipment:['four','plaques']});save();
 Object.assign(state.week,{midMeals:5,eveMeals:5,petitdej:7,collations:5,entrees:3,desserts:2,detox:0,energy:0,potage:2,potageMid:0,antigaspi:0,time:30});state.saved=[];startWeek()});
await p.waitForTimeout(300);log('5 phases =',await ev(()=>state.phases.map(x=>x.type+':'+x.count).join(' ')));
log('   bannière stats visible sur le swipe :',!!(await p.$('.accord7')));const ac=await p.$('[data-accord="oui"]');if(ac){await ac.click();await p.waitForTimeout(200)}
let guard=0;while(guard++<200){const v=await ev(()=>state.view);if(v!=='swipe')break;const y=await p.$('[data-swipe="yes"]');const nx=await p.$('[data-nextphase]');if(y)await y.click();else if(nx)await nx.click();else break;await p.waitForTimeout(60)}
log('   gardés extras',await ev(()=>state.saved.filter(x=>x.type!=='meal').map(x=>x.type+':'+state.recipes[x.id][1].slice(0,18)+':'+kcalOf(state.recipes[x.id])+'x'+x.rep).join(' | ')));log('6 après swipe vue =',await ev(()=>state.view),'gardés',await ev(()=>state.saved.length));
await ev(()=>{state.manualPlanning=false;autoPlan();state.view='planning';render()});await p.waitForTimeout(300);
const pl=await ev(()=>{const P=state.planner,c={};for(const k in P){const s=k.split('-')[1];c[s]=(c[s]||0)+1}return c});log('7 planning par créneau',JSON.stringify(pl));
const bad=await ev(()=>Object.values(state.planner).map(i=>state.recipes[i]).filter(r=>r&&(dislikeHit(r).length||allergyHit(r))).map(r=>r[1]));log('8 plats avec fromage/arachides au planning :',bad.length,bad.slice(0,3));
const jl=await ev(()=>typeof journeeLigne==='function'?journeeLigne(0).replace(/<[^>]+>/g,''):'');log('9 journée lundi :',jl.slice(0,120));log('   semaine',await ev(()=>[0,1,2,3,4,5,6].map(d=>kcalJour(d).t).join(' ')));log('   lundi',await ev(()=>Object.entries(state.planner).filter(([k])=>k.startsWith('0-')).map(([k,i])=>k+' '+state.recipes[i][1]+' '+(nutri(state.recipes[i],1)||{}).kcal).join(' | ')),'kcalMaxRepas',await ev(()=>kcalMaxRepas()));
await p.screenshot({path:'/tmp/pw/e2e-planning.png'});
// tout fait sur une sauce choisie pour un plat au planning
const r=await ev(()=>{const k=Object.keys(state.planner).find(k=>{const r=state.recipes[state.planner[k]];return r&&(meta(r).sauces||[]).includes('Sauce tomate maison')});if(!k)return null;const r=state.recipes[state.planner[k]];state.sauceChoix[r[1]]='Sauce tomate maison';const si=sauceIdx('Sauce tomate maison');state.modal=si;render();return {plat:r[1],si}});
log('10 plat avec sauce tomate maison :',r&&r.plat);
if(r){const btn=await p.$(`[data-toutfait="${r.si}|sauce_tomate"]`);log('   bouton tout fait visible',!!btn);if(btn){const vis=await btn.isVisible();log("   visible sans ouvrir :",vis);if(!vis)await p.click("details.tf summary");await btn.click();await p.waitForTimeout(300)}
 log("   dbg",await p.evaluate(r=>{const k=Object.keys(state.planner).find(k=>state.recipes[state.planner[k]][1]===r.plat);const R=state.recipes[state.planner[k]];return JSON.stringify({k,toutFait:state.toutFait,sauceChoix:state.sauceChoix[r.plat],sauces:meta(R).sauces,ings:ings(state.recipes[sauceIdx('Sauce tomate maison')],2).map(x=>x.name),pantry:state.pantry})},r));const sh=await ev(()=>shopRows().map(x=>x.name));log("   noms sauce/tomate",sh.filter(n=>/sauce|tomat|basilic/i.test(n)));log('11 courses : sauce tomate cuisinée',sh.some(n=>/sauce tomate cuisin/.test(n)),'· tomates concassées',sh.some(n=>/tomates concass/.test(n)),'·',sh.length,'articles')}
await ev(()=>{state.modal=null;state.view='shopping';render()});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/pw/e2e-courses.png'});
// fiche, recherche prix, mode cuisine
const i=await ev(()=>state.planner['0-1']);log("   dbg fiche",await p.evaluate(i=>JSON.stringify([i,state.recipes[i]&&state.recipes[i][1],prixPortion(state.recipes[i])]),i));await p.evaluate(i=>{state.modal=i;render()},i);await p.waitForTimeout(200);
log('12 fiche prix',await ev(()=>/💶/.test(document.getElementById('app').innerHTML)));
await p.click('[data-cook]');await p.waitForTimeout(200);log('13 mode cuisine',await ev(()=>state.cook!=null));
await ev(()=>{state.cook=null;state.view='search';state.search={q:'poulet',type:'meal',time:90,prix:'€'};render()});await p.waitForTimeout(300);log('14 recherche poulet €',await ev(()=>searchRows().length));
await ev(()=>{state.view='profile';render()});await p.waitForTimeout(300);
// rechargement : profil gardé
await p.reload();await p.waitForFunction(()=>typeof state!=='undefined'&&state.recipes.length>100,null,{timeout:40000});
log('15 après rechargement : vue',await ev(()=>state.view),'budget',await ev(()=>state.profile.budget),'planning',await ev(()=>Object.keys(state.planner).length),'tout fait gardé',await ev(()=>JSON.stringify(state.toutFait)));
log('SW',await ev(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!r}));
log('ERREURS JS',errs,'console',cons.slice(0,5));await b.close();process.exit(errs.length?1:0)})();
