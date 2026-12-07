/* DeliSwipe — « DAILY DÉSIR » (6.9.1, 07/12/2026) — remplace « Daily devine » (Akinator).
   L'utilisateur vient parce qu'il NE SAIT PAS ce qu'il veut : Daily ne cherche pas un plat auquel il pense, il cherche
   l'envie du moment, avec des questions de SENSATIONS en mots du quotidien (doc 25) :
   1. Temps : un ordre d'idée, jamais à la minute (jusqu'à +50 % permis, un peu moins prioritaire ; au-delà non proposé).
   2. Idée de départ sans question : goût appris (SRGout) × moment (saison) × ce que Daily Prédit pense que tu évites.
   3. Chaque question est choisie pour départager les plats PROBABLES (pas tout le catalogue).
   4. Double vérification : chaque envie importante est vérifiée par 2 questions formulées autrement ; si elles se
      contredisent, Daily pose une question de départage. Réponses douces : aucun plat supprimé sur une seule réponse.
   5. Table des contradictions (croquant + fondant, frais + réconfort…) : Daily demande « plutôt l'un ou l'autre ? ».
   6. Proposition dès qu'un plat est nettement devant (même après 3 questions) ; « Poursuivre » continue jusqu'à 9.
   7. Daily apprend les mots mal compris (par personne, dans le téléphone) : si tes réponses contredisent souvent le plat
      que tu cuisines, la question compte moins et l'autre formulation passe en premier.
   Étiquettes d'envie : data/desire.json (Desire Engine), complétées par des indices lus dans le titre et les ingrédients.
   Allergies, santé, régime : filtre strict appliqué AVANT (allowed()). Le parcours (codes des questions + réponses + fin)
   part dans le journal anonyme seulement si la personne a accepté les statistiques. */
(function(root){
if(typeof state==='undefined'||typeof root.render!=='function')return;
const S=state,app=root.document.getElementById('app');
const N=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/[’']/g,' ');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fig=p=>typeof root.dailyFig==='function'?root.dailyFig(p,'hero'):'';
const MAXQ=9,MINQ=3;
let TAGS={};fetch('./data/desire.json?v=6910').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.p)TAGS=j.p}).catch(()=>{});
const tag=(r,code)=>{const s=TAGS[r[1]];if(!s)return 0;const m=s.match(new RegExp('(?:^| )'+code+':(\\d+)'));return m?Number(m[1])/10:0};

/* ---------- les envies (dimensions) : signal du plat + 2 formulations + départage ---------- */
const RX={
 reconfort:/mijot|ragout|carbonn?ade|bourguignon|blanquette|daube|stoemp|puree|gratin|lasagne|tartiflette|raclette|parmentier|hachis|waterzooi|pot au feu|goulash|chili|risotto|croque|vol au vent|boulettes? sauce|soupe|veloute|gnocchi|mac and cheese|cassoulet|choucroute/,
 frais:/salade|bowl|tartare|carpaccio|gaspacho|taboule|poke|ceviche|crudite|froid|wrap|rouleaux de printemps|tzatziki/,
 sauce:/sauce|creme|mijot|curry|bolognaise|carbonn?ade|blanquette|tajine|chili|goulash|ragout|stroganoff|bourguignon|waterzooi|masala|korma|coco|veloute|daube|civet|fricassee|boulettes? sauce|en sauce|liegeoise/,
 croque:/pane|panure|frit|frites|croque|crumble|croustill|tempura|nuggets|chips|grille|potatoes|rosti|beignet|pizza|tacos|cordon bleu|schnitzel|escalope milanaise|fish and chips|gratin/,
 fondant:/fondant|puree|risotto|gratin|raclette|tartiflette|lasagne|mozzarella|fromage|creme|confit|veloute|mac and cheese|gnocchi|camembert|reblochon|cheddar|mijot|parmentier|brandade/,
 releve:/curry|piment|chili|harissa|epice|tandoori|thai|sriracha|cajun|masala|jalapeno|merguez|chorizo|ras el hanout|arrabbiata|sichuan|gochujang|vindaloo|diable/,
 mains:/burger|wrap|tortilla|fajita|burrito|croque|sandwich|pizza|tacos|pita|kebab|hot dog|quesadilla|bagel|panini|nems|samoussa|gyros|sliders/,
 four:/gratin|au four|lasagne|parmentier|tarte|quiche|moussaka|roti|tartiflette|hachis|enfourn|cannelloni|pizza|clafoutis|papillote/,
 ailleurs:/curry|wok|soja|teriyaki|thai|pad |ramen|sushi|tajine|couscous|tacos|fajita|burrito|chili con|tandoori|masala|korma|poke|bibimbap|kebab|falafel|houmous|mexic|indien|asiat|libanais|grec|gyros|pho|satay|dahl|biryani|paella|shakshuka/,
 classique:/carbonn?ade|stoemp|steak frites|chicon|boulettes|vol au vent|waterzooi|blanquette|bourguignon|pot au feu|hachis parmentier|gratin dauphinois|croque monsieur|quiche lorraine|lapin|filet americain|moules|choucroute|cassoulet|potee|spaghetti bolognaise|poulet roti|pain de viande|endives|frites/,
 poisson:/saumon|cabillaud|thon|poisson|crevette|moule|truite|colin|merlu|sardine|maquereau|scampi|calamar|lieu|dorade|sole|fruits de mer|crabe|brandade|fish/,
 vege:null,legumes:null,faim:null};
