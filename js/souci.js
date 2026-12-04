/* DeliSwipe — « SIGNALER UN SOUCI » (6.5.2) : les testeurs disent ce qui cloche en 2 clics.
   Où : Profil → Aide (1re ligne), bas de l'Accueil, et bas de chaque fiche recette (« Un problème avec cette recette ? »).
   Envoie : le message, l'écran (et la recette ouverte), la version de l'app, le modèle de téléphone/navigateur, et une adresse si la personne en donne une.
   Lu dans la page admin, onglet « 🐞 Soucis signalés ». */
(function(root){
if(typeof state==='undefined'||typeof root.render!=='function')return;
const S=state,app=root.document.getElementById('app'),doc=root.document;
const SUPA='https://vpgmogaauycrozgitxnw.supabase.co',PUB='sb_publishable_m7z5qaPnCa9Zj-JHiomJrQ_W7cIfKuq';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const version=()=>{try{const m=(doc.querySelector('script[src*="app.js"]')||{}).src||'';return (m.match(/v=(\d+)/)||[])[1]||''}catch(e){return ''}};
const appareil=()=>{const u=navigator.userAgent||'';const os=/android/i.test(u)?'Android':/iphone|ipad/i.test(u)?'iPhone/iPad':/windows/i.test(u)?'Windows':/mac/i.test(u)?'Mac':'autre';
 const nav=/edg\//i.test(u)?'Edge':/samsungbrowser/i.test(u)?'Samsung':/crios|chrome/i.test(u)?'Chrome':/fxios|firefox/i.test(u)?'Firefox':/safari/i.test(u)?'Safari':'?';
 let inst=false;try{inst=root.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){}return `${os} · ${nav}${inst?' · app installée':''} · ${root.innerWidth}×${root.innerHeight}`};
let ctx='';
async function jeton(){try{return root.SRAuth&&root.SRAuth.jeton?await root.SRAuth.jeton():null}catch(e){return null}}
function ouvrir(contexte){ctx=contexte||'';fermer();const o=doc.createElement('div');o.className='souci7';o.innerHTML=`<div class="souci7-f" role="dialog" aria-modal="true" aria-label="Signaler un souci">
 <h2>Un souci ? Dis-le-moi</h2>
 <p class="muted">Ce qui ne marche pas, ce qui est bizarre, une recette fausse, une idée… Je lis tout.</p>
 ${ctx?`<p class="souci7-ctx">À propos de : <b>${esc(ctx)}</b></p>`:''}
 <label for="souci7-t" class="muted small">Ton message</label>
 <textarea id="souci7-t" rows="5" maxlength="2000" placeholder="Ex. : quand j’appuie sur « Valider ma semaine », rien ne se passe."></textarea>
 <label for="souci7-c" class="muted small">Ton e-mail, si tu veux une réponse (facultatif)</label>
 <input id="souci7-c" type="email" maxlength="120" placeholder="ton@email.be" autocomplete="email">
 <p class="muted small">J’ajoute automatiquement l’écran, la version de l’app et le type de téléphone, pour retrouver le problème.</p>
 <p class="souci7-msg" aria-live="polite"></p>
 <div class="souci7-b"><button class="btn secondary" data-souciferme>Annuler</button><button class="btn" data-souciok>Envoyer</button></div></div>`;
 doc.body.appendChild(o);setTimeout(()=>{const t=o.querySelector('textarea');t&&t.focus()},50)}
function fermer(){doc.querySelectorAll('.souci7').forEach(x=>x.remove())}
async function envoyer(o){const t=o.querySelector('textarea').value.trim(),c=o.querySelector('#souci7-c').value.trim(),m=o.querySelector('.souci7-msg'),b=o.querySelector('[data-souciok]');
 if(t.length<3){m.textContent='Écris quelques mots 🙂';return}b.disabled=true;m.textContent='Envoi…';
 const tk=await jeton();const h={apikey:PUB,'Content-Type':'application/json',Authorization:'Bearer '+(tk||PUB)};
 try{const r=await fetch(SUPA+'/rest/v1/rpc/signaler',{method:'POST',headers:h,body:JSON.stringify({texte:t,ecran:(S.view||'?')+(ctx?' · '+ctx:''),version:version(),appareil:appareil(),contact:c||null})});
  if(!r.ok)throw new Error((await r.text()).slice(0,120));
  o.querySelector('.souci7-f').innerHTML=`<h2>Merci ! 🙏</h2><p>C’est bien reçu. ${c?'Je te réponds par e-mail dès que possible.':'Je regarde ça rapidement.'}</p><div class="souci7-b"><button class="btn" data-souciferme>Fermer</button></div>`}
 catch(e){b.disabled=false;m.textContent=/Failed to fetch|NetworkError/i.test(String(e))?'Pas de connexion : réessaie quand tu as du réseau.':'Ça n’a pas marché ('+String(e.message||e)+'). Tu peux aussi écrire à contact@deliswipe.com.'}}
const chev='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function injecter(){
 if(S.view==='profile'){const g=[...app.querySelectorAll('.grp7')].find(x=>/aide/i.test((x.querySelector('h2')||{}).textContent||''));const l=g&&g.querySelector('.lst7');
  if(l&&!l.querySelector('[data-souci]')){const b=doc.createElement('button');b.className='ligne7';b.dataset.souci='';b.innerHTML=`<span>Signaler un souci</span><small>2 clics</small>${chev}`;l.insertBefore(b,l.firstChild)}}
 if(S.view==='home'&&S.modal==null){const h=app.querySelector('.home7');if(h&&!h.querySelector('.souci7-lien')){const p=doc.createElement('p');p.className='souci7-lien';p.innerHTML='<button class="lien7" data-souci>Un souci, une idée ? Dis-le-moi</button>';h.appendChild(p)}}
 const sh=app.querySelector('.sheet6');if(sh&&S.modal!=null&&!sh.querySelector('.souci7-lien')){const r=S.recipes[S.modal];const p=doc.createElement('p');p.className='souci7-lien';p.innerHTML=`<button class="lien7" data-souci="${esc(r?r[1]:'')}">Un problème avec cette recette ?</button>`;sh.appendChild(p)}}
const render0=root.render;root.render=function(){render0.apply(this,arguments);try{injecter()}catch(e){}};
doc.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');
 if(e.target.classList&&e.target.classList.contains('souci7')){fermer();return}if(!b)return;
 if(b.dataset.souci!==undefined){e.stopPropagation();e.preventDefault();ouvrir(b.dataset.souci);return}
 if(b.dataset.souciferme!==undefined){fermer();return}
 if(b.dataset.souciok!==undefined){envoyer(b.closest('.souci7'));return}},true);
doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&doc.querySelector('.souci7'))fermer()});
root.SRSouci={ouvrir};
})(window);
