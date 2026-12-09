/* DeliSwipe — DAILY PRÉDIT, MODE OMBRE (6.9.1, 07/12/2026). Règles validées par la personne : docs 24 et 25.
   Daily devine les ingrédients qu'une personne évite, SANS RIEN CHANGER aux cartes (mode ombre, 2 à 3 semaines) :
   1. Un ingrédient ne compte que s'il est PRINCIPAL dans le plat (dans le titre, ou au moins 25 % du poids).
      Accepter une bolo avec quelques champignons ne prouve rien ; refuser une sauce aux champignons, oui.
   2. 5 refus (plats où il est principal) venant d'au moins 2 familles de plats → « à éviter » (hypothèse).
      Un plat accepté où il est principal retire 1 refus (pas de remise à zéro).
   3. Daily prédit alors « refus » avant chaque carte qui le contient ; il doit avoir raison 2 fois.
   4. Seulement ensuite, la question : J'aime · Je n'aime pas · J'évite. Rien n'est confirmé sans la réponse.
      « J'aime » = Daily s'est trompé (noté comme erreur, l'hypothèse tombe). « J'évite » = choix personnel, filtre doux.
   5. Allergies, santé, régime : jamais concernés (déjà retirés avant par allowed()). Les ingrédients déjà déclarés
      « je n'aime pas » dans le profil ne sont pas suivis.
   Tout est calculé et gardé dans le téléphone. Seuls les résultats des prédictions et les réponses partent dans le
   journal anonyme, et seulement si la personne a accepté les statistiques (SRJournal s'en occupe). */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document,app=doc.getElementById('app');
