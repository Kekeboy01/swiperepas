/* DeliSwipe — « PROGRAMMER » EN BOUTONS (6.7.2).
   Remplace les fenêtres de texte (« Ex. mercredi soir ») par une petite fiche : le jour, le repas, le nombre de personnes,
   (les courses suivent toutes seules le planning : plus de double ajout). Sert partout où il y a « Programmer » : fiche recette, Daily devine, recherche. */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const JOURS=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
function debut(){let s='';try{s=JSON.parse(root.localStorage.getItem('sr517_weekStart')||'""')}catch(e){}
 if(!s){const t=new Date();t.setHours(12);t.setDate(t.getDate()-((t.getDay()+6)%7));s=t.toISOString().slice(0,10)}return new Date(s+'T12:00:00')}
const estDessert=r=>{try{return typeof searchType==='function'&&searchType(r)==='dessert'}catch(e){return false}};
const estEntree=r=>{try{return typeof searchType==='function'&&searchType(r)==='entree'}catch(e){return false}};
const slotSpecial=r=>{try{const t=searchType(r);return t==='petitdej'?[8,'🥐 Petit-déj']:t==='collation'?[9,'🍎 Collation']:null}catch(e){return null}};
let F=null;
function fiche(){const r=S.recipes[F.i];if(!r)return fermer();const d0=debut(),auj=new Date();auj.setHours(12,0,0,0);
 const slots=slotSpecial(r)?[slotSpecial(r)]:estDessert(r)?[[2,'🍰 Dessert']]:estEntree(r)?[[7,'🥗 Entrée']]:[[0,'☀️ Midi'],[1,'🌙 Soir']];if(!slots.some(s=>s[0]===F.s))F.s=slots[slots.length-1][0];
 const jours=[...Array(7)].map((_,k)=>{const d=new Date(d0);d.setDate(d.getDate()+k);return [k,JOURS[d.getDay()]+' '+d.getDate(),+d<+auj-864e5/2]});
 const cle=F.d+'-'+F.s,occ=S.planner&&S.planner[cle]!=null&&S.recipes[S.planner[cle]];
 const el=doc.querySelector('.prog7m');el.innerHTML=`<article class="sheet"><button class="chip" data-pgclose style="float:right">✕</button><h2 style="margin:.2rem 0 .1rem">📅 Programmer</h2><p class="muted" style="margin:0 0 .8rem">${esc(r[1])}</p>
 <p style="margin:.4rem 0"><b>Quel jour ?</b></p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:.4rem">${jours.map(([k,l,passe])=>`<button class="chip" data-pgd="${k}" style="padding:.55rem .2rem;${F.d===k?'background:var(--brand,#B5294E);color:#fff;':''}${passe?'opacity:.5':''}">${l}</button>`).join('')}</div>
 <p style="margin:.9rem 0 .4rem"><b>Quel repas ?</b></p><div style="display:flex;gap:.4rem">${slots.map(([k,l])=>`<button class="chip" data-pgs="${k}" style="flex:1;padding:.6rem;${F.s===k?'background:var(--brand,#B5294E);color:#fff;':''}">${l}</button>`).join('')}</div>
 ${occ?`<p class="muted" style="margin:.5rem 0 0"><small>⚠️ Déjà prévu : <b>${esc(occ[1])}</b> (il sera remplacé)</small></p>`:''}
 <div style="display:flex;align-items:center;justify-content:space-between;margin:.9rem 0"><b>Pour combien ?</b><span style="display:flex;align-items:center;gap:.6rem"><button class="chip" data-pgp="-1" style="width:2.4rem">−</button><b style="min-width:1.5rem;text-align:center">${F.p}</b><button class="chip" data-pgp="1" style="width:2.4rem">＋</button></span></div>
 <p class="muted" style="margin:.2rem 0 1rem"><small>🛒 Les ingrédients s’ajoutent tout seuls à ta liste de courses.</small></p>
 <button class="btn wide" data-pgok ${F.d==null?'disabled':''}>${F.d==null?'Choisis un jour':'✅ Programmer'}</button></article>`}
function ouvrir(i){const r=S.recipes[i];if(!r)return;const p=S.profile||{};
 F={i,d:null,s:slotSpecial(r)?slotSpecial(r)[0]:estDessert(r)?2:estEntree(r)?7:1,p:Math.max(1,Math.min(12,Number(p.people)||2))};
 let el=doc.querySelector('.prog7m');if(!el){el=doc.createElement('div');el.className='modal prog7m';el.style.zIndex='60';doc.body.appendChild(el)}fiche()}
function fermer(){F=null;const el=doc.querySelector('.prog7m');if(el)el.remove()}
function valider(){const k=F.d+'-'+F.s,i=F.i,p=F.p;S.planner=S.planner||{};S.planner[k]=i;S.plannerPeople=S.plannerPeople||{};S.plannerPeople[k]=p;
 if(typeof save==='function')save();fermer();
 try{if(root.SRJournal)root.SRJournal.noter('programme',S.recipes[i],{repas:k.split('-')[1],pers:p})}catch(e){}
 const d=debut();d.setDate(d.getDate()+Number(k.split('-')[0]));
 if(typeof root.toast==='function')root.toast(`📅 Programmé ${['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][d.getDay()]} ${k.endsWith('-0')?'midi':k.endsWith('-1')?'soir':'(dessert)'} pour ${p} · ajouté aux courses`);
 if(typeof root.render==='function')root.render()}
doc.addEventListener('click',e=>{if(!F)return;const b=e.target.closest&&e.target.closest('.prog7m [data-pgclose],.prog7m [data-pgd],.prog7m [data-pgs],.prog7m [data-pgp],.prog7m [data-pgok],.prog7m [data-pgc]');
 if(!b){if(e.target.classList&&e.target.classList.contains('prog7m'))fermer();return}const D=b.dataset;
 if(D.pgc!==undefined){F.c=b.checked;return}
 e.stopPropagation();
 if(D.pgclose!==undefined)return fermer();
 if(D.pgd!==undefined)F.d=Number(D.pgd);if(D.pgs!==undefined)F.s=Number(D.pgs);if(D.pgp!==undefined)F.p=Math.max(1,Math.min(12,F.p+Number(D.pgp)));
 if(D.pgok!==undefined&&F.d!=null)return valider();fiche()},true);
/* tous les « Programmer » de l'app passent par ici */
root.program=function(i){ouvrir(Number(i))};
root.SRProgrammer={ouvrir};
})(typeof window!=='undefined'?window:globalThis);
