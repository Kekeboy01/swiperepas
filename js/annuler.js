/* DeliSwipe — « ← RETOUR » ANNULE VRAIMENT LE SWIPE (6.8.1).
   Avant : le bouton reculait d'une carte, mais le plat gardé restait dans la semaine et Daily gardait ce qu'il avait appris
   (et un nouveau « je garde » ajoutait le plat une 2e fois).
   Maintenant, avant chaque swipe on prend une photo de l'état (cartes, plats gardés, phase, goûts appris, envies, file anonyme) ;
   « ← Retour » remet exactement cette photo, puis on peut re-décider. */
(function(root){
if(typeof state==='undefined')return;
const S=state,app=root.document.getElementById('app');if(!app)return;
const KQ='deliswipe_gout_file',KE='swiperepas_envies_appris';
const PILE=[];
const lsGet=k=>{try{return root.localStorage.getItem(k)}catch(e){return null}};
function photo(){let file=[];try{file=JSON.parse(lsGet(KQ)||'[]')}catch(e){}
 /* le module anonyme a déjà noté ce swipe (il écoute avant nous) : la photo se prend juste avant cette note */
 const c=S.deck&&S.deck[S.deckIndex],der=file[file.length-1];let n=file.length;if(c&&der&&der.r===String(c[1]).slice(0,140)&&(der.e==='oui'||der.e==='non'))n--;
 return {phase:S.phaseIndex,deck:Array.isArray(S.deck)?S.deck.slice():S.deck,deckIndex:S.deckIndex,saved:(S.saved||[]).length,picked:S.phasePicked,rep:S.rep,view:S.view,
  gout:root.SRGout&&root.SRGout._instantane?root.SRGout._instantane():null,
  envies:root.SREnvies&&root.SREnvies.appris?JSON.stringify(root.SREnvies.appris()):null,
  envPhase:S._envPhase?JSON.stringify(S._envPhase):null,file:n}}
function remettre(p){const carte=S.deck&&S.deck[p.deckIndex];
 S.phaseIndex=p.phase;S.deck=p.deck;S.deckIndex=p.deckIndex;if(S.saved)S.saved.length=Math.min(S.saved.length,p.saved);S.phasePicked=p.picked;S.rep=p.rep;S.view=p.view;
 if(p.gout&&root.SRGout&&root.SRGout._restaurer)root.SRGout._restaurer(p.gout);
 if(p.envies&&root.SREnvies&&root.SREnvies.appris){const A=root.SREnvies.appris(),o=JSON.parse(p.envies);for(const k of Object.keys(A))delete A[k];Object.assign(A,o);try{root.localStorage.setItem(KE,JSON.stringify(A))}catch(e){}}
 S._envPhase=p.envPhase?JSON.parse(p.envPhase):S._envPhase;
 /* la file anonyme : on retire le oui / non pas encore envoyé, et on garde juste « retour » (hésitation) */
 try{const f=JSON.parse(lsGet(KQ)||'[]');if(f.length>p.file){root.localStorage.setItem(KQ,JSON.stringify(f.slice(0,p.file)))}
  const r=p.deck&&p.deck[p.deckIndex];if(r&&root.SRCollectif)root.SRCollectif.noter(r,'retour')}catch(e){}
 if(typeof save==='function')try{save()}catch(e){}}
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.dataset)return;
 if(b.dataset.swipe!==undefined&&S.view==='swipe'&&S.deck&&S.deck[S.deckIndex]){PILE.push(photo());if(PILE.length>15)PILE.shift();return}
 if(b.dataset.swipeback!==undefined&&S.view==='swipe'&&PILE.length){const p=PILE.pop();e.stopImmediatePropagation();e.preventDefault();remettre(p);
  if(typeof root.render==='function')root.render();if(typeof root.toast==='function')root.toast('↩️ Swipe annulé : tu peux re-décider');}},true);
/* une nouvelle semaine ou un autre écran de préparation : les anciennes photos ne valent plus */
const sw=root.startWeek;if(typeof sw==='function')root.startWeek=function(){PILE.length=0;return sw.apply(this,arguments)};
root.SRAnnuler={taille:()=>PILE.length};
})(typeof window!=='undefined'?window:globalThis);