const KP='deliswipe_predit',REFUS_MIN=5,FAMILLES_MIN=2,JUSTES_MIN=2,PART_MIN=0.25;
const BANAL=/^(sel|poivre|eau|lait|bouillon.*|huile|huile d'olive|huile de tournesol|ail|sucre|farine|beurre|epices?|bouillon|vinaigre|levure|muscade|paprika|curry|cumin|herbes?( de provence)?|thym|laurier|persil|ciboulette|basilic|origan)$/;
const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'").trim();
const singulier=s=>s.split(' ').map(m=>m.length>3&&/[sx]$/.test(m)?m.slice(0,-1):m).join(' ');
let P={};try{P=JSON.parse(root.localStorage.getItem(KP)||'{}')||{}}catch(e){P={}}
const sauver=()=>{try{root.localStorage.setItem(KP,JSON.stringify(P))}catch(e){}};
const journal=(t,r,x)=>{try{if(root.SRJournal)root.SRJournal.noter(t,r,x)}catch(e){}};

/* ---------- ingrédients principaux d'un plat ---------- */
const CACHE=new Map(),NOMS={};const joli=i=>(P[i]&&P[i].nom)||NOMS[i]||i;
function principaux(r){if(!r||!r[1])return[];let L=CACHE.get(r);if(L)return L;
 const titre=' '+singulier(N(r[1]))+' ';let tot=0;const it=[];
 for(const x of String(r[4]||'').split('|')){const a=x.split(';');if(!a[0])continue;const nom=a[0].trim(),n=N(nom);
  let g=null;try{if(typeof grammes==='function')g=grammes({name:nom,qty:Number(a[1]||0),unit:a[2]})}catch(e){}
  const liquide=a[2]==='ml'||a[2]==='cl'||a[2]==='l'||/^(bouillon|lait|eau|vin|creme liquide|jus)/.test(n);   /* les liquides gonflent le poids sans être « le plat » */
  it.push({nom,n,g:liquide?0:(g||0)});tot+=liquide?0:(g||0)}
 const declares=new Set(((S.profile&&S.profile.disliked)||[]).map(N));
 L=[...new Set(it.filter(x=>!BANAL.test(x.n)&&!declares.has(x.n)&&((titre.includes(' '+singulier(x.n)+' ')||((m=>m&&m.length>3&&titre.includes(' '+m+' '))(singulier(x.n.split(' ')[0]))))||(tot>0&&x.g/tot>=PART_MIN))).map(x=>{NOMS[x.n]=NOMS[x.n]||x.nom;return x.n}))];   /* clé = nom normalisé (« Champignons de Paris » = « champignons de paris ») */
 CACHE.set(r,L);return L}
function famille(r){const t=N(r[1]);try{const E=root.SREnvies&&root.SREnvies.ENVIES;if(E)for(const e of E)if(e[3].test(t))return e[0]}catch(e){}
 try{const f=(root.SRGout&&root.SRGout.traits(r))||[];const t0=f.find(k=>/^t:/.test(k)&&!/aucun$/.test(k));if(t0)return t0}catch(e){}return 'autre:'+t.split(' ')[0]}

/* ---------- état d'un ingrédient ---------- */
const fiche=i=>P[i]||(P[i]={r:{},a:{},j:0,f:0,etat:'inconnu',nom:NOMS[i]||i});
function compte(h){return Math.max(0,Object.keys(h.r).length-Object.keys(h.a).length)}
function familles(h){return new Set(Object.values(h.r)).size}
/* 6.12.7 : seuil selon le profil moyen franco-belge (data/profil-moyen.json) : un aliment souvent pas aimé (champignons, chicons…)
   est soupçonné dès 4 refus, un aliment que presque tout le monde aime (pommes de terre, poulet…) seulement après 6 */
function refusMin(i){const PM=root.SRProfilMoyen,R=(PM&&PM.regles)||{},t=PM&&PM.ingredients&&PM.ingredients[i];if(t==null)return R.refus_min_normal||REFUS_MIN;
 return t<=(R.seuil_clivant||0.6)?(R.refus_min_clivant||4):t>=(R.seuil_apprecie||0.85)?(R.refus_min_apprecie||6):(R.refus_min_normal||REFUS_MIN)}
function majEtat(i){const h=fiche(i);if(['aime','naime','evite'].includes(h.etat))return;
 if(compte(h)>=refusMin(i)&&familles(h)>=FAMILLES_MIN)h.etat=h.j>=JUSTES_MIN?'demander':'eviter';else h.etat='inconnu'}
const etat=i=>(P[i]&&P[i].etat)||'inconnu';

/* ---------- prédiction avant la carte (mode ombre : la carte ne change pas) ---------- */
let attente=null;   /* {plat, ings:[...]} : prédiction posée pour la carte affichée */
function carte(r0){let r=r0;if(!r){if(S.view!=='swipe'||!Array.isArray(S.deck))return;r=S.deck[S.deckIndex]}if(!r||(attente&&attente.plat===r[1]))return;
 const ings=principaux(r).filter(i=>['eviter','demander'].includes(etat(i)));attente=ings.length?{plat:r[1],ings}:{plat:r[1],ings:[]}}

/* ---------- appelé par gout.js à chaque geste (épisode) ---------- */
/* 6.12.7 : un plat repère refusé pointe aussi ses ingrédients « si_refus », même s'ils ne sont pas principaux */
function repereDe(r){const L=root.SRProfilMoyen&&root.SRProfilMoyen.reperes;if(!L)return null;const t=(r[11]&&r[11].titre0)||r[1];return L.find(x=>x.titre===t)||null}
function geste(r,v,etape){if(!r||!r[1]||!v)return;auto(r,v,etape);const rp=repereDe(r);let ings=principaux(r);if(rp&&v<0)ings=[...new Set(ings.concat(rp.si_refus.map(N).filter(x=>!BANAL.test(x))))];if(!ings.length){sauver();rafraichir();return}for(const i of ings)if(rp&&!NOMS[i]){const o=rp.si_refus.find(x=>N(x)===i);if(o)NOMS[i]=o}const fam=famille(r),k=r[1];
 for(const i of ings){const h=fiche(i);
  if(etape==='jeu'){h.jt=h.jt||{};if(!(k in h.jt))h.jt[k]=h.r[k]!==undefined?['r',h.r[k]]:h.a[k]!==undefined?['a',h.a[k]]:0}   /* 6.12.12 : trace du jeu, pour pouvoir l'effacer */
  if(v<0){h.r[k]=fam;delete h.a[k]}else if(v>0){h.a[k]=fam;delete h.r[k]}
  if(attente&&attente.plat===k&&attente.ings.includes(i)&&etape==='swipe'){const juste=v<0;if(juste)h.j++;else h.f++;
   journal('predit',r,{i:i.slice(0,40),p:'non',ok:juste?1:0})}
  majEtat(i)}
 if(attente&&attente.plat===k)attente=null;sauver();rafraichir();setTimeout(demander,1500)}

/* ---------- la question (bêta : à chaque hypothèse mûre) ---------- */
const LIBEL={aime:'J’aime',naime:'Je n’aime pas',evite:'J’évite'};
function repondre(i,rep,r){const h=fiche(i),avant=h.etat;h.etat=rep;h.quand=new Date().toISOString().slice(0,10);
 if(rep==='aime'){h.r={};h.j=0}   /* Daily s'est trompé : on repart de zéro pour cet ingrédient */
 if(rep!=='aime')delete h.autoStop;sauver();rafraichir();journal('raison',null,{k:rep==='aime'?'erreur_daily':rep==='naime'?'predit_confirme':'predit_evite',i:i.slice(0,40),avant});
 if(typeof root.toast==='function')root.toast(rep==='aime'?'Merci ! Daily s’était trompé, c’est noté.':rep==='naime'?'C’est noté : Daily en tiendra compte.':'C’est noté : tu l’évites, Daily s’en souviendra.')}
function demander(){if(doc.querySelector('.predit7,.accord7,.ingr7')||S.view==='daily'||S.modal!=null)return;const i=Object.keys(P).find(x=>P[x].etat==='demander');if(!i)return;
 const b=doc.createElement('div');b.className='predit7';
 b.style.cssText='position:fixed;left:8px;right:8px;bottom:84px;z-index:71;background:var(--card,#fff);border:1px solid #E9DCC3;border-radius:16px;padding:.8rem .9rem;box-shadow:0 6px 24px rgba(0,0,0,.12)';
 const j0=joli(i),nom=j0.charAt(0).toUpperCase()+j0.slice(1);
 b.innerHTML=`<b style="font-size:.95rem">Daily a une question 🧑‍🍳</b><p style="margin:.35rem 0 .6rem;font-size:.88rem;line-height:1.4">Tu passes souvent les plats avec <b>${nom.replace(/[<>&"]/g,'')}</b>. Tu aimes ?</p><div style="display:flex;gap:.4rem;flex-wrap:wrap;justify-content:flex-end"><button class="chip" data-predit="aime">J’aime</button><button class="chip" data-predit="naime">Je n’aime pas</button><button class="chip" data-predit="evite">J’évite</button></div>`;
 b.dataset.ing=i;doc.body.appendChild(b)}
doc.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-predit]');if(!t)return;e.stopPropagation();
 const box=t.closest('.predit7,[data-pring]');const i=box&&(box.dataset.ing||box.dataset.pring);if(!i)return;repondre(i,t.dataset.predit);
 const b=doc.querySelector('.predit7');if(b)b.remove();if(box&&box.dataset.pring&&typeof root.render==='function')root.render()},true);

