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
   - Les réponses servent seulement au moteur : Daily Prédit les utilise (un « Je n'aime pas » fait reconstruire les plats sans cet
     aliment), et seul le résultat du pari part dans le journal anonyme (si les statistiques sont acceptées). Rien n'est affiché ailleurs. */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const KS='deliswipe_jeu';let STAT={record:0,parties:0};try{STAT=Object.assign(STAT,JSON.parse(root.localStorage.getItem(KS)||'{}'))}catch(e){}
const sauver=()=>{try{root.localStorage.setItem(KS,JSON.stringify(STAT))}catch(e){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const PR=()=>root.SRPredit,PM=()=>root.SRProfilMoyen;
let J=null;   /* partie en cours : {liste:[noms], k, score, serie, dernier:{nom,rep,c}} | {tableau:true} */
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
 <p style="margin:.7rem 0 0"><button class="chip" data-jeu7="go">🎯 ${STAT.parties?'Rejouer':'Jouer'} (10 aliments)</button></p>`}
function vueAccueil(){return `<p style="margin:.2rem 0 .5rem">Daily devine si tu aimes un aliment, tu lui dis s’il a raison. 10 aliments par partie. Tes réponses l’aident à te proposer des plats qui te plaisent (anonyme, rien n’est affiché ailleurs).${STAT.parties?` <small class="muted">Record de Daily : ${STAT.record}/10.</small>`:''}</p>
 <div style="display:flex;gap:.4rem;flex-wrap:wrap"><button class="chip" data-jeu7="go">🎯 Jouer</button><button class="chip" data-jeu7="tab">📋 Mon tableau</button></div>`}
function contenu(){if(!PR()||!PR().croyance||!PM()||!PM().jeu)return '<p class="muted">Le jeu se charge…</p>';return !J?vueAccueil():J.tableau?vueTableau():vueQuestion()}
function dessiner(){const d=app.querySelector('[data-sec="jeu7"]');if(d){d.querySelector('.jeu7')&&(d.querySelector('.jeu7').innerHTML=contenu())}}
function inserer(){if(S.view!=='profile'||app.querySelector('[data-sec="jeu7"]'))return;
 const grp=[...app.querySelectorAll('.prof7 .grp7')][2];const lst=grp&&grp.querySelector('.lst7');if(!lst)return;
 const d=doc.createElement('details');d.className='sec6 sec7';d.dataset.sec='jeu7';if(S.secOpen==='jeu7')d.open=true;
 d.innerHTML=`<summary>🎯 Entraîne Daily (jeu)</summary><div class="jeu7">${contenu()}</div>`;d.addEventListener('toggle',()=>{if(d.open)S.secOpen='jeu7'});
 const avant=lst.querySelector('[data-sec="predit"]');if(avant&&avant.nextSibling)lst.insertBefore(d,avant.nextSibling);else lst.insertBefore(d,lst.firstChild)}
doc.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-jeu7],[data-jeu7fix]');if(!t)return;e.stopPropagation();e.preventDefault();
 const a=t.dataset.jeu7;if(t.dataset.jeu7fix!==undefined)return corriger(t.dataset.jeu7fix);
 if(a==='go')return demarrer();if(a==='tab'||a==='stop'){J={tableau:true};return dessiner()}if(['aime','naime','neutre'].includes(a))return repondre(a)},true);
new MutationObserver(inserer).observe(app,{childList:true});setInterval(inserer,1000);
root.SRJeuDaily={demarrer,liste,_etat:()=>J};
})(typeof window!=='undefined'?window:globalThis);
