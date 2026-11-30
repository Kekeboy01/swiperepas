/* SwipeRepas — ENVIES DE LA SEMAINE 0.1 (6.4.0-beta.13).
   Dernière question de « Préparer ma semaine » : « Aide-moi à savoir ce qui te ferait envie » (3 envies max, ou « Surprends-moi »).
   - Environ 3 cartes sur 4 du swipe vont dans le sens des envies (réparties entre elles), 1 sur 4 reste de la variété.
   - Le choix pousse, il ne filtre pas : rien n'est retiré du catalogue.
   - Apprentissage (sur le téléphone) : chaque envie choisie, chaque plat gardé (+) ou refusé (−) fait évoluer un petit score par famille de plats.
     Avec « Surprends-moi », les 2 familles préférées apprises sont un peu mises en avant (environ 2 cartes sur 5). */
(function(root){
if(typeof state==='undefined')return;
const S=state,LS='swiperepas_envies_appris';
const ENVIES=[
 ['pates','🍝','Pâtes',/\bp[aâ]tes\b|spaghetti|tagliatelle|penne|macaroni|fusilli|linguine|farfalle|coquillette|ravioli|tortellini|gnocchi|lasagne/],
 ['boulettes','🧆','Boulettes',/boulette|kefta|meatball|polpette/],
 ['burger','🍔','Burgers',/burger|hamburger/],
 ['nouilles','🍜','Nouilles',/nouille|ramen|udon|soba|pad tha|vermicelle|yakisoba|chow mein/],
 ['riz','🍚','Riz',/\briz\b|risotto|paella|biryani|jambalaya/],
 ['gratin','🧀','Gratins et parmentier',/gratin|parmentier|lasagne|tartiflette|moussaka|croziflette/],
 ['wok','🥢','Wok et sautés',/\bwok\b|saut[eé]|teriyaki|stir/],
 ['mijote','🍲','Mijotés',/mijot|bourguignon|blanquette|carbonnade|pot-au-feu|rago[uû]t|navarin|daube|tajine|chili|goulash|stoofvlees|cassoulet|chili con carne/],
 ['curry','🍛','Curry',/curry|tikka|masala|massala|korma|dahl|dal\b|colombo/],
 ['wrap','🌯','Wraps et tacos',/wrap|tacos|burrito|fajita|quesadilla|enchilada/],
 ['poisson','🐟','Poisson',/poisson|saumon|cabillaud|thon|sardine|maquereau|colin|lieu noir|merlu|eglefin|dorade|truite|crevette|moules|\bbar\b/],
 ['poulet','🍗','Poulet',/poulet|volaille|dinde/],
 ['tarte','🥧','Quiches, tartes, pizzas',/quiche|tarte sal|pizza|flammekueche|tourte/],
 ['salade','🥗','Salades et bowls',/salade|bowl|poke/],
 ['soupe','🥣','Soupes repas',/soupe|potage|velout/]
];
const ICI={};ENVIES.forEach(e=>ICI[e[0]]=e);
const txt=r=>norm(String(r[1]||'')+' '+String(r[3]||'')+' '+String((r[11]&&r[11].form)||''));
const familles=r=>ENVIES.filter(e=>e[3].test(txt(r))).map(e=>e[0]);
let A={};try{A=JSON.parse(root.localStorage.getItem(LS)||'{}')||{}}catch(e){}
const sauver=()=>{try{root.localStorage.setItem(LS,JSON.stringify(A))}catch(e){}};
const bouger=(k,d)=>{A[k]=Math.max(-5,Math.min(30,(A[k]||0)+d))};
const choisies=()=>(S.week.envies||[]).filter(k=>ICI[k]);
S.week.wish=''; /* l'ancienne question « envie » est remplacée */
/* combien de plats possibles par envie (on ne montre que les envies qui ont du choix) */
function dispo(){const n={};let base=[];try{base=S.recipes.filter(r=>allowed(r)&&!/dessert|boisson|accompagnement|sauce|entree/.test(norm(r[3])))}catch(e){}
 for(const r of base)for(const k of familles(r))n[k]=(n[k]||0)+1;return n}
function ecran(){const sel=choisies(),n=dispo();
 const L=ENVIES.filter(e=>(n[e[0]]||0)>=3);
 return `<div class="env-g">${L.map(([k,em,lab])=>`<button class="env-c ${sel.includes(k)?'on':''}" data-envie="${k}"><span>${em}</span><b>${lab}</b></button>`).join('')}</div>
 <p class="muted" style="text-align:center;margin:.5rem 0">${sel.length?`${sel.length}/3 choisie(s)`:'Aucune envie choisie'}</p>
 <div style="display:grid;gap:.5rem"><button class="btn wide" data-envok>${sel.length?'C’est bon ➜':'🎲 Surprends-moi'}</button>${sel.length?'<button class="btn secondary wide" data-envsurprise>🎲 Plutôt surprends-moi</button>':''}</div>`}
function recap(){const s=choisies();return s.length?`<p>😋 Envies : <b>${s.map(k=>ICI[k][2].toLowerCase()).join(', ')}</b> (environ 3 plats sur 4)</p>`:'<p>🎲 Surprends-moi</p>'}
/* clics de l'écran des envies et du bouton « Continuer » de l'écran des petits plus */
(typeof app!=='undefined'?app:document.body).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.envie){e.stopPropagation();e.preventDefault();let s=choisies();if(s.includes(D.envie))s=s.filter(x=>x!==D.envie);else{if(s.length>=3){toast('3 envies maximum : retire-en une d’abord');return}s.push(D.envie)}S.week.envies=s;try{save()}catch(x){}render();return}
 if(D.envok!==undefined||D.envsurprise!==undefined){e.stopPropagation();e.preventDefault();if(D.envsurprise!==undefined)S.week.envies=[];for(const k of choisies())bouger(k,2);sauver();try{save()}catch(x){}S.weekStep=Math.min(S.weekStep+1,wQuestions().length-1);render();return}
 if(b.hasAttribute('data-wnext')){e.stopPropagation();e.preventDefault();S.weekStep=Math.min(S.weekStep+1,wQuestions().length-1);render();return}},true);
