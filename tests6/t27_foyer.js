// 6.19.2 : foyer — on part d'1 adulte, chaque enfant ou bébé ajouté compte une personne de plus ; reflux proposé pendant la grossesse
const {R,T,H,click,ok,ERR}=require('./h.js');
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
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
