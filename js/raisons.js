/* DeliSwipe — LE « POURQUOI », DEMANDÉ RAREMENT ET EN UN GESTE (6.8.3).
   On ne devine pas les motivations : on les demande, sans bloquer.
   - Après une note 😕 : « Qu'est-ce qui n'allait pas ? ».
   - Après un refus au swipe : au plus 1 refus sur 20, une seule fois par session, jamais dans les 5 premières cartes.
   Une petite bande en bas de l'écran, qu'on peut ignorer (elle part seule après 10 s). La réponse va dans le journal (« raison »). */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const APRES_REFUS=[['deja','Déjà mangé récemment'],['envie','Pas envie aujourd’hui'],['ingredient','Un ingrédient'],['long','Trop long'],['photo','La photo'],['cher','Trop cher']];
const APRES_NOTE=[['pas_bon','Pas bon'],['long','Trop long'],['complique','Trop compliqué'],['cher','Trop cher'],['portions','Portions'],['recette','Recette pas claire']];
let refus=0,swipes=0,demandeSession=false,minuteur=null;
function fermer(){const b=doc.querySelector('.raison7');if(b)b.remove();clearTimeout(minuteur)}
function demander(plat,apres,choix,question){if(root.SRJournal&&root.SRJournal.coupe())return;fermer();
 const b=doc.createElement('div');b.className='raison7';
 b.style.cssText='position:fixed;left:8px;right:8px;bottom:84px;z-index:70;background:var(--card,#fff);border:1px solid #E9DCC3;border-radius:16px;padding:.7rem .8rem;box-shadow:0 6px 24px rgba(0,0,0,.12)';
 b.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:.95rem">${question}</b><button data-rsnon style="border:0;background:none;font:inherit;color:#777">Passer</button></div><div style="display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.5rem">${choix.map(([k,l])=>`<button class="chip" data-rs="${k}">${l}</button>`).join('')}</div>`;
 b.dataset.plat=plat||'';b.dataset.apres=apres;doc.body.appendChild(b);minuteur=setTimeout(fermer,10000)}
doc.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.raison7 [data-rs],.raison7 [data-rsnon]');if(!t)return;e.stopPropagation();const b=doc.querySelector('.raison7');
 if(t.dataset.rs&&b&&root.SRJournal)root.SRJournal.noter('raison',b.dataset.plat||null,{apres:b.dataset.apres,r:t.dataset.rs});
 const plat=b&&b.dataset.plat;fermer();if(t.dataset.rs==='ingredient'&&b&&b.dataset.apres==='refus'&&root.SRRefusIngredient){const r=(S.recipes||[]).find(x=>x&&x[1]===plat);if(r){root.SRRefusIngredient.demander(r);return}}if(t.dataset.rs&&typeof root.toast==='function')root.toast('Merci, c’est noté 🙏')},true);
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.dataset)return;const D=b.dataset;
 if(D.swipe!==undefined){swipes++;if(D.swipe!=='no')return;refus++;const r=S.deck&&S.deck[S.deckIndex];
  if(r&&!demandeSession&&swipes>5&&refus%20===0){demandeSession=true;const plat=r[1];setTimeout(()=>demander(plat,'refus',APRES_REFUS,'Pas pour toi parce que…'),350)}return}
 if(D.hnote!==undefined){const[k,v]=D.hnote.split('|');if(v==='-1'){const h=(S.hist||[])[Number(k)];if(h)setTimeout(()=>demander(h.t,'note',APRES_NOTE,'Qu’est-ce qui n’allait pas ?'),300)}}},true);
root.SRRaisons={demander};
})(typeof window!=='undefined'?window:globalThis);
