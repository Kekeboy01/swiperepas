/* DeliSwipe — JEU « ENTRAÎNE DAILY » (6.12.9), dans le profil.
   Règles :
   - Une partie = 10 aliments. Pour chacun, Daily annonce d'abord son pari (« Je parie que tu aimes », avec sa confiance),
     puis tu réponds : J'aime · Je n'aime pas · Ça dépend. Daily marque un point quand il a deviné juste.
   - Daily pose d'abord les aliments dont il est le moins sûr : ceux qu'il soupçonne d'après tes swipes, puis les plus clivants.
     Un aliment déjà répondu n'est plus reposé (sauf « Ça dépend », reposé plus tard).
   - Score de la partie et record gardés sur le téléphone. Bonus : 3 bonnes réponses d'affilée = « Daily chauffe 🔥 ».
   - À la fin (et à tout moment avec « Mon tableau ») : deux colonnes J'aime / Je n'aime pas avec TOUS les aliments du jeu,
     classés selon ce que Daily croit. Ce que tu as dit est marqué ✓ ; le reste est une supposition (en italique).
     Touche un aliment mal classé : il change de colonne et Daily retient la correction.
   - MODE PLATS (6.12.10, demande de Jérémy) : 10 vrais plats à swiper. Avant chaque plat, Daily parie « tu le gardes » ou « tu le passes ».
     Il mène l'enquête : après un refus, il choisit un plat qui garde UN aliment principal du plat refusé (le suspect) et change le reste.
     Refusé encore → le suspect se confirme ; gardé → il est innocenté. Sans suspect, il explore une autre famille de plats.
     À la fin : « Ce que Daily a trouvé » (aliments refusés 2 fois et jamais gardés), à confirmer d'un geste, puis le tableau.
   - Les réponses servent seulement au moteur : Daily Prédit les utilise (un « Je n'aime pas » fait reconstruire les plats sans cet
     aliment), et seul le résultat du pari part dans le journal anonyme (si les statistiques sont acceptées). Rien n'est affiché ailleurs. */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const KS='deliswipe_jeu';let STAT={record:0,parties:0};try{STAT=Object.assign(STAT,JSON.parse(root.localStorage.getItem(KS)||'{}'))}catch(e){}