const VIANDE=/boeuf|porc|veau|agneau|poulet|dinde|canard|saucisse|chipolata|jambon|lard|steak|hache|merguez|chorizo|bacon|cordon|escalope|boulette|cuisse|lapin|filet mignon|roti|viande|kefta/;
const LEG=/courgette|carotte|poivron|brocoli|epinard|haricots verts|aubergine|chou|poireau|champignon|tomate|petits pois|potiron|butternut|celeri|fenouil|asperge|chicon|endive|navet|panais|betterave|salade|concombre/g;
const SIG={
 reconfort:(r,t)=>Math.max(tag(r,'comforting'),tag(r,'indulgent'),tag(r,'winter')*0.8,RX.reconfort.test(t)?0.9:0),
 frais:(r,t)=>Math.max(RX.frais.test(t)?0.95:0,tag(r,'summer'),tag(r,'light')*(RX.sauce.test(t)?0.4:0.8)),
 sauce:(r,t)=>RX.sauce.test(t)?0.9:0,
 croque:(r,t)=>Math.max(RX.croque.test(t)?0.9:0,tag(r,'crispy'),tag(r,'crunchy')),
 fondant:(r,t)=>Math.max(RX.fondant.test(t)?0.85:0,tag(r,'melting'),tag(r,'creamy'),tag(r,'soft')),
 releve:(r,t)=>Math.max(RX.releve.test(t)?0.9:0,tag(r,'spicy')),
 mains:(r,t)=>RX.mains.test(t)?0.95:0,
 four:(r,t)=>RX.four.test(t)?0.9:0,
 ailleurs:(r,t)=>Math.max(RX.ailleurs.test(t)?0.9:0,tag(r,'escape')),
 classique:(r,t)=>RX.classique.test(t)?0.9:0,
 poisson:(r,t)=>RX.poisson.test(t)?0.95:0,
 vege:(r,t)=>!VIANDE.test(t)&&!RX.poisson.test(t)?0.95:0,
 legumes:(r,t)=>((t.match(LEG)||[]).length>=2?0.85:0),
 faim:(r,t)=>Math.max(tag(r,'hearty'),tag(r,'rich')*0.8,Number(r[7])>=650?0.8:0)};
/* [envie, formulation 1, formulation 2, pose de Daily] — mots du quotidien : on parle de sensations, la technique se déduit */
const DIM=[
 ['reconfort','Envie d’un plat qui fait du bien, réconfortant ? 🤗','Un plat chaud et généreux, comme à la maison ?','reflechir'],
 ['frais','Plutôt quelque chose de frais et léger ? 🥗','Quelque chose qui ne pèse pas sur l’estomac ?','lit'],
 ['faim','Tu as une grosse faim ? 😋','Un plat bien copieux, qui tient au corps ?','conseils'],
 ['sauce','Avec beaucoup de sauce ? 🍲','Un plat où on a envie de saucer avec du pain ?','cuisiner'],
 ['croque','Envie de croustillant, de quelque chose qui croque ? 🍟','Plutôt doré et croustillant ?','montre'],
 ['fondant','Plutôt quelque chose qui fond en bouche ? 🧀','Envie de crémeux ou de fromage fondu ?','applaudir'],
 ['releve','Ça peut piquer un peu ? 🌶️','Envie de saveurs bien relevées, épicées ?','reflechir'],
 ['mains','Un truc à manger avec les mains ? 🌯','Un burger, un wrap ou une pizza, ça te dirait ?','applaudir'],
 ['four','Un plat qui sort du four ? 🔥','Quelque chose de gratiné, doré au four ?','cuisiner'],
 ['ailleurs','Envie de voyager dans l’assiette ? 🌍','Plutôt une cuisine d’ailleurs ?','pointer'],
 ['classique','Un classique de chez nous, comme chez maman ? 🏡','Un plat familier, que tu connais bien ?','pointer'],
 ['poisson','Envie de poisson ou de fruits de mer ? 🐟','Plutôt la mer ce soir ?','pointer'],
 ['vege','Un plat sans viande ni poisson ? 🥦','Envie d’un plat végétarien ?','montre'],
 ['legumes','Envie de légumes ? 🥕','Un plat avec plein de légumes ?','montre']];
