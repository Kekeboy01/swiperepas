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
function ecranMode(){return `<div class="p7">${dsay('Salut, moi c’est Daily ! On fait quoi aujourd’hui ?')}${MODES.map(([k,t,d])=>`<button class="p7-mode ${S.a7.mode===k?'on':''}" data-p7mode="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}<p class="muted small center">Tu pourras changer de mode à tout moment.</p>${typeof root.vitrineHtml==='function'?root.vitrineHtml():''}</div>`}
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
function accueil7(){const st=S.a7.step;const body=st==='regime'?ecranRegime():st==='famille'?ecranFamille():ecranMode();return body+(S.a7avert!=null?avertHtml():'')}
root.accueil7=accueil7;
/* ---------- lancer le mode choisi ---------- */
function lancer(mode){appliquer();try{localStorage.setItem(K+'onboarded','true')}catch(e){}P().mode7=mode;root.save&&root.save();S.a7=null;
 if(mode==='soir'){Object.assign(S.now,{step:'protein',people:P().people||1});S.view='now'}
 else if(mode==='prep'){P().prepMeal=true;P().mealprep='oui';P()._mp='oui';if(typeof root.preparer6==='function')return root.preparer6();S.view='prep'}
 else{P().prepMeal=false;P().mealprep='non';P()._mp='non';if(typeof root.preparer6==='function')return root.preparer6();S.view='weekSetup';S.weekStep=0}
 root.render();root.scrollTo&&root.scrollTo(0,0)}
root.lancerMode7=lancer;
/* ---------- premier lancement : le nouveau parcours remplace l'ancienne présentation ---------- */
let neuf=false;try{neuf=localStorage.getItem(K+'onboarded')!=='true'}catch(e){}
if(neuf&&S.view==='daily'){S.view='accueil7';S.a7={step:'mode',mode:null,edit:null}}
const render0=root.render;
root.render=function(){if(S.view==='accueil7'){if(!S.a7)S.a7={step:'mode',mode:null,edit:null};app.innerHTML=(root.topBar?root.topBar():'')+`<main class="p7-main">${accueil7()}</main>`;return}
 const r=render0.apply(this,arguments);if(S.a7avert!=null&&!root.document.querySelector('[aria-labelledby="g7t"]')){const d=root.document.createElement('div');d.innerHTML=avertHtml();app.appendChild(d.firstChild)}return r};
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
 if(!m&&!('p7fin' in D))return;
 if(D.p7age){m.age=D.p7age;return fin()}
 if(D.p7alst){m.alSt=D.p7alst;if(m.alSt!=='oui')m.allergies=[];return fin()}
 if(D.p7al){const i=m.allergies.indexOf(D.p7al);i<0?m.allergies.push(D.p7al):m.allergies.splice(i,1);return fin()}
 if(D.p7autreadd!==undefined){const inp=root.document.querySelector('[data-p7autre]');for(const x of String(inp&&inp.value||'').split(',').map(s=>s.trim()).filter(Boolean))if(!m.allergies.some(y=>y.toLowerCase()===x.toLowerCase()))m.allergies.push(x);return fin()}
 if(D.p7sast){m.saSt=D.p7sast;if(m.saSt!=='oui')m.sante=[];return fin()}
 if(D.p7sante){const i=m.sante.indexOf(D.p7sante);i<0?m.sante.push(D.p7sante):m.sante.splice(i,1);if(D.p7sante==='enceinte'&&i<0)m.prot=true;return fin()}
 if(D.p7protoff!==undefined){S.a7avert=A.edit;return fin()}
 if(D.p7proton!==undefined){m.prot=true;return fin()}
 if(D.p7ok!==undefined){if(!complet(m))return fin();m.nom=String(m.nom||'').trim()||(A.edit?'Personne '+(A.edit+1):'Moi');ecrire(A.edit,m);A.edit=null;A.brouillon=null;return fin()}
 if(D.p7fin!==undefined){if(!gens().every(complet))return fin();ev.preventDefault();ev.stopImmediatePropagation();lancer(A.mode||'semaine');return}
},true);
root.document.addEventListener('input',ev=>{const t=ev.target;if(t&&t.dataset&&t.dataset.p7nom!==undefined&&S.a7&&S.a7.brouillon)S.a7.brouillon.nom=t.value},true);
})(window);
