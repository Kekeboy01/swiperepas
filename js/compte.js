/* SwipeRepas — COMPTES 0.1 (6.4.0-beta.8). Connexion facultative : lien magique par e-mail ou Google (Supabase Auth).
   Chargé AVANT app.js : au retour du lien magique ou de Google, les jetons arrivent dans l'adresse (#access_token=…)
   et l'app efface l'adresse au démarrage ; on les lit donc ici en premier.
   Sans compte, l'app marche exactement comme avant (tout reste dans le téléphone). La fiche Santé ne part jamais sur le serveur.
   Partagé avec admin.html (SRAuth ne dépend pas de l'app). */
(function(root){
const URL='https://vpgmogaauycrozgitxnw.supabase.co',CLE='sb_publishable_m7z5qaPnCa9Zj-JHiomJrQ_W7cIfKuq',KS='swiperepas_session';
const lire=()=>{try{return JSON.parse(root.localStorage.getItem(KS)||'null')}catch(e){return null}};
const ecrire=s=>{try{s?root.localStorage.setItem(KS,JSON.stringify(s)):root.localStorage.removeItem(KS)}catch(e){}};
const retour=()=>{try{return root.location.origin+root.location.pathname}catch(e){return ''}};
let session=lire(),abonnes=[];
const prevenir=()=>abonnes.forEach(f=>{try{f(session)}catch(e){}});
/* 1) jetons dans l'adresse (retour du lien magique / de Google) */
try{const h=root.location.hash||'';if(/access_token=/.test(h)){const p=new URLSearchParams(h.slice(1));
  session={access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),expires_at:Math.floor(Date.now()/1000)+Number(p.get('expires_in')||3600),user:null,nouveau:true};
  ecrire(session);root.history.replaceState(null,'',root.location.pathname+root.location.search)}
 else if(/error_description=/.test(h)){const p=new URLSearchParams(h.slice(1));root.__SR_AUTH_ERREUR=p.get('error_description');root.history.replaceState(null,'',root.location.pathname+root.location.search)}}catch(e){}
function api(chemin,o){o=o||{};const hd=Object.assign({'apikey':CLE,'Content-Type':'application/json'},o.headers||{});return root.fetch(URL+chemin,Object.assign({},o,{headers:hd}))}
async function rafraichir(){if(!session||!session.refresh_token)return null;
 const r=await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})}).catch(()=>null);
 if(!r||!r.ok){if(r&&r.status>=400&&r.status<500){session=null;ecrire(null);prevenir()}return null}
 const d=await r.json();session={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:d.expires_at||Math.floor(Date.now()/1000)+(d.expires_in||3600),user:d.user?{id:d.user.id,email:d.user.email}:session.user};ecrire(session);return session}
async function jeton(){if(!session)return null;if((session.expires_at||0)-60<Date.now()/1000)await rafraichir();return session?session.access_token:null}
async function charger(){if(!session)return null;const t=await jeton();if(!t)return null;
 const r=await api('/auth/v1/user',{headers:{'Authorization':'Bearer '+t}}).catch(()=>null);if(!r||!r.ok)return null;const u=await r.json();
 session.user={id:u.id,email:u.email,fournisseur:(u.app_metadata||{}).provider||'email'};ecrire(session);
 api('/rest/v1/profils?id=eq.'+u.id,{method:'PATCH',headers:{'Authorization':'Bearer '+t,'Prefer':'return=minimal'},body:JSON.stringify({derniere_connexion:new Date().toISOString()})}).catch(()=>{});
 if(session.nouveau&&root.SRServeur)root.SRServeur.compter('inscription');delete session.nouveau;ecrire(session);prevenir();return session.user}
async function lienMagique(email){email=String(email||'').trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return{ok:false,erreur:'Adresse e-mail invalide'};
 const r=await api('/auth/v1/otp?redirect_to='+encodeURIComponent(retour()),{method:'POST',body:JSON.stringify({email,create_user:true})}).catch(()=>null);
 if(!r)return{ok:false,erreur:'Pas de connexion internet'};if(r.status===429)return{ok:false,erreur:'Trop de demandes : attends quelques minutes'};
 if(!r.ok){let m='';try{m=(await r.json()).msg||''}catch(e){}return{ok:false,erreur:'Le serveur a refusé ('+r.status+') '+m}}return{ok:true}}
