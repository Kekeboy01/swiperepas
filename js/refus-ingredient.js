/* DeliSwipe — « C'EST À CAUSE DE X ? » APRÈS UN REFUS (6.12.4, revu en 6.12.5).
   Demande de Jérémy : pas à chaque swipe, seulement quand Daily Prédit pense avoir trouvé l'ingrédient qui gêne.
   - Refus d'un plat qui contient un ingrédient soupçonné par Daily Prédit (js/predit.js, état « eviter » ou « demander ») :
     une bande en haut demande « C'est à cause de X ? ». La réponse vérifie la prédiction (SRPredit.verifier).
   - Oui : X est noté « je n'aime pas » pour Daily, le refus est annulé, X est remplacé (même table que « Changer »)
     et le plat revient juste après la carte en cours. Puis « Jamais de X, nulle part » l'ajoute au profil.
     Sans remplaçant sûr, on le dit et le refus reste.
   - Non : la prédiction est comptée fausse pour ce plat.
   - La réponse « Un ingrédient » de la bande « Pas pour toi parce que… » (js/raisons.js) ouvre la liste des ingrédients.
   La bande part seule après 8 s. */
(function(root){
if(typeof state==='undefined'||typeof swapCands!=='function')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const FOND=/^(sel|poivre|eau|huile|sucre|farine|levure|bicarbonate|vinaigre|bouillon|herbes|épices|epices|thym|laurier|persil|ciboulette)\b/i;
let minuteur=null;const NON=new Set();   /* « Non » une fois : on ne redemande pas pour cet ingrédient pendant la session */
function fermer(){const b=doc.querySelector('.ingr7');if(b)b.remove();clearTimeout(minuteur)}
function poids(name,q,u){const n=Number(String(q).replace(',','.'))||0;if(u==='g'||u==='ml')return n;const e=ING[name];return n*((e&&e.u&&e.u[u])||(u==='kg'||u==='l'?1000:60))}
function principaux(r){const L=String(r&&r[4]||'').split('|').map(x=>x.split(';')).filter(a=>a[0]&&a[3]!=='F'&&!FOND.test(a[0]));
 const vus=new Set();return L.map(a=>({n:a[0],w:poids(a[0],a[1],a[2])})).filter(x=>!vus.has(x.n)&&vus.add(x.n)).sort((a,b)=>b.w-a.w).slice(0,6).map(x=>x.n).map(n=>{let c=0;try{c=swapCands(n,r).length}catch(e){}return[n,c>0]}).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0])}
const de=t=>(/^[aeiouyhéèêœ]/i.test(String(t))?'d’':'de ')+t;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function bande(html,ms){fermer();const b=doc.createElement('div');b.className='ingr7';
 b.style.cssText='position:fixed;left:8px;right:8px;top:max(10px,env(safe-area-inset-top));z-index:71;background:var(--card,#fff);border:1px solid #E9DCC3;border-radius:16px;padding:.6rem .75rem;box-shadow:0 6px 24px rgba(0,0,0,.12)';
 b.innerHTML=html;doc.body.appendChild(b);minuteur=setTimeout(fermer,ms||8000);return b}
function demander(r){const id=S.recipes.indexOf(r),L=principaux(r);if(id<0||L.length<2)return;
 const b=bande(`<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem"><b style="font-size:.92rem">Juste un ingrédient qui te gêne ?</b><button data-ingr7non style="border:0;background:none;font:inherit;color:#777">Non</button></div><div style="display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.45rem">${L.map(n=>`<button class="chip" data-ingr7="${esc(n)}">${esc(n)}</button>`).join('')}</div>`);
 b.dataset.id=id;b._r=r}
