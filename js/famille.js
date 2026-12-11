/* DeliSwipe — MA FAMILLE 0.1 (6.4.0-beta.19).
   Chaque membre a ses goûts : « aime », « n'aime pas », allergies, et « mange avec nous cette semaine ».
   Règles pour le groupe (membres présents + toi) :
   - une allergie d'un seul membre compte pour tout le monde (le moteur remplace si possible, avec avertissement) ;
   - un plat que quelqu'un n'aime pas est évité (ou l'ingrédient est remplacé par le moteur) ;
   - ce que chacun aime est mis en avant dans le swipe (ex. le poisson de la belle-mère) et le moteur peut le choisir comme protéine.
   Rien n'est mélangé dans tes propres listes : on les combine seulement au moment de choisir. Tout reste sur le téléphone. */
(function(root){
if(typeof state==='undefined')return;
const S=state,P=()=>S.profile;
const membres=()=>Array.isArray(P().membres)?P().membres:(P().membres=[]);
/* 7.1 : « qui mange à ce repas » — pendant le swipe du midi, seuls ceux qui mangent le midi comptent (et pareil le soir, ou ce soir).
   Hors d'un repas précis (planning, courses…), tout le monde compte : c'est le plus prudent. */
function mangeIci(m,i){const s=typeof root.slot7==='function'?root.slot7():null;if(!s)return true;if(s==='ce'){const q=S.now&&S.now.qui7;return !Array.isArray(q)||q.includes(i+1)}const q=m.qui7;return !q||q[s]!==false}
const presents=()=>membres().filter((m,i)=>m&&m.present!==false&&m.nom&&mangeIci(m,i));
root.presentsFamille=presents;
const liste=v=>Array.isArray(v)?v:String(v||'').split(',').map(x=>x.trim()).filter(Boolean);
const CLE={loved:'aime',disliked:'aimePas',allergies:'allergies'};
function eff(k){const own=liste(P()[k]),f=CLE[k];if(!f)return own;const out=own.slice();for(const m of presents())for(const x of liste(m[f]))if(!out.some(y=>norm(y)===norm(x)))out.push(x);return out}
/* les vrais filtres de l'app, appelés avec les listes du groupe */
function avec(k,fn){return function(){const p=P(),own=p[k];p[k]=eff(k);try{return fn.apply(this,arguments)}finally{p[k]=own}}}
if(typeof root.allergyHit==='function')root.allergyHit=avec('allergies',root.allergyHit);
if(typeof root.dislikeHit==='function')root.dislikeHit=avec('disliked',root.dislikeHit);
if(typeof root.aimeDans==='function')root.aimeDans=avec('loved',root.aimeDans);
/* le swipe : ce que les membres présents aiment revient environ 1 carte sur 3 (sans écraser tes propres goûts ni la variété) */
function aimeMembres(){const out=[];for(const m of presents())for(const x of liste(m.aime))if(!out.some(y=>norm(y)===norm(x)))out.push(x);return out}
const touche=(r,L)=>{const t=String(r[4]||'').split('|').map(x=>x.split(';')[0]).concat([r[1]]);return L.some(d=>t.some(n=>degoutTouche(n,d)))};
if(typeof root.phasePool==='function'){const pp=avec('disliked',avec('allergies',root.phasePool));root.phasePool=function(p){const a=pp.apply(this,arguments);try{const L=aimeMembres();if(!L.length||!Array.isArray(a)||a.length<6||!p||p.type!=='meal')return a;
 const A=[],B=[];for(const r of a)(touche(r,L)?A:B).push(r);const out=[];while(A.length||B.length){for(let i=0;i<2&&B.length;i++)out.push(B.shift());if(A.length)out.push(A.shift());if(!B.length)while(A.length)out.push(A.shift())}S.familleDeck={aime:L,n:out.filter(r=>touche(r,L)).length};return out}catch(e){return a}}}
/* ---------- écran « Ma famille » dans le profil ---------- */
const ALL=(typeof ALLERG!=='undefined'?ALLERG:['gluten','lait','œufs','arachides','fruits à coque','poisson','crustacés','mollusques','soja','sésame','céleri','moutarde','lupin','sulfites']);
let ouvert=-1;
function carte(m,i){const al=liste(m.allergies);
 return `<div class="fam-m"><div class="fam-h"><b>${m.nom}</b><label class="fam-p"><input type="checkbox" data-fampresent="${i}" ${m.present!==false?'checked':''}> mange avec nous</label></div>
 <p class="muted fam-r">${[liste(m.aime).length?'❤️ '+liste(m.aime).join(', '):'',liste(m.aimePas).length?'👎 '+liste(m.aimePas).join(', '):'',al.length?'⚠️ '+al.join(', '):''].filter(Boolean).join(' · ')||'Pas encore de goûts notés.'}</p>
 ${ouvert===i?`<label class="fam-l">❤️ Aime<input data-famfield="${i}|aime" value="${liste(m.aime).join(', ')}" placeholder="ex. poisson, pâtes, courgettes"></label>
 <label class="fam-l">👎 N’aime pas<input data-famfield="${i}|aimePas" value="${liste(m.aimePas).join(', ')}" placeholder="ex. champignons"></label>
 <p class="fam-l">⚠️ Allergies</p><div class="chips">${ALL.map(a=>`<button class="chip ${al.includes(a)?'on':''}" data-famal="${i}|${a}">${a}</button>`).join('')}</div>
 <div class="fam-a"><button class="btn secondary" data-famclose>✓ Fini</button><button class="chip" data-famdel="${i}">🗑️ Retirer</button></div>`:`<button class="chip" data-famopen="${i}">✏️ Ses goûts</button>`}</div>`}
/* 6.18.2 : « aime » de quelqu'un ↔ allergie d'un invité coché : on le dit clairement (l'allergie l'emporte toujours) */
function conflits(){try{const out=[];const gens=[{nom:'Toi',aime:liste(P().loved)}].concat(presents().map(m=>({nom:m.nom,aime:liste(m.aime)})));
 const EX={'fruits de mer':'crevettes|moules','poisson':'cabillaud','poissons':'cabillaud','fromage':'emmental râpé','fromages':'emmental râpé','oeufs':'œufs','œufs':'œufs','oeuf':'œufs','cacahuète':'beurre de cacahuète','cacahuètes':'beurre de cacahuète','crème':'crème fraîche','sauces crème':'crème fraîche','saumon':'saumon','crevettes':'crevettes'};
 for(const g of gens)for(const a of g.aime){const ex=EX[norm(a)]||EX[a.toLowerCase()]||a;const r=['','',0,'',ex.split('|').map(n=>n+';100;g;E').join('|'),''];if(root.allergyHit(r)){const qui=presents().filter(m=>liste(m.allergies).length).map(m=>m.nom).join(', ');out.push(`<b>${g.nom==='Toi'?'Tu aimes':g.nom+' aime'} « ${a} »</b> mais c’est exclu à cause d’une allergie${qui?' ('+qui+')':''} : ces plats ne seront pas proposés tant que la personne mange avec vous.`)}}
 return out.length?`<div class="bwarn" role="note">⚠️ ${out.join('<br>⚠️ ')}</div>`:''}catch(e){return ''}}
function bloc(){const L=membres();
 return `<section class="panel fam"><h3>👨‍👩‍👧 Ma famille</h3><p class="muted">Ajoute les personnes qui mangent avec toi et leurs goûts. Je tiens compte de tout le monde : les allergies de chacun sont exclues, un plat que l’un de vous n’aime pas est évité, et ce que chacun aime revient plus souvent.</p>${conflits()}
 ${L.map(carte).join('')}<div class="fam-add"><input data-famnew placeholder="Prénom (ex. Belle-maman)"><button class="btn" data-famadd>＋ Ajouter</button></div></section>`}
const profile0=root.profile;
root.profile=function(){const out=profile0.apply(this,arguments);const k='<div class="actions"><button class="btn secondary" data-dailyagain>';return out.includes(k)?out.replace(k,bloc()+k):out+bloc()};
/* la dernière question de la semaine : qui mange avec nous ? */
if(root.SREnvies&&root.SREnvies.ecran){const e0=root.SREnvies.ecran;root.SREnvies.ecran=function(){const L=membres();const qui=L.length?`<p class="muted" style="margin:.2rem 0"><b>Qui mange avec toi cette semaine ?</b></p><div class="chips" style="margin-bottom:.6rem">${L.map((m,i)=>`<button class="chip ${m.present!==false?'on':''}" data-fampresentchip="${i}">${m.present!==false?'✓ ':''}${m.nom}</button>`).join('')}</div>`:'';return qui+e0.apply(this,arguments)}}
const sauver=()=>{try{save()}catch(e){}};
const zone=(typeof app!=='undefined'?app:document.body);
zone.addEventListener('click',e=>{const b=e.target.closest('button,input[type=checkbox]');if(!b)return;const D=b.dataset,L=membres();
 const stop=()=>{e.stopPropagation();if(b.tagName==='BUTTON')e.preventDefault()};
 if(D.famadd!==undefined){stop();const inp=zone.querySelector('[data-famnew]'),nom=(inp&&inp.value||'').trim();if(!nom){toast('Écris un prénom');return}L.push({nom,aime:[],aimePas:[],allergies:[],present:true});ouvert=L.length-1;sauver();render();return}
 if(D.famopen!==undefined){stop();ouvert=Number(D.famopen);render();return}
 if(D.famclose!==undefined){stop();ouvert=-1;render();return}
 if(D.famdel!==undefined){stop();L.splice(Number(D.famdel),1);ouvert=-1;sauver();render();return}
 if(D.famal){stop();const [i,a]=D.famal.split('|'),m=L[Number(i)];if(!m)return;const al=liste(m.allergies);m.allergies=al.includes(a)?al.filter(x=>x!==a):al.concat([a]);sauver();render();return}
 if(D.fampresent!==undefined){e.stopPropagation();const m=L[Number(D.fampresent)];if(m){m.present=b.checked;sauver();render()}return}
 if(D.fampresentchip!==undefined){stop();const m=L[Number(D.fampresentchip)];if(m){m.present=m.present===false;sauver();render()}return}},true);
zone.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.famfield)return;const [i,f]=t.dataset.famfield.split('|'),m=membres()[Number(i)];if(!m)return;m[f]=liste(t.value);sauver();render()},true);
const st=document.createElement('style');st.textContent='.fam-m{border:1px solid #E9DCC3;border-radius:14px;padding:.6rem .7rem;margin:.5rem 0;background:#fff}.fam-h{display:flex;justify-content:space-between;align-items:center;gap:.5rem}.fam-p{font-size:.85rem;display:flex;gap:.3rem;align-items:center}.fam-r{margin:.3rem 0}.fam-l{display:block;font-size:.88rem;margin:.4rem 0 .2rem}.fam-l input{display:block;width:100%;margin-top:.2rem;padding:.5rem;border:1px solid #E9DCC3;border-radius:10px;font:inherit}.fam-a{display:flex;gap:.5rem;margin-top:.5rem}.fam-add{display:flex;gap:.5rem;margin-top:.5rem}.fam-add input{flex:1;padding:.55rem;border:1px solid #E9DCC3;border-radius:10px;font:inherit}';document.head.appendChild(st);
root.SRFamille={eff,membres,presents};
})(window);