const PRIO=['reconfort','frais','faim','sauce','ailleurs','classique'];
/* envies qui ne vont pas ensemble : si les deux reçoivent « oui », Daily demande de départager */
const CONTRA=[['croque','fondant','Plutôt quelque chose qui croque, ou qui fond ?','Qui croque','Qui fond'],
 ['frais','reconfort','Plutôt frais et léger, ou chaud et réconfortant ?','Frais et léger','Chaud et réconfortant'],
 ['frais','sauce','Plutôt frais, ou avec une bonne sauce ?','Frais','Avec de la sauce'],
 ['frais','faim','Plutôt léger, ou bien copieux ?','Léger','Copieux'],
 ['frais','four','Plutôt frais, ou un plat chaud du four ?','Frais','Du four'],
 ['ailleurs','classique','Plutôt une cuisine d’ailleurs, ou un classique de chez nous ?','D’ailleurs','De chez nous'],
 ['poisson','vege','Plutôt poisson, ou sans poisson ni viande ?','Poisson','Végétarien']];

/* ---------- mots mal compris (par personne, dans le téléphone) ---------- */
const KM='deliswipe_desir_mots';let MOTS={};try{MOTS=JSON.parse(root.localStorage.getItem(KM)||'{}')||{}}catch(e){}
const malCompris=d=>{const m=MOTS[d];return !!(m&&m.ko>=3&&m.ko>m.ok)};
function apprendreMots(i){const d=S.devine;if(!d)return;const c=d.c.find(x=>x.i===i);if(!c)return;
 for(const [dim,L] of Object.entries(d.a)){const a=L.reduce((s,v)=>s+v,0);if(!a)continue;const m=MOTS[dim]||(MOTS[dim]={ok:0,ko:0});if((c.f[dim]>=0.5)===(a>0))m.ok++;else m.ko++}
 try{root.localStorage.setItem(KM,JSON.stringify(MOTS))}catch(e){}}

/* ---------- candidats + idée de départ ---------- */
function saison(){const m=new Date().getMonth();return m===11||m<=1?'hiver':m<=4?'printemps':m<=7?'ete':'automne'}
function aPriori(r,f){let s=0;try{if(root.SRGout&&root.SRGout.score)s+=Math.max(-2,Math.min(2,root.SRGout.score(r)))}catch(e){}
 const sa=saison();if(sa==='hiver')s+=0.5*(f.reconfort+f.faim)-0.4*f.frais;else if(sa==='ete')s+=0.6*f.frais-0.3*f.reconfort;else if(sa==='automne')s+=0.25*f.reconfort;
 try{if(root.SRPredit)for(const i of root.SRPredit.principaux(r)){const e=root.SRPredit.etat(i);if(['eviter','demander','naime','evite'].includes(e))s-=1.5}}catch(e){}
 if(typeof dislikeHit==='function'&&dislikeHit(r).length)s-=2;return s}
function candidats(T){const ok=typeof root.allowed==='function'?root.allowed:(typeof allowed==='function'?allowed:()=>true);
 const st=typeof searchType==='function'?searchType:()=>'meal',mt=typeof meta==='function'?meta:r=>r[11]||{};
 const out=[];S.recipes.forEach((r,i)=>{try{if(!r||mt(r).quarantaine||st(r)!=='meal'||!ok(r))return;const mn=Number(r[2])||30;
  if(T&&mn>T*1.5)return;   /* le temps : un ordre d'idée, jusqu'à +50 % */
  const t=N(r[1]+' '+String(r[4]||'').split('|').map(x=>x.split(';')[0]).join(' '));const f={};for(const k in SIG)f[k]=SIG[k](r,t);
  out.push({i,f,p:aPriori(r,f)-(T&&mn>T?0.6:0),long:!!(T&&mn>T)})}catch(e){}});return out}

