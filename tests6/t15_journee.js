// 6.14.0 : journée complète sous kcal (petit-déjeuner, collation, total du jour)
const {R,ok,ERR}=require('./h.js');
setTimeout(()=>{
 ok(R("state.recipes.filter(r=>searchType(r)==='petitdej'&&!meta(r).quarantaine).length")>=15,'au moins 15 petits-déjeuners');
 ok(R("state.recipes.filter(r=>searchType(r)==='collation'&&!meta(r).quarantaine).length")>=10,'au moins 10 collations');
 R("state.profile.kcalJour=2000;state.profile.kcalMax='';Object.assign(state.week,{midMeals:0,midOn:false,eveMeals:7,eveOn:true,petitdej:7,collations:7,entrees:0,desserts:0,detox:0,energy:0,potage:0,potageMid:0,antigaspi:0})");
 const b=R("kcalMaxRepas()");console.log('budget d’un soir :',b);
 ok(b>=1300&&b<=1600,'budget du soir = 2000 − petit-déj − collation (≈ 1 510)');
 R("state.week.midMeals=7;state.week.midOn=true");const b2=R("kcalMaxRepas()");console.log('budget midi/soir :',b2);
 ok(b2>=700&&b2<=800,'avec midis et soirs : budget partagé en deux (≈ 755)');
 R("startWeek()");
 ok(R("state.phases.some(p=>p.type==='petit_dejeuner'&&p.count===7)&&state.phases.some(p=>p.type==='collation'&&p.count===7)"),'phases petit-déj et collation présentes');
 ok(R("state.phases.find(p=>p.type==='petit_dejeuner')&&(state.phaseIndex=state.phases.findIndex(p=>p.type==='petit_dejeuner'),loadPhase(),state.deck.every(r=>searchType(r)==='petitdej'))"),'le paquet petit-déj ne contient que des petits-déjeuners');
 ok(R("repChips(state.phases[state.phaseIndex]).includes('Pour combien de jours')"),'un petit-déj peut valoir pour plusieurs jours');
 R("state.phaseIndex=0;loadPhase()");
 for(let k=0;k<60&&R("state.phaseIndex<state.phases.length");k++){R("(()=>{const p=state.phases[state.phaseIndex],r=state.deck[state.deckIndex];if(!r){state.phaseIndex++;loadPhase();return}const n=['petit_dejeuner','collation'].includes(p.type)?Math.min(7,p.count-state.phasePicked):1;state.saved.push({id:state.recipes.indexOf(r),slot:p.slot,type:p.type,people:p.people,rep:n});state.phasePicked+=n;if(state.phasePicked>=p.count){state.phaseIndex++;loadPhase()}else state.deckIndex++})()")}
 ok(!R("state.saved.filter(x=>x.type==='meal').some(x=>['petitdej','collation'].includes(searchType(state.recipes[x.id])))"),'aucun petit-déj ni collation dans les repas');
 R("autoPlan()");
 ok(R("[0,1,2,3,4,5,6].every(d=>state.planner[d+'-8']!=null&&state.planner[d+'-9']!=null)"),'petit-déj et collation placés les 7 jours');
 const j=R("JSON.stringify(kcalJour(0))");console.log('lundi :',j);
 ok(R("kcalJour(0).n")===4,'le total du lundi compte 4 éléments');
 ok(/Journée : ≈ \d+ kcal par personne sur 2000/.test(R("planning()")),'le planning affiche le total du jour');
 ok(R("state.saved.filter(x=>x.type==='meal').every(x=>kcalOf(state.recipes[x.id])<=kcalMaxRepas()*1.1||state.overKcal.has(state.recipes[x.id]))"),'les repas choisis respectent le budget (ou sont signalés)');
 // 6.16.1 : les extras restent dans leur part de la journée
 const caps=JSON.parse(R(`(()=>{Object.assign(state.week,{midMeals:5,eveMeals:5,petitdej:7,collations:5,entrees:3,desserts:2,potage:2,potageMid:0,detox:0,energy:0,antigaspi:0});state.saved=[];startWeek();const o={};state.phases.forEach((p,k)=>{if(p.type==='meal')return;state.phaseIndex=k;loadPhase();o[p.type]=state.deck.slice(0,5).every(r=>kcalOf(r)<=KCAL_CAP[p.type])});return JSON.stringify(o)})()`));
 ok(Object.values(caps).every(Boolean),'petit-déj, collation, entrée, dessert, soupe : les 5 premières cartes restent dans leur part de kcal '+JSON.stringify(caps));
 ok(R("shopCanon('tomates concassées')")!=='tomates'&&R("shopCanon('sauce tomate cuisinée')")!=='tomates'&&R("shopCanon('tomate')")==='tomates','courses : tomates en boîte et sauce tomate ne deviennent plus des tomates fraîches');
 R("state.profile.kcalJour=''");ok(R("kcalMaxRepas()")===0,'sans objectif : pas de limite');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
},2500);
