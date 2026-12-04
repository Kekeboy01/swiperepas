/* DeliSwipe — INTERRUPTEURS DES FONCTIONS (6.6.0).
   Chaque fonction se règle dans l'admin (Réglages → Fonctions) : Gratuit / Gratuit avec pub / 💎 Premium / Éteint.
   - Éteint : le bouton disparaît de l'app.
   - Premium : seulement si « Premium actif » est allumé dans l'admin ; sinon tout reste gratuit pour tout le monde.
     Sans premium : un 💎 sur le bouton et un petit message au lieu de la fonction.
   - Gratuit avec pub : seulement si « Pubs actives » est allumé ; une pub courte avant la fonction (rien pour les Premium).
   - Daily devine : nombre d'essais gratuits par 24 h (réglable), puis pub ou « reviens demain ».
   La liste doit rester la même que FONCTIONS dans admin.html. */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document;
const FONCTIONS=[
 ['prep','[data-go="prep"],[data-popt="prepMeal|true"]'],
 ['deuxsemaines','[data-popt="semaines|2"]'],
 ['partage_creer','[data-pcreer]'],['partage_rejoindre','[data-prejoindre]'],
 ['sante','[data-go="health"],[data-henable="1"],[data-hcondopen]'],
 ['foyer','[data-famopen],[data-famnew]'],
 ['kcal','[data-dkcal]'],
 ['pantry','[data-go="pantry"]'],
 ['notes','[data-notesc]'],
 ['devine','[data-dvstart]'],
 ['frigo','[data-go="now"]'],
 ['semaine_vue','[data-go="planning"]'],
 ['assistant','[data-dlouvrir]'],['adapt','[data-adapton]'],['cuisine','[data-cook]'],['lire','[data-read]'],
 ['photo','[data-photoadd]'],['notifs','[data-nton]'],['liens','[data-share],[data-sharelist]'],['inviter','[data-inviter]'],['favoris','[data-fav6]']];
const SR=()=>root.SRServeur;
const REG=()=>(SR()&&SR().reglages())||{};
const etat=k=>SR()&&SR().etat?SR().etat(k):'on';
const premium=()=>!!(S.compte&&S.compte.premium);
const toast=m=>{if(typeof root.toast==='function')root.toast(m)};

/* ---------- les options déjà choisies sont remises « gratuites » si la fonction est fermée (et rendues si elle rouvre) ---------- */
const P=()=>S.profile||{};
const GARDE=[['kcal','kcalMax',''],['deuxsemaines','semaines',1],['prep','prepMeal',false]];
function garder(){let ch=false;for(const[k,cle,libre]of GARDE){const p=P(),sv='_sauve_'+cle,ferme=etat(k)!=='on'&&etat(k)!=='pub';
  if(ferme&&p[cle]!==undefined&&String(p[cle])!==String(libre)&&p[cle]!==''&&p[cle]!==null){p[sv]=p[cle];p[cle]=libre;ch=true}
  else if(!ferme&&p[sv]!==undefined){p[cle]=p[sv];delete p[sv];ch=true}}
 if(ch&&typeof save==='function')try{save()}catch(e){}}

/* ---------- apparence : boutons cachés ou marqués 💎 ---------- */
let style=null,dernier='';
function appliquer(){const off=[],prem=[];FONCTIONS.forEach(([k,sel])=>{const e=etat(k);if(e==='off')off.push(sel);else if(e==='verrou')prem.push(sel)});
 const css=(off.length?off.join(',')+'{display:none!important}':'')+(prem.length?prem.map(s=>s.split(',').map(x=>x+'::after').join(',')).join(',')+'{content:" 💎"}':'');
 if(css!==dernier){dernier=css;if(!style){style=doc.createElement('style');style.id='sr-fonctions';doc.head.appendChild(style)}style.textContent=css}
 garder()}

/* ---------- pub courte (emplacement prêt ; la vraie régie viendra plus tard) ---------- */
let passe=null;
function pub(el,raison){if(doc.querySelector('.pub7'))return;const d=doc.createElement('div');d.className='modal pub7';
 d.innerHTML=`<article class="sheet" style="text-align:center"><p class="muted"><small>${raison||'Publicité'}</small></p><div class="pub6" style="min-height:180px;display:grid;place-items:center;border-radius:16px;background:#F6EBD6">Espace partenaire</div><p><button class="btn wide" disabled data-pubok>Continuer dans 5 s</button></p><p class="muted"><small>💎 Pas de pub avec Premium.</small></p></article>`;
 doc.body.appendChild(d);let n=5;const b=d.querySelector('[data-pubok]');const t=setInterval(()=>{n--;if(n>0){b.textContent='Continuer dans '+n+' s';return}clearInterval(t);b.disabled=false;b.textContent='Continuer'},1000);
 b.onclick=()=>{d.remove();passe=el;el.click()}}

/* ---------- Daily devine : essais gratuits par 24 h ---------- */
const KD='deliswipe_devine_essais';
function essais(){let L=[];try{L=JSON.parse(root.localStorage.getItem(KD)||'[]')}catch(e){}return L.filter(t=>Date.now()-t<864e5)}
function noterEssai(){const L=essais();L.push(Date.now());try{root.localStorage.setItem(KD,JSON.stringify(L))}catch(e){}}
function quotaDevine(){const R=REG(),q=Number((R.modules_beta||{})._devine_jour||0);if(!q||!R.premium_actif||premium())return null;return q}

/* ---------- le clic sur une fonction fermée est arrêté avant tous les autres modules ---------- */
doc.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
 for(const[k,sel]of FONCTIONS){const el=t.closest(sel);if(!el)continue;
  if(passe===el){passe=null;if(k==='devine')noterEssai();return}
  const x=etat(k);
  if(x==='off'||x==='verrou'){e.stopImmediatePropagation();e.preventDefault();if(t.blur)t.blur();
   toast(x==='verrou'?'💎 Fonction Premium : bientôt disponible avec un compte Premium.':'Cette fonction n’est pas disponible pour le moment.');return}
  if(k==='devine'){const q=quotaDevine();if(q!==null){if(essais().length<q){noterEssai();return}
    e.stopImmediatePropagation();e.preventDefault();
    if(REG().pubs_actives)pub(el,`Tu as utilisé tes ${q} essais gratuits du jour`);else toast(`Tu as utilisé tes ${q} essais gratuits du jour. Reviens demain ou passe en 💎 Premium.`);return}}
  if(x==='pub'){e.stopImmediatePropagation();e.preventDefault();pub(el);return}
  return}},true);
/* champ (ex. kcal max) : on empêche aussi de taper dedans */
doc.addEventListener('focusin',e=>{const t=e.target;if(!t||!t.closest)return;for(const[k,sel]of FONCTIONS){if(t.closest(sel)&&(etat(k)==='verrou'||etat(k)==='off')){t.blur();return}}},true);

setInterval(appliquer,1500);appliquer();
root.SRFonctions={liste:FONCTIONS.map(x=>x[0]),appliquer,etat};
})(typeof window!=='undefined'?window:globalThis);
