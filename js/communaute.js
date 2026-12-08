/* DeliSwipe — SUGGESTIONS DE LA COMMUNAUTÉ (6.12.0)
   Demande de Jérémy : dans la fenêtre « Changer <ingrédient> », sous les alternatives, une partie
   « 👥 Suggestions de la communauté » (ex. sanglier à la place du porc dans la carbonade) et un champ pour proposer.
   Serveur : suggerer_ingredient / suggestions_recette (tools/supabase/suggestions_communaute.sql). Ce qui s'affiche
   dépend du réglage admin « suggestions_mode » (validation dans l'admin par défaut).
   Un ingrédient proposé qui n'existe pas dans le dictionnaire reprend les valeurs nutritionnelles de celui qu'il
   remplace (approximation), gardé dans localStorage sr517_ingCommu. Aucune donnée personnelle n'est envoyée :
   seulement la recette, les deux ingrédients et l'identifiant d'appareil tiré au hasard (celui du journal). */
(function(root){
if(typeof state==='undefined'||typeof root.modal!=='function')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const SUPA='https://vpgmogaauycrozgitxnw.supabase.co',PUB='sb_publishable_m7z5qaPnCa9Zj-JHiomJrQ_W7cIfKuq',H={apikey:PUB,Authorization:'Bearer '+PUB,'Content-Type':'application/json'};
const rpc=(n,a)=>fetch(SUPA+'/rest/v1/rpc/'+n,{method:'POST',headers:H,body:JSON.stringify(a||{})}).then(async r=>{if(!r.ok)throw new Error(r.status);const t=await r.text();return t?JSON.parse(t):null});
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const toast=m=>{try{typeof root.toast==='function'&&root.toast(m)}catch(e){}};
const KI='sr517_ingCommu',KP='sr517_suggestionsEnvoyees';
const lireJ=(k,d)=>{try{return JSON.parse(root.localStorage.getItem(k)||'null')||d}catch(e){return d}};
const ecrireJ=(k,v)=>{try{root.localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let COMMU=lireJ(KI,{}),ENV=lireJ(KP,{});
function appareil(){let a=null;try{a=JSON.parse(root.localStorage.getItem('deliswipe_appareil')||'null')}catch(e){}
 if(!a||!a.id){a={id:(root.crypto&&root.crypto.randomUUID?root.crypto.randomUUID():String(Math.random()).slice(2)+Date.now()),depuis:Date.now()};try{root.localStorage.setItem('deliswipe_appareil',JSON.stringify(a))}catch(e){}}return a.id}
/* même clé que les échanges d'ingrédients de l'app (state.swaps) : le titre d'origine */
function cle(i){try{const o=(typeof ORIG!=='undefined'&&ORIG&&ORIG[i])||S.recipes[i];return o?o[1]:''}catch(e){const r=S.recipes[i];return r?r[1]:''}}
const ingOk=()=>typeof ING!=='undefined'&&ING&&Object.keys(ING).length>0;
/* un ingrédient de la communauté inconnu du dictionnaire : mêmes valeurs que celui qu'il remplace */
function assurer(){if(!ingOk())return false;let n=0;for(const[v,d]of Object.entries(COMMU)){if(!ING[v]&&ING[d]){ING[v]=Object.assign({},ING[d],{communaute:d});n++}}return n>0}
const CACHE=new Map(),ENCOURS=new Set();
function charger(k){if(!k||CACHE.has(k)||ENCOURS.has(k))return;ENCOURS.add(k);
 rpc('suggestions_recette',{recette:k}).then(L=>{CACHE.set(k,Array.isArray(L)?L:[])}).catch(()=>CACHE.set(k,[])).finally(()=>{ENCOURS.delete(k);if(S.sub6&&typeof root.render==='function')root.render()})}
function section(i,de){const k=cle(i);charger(k);const L=(CACHE.get(k)||[]).filter(x=>x.de===de);const envoye=(ENV[k]||{})[de];
 const items=L.map(x=>`<button class="ing6" data-commswap="${i}|${esc(de)}|${esc(x.vers)}"><span>${esc(x.vers)}</span><b>${x.personnes>1?x.personnes+' personnes':''}</b><i>›</i></button>`).join('');
 return `<section class="commu7"><p class="muted small">👥 Suggestions de la communauté</p>${items?`<div class="ings6">${items}</div>`:(CACHE.has(k)?'<p class="muted small commu7-vide">Pas encore de suggestion pour cette recette.</p>':'')}
 <form class="commu7-f" data-commform="${i}|${esc(de)}"><input name="v" maxlength="40" autocomplete="off" placeholder="Autre chose ? ex. sanglier" aria-label="Proposer un ingrédient"><button class="chip" type="submit">Proposer</button></form>${envoye?`<p class="muted small">Merci ! Tu as proposé « ${esc(envoye)} ».</p>`:''}</section>`}
const m0=root.modal;root.modal=function(i){const h=m0.apply(this,arguments);try{const de=S.sub6;if(!de||de==='__sauce'||S.modal==null)return h;
 const sec=section(S.modal,de),k=h.lastIndexOf('<div class="chips">');return k>=0?h.slice(0,k)+sec+h.slice(k):h}catch(e){return h}};
/* appliquer : comme un échange d'ingrédient de l'app (state.swaps), avec l'ingrédient ajouté au dictionnaire si besoin */
function appliquer(i,de,vers){if(!ingOk())return;if(!ING[vers]){const base=ING[de]&&!ING[de].communaute?de:(COMMU[de]||(ING[de]?de:null));if(!base||!ING[base])return toast('Je ne peux pas encore calculer cet ingrédient');COMMU[vers]=base;ecrireJ(KI,COMMU);assurer()}
 const key=cle(i),sw=S.swaps[key]||{},orig=Object.entries(sw).find(([a,v])=>v===de),src=orig?orig[0]:de;S.swaps[key]=Object.assign({},sw,{[src]:vers});
 try{root.localStorage.setItem('sr517_swaps',JSON.stringify(S.swaps))}catch(e){}
 try{root.SRJournal&&root.SRJournal.noter&&root.SRJournal.noter('modif',S.recipes[i],{quoi:'communaute',de:String(de).slice(0,50),vers:String(vers).slice(0,50)})}catch(e){}
 S.sub6=null;S.ingEdit=null;try{adaptAll(true)}catch(e){}toast(`C’est noté : ${vers} à la place de ${de}`);root.render()}
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-commswap]');if(!b)return;e.stopPropagation();e.preventDefault();const[i,de,vers]=b.dataset.commswap.split('|');appliquer(Number(i),de,vers)},true);
app.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('[data-commform]');if(!f)return;e.preventDefault();e.stopPropagation();
 const[i,de]=f.dataset.commform.split('|'),v=String(f.v.value||'').trim().toLowerCase().replace(/\s+/g,' ');
 if(v.length<2||v.length>40||!/^[a-zà-öø-ÿœæ' -]+$/.test(v))return toast('Écris juste le nom de l’ingrédient (lettres seulement)');
 const k=cle(Number(i));rpc('suggerer_ingredient',{recette:k,de,vers:v,appareil:appareil()}).then(x=>{
  if(x==='ok'){(ENV[k]=ENV[k]||{})[de]=v;ecrireJ(KP,ENV);toast('Merci ! Ta suggestion est envoyée');CACHE.delete(k);root.render()}
  else if(x==='trop')toast('Beaucoup de suggestions aujourd’hui : réessaie demain');else toast('Écris juste le nom de l’ingrédient')}).catch(()=>toast('Pas de connexion : réessaie plus tard'))},true);
const r0=root.render;root.render=function(){try{if(assurer())adaptAll(true)}catch(e){}return r0.apply(this,arguments)};
const st=doc.createElement('style');st.textContent='.commu7{margin:1rem 0 .6rem;border-top:1px solid rgba(0,0,0,.06);padding-top:.7rem}.commu7-f{display:flex;gap:.5rem;margin-top:.5rem}.commu7-f input{flex:1;min-width:0;font:inherit;padding:.55rem .75rem;border-radius:12px;border:1px solid var(--border,#E9DCC3);background:#fff}.commu7-vide{margin:.2rem 0}';doc.head.appendChild(st);
root.SRCommunaute={cle,_cache:CACHE,_commu:()=>COMMU};
})(window);
