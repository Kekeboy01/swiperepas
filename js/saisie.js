/* SwipeRepas — SAISIE RAPIDE « Je cuisine maintenant » 0.1 (6.4.0-beta.24).
   Sous les légumes (et les féculents), une case pour écrire ce qu'on a quand ce n'est pas dans les propositions.
   Le moteur reconnaît le mot dès les premières lettres, même sans accent, au singulier ou avec une petite faute
   (« aubergin », « celeri », « chicon », « patate »…) et le relie à l'ingrédient qu'il connaît dans le catalogue. */
(function(root){
if(typeof state==='undefined'||typeof root.now!=='function')return;
const N=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
const sing=s=>s.split(' ').map(w=>w.length>3?w.replace(/(s|x)$/,''):w).join(' ');
const PAS_LEGUME=/lait|creme|fromage|yaourt|beurre|huile|sucre|farine|levure|chocolat|miel|confiture|vinaigre|sauce|bouillon|moutarde|ketchup|mayonnaise|sel|poivre|epice|curry|cumin|paprika|cannelle|vanille|cacao|pate|pain|riz|semoule|quinoa|nouille|chapelure|biscuit|cafe|the |jus|vin |biere|eau|oeuf|amande|noix|noisette|pignon|raisin sec|compote|olive/;
const SYN={chicon:'endives',chicons:'endives',endive:'endives',patate:'pommes de terre',patates:'pommes de terre',pdt:'pommes de terre',champi:'champignons de Paris',champignon:'champignons de Paris',salade:'salade',laitue:'laitue',roquette:'roquette','tomate cerise':'tomates cerises',poivron:'poivrons','poivron rouge':'poivrons','poivron vert':'poivrons',courgette:'courgettes',carotte:'carottes',oignons:'oignon',echalotes:'échalote',haricot:'haricots verts','haricots':'haricots verts',petit:'petits pois',pois:'petits pois',chou:'chou vert',choux:'chou vert','chou de bruxelles':'choux de Bruxelles',celeri:'céleri',courge:'butternut',potimarron:'potiron',citrouille:'potiron',mais:'maïs doux',brocolis:'brocoli',epinard:'épinards',poireau:'poireaux',aubergines:'aubergine',avocats:'avocat'};
let LEX=null;
function lexique(){if(LEX)return LEX;const vus=new Map();const add=(n,src)=>{const k=N(n);if(!k||vus.has(k))return;vus.set(k,{nom:n,k,s:sing(k),src})};
 try{for(const [n,e] of Object.entries(typeof ING!=='undefined'?ING:{})){if(e&&(e.c==='p'||e.c==='f'||e.c==='e'))continue;if(PAS_LEGUME.test(N(n)))continue;add(n,'catalogue')}}catch(e){}
 /* légumes cités dans les recettes mais absents du catalogue nutrition */
 try{const R=/aubergine|courgette|carotte|poivron|tomate|brocoli|chou|epinard|poireau|champignon|haricots verts|petits pois|celeri|navet|fenouil|radis|betterave|concombre|potiron|butternut|endive|asperge|artichaut|panais|patate douce|salade|laitue|roquette|mache|cresson|oignon|echalote|ail|mais doux|avocat|blette|pomme de terre/;
  for(const r of state.recipes){for(const x of String(r[4]||'').split('|')){const n=x.split(';')[0].trim();if(n&&R.test(N(n))&&!PAS_LEGUME.test(N(n)))add(n,'recettes')}}}catch(e){}
 for(const n of ['fenouil','panais','navet','céleri-rave','betterave','radis','artichaut','asperges','blettes','mâche','cresson','patate douce','butternut','chou rouge','concombre','chou de Bruxelles','topinambour','courge spaghetti','pak choï','haricots plats','fèves','salsifis','cornichons','germes de soja','maïs doux'])add(n,'base');
 LEX=[...vus.values()];return LEX}
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function chercher(q){q=N(q);if(q.length<2)return[];const qs=sing(q),L=lexique(),out=[];const syn=SYN[q]||SYN[qs];
 for(const x of L){let sc=0;if(x.k===q||x.s===qs)sc=100;else if(x.k.startsWith(q)||x.s.startsWith(qs))sc=85-Math.min(20,x.k.length-q.length);else if(x.k.split(' ').some(w=>w.startsWith(qs)))sc=70;else if(q.length>=4&&x.k.split(' ').some(w=>lev(sing(w),qs)<=(qs.length>6?2:1)))sc=55;
  if(syn&&N(syn)===x.k)sc=Math.max(sc,95);if(sc)out.push({...x,sc:sc+(x.src==='catalogue'?2:0)})}
 if(syn&&!out.some(x=>x.k===N(syn)))out.push({nom:syn,k:N(syn),s:sing(N(syn)),sc:95});
 return out.sort((a,b)=>b.sc-a.sc||a.k.length-b.k.length).slice(0,6)}
const BASE={vegetables:()=>(typeof N_LEGUMES!=='undefined'?N_LEGUMES:[]).map(x=>x[0]),starches:()=>(typeof N_FECULENTS!=='undefined'?N_FECULENTS:[]).map(x=>x[0])};
function bloc(k){const perso=(state.now[k]||[]).filter(v=>!BASE[k]().includes(v));
 return `<div class="sr-saisie">${perso.length?`<div class="chips n-big">${perso.map(v=>`<button class="chip on" data-ntoggle="${k}|${v}">✓ ${v}</button>`).join('')}</div>`:''}
 <label class="sr-l">${k==='vegetables'?'Un autre légume ? Écris-le :':'Autre chose ? Écris-le :'}</label><input class="sr-in" data-srq="${k}" placeholder="${k==='vegetables'?'ex. céleri, navet, chicon…':'ex. boulgour, gnocchis…'}" autocomplete="off" enterkeyhint="done"><div class="chips sr-sug" data-srsug="${k}"></div></div>`}
const now0=root.now;root.now=function(){const out=now0.apply(this,arguments),st=state.now&&state.now.step;if(st!=='vegetables'&&st!=='starches')return out;const k=st;const i=out.indexOf('<div class="slide-nav">');return i>0?out.slice(0,i)+bloc(k)+out.slice(i):out+bloc(k)};
function ajouter(k,nom){const base=BASE[k](),b=base.find(v=>sing(N(v))===sing(N(nom)));if(b)nom=b;const a=state.now[k];if(!a.includes(nom))a.push(nom);render();setTimeout(()=>{const el=document.querySelector(`[data-srq="${k}"]`);if(el)el.focus()},30)}
const zone=(typeof app!=='undefined'?app:document.body);
zone.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.srq)return;const k=t.dataset.srq,box=zone.querySelector(`[data-srsug="${k}"]`);if(!box)return;const L=chercher(t.value);
 box.innerHTML=L.length?L.map(x=>`<button class="chip" data-sradd="${k}|${x.nom}">＋ ${x.nom}</button>`).join(''):(N(t.value).length>=3?`<button class="chip" data-sradd="${k}|${t.value.trim()}">＋ « ${t.value.trim()} » (je ne le connais pas encore)</button>`:'')},true);