function remplacer(b,nom){const r=b._r,id=Number(b.dataset.id);
 const base=(ORIG||S.recipes)[id];if(!base)return fermer();const key=base[1],sw=S.swaps[key]||{},src=(Object.entries(sw).find(([a,v])=>v===nom)||[nom])[0];
 try{adaptAll()}catch(e){}const cur=S.recipes[id],fait=cur&&((cur[11]&&cur[11].predit_auto)||[]).find(([a])=>a===nom);   /* 6.12.6 : déjà reconstruit par Daily Prédit */
 const to=fait?fait[1]:(swapCands(nom,r)||[])[0];
 if(root.SRJournal)root.SRJournal.noter('raison',r[1],{apres:'refus',r:'ingredient',ing:nom,par:to||null});
 if(!to){bande(`<div><b style="font-size:.92rem">Je n’ai pas de remplaçant sûr pour ${esc(nom)}.</b> Le plat reste de côté.</div><div style="display:flex;gap:.35rem;margin-top:.45rem"><button class="chip" data-ingr7jamais="${esc(nom)}">Jamais ${esc(de(nom))}</button><button class="chip" data-ingr7ok>OK</button></div>`,8000);return}
 refusAnnuler(r);if(!fait){S.swaps[key]={...sw,[src]:to};try{localStorage.setItem(K+'swaps',JSON.stringify(S.swaps))}catch(e){}adaptAll(true)}const neuf=S.recipes[id];
 if(neuf&&S.deck){const reste=S.deck.slice(S.deckIndex+1).filter(x=>x!==neuf);S.deck=S.deck.slice(0,S.deckIndex+1).concat([neuf],reste)}
 bande(`<div><b style="font-size:.92rem">C’est noté : ${esc(to)} à la place ${esc(de(nom))}.</b> Je te remets le plat juste après.</div><div style="display:flex;gap:.35rem;margin-top:.45rem"><button class="chip" data-ingr7jamais="${esc(nom)}">Jamais ${esc(de(nom))}, nulle part</button><button class="chip" data-ingr7ok>OK</button></div>`,8000);
 if(typeof render==='function')render()}
function jamais(nom){const p=S.profile;p.disliked=p.disliked||[];if(!p.disliked.some(d=>norm(d)===norm(nom)))p.disliked.push(nom);try{save()}catch(e){}
 if(root.SRJournal)root.SRJournal.noter('raison',null,{apres:'refus',r:'jamais',ing:nom});if(typeof toast==='function')toast(`Plus ${de(nom)} dans tes propositions`);fermer();if(typeof render==='function')render()}
doc.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.ingr7 button');if(!t)return;e.stopPropagation();const b=doc.querySelector('.ingr7'),D=t.dataset;
 if(D.ingr7oui!==undefined){try{root.SRPredit.verifier(b.dataset.cle,b._r,true)}catch(er){}return remplacer(b,D.ingr7oui)}
 if(D.ingr7pas!==undefined){NON.add(b.dataset.cle);try{root.SRPredit.verifier(b.dataset.cle,b._r,false)}catch(er){}if(typeof toast==='function')toast('Merci, Daily corrige sa prédiction');return fermer()}
 if(D.ingr7!==undefined)return remplacer(b,D.ingr7);
 if(D.ingr7jamais!==undefined)return jamais(D.ingr7jamais);
 fermer()},true);
function soupcon(r){const id=S.recipes.indexOf(r);if(id<0||!root.SRPredit||!root.SRPredit.soupcons)return;
 const L=root.SRPredit.soupcons(r).filter(i=>!NON.has(i));if(!L.length)return;const cle=L[0];
 const vrai=(String(r[4]||'').split('|').map(x=>x.split(';')[0]).find(n=>norm(n).replace(/[’']/g,"'")===cle||norm(n)===norm(cle)))||cle;
 const b=bande(`<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem"><span style="font-size:.92rem">Daily soupçonne <b>${esc(vrai)}</b>. C’est ça qui te gêne ?</span></div><div style="display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.45rem"><button class="chip" data-ingr7oui="${esc(vrai)}">Oui</button><button class="chip" data-ingr7pas>Non, autre chose</button></div>`,8000);
 b.dataset.id=id;b.dataset.cle=cle;b._r=r}
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.dataset||b.dataset.swipe===undefined)return;fermer();
 if(b.dataset.swipe!=='no')return;const p=S.phases&&S.phases[S.phaseIndex];if(p&&p.type!=='meal')return;
 const r=S.deck&&S.deck[S.deckIndex];if(!r)return;
 setTimeout(()=>{if(doc.querySelector('.raison7,.predit7'))return;soupcon(r)},420)},true);
root.SRRefusIngredient={demander,soupcon,principaux};
})(typeof window!=='undefined'?window:globalThis);
