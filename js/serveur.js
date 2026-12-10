/* DeliSwipe — LIEN AVEC LE SERVEUR (Supabase) 0.1 (6.4.0-beta.8).
   - Le moteur reste sur le PC de la personne : ici on lit seulement ses RÉSULTATS, recette par recette.
   - La clé ci-dessous est la clé PUBLIQUE (publishable) : elle est faite pour être dans l'app. La clé secrète n'est jamais ici.
   - Statistiques anonymes (+1 par événement, aucun identifiant), réglages globaux (fêtes, modules), retours testeurs.
   - Premium / pubs : prévus mais ÉTEINTS (réglages premium_actif = false, pubs_actives = false) : tout reste gratuit.
   - Hors connexion ou serveur injoignable : l'app marche comme avant (rien ne bloque). */
(function(root){
if(typeof state==='undefined')return;
const URL='https://vpgmogaauycrozgitxnw.supabase.co',CLE='sb_publishable_m7z5qaPnCa9Zj-JHiomJrQ_W7cIfKuq';
const H={'apikey':CLE,'Authorization':'Bearer '+CLE,'Content-Type':'application/json'};
const S=state,REG={fete_forcee:'auto',modules_beta:{},premium_actif:false,pubs_actives:false,message_accueil:''};
let pret=false;
/* avec un compte connecté, on envoie son jeton (les règles du serveur savent alors qui parle) ; sinon la clé publique seule */
async function entetes(){const t=root.SRAuth?await root.SRAuth.jeton().catch(()=>null):null;return Object.assign({},H,t?{'Authorization':'Bearer '+t}:{})}
function fonction(nom,args){return entetes().then(h=>root.fetch(URL+'/functions/v1/'+nom,{method:'POST',headers:h,body:JSON.stringify(args||{})})).then(r=>r.json().catch(()=>null))}
/* o.keepalive : l'envoi continue même si l'app passe en arrière-plan ou se ferme (sinon le téléphone peut le couper) */
function rpc(nom,args,o,essai){return entetes().then(h=>root.fetch(URL+'/rest/v1/rpc/'+nom,{method:'POST',headers:h,body:JSON.stringify(args||{}),keepalive:!!(o&&o.keepalive)})).then(r=>r.ok?r.json().catch(()=>null):(r.status>=500&&!essai?new Promise(ok=>setTimeout(ok,1500)).then(()=>rpc(nom,args,o,1)):Promise.reject(r.status)))}/* 6.17.2 : une erreur 500 passagère = un nouvel essai 1,5 s plus tard */
const statsOk=()=>{try{return root.localStorage.getItem('deliswipe_stats_ok')==='1'}catch(e){return false}};function compter(evt){if(!statsOk())return;try{rpc('compter',{evt}).catch(()=>{})}catch(e){}}/* 6.17.2 : comme promis dans la politique de confidentialité, rien n'est compté sans ton accord */
function reglages(){return root.fetch(URL+'/rest/v1/reglages?select=cle,valeur',{headers:H}).then(r=>r.ok?r.json():[]).then(L=>{(L||[]).forEach(x=>REG[x.cle]=x.valeur);pret=true;appliquerFete();accueil();if(typeof root.render==='function')root.render()}).catch(()=>{})}
/* Fête forcée par l'admin : « auto » = selon la date (comme avant), « aucune » = pas de fête, sinon l'identifiant (saint_nicolas, noel…) */
const fete0=root.currentFete;
function appliquerFete(){if(typeof fete0!=='function')return;root.currentFete=function(){const f=REG.fete_forcee;
 try{if(new URLSearchParams(root.location.search).get('fete'))return fete0()}catch(e){}
 if(!f||f==='auto')return fete0();if(f==='aucune')return null;
 const L=(typeof FETES!=='undefined'?FETES:root.FETES)||[],x=L.find(x=>x.id===f);if(!x)return fete0();
 /* même forme que la fête du calendrier : prochaine date et nombre de jours */
 try{const t=new Date();t.setHours(0,0,0,0);let d=x.d(t.getFullYear());if(+d<+t-864e5*(x.ap||0))d=x.d(t.getFullYear()+1);return Object.assign({},x,{date:d,jours:Math.max(0,Math.round((d-t)/864e5))})}catch(e){return Object.assign({},x)}}}
/* Message d'accueil choisi dans l'admin : montré une fois par message */
function accueil(){const m=typeof REG.message_accueil==='string'?REG.message_accueil.trim():'';if(!m)return;try{if(root.localStorage.getItem('swiperepas_msg_vu')===m)return;root.localStorage.setItem('swiperepas_msg_vu',m)}catch(e){}if(typeof root.toast==='function')root.toast('🧑‍🍳 '+m)}
/* état d'une fonction (réglé dans l'admin) : 'on' = ouverte, 'off' = éteinte, 'verrou' = premium et la personne n'a pas le premium.
   Anciennes valeurs acceptées : true = gratuit, false = éteint. Premium éteint dans l'admin = tout le monde y a accès. */
function etat(k){const v=(REG.modules_beta||{})[k];if(v===false||v==='off')return 'off';
 const prem=!!(S.compte&&S.compte.premium);
 if(v==='premium'&&REG.premium_actif&&!prem)return 'verrou';if(v==='pub'&&REG.pubs_actives&&!prem)return 'pub';return 'on'}
const module_actif=k=>{const e=etat(k);return e==='on'||e==='pub'};
/* Droits : préparés pour le premium, mais tout est ouvert tant que premium_actif = false */
function droits(){return{formule:'gratuit',premium_actif:!!REG.premium_actif,pubs:!!REG.pubs_actives,acces:fonction=>true}}   /* tant que le premium n'existe pas, toutes les fonctions sont ouvertes */
function emplacementPub(){return REG.pubs_actives?'<div class="pub6 muted"><small>Espace partenaire</small></div>':''}
/* Remplacements d'une recette : résultats du moteur servis par le serveur (un par un) */
const CACHE={};
function remplacements(r){const k=(r._sr&&r._sr.k)||r[1]+'|'+r[4];if(CACHE[k]!==undefined)return CACHE[k];CACHE[k]=null;
 rpc('remplacements_recette',{cle_recette:k}).then(d=>{CACHE[k]=d?versRecette(r,d):false;if(typeof root.render==='function')root.render()}).catch(()=>{CACHE[k]=false;if(typeof root.render==='function')root.render()});return null}
function versRecette(r,d){const R=d.resultats||{};return{titre:r[1],cle:(r._sr&&r._sr.k)||r[1]+'|'+r[4],version:d.version,ingredients:(d.ingredients||[]).map(g=>({nom:g.nom,quantite:g.quantite,raison:g.cles?null:'ingrédient non reconnu par le moteur',par_profil:g.cles?Object.fromEntries(Object.entries(g.cles).map(([p,c])=>[p,R[c]||{resultat:'UNKNOWN',raison:'résultat absent du serveur'}])):null}))}}
function documentMoteur(nom){return rpc('document_moteur',{nom_doc:nom})}
function retour(o){try{entetes().then(h=>root.fetch(URL+'/rest/v1/retours',{method:'POST',headers:Object.assign({'Prefer':'return=minimal'},h),body:JSON.stringify({cas:String(o.cas||'').slice(0,300),cible:String(o.cible||'').slice(0,120),avis:o.avis,version:String(o.version||'').slice(0,60)})})).catch(()=>{})}catch(e){}}
root.SRServeur={module_actif,etat,rpc,fonction,compter,reglages:()=>REG,pret:()=>pret,droits,emplacementPub,remplacements,documentMoteur,retour,URL};
/* compteurs anonymes */
if(statsOk())compter('visite');else{let n=0;const t=setInterval(()=>{if(statsOk()){clearInterval(t);compter('visite')}else if(++n>200)clearInterval(t)},3000)}
const app=root.document.getElementById('app');
if(app&&app.addEventListener)app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.dataset)return;const D=b.dataset;
 if(D.recipe!==undefined)compter('recette_vue');else if(D.cook!==undefined)compter('mode_cuisine');else if(D.autoplan!==undefined)compter('semaine_generee');
 else if(D.go==='shopping')compter('courses_ouvertes');else if(D.bring!==undefined)compter('remplacement_ouvert')},true);
reglages();
})(typeof window!=='undefined'?window:globalThis);
