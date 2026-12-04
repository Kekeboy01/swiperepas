/* DeliSwipe — LISTE DE COURSES FAMILIALE + NOTES PARTAGÉES (6.4.8) + SEMAINE PARTAGÉE (6.4.9)
   6.4.9 : la famille partage aussi la semaine (planning) : ce que l'un planifie, les autres le voient. Le dernier qui modifie gagne.
   Les courses issues de la semaine commune ne sont plus comptées en double (on prend le maximum), les ajouts à la main s'additionnent.
   Dans Courses, trois onglets : 🛒 Ma liste · 👨‍👩‍👧 Famille · 📝 Notes.
   - Chaque compte de la famille publie sa propre liste (ce qui n'est pas encore coché) : la liste familiale les additionne.
   - On coche dans la liste familiale : c'est coché pour tout le monde (et dans ta liste à toi).
   - On peut ajouter un article directement dans la liste familiale, et écrire des notes communes.
   Il faut un compte (Google ou e-mail). Rien de santé n'est envoyé : seulement les noms et quantités des courses. */
(function(root){
if(typeof state==='undefined'||typeof root.render!=='function'||typeof root.shopping!=='function')return;
const S=state,app=root.document.getElementById('app');
const P=S.partage=S.partage||{onglet:'moi',etat:null,charge:false,msg:'',nom:'',prenom:'',code:'',note:null,noteEdit:false,ajout:''};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmtQ=q=>typeof fmt==='function'?fmt(q):String(Math.round(q*10)/10);
const sauverShop=()=>{try{if(typeof save==='function')save()}catch(e){}};
const connecte=()=>!!(root.SRAuth&&root.SRAuth.connecte&&root.SRAuth.connecte());
async function rpc(nom,args){const A=root.SRAuth,t=A&&await A.jeton();if(!t)throw new Error('connexion');
 const r=await A.api('/rest/v1/rpc/'+nom,{method:'POST',headers:{'Authorization':'Bearer '+t},body:JSON.stringify(args||{})});
 if(!r.ok){let m='';try{const j=await r.json();m=j.message||''}catch(e){}throw new Error(m||('erreur '+r.status))}
 const tx=await r.text();return tx?JSON.parse(tx):null}
const ERR={'code inconnu':'Ce code de famille n’existe pas. Vérifie les lettres.','deja dans une famille':'Tu fais déjà partie d’une famille.','famille complete':'Cette famille est complète (12 comptes).','connexion':'Connecte-toi d’abord (Profil → Mon compte).'};
const msgErr=e=>{const m=String(e&&e.message||e);for(const k in ERR)if(m.includes(k))return ERR[k];return 'Ça n’a pas marché ('+m+'). Réessaie.'};
const quand=d=>{if(!d)return '';const m=Math.round((Date.now()-new Date(d))/60000);return m<1?'à l’instant':m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:`le ${new Date(d).toLocaleDateString('fr-BE')}`};

/* --- ma liste à moi, en lignes simples [clé, nom, quantité, unité, rayon] (seulement ce qui n'est pas coché) */
function maListe(){try{const tous=root.shopRows().filter(x=>!S.shopping.checked[x.key]);const man=S.shopping.manual;S.shopping.manual=[];let plan;try{plan=root.shopRows()}finally{S.shopping.manual=man}
 const pq={};for(const x of plan)pq[x.key]=x.qty;const out=[];for(const x of tous){const q=Math.min(x.qty,pq[x.key]||0),m=x.qty-q;if(q>0)out.push([x.key,x.name,Math.round(q*100)/100,x.unit,x.rayon||'','p']);if(m>0.001)out.push([x.key,x.name,Math.round(m*100)/100,x.unit,x.rayon||'','m'])}return out}catch(e){return[]}}
/* --- semaine partagée : on envoie les plats par leur nom (pas leur numéro) */
function planPaquet(){const p={},n={};for(const[k,id]of Object.entries(S.planner||{})){const r=S.recipes[id];if(r)p[k]=r[1]}for(const[k,v]of Object.entries(S.plannerPeople||{}))if(p[k]!=null)n[k]=v;return{p,n}}
let planJ=null,planMaj=null;try{planMaj=localStorage.getItem('deliswipe_fam_plan_maj');planJ=localStorage.getItem('deliswipe_fam_plan_j')}catch(e){}
const garderPlan=()=>{try{if(planJ==null){localStorage.removeItem('deliswipe_fam_plan_j');localStorage.removeItem('deliswipe_fam_plan_maj')}else{localStorage.setItem('deliswipe_fam_plan_j',planJ);if(planMaj)localStorage.setItem('deliswipe_fam_plan_maj',planMaj)}}catch(e){}};
async function publierPlan(){if(!P.etat)return;const j=JSON.stringify(planPaquet());if(j===planJ)return;try{const t=await rpc('famille_plan_publier',{plan:JSON.parse(j)});planJ=j;planMaj=t;garderPlan()}catch(e){}}
function appliquerPlan(){const x=P.etat&&P.etat.plan;if(!x||!x.plan||x.maj===planMaj)return false;const j=JSON.stringify(planPaquet());
 if(planJ!==null&&j!==planJ)return false; /* j'ai changé ma semaine entre-temps : c'est moi qui envoie */
 const idx=new Map();S.recipes.forEach((r,i)=>{if(r&&!idx.has(r[1]))idx.set(r[1],i)});const np={},nn={};for(const[k,t]of Object.entries(x.plan.p||{})){const i=idx.get(t);if(i!=null){np[k]=i;if(x.plan.n&&x.plan.n[k]!=null)nn[k]=x.plan.n[k]}}
 S.planner=np;S.plannerPeople=Object.assign({},S.plannerPeople||{},nn);for(const k of Object.keys(S.plannerPeople))if(np[k]==null)delete S.plannerPeople[k];sauverShop();planJ=JSON.stringify(planPaquet());planMaj=x.maj;garderPlan()
 if(!x.moi&&root.toast)root.toast('📅 Semaine mise à jour'+(x.prenom?' par '+x.prenom:''));return true}
async function synchroPlan(){if(!P.etat)return;const j=JSON.stringify(planPaquet());
 if(planJ===null){const x=P.etat.plan;if(x&&x.plan&&Object.keys(x.plan.p||{}).length){planJ=j;planMaj=null;appliquerPlan();return true}await publierPlan();return false} /* en rejoignant : la semaine de la famille d'abord */
 if(j!==planJ){await publierPlan();return false}return appliquerPlan()}
let dernierEnvoi='',enCours=false;
async function publier(force){if(!connecte()||!P.etat||enCours)return;const L=maListe(),j=JSON.stringify(L);if(!force&&j===dernierEnvoi)return;enCours=true;
 try{await rpc('famille_publier',{lignes:L});dernierEnvoi=j}catch(e){}enCours=false}
async function charger(silencieux){if(!connecte()){P.etat=null;P.charge=true;return}
 try{P.etat=await rpc('famille_etat');P.charge=true;const pc=await synchroPlan();appliquerCoches();if(pc&&!actif()&&S.view!=='shopping')root.render();if(P.etat&&!P.noteEdit)P.note=(P.etat.note||{}).texte||''}catch(e){P.charge=true;if(!silencieux)P.msg=msgErr(e)}
 if(S.view==='shopping'&&P.onglet!=='moi'&&!P.noteEdit&&!actif())root.render()}
const actif=()=>{const a=root.document.activeElement;return a&&a.closest&&a.closest('.partage6')&&/INPUT|TEXTAREA/.test(a.tagName)};
/* ce qu'un proche a coché dans la liste familiale est aussi coché dans ma liste */
function appliquerCoches(){const C=(P.etat||{}).coches||{};let ch=false;for(const[k,v]of Object.entries(C))if(v&&!k.startsWith('x:')){try{if(root.shopRows().some(x=>x.key===k)&&!S.shopping.checked[k]){S.shopping.checked[k]=true;ch=true}}catch(e){}}
 if(ch)sauverShop()}

/* --- liste familiale : on additionne les listes de chacun (même article + même unité) */
function fusion(){const E=P.etat||{},m={};
 for(const l of E.listes||[])for(const x of l.lignes||[]){const[k,nom,q,u,ray,src]=x;m[k]??={cle:k,nom,qte:0,pmax:0,unite:u,rayon:ray||'🧺 Divers',qui:[]};if(src==='p')m[k].pmax=Math.max(m[k].pmax,Number(q)||0);else{m[k].qte+=Number(q)||0;const qui=l.moi?'toi':l.prenom;if(!m[k].qui.includes(qui))m[k].qui.push(qui)}}
 for(const x of Object.values(m)){x.qte+=x.pmax;if(x.pmax&&!x.qui.includes('semaine'))x.qui.unshift('semaine')}
 const lignes=Object.values(m);for(const e of E.extra||[])lignes.push({cle:'x:'+e.id,id:e.id,nom:e.nom,qte:Number(e.qte)||0,unite:e.unite||'',rayon:'✍️ Ajouté à la main',qui:[e.moi?'toi':e.prenom],extra:true});
 return lignes}

function onglets(){const t=(k,l)=>`<button class="chip ${P.onglet===k?'on':''}" data-ponglet="${k}">${l}</button>`;return `<div class="partage-onglets">${t('moi','🛒 Ma liste')}${t('famille','👨‍👩‍👧 Famille')}${t('notes','📝 Notes')}</div>`}
function sansCompte(){return `<section class="panel partage6"><h2>👨‍👩‍👧 Courses en famille</h2><p>Partage ta liste de courses et des notes avec ta famille : chacun ajoute ses courses, tout le monde voit la même liste et coche en direct.</p><p class="muted">Pour ça, il faut un compte (gratuit).</p><button class="btn wide" data-go="profile">👤 Créer mon compte</button></section>`}
function sansFamille(){return `<section class="panel partage6"><h2>👨‍👩‍👧 Courses en famille</h2><p>Crée ta famille, puis donne le <b>code</b> aux autres : leurs courses s’ajouteront aux tiennes dans une liste commune.</p>
 <div class="field"><label>Ton prénom (ce que les autres verront)</label><input data-pprenom value="${esc(P.prenom)}" placeholder="ex. Kevin" maxlength="24"></div>
 <h3>Créer une famille</h3><div class="field"><input data-pnom value="${esc(P.nom)}" placeholder="Nom de la famille (ex. Les Dupont)" maxlength="40"></div><button class="btn wide" data-pcreer>✨ Créer ma famille</button>
 <h3>Ou rejoindre avec un code</h3><div class="field"><input data-pcode value="${esc(P.code)}" placeholder="Code à 6 lettres" maxlength="6" style="text-transform:uppercase;letter-spacing:.2em"></div><button class="btn secondary wide" data-prejoindre>🔑 Rejoindre</button>
 ${P.msg?`<p class="bwarn">${esc(P.msg)}</p>`:''}</section>`}
function vueFamille(){const E=P.etat,C=E.coches||{},L=fusion(),g={};for(const x of L)(g[x.rayon]??=[]).push(x);
 const membres=(E.membres||[]).map(m=>m.moi?'toi':esc(m.prenom)+(E.createur&&m.mid?` <button class="chip" data-pdissocier="${esc(m.mid)}" data-pqui="${esc(m.prenom)}" title="Dissocier ce compte">✕</button>`:'')).join(', ');
 return `<section class="panel partage6"><h2>👨‍👩‍👧 ${esc(E.nom)}</h2><p class="muted"><small>Avec : ${membres}. Code pour inviter : <b class="pcode">${esc(E.code)}</b> <button class="chip" data-pcopiercode>📋 Copier</button></small></p><p class="muted"><small>📅 Votre <b>semaine est partagée</b> : ce que l’un planifie, tout le monde le voit${E.plan&&E.plan.maj?` (modifiée ${quand(E.plan.maj)}${E.plan.prenom?' par '+(E.plan.moi?'toi':esc(E.plan.prenom)):''})`:''}.</small></p></section>
 ${L.length?Object.entries(g).map(([ray,items])=>`<section class="panel shop-rayon partage6"><h2>${esc(ray)}</h2>${items.map(x=>`<div class="shop-row ${C[x.cle]?'done':''}"><input type="checkbox" data-pcoche="${esc(x.cle)}" ${C[x.cle]?'checked':''}><span class="pnom">${esc(x.nom)}</span><span class="pq">${x.qte?fmtQ(x.qte)+' '+esc(x.unite):''}</span><small class="muted pqui">${x.qui.map(esc).join(', ')}</small>${x.extra?`<button class="chip" data-pretirer="${x.id}">✕</button>`:''}</div>`).join('')}</section>`).join(''):`<section class="panel partage6"><p class="muted">La liste familiale est vide. Ajoute des plats à ta semaine, ou un article ci-dessous.</p></section>`}
 <section class="panel partage6"><div class="field"><label>Ajouter à la liste familiale</label><input data-pajout value="${esc(P.ajout)}" placeholder="ex. 2 l lait, pain, 6 œufs" maxlength="80"></div>
 <div class="actions"><button class="btn" data-pajouter>＋ Ajouter</button><button class="btn secondary" data-pvider>🧹 Retirer ce qui est coché</button><button class="btn secondary" data-pactu>🔄</button></div>
 ${P.msg?`<p class="bwarn">${esc(P.msg)}</p>`:''}<p class="center"><small><button class="linkbtn" data-pquitter>Dissocier mon compte de la famille</button></small></p></section>`}
function vueNotes(){const n=(P.etat&&P.etat.note)||{};return `<section class="panel partage6"><h2>📝 Notes de la famille</h2><p class="muted"><small>Tout le monde peut lire et écrire ici (idées de repas, rappels, « plus de café ! »…).</small></p>
 <textarea data-pnote rows="10" style="width:100%;font:inherit;padding:.8rem;border-radius:14px;border:1px solid var(--border,#E9DCC3)" placeholder="Écris une note…">${esc(P.note!=null?P.note:n.texte||'')}</textarea>
 <p class="muted"><small>${P.noteEdit?'✍️ Pas encore enregistré…':n.maj?`Modifié ${quand(n.maj)}${n.prenom?' par '+(n.moi?'toi':esc(n.prenom)):''}`:''}</small></p>${P.msg?`<p class="bwarn">${esc(P.msg)}</p>`:''}</section>`}

const shopping0=root.shopping;
root.shopping=function(){const tabs=onglets();
 if(P.onglet==='moi'){const out=shopping0.apply(this,arguments);setTimeout(()=>publier(false),300);return out.replace('<h1>🛒 Liste de courses</h1>','<h1>🛒 Liste de courses</h1>'+tabs)}
 let corps;if(!connecte())corps=sansCompte();else if(!P.charge)corps='<section class="panel partage6"><p class="muted">Chargement…</p></section>';else if(!P.etat)corps=sansFamille();else corps=P.onglet==='notes'?vueNotes():vueFamille();
 return `<h1>🛒 Liste de courses</h1>${tabs}${corps}`};

/* --- actions */
app.addEventListener('input',e=>{const d=e.target&&e.target.dataset;if(!d)return;
 if(d.pprenom!==undefined)P.prenom=e.target.value;if(d.pnom!==undefined)P.nom=e.target.value;if(d.pcode!==undefined)P.code=e.target.value;if(d.pajout!==undefined)P.ajout=e.target.value;
 if(d.pnote!==undefined){P.note=e.target.value;P.noteEdit=true;clearTimeout(P.tn);P.tn=setTimeout(sauverNote,1200)}},true);
async function sauverNote(){if(!P.noteEdit)return;try{await rpc('famille_note',{texte:P.note||''});P.noteEdit=false;P.msg='';await charger(true)}catch(e){P.msg=msgErr(e)}}
function lireAjout(t){t=String(t||'').trim();const m=t.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|l|cl|ml|pcs?|pièces?|boîtes?|paquets?|bouteilles?)?\s+(.+)$/i);return m?{nom:m[3],qte:Number(m[1].replace(',','.')),unite:m[2]||''}:{nom:t,qte:null,unite:''}}
app.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('button,input[type=checkbox]');if(!b)return;const D=b.dataset,stop=()=>{e.stopPropagation()};
 if(D.ponglet){stop();P.onglet=D.ponglet;P.msg='';root.render();if(P.onglet!=='moi'){await publier(true);await charger();root.render()}return}
 if(D.pcreer!==undefined){stop();P.msg='';try{await rpc('famille_creer',{nom:P.nom,prenom:P.prenom});await charger();await publier(true);await charger()}catch(x){P.msg=msgErr(x)}root.render();return}
 if(D.prejoindre!==undefined){stop();P.msg='';if(Object.keys(S.planner||{}).length&&!root.confirm('En rejoignant, ta semaine sera remplacée par celle de la famille (si elle en a déjà une). On continue ?'))return;planJ=null;garderPlan();try{await rpc('famille_rejoindre',{code:P.code,prenom:P.prenom});await charger();await publier(true);await charger()}catch(x){P.msg=msgErr(x)}root.render();return}
 if(D.pcoche!==undefined){stop();const k=D.pcoche,v=b.checked;if(P.etat){P.etat.coches=P.etat.coches||{};P.etat.coches[k]=v}
  if(!k.startsWith('x:')){try{if(root.shopRows().some(x=>x.key===k)){S.shopping.checked[k]=v;sauverShop()}}catch(x){}}
  root.render();try{await rpc('famille_cocher',{cle:k,coche:v})}catch(x){P.msg=msgErr(x);root.render()}return}
 if(D.pajouter!==undefined){stop();const a=lireAjout(P.ajout);if(!a.nom)return;try{await rpc('famille_ajouter',a);P.ajout='';P.msg='';await charger()}catch(x){P.msg=msgErr(x)}root.render();return}
 if(D.pretirer!==undefined){stop();try{await rpc('famille_retirer',{id:Number(D.pretirer)});await charger()}catch(x){P.msg=msgErr(x)}root.render();return}
 if(D.pvider!==undefined){stop();try{await rpc('famille_vider_coches');await publier(true);await charger()}catch(x){P.msg=msgErr(x)}root.render();return}
 if(D.pactu!==undefined){stop();await publier(true);await charger();root.render();return}
 if(D.pcopiercode!==undefined){stop();const c=(P.etat||{}).code||'';const t=`Rejoins notre liste de courses sur DeliSwipe 🛒 : ouvre https://deliswipe.com → Courses → 👨‍👩‍👧 Famille, et entre le code ${c}`;try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);root.toast&&root.toast('Invitation copiée')}}catch(x){}return}
 if(D.pdissocier!==undefined){stop();if(!root.confirm('Dissocier '+(D.pqui||'ce compte')+' de la famille ? Sa liste ne sera plus partagée avec vous.'))return;try{const r=await rpc('famille_dissocier',{mid:D.pdissocier});if(r!=='ok')P.msg='Impossible : seul le créateur de la famille peut dissocier un compte.';charger(true)}catch(x){P.msg=msgErr(x)}root.render();return}
 if(D.pquitter!==undefined){stop();if(!root.confirm('Dissocier ton compte de la famille ? Ta liste ne sera plus partagée.'))return;try{await rpc('famille_quitter');P.etat=null;dernierEnvoi='';planJ=null;garderPlan();planMaj=null;garderPlan()}catch(x){P.msg=msgErr(x)}root.render();return}
},true);
/* mise à jour automatique : toutes les 12 s quand on regarde la liste familiale ou les notes, et on publie ma liste quand elle change */
setInterval(()=>{if(root.document.visibilityState!=='visible'||!connecte())return;if(S.view==='shopping'&&P.onglet!=='moi')charger(true);else if(P.etat){publier(false);charger(true)}},12000);
if(root.SRAuth&&root.SRAuth.surChangement)root.SRAuth.surChangement(()=>{P.charge=false;P.etat=null;dernierEnvoi='';if(!connecte()){planJ=null;planMaj=null;garderPlan()}if(connecte())charger(true)});
setTimeout(()=>{if(connecte())charger(true)},2500);
root.SRPartage={charger,publier,etat:()=>P.etat};
})(typeof window!=='undefined'?window:globalThis);