/* ---------- poids d'un plat selon toutes les réponses (recalculé à chaque fois) ---------- */
function poids(x){const d=S.devine;let w=Math.exp(x.p);
 for(const [dim,L] of Object.entries(d.a)){if(!L.length)continue;const a=L.reduce((s,v)=>s+v,0);if(!a)continue;
  const accord=L.filter(v=>Math.sign(v)===Math.sign(a)).length;let force=Math.min(1,accord/2)*(malCompris(dim)?0.5:1);
  const k=1+2*force,a_le=x.f[dim]>=0.5;w*=(a_le===(a>0))?k:1/k}
 if(d.refus.includes(x.i))w*=0.02;return w}
const classes=()=>{const d=S.devine;return d.c.map(x=>({x,w:poids(x)})).sort((a,b)=>b.w-a.w)};

/* ---------- question suivante ---------- */
function prochaine(){const d=S.devine;d.q=null;const C=classes();if(!C.length){d.fin=true;return}
 /* 1. une contradiction à départager ? */
 for(const c of CONTRA){const k=c[0]+'|'+c[1];if(d.dep.includes(k))continue;const a1=(d.a[c[0]]||[]).reduce((s,v)=>s+v,0),a2=(d.a[c[1]]||[]).reduce((s,v)=>s+v,0);
  if(a1>0&&a2>0){d.dep.push(k);d.q={type:'dep',c,pose:'reflechir'};return}}
 /* 2. la double vérification : 2e formulation d'une envie déjà répondue (jamais juste après la 1re), ou départage si 1-1 */
 const top=C.slice(0,60),W=top.reduce((s,o)=>s+o.w,0)||1;
 const split=dim=>{const p=top.reduce((s,o)=>s+(o.x.f[dim]>=0.5?o.w:0),0)/W;return Math.min(p,1-p)};
 const enCours=Object.entries(d.a).filter(([dim,L])=>L.length===1&&L[0]!==0&&dim!==d.dernier).map(([dim])=>dim);
 const conflit=Object.entries(d.a).filter(([dim,L])=>L.length===2&&L[0]*L[1]<0).map(([dim])=>dim);
 if(conflit.length){const dim=conflit[0];d.a[dim].push(0);d.q={type:'dim',dim,txt:'Pour être sûr : '+DIM.find(x=>x[0]===dim)[1].replace(/ ?[^\s\w’?,]+$/u,''),pose:'reflechir',n:3};return}
 /* 3. la question qui départage le mieux les plats probables */
 let best=null,bv=0.08;
 for(const D of DIM){const dim=D[0],L=d.a[dim]||[];if(L.length>=2||(L.length===1&&L[0]===0))continue;
  let v=split(dim);if(!L.length&&d.tour<2&&PRIO.includes(dim))v+=0.12;if(L.length===1)v+=enCours.includes(dim)?0.35:(enAttente().length===1&&dim===d.dernier?0.2:-1);if(v>bv){bv=v;best=D}}
 if(!best){d.fin=true;return}
 const dim=best[0],n=(d.a[dim]||[]).length,inv=malCompris(dim);
 d.q={type:'dim',dim,txt:(n===0)!==inv?best[1]:best[2],pose:best[3],n:n+1}}
function assezSur(){const C=classes();if(C.length<2)return true;return C[0].w>=1.8*C[1].w}
/* double vérification : on ne propose pas tant qu'une envie n'a reçu qu'une seule réponse (sauf « peu importe ») */
const enAttente=()=>Object.entries(S.devine.a).filter(([dim,L])=>L.length===1&&L[0]!==0).map(([dim])=>dim);
function avancer(){const d=S.devine;if(d.tour>=MAXQ){d.fin=true;d.q=null;return}
 if(d.tour>=MINQ&&!d.poursuivre&&!enAttente().length&&assezSur()){d.fin=true;d.q=null;return}prochaine()}

