/* DeliSwipe — AVERTISSEMENT SANTÉ ET RESPONSABILITÉ (6.18.1).
   Écran bloquant : l'utilisateur doit toucher « J'ai compris, OK » pour utiliser l'application.
   Montré une fois par appareil, puis de nouveau si le texte change (VERSION).
   Relisible à tout moment : Profil → « Avertissement santé » (bouton data-avertir). */
(function(root){
const VERSION='2026-12-10',CLE='deliswipe_avertissement';
const lu=()=>{try{const v=JSON.parse(root.localStorage.getItem(CLE)||'null');return !!(v&&v.version===VERSION)}catch(e){return false}};
const TEXTE=`<h2 id="avt-titre">⚠️ Avant de commencer</h2>
<p><b>DeliSwipe est une aide pour organiser tes repas. Ce n'est pas un avis médical.</b></p>
<ul>
<li>Les informations de santé (fiche Santé, grossesse, toxoplasmose, conseils de cuisson) sont des <b>recommandations générales</b>, reprises de sources officielles de santé publique : <b>sante.fr</b>, le service public d'information en santé du ministère français de la Santé, <b>Santé publique France</b> et <b>ameli.fr</b>. Elles ne tiennent pas compte de ta situation personnelle.</li>
<li>Elles <b>ne remplacent pas</b> l'avis de ton médecin, de ta sage-femme, de ton pharmacien ou d'un diététicien. En cas de grossesse, de maladie ou d'allergie, demande-leur conseil.</li>
<li><b>Allergies</b> : DeliSwipe en tient compte, mais <b>ne peut pas garantir</b> l'absence d'allergènes ni de traces. Vérifie toujours les étiquettes des produits que tu achètes.</li>
<li>Tu restes responsable du choix des aliments, de leur conservation, de l'hygiène et de la cuisson.</li>
<li>Dans toute la mesure permise par la loi, <b>DeliSwipe ne peut être tenu responsable</b> d'un problème de santé, d'une réaction allergique, d'une intoxication ou de tout autre dommage lié à l'utilisation de l'application, de ses recettes ou de ses conseils.</li>
</ul>
<p class="muted small">Détails dans les <a href="./conditions.html" target="_blank" rel="noopener">conditions d'utilisation</a>.</p>`;
let ouvert=false;
function montrer(force){if(ouvert||(!force&&lu())||!root.document||!root.document.body)return;ouvert=true;
 const d=root.document,f=d.createElement('div');f.id='avertissement-sante';f.className='avt-fond';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-labelledby','avt-titre');
 f.innerHTML=`<div class="avt-carte">${TEXTE}<button class="btn wide" id="avt-ok" type="button">J'ai compris, OK</button></div>`;
 d.body.appendChild(f);try{d.body.classList.add('avt-ouvert')}catch(e){}
 const ok=d.getElementById('avt-ok');
 const fermer=()=>{try{root.localStorage.setItem(CLE,JSON.stringify({version:VERSION,le:new Date().toISOString()}))}catch(e){}try{f.remove()}catch(e){}try{d.body.classList.remove('avt-ouvert')}catch(e){}ouvert=false};
 if(ok&&ok.addEventListener){ok.addEventListener('click',fermer);try{ok.focus({preventScroll:true})}catch(e){}try{f.firstChild.scrollTop=0}catch(e){}}
 /* clavier : le focus reste sur la fenêtre tant qu'on n'a pas validé ; Échap ne ferme pas */
 if(f.addEventListener)f.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();try{ok.focus()}catch(x){}}});}
/* relire depuis le Profil */
root.document&&root.document.addEventListener&&root.document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-avertir]');if(b){e.preventDefault();montrer(true)}},true);
root.SRAvertissement={montrer,lu,VERSION,TEXTE};
if(root.document&&root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',()=>montrer());else montrer();
})(typeof window!=='undefined'?window:globalThis);
