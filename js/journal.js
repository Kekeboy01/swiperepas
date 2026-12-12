/* DeliSwipe — JOURNAL D'ÉVÉNEMENTS PSEUDONYME (6.8.2).
   Ce qui est noté : chaque carte montrée (et sa position), gardé, refusé, retour, fiche ouverte, programmé, cuisiné, note,
   favori, ingrédient changé, recherche (mots normalisés + nombre de résultats), semaine validée.
   Avec : un identifiant d'appareil tiré au hasard (renouvelé tous les 90 jours, jamais relié au compte ni à l'e-mail),
   une session, le jour, la version du moteur. Jamais d'allergies, de santé, de nom ni de texte libre.
   Le serveur garde ces lignes 90 jours (effacement automatique), puis seulement des totaux.
   Profil → Aide → « Statistiques anonymes » permet de tout couper (journal + goût collectif).
   6.9.0 (07/12/2026) : ACCORD DEMANDÉ D'ABORD. Rien n'est noté ni envoyé tant que la personne n'a pas dit « D'accord »
   (petite bande, une seule fois, après l'accueil). « Non merci » = tout reste coupé. Modifiable à tout moment dans Profil → Aide. */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const MOTEUR='gout-6.8.4',KA='deliswipe_appareil',KQ='deliswipe_journal_file',KOFF='deliswipe_stats_off',KOK='deliswipe_stats_ok';
const lire=k=>{try{return root.localStorage.getItem(k)}catch(e){return null}};
const ecrire=(k,v)=>{try{root.localStorage.setItem(k,v)}catch(e){}};
const coupe=()=>lire(KOFF)==='1'||lire(KOK)!=='1';   /* accord explicite obligatoire (KOK = '1') */
const uuid=()=>{try{if(root.crypto&&root.crypto.randomUUID)return root.crypto.randomUUID()}catch(e){}return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16))};
function appareil(){let a=null;try{a=JSON.parse(lire(KA)||'null')}catch(e){}
 if(!a||!a.id||Date.now()-(a.depuis||0)>90*864e5){a={id:uuid(),depuis:Date.now()};ecrire(KA,JSON.stringify(a))}return a.id}
/* 7.2.0 : version réelle du moteur de goût (data/moteur.json), pour comparer les versions entre elles dans le bilan */
const moteur=()=>{try{const v=root.SRGout&&root.SRGout.version&&root.SRGout.version();if(v)return String(v).slice(0,30)}catch(e){}return MOTEUR};
let sess=null,derniere=0;
function session(){const n=Date.now();if(!sess||n-derniere>30*60000)sess=uuid().slice(0,8);derniere=n;return sess}
const jour=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const titre=r=>Array.isArray(r)?String(r[1]||'').slice(0,140):r?String(r).slice(0,140):null;
const DEPUIS=new Map();
/* 6.15.0 « ça existe tout fait » : l'astuce a été montrée (une fois par session et par plat) → prise → cuisiné */
const TFVU=new Set();function tfVu(r){try{const o=typeof root.tfOffre==='function'&&!(r[11]||{}).tout_fait?root.tfOffre(r):null;if(!o)return;const k=session()+'|'+r[1];if(TFVU.has(k))return;TFVU.add(k);noter('modif',r,{quoi:'tout_fait_vu',vers:o.id})}catch(e){}}   /* plat ouvert depuis une recherche (cette session) → la recherche */
function noter(t,r,x,pos){if(coupe())return;let L=[];try{L=JSON.parse(lire(KQ)||'[]')}catch(e){}
 const pt=titre(r);if(pt&&(t==='programme'||t==='cuisine'||t==='fav')&&DEPUIS.has(pt)){x=Object.assign({},x||{},{q:DEPUIS.get(pt)})}
 const o={t,s:session(),j:jour(),m:moteur()};const p=titre(r);if(p)o.p=p;if(pos!=null)o.pos=pos;if(x)o.x=x;
 L.push(o);ecrire(KQ,JSON.stringify(L.slice(-1000)));if(L.length>=15)setTimeout(envoyer,500)}
let envoi=false;
async function envoyer(){if(envoi||coupe()||!root.SRServeur||!root.navigator.onLine)return;let L=[];try{L=JSON.parse(lire(KQ)||'[]')}catch(e){}if(!L.length)return;
 envoi=true;const lot=L.slice(0,100);
 try{await root.SRServeur.rpc('journaliser',{appareil:appareil(),lignes:lot},{keepalive:true});let R=[];try{R=JSON.parse(lire(KQ)||'[]')}catch(e){}ecrire(KQ,JSON.stringify(R.slice(lot.length)))}catch(e){}envoi=false}