/* ---------- déroulé ---------- */
function demarrer(){S.devine={etape:'temps',c:[],a:{},dep:[],tour:0,fin:false,refus:[],hist:[],poursuivre:false};S.view='devine'}
function choisirTemps(T){const d=S.devine;d.T=T;d.c=candidats(T);d.etape='q';avancer()}
function repondre(v){const d=S.devine,q=d.q;if(!q)return;d.hist.push(JSON.stringify({a:d.a,dep:d.dep,tour:d.tour,refus:d.refus}));
 if(q.type==='dep'){const [x,y]=q.c;if(v===1)(d.a[y]=d.a[y]||[]).push(-1);else if(v===-1)(d.a[x]=d.a[x]||[]).push(-1)}
 else{(d.a[q.dim]=d.a[q.dim]||[]);if(q.n===3)d.a[q.dim][d.a[q.dim].length-1]=v;else d.a[q.dim].push(v);d.dernier=q.dim}
 d.tour++;avancer()}
function propositions(){const C=classes().filter(o=>!S.devine.refus.includes(o.x.i));const out=[];
 const sem=(a,b)=>{try{return root.SRGout&&root.SRGout.ressemble?root.SRGout.ressemble(S.recipes[a],S.recipes[b])>=1.2:false}catch(e){return false}};
 for(const o of C){if(out.length>=3)break;if(out.every(i=>!sem(i,o.x.i)))out.push(o.x.i)}return out}
const code=()=>Object.entries(S.devine.a).map(([k,L])=>k.slice(0,5)+':'+L.map(v=>v>0?'+':v<0?'-':'0').join('')).join(',').slice(0,200);
function journal(fin,i){try{if(root.SRJournal)root.SRJournal.noter('desir',i!=null?S.recipes[i]:null,{r:code(),fin,n:S.devine.tour,t:S.devine.T||0})}catch(e){}}

/* ---------- écrans ---------- */
function ecran(){const d=S.devine;if(!d)return '';
 if(d.etape==='temps')return `<div class="daily-screen tuto6 devine6"><div class="daily-hero">${fig('conseils')}<div class="bubble"><b>On trouve ton envie ensemble 🔮</b><br>D’abord, tu as environ combien de temps ?</div></div>
  <div class="daily-body"><div class="chips" style="justify-content:center">${[[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 h'],[0,'Pas pressé']].map(([v,l])=>`<button class="chip" data-dvt="${v}">${l}</button>`).join('')}</div>
  <p class="center muted"><small>Un ordre d’idée suffit : je peux proposer un plat un peu plus long s’il te fait vraiment envie.</small></p>
  <p class="center"><small><button class="linkbtn" data-dvquit>Arrêter</button></small></p></div></div>`;
 if(!d.fin&&d.q){const C0=classes(),n=C0.filter(o=>o.w>=C0[0].w*0.15).length,q=d.q;
  const rep=q.type==='dep'?`<div class="devine-rep"><button class="btn" data-dv="-1">${esc(q.c[3])}</button><button class="btn" data-dv="1">${esc(q.c[4])}</button></div><button class="btn secondary wide" data-dv="0">Les deux me vont</button>`
   :`<div class="devine-rep"><button class="btn" data-dv="1">👍 Oui</button><button class="btn secondary" data-dv="-1">👎 Non</button></div><button class="btn secondary wide" data-dv="0">🤷 Peu importe</button>`;
  return `<div class="daily-screen tuto6 devine6"><div class="dots">${Array.from({length:MAXQ},(_,k)=>`<span class="${k<d.tour?'on':''}"></span>`).join('')}</div>
  <div class="daily-hero">${fig(q.pose||'reflechir')}<div class="bubble"><small class="muted">Question ${d.tour+1}</small><br><b>${esc(q.type==='dep'?q.c[2]:q.txt)}</b></div></div>
  <div class="daily-body">${rep}<p class="center muted"><small>Je cherche parmi ${n} plat${n>1?'s':''}…</small></p>
  <p class="center"><small>${d.hist.length?'<button class="linkbtn" data-dvback>← Revenir</button> · ':''}<button class="linkbtn" data-dvquit>Arrêter</button></small></p></div></div>`}
 const P=propositions();if(!P.length)return `<div class="daily-screen tuto6 devine6"><div class="daily-hero">${fig('reflechir')}<div class="bubble"><b>Je n’ai rien trouvé 😅</b><br>Avec ce temps et tes réponses, aucun plat ne colle. On recommence ?</div></div><div class="daily-body"><button class="btn wide" data-dvstart>🔄 Recommencer</button></div></div>`;
 const r=S.recipes[P[0]],c0=d.c.find(x=>x.i===P[0]),im=typeof img==='function'?img(r):'';
 return `<div class="daily-screen tuto6 devine6"><div class="daily-hero">${fig('applaudir')}<div class="bubble"><b>Je crois que j’ai trouvé ! 🎉</b><br>Ce soir, tu as envie de…</div></div>
 <div class="daily-body"><article class="devine-top panel">${im?`<img src="${im}" alt="">`:''}<h2>${esc(r[1])}</h2><p class="muted">⏱️ ${esc(r[2])} min${c0&&c0.long?' · un peu plus long que prévu':''}${Number(r[7])?` · ≈ ${esc(r[7])} kcal`:''}</p>
 <div class="actions"><button class="btn" data-dvcook="${P[0]}">👩‍🍳 Je cuisine ça</button><button class="btn secondary" data-recipe="${P[0]}">📖 Voir la recette</button><button class="btn secondary" data-dvprog="${P[0]}">📅 Programmer</button></div></article>
 ${P.length>1?`<p class="muted">Sinon, j’ai aussi pensé à :</p>${P.slice(1).map(i=>`<button class="devine-alt panel" data-recipe="${i}">${typeof img==='function'?`<img src="${img(S.recipes[i])}" alt="">`:''}<span>${esc(S.recipes[i][1])}</span></button>`).join('')}`:''}
 <div class="actions">${d.tour<MAXQ?'<button class="btn secondary" data-dvplus>❓ Poursuivre les questions</button>':''}<button class="btn secondary" data-dvnon>🙅 Pas ça, autre chose</button><button class="btn secondary" data-dvstart>🔄 Recommencer</button></div>
 <p class="center"><small><button class="linkbtn" data-dvquit>Retour à l’accueil</button></small></p></div></div>`}

