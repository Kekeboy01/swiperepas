/* DeliSwipe — GOÛT COLLECTIF ANONYME (6.8.0).
   L'app note ce qui se passe sur les plats : gardé (oui), refusé (non), ouvert (vue), cuisiné, modifié (ingrédient, sauce,
   adaptation), retour en arrière au swipe. Les notes partent par petits paquets au serveur, SANS aucun identifiant :
   juste « Pâtes carbonara : +1 oui » et ses traits (« p:porc », « f:pates », « p:porc&f:pates »).
   Le serveur additionne tout → « profil type » (ce que les gens aiment ou pas), que le moteur de goût utilise
   pour les nouveaux utilisateurs et que l'admin voit dans « 📈 Ce qui plaît ». Jamais d'allergies ni de santé. */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const KQ='deliswipe_gout_file';
const PRINC=/^[pftsc]:/;
function traitsDe(r){try{const f=(root.SRGout?root.SRGout.traits(r):[]).filter(k=>PRINC.test(k)&&!/:aucun$/.test(k)).sort(),out=f.slice();
 for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(f[i].split(':')[0]!==f[j].split(':')[0])out.push(f[i]+'&'+f[j]);return out.slice(0,40)}catch(e){return []}}
function file(){try{return JSON.parse(root.localStorage.getItem(KQ)||'[]')}catch(e){return []}}
const coupe=()=>{try{return root.localStorage.getItem('deliswipe_stats_off')==='1'||root.localStorage.getItem('deliswipe_stats_ok')!=='1'}catch(e){return true}};   /* 6.9.0 : accord explicite obligatoire */
function noter(r,e){if(!r||!r[1]||coupe())return;const L=file();const x={r:String(r[1]).slice(0,140),e};if(e==='oui'||e==='non'||e==='cuisine')x.t=traitsDe(r);
 L.push(x);try{root.localStorage.setItem(KQ,JSON.stringify(L.slice(-300)))}catch(er){}}
let envoi=false;
async function envoyer(){if(envoi||coupe()||!root.SRServeur||!root.navigator.onLine)return;const L=file();if(!L.length)return;envoi=true;const lot=L.slice(0,60);
 try{await root.SRServeur.rpc('gout_signaler',{lignes:lot},{keepalive:true});const reste=file().slice(lot.length);root.localStorage.setItem(KQ,JSON.stringify(reste))}catch(e){}envoi=false}
const R=i=>S.recipes[Number(i)];
/* une seule « vue » / « modif » par plat et par jour sur cet appareil (on ne compte pas 10 fois la même ouverture) */
const deja=new Set();const unique=(r,e)=>{const k=e+'|'+(r&&r[1])+'|'+new Date().toDateString();if(deja.has(k))return false;deja.add(k);return true};
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.dataset)return;const D=b.dataset;
 try{
  if(D.swipe!==undefined){const r=S.deck&&S.deck[S.deckIndex];const p=S.phases&&S.phases[S.phaseIndex];if(r&&(!p||p.type==='meal'||p.type==='dessert'))noter(r,D.swipe==='yes'?'oui':'non');return}
  if(D.swipeback!==undefined){const r=S.deck&&S.deck[S.deckIndex-1];if(r)noter(r,'retour');return}
  if(D.recipe!==undefined){const r=R(D.recipe);if(r&&unique(r,'vue'))noter(r,'vue');return}
  if(D.cook!==undefined||D.cooked!==undefined){const r=R(D.cook!==undefined?D.cook:D.cooked);if(r&&unique(r,'cuisine'))noter(r,'cuisine');return}
  if(D.ingswap!==undefined||D.sauce!==undefined||D.adapton!==undefined){const r=S.modal!=null?R(S.modal):null;if(r&&unique(r,'modif'))noter(r,'modif');return}
 }catch(er){}},true);
setInterval(envoyer,20000);setTimeout(envoyer,8000);
doc.addEventListener('visibilitychange',()=>{if(doc.visibilityState==='hidden')envoyer()});

/* ---------- profil type : récupéré une fois par jour, gardé pour le hors-connexion ---------- */
const KP='deliswipe_profil_type';
function charger(){let P=null;try{P=JSON.parse(root.localStorage.getItem(KP)||'null')}catch(e){}
 if(P&&P._recu&&Date.now()-P._recu<864e5)return;
 if(!root.SRServeur)return;root.SRServeur.rpc('profil_type').then(d=>{if(d&&d.traits){d._recu=Date.now();try{root.localStorage.setItem(KP,JSON.stringify(d))}catch(e){}}}).catch(()=>{})}
setTimeout(charger,4000);
/* 7.4.0 : « les familles qui gardent X gardent aussi Y », calculé chaque nuit par le serveur (au moins 5 familles par association).
   Récupéré une fois par jour et gardé sur le téléphone : serveur ou PC éteint, Daily garde le dernier résultat. */
const KA='deliswipe_associations';
function chargerAssociations(){let A=null;try{A=JSON.parse(root.localStorage.getItem(KA)||'null')}catch(e){}
 if(A&&A._recu&&Date.now()-A._recu<864e5)return;if(!root.SRServeur)return;
 root.SRServeur.rpc('associations_collectives').then(d=>{if(d&&d.paires&&typeof d.paires==='object'){d._recu=Date.now();try{root.localStorage.setItem(KA,JSON.stringify(d))}catch(e){}}}).catch(()=>{})}
setTimeout(chargerAssociations,6000);
root.SRCollectif={noter,envoyer,profil:()=>{try{return JSON.parse(root.localStorage.getItem(KP)||'null')}catch(e){return null}},
 associations:()=>{try{return JSON.parse(root.localStorage.getItem(KA)||'null')}catch(e){return null}}};
})(typeof window!=='undefined'?window:globalThis);