/* le swipe : environ 3 cartes sur 4 dans les envies */
function cibles(){const s=choisies();if(s.length)return {k:s,part:3,sur:4};
 const top=Object.entries(A).filter(([k,v])=>ICI[k]&&v>=3).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);return top.length?{k:top,part:2,sur:5}:null}
const pool0=root.phasePool;
root.phasePool=function(p){const a=pool0.apply(this,arguments);try{if(!p||p.type!=='meal'||!Array.isArray(a)||a.length<6)return a;if(p.slot==='mid'&&(S.week.midMode==='same'||S.week.midMode==='type'))return a;
 const c=cibles();if(!c)return a;
 const par={},autres=[];for(const k of c.k)par[k]=[];
 for(const r of a){const f=familles(r).filter(k=>par[k]);if(f.length)par[f[0]].push(r);else autres.push(r)}
 const out=[],pris=new Set();let tour=0;const fileEnvies=()=>{for(let t=0;t<c.k.length;t++){const k=c.k[(tour+t)%c.k.length];while(par[k].length){const r=par[k].shift();if(!pris.has(r)){tour=(tour+t+1)%c.k.length;return r}}}return null};
 while(out.length<a.length){for(let i=0;i<c.part&&out.length<a.length;i++){const r=fileEnvies();if(!r)break;pris.add(r);out.push(r)}
  for(let i=0;i<c.sur-c.part&&out.length<a.length;i++){const r=autres.shift();if(!r)break;out.push(r)}
  if(!c.k.some(k=>par[k].length)&&!autres.length)break;
  if(!c.k.some(k=>par[k].length)){while(autres.length)out.push(autres.shift());break}
  if(!autres.length){let r;while((r=fileEnvies())){pris.add(r);out.push(r)}break}}
 S.envieDeck={k:c.k,n:out.filter(r=>familles(r).some(k=>c.k.includes(k))).length};return out}catch(e){return a}};
/* apprentissage : plat gardé +1 par famille, plat refusé −0,5 */
let vus=S.saved?S.saved.length:0;
const render0=root.render;root.render=function(){try{const L=S.saved||[];if(L.length<vus)vus=L.length;if(L.length>vus){for(const x of L.slice(vus)){const r=S.recipes[x.id];if(r&&x.type==='meal')for(const k of familles(r))bouger(k,1)}vus=L.length;sauver()}}catch(e){}return render0.apply(this,arguments)};
if(typeof root.refuseSimilar==='function'){const rf=root.refuseSimilar;root.refuseSimilar=function(r){try{for(const k of familles(r))bouger(k,-0.5);sauver()}catch(e){}return rf.apply(this,arguments)}}
const st=document.createElement('style');st.textContent='.env-g{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin:.4rem 0}.env-c{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.7rem .3rem;border-radius:16px;border:2px solid #eadfd6;background:#fff;font:inherit;cursor:pointer}.env-c span{font-size:1.9rem;line-height:1}.env-c b{font-size:.82rem;text-align:center;line-height:1.15}.env-c.on{border-color:#d9623b;background:#fff1ea;box-shadow:0 0 0 2px #d9623b33}';document.head.appendChild(st);
root.SREnvies={ecran,recap,familles,appris:()=>A,ENVIES};
})(window);