function google(){root.location.href=URL+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(retour())}
async function deconnecter(){const t=session&&session.access_token;session=null;ecrire(null);prevenir();if(t)api('/auth/v1/logout',{method:'POST',headers:{'Authorization':'Bearer '+t}}).catch(()=>{})}
root.SRAuth={URL,CLE,api,jeton,charger,lienMagique,google,deconnecter,session:()=>session,utilisateur:()=>session&&session.user,connecte:()=>!!session,surChangement:f=>abonnes.push(f),erreur:()=>root.__SR_AUTH_ERREUR||null};
if(session)charger();

/* 2) Partie app : bloc « 👤 Mon compte » dans le profil (seulement si l'app est chargée) */
let initFait=false;
function initApp(){
 if(initFait||typeof state==='undefined'||typeof root.profile!=='function')return;initFait=true;
 const S=state,app=root.document.getElementById('app'),C=S.compte=S.compte||{msg:'',envoye:false,email:''};
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function bloc(){const u=session&&session.user,err=root.SRAuth.erreur();
  if(session&&u)return `<div class="panel compte6"><h3>👤 Mon compte</h3><p>Connecté : <b>${esc(u.email)}</b> <small class="muted">(${u.fournisseur==='google'?'Google':'lien magique'})</small></p><p class="muted"><small>Ton compte sert à retrouver tes préférences et, plus tard, à partager ta liste en famille. Ta fiche Santé reste dans ce téléphone.</small></p><button class="btn secondary" data-cpdeco>Se déconnecter</button></div>`;
  if(session&&!u)return `<div class="panel compte6"><h3>👤 Mon compte</h3><p class="muted">Connexion en cours…</p></div>`;
  return `<div class="panel compte6"><h3>👤 Mon compte <small class="muted">(facultatif)</small></h3>
   <p class="muted"><small>Sans compte, tout marche comme avant. Avec un compte, tu retrouveras tes préférences (bientôt). Ta fiche Santé reste dans ce téléphone.</small></p>
   ${err?`<p class="bwarn">⚠️ ${esc(err)}</p>`:''}
   <button class="btn wide" data-cpgoogle>Continuer avec Google</button>
   <div class="field"><label>Ou reçois un lien de connexion par e-mail</label><input type="email" data-cpemail value="${esc(C.email)}" placeholder="ton@email.fr" autocomplete="email"></div>
   <button class="btn secondary wide" data-cplien>📧 Recevoir le lien magique</button>
   ${C.msg?`<p class="${C.envoye?'bgain':'bwarn'}">${esc(C.msg)}</p>`:''}</div>`}
 const profile0=root.profile;root.profile=function(){const out=profile0.apply(this,arguments);const k='<div class="actions"><button class="btn secondary" data-dailyagain>';return out.includes(k)?out.replace(k,bloc()+k):out+bloc()};
 root.SRAuth.surChangement(()=>{if(S.view==='profile')root.render()});
 app.addEventListener('input',e=>{if(e.target&&e.target.dataset&&e.target.dataset.cpemail!==undefined)C.email=e.target.value},true);
 app.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;const D=b.dataset,stop=()=>{e.stopPropagation();e.preventDefault()};
  if(D.cpgoogle!==undefined){stop();root.SRAuth.google();return}
  if(D.cplien!==undefined){stop();C.msg='Envoi…';C.envoye=false;root.render();const r=await root.SRAuth.lienMagique(C.email);C.envoye=r.ok;C.msg=r.ok?'📧 C’est envoyé ! Ouvre l’e-mail sur ce téléphone et touche le lien.':r.erreur;root.render();return}
  if(D.cpdeco!==undefined){stop();await root.SRAuth.deconnecter();C.msg='';root.render();return}},true);
}
root.SRAuth._initApp=initApp;
try{root.document&&root.document.readyState!=='loading'?setTimeout(initApp,0):root.addEventListener('DOMContentLoaded',initApp)}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