const R=i=>S.recipes[Number(i)];
/* cartes montrées : une ligne par carte et par session */
let vue='',tCarte=0,cCarte='';
function impression(){if(S.view!=='swipe'||!Array.isArray(S.deck))return;const r=S.deck[S.deckIndex];if(!r)return;if(cCarte!==r[1]){cCarte=r[1];tCarte=Date.now()}const k=session()+'|'+r[1];if(k===vue)return;vue=k;
 const p=S.phases&&S.phases[S.phaseIndex];noter('impression',r,p?{phase:p.type}:null,S.deckIndex)}
/* recherches : mots normalisés et triés, une fois par session et par requête */
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>1).map(w=>w.replace(/s$/,'')).sort().join(' ').slice(0,40);
const deja=new Set();let minuteur=null,derniereQ='';
let precedente=null;   /* {q,n,t} : pour repérer « steack » (0 résultat) puis « steak » tapé à la main */
function recherche(){const brut=S.search&&S.search.q,q=norm(brut);if(!q)return;derniereQ=q;const k=session()+'|'+q;if(deja.has(k))return;deja.add(k);
 let n=null;try{n=(typeof root.searchRows==='function'?root.searchRows():[]).length}catch(e){}
 const x={q,n};const o=S._ortho;if(o&&o.de===brut){x.n=0;x.corrige=norm(o.vers);x.nc=o.n}
 const P=precedente;if(P&&P.n===0&&!P.corrige&&(x.n||0)>0&&Date.now()-P.t<90000&&root.SROrthographe&&root.SROrthographe.distance(P.q,q,3)<=3&&P.q!==q)x.de=P.q;
 precedente={q,n:x.n,t:Date.now(),corrige:x.corrige};noter('recherche',null,x)}
app.addEventListener('input',e=>{if(e.target&&e.target.matches&&e.target.matches('[data-searchq]')){clearTimeout(minuteur);minuteur=setTimeout(recherche,1500)}},true);
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.dataset)return;const D=b.dataset;
 try{
  if(D.swipe!==undefined){const r=S.deck&&S.deck[S.deckIndex];if(r){/* temps de décision : au-delà de 60 s, l'app a sans doute été laissée ouverte → pas de mesure */
    const ms=cCarte===r[1]&&tCarte?Date.now()-tCarte:null;const x=ms!=null&&ms<=60000?{ms}:{long:1};
    /* 7.2.0 : la prévision de Daily faite avant le geste (p = chance gardé, s = score, d = découverte) */
    try{const pr=root.SRGout&&root.SRGout.prevision&&root.SRGout.prevision(r);if(pr){x.p=pr.p;x.s=pr.s;if(pr.d)x.d=1}}catch(er){}
    const ph=S.phases&&S.phases[S.phaseIndex];if(ph&&ph.type&&ph.type!=='meal')x.ph=String(ph.type).slice(0,16);
    noter(D.swipe==='yes'?'oui':'non',r,x,S.deckIndex);cCarte='';tCarte=0}return}
  if(D.swipeback!==undefined){const r=S.deck&&S.deck[S.deckIndex-1];if(r)noter('retour',r,null,S.deckIndex-1);return}
  if(D.recipe!==undefined){const r=R(D.recipe);if(r){const dr=S.view==='search'&&derniereQ;if(dr)DEPUIS.set(titre(r),derniereQ);noter('vue',r,dr?{depuis:'recherche',q:derniereQ}:{depuis:S.view});tfVu(r)}return}
  if(D.toutfait!==undefined){const[i,id]=D.toutfait.split('|');const r=R(i);if(r)noter('modif',r,{quoi:'tout_fait',vers:id||'maison'});return}
  if(D.cook!==undefined||D.cooked!==undefined){const r=R(D.cook!==undefined?D.cook:D.cooked);if(r)noter('cuisine',r,Object.assign({mode:D.cook!==undefined?'pas_a_pas':'declare'},(r[11]||{}).tout_fait?{tout_fait:r[11].tout_fait}:{}));return}
  if(D.hnote!==undefined){const[k,v]=D.hnote.split('|');const h=(S.hist||[])[Number(k)];if(h)noter('note',h.t,{v});return}
  if(D.ingswap!==undefined){const[i,de,vers]=D.ingswap.split('|');const r=R(i);if(r)noter('modif',r,{quoi:'ingredient',de:String(de||'').slice(0,50),vers:String(vers||'').slice(0,50)});return}
  if(D.ingpref!==undefined){const[i,nom,k]=D.ingpref.split('|');const r=R(i);if(r)noter('modif',r,{quoi:k==='disliked'?'naime_pas':'adore',de:String(nom||'').slice(0,50)});return}
  if(D.sauce!==undefined){const[t,k]=D.sauce.split('|');let p='';try{p=decodeURIComponent(t)}catch(er){}noter('modif',p||null,{quoi:'sauce',vers:String(k||'').slice(0,40)});return}
  if(D.ingreset!==undefined){const r=R(D.ingreset);if(r)noter('modif',r,{quoi:'annule'});return}
  if(D.adapton!==undefined){const r=S.modal!=null?R(S.modal):null;if(r)noter('modif',r,{quoi:'adaptation'});return}
  if(D.validateplanning!==undefined){noter('semaine',null,{n:Object.keys(S.planner||{}).length});return}
 }catch(er){}},true);
