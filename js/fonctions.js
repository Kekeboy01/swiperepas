/* DeliSwipe — INTERRUPTEURS DES FONCTIONS (6.5.7).
   Chaque fonction se règle dans l'admin (Réglages → Fonctions) : Gratuit / 💎 Premium / Éteint.
   - Éteint : le bouton disparaît de l'app.
   - Premium : seulement si « Premium actif » est allumé dans l'admin ; sinon tout reste gratuit.
     Une personne sans premium voit un 💎 sur le bouton et un petit message au lieu de la fonction.
   La liste doit rester la même que FONCTIONS dans admin.html. */
(function(root){
if(typeof state==='undefined')return;
const S=state;
const FONCTIONS=[
 ['devine','[data-dvstart]'],['assistant','[data-dlouvrir]'],['partage','[data-pcreer],[data-prejoindre],[data-ponglet]'],
 ['notifs','[data-nton]'],['cuisine','[data-cook]'],['lire','[data-read]'],['photo','[data-photoadd]'],['adapt','[data-adapton]'],
 ['foyer','[data-famopen],[data-famnew]'],['liens','[data-share],[data-sharelist]'],['frigo','[data-go="now"]'],['pantry','[data-go="pantry"]']];
const etat=k=>root.SRServeur&&root.SRServeur.etat?root.SRServeur.etat(k):'on';
let style=null,dernier='';
function appliquer(){const off=[],prem=[];FONCTIONS.forEach(([k,sel])=>{const e=etat(k);if(e==='off')off.push(sel);else if(e==='verrou')prem.push(sel)});
 const css=(off.length?off.join(',')+'{display:none!important}':'')+(prem.length?prem.map(s=>s.split(',').map(x=>x+'::after').join(',')).join(',')+'{content:" 💎"}':'');
 if(css===dernier)return;dernier=css;if(!style){style=root.document.createElement('style');style.id='sr-fonctions';root.document.head.appendChild(style)}style.textContent=css}
/* clic sur une fonction bloquée : on l'arrête avant tous les autres modules */
root.document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;
 for(const[k,sel]of FONCTIONS){if(!b.matches(sel))continue;const x=etat(k);if(x==='on')return;
  e.stopImmediatePropagation();e.preventDefault();
  if(typeof root.toast==='function')root.toast(x==='verrou'?'💎 Fonction Premium : bientôt disponible avec un compte Premium.':'Cette fonction n’est pas disponible pour le moment.');return}},true);
setInterval(appliquer,1500);appliquer();
root.SRFonctions={liste:FONCTIONS.map(x=>x[0]),appliquer};
})(typeof window!=='undefined'?window:globalThis);
