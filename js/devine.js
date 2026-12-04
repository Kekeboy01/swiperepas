/* DeliSwipe — « DAILY DEVINE » (6.4.9) : façon Akinator, Daily pose des questions oui / non pour trouver ce que tu as envie de manger.
   À chaque tour, il choisit la question qui coupe le mieux les plats restants en deux. Réponses : Oui · Non · Peu importe.
   On ne garde que les plats autorisés par le profil (allergies, santé, régime) ; ceux que tu évites passent en dernier.
   Après 6 à 9 questions (ou dès qu'il ne reste qu'une poignée de plats), Daily propose son idée + 2 autres. Rien n'est envoyé. */
(function(root){
if(typeof state==='undefined'||typeof root.render!=='function')return;
const S=state,app=root.document.getElementById('app');
const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fig=p=>typeof root.dailyFig==='function'?root.dailyFig(p,'hero'):'';
const VIANDE=/boeuf|porc|veau|agneau|poulet|dinde|canard|saucisse|chipolata|jambon|lard|steak|hache|merguez|chorizo|bacon|cordon|escalope|boulette|cuisse|lapin|filet mignon|roti/;
const POISSON=/saumon|cabillaud|thon|poisson|crevette|moule|truite|colin|merlu|sardine|maquereau|scampi|calamar|lieu|dorade|bar |sole|fruits de mer|surimi|crabe/;
/* [id, question, test(t = titre+ingrédients normalisés, r), pose de Daily] */
const Q=[
 ['viande','Tu as envie de viande ? 🥩',t=>VIANDE.test(t),'reflechir'],
 ['poisson','Plutôt du poisson ou des fruits de mer ? 🐟',t=>POISSON.test(t),'reflechir'],
 ['vege','Un plat sans viande ni poisson ? 🥦',t=>!VIANDE.test(t)&&!POISSON.test(t),'reflechir'],
 ['volaille','De la volaille, poulet ou dinde ? 🍗',t=>/poulet|dinde|canard|volaille/.test(t),'pointer'],
 ['boeuf','Du bœuf ? 🐄',t=>/boeuf|steak|veau|carbonn?ade|bourguignon/.test(t),'pointer'],
 ['porc','Du porc (saucisse, jambon, lardons…) ? 🐷',t=>/porc|saucisse|chipolata|jambon|lard|bacon|chorizo/.test(t),'pointer'],
 ['pates','Des pâtes ? 🍝',t=>/pates|spaghetti|penne|tagliatelle|lasagne|macaroni|fusilli|nouille|ravioli|gnocchi|linguine|farfalle|coquillette/.test(t),'montre'],
 ['riz','Du riz ? 🍚',t=>/\briz\b|risotto/.test(t),'montre'],
 ['pdt','Des pommes de terre ou des frites ? 🥔',t=>/pomme de terre|pommes de terre|potatoes|frites|puree|dauphinois|rosti|stoemp|tartiflette|parmentier/.test(t),'montre'],
 ['mains','Un truc à manger avec les mains (burger, wrap, croque, pizza) ? 🌯',t=>/burger|wrap|tortilla|fajita|burrito|croque|sandwich|pizza|tacos|pita|kebab|hot dog|quesadilla/.test(t),'applaudir'],
 ['four','Un plat qui sort du four (gratin, lasagne, tarte) ? 🔥',t=>/gratin|au four|lasagne|parmentier|tarte|quiche|four|roti|tartiflette|moussaka/.test(t),'cuisiner'],
 ['mijote','Un bon plat mijoté, avec de la sauce ? 🍲',t=>/mijot|ragout|carbonn?ade|bourguignon|blanquette|daube|curry|chili|tajine|civet|waterzooi|pot-au-feu|goulash|stoofvlees|sauce/.test(t),'cuisiner'],
 ['soupe','Une soupe ou un velouté ? 🥣',(t,r)=>/soupe|veloute|potage|bouillon|minestrone/.test(N(r[1])),'lit'],
 ['frais','Quelque chose de frais, comme une salade ? 🥗',(t,r)=>/salade|bowl|tartare|carpaccio|gaspacho|taboule/.test(N(r[1])),'lit'],
 ['fromage','Avec du fromage fondu ou une sauce à la crème ? 🧀',t=>/creme|fromage|mozzarella|emmental|parmesan|cheddar|raclette|reblochon|mascarpone|bechamel|gruyere|comte|chevre|feta|gorgonzola/.test(t),'applaudir'],
 ['tomate','Avec une sauce tomate ? 🍅',t=>/sauce tomate|tomates concassees|coulis de tomate|passata|bolognaise|arrabbiata|napolitaine|pulpe de tomate/.test(t),'montre'],
 ['epice','Ça peut piquer un peu, ou être bien épicé ? 🌶️',t=>/curry|piment|chili|harissa|tandoori|sriracha|cajun|masala|epice|ras el hanout|paprika fume|jalapeno/.test(t),'reflechir'],
 ['asie','Une envie d’Asie (wok, soja, curry, coco) ? 🥢',t=>/wok|soja|curry|coco|gingembre|teriyaki|thai|nouille|sushi|ramen|satay|sesame|nems|riz cantonais|pad /.test(t),'pointer'],
 ['italie','Une envie d’Italie ? 🇮🇹',t=>/pates|spaghetti|pizza|risotto|lasagne|parmesan|pesto|mozzarella|bolognaise|carbonara|italien|gnocchi|penne/.test(t),'pointer'],
 ['mexique','Une envie de Mexique (tacos, chili, fajitas) ? 🌮',t=>/tacos|chili|fajita|burrito|tortilla|guacamole|haricots rouges|quesadilla|mexic/.test(t),'pointer'],
 ['rapide','Tu es pressé, moins de 25 minutes ? ⏱️',(t,r)=>Number(r[2])>0&&Number(r[2])<=25,'conseils'],
 ['leger','Plutôt léger ? 🪶',(t,r)=>Number(r[7])>0&&Number(r[7])<480,'conseils'],
 ['costaud','Plutôt costaud, qui tient au corps ? 💪',(t,r)=>Number(r[7])>=620,'conseils'],
 ['legumes','Avec beaucoup de légumes ? 🥕',t=>(t.match(/courgette|carotte|poivron|brocoli|epinard|haricots verts|aubergine|chou|poireau|champignon|tomate|petits pois|potiron|butternut|celeri|fenouil|asperge/g)||[]).length>=2,'montre'],
];
const PRIO=['viande','poisson','vege','pates','riz','pdt','mains'];
function candidats(){const ok=typeof root.allowed==='function'?root.allowed:(typeof allowed==='function'?allowed:()=>true);
 const st=typeof searchType==='function'?searchType:()=>'meal',mt=typeof meta==='function'?meta:r=>r[11]||{};
 const out=[];S.recipes.forEach((r,i)=>{try{if(!r||mt(r).quarantaine||st(r)!=='meal'||!ok(r))return;
  const t=N(r[1]+' '+String(r[4]||'').split('|').map(x=>x.split(';')[0]).join(' ')+' '+r[3]);const f={};for(const q of Q)f[q[0]]=!!q[2](t,r);
  const dis=typeof dislikeHit==='function'&&dislikeHit(r).length?-2:0;out.push({i,f,s:dis})}catch(e){}});return out}
function demarrer(){S.devine={c:candidats(),deja:[],rep:[],tour:0,fin:false,refus:[]};S.view='devine';prochaine()}
const restants=()=>{const d=S.devine,m=Math.max(...d.c.map(x=>x.s));return d.c.filter(x=>x.s>=m-1)};
function prochaine(){const d=S.devine,R=restants();
 if(d.tour>=9||(d.tour>=4&&R.length<=4)||R.length<=1){d.fin=true;d.q=null;return}
 let best=null,bv=1;for(const q of Q){if(d.deja.includes(q[0])||(d.tour<2&&!PRIO.includes(q[0])))continue;const n=R.filter(x=>x.f[q[0]]).length,v=Math.abs(n/R.length-0.5)-(d.tour<3&&PRIO.includes(q[0])?0.15:0)+Math.random()*0.06;if(n===0||n===R.length)continue;if(v<bv){bv=v;best=q}}
 if(!best){d.fin=true;d.q=null;return}d.q=best}
function repondre(v){const d=S.devine,q=d.q;if(!q)return;d.deja.push(q[0]);d.rep.push([q[1],v]);d.tour++;
 if(v!==0)for(const x of d.c)x.s+=(x.f[q[0]]===(v>0))?1:-1.5;
 /* réponses qui s'excluent : oui à poisson → plus de question viande/végé, etc. */
 if(v>0&&q[0]==='poisson')d.deja.push('viande','vege','volaille','boeuf','porc');
 if(v>0&&q[0]==='vege')d.deja.push('viande','poisson','volaille','boeuf','porc');
 if(v>0&&['volaille','boeuf','porc'].includes(q[0]))d.deja.push('viande','vege','poisson','volaille','boeuf','porc');
 if(v<0&&q[0]==='viande')d.deja.push('volaille','boeuf','porc');
 prochaine()}
function propositions(){const d=S.devine,R=restants().filter(x=>!d.refus.includes(x.i));
 const gout=x=>{try{return typeof root.SRGout==='object'&&root.SRGout.score?root.SRGout.score(S.recipes[x.i]):0}catch(e){return 0}};
 return R.map(x=>({x,k:x.s*10+gout(x)+Math.random()*2})).sort((a,b)=>b.k-a.k).slice(0,3).map(o=>o.x.i)}
function ecran(){const d=S.devine;if(!d)return '';
 if(!d.fin&&d.q){const n=restants().length;
  return `<div class="daily-screen tuto6 devine6"><div class="dots">${Array.from({length:9},(_,k)=>`<span class="${k<d.tour?'on':''}"></span>`).join('')}</div>
  <div class="daily-hero">${fig(d.q[3])}<div class="bubble"><small class="muted">Question ${d.tour+1}</small><br><b>${esc(d.q[1])}</b></div></div>
  <div class="daily-body"><div class="devine-rep"><button class="btn" data-dv="1">👍 Oui</button><button class="btn secondary" data-dv="-1">👎 Non</button></div>
  <button class="btn secondary wide" data-dv="0">🤷 Peu importe</button>
  <p class="center muted"><small>Je cherche parmi ${n} plat${n>1?'s':''}…</small></p>
  <p class="center"><small>${d.tour?'<button class="linkbtn" data-dvback>← Revenir</button> · ':''}<button class="linkbtn" data-dvquit>Arrêter</button></small></p></div></div>`}
 const P=propositions();if(!P.length)return `<div class="daily-screen tuto6 devine6"><div class="daily-hero">${fig('reflechir')}<div class="bubble"><b>Je n’ai rien trouvé 😅</b><br>Tes réponses sont très précises ! On recommence ?</div></div><div class="daily-body"><button class="btn wide" data-dvstart>🔄 Recommencer</button></div></div>`;
 const r=S.recipes[P[0]],im=typeof img==='function'?img(r):'';
 return `<div class="daily-screen tuto6 devine6"><div class="daily-hero">${fig('applaudir')}<div class="bubble"><b>Je sais ! 🎉</b><br>Je pense que tu as envie de…</div></div>
 <div class="daily-body"><article class="devine-top panel">${im?`<img src="${im}" alt="">`:''}<h2>${esc(r[1])}</h2><p class="muted">⏱️ ${esc(r[2])} min${Number(r[7])?` · ≈ ${esc(r[7])} kcal`:''}</p>
 <div class="actions"><button class="btn" data-recipe="${P[0]}">📖 Voir la recette</button><button class="btn secondary" data-program="${P[0]}">📅 Programmer</button></div></article>
 ${P.length>1?`<p class="muted">Sinon, j’ai aussi pensé à :</p>${P.slice(1).map(i=>`<button class="devine-alt panel" data-recipe="${i}">${typeof img==='function'?`<img src="${img(S.recipes[i])}" alt="">`:''}<span>${esc(S.recipes[i][1])}</span></button>`).join('')}`:''}
 <div class="actions"><button class="btn secondary" data-dvnon>🙅 Pas ça, autre chose</button><button class="btn secondary" data-dvstart>🔄 Recommencer</button></div>
 <p class="center"><small><button class="linkbtn" data-dvquit>Retour à l’accueil</button></small></p></div></div>`}
const render0=root.render;root.render=function(){
 /* « Voir la recette » : la fiche s'ouvre par-dessus l'accueil ; en la fermant on revient sur la réponse de Daily */
 if(S.view==='devine'&&S.modal!=null&&S.devine){S.view='home';S.devineRetour=true}
 else if(S.devineRetour&&S.modal==null){S.devineRetour=false;if(S.view==='home'&&S.cook==null&&S.devine)S.view='devine'}
 if(S.view==='devine'&&S.cook==null&&S.devine){const nv=typeof root.nav==='function'?root.nav():'';app.innerHTML=(root.topBar?root.topBar():'')+ecran()+nv;return}
 render0.apply(this,arguments);
 try{if(S.view==='home'){const a=app.querySelector('.actions6');if(a&&!a.querySelector('[data-dvstart]')){const b=root.document.createElement('button');b.className='act6';b.dataset.dvstart='';b.innerHTML='<span>🔮</span><b>Je ne sais pas quoi manger</b><small>Daily devine ton envie</small>';const k=a.children[1];a.insertBefore(b,k?k.nextSibling:null)}}}catch(e){}};
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;const d=b.dataset,stop=()=>{e.stopPropagation();e.preventDefault()};
 if(d.dvstart!==undefined){stop();demarrer();root.render();root.scrollTo&&root.scrollTo(0,0);return}
 if(d.dv!==undefined){stop();repondre(Number(d.dv));root.render();return}
 if(d.dvback!==undefined){stop();const old=S.devine.rep.slice(0,-1).map(x=>x[1]);demarrer();for(const v of old){repondre(v)}root.render();return}
 if(d.dvnon!==undefined){stop();const D=S.devine,P=propositions();D.refus.push(...P);root.render();return}
 if(d.dvquit!==undefined){stop();S.view='home';S.devine=null;root.render();return}
},true);
root.SRDevine={demarrer,nbQuestions:Q.length};
})(window);
