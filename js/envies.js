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
 ['boulettes','🧆','Boulettes',/(^|[^a-z])boulette|kefta|meatball|polpette/],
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
/* une recette peut toucher plusieurs familles : la forme (boulettes, burger…) passe avant le féculent (pâtes, riz) */
const PRIO=['burger','boulettes','wrap','nouilles','gratin','tarte','mijote','curry','wok','poisson','soupe','salade','poulet','pates','riz'];
const familles=r=>{const t=txt(r);return ENVIES.filter(e=>e[3].test(t)).map(e=>e[0]).sort((a,b)=>PRIO.indexOf(a)-PRIO.indexOf(b))};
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
/* rangement : la prochaine carte vient de l'envie la moins servie ; 1 carte sur 4 de variété ;
   une fois ~3 repas sur 4 de la phase pris dans les envies, on passe surtout à la variété (sans fermer les envies) */
/* plats en sauce : environ 1 repas gardé sur 2 (idée de la personne, 30/11) — on fait comme si chaque carte posée était gardée */
const estCompo=r=>!!(r&&r[11]&&r[11].compose);
function ordonner(liste,c,pris,objectif,refus,sauce,deja){if(root.SRGout&&liste.length>220){const [d,f]=root.SRGout.preselection(liste);return ordonner0(d,c,pris,objectif,refus,sauce,deja).concat(f)}return ordonner0(liste,c,pris,objectif,refus,sauce,deja)}
function ordonner0(liste,c,pris,objectif,refus,sauce,deja){refus=refus||{};sauce=sauce||{tot:0,sau:0};const SA={tot:sauce.tot,sau:sauce.sau},OUT=(deja||[]).slice();
 /* plats préférés des gens (sondages : steak, poulet rôti, carbonnade, stoemp, vol-au-vent, bolognaise, pizza…) : environ 1 plat « sans sauce » sur 2 */
 const pop=r=>Number(r&&r[11]&&r[11].populaire||0);SA.ns=SA.ns||0;SA.np=SA.np||0;
 const prendre=L=>{if(!L.length)return null;const veut=SA.sau*2<SA.tot+1;const ok=[];for(let j=0;j<L.length&&ok.length<12;j++)if(estCompo(L[j])===veut)ok.push(j);
  const bonusPop=!veut&&SA.np*2<=SA.ns;let i=ok.length?ok[0]:0;
  if(root.SRGout){if(ok.length){for(let j=ok[ok.length-1]+1;j<L.length&&ok.length<80;j++)if(estCompo(L[j])===veut)ok.push(j)}else for(let j=0;j<L.length&&ok.length<80;j++)ok.push(j);
   i=root.SRGout.choisir(L,ok,OUT,bonusPop)}   /* moteur de goût : plaisir + variété */
  else if(bonusPop&&ok.length){const jp=ok.find(j=>pop(L[j])>=70);if(jp!==undefined)i=jp}
  const r=L.splice(i,1)[0];SA.tot++;if(estCompo(r))SA.sau++;else{SA.ns++;if(pop(r)>=70)SA.np++}return r};const par={},autres=[];for(const k of c.k)par[k]=[];
 for(const r of liste){const f=familles(r).filter(k=>par[k]);if(f.length)par[f[0]].push(r);else autres.push(r)}
 const nb=Object.assign({},pris),fait=()=>c.k.reduce((n,k)=>n+(nb[k]||0),0),out=[];let suite=0;
 const prochaineEnvie=()=>{const poids=k=>(nb[k]||0)+0.6*(refus[k]||0),L=c.k.filter(k=>par[k].length).sort((a,b)=>poids(a)-poids(b)||c.k.indexOf(a)-c.k.indexOf(b));if(!L.length)return null;nb[L[0]]=(nb[L[0]]||0)+1;return prendre(par[L[0]])};
 while(true){const envOk=c.k.some(k=>par[k].length);if(!envOk&&!autres.length)break;
  const veutEnvie=fait()<objectif?(suite<c.part):(suite===c.sur-1);let r=null;
  if(veutEnvie)r=prochaineEnvie()||prendre(autres);else r=prendre(autres)||prochaineEnvie();
  out.push(r);OUT.push(r);suite=(suite+1)%c.sur}
 return out}
