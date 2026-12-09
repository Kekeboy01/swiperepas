// 6.13.4 : créneau « Entrée » dans la semaine (point 6 du moteur)
const {R,ok,ERR}=require('./h.js');
setTimeout(()=>{
 const n=R("state.recipes.filter(r=>isEntree(r)&&!meta(r).quarantaine).length");
 ok(n>=15,`au moins 15 entrées proposables (${n})`);
 ok(!R("state.recipes.some(r=>isEntree(r)&&isPotage(r))"),'aucune soupe parmi les entrées');
 R("state.week.midMeals=0;state.week.midOn=false;state.week.eveMeals=3;state.week.eveOn=true;state.week.entrees=2;state.week.desserts=0;state.week.detox=0;state.week.energy=0;state.week.potage=0;state.week.potageMid=0;state.week.antigaspi=0;startWeek()");
 ok(R("state.phases.some(p=>p.type==='entree'&&p.count===2)"),'la semaine a une phase « Entrée » de 2');
 // on valide 3 soirs puis 2 entrées
 for(let k=0;k<12&&R("state.phaseIndex<state.phases.length");k++){R("(()=>{const p=state.phases[state.phaseIndex],r=state.deck[state.deckIndex];if(!r){state.phaseIndex++;loadPhase();return}state.saved.push({id:state.recipes.indexOf(r),slot:p.slot,type:p.type,people:p.people,rep:1});state.phasePicked++;if(state.phasePicked>=p.count){state.phaseIndex++;loadPhase()}else state.deckIndex++})()")}
 const ent=R("JSON.stringify(state.saved.filter(x=>x.type==='entree').map(x=>state.recipes[x.id][1]))");
 console.log('entrées choisies :',ent);
 ok(R("state.saved.filter(x=>x.type==='entree').every(x=>isEntree(state.recipes[x.id]))"),'les cartes de la phase Entrée sont des entrées');
 ok(!R("state.saved.filter(x=>x.type==='meal').some(x=>isEntree(state.recipes[x.id]))"),'aucune entrée dans les soirs');
 R("autoPlan()");
 ok(R("state.planner['0-7']!=null&&state.planner['1-7']!=null&&state.planner['2-7']==null"),'2 entrées placées lundi et mardi (créneau 7)');
 ok(R("SLOTS.some(s=>s[0]==='7'&&s[2]==='entree')"),'case « + Entrée » disponible dans le planning');
 const h=R("planning()");ok(/Entrée/.test(h),'le planning affiche l’entrée');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
},2500);
