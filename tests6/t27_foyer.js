// 6.19.2 : foyer — on part d'1 adulte, chaque enfant ou bébé ajouté compte une personne de plus ; reflux proposé pendant la grossesse
const {R,T,H,click,ok,ERR,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path');try{vm.runInContext(fs.readFileSync(path.join(process.argv[2]||'./','js/gout.js'),'utf8'),ctx,{filename:'js/gout.js'})}catch(e){ERR.push('gout.js: '+e.message)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(2500);
 R("state.profile.people=2;state.profile.kids={};delete state.profile.peopleVu;state.view='daily';state.dailyStep=DSTEPS.indexOf('people');render()");
 ok(R('state.profile.people')===1&&/1 personne en tout/.test(T(H())),'présentation : on démarre à 1 personne');
 await click({'data-dkid':'enfant|1'});ok(R('state.profile.people')===2&&R('kids().enfant')===1,'+1 enfant → 2 personnes');
 await click({'data-dkid':'bebe|1'});ok(R('state.profile.people')===3,'+1 bébé → 3 personnes');
 await click({'data-dpeople':'1'});ok(R('state.profile.people')===4&&R('kids().enfant')===1&&R('kids().bebe')===1,'+1 adulte → 4 personnes, les enfants restent');
 await click({'data-dpeople':'-1'});await click({'data-dpeople':'-1'});ok(R('state.profile.people')===3,'jamais moins d’1 adulte');
 await click({'data-dkid':'enfant|-1'});ok(R('state.profile.people')===2&&R('kids().enfant')===0,'−1 enfant → 2 personnes');
 ok(/2 personnes en tout/.test(T(H())),'le total est affiché');
 ok(R("(state.profile.sensible||[]).includes('enfants')"),'un enfant ou un bébé coche « enfants » (cuissons)');
 R("state.view='profile';render()");ok(/Qui mange à la maison/.test(T(H()))&&/Adultes/.test(T(H())),'profil : mêmes compteurs adultes / enfants');
 R("state.profile.sensible=['enceinte'];state.profile.health=undefined;save();render()");ok(/Brûlures d’estomac/.test(T(H())),'femme enceinte : le reflux est proposé directement');
 await click({'data-fragile':'reflux'});ok(R("condsSante().some(c=>c.conditionId==='reflux')"),'un geste : reflux (RGO) ajouté à la fiche Santé');
 R("state.profile.sensible=['fragile'];render()");ok(/Reflux, brûlures d’estomac \(RGO\)/.test(T(H())),'« souci de santé » : reflux écrit en clair');
 /* 6.19.3 : vigilance listeria automatique dès « femme enceinte » */
 R("state.profile.sensible=['enceinte'];state.profile.health=undefined;state.profile.toxo=undefined;save();state.view='profile';render()");
 ok(/Protection grossesse activée/.test(T(H())),'femme enceinte : protection grossesse activée par défaut, annoncée');
 const rec="['🧀','Tartiflette',40,'diner','pommes de terre;800;g;E|reblochon;450;g;E|lardons;200;g;E','']";
 ok(R(`listeriaItems(${rec}).length`)===1&&/Vigilance listeria/.test(T(R(`safetyBox(${rec})`))),'tartiflette au reblochon : la recette explique le risque listeria');
 ok(R("listeriaItems(['','Pâtes au saumon fumé',15,'','pâtes;300;g;E|saumon fumé;150;g;E|crème fraîche;20;cl;E','']).length")===1,'saumon fumé repéré');
 ok(R("listeriaItems(['','Gratin',40,'','pommes de terre;800;g;E|emmental râpé;100;g;E','']).some(x=>/râpe toi-même/.test(x.msg))"),'fromage râpé en sachet : « râpe toi-même »');
 ok(R("listeriaItems(['','Poulet rôti',60,'','poulet;1;pce;E|pommes de terre;800;g;E','']).length")===0,'poulet rôti : rien à signaler');
 const s1=R(`SRGout.score(${rec})`);R("state.profile.sensible=[];save()");const s0=R(`SRGout.score(${rec})`);
 ok(s1<s0-1,'le plat à risque recule nettement quand une femme enceinte est cochée ('+s0.toFixed(2)+' → '+s1.toFixed(2)+')');
 ok(R(`listeriaItems(${rec}).length`)===0,'sans grossesse : aucune alerte listeria');
 /* 6.19.3 : budget arrondi au-dessus */
 ok(R('budgetArrondi(112)')===120&&R('budgetArrondi(120)')===120&&R('budgetArrondi(61)')===70&&R('budgetArrondi(43)')===45&&R('budgetArrondi(55.2)')===60&&R('budgetArrondi(12)')===15,'budget : 112 → 120 €, 61 → 70 €, 43 → 45 €, 12 → 15 €');
 /* 6.19.3 : vider un jour ou la semaine, avec vérification et annulation */
 R("state.wk=0;state.planner={'0-1':state.recipes.findIndex(r=>r&&r[1]),'0-0':5,'2-1':7};state.view='planning';state.dayIdx=0;state.videAsk=null;state.videUndo=null;save();render()");
 ok(/Vider ce jour/.test(T(H()))&&/Vider la semaine/.test(T(H())),'planning : boutons discrets « Vider ce jour » et « Vider la semaine »');
 await click({'data-videask':'0'});ok(/Vider le lundi \?/.test(T(H()))&&Object.keys(R('state.planner')).length===3,'« Vider ce jour » demande d’abord une confirmation (rien n’est supprimé)');
 await click({'data-videno':''});ok(Object.keys(R('state.planner')).length===3,'« Non, garder » : rien ne change');
 await click({'data-videask':'0'});await click({'data-videok':'0'});ok(JSON.stringify(Object.keys(R('state.planner')))==='["2-1"]','« Oui, vider » : seul le lundi est vidé');
 await click({'data-videundo':''});ok(Object.keys(R('state.planner')).length===3,'« Annuler » remet le lundi');
 await click({'data-videask':'semaine'});ok(/Vider toute la semaine \?/.test(T(H()))&&/3 repas/.test(T(H())),'« Vider la semaine » : confirmation avec le nombre de repas');
 await click({'data-videok':'semaine'});ok(Object.keys(R('state.planner')).length===0,'semaine vidée');
 await click({'data-videundo':''});ok(Object.keys(R('state.planner')).length===3,'« Annuler » remet toute la semaine');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