const render0=root.render;root.render=function(){
 if(S.view==='devine'&&S.modal!=null&&S.devine){S.view='home';S.devineRetour=true}
 else if(S.devineRetour&&S.modal==null){S.devineRetour=false;if(S.view==='home'&&S.cook==null&&S.devine)S.view='devine'}
 if(S.view==='devine'&&S.cook==null&&S.devine){const nv=typeof root.nav==='function'?root.nav():'';app.innerHTML=(root.topBar?root.topBar():'')+ecran()+nv;return}
 render0.apply(this,arguments);
 try{if(S.view==='home'){const a=app.querySelector('.actions6');if(a&&!a.querySelector('[data-dvstart]')){const b=root.document.createElement('button');b.className='act6';b.dataset.dvstart='';b.innerHTML='<span>🔮</span><b>Je ne sais pas quoi manger</b><small>Daily trouve ton envie</small>';const k=a.children[1];a.insertBefore(b,k?k.nextSibling:null)}}}catch(e){}};
app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;const d=b.dataset,stop=()=>{e.stopPropagation();e.preventDefault()};
 if(d.dvstart!==undefined){stop();if(S.devine&&S.devine.fin)journal('recommencer');demarrer();root.render();root.scrollTo&&root.scrollTo(0,0);return}
 if(d.dvt!==undefined){stop();choisirTemps(Number(d.dvt));root.render();return}
 if(d.dv!==undefined){stop();repondre(Number(d.dv));root.render();return}
 if(d.dvback!==undefined){stop();const D=S.devine,h=D.hist.pop();if(h){const o=JSON.parse(h);Object.assign(D,o,{fin:false,poursuivre:D.poursuivre});prochaine()}root.render();return}
 if(d.dvplus!==undefined){stop();const D=S.devine;journal('poursuivre');D.poursuivre=true;D.fin=false;prochaine();if(!D.q)D.fin=true;root.render();return}
 if(d.dvnon!==undefined){stop();const D=S.devine;D.refus.push(...propositions());journal('pas_ca');root.render();return}
 if(d.dvcook!==undefined){stop();const i=Number(d.dvcook);apprendreMots(i);journal('cuisine',i);S.view='home';S.devine=null;const t=root.document.createElement('button');t.dataset.cook=String(i);t.style.display='none';app.appendChild(t);t.click();t.remove();return}
 if(d.dvprog!==undefined){stop();const i=Number(d.dvprog);apprendreMots(i);journal('programme',i);const t=root.document.createElement('button');t.dataset.program=String(i);t.style.display='none';app.appendChild(t);t.click();t.remove();return}
 if(d.dvquit!==undefined){stop();if(S.devine&&S.devine.fin)journal('arret');S.view='home';S.devine=null;root.render();return}
},true);
root.SRDevine={demarrer,nbQuestions:DIM.length*2,_etat:()=>S.devine,_classes:classes};
})(window);