function cibleN(p){return Math.max(1,Math.round((p.count||5)*3/4))}
root.phasePool=function(p){const a=pool0.apply(this,arguments);try{if(!p||p.type!=='meal'||!Array.isArray(a)||a.length<6)return a;if(p.slot==='mid'&&(S.week.midMode==='same'||S.week.midMode==='type'))return a;
 const c=cibles()||{k:[],part:0,sur:4};S._envPhase={pi:S.phaseIndex,depart:(S.saved||[]).length,c,refus:{}};
 const out=ordonner(a,c,{},c.k.length?(c.part===3?cibleN(p):Math.round((p.count||5)*2/5)):0);S.envieDeck={k:c.k,n:out.filter(r=>familles(r).some(k=>c.k.includes(k))).length};return out}catch(e){return a}};
/* après chaque oui ou non : on re-range les cartes restantes */
function reranger(){const E=S._envPhase,p=S.phases&&S.phases[S.phaseIndex];if(!E||S.view!=='swipe'||!p||E.pi!==S.phaseIndex||p.type!=='meal'||!Array.isArray(S.deck))return;
 const pris={},sauce={tot:0,sau:0};for(const x of (S.saved||[]).slice(E.depart)){const r=S.recipes[x.id];if(!r)continue;const f=familles(r).filter(k=>E.c.k.includes(k));if(f.length)pris[f[0]]=(pris[f[0]]||0)+(x.rep||1);sauce.tot++;if(estCompo(r))sauce.sau++}
 const tete=S.deck.slice(0,S.deckIndex),reste=S.deck.slice(S.deckIndex);if(reste.length<2)return;
 S.deck=tete.concat(ordonner(reste,E.c,pris,E.c.k.length?(E.c.part===3?cibleN(p):Math.round((p.count||5)*2/5)):0,E.refus,sauce,tete.slice(-3)))}
/* apprentissage : plat gardé +1 par famille, plat refusé −0,5 */
let vus=S.saved?S.saved.length:0;
const render0=root.render;root.render=function(){try{const L=S.saved||[];if(L.length<vus)vus=L.length;if(L.length>vus){for(const x of L.slice(vus)){const r=S.recipes[x.id];if(r&&x.type==='meal')for(const k of familles(r))bouger(k,1)}vus=L.length;sauver();S._envBouge=true}if(S._envBouge){S._envBouge=false;reranger()}}catch(e){}return render0.apply(this,arguments)};
if(typeof root.refuseSimilar==='function'){const rf=root.refuseSimilar;root.refuseSimilar=function(r){try{for(const k of familles(r))bouger(k,-0.5);sauver()}catch(e){}const x=rf.apply(this,arguments);try{const E=S._envPhase;if(E){const f=familles(r).filter(k=>E.c.k.includes(k));if(f.length)E.refus[f[0]]=(E.refus[f[0]]||0)+1}}catch(e){}S._envBouge=true;return x}}
const st=document.createElement('style');st.textContent='.env-g{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin:.4rem 0}.env-c{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.7rem .3rem;border-radius:16px;border:2px solid #eadfd6;background:#fff;font:inherit;cursor:pointer}.env-c span{font-size:1.9rem;line-height:1}.env-c b{font-size:.82rem;text-align:center;line-height:1.15}.env-c.on{border-color:#d9623b;background:#fff1ea;box-shadow:0 0 0 2px #d9623b33}';document.head.appendChild(st);
root.SREnvies={ecran,recap,familles,appris:()=>A,ENVIES};
})(window);