new MutationObserver(impression).observe(app,{childList:true});setInterval(impression,1000);
setInterval(envoyer,20000);setTimeout(envoyer,10000);
doc.addEventListener('visibilitychange',()=>{if(doc.visibilityState==='hidden')envoyer()});

/* ---------- interrupteur dans Profil → Aide ---------- */
function interrupteur(){if(S.view!=='profile'||app.querySelector('[data-statsoff]'))return;
 const grp=[...app.querySelectorAll('.prof7 .grp7')].pop();const lst=grp&&grp.querySelector('.lst7');if(!lst)return;
 const d=doc.createElement('details');d.className='sec6 sec7';d.innerHTML=`<summary>Statistiques anonymes</summary><div class="panel" style="margin:.4rem 0"><p class="muted"><small>Pour améliorer les propositions de tout le monde, l’app note ce que tu gardes, refuses, cuisines et cherches, avec un identifiant tiré au hasard qui n’est relié ni à ton compte ni à ton e-mail, et jamais tes allergies ni ta santé. Effacé du serveur après 90 jours.</small></p><label style="display:flex;gap:.6rem;align-items:center"><input type="checkbox" data-statsoff ${coupe()?'':'checked'} style="width:1.2rem;height:1.2rem"> Partager mes statistiques anonymes</label></div>`;
 lst.appendChild(d)}
function accepter(oui){if(oui){ecrire(KOK,'1');ecrire(KOFF,'')}else{ecrire(KOK,'0');ecrire(KOFF,'1');ecrire(KQ,'[]');ecrire('deliswipe_gout_file','[]')}}
app.addEventListener('change',e=>{if(e.target&&e.target.matches&&e.target.matches('[data-statsoff]')){accepter(e.target.checked);
 if(typeof root.toast==='function')root.toast(e.target.checked?'Merci, ça aide à améliorer DeliSwipe 🙏':'C’est coupé : plus rien n’est envoyé')}},true);
new MutationObserver(interrupteur).observe(app,{childList:true});setInterval(interrupteur,1200);

/* ---------- 6.9.0 : demande d'accord, une seule fois, après l'accueil (jamais pendant l'accueil de Daily) ---------- */
function demanderAccord(){if(lire(KOK)==='1'||lire(KOK)==='0'||doc.querySelector('.accord7'))return;if(S.view==='daily'||S.view==='inscription'||S.modal!=null)return;
 const b=doc.createElement('div');b.className='accord7';
 b.style.cssText='position:fixed;left:8px;right:8px;bottom:84px;z-index:71;background:var(--card,#fff);border:1px solid #E9DCC3;border-radius:16px;padding:.8rem .9rem;box-shadow:0 6px 24px rgba(0,0,0,.12)';
 b.innerHTML=`<b style="font-size:.95rem">Aider DeliSwipe à s’améliorer ?</b><p style="margin:.35rem 0 .6rem;font-size:.85rem;line-height:1.4">On aimerait noter, de façon anonyme, les plats que tu gardes, refuses ou cuisines, pour mieux proposer à tout le monde. Jamais ton nom, ton e-mail, tes allergies ni ta santé. Effacé après 90 jours. <a href="./confidentialite.html" target="_blank" rel="noopener">En savoir plus</a></p><div style="display:flex;gap:.5rem;justify-content:flex-end"><button class="chip" data-accord="non">Non merci</button><button class="chip on" data-accord="oui">D’accord</button></div>`;
 doc.body.appendChild(b);doc.body.classList.add('accord-ouvert');try{const f=doc.querySelector('.dl-fab');if(f)f.style.display='none'}catch(e){}}
doc.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-accord]');if(!t)return;e.stopPropagation();const oui=t.dataset.accord==='oui';accepter(oui);
 const b=doc.querySelector('.accord7');if(b)b.remove();doc.body.classList.remove('accord-ouvert');if(typeof root.toast==='function')root.toast(oui?'Merci, ça aide à améliorer DeliSwipe 🙏':'C’est noté : rien n’est envoyé. Tu peux changer d’avis dans Profil → Aide.')},true);
setTimeout(demanderAccord,4000);setInterval(demanderAccord,5000);
root.SRJournal={noter,envoyer,coupe,moteur:MOTEUR,version:moteur};
})(typeof window!=='undefined'?window:globalThis);
