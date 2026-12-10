/* DeliSwipe — COMPTES 0.1 (6.4.0-beta.8). Connexion facultative : lien magique par e-mail ou Google (Supabase Auth).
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

/* 2) Partie app : bloc « 👤 Mon compte » dans le profil (seulement si l'app est chargée)
   6.4.0-beta.35 : formule (gratuit / premium), questions Daily du jour, préférences sauvegardées sur le compte
   (profil sans santé ni allergies, goûts appris, envies, échanges d'ingrédients, historique), suppression du compte. */
let initFait=false;
const KP='sr517_',K_UID='swiperepas_sync_uid',K_MAJ='swiperepas_sync_maj';
const CLES={planner:KP+'planner',plannerPeople:KP+'plannerPeople',shop:KP+'shop',pantry:KP+'pantry',stock:KP+'stock',skip:KP+'skip',prep:KP+'prep',pret:KP+'pret',gout:'swiperepas_gout',envies:'swiperepas_envies_appris',swaps:KP+'swaps',sides:KP+'sides',sauce:KP+'sauce',hist:KP+'hist',gains:KP+'gains',adaptoff:'swiperepas_adapt_off',favs:KP+'favs',predit:'deliswipe_predit',refus:KP+'refus',autoOff:KP+'autoOff'};   /* 6.12.7 : ce que Daily Prédit a appris et les refus suivent le compte */
const LSg=k=>{try{return JSON.parse(root.localStorage.getItem(k)||'null')}catch(e){return null}};
const LSs=(k,v)=>{try{v==null?root.localStorage.removeItem(k):root.localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))}catch(e){}};
async function rpcAuth(nom,args){const t=await jeton();if(!t)return null;const r=await api('/rest/v1/rpc/'+nom,{method:'POST',headers:{'Authorization':'Bearer '+t},body:JSON.stringify(args||{})}).catch(()=>null);if(!r||!r.ok)return Promise.reject(r?r.status:0);return r.json().catch(()=>null)}
let googleActif=null;
api('/auth/v1/settings').then(r=>r.ok?r.json():null).then(d=>{googleActif=!!(d&&d.external&&d.external.google);if(root.SRAuth._initApp&&typeof state!=='undefined'&&state.view==='profile'&&root.render)root.render()}).catch(()=>{googleActif=false});
function initApp(){
 if(initFait||typeof state==='undefined'||typeof root.profile!=='function')return;initFait=true;
 const S=state,app=root.document.getElementById('app'),C=S.compte=S.compte||{msg:'',envoye:false,email:''};
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const quand=d=>{if(!d)return '';const m=Math.round((Date.now()-new Date(d))/60000);return m<1?'à l’instant':m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:`le ${new Date(d).toLocaleDateString('fr-BE')}`};
 /* --- préférences : ce qui part sur le compte (jamais la santé, les allergies ni les personnes à protéger) */
 function paquet(){const p=Object.assign({},S.profile||{});delete p.health;delete p.allergies;delete p.sensible;const o={v:1,profile:p};
  for(const[k,cle]of Object.entries(CLES)){let v=LSg(cle);if(k==='hist'&&Array.isArray(v))v=v.slice(-200);if(v!=null)o[k]=v}return o}
 const localVide=()=>{const p=S.profile||{};return !(p.loved||[]).length&&!(p.disliked||[]).length&&!LSg(CLES.gout)};
 function appliquer(srv,maj){const loc=S.profile||{},p=Object.assign({people:2,loved:[],disliked:[],equipment:[],family:['Moi']},srv.profile||{},{health:loc.health,allergies:loc.allergies||[],sensible:loc.sensible||[]});
  if(loc.health===undefined)delete p.health;LSs(KP+'profile',p);LSs(KP+'onboarded',true);
  for(const[k,cle]of Object.entries(CLES))if(k in srv)LSs(cle,srv[k]);
  const u=session&&session.user;if(u)LSs(K_UID,u.id);if(maj)LSs(K_MAJ,maj);dernier='';root.location.reload()}
 let dernier='',envoi=false;
 async function envoyer(force){const u=session&&session.user;if(!u||envoi||C.choix||root.localStorage.getItem(K_UID)!==u.id)return;
  const j=JSON.stringify(paquet());if(!force&&j===dernier)return;envoi=true;
  try{const t=await rpcAuth('sauver_preferences',{prefs:JSON.parse(j)});dernier=j;if(t){LSs(K_MAJ,t);C.maj=t}}catch(e){}envoi=false}
 async function synchro(){const u=session&&session.user;if(!u)return;let m=null;try{m=await rpcAuth('mon_compte')}catch(e){return}
  if(!m)return;C.formule=m.formule;C.premium=!!m.premium;C.fin=m.fin;C.maj=m.prefs_maj;
  const deja=root.localStorage.getItem(K_UID)===u.id,last=root.localStorage.getItem(K_MAJ);
  if(!m.preferences){LSs(K_UID,u.id);await envoyer(true)}
  else if(!deja){if(localVide())return appliquer(m.preferences,m.prefs_maj);C.choix={prefs:m.preferences,maj:m.prefs_maj}}
  else if(m.prefs_maj&&last&&new Date(m.prefs_maj)-new Date(last)>3000)return appliquer(m.preferences,m.prefs_maj); /* modifié depuis un autre téléphone */
  else dernier=JSON.stringify(paquet())===JSON.stringify(m.preferences)?JSON.stringify(paquet()):'';
  try{const cl=root.localStorage.getItem('swiperepas_client');if(cl&&root.SRServeur)C.daily=await root.SRServeur.rpc('daily_info',{client_id:cl})}catch(e){}
  if(S.view==='profile')root.render()}
 setInterval(()=>{if(session&&session.user)envoyer(false)},15000);
 let dernierTirage=Date.now();root.document.addEventListener('visibilitychange',()=>{if(root.document.visibilityState==='hidden')envoyer(false);else if(session&&session.user&&Date.now()-dernierTirage>30000){dernierTirage=Date.now();envoyer(false).then(synchro)}}); /* 6.4.8 : au retour sur l'app, on récupère la semaine et les courses modifiées sur un autre appareil */
 function bloc(){const u=session&&session.user,err=root.SRAuth.erreur();
  if(session&&u){const prem=C.premium,d=C.daily;
   return `<div class="panel compte6"><h3>👤 Mon compte</h3><p>Connecté : <b>${esc(u.email)}</b></p>
   <p>Formule : <b>${prem?'⭐ Premium':'Gratuit'}</b>${prem&&C.fin?` <small class="muted">jusqu’au ${new Date(C.fin).toLocaleDateString('fr-BE')}</small>`:''}</p>
   ${d?`<p class="muted"><small>💬 Questions à l’IA de Daily aujourd’hui : ${d.reste} sur ${d.limite} restantes${prem?'':' (30 par jour en premium)'}.</small></p>`:''}
   ${C.choix?`<div class="bwarn" style="padding:.6rem;border-radius:12px"><p><b>Ton compte a déjà des préférences</b> (sauvegardées ${esc(quand(C.choix.maj))}). Lesquelles garder ?</p><button class="btn wide" data-cpprendre>☁️ Reprendre celles du compte</button><button class="btn secondary wide" data-cpgarder>📱 Garder celles de ce téléphone</button></div>`
     :`<p class="muted"><small>☁️ Tes goûts, ton profil et ton historique sont sauvegardés sur ton compte${C.maj?' ('+esc(quand(C.maj))+')':''} : tu les retrouves sur un autre téléphone. Tes allergies et ta fiche Santé restent dans ce téléphone.</small></p>`}
   ${C.supp?`<div class="bwarn" style="padding:.6rem;border-radius:12px"><p><b>Supprimer ton compte ?</b> Ton adresse e-mail, ta formule et tes préférences sauvegardées seront effacées définitivement. Ce qui est dans ce téléphone reste.</p><button class="btn wide" data-cpsuppok>Oui, supprimer définitivement</button><button class="btn secondary wide" data-cpsuppnon>Annuler</button></div>`:''}
   <div class="actions"><button class="btn secondary" data-cpdeco>Se déconnecter</button>${C.supp?'':'<button class="btn secondary" data-cpsupp>🗑️ Supprimer mon compte</button>'}</div>
   ${C.msg?`<p class="muted">${esc(C.msg)}</p>`:''}<p class="muted"><small><a href="./confidentialite.html">🔒 Tes données et ta vie privée</a> · <a href="./conditions.html">📜 Conditions d’utilisation</a></small></p></div>`}
  if(session&&!u)return `<div class="panel compte6"><h3>👤 Mon compte</h3><p class="muted">Connexion en cours…</p></div>`;
  return `<div class="panel compte6"><h3>👤 Mon compte <small class="muted">(facultatif)</small></h3>
   <p class="muted"><small>Sans compte, tout marche comme avant. Avec un compte, tes goûts et ton profil te suivent sur un autre téléphone, et tu peux passer en premium. Tes allergies et ta fiche Santé restent dans ce téléphone.</small></p>
   ${err?`<p class="bwarn">⚠️ ${esc(err)}</p>`:''}
   ${googleActif?'<button class="btn wide cp-google" data-cpgoogle><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true" style="vertical-align:-4px;margin-right:8px;background:#fff;border-radius:50%;padding:2px"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Continuer avec Google</button>':''}
   ${googleActif&&!C.voirEmail?'<p class="center"><button class="lien6" data-cpvoiremail>Pas de compte Google ? Recevoir un lien par e-mail</button></p>':
   `<div class="field"><label for="cpEmail">${googleActif?'Ou reçois':'Reçois'} un lien de connexion par e-mail (pas de mot de passe)</label><input id="cpEmail" aria-label="Ton adresse e-mail" type="email" data-cpemail value="${esc(C.email)}" placeholder="ton@email.be" autocomplete="email"></div>
   <button class="btn ${googleActif?'secondary ':''}wide" data-cplien>📧 Recevoir le lien de connexion</button>`}
   ${C.msg?`<p class="${C.envoye?'bgain':'bwarn'}">${esc(C.msg)}</p>`:''}<p class="muted"><small><a href="./confidentialite.html">🔒 Tes données et ta vie privée</a> · <a href="./conditions.html">📜 Conditions d’utilisation</a></small></p></div>`}
 const profile0=root.profile;root.profile=function(){const out=profile0.apply(this,arguments);const k='<div class="actions"><button class="btn secondary" data-dailyagain>';return out.includes(k)?out.replace(k,bloc()+k):out+bloc()};
 root.SRAuth.surChangement(()=>{if(session&&session.user)synchro();if(S.view==='profile')root.render()});
 if(session&&session.user)setTimeout(synchro,500);
 app.addEventListener('input',e=>{if(e.target&&e.target.dataset&&e.target.dataset.cpemail!==undefined)C.email=e.target.value},true);
 app.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;const D=b.dataset,stop=()=>{e.stopPropagation();e.preventDefault()};
  if(D.cpgoogle!==undefined){stop();root.SRAuth.google();return}
  if(D.cpvoiremail!==undefined){stop();C.voirEmail=true;root.render();return}
  if(D.cplien!==undefined){stop();C.msg='Envoi…';C.envoye=false;root.render();const r=await root.SRAuth.lienMagique(C.email);C.envoye=r.ok;C.msg=r.ok?'📧 C’est envoyé ! Ouvre l’e-mail sur ce téléphone et touche le lien (regarde aussi dans les indésirables).':r.erreur;root.render();return}
  if(D.cpprendre!==undefined){stop();const c=C.choix;C.choix=null;appliquer(c.prefs,c.maj);return}
  if(D.cpgarder!==undefined){stop();C.choix=null;const u=session&&session.user;if(u)LSs(K_UID,u.id);await envoyer(true);C.msg='✓ Les préférences de ce téléphone sont maintenant celles du compte.';root.render();return}
  if(D.cpsupp!==undefined){stop();C.supp=true;root.render();return}
  if(D.cpsuppnon!==undefined){stop();C.supp=false;root.render();return}
  if(D.cpsuppok!==undefined){stop();C.msg='Suppression…';root.render();try{await rpcAuth('supprimer_mon_compte');LSs(K_UID,null);LSs(K_MAJ,null);await root.SRAuth.deconnecter();C.supp=false;C.msg='Ton compte est supprimé. L’app continue de marcher sans compte.'}catch(x){C.msg='La suppression n’a pas marché. Réessaie, ou écris-nous.'}root.render();return}
  if(D.cpdeco!==undefined){stop();await envoyer(true);await root.SRAuth.deconnecter();C.msg='';C.choix=null;C.daily=null;C.premium=false;root.render();return}},true);
}
root.SRAuth._initApp=initApp;
try{root.document&&root.document.readyState!=='loading'?setTimeout(initApp,0):root.addEventListener('DOMContentLoaded',initApp)}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