const sauver=()=>{try{root.localStorage.setItem(KS,JSON.stringify(STAT))}catch(e){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const PR=()=>root.SRPredit,PM=()=>root.SRProfilMoyen;
let J=null,JP=null;   /* JP = partie avec des plats : {k,score,serie,vus:[], refus:{i:n}, garde:{i:n}, carte, pari, motif, dernier, fini, trouves} */
const NB_PLATS=10;
const NOMS7={};function princ(r){let L=[];try{L=PR().principaux(r)}catch(e){}try{for(const x of String(r[4]||'').split('|')){const n=x.split(';')[0];if(n)NOMS7[PR().N(n)]=n}}catch(e){}return L}
function poolPlats(){const L=[];for(const r of S.recipes){if(!r||!r[1])continue;try{if(!allowedBase(r)||searchType(r)!=='meal')continue}catch(e){continue}L.push(r)}return L}
function probaGarde(r){let sc=0;try{sc=root.SRGout?root.SRGout.score(r):0}catch(e){}let p=1/(1+Math.exp(-(sc-0.4)));
 for(const i of princ(r)){const c=PR().croyance(i);if(!c.aime)p*=1-0.6*c.sur;else if(c.source==='toi')p=Math.min(0.97,p*1.1)}return p}
/* 6.17.0 : le jeu respecte le profil. Flexitarien : au plus 1 plat de viande rouge par partie. Jamais deux fois le même plat (ex. deux carbonnades). */
const ROUGE_RE=/\bboeuf|\bbœuf|steak|carbonnade|bavette|entrecote|hache de boeuf|bolognaise|agneau|merguez|gigot|\bveau|blanquette|vol-au-vent|stoofvlees|bourguignon|chili con carne|hachis parmentier/;
const nrm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function rouge(r){const t=nrm(r[1]+' '+String(r[4]||'').split('|').map(x=>x.split(';')[0]).join(' '));return ROUGE_RE.test(t)}
function motsTitre(r){return new Set(nrm(r[1]).split(/[^a-z0-9]+/).filter(w=>w.length>4&&!/^(sauce|facon|maison|legumes|pommes|terre|creme|tomate|express|leger|legere|classique)$/.test(w)))}
function tropProche(r){if(!JP)return false;for(const t of JP.vus){const v=S.recipes.find(x=>x&&x[1]===t);if(!v)continue;const a=motsTitre(r),b=motsTitre(v);for(const w of a)if(b.has(w))return true;try{if(root.SRGout&&root.SRGout.ressemble(r,v)>=1.1)return true}catch(e){}}return false}
function jouable(r){if(!JP)return true;try{if(typeof dislikeHit==='function'&&dislikeHit(r).length)return false}catch(e){}if(S.profile&&S.profile.diet==='flexitarien'&&rouge(r)&&(JP.rouges||0)>=1)return false;return !tropProche(r)}
const trouve=i=>(JP.refus[i]||0)>=2&&!JP.garde[i];
/* un refus est « expliqué » s'il contient déjà un aliment trouvé : il ne rend plus suspects les autres aliments du plat */
function suspect(){const G=JP.garde,F=new Set(Object.keys(JP.refus).filter(trouve)),nx={};
 for(const P of JP.refPlats)for(const i of P){if(P.some(x=>x!==i&&F.has(x)))continue;nx[i]=(nx[i]||0)+1}
 let best=null,bs=0;for(const i in nx){if(F.has(i)&&JP.teste[i]>=1)continue;const t=(PM()&&PM().ingredients&&PM().ingredients[i]!=null)?PM().ingredients[i]:0.8,v=nx[i]-1.5*(G[i]||0)+1.5*(0.85-t);   /* les aliments souvent pas aimés passent d'abord en suspects */if(v>bs&&!(JP.teste[i]>=2)){bs=v;best=i}}return best}
/* 6.14.4 : partie de démo (fin de la présentation de Daily) : on commence par les plats repères du profil moyen, une famille chacun */
function repereSuivant(){try{const M=root.SRGout&&root.SRGout.reperes&&root.SRGout.reperes();if(!M)return null;const vus=new Set(JP.vus),fam=new Set(JP.famDemo||[]);
 const L=[...M.entries()].filter(([r,x])=>r&&!vus.has(r[1])&&!fam.has(x.famille)&&allowedBase(r)&&searchType(r)==='meal'&&jouable(r));if(!L.length)return null;const [r,x]=L[Math.floor(Math.random()*Math.min(3,L.length))];
 (JP.famDemo=JP.famDemo||[]).push(x.famille);return {r,motif:'🎯 Un grand classique pour faire connaissance : '+(x.teste||'')}}catch(e){return null}}
function choisirPlat(){if(JP&&JP.demo&&(JP.k<6||!suspect())){const c=repereSuivant();if(c)return c}const L=poolPlats().filter(r=>!JP.vus.includes(r[1])&&jouable(r));if(!L.length)return null;const ech=[];for(let q=0;q<400&&L.length;q++)ech.push(L[Math.floor(Math.random()*L.length)]);
 const sus=suspect(),der=JP.vus.length?S.recipes.find(x=>x&&x[1]===JP.vus[JP.vus.length-1]):null;let best=null,bs=-1e9,motif='';
 for(const r of ech){const P=princ(r);let s=Math.random()*0.3;
  if(sus){if(!P.includes(sus))continue;s+=2;const autres=P.filter(i=>i!==sus&&JP.refus[i]);s-=autres.length;if(der&&root.SRGout)s-=root.SRGout.ressemble(r,der)}   /* garder le suspect, changer le reste */
  else{if(der&&root.SRGout)s-=1.5*root.SRGout.ressemble(r,der);if(Math.abs(probaGarde(r)-0.5)<0.2)s+=0.5;let nv=0;for(const i of P){if(JP.refus[i]||JP.garde[i])continue;const c=PR().croyance(i);if(c.source!=='toi'&&c.sur<0.75)nv++}s+=0.7*Math.min(2,nv)}   /* chercher : des aliments clivants pas encore vus dans la partie */   /* explorer : loin du plat précédent, plutôt incertain */
  if(s>bs){bs=s;best=r}}
 if(!best&&sus){JP.teste[sus]=9;return choisirPlat()}
 if(best&&sus){JP.teste[sus]=(JP.teste[sus]||0)+1;motif=`Je teste ${esc(nomI(sus))} : tu as passé un plat qui en contenait.`}
 else motif=JP.vus.length?'J’explore une autre famille de plats et des aliments que je connais mal chez toi.':'On commence !';
 return best?{r:best,motif}:null}
function prochainPlat(){const c=choisirPlat();if(!c){JP.fini=true;return finPlats()}JP.carte=c.r;if(rouge(c.r))JP.rouges=(JP.rouges||0)+1;JP.motif=c.motif;JP.pari=probaGarde(c.r)>=0.5}
function demarrerPlats(demo){J=null;JP={k:0,score:0,serie:0,vus:[],refus:{},garde:{},teste:{},refPlats:[],dernier:null,demo:!!demo};prochainPlat();dessiner()}
function swipePlat(oui){const r=JP.carte;if(!r)return;const juste=oui===JP.pari;if(juste){JP.score++;JP.serie++}else JP.serie=0;
 for(const i of princ(r)){const T=oui?JP.garde:JP.refus;T[i]=(T[i]||0)+1}if(!oui)JP.refPlats.push(princ(r));
 try{PR().geste(r,oui?1:-0.6,'jeu')}catch(e){}try{if(root.SRGout)root.SRGout.episode(r,oui?1:-0.6,'jeu',true)}catch(e){}
 try{if(root.SRJournal)root.SRJournal.noter('predit',r,{p:'jeu_plat',ok:juste?1:0,rep:oui?'garde':'passe'})}catch(e){}
 JP.dernier={t:r[1],oui,juste};JP.vus.push(r[1]);JP.k++;if(JP.k>=NB_PLATS){JP.fini=true;finPlats()}else prochainPlat();dessiner()}
function finPlats(){STAT.partiesPlats=(STAT.partiesPlats||0)+1;STAT.recordPlats=Math.max(STAT.recordPlats||0,JP.score);sauver();
 /* 6.12.11 : une piste = 2 plats passés ou plus, et au moins deux fois plus de passés que de gardés.
    Ce que tu avais déjà dit à Daily (jeu des aliments) et qu'il a retrouvé est montré à part, comme une réussite. */
 const pistes=Object.keys(JP.refus).filter(i=>JP.refus[i]>=2&&(JP.garde[i]||0)*2<=JP.refus[i]).sort((a,b)=>(JP.refus[b]-(JP.garde[b]||0))-(JP.refus[a]-(JP.garde[a]||0)));
 JP.retrouves=pistes.filter(i=>{const c=PR().croyance(i);return c.source==='toi'&&!c.aime}).slice(0,4);
 JP.trouves=pistes.filter(i=>PR().croyance(i).source!=='toi').slice(0,4);
 JP.suivis=Object.keys(JP.teste||{}).filter(i=>JP.teste[i]>=1&&JP.teste[i]<9&&!pistes.includes(i)).slice(0,3);JP.carte=null}
function nomI(i){const h=PR().memoire()[i];return NOMS7[i]||(h&&h.nom)||i}
function vuePlats(){const d=JP.dernier;const retour=d?`<p class="muted" style="margin:.2rem 0 .5rem">${d.juste?'✅ Daily avait vu juste':'❌ Raté, Daily retient'} pour « ${esc(d.t)} ».${JP.serie>=3?' Daily chauffe 🔥':''}</p>`:'';
 if(JP.fini){const T=JP.trouves||[],RT=JP.retrouves||[],SV=JP.suivis||[];return `${retour}<p style="margin:.2rem 0 .5rem"><b>Partie terminée : Daily a deviné ${JP.score} plats sur ${JP.k}.</b> Record : ${STAT.recordPlats||0}/${NB_PLATS}.</p>
  ${T.length?`<p style="margin:.3rem 0"><b>🔎 Ce que Daily a trouvé</b></p>${T.map(i=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:.4rem;padding:.3rem 0;border-bottom:1px solid #EFE4CF"><span>Tu n’aimes pas <b>${esc(nomI(i))}</b> ? <small class="muted">(${JP.refus[i]} plats passés${JP.garde[i]?`, ${JP.garde[i]} gardé`:''})</small></span><span style="display:flex;gap:.3rem"><button class="chip" data-jeu7tr="${esc(i)}|naime">Oui</button><button class="chip" data-jeu7tr="${esc(i)}|aime">Non</button></span></div>`).join('')}`:''}${RT.length?`<p style="margin:.4rem 0">🎯 Daily a retrouvé ce que tu lui avais dit : tu n’aimes pas <b>${RT.map(i=>esc(nomI(i))).join('</b>, <b>')}</b>.</p>`:''}${!T.length&&!RT.length?(SV.length?`<p class="muted">Pistes suivies : ${SV.map(i=>esc(nomI(i))).join(', ')}. Pas encore assez de plats pour conclure : rejoue, Daily garde ce qu’il a appris.</p>`:'<p class="muted">Pas encore de piste nette : rejoue, Daily affine à chaque partie.</p>'):''}
  ${JP.demo?`<p class="muted" style="margin:.5rem 0">Je garde tout ça pour te proposer des plats qui te ressemblent. Tu pourras rejouer quand tu veux dans ton profil (🎯 Entraîne Daily).</p><button class="btn wide" data-ddemofin>🍳 C’est parti !</button>`:`<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.6rem"><button class="chip" data-jeu7="plats">🍽️ Rejouer</button><button class="chip" data-jeu7="tab">📋 Mon tableau</button></div>${boutonRaz()}`}`}
 const r=JP.carte;if(!r)return '<p class="muted">Plus de plats à proposer.</p>';const P=princ(r).slice(0,4).map(nomI);
 return `${retour}<div style="display:flex;justify-content:space-between"><small class="muted">Plat ${JP.k+1} sur ${NB_PLATS}</small><small><b>Daily : ${JP.score}</b></small></div>
 <p class="muted" style="margin:.3rem 0;font-size:.85rem">🔎 ${JP.motif}</p>
 ${JP.k<2?`<p class="jp-aide">👉 <b>Glisse la carte</b> avec ton doigt : <b>à droite</b> pour garder 👍, <b>à gauche</b> pour passer 👎. C’est le geste de toute l’app !</p>`:''}<div class="jp-zone"><div class="jp-carte${JP.k===0?' jp-montre':''}" data-jpcarte><span class="jp-tampon jp-oui">GARDÉ 👍</span><span class="jp-tampon jp-non">👎 PASSÉ</span><img src="${typeof img==='function'?img(r):''}" alt="" draggable="false" style="width:100%;height:150px;object-fit:cover;display:block;pointer-events:none"><div style="padding:.5rem .7rem"><b>${esc(r[1])}</b>${P.length?`<div class="muted" style="font-size:.82rem;margin-top:.2rem">${P.map(esc).join(' · ')}</div>`:''}</div></div></div>
 <p style="text-align:center;margin:.3rem 0">Daily parie que tu ${JP.pari?'le <b>gardes</b> 👍':'le <b>passes</b> 👎'}</p>
 <div style="display:flex;gap:.5rem;justify-content:center;align-items:center"><button class="chip" data-jeu7p="0">👎 Je passe</button><small class="muted">ou glisse</small><button class="chip" data-jeu7p="1">👍 Je garde</button></div>
 <p style="text-align:center;margin:.5rem 0 0">${JP.demo?`<button data-ddemofin style="border:0;background:none;font:inherit;color:#777;text-decoration:underline">Passer le jeu</button>`:`<button data-jeu7="stop" style="border:0;background:none;font:inherit;color:#777;text-decoration:underline">Arrêter et voir mon tableau</button>`}</p>`}   /* partie en cours : {liste:[noms], k, score, serie, dernier:{nom,rep,c}} | {tableau:true} */
function liste(){const L=(PM()&&PM().jeu)||[];return L.filter(n=>{try{return !allergyHit([0,n,'','',n+';1;g;E']).length}catch(e){return true}})}   /* jamais d'allergène dans le jeu */
function cle(n){return PR().N(n)}
function aPoser(){const P=PR().memoire(),L=liste().filter(n=>{const h=P[cle(n)];return !h||!['aime','naime','evite'].includes(h.etat)});
 const rang=n=>{const h=P[cle(n)],c=PR().croyance(cle(n));return (h&&['eviter','demander'].includes(h.etat)?-2:0)+(h&&h.jeu==='neutre'?1:0)+c.sur+Math.random()*0.15};
 return L.sort((a,b)=>rang(a)-rang(b)).slice(0,10)}
function demarrer(){const L=aPoser();if(!L.length){J={tableau:true,fini:true};return dessiner()}J={liste:L,k:0,score:0,serie:0,dernier:null};dessiner()}
function repondre(rep){const n=J.liste[J.k],c=PR().reponseJeu(cle(n),rep,n);const juste=rep!=='neutre'&&((rep==='aime')===c.aime);
 if(juste){J.score++;J.serie++}else if(rep!=='neutre')J.serie=0;J.dernier={nom:n,rep,c,juste};J.k++;
 if(J.k>=J.liste.length){STAT.parties++;STAT.record=Math.max(STAT.record,J.score);sauver();J={tableau:true,fini:true,score:J.score,total:J.liste.length}}
 dessiner()}
function corriger(n){const c=PR().croyance(cle(n));PR().reponseJeu(cle(n),c.aime?'naime':'aime',n);dessiner()}
const pari=c=>`${c.aime?'tu <b>aimes</b> 👍':'tu <b>n’aimes pas</b> 👎'} <small class="muted">(sûr à ${Math.round(c.sur*100)} %${c.source==='moyenne'?', d’après les goûts moyens':c.source==='swipes'?', d’après tes swipes':''})</small>`;
function vueQuestion(){const n=J.liste[J.k],c=PR().croyance(cle(n)),d=J.dernier;
 const retour=d?`<p class="muted" style="margin:.2rem 0 .6rem">${d.rep==='neutre'?`Noté : ${esc(d.nom)}, ça dépend.`:d.juste?`✅ Daily avait vu juste pour ${esc(d.nom)}.`:`❌ Raté pour ${esc(d.nom)}, Daily retient.`}${J.serie>=3?' Daily chauffe 🔥':''}</p>`:'';
 return `${retour}<div style="display:flex;justify-content:space-between"><small class="muted">Aliment ${J.k+1} sur ${J.liste.length}</small><small><b>Daily : ${J.score}</b></small></div>
 <div style="text-align:center;margin:.6rem 0"><div style="font-size:1.35rem;font-weight:700">${esc(n.charAt(0).toUpperCase()+n.slice(1))}</div><p style="margin:.35rem 0">Daily parie que ${pari(c)}</p></div>
 <div style="display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap"><button class="chip" data-jeu7="aime">👍 J’aime</button><button class="chip" data-jeu7="naime">👎 Je n’aime pas</button><button class="chip" data-jeu7="neutre">🤷 Ça dépend</button></div>
 <p style="text-align:center;margin:.6rem 0 0"><button data-jeu7="stop" style="border:0;background:none;font:inherit;color:#777;text-decoration:underline">Arrêter et voir mon tableau</button></p>`}
function vueTableau(){const L=liste(),P=PR().memoire(),oui=[],non=[];
 for(const n of L){const c=PR().croyance(cle(n)),h=P[cle(n)],dit=h&&['aime','naime','evite'].includes(h.etat);(c.aime?oui:non).push({n,dit})}
 const chip=x=>`<button class="chip" data-jeu7fix="${esc(x.n)}" style="${x.dit?'':'font-style:italic;opacity:.8'}">${x.dit?'✓ ':''}${esc(x.n)}</button>`;
 const tete=J&&J.fini&&J.total?`<p style="margin:.2rem 0 .6rem"><b>Partie terminée : Daily a deviné ${J.score} sur ${J.total}.</b> Record : ${STAT.record}/10.</p>`:J&&J.fini&&!J.total?`<p><b>Tu as répondu à tous les aliments du jeu 🎉</b></p>`:'';
 return `${tete}<p class="muted small" style="margin:.2rem 0 .5rem">✓ = ce que tu as dit · en italique = ce que Daily suppose. Touche un aliment mal classé pour le corriger.</p>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem"><div><b>👍 J’aime (${oui.length})</b><div style="display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.35rem">${oui.map(chip).join('')}</div></div>
 <div><b>👎 Je n’aime pas (${non.length})</b><div style="display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.35rem">${non.map(chip).join('')}</div></div></div>
 <p style="margin:.7rem 0 0"><button class="chip" data-jeu7="go">🎯 ${STAT.parties?'Rejouer':'Jouer'} (10 aliments)</button></p>${boutonRaz()}`}
function vueAccueil(){return `<p style="margin:.2rem 0 .5rem">Swipe 10 plats : Daily parie avant chaque plat et mène l’enquête pour trouver ce que tu aimes ou pas. Ou réponds directement sur des aliments. Tes réponses l’aident à te proposer des plats qui te plaisent (anonyme, rien n’est affiché ailleurs).${STAT.parties?` <small class="muted">Record de Daily : ${STAT.record}/10.</small>`:''}</p>
 <div style="display:flex;gap:.4rem;flex-wrap:wrap"><button class="chip" data-jeu7="plats">🍽️ Jouer avec des plats</button><button class="chip" data-jeu7="go">🎯 Deviner des aliments</button><button class="chip" data-jeu7="tab">📋 Mon tableau</button></div>${boutonRaz()}`}
let RAZ=false;   /* 6.12.12 : deux touches pour effacer (pas de fenêtre de confirmation) */
function boutonRaz(){return `<p style="margin:.8rem 0 0;text-align:right"><button data-jeu7="raz" style="border:0;background:none;font:inherit;font-size:.85rem;color:${RAZ?'#B3261E':'#777'};text-decoration:underline">${RAZ?'Sûr ? Touche encore pour tout effacer':'🗑️ Réinitialiser les données du jeu'}</button></p>`}
function reinitialiser(){try{PR().oublierJeu&&PR().oublierJeu()}catch(e){}try{root.SRGout&&root.SRGout.oublierJeu&&root.SRGout.oublierJeu()}catch(e){}
 STAT={record:0,parties:0};try{root.localStorage.removeItem(KS)}catch(e){}J=null;JP=null;RAZ=false;dessiner();try{toast('Jeu remis à zéro : Daily repart du profil de base.')}catch(e){}}
function contenu(){if(!PR()||!PR().croyance||!PM()||!PM().jeu)return '<p class="muted">Le jeu se charge…</p>';if(JP&&!J)return vuePlats();return !J?vueAccueil():J.tableau?vueTableau():vueQuestion()}
function dessiner(){const d=app.querySelector('[data-sec="jeu7"]');if(d){d.querySelector('.jeu7')&&(d.querySelector('.jeu7').innerHTML=contenu())}const x=app.querySelector('.jeu7demo');if(x)x.innerHTML=contenu()}
function inserer(){if(S.view!=='profile'||app.querySelector('[data-sec="jeu7"]'))return;
 const grp=[...app.querySelectorAll('.prof7 .grp7')][2];const lst=grp&&grp.querySelector('.lst7');if(!lst)return;
 const d=doc.createElement('details');d.className='sec6 sec7';d.dataset.sec='jeu7';if(S.secOpen==='jeu7')d.open=true;
 d.innerHTML=`<summary>🎯 Entraîne Daily (jeu)</summary><div class="jeu7">${contenu()}</div>`;d.addEventListener('toggle',()=>{if(d.open)S.secOpen='jeu7'});
 const avant=lst.querySelector('[data-sec="predit"]');if(avant&&avant.nextSibling)lst.insertBefore(d,avant.nextSibling);else lst.insertBefore(d,lst.firstChild)}
doc.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-jeu7],[data-jeu7fix],[data-jeu7p],[data-jeu7tr]');if(!t)return;e.stopPropagation();e.preventDefault();
 const a=t.dataset.jeu7;if(t.dataset.jeu7fix!==undefined)return corriger(t.dataset.jeu7fix);
 if(t.dataset.jeu7p!==undefined)return swipePlat(t.dataset.jeu7p==='1');
 if(t.dataset.jeu7tr!==undefined){const[i,rep]=t.dataset.jeu7tr.split('|');PR().reponseJeu(i,rep,nomI(i));JP.trouves=(JP.trouves||[]).filter(x=>x!==i);return dessiner()}
 if(a==='raz'){if(RAZ)return reinitialiser();RAZ=true;dessiner();setTimeout(()=>{if(RAZ){RAZ=false;dessiner()}},5000);return}
 if(a==='plats')return demarrerPlats();if(a==='go'||a==='tab'||a==='stop')JP=null;
 if(a==='go')return demarrer();if(a==='tab'||a==='stop'){J={tableau:true};return dessiner()}if(['aime','naime','neutre'].includes(a))return repondre(a)},true);
/* 6.15.1 : le jeu se joue au vrai geste de swipe (demande de Jérémy : apprendre le geste à ceux qui le connaissent moins) */
if(doc.head&&doc.createElement&&!doc.getElementById('jp-style')){const st=doc.createElement('style');st.id='jp-style';st.textContent=`.jp-zone{overflow:hidden;padding:.2rem 0;margin:.4rem 0}.jp-carte{position:relative;border:1px solid #E9DCC3;border-radius:16px;overflow:hidden;background:#fff;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;will-change:transform}.jp-carte.jp-montre{animation:jpMontre 2.4s ease-in-out .6s 2}.jp-carte.jp-tire{animation:none;cursor:grabbing}@keyframes jpMontre{0%,100%{transform:none}20%{transform:translateX(46px) rotate(4deg)}40%{transform:none}60%{transform:translateX(-46px) rotate(-4deg)}80%{transform:none}}.jp-tampon{position:absolute;top:12px;z-index:2;padding:.2rem .6rem;border:3px solid;border-radius:10px;font-weight:800;background:#fffd;opacity:0;transition:opacity .1s}.jp-oui{left:12px;color:#2E7D32;transform:rotate(-10deg)}.jp-non{right:12px;color:#B3261E;transform:rotate(10deg)}.jp-carte.jp-d .jp-oui,.jp-carte.jp-g .jp-non{opacity:1}.jp-aide{background:#FFF4DF;border-radius:12px;padding:.45rem .6rem;margin:.3rem 0;font-size:.9rem}`;doc.head.appendChild(st)}
let JG=null;
doc.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('[data-jpcarte]');if(!c||!JP||!JP.carte)return;JG={c,x:e.clientX,y:e.clientY,dx:0,on:false};try{c.setPointerCapture(e.pointerId)}catch(er){}},true);
doc.addEventListener('pointermove',e=>{if(!JG)return;const dx=e.clientX-JG.x,dy=e.clientY-JG.y;if(!JG.on){if(Math.abs(dx)<8)return;if(Math.abs(dy)>Math.abs(dx)*1.25){JG=null;return}JG.on=true;JG.c.classList.remove('jp-montre');JG.c.classList.add('jp-tire')}JG.dx=dx;JG.c.style.transform=`translateX(${dx}px) rotate(${Math.max(-10,Math.min(10,dx/16))}deg)`;JG.c.classList.toggle('jp-d',dx>30);JG.c.classList.toggle('jp-g',dx<-30)},true);
function jgFin(){if(!JG)return;const g=JG;JG=null;const c=g.c;c.classList.remove('jp-tire');if(g.on&&Math.abs(g.dx)>=60){const oui=g.dx>0;c.style.transition='transform .18s ease,opacity .18s ease';c.style.transform=`translateX(${oui?600:-600}px) rotate(${oui?14:-14}deg)`;c.style.opacity='0';setTimeout(()=>swipePlat(oui),170);return}c.style.transition='transform .15s ease';c.style.transform='';c.classList.remove('jp-d','jp-g');setTimeout(()=>{c.style.transition=''},160)}
doc.addEventListener('pointerup',jgFin,true);doc.addEventListener('pointercancel',jgFin,true);
new MutationObserver(inserer).observe(app,{childList:true});setInterval(inserer,1000);
root.SRJeuDaily={demarrer,demarrerPlats,demarrerDemo:()=>demarrerPlats(true),contenu,_swipe:swipePlat,pret:()=>!!(PR()&&PR().croyance&&PM()&&PM().jeu),liste,_etat:()=>J,_plats:()=>JP};
})(typeof window!=='undefined'?window:globalThis);