/* ---------- profil : « Ce que Daily pense de tes goûts » (corrigeable à tout moment) ---------- */
function profil(){if(S.view!=='profile'||app.querySelector('[data-sec="predit"]'))return;
 const grp=[...app.querySelectorAll('.prof7 .grp7')][2];const lst=grp&&grp.querySelector('.lst7');if(!lst)return;
 const L=Object.keys(P).filter(i=>P[i].etat!=='inconnu');
 const d=doc.createElement('details');d.className='sec6 sec7';d.dataset.sec='predit';if(S.secOpen==='predit')d.open=true;
 const ligne=i=>{const h=P[i],q=['eviter','demander'].includes(h.etat);
  return `<div data-pring="${i.replace(/"/g,'')}" style="padding:.45rem 0;border-bottom:1px solid #EFE4CF"><div>${q?'Tu sembles éviter':'Tu as dit :'} <b>${joli(i).replace(/[<>&"]/g,'')}</b>${q?'':' — '+LIBEL[h.etat]}</div><div style="display:flex;gap:.35rem;flex-wrap:wrap;margin-top:.3rem">${['aime','naime','evite'].map(k=>`<button class="chip${h.etat===k?' on':''}" data-predit="${k}">${LIBEL[k]}</button>`).join('')}</div></div>`};
 d.innerHTML=`<summary>Ce que Daily pense de tes goûts${L.length?' ('+L.length+')':''}</summary><div>${L.length?L.map(ligne).join('')+'<p class="muted small">Daily le devine d’après les plats que tu passes. Corrige-le quand tu veux : ça l’aide à apprendre. Tes allergies et ta santé ne sont jamais concernées.</p>':'<p class="muted">Daily n’a encore rien deviné. Il observe les plats que tu gardes et ceux que tu passes.</p>'}</div>`;
 d.addEventListener('toggle',()=>{if(d.open)S.secOpen='predit'});lst.insertBefore(d,lst.firstChild)}

const tout=()=>{carte();profil()};new MutationObserver(tout).observe(app,{childList:true});setInterval(tout,1000);
setInterval(demander,6000);
/* ---------- 6.12.6 : le moteur reconstruit le plat avant la carte (js/app.js, autoPredit) ----------
   Ingrédients « sûrs » : hypothèse vérifiée (demander = 2 prédictions justes), ou confirmée par la personne (naime, evite).
   Un plat reconstruit gardé = +1 ; refusé = −1. Refusé 2 fois et plus souvent que gardé : on arrête de remplacer cet ingrédient (autoStop). */