zone.addEventListener('keydown',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.srq||e.key!=='Enter')return;e.preventDefault();const L=chercher(t.value);if(L.length)ajouter(t.dataset.srq,L[0].nom);else if(N(t.value).length>=3)ajouter(t.dataset.srq,t.value.trim())},true);
zone.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.sradd)return;e.stopPropagation();e.preventDefault();const [k,...r]=b.dataset.sradd.split('|');ajouter(k,r.join('|'))},true);
const st=document.createElement('style');st.textContent='.sr-saisie{margin-top:.7rem}.sr-l{display:block;font-size:.9rem;margin:.3rem 0}.sr-in{width:100%;padding:.65rem .8rem;border:1.5px solid #e3d7cc;border-radius:12px;font:inherit;font-size:1rem}.sr-sug{margin-top:.4rem}';document.head.appendChild(st);

/* Le moteur échange un légume de la même famille quand peu de recettes utilisent celui qu'on a (ex. fenouil à la place du céleri). */
const FAM=[['salade','laitue','roquette','mache','cresson','endive','chicon','epinard','blette'],['carotte','panais','navet','celeri rave','celeri-rave','betterave','topinambour','patate douce','salsifi'],['courgette','aubergine','potiron','butternut','courge','potimarron'],['brocoli','chou fleur','chou-fleur','chou','pak choi'],['fenouil','celeri branche','poireau','asperge'],['poivron','tomate','concombre'],['petits pois','haricots verts','feve','haricots plats','mais doux']];
const famDe=t=>{t=N(t).replace(/-/g,' ');return FAM.findIndex(f=>f.some(w=>t.includes(N(w).replace(/-/g,' '))))};
if(typeof root.nEvaluate==='function'){const ev0=root.nEvaluate;root.nEvaluate=function(r){const e=ev0.apply(this,arguments);try{const V=state.now.vegetables||[];if(e.score<=-999||!V.length||(e.side||0)>0)return e;
 const all=ings(r,state.now.people);for(const v of V){const fv=famDe(v);if(fv<0)continue;const x=all.find(i=>famDe(i.name)===fv&&!V.some(w=>N(i.name).includes(sing(N(w)))));if(!x)continue;
  e.missing=e.missing.filter(m=>m.name!==x.name);if(!e.substitutable.some(z=>z.ingredient.name===x.name))e.substitutable.unshift({ingredient:x,options:[{name:v,reliability:'bonne',note:'Même famille de légumes',available:true}]});e.side=.5;e.score+=12;e.note='Légume échangé';break}}catch(err){}return e}}
root.SRSaisie={chercher};
})(window);
