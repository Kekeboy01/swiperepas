/* DeliSwipe — NOUVEAU PARCOURS 7.0 (étape 1, validée par Jérémy le 11/12/2026 ; doc projet 32).
   1. Daily se présente → choix du mode : Que manger ce soir / Planifier ma semaine / Meal prep.
   2. Régime de la maison.
   3. « Ta famille » : une carte par personne (prénom facultatif, âge), deux réponses OBLIGATOIRES :
      allergies (Aucune connue / Oui / Je ne sais pas) et santé (Rien à signaler / Oui).
      Grossesse : PROTECTION ACTIVÉE PAR DÉFAUT (plats à risque listeria et toxoplasmose exclus) ;
      on peut la désactiver, après une fenêtre d'avertissement à confirmer.
   4. On lance le mode choisi (semaine : « 5 ou 7 jours » ; ce soir : « Je cuisine maintenant » ; meal prep).
   La fiche « Moi » = le profil ; les autres = profile.membres (déjà utilisés par famille.js pour les allergies du groupe). */
(function(root){
if(typeof state==='undefined'||typeof root.render!=='function')return;
const S=state,P=()=>S.profile,app=root.document.getElementById('app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const MODES=[['soir','Que manger ce soir','Une idée pour ce soir, selon ce que tu as et ton envie.'],['semaine','Planifier ma semaine','Tu swipes, Daily remplit ton planning et ta liste de courses.'],['prep','Meal prep','Tout préparer en une session pour la semaine.']];
const AGES=[['adulte','Adulte'],['ado','Ado 13-17'],['enfant','Enfant 3-12'],['bebe','Bébé 0-2']];
const SANTE=[['enceinte','Enceinte'],['endometriose','Endométriose'],['reflux','Reflux (RGO)'],['diabete_2','Diabète'],['hypertension','Tension élevée'],['cholesterol','Cholestérol'],['coeliaque','Maladie cœliaque'],['immunite','Défenses immunitaires affaiblies']];
const ALL=(typeof ALLERG!=='undefined'?ALLERG:[]).slice();
const liste=v=>Array.isArray(v)?v:String(v||'').split(',').map(x=>x.trim()).filter(Boolean);
const dsay=(t,p)=>typeof root.dailySay==='function'?root.dailySay('coucou',`<b>${t}</b>${p?`<br><small>${p}</small>`:''}`):`<p><b>${t}</b></p>`;
/* ---------- les personnes (0 = moi = le profil) ---------- */
function gens(){const p=P();const moi={nom:p.prenom7||'Moi',age:p.age7||'adulte',alSt:p.alSt7||null,allergies:liste(p.allergies),saSt:p.saSt7||null,sante:p.sante7||[],prot:p.grossProt!==false};
 return [moi].concat((Array.isArray(p.membres)?p.membres:[]).filter(Boolean))}
function ecrire(i,m){const p=P();if(i===0){p.prenom7=m.nom==='Moi'?'':m.nom;p.age7=m.age;p.alSt7=m.alSt;p.allergies=m.alSt==='oui'?m.allergies.slice():[];p.saSt7=m.saSt;p.sante7=m.saSt==='oui'?m.sante.slice():[];if(m.sante.includes('enceinte'))p.grossProt=m.prot!==false}
 else{const L=Array.isArray(p.membres)?p.membres:(p.membres=[]);L[i-1]={...L[i-1],nom:m.nom||('Personne '+(i+1)),present:L[i-1]?L[i-1].present!==false:true,age:m.age,alSt:m.alSt,allergies:m.alSt==='oui'?m.allergies.slice():[],saSt:m.saSt,sante:m.saSt==='oui'?m.sante.slice():[],prot:m.prot!==false};if(m.sante.includes('enceinte'))P().grossProt=m.prot!==false}
 root.save&&root.save()}
const complet=m=>m.alSt&&m.saSt&&(m.alSt!=='oui'||m.allergies.length)&&(m.saSt!=='oui'||m.sante.length);
/* ---------- ce que la famille change dans le profil (sécurité, portions) ---------- */
function appliquer(){const p=P(),G=gens();p.people=G.length;p.peopleVu=true;
 const k={bebe:0,enfant:0,ado:0};for(const m of G)if(k[m.age]!=null)k[m.age]++;p.kids=k;
 const sens=new Set((p.sensible||[]).filter(x=>!['enfants','enceinte','fragile'].includes(x)));
 if(k.bebe+k.enfant)sens.add('enfants');if(G.some(m=>(m.sante||[]).includes('enceinte')))sens.add('enceinte');if(G.some(m=>(m.sante||[]).some(x=>x!=='enceinte')))sens.add('fragile');p.sensible=[...sens];
 /* les soucis de santé vont dans la fiche Santé : les recommandations y arrivent « à vérifier », la personne décide */
 try{const C=root.SRHealth;if(C){const h=C.ensure(p),deja=new Set((h.conditions||[]).map(c=>c.conditionId));
  for(const id of new Set(G.flatMap(m=>m.sante||[]))){if(id==='enceinte')continue;const cid=id==='immunite'?'perso:immunite':id;if(deja.has(cid))continue;
   let cond=C.CONDITIONS.find(c=>c.id===id);if(!cond&&id==='immunite')cond={id:'perso:immunite',name:'Défenses immunitaires affaiblies',syn:[],templateStatus:'MANUAL_ONLY',templateId:null};
   if(cond){h.enabled=true;C.addCondition(h,cond);if(cond.templateId)C.loadTemplate(h,cond.templateId,typeof ING!=='undefined'?ING:{})}}}}catch(e){console.warn('[parcours7] fiche Santé',e)}
 root.syncPeople&&root.syncPeople();root.save&&root.save()}
/* ---------- fenêtre d'avertissement : désactiver la protection grossesse ---------- */
function avertHtml(){const i=S.a7avert,G=gens(),m=G[i]||{};const qui=i===0?'pour toi':'pour '+esc(m.nom||'cette personne');
 return `<div class="avt-fond" role="alertdialog" aria-modal="true" aria-labelledby="g7t"><div class="avt-carte"><h2 id="g7t" style="color:#A92F55">Désactiver la protection grossesse ?</h2><p>Des plats à risque pourront être proposés ${qui}. Pendant la grossesse :</p><ul><li>la <b>listériose</b> (fromages au lait cru ou à pâte molle, charcuterie à la coupe, poisson fumé ou cru) est rare mais peut être grave pour le bébé ;</li><li>la <b>toxoplasmose</b> (viande crue ou pas assez cuite, crudités mal lavées) peut se transmettre au bébé si la maman n’est pas immunisée.</li></ul><p class="muted small">Parles-en avec ta sage-femme ou ton médecin. Source : Santé publique France (sante.fr).</p><button class="btn wide" data-g7keep>Garder la protection</button><button class="btn secondary wide" data-g7off="${i}" style="margin-top:8px;color:#A92F55;border-color:#A92F55">Je comprends les risques, désactiver</button></div></div>`}
root.ouvrirAvertGrossesse=function(i){S.a7avert=i==null?0:i;root.render()};
/* ---------- écrans ---------- */
function ecranMode(){return `<div class="p7">${dsay('Salut, moi c’est Daily ! On fait quoi aujourd’hui ?')}${MODES.map(([k,t,d])=>`<button class="p7-mode ${S.a7.mode===k?'on':''}" data-p7mode="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}<p class="muted small center">Tu pourras changer de mode à tout moment.</p></div>`}
function ecranRegime(){const D=typeof DIETS!=='undefined'?DIETS:[];return `<div class="p7">${dsay('Chez toi, on mange plutôt comment ?')}<div class="chips n-big">${D.map(([v,l])=>`<button class="chip ${P().diet===v?'on':''}" data-p7diet="${v}">${l}</button>`).join('')}</div><div class="actions dnav"><button class="btn secondary" data-p7go="mode">← Retour</button><button class="btn" data-p7go="famille" ${P().diet?'':'disabled'}>Continuer →</button></div></div>`}
function statut(m){const a=m.alSt==='aucune'?'<span class="muted">Aucune allergie connue</span>':m.alSt==='oui'?`<span class="p7-w">Allergie : ${m.allergies.map(esc).join(', ')}</span>`:m.alSt==='nsp'?'<span class="p7-w">Allergies : je ne sais pas encore</span>':'<span class="p7-w">Allergies : à renseigner</span>';
 const s=m.saSt==='oui'?`<span class="p7-w">${m.sante.map(x=>esc((SANTE.find(y=>y[0]===x)||[,x])[1])).join(' · ')}</span>`:m.saSt==='non'?'':'<span class="p7-w">Santé : à renseigner</span>';
 const g=(m.sante||[]).includes('enceinte')?(m.prot!==false?'<span class="muted">Protection grossesse : activée</span>':'<span class="p7-w">Protection grossesse : désactivée</span>'):'';return a+s+g}
function formulaire(i,m){const okA=m.alSt&&(m.alSt!=='oui'||m.allergies.length),okS=m.saSt&&(m.saSt!=='oui'||m.sante.length);
 return `<div class="panel p7-f"><label class="fam-l" for="p7n">Prénom (facultatif)</label><input id="p7n" data-p7nom value="${esc(m.nom==='Moi'||/^Personne \d+$/.test(m.nom)?'':m.nom)}" placeholder="${i?'Personne '+(i+1):'Moi'}" autocomplete="off">
 <p class="fam-l">Âge</p><div class="chips">${AGES.map(([v,l])=>`<button class="chip ${m.age===v?'on':''}" data-p7age="${v}">${l}</button>`).join('')}</div>
 <p class="fam-l">Des allergies ?</p><div class="chips">${[['aucune','Aucune connue'],['oui','Oui'],['nsp','Je ne sais pas']].map(([v,l])=>`<button class="chip ${m.alSt===v?'on':''}" data-p7alst="${v}">${l}</button>`).join('')}</div>
 ${m.alSt==='oui'?`<div class="chips">${ALL.map(a=>`<button class="chip ${m.allergies.includes(a)?'on':''}" data-p7al="${esc(a)}">${esc(a)}</button>`).join('')}</div><div class="row6" style="display:flex;gap:8px"><input data-p7autre placeholder="Autre (ex. agrumes, kiwi)" aria-label="Autre allergie" style="flex:1;min-height:44px"><button class="btn secondary" data-p7autreadd>Ajouter</button></div><p class="small">🏷️ Ingrédients exclus des recettes ; vérifie toujours étiquettes, sauces et traces.</p>`:''}
 ${m.alSt==='nsp'?'<p class="small">D’accord. Tant que ce n’est pas précisé, chaque plat te rappellera de vérifier les étiquettes pour cette personne.</p>':''}
 <p class="fam-l">Grossesse ou souci de santé ?</p><div class="chips">${[['non','Rien à signaler'],['oui','Oui']].map(([v,l])=>`<button class="chip ${m.saSt===v?'on':''}" data-p7sast="${v}">${l}</button>`).join('')}</div>
 ${m.saSt==='oui'?`<div class="chips">${SANTE.map(([v,l])=>`<button class="chip ${m.sante.includes(v)?'on':''}" data-p7sante="${v}">${l}</button>`).join('')}</div>`:''}
 ${m.saSt==='oui'&&m.sante.includes('enceinte')?(m.prot!==false?`<div class="p7-prot"><b>Protection grossesse activée</b><span>Pour ses repas, aucun plat à risque listeria ou toxoplasmose n’est proposé : fromages au lait cru ou à pâte molle, charcuterie à la coupe, poisson fumé ou cru, viande crue ou rosée.</span><button class="linkbtn" data-p7protoff>Désactiver la protection</button></div>`:`<div class="p7-prot off"><b>Protection grossesse désactivée</b><span>Les plats à risque peuvent être proposés, avec une version adaptée quand elle existe.</span><button class="btn secondary" data-p7proton>Réactiver la protection</button></div>`):''}
 ${m.saSt==='oui'&&m.sante.some(x=>x!=='enceinte')?'<p class="small">Noté dans la fiche Santé : les recommandations officielles y arrivent en « à vérifier pour moi ». C’est toi qui décides.</p>':''}
 <button class="btn wide" data-p7ok ${okA&&okS?'':'disabled'}>${okA&&okS?'Valider':'Réponds aux deux questions pour valider'}</button></div>`}
function ecranFamille(){const G=gens(),e=S.a7.edit;if(e!=null&&!S.a7.brouillon)S.a7.brouillon=JSON.parse(JSON.stringify(G[e]||{nom:'',age:'adulte',alSt:null,allergies:[],saSt:null,sante:[],prot:true}));
 const cartes=G.map((m,i)=>i===e?formulaire(i,S.a7.brouillon):`<div class="panel p7-c"><div class="p7-h"><b>${esc(m.nom||('Personne '+(i+1)))}</b><span class="p7-tag">${esc((AGES.find(a=>a[0]===m.age)||[,'Adulte'])[1])}</span></div>${statut(m)}<div class="chips"><button class="chip" data-p7edit="${i}">Modifier</button>${i?`<button class="chip" data-p7del="${i}">Retirer</button>`:''}</div></div>`).join('')
  +(e===G.length?formulaire(e,S.a7.brouillon):'');
 const pret=G.every(complet)&&e==null;
 return `<div class="p7">${dsay('Qui mange à la maison ?','Pour chacun : un âge et deux réponses. Quelques secondes si rien de particulier.')}${cartes}${e==null?`<button class="btn secondary wide" data-p7add>+ Ajouter une personne</button><div class="actions dnav"><button class="btn secondary" data-p7go="regime">← Retour</button><button class="btn" data-p7fin ${pret?'':'disabled'}>${pret?'C’est tout le monde, on continue':'Complète chaque personne'}</button></div>`:''}</div>`}
/* ---------- 7.1 : qui mange à chaque repas ---------- */
function resumeSlot(s){const G=gens(),ici=G.filter((m,i)=>i===0||(s==='ce'?(S.now.qui7||[]).includes(i):!(m.qui7&&m.qui7[s]===false))),t=[];
 const al=[...new Set(ici.flatMap(m=>m.alSt==='oui'?m.allergies:[]))],enc=ici.filter(m=>(m.sante||[]).includes('enceinte')),sa=ici.filter(m=>(m.sante||[]).some(x=>x!=='enceinte')),nsp=ici.filter(m=>m.alSt==='nsp');
 if(ici.length===1&&!al.length&&!enc.length&&!sa.length&&!nsp.length)t.push('Rien que toi, sans restriction.');
 if(al.length)t.push('Sans '+al.join(', ')+'.');if(enc.length)t.push(enc.map(m=>m.nom).join(', ')+' enceinte : protection grossesse.');if(sa.length)t.push('Adapté selon la fiche Santé de '+sa.map(m=>m.nom).join(', ')+'.');if(nsp.length)t.push('Allergies de '+nsp.map(m=>m.nom).join(', ')+' non précisées : vérifie les étiquettes.');
 return `${ici.length} personne${ici.length>1?'s':''} · ${esc(t.join(' ')||'Rien de particulier.')}`}
function ecranQui(){const G=gens();return `<div class="p7">${dsay('Qui mange à chaque repas ?','Le midi et le soir, ce n’est pas toujours le même monde. Je respecte les personnes à table.')}
 ${G.map((m,i)=>`<div class="panel p7-c"><div class="p7-h"><b>${esc(m.nom)}</b><span class="p7-tag">${esc((AGES.find(a=>a[0]===m.age)||[,'Adulte'])[1])}</span></div>${i===0?'<span class="muted small">Toi : à tous les repas.</span>':`<div class="chips">${['midi','soir'].map(k=>`<button class="chip ${!(m.qui7&&m.qui7[k]===false)?'on':''}" data-p7qui="${i}|${k}" aria-pressed="${!(m.qui7&&m.qui7[k]===false)}">${k==='midi'?'Le midi':'Le soir'}</button>`).join('')}</div>`}</div>`).join('')}
 <div class="panel"><p class="small"><b>Le midi :</b> ${resumeSlot('midi')}</p><p class="small"><b>Le soir :</b> ${resumeSlot('soir')}</p></div>
 <div class="actions dnav"><button class="btn secondary" data-p7go="famille">← Retour</button><button class="btn" data-p7lancer>On y va</button></div></div>`}
const MOODS=[['leger','Léger'],['gourmand','Gourmand'],['rapide','Rapide (20 min)'],['reconfort','Réconfort']];
function ecranSoir(){const G=gens(),q=S.now.qui7||[0],via=S.a7.via;return `<div class="p7">${dsay('Qui mange ce soir ?')}
 <div class="chips">${G.map((m,i)=>`<button class="chip ${q.includes(i)?'on':''}" data-p7ce="${i}" aria-pressed="${q.includes(i)}">${esc(m.nom)}</button>`).join('')}</div><p class="small">${resumeSlot('ce')}</p>
 ${dsay('Tu fais comment ce soir ?')}
 <button class="p7-mode ${via==='courses'?'on':''}" data-p7via="courses" aria-pressed="${via==='courses'}"><b>🛒 Je vais faire les courses</b><span>Tu swipes des idées selon tes goûts. Le plat choisi part dans ta liste de courses.</span></button>
 <button class="p7-mode" data-p7envie="frigo"><b>🥕 Avec ce que j’ai (frigo, placard)</b><span>Dis-moi ta viande, ton féculent, tes légumes : je trouve 3 idées.</span></button>
 ${via==='courses'?`${dsay('Tu as envie de quoi ?','Je te montre des plats qui changent de l’ordinaire. Oui ou non : chaque réponse m’apprend tes goûts.')}<div class="chips n-big">${MOODS.map(([k,l])=>`<button class="chip" data-p7envie="${k}">${l}</button>`).join('')}</div>`:''}
 <div class="actions dnav"><button class="btn secondary" data-p7go="famille">← Retour</button></div></div>`}
/* 7.1.1 : « je vais faire les courses » = on swipe (goûts + envie), 1 repas pour les personnes à table ; le plat choisi va ce soir au planning, donc dans la liste de courses */
const VITRINE={
 gourmand:['Smash burger, oignons et cornichons','Poulet tikka masala, riz','Flammekueche (tarte flambée), salade','Tacos de bœuf, crudités et sauce yaourt','Pad thaï au poulet','Burger raclette et pommes de terre au four','Moules marinières et frites','Burger merguez, poivrons grillés et feta','Risotto aux champignons','Pizza chorizo et poivrons','Tartiflette','Bœuf Stroganoff, riz','Vol-au-vent maison et frites'],
 leger:['Bowl de riz au saumon, avocat et concombre','Bo bun au bœuf et vermicelles de riz','Buddha bowl aux pois chiches rôtis et houmous','Dorade en papillote au gingembre, riz','Nouilles froides au poulet et sésame','Salade grecque à la feta, pain','Wok de dinde au gingembre et nouilles','Sardines grillées, salade de tomates et pommes de terre tièdes','Salade César au poulet','Wraps falafels, houmous et crudités','Salade thaïe de vermicelles au bœuf'],
 rapide:['Yakisoba au poulet et chou','Quesadillas aux haricots rouges et maïs','Nouilles curry coco aux crevettes','Pâtes à la carbonara','Fajitas au poulet et aux poivrons','Wraps falafels, houmous et crudités','Wok de bœuf aux poivrons et riz','Salade grecque à la feta, pain','Quesadillas au thon et tomates','Croque-monsieur','Wok de saumon au brocoli et aux courgettes, sauce soja-miel, riz'],
 reconfort:['Poulet tikka masala, riz','Dahl de lentilles corail au potiron, riz','Tajine de poulet aux carottes, semoule','Chili con carne et riz','Boulets sauce liégeoise maison et frites','Risotto au potiron et parmesan','Hachis parmentier maison','Bœuf Stroganoff, riz','Vol-au-vent maison et frites','Lasagnes à la bolognaise']};
root.VITRINE7=VITRINE;
function aujourdhui(){let s='';try{s=JSON.parse(localStorage.getItem('sr517_weekStart')||'""')}catch(e){}const t=new Date();t.setHours(12,0,0,0);
 if(s){const d=Math.round((t-new Date(s+'T12:00:00'))/864e5);if(d>=0&&d<7)return d}return (t.getDay()+6)%7}
function soirCourses(envie){const q=S.now.qui7||[0],key=aujourdhui()+'-1';
 Object.assign(S.now,{people:q.length,qui7:q,envie7:envie});S._soir7={key,envie,avant:S.planner[key]};
 S._slotSaved=S.saved.length+1;S.slotTarget=key;S.phases=[{label:'🌙 Ce soir · '+q.length+(q.length>1?' personnes':' personne'),slot:'eve',type:'meal',count:1,people:q.length}];S._soir7.ph=S.phases;S.phaseIndex=0;S.rep=1;
 root.loadPhase();root.scrollTo&&root.scrollTo(0,0)}
/* le swipe « ce soir » n'est actif que tant que ses propres étapes sont en cours (si on part ailleurs puis qu'on lance une semaine, il ne s'applique plus) */
function soirActif(){const c=S._soir7;if(c&&c.ph!==S.phases){S._soir7=null;return null}return c}
function lancerSoir(envie){const q=S.now.qui7||[0];try{localStorage.setItem(K+'onboarded','true')}catch(e){}P().mode7='soir';root.save&&root.save();S.a7=null;
 if(envie!=='frigo'&&typeof root.loadPhase==='function')return soirCourses(envie);
 Object.assign(S.now,{people:q.length,qui7:q,envie7:envie==='frigo'?null:envie});
 if(envie==='frigo')Object.assign(S.now,{step:'protein'});else Object.assign(S.now,{step:'results',protein:'',form:'',qty:'',starches:[],vegetables:[],noMeat:false,time:envie==='rapide'?20:0});
 S.view='now';root.render();root.scrollTo&&root.scrollTo(0,0)}
/* fin du swipe « ce soir » : le plat va au planning de ce soir (pour les personnes à table) et on ouvre la liste de courses */
if(typeof root.loadPhase==='function'){const lp0=root.loadPhase;root.loadPhase=function(){const c=soirActif();if(!c||S.phases[S.phaseIndex])return lp0.apply(this,arguments);
 const n0=S.saved.length,ok=n0>=S._slotSaved;S._soir7=null;S.now.envie7=null;
 if(!ok){S.slotTarget=null;S.view='accueil7';S.a7={step:'soir',mode:'soir',via:'courses'};return root.render()}
 const last=S.saved[n0-1],r=S.recipes[last.id],av=c.avant!=null&&c.avant!==last.id?S.recipes[c.avant]:null;
 S.planner[c.key]=last.id;if(S.plannerPeople)S.plannerPeople[c.key]=last.people;S.slotTarget=null;S.saved.pop();root.save&&root.save();
 S.view='shopping';root.render();root.scrollTo&&root.scrollTo(0,0);
 root.toast&&root.toast(av?'🌙 Nouveau plat pour ce soir (l’ancien est remplacé). Tout est dans ta liste.':'🌙 C’est noté pour ce soir ! Tout est dans ta liste.')}}
function accueil7(){const st=S.a7.step;const body=st==='regime'?ecranRegime():st==='famille'?ecranFamille():st==='qui'?ecranQui():st==='soir'?ecranSoir():ecranMode();return body+(S.a7avert!=null?avertHtml():'')}
root.accueil7=accueil7;
/* ---------- lancer le mode choisi ---------- */
function lancer(mode){appliquer();try{localStorage.setItem(K+'onboarded','true')}catch(e){}P().mode7=mode;root.save&&root.save();S.a7=null;
 if(mode==='soir'){Object.assign(S.now,{step:'protein',people:P().people||1});S.view='now'}
 else if(mode==='prep'){P().prepMeal=true;P().mealprep='oui';P()._mp='oui';if(typeof root.preparer6==='function')return root.preparer6();S.view='prep'}
 else{P().prepMeal=false;P().mealprep='non';P()._mp='non';if(typeof root.preparer6==='function')return root.preparer6();S.view='weekSetup';S.weekStep=0}
 root.render();root.scrollTo&&root.scrollTo(0,0)}
root.lancerMode7=lancer;
/* ---------- 7.1 : premiers plats sans rien savoir des goûts ----------
   Tant que Daily a vu moins de 15 réponses, les 8 premières cartes sont des classiques aimés de la plupart des gens (popularité),
   tous différents (une protéine et une cuisine à chaque fois) : chaque oui/non apprend un maximum au moteur. Le régime, les allergies
   et la famille sont déjà appliqués (le jeu de cartes est filtré avant). */
function envieBonus(r,m){const t=(typeof norm==='function'?norm:x=>String(x).toLowerCase())(r[1]+' '+(r[3]||'')),kc=Number(r[7])||0,min=Number(r[2])||0;let b=0;
 if(m==='leger')b+=kc&&kc<520?30:kc>700?-35:0,b+=/salade|vapeur|leger|bowl|soupe|grill|papillote|wok/.test(t)?15:0,b-=/gratin|frit|creme|fromage|lasagne|tartiflette|burger/.test(t)?25:0;
 if(m==='gourmand')b+=/gratin|burger|fromage|creme|lasagne|tartiflette|frit|pizza|raclette|carbonara|tacos|tikka|flamm|stroganoff/.test(t)?35:0,b+=kc>650?10:0;
 if(m==='rapide')b+=min<=20?30:min<=25?15:min>30?-40:0;
 if(m==='reconfort')b+=/mijot|soupe|potage|velout|gratin|puree|parmentier|blanquette|curry|risotto|ragout|chili|hachis|lasagne|bourguignon|carbonnade|pot-au-feu|tajine|cassoulet|stoemp|waterzooi|dahl|liegeoise/.test(t)?45:/pates|riz/.test(t)?8:0;
 return b}
root.envieBonus7=envieBonus;
function poolSoir(a){const c=soirActif(),m=c.envie,G=root.SRGout;
 const M=G&&G.memoire&&G.memoire(),vus=M?Object.values(M.n||{}).reduce((x,y)=>x+y,0)/3:99;
 const rang=new Map(a.map((r,i)=>[r,i])),long=r=>Number(r[2])>(m==='rapide'?30:75),seau=r=>{const b=envieBonus(r,m);return b>=30?2:b>0?1:b<0?-1:0};
 let o=a.slice().sort((x,y)=>(long(x)-long(y))||(seau(y)-seau(x))||(rang.get(x)-rang.get(y)));
 if(vus<15){const T=new Map(a.map(r=>[r[1],r])),tete=[],P2=new Set(),cle=r=>{const t=(G&&G.traits&&G.traits(r))||[];return t.find(k=>/^p:/.test(k))||'p:?'};
  for(const ti of VITRINE[m]||[]){const r=T.get(ti);if(!r||tete.length>=8)continue;const p=cle(r);if(P2.has(p)&&p!=='p:?'&&tete.length<5)continue;P2.add(p);tete.push(r)}
  S.vitrine7=tete.length;o=tete.concat(o.filter(r=>!tete.includes(r)))}
 return o}
if(typeof root.phasePool==='function'){const pp0=root.phasePool;root.phasePool=function(ph){
 if(soirActif()&&ph&&ph.type==='meal'){const w=S.week||{},sv={wish:w.wish,time:w.time};w.wish='';w.time=90;let a;try{a=pp0.apply(this,arguments)}finally{w.wish=sv.wish;w.time=sv.time}/* la répartition « variée sur la semaine » (envies.js) ne sert pas pour un seul repas : on la coupe, les oui/non restent appris */S._envPhase=null;try{return Array.isArray(a)&&a.length?poolSoir(a):a}catch(e){return a}}
 const a=pp0.apply(this,arguments);try{
 if(!Array.isArray(a)||a.length<12||!ph||ph.type!=='meal'||!root.SRGout)return a;const G=root.SRGout,M=G.memoire&&G.memoire(),vus=M?Object.values(M.n||{}).reduce((x,y)=>x+y,0)/3:99;if(vus>=15)return a;
 const pop=r=>Number(r&&r[11]&&r[11].populaire||0),cle=r=>{const t=G.traits(r)||[];return [t.find(k=>/^p:/.test(k))||'p:?',t.find(k=>/^c:/.test(k))||'c:?']};
 const tri=a.slice().sort((x,y)=>pop(y)-pop(x)),tete=[],P2=new Set(),C2=new Set();
 for(const r of tri){if(tete.length>=8||pop(r)<60)break;const[p,c]=cle(r);if(P2.has(p)&&p!=='p:?'||(C2.has(c)&&c!=='c:?'&&tete.length<4))continue;P2.add(p);C2.add(c);tete.push(r)}
 if(tete.length<4)return a;S.coldStart7=tete.length;return tete.concat(a.filter(r=>!tete.includes(r)))}catch(e){return a}}}
/* ---------- 7.1 : après le swipe, inviter à compléter le profil (une fois, si le profil est encore léger) ---------- */
function profilLeger(){const p=P();return !p.cookTime||!(p.equipment||[]).length||!p.niveau||!(p.loved||[]).length}
function inviteProfil(){const p=P();if(!p.mode7||p.invite7Vu||!profilLeger()||!Object.keys(S.planner||{}).length)return '';
 return `<div class="panel p7-invite">${typeof root.dailySay==='function'?root.dailySay('lit','<b>Ta semaine est prête !</b><br>Tu veux des idées encore plus justes la prochaine fois ? Dis-m’en un peu plus dans ton profil : ton niveau en cuisine, ton matériel, le temps que tu as, ce que tu adores. <b>Le moteur s’en sert à chaque proposition</b> : plats faisables avec ton matériel, temps respecté, tes plats préférés plus souvent.'):''}<div class="actions"><button class="btn" data-p7profil>Compléter mon profil (1 min)</button><button class="btn secondary" data-p7plustard>Plus tard</button></div></div>`}
if(typeof root.planning==='function'){const pl0=root.planning;root.planning=function(){const h=pl0.apply(this,arguments);try{return inviteProfil()+h}catch(e){return h}}}
root.document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('button');if(!b)return;
 if(b.dataset.swipeback!==undefined&&S.view==='swipe'&&soirActif()&&!(S.deckIndex>0)){ev.preventDefault();ev.stopImmediatePropagation();S._soir7=null;S.slotTarget=null;S.now.envie7=null;S.view='accueil7';S.a7={step:'soir',mode:'soir',via:'courses'};root.render();return}
 if(b.dataset.p7profil!==undefined||b.dataset.p7plustard!==undefined){ev.preventDefault();ev.stopImmediatePropagation();P().invite7Vu=true;root.save&&root.save();if(b.dataset.p7profil!==undefined){S.view='profile';S.secOpen='repas'}root.render();root.scrollTo&&root.scrollTo(0,0)}},true);
/* ---------- 7.1 : le repas en cours (pour les contraintes des personnes à table) ---------- */
root.slot7=function(){if(!P().mode7)return null;if(S._slot7)return S._slot7;if(soirActif()&&(S.view==='swipe'||S.view==='replaceSwipe')&&Array.isArray(S.now&&S.now.qui7))return 'ce';if((S.view==='now'||S.view==='nowCheck')&&Array.isArray(S.now&&S.now.qui7))return 'ce';
 if(S.view==='swipe'||S.view==='replaceSwipe'){const ph=S.phases&&S.phases[S.phaseIndex];if(ph&&ph.slot==='mid')return 'midi';if(ph&&ph.slot==='eve')return 'soir'}return null};
function surSlot(s,fn){const o=S._slot7;S._slot7=s;try{return fn()}finally{S._slot7=o}}
root.surSlot7=surSlot;
/* nombre de personnes par repas, d'après « qui mange » */
if(typeof root.startWeek==='function'){const sw0=root.startWeek;root.startWeek=function(){try{if(P().mode7){const L=(P().membres||[]).filter(m=>m&&m.present!==false);S.week.midPeople=1+L.filter(m=>!(m.qui7&&m.qui7.midi===false)).length;S.week.evePeople=1+L.filter(m=>!(m.qui7&&m.qui7.soir===false)).length}}catch(e){}return sw0.apply(this,arguments)}}
/* « Je ne sais pas » pour les allergies : rappel sur chaque plat, pour les personnes à table */
function nspTable(){const G=gens(),s=root.slot7();return G.filter((m,i)=>m.alSt==='nsp'&&(i===0||!s||(s==='ce'?(S.now.qui7||[]).includes(i):!(m.qui7&&m.qui7[s]===false))))}
function nspHtml(){const L=nspTable();return L.length?`<p class="bwarn small p7-nsp" role="note">🏷️ Allergies de ${L.map(m=>esc(m.nom)).join(', ')} non précisées : vérifie les étiquettes, les sauces et les traces. <button class="linkbtn" data-go="profile">Préciser</button></p>`:''}
root.nspHtml7=nspHtml;
if(typeof root.safetyBox==='function'){const sb0=root.safetyBox;root.safetyBox=function(r){return nspHtml()+sb0.apply(this,arguments)}}
{const sw1=root.swipe;if(typeof sw1==='function')root.swipe=function(){const h=sw1.apply(this,arguments);try{return P().mode7?nspHtml()+h:h}catch(e){return h}}}
/* ce soir : l'envie oriente les 3 idées */
if(typeof root.nEvaluate==='function'){const ne0=root.nEvaluate;root.nEvaluate=function(r){const e=ne0.apply(this,arguments);const m=S.now&&S.now.envie7;if(!m||!e||e.score<=-999)return e;return {...e,score:e.score+envieBonus(r,m)}}}
if(typeof root.now==='function'){const now0=root.now;root.now=function(){let h=now0.apply(this,arguments);const m=S.now&&S.now.envie7;if(!P().mode7)return h;try{
 if(m&&S.now.step==='results'){const lab={leger:'légère',gourmand:'gourmande',rapide:'rapide',reconfort:'réconfort'}[m]||m;h=h.replace(/Avec ce que tu as : voici mes/,`Pour une envie ${lab}, voici mes`).replace(/ · il te manque [^<]*/g,'')}
 if(Array.isArray(S.now.qui7))h=nspHtml()+h}catch(e){}return h}}
if(typeof root.nowResults==='function'){const nr0=root.nowResults;root.nowResults=function(){const L=nr0.apply(this,arguments);if(!(S.now&&S.now.envie7))return L;return L.slice().sort((a,b)=>b.e.score-a.e.score)}}
/* ---------- premier lancement : le nouveau parcours remplace l'ancienne présentation ---------- */
let neuf=false;try{neuf=localStorage.getItem(K+'onboarded')!=='true'}catch(e){}
if(neuf&&S.view==='daily'){S.view='accueil7';S.a7={step:'mode',mode:null,edit:null}}
const render0=root.render;
root.render=function(){if(S.view==='accueil7'){if(!S.a7)S.a7={step:'mode',mode:null,edit:null};app.innerHTML=(root.topBar?root.topBar():'')+`<main class="p7-main">${accueil7()}</main>`;return}
 const r=render0.apply(this,arguments);if(S.view==='swipe'&&soirActif())app.querySelectorAll('.swipe-extra [data-addcourse]').forEach(x=>x.remove());if(S.a7avert!=null&&!root.document.querySelector('[aria-labelledby="g7t"]')){const d=root.document.createElement('div');d.innerHTML=avertHtml();app.appendChild(d.firstChild)}return r};
/* ---------- clics ---------- */
root.document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('button');if(!b)return;const D=b.dataset;
 const fin=()=>{ev.preventDefault();ev.stopImmediatePropagation();root.render()};
 if(D.g7keep!==undefined){S.a7avert=null;return fin()}
 if(D.g7off!==undefined){const i=Number(D.g7off);if(S.view==='accueil7'&&S.a7&&S.a7.brouillon)S.a7.brouillon.prot=false;else{const G=gens();if(G[i]){G[i].prot=false;ecrire(i,G[i])}P().grossProt=false}S.a7avert=null;root.save&&root.save();return fin()}
 if(D.dailyagain!==undefined){S.view='accueil7';S.a7={step:'mode',mode:null,edit:null};return fin()}/* « Refaire la présentation » ouvre le nouveau parcours */
 if(S.view!=='accueil7'||!S.a7)return;const A=S.a7,m=A.brouillon;
 if(D.p7mode){A.mode=D.p7mode;A.step='regime';return fin()}
 if(D.p7go){A.step=D.p7go;if(D.p7go==='famille'&&A.edit==null&&!complet(gens()[0])){A.edit=0;A.brouillon=null}return fin()}
 if(D.p7diet){P().diet=D.p7diet;root.save&&root.save();return fin()}
 if(D.p7edit!==undefined){A.edit=Number(D.p7edit);A.brouillon=null;return fin()}
 if(D.p7del!==undefined){const i=Number(D.p7del);if(i>0){P().membres.splice(i-1,1);root.save&&root.save()}return fin()}
 if(D.p7add!==undefined){A.edit=gens().length;A.brouillon={nom:'',age:'adulte',alSt:null,allergies:[],saSt:null,sante:[],prot:true};return fin()}
 if(!m&&!('p7fin' in D)&&!D.p7qui&&D.p7ce===undefined&&!D.p7envie&&D.p7lancer===undefined&&!D.p7via)return;
 if(D.p7age){m.age=D.p7age;return fin()}
 if(D.p7alst){m.alSt=D.p7alst;if(m.alSt!=='oui')m.allergies=[];return fin()}
 if(D.p7al){const i=m.allergies.indexOf(D.p7al);i<0?m.allergies.push(D.p7al):m.allergies.splice(i,1);return fin()}
 if(D.p7autreadd!==undefined){const inp=root.document.querySelector('[data-p7autre]');for(const x of String(inp&&inp.value||'').split(',').map(s=>s.trim()).filter(Boolean))if(!m.allergies.some(y=>y.toLowerCase()===x.toLowerCase()))m.allergies.push(x);return fin()}
 if(D.p7sast){m.saSt=D.p7sast;if(m.saSt!=='oui')m.sante=[];return fin()}
 if(D.p7sante){const i=m.sante.indexOf(D.p7sante);i<0?m.sante.push(D.p7sante):m.sante.splice(i,1);if(D.p7sante==='enceinte'&&i<0)m.prot=true;return fin()}
 if(D.p7protoff!==undefined){S.a7avert=A.edit;return fin()}
 if(D.p7proton!==undefined){m.prot=true;return fin()}
 if(D.p7ok!==undefined){if(!complet(m))return fin();m.nom=String(m.nom||'').trim()||(A.edit?'Personne '+(A.edit+1):'Moi');ecrire(A.edit,m);A.edit=null;A.brouillon=null;return fin()}
 if(D.p7fin!==undefined){if(!gens().every(complet))return fin();appliquer();if(A.mode==='soir'){A.step='soir';if(!Array.isArray(S.now.qui7))S.now.qui7=gens().map((_,i)=>i);return fin()}if(gens().length>1){A.step='qui';return fin()}ev.preventDefault();ev.stopImmediatePropagation();lancer(A.mode||'semaine');return}
 if(D.p7qui){const[i,k]=D.p7qui.split('|').map(x=>isNaN(x)?x:Number(x));const L=P().membres;if(i>0&&L[i-1]){const q=L[i-1].qui7||(L[i-1].qui7={midi:true,soir:true});q[k]=!(q[k]!==false);root.save&&root.save()}return fin()}
 if(D.p7ce!==undefined){const i=Number(D.p7ce),q=S.now.qui7||(S.now.qui7=[0]);const j=q.indexOf(i);if(j<0)q.push(i);else if(q.length>1)q.splice(j,1);return fin()}
 if(D.p7via){ev.preventDefault();ev.stopImmediatePropagation();A.via=A.via===D.p7via?null:D.p7via;return fin()}
 if(D.p7envie){ev.preventDefault();ev.stopImmediatePropagation();lancerSoir(D.p7envie);return}
 if(D.p7lancer!==undefined){ev.preventDefault();ev.stopImmediatePropagation();lancer(A.mode||'semaine');return}
},true);
root.document.addEventListener('input',ev=>{const t=ev.target;if(t&&t.dataset&&t.dataset.p7nom!==undefined&&S.a7&&S.a7.brouillon)S.a7.brouillon.nom=t.value},true);
})(window);