const SURS=['demander','naime','evite'];
function cibles(){return Object.keys(P).filter(i=>SURS.includes(P[i].etat)&&!P[i].autoStop)}
function auto(r,v,etape){const L=(r[11]&&r[11].predit_auto)||[];if(!L.length||etape!=='swipe')return;
 for(const[de]of L){const i=N(de),h=P[i];if(!h)continue;if(v>0)h.auto_ok=(h.auto_ok||0)+1;else{h.auto_ko=(h.auto_ko||0)+1;if(h.auto_ko>=2&&h.auto_ko>(h.auto_ok||0))h.autoStop=true}
  journal('predit',r,{i:i.slice(0,40),p:'auto',ok:v>0?1:0})}}
let sigC='';function rafraichir(){const c=cibles().sort().join(',');if(c===sigC)return;sigC=c;try{if(typeof root.adaptAll==='function')root.adaptAll()}catch(e){}}
/* ---------- 6.12.5 : vérifier une hypothèse juste après un refus (bande de js/refus-ingredient.js) ---------- */
function soupcons(r){return principaux(r).filter(i=>['eviter','demander'].includes(etat(i)))}
function verifier(i,r,oui){const h=fiche(i),avant=h.etat;
 if(oui){h.etat='naime';h.quand=new Date().toISOString().slice(0,10);journal('raison',r,{k:'predit_confirme',i:i.slice(0,40),avant,par:'bande'})}
 else{h.f++;if(r&&r[1])delete h.r[r[1]];majEtat(i);journal('raison',r,{k:'predit_infirme',i:i.slice(0,40),avant,par:'bande'})}
 sauver();rafraichir()}
/* ---------- 6.12.9 : le jeu « Entraîne Daily » (js/jeu-daily.js) ---------- */
function croyance(i){const h=P[i],PM=root.SRProfilMoyen,t=PM&&PM.ingredients&&PM.ingredients[i]!=null?PM.ingredients[i]:0.8;
 if(h){if(h.etat==='aime')return{aime:true,sur:1,source:'toi'};if(['naime','evite'].includes(h.etat))return{aime:false,sur:1,source:'toi'};
  if(['eviter','demander'].includes(h.etat))return{aime:false,sur:0.75,source:'swipes'};
  const r=Object.keys(h.r||{}).length,a=Object.keys(h.a||{}).length;if(r+a>=3){const x=(a+1)/(r+a+2);return{aime:x>=0.5,sur:Math.min(0.9,Math.abs(x-0.5)*2+0.3),source:'swipes'}}}
 return{aime:t>=0.6,sur:Math.round(Math.min(0.85,Math.abs(t-0.6)*2+0.5)*100)/100,source:'moyenne'}}
function reponseJeu(i,rep,nom){const h=fiche(i),avant=h.etat,c=croyance(i);if(nom)h.nom=nom;if(!h.pj){h.pj=1;h.av=avant||null;h.avr=JSON.stringify({r:h.r||{},j:h.j||0})}
 if(rep==='neutre'){h.jeu='neutre'}else{h.etat=rep;h.quand=new Date().toISOString().slice(0,10);delete h.jeu;if(rep!=='aime')delete h.autoStop;if(rep==='aime'){h.r={};h.j=0}}
 journal('predit',null,{i:i.slice(0,40),p:'jeu',rep,ok:rep==='neutre'?null:((rep==='aime')===c.aime?1:0),src:c.source});sauver();rafraichir();return c}
/* 6.12.12 : « Réinitialiser le jeu » : efface les réponses données dans le jeu et les plats swipés en jouant.
   Ce qui vient des vrais swipes reste. */
function oublierJeu(){for(const i of Object.keys(P)){const h=P[i];let ch=0;
  if(h.jt){for(const k in h.jt){const x=h.jt[k];delete h.r[k];delete h.a[k];if(x)(x[0]==='r'?h.r:h.a)[k]=x[1]}delete h.jt;ch++}
  if(h.pj){if(h.av)h.etat=h.av;else delete h.etat;try{const o=JSON.parse(h.avr||'{}');if(o.r&&!Object.keys(h.r||{}).length)h.r=o.r;if(o.j!=null)h.j=o.j}catch(e){}delete h.pj;delete h.av;delete h.avr;delete h.jeu;ch++}
  if(ch)majEtat(i)}
 sauver();rafraichir()}
root.SRPredit={geste,oublierJeu,soupcons,verifier,cibles,croyance,reponseJeu,N,_carte:carte,principaux,famille,etat,memoire:()=>P,_reset:()=>{P={};sauver()}};
})(typeof window!=='undefined'?window:globalThis);
