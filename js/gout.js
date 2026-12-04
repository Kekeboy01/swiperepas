/* DeliSwipe — MOTEUR DE GOÛT 0.1 (6.4.0-beta.28).
   But : des plats toujours plus plaisants, variés, et trouvés vite.
   1) Chaque plat est décrit par quelques traits : protéine, féculent, cuisson, style de sauce, cuisine du monde, temps, calories, envie.
   2) Chaque « oui » renforce ses traits, chaque « non » les affaiblit. Deux mémoires :
      - la mémoire longue (gardée sur le téléphone, s'estompe un peu chaque nouvelle semaine) ;
      - la mémoire du moment (cette série de cartes) qui apprend 2× plus vite : « ce soir j'ai envie de… ».
   3) La carte suivante = le meilleur plat selon ces goûts, MAIS pénalisé s'il ressemble trop aux 3 dernières cartes
      ou aux repas déjà gardés cette semaine (même protéine, même féculent, même cuisson, titre proche) → variété.
   4) Un peu d'exploration au début : les traits jamais vus reçoivent un petit bonus, pour découvrir vite ce que la personne aime.
   5) 3 « non » d'affilée : on change franchement de direction (plat populaire, le plus différent des refus).
   Tout reste sur le téléphone. Aucun plat n'est retiré : le moteur range les cartes, il ne filtre pas. */
(function(root){
if(typeof state==='undefined')return;
const S=state,LS='swiperepas_gout';
const N=s=>(typeof norm==='function'?norm(s):String(s||'').toLowerCase());
const TRAITS=[
 ['p',[['poulet',/poulet|volaille|coquelet|nugget/],['dinde',/dinde/],['boeuf',/boeuf|bœuf|steak|carbonnade|bavette|entrecote|hache de boeuf|bolognaise/],['porc',/porc|lard|jambon|saucisse|chipolata|chorizo|boudin|filet mignon/],
  ['veau',/veau|vol-au-vent|blanquette/],['agneau',/agneau|merguez|gigot/],['poisson',/poisson|saumon|cabillaud|thon|colin|merlu|truite|dorade|lieu|sardine|maquereau|eglefin|bar\b/],
  ['mer',/crevette|moule|calamar|scampi|saint-jacques/],['oeuf',/omelette|oeuf|œuf/],['vege',/tofu|pois chiche|lentille|haricots rouges|falafel|seitan|tempeh/]]],
 ['f',[['riz',/\briz\b|risotto|paella/],['pates',/pates|pâtes|spaghetti|tagliatelle|penne|macaroni|lasagne|gnocchi|ravioli|coquillette|fusilli/],['nouilles',/nouille|ramen|udon/],
  ['frites',/frite|potatoes/],['pdt',/pomme de terre|pommes de terre|puree|purée|stoemp|gratin dauphinois|tartiflette/],['semoule',/semoule|couscous|boulgour|quinoa/],
  ['pain',/wrap|tacos|burger|sandwich|pita|pizza|tarte|quiche|croque|galette|crepe|crêpe|burrito/]]],
 ['t',[['pane',/pane|panée|pané|croustillant|nugget|cordon|tempura|beignet|frit/],['four',/four|gratin|roti|rôti|lasagne|tarte|quiche|parmentier|papillote/],
  ['mijote',/mijot|bourguignon|carbonnade|blanquette|ragout|ragoût|tajine|chili|curry|goulash|daube|stoofvlees|cocotte/],['wok',/wok|saute|sauté|teriyaki/],
  ['grill',/grill|plancha|barbecue|bbq|brochette/],['cru',/salade|bowl|poke|tartare|carpaccio/],['soupe',/soupe|veloute|velouté|potage/]]],
 ['s',[['creme',/creme|crème|carbonara|normande|forestiere|champignon|fromage|roquefort|mornay|bechamel|béchamel/],['tomate',/tomate|bolognaise|arrabbiata|basquaise|provencal/],
  ['epice',/curry|epice|épice|paprika|piment|harissa|chili|tandoori|massala|cajun/],['asie',/soja|teriyaki|gingembre|sesame|sésame|coco|thai|thaï/],['sucre_sale',/miel|sirop|aigre-douce|caramel|compote|pomme/]]],
 ['c',[['italien',/italien|pizza|pates|pâtes|risotto|lasagne|pesto|parmesan|mozzarella/],['asiatique',/asiat|wok|nouille|soja|teriyaki|thai|japonais|chinois|coreen|ramen|sushi/],
  ['belge',/belge|stoemp|carbonnade|chicon|vol-au-vent|boulet|waterzooi|frites|liegeois/],['oriental',/couscous|tajine|oriental|marocain|libanais|kebab|falafel|merguez|houmous/],
  ['mexicain',/mexicain|tacos|burrito|fajita|chili con|quesadilla|guacamole/],['indien',/indien|curry|tikka|masala|dahl|tandoori|naan/]]]
];
const CACHE=new WeakMap();
function traits(r){if(!r)return[];let f=CACHE.get(r);if(f)return f;
 const ing=String(r[4]||'').split('|').map(x=>x.split(';')[0]).join(' '),t=N(r[1]+' '+r[3]+' '+ing),titre=N(r[1]);f=[];
 for(const [k,L] of TRAITS){const hit=L.filter(([n,re])=>re.test(k==='p'||k==='f'?titre+' '+N(ing):t));(hit.length?hit.slice(0,2):[['aucun']]).forEach(([n])=>f.push(k+':'+n))}
 const mn=Number(r[2])||30;f.push('d:'+(mn<=20?'rapide':mn<=40?'moyen':'long'));
 const kc=Number(r[7])||0;if(kc)f.push('k:'+(kc<450?'leger':kc<700?'normal':'copieux'));
 try{if(root.SREnvies)root.SREnvies.familles(r).slice(0,2).forEach(e=>f.push('e:'+e))}catch(e){}
 const m=r[11]||{};if(m.compose)f.push('x:'+(m.famille==='pane'?'assiette_panee':'plat_sauce'));if(m.source==='livre')f.push('x:livre');
 CACHE.set(r,f);return f}
/* mémoire */
let M={w:{},n:{},semaine:''};try{M=Object.assign(M,JSON.parse(root.localStorage.getItem(LS)||'{}'))}catch(e){}
let MS={w:{},serie:[],phase:-1};   /* mémoire du moment */
const sauver=()=>{try{root.localStorage.setItem(LS,JSON.stringify(M))}catch(e){}};
const borne=(x,a,b)=>Math.max(a,Math.min(b,x));
function apprendre(r,signe){const f=traits(r).filter(k=>!/^[dk]:|:aucun$/.test(k));   /* on n'apprend que les traits qui distinguent un plat */if(!f.length)return;const lr=1/Math.sqrt(f.length),tot=Object.values(M.n).reduce((a,b)=>a+b,0),vite=tot<60?1.6:1;
 for(const k of f){M.w[k]=borne((M.w[k]||0)+signe*lr*vite,-6,8);M.n[k]=(M.n[k]||0)+1;MS.w[k]=borne((MS.w[k]||0)+signe*lr*2,-6,8)}
 MS.serie.push(signe>0?1:-1);if(MS.serie.length>6)MS.serie.shift();sauver()}
function nouvelleSemaine(){const id=new Date().toISOString().slice(0,10);if(M.semaine===id)return;M.semaine=id;for(const k in M.w)M.w[k]=Math.round(M.w[k]*0.9*100)/100;sauver()}
function phaseCourante(){if(MS.phase!==S.phaseIndex){MS={w:{},serie:[],phase:S.phaseIndex}}}
/* score de plaisir */
function score(r,bonusPop){const f=traits(r);if(!f.length)return 0;const tot=Object.values(M.n).reduce((a,b)=>a+b,0);
 let s=0,ex=0;for(const k of f){s+=(M.w[k]||0)+1.5*(MS.w[k]||0);ex+=1/Math.sqrt(1+(M.n[k]||0))}
 s=3*Math.tanh(s/3);   /* plafonné : un goût appris ne doit pas tout écraser */const pop=Number(r[11]&&r[11].populaire||0);s+=0.6*pop/100+(bonusPop&&pop>=70?1:0);
 s+=(tot<40?0.35:tot<150?0.2:0.08)*ex/f.length;
 try{if(S.lovedHit&&S.lovedHit.has(r))s+=0.8}catch(e){}
 return s}
/* ressemblance entre deux plats (0 à 1+) */
const POIDS={p:0.4,f:0.25,t:0.2,c:0.15,s:0.1};
function ressemble(a,b){if(a===b)return 2;const A=traits(a),B=new Set(traits(b));let s=0;for(const k of A){const g=k.split(':')[0];if(POIDS[g]&&!k.endsWith(':aucun')&&B.has(k))s+=POIDS[g]}
 const ta=new Set(N(a[1]).split(/[^a-z0-9]+/).filter(w=>w.length>3)),tb=N(b[1]).split(/[^a-z0-9]+/).filter(w=>w.length>3);const com=tb.filter(w=>ta.has(w)).length;
 return s+0.3*com/Math.max(1,Math.min(ta.size,tb.length))}
/* lassitude cumulée face aux repas déjà gardés cette semaine : même protéine, même féculent, titre presque pareil */
function lassitude(a,b){const A=traits(a),B=new Set(traits(b));const meme=g=>A.some(k=>k.startsWith(g+':')&&!k.endsWith(':aucun')&&B.has(k));
 const ta=new Set(N(a[1]).split(/[^a-z0-9]+/).filter(w=>w.length>3)),tb=N(b[1]).split(/[^a-z0-9]+/).filter(w=>w.length>3),com=tb.filter(w=>ta.has(w)).length/Math.max(1,Math.min(ta.size,tb.length));
 return (meme('p')?0.55:0)+(meme('f')?0.65:0)+(meme('t')?0.2:0)+(com>=0.5?0.9:com*0.6)}
function deja(){return (S.saved||[]).filter(x=>x.type==='meal').map(x=>S.recipes[x.id]).filter(Boolean)}
/* choisir parmi des candidats (indices dans L) : plaisir − ressemblance aux cartes récentes et aux repas gardés */
function choisir(L,cands,recents,bonusPop){phaseCourante();if(!cands.length)return 0;const garde=deja().slice(-8),G=new Set(garde),R=(recents||[]).slice(-4).filter(x=>!G.has(x)),c0=cands[0],cN=Math.max(1,cands[cands.length-1]-c0);
 let refusSuite=0;for(let q=MS.serie.length-1;q>=0&&MS.serie[q]<0;q--)refusSuite++;
 const rafale=refusSuite>=3,lambda=1/(1+0.5*refusSuite);   /* beaucoup de « non » d'affilée : on revient vers ce qu'elle aime, la variété attend */
 let best=cands[0],bs=-1e9;
 const recent=new Set((M.gardes||[]).slice(-30));
 for(const j of cands){const r=L[j];let s=score(r,bonusPop)+1.2*(1-(j-c0)/cN),pen=0;   /* le rangement de base (goûts déclarés, profil) reste un a priori */for(const x of R)pen+=0.6*ressemble(r,x);let pg=0;for(const x of garde)pg+=lassitude(r,x);
  const aime=Math.max(0,...traits(r).map(k=>(M.w[k]||0)+(MS.w[k]||0)));   /* un trait très aimé est moins pénalisé : on varie autour de ce qu'on aime */
  s-=pen/(1+0.15*aime)+pg*lambda;
  if(recent.has(r[1]))s-=1.0;   /* déjà gardé ces 2-3 dernières semaines : on laisse la place à autre chose */
  if(rafale)s+=0.6*Number(r[11]&&r[11].populaire||0)/100;
  if(s>bs){bs=s;best=j}}
 return best}
/* apprentissage : nouveaux plats gardés (+1) et refus (−0,7) */
let vus=S.saved?S.saved.length:0;
/* apprentissage par les plats VRAIMENT cuisinés (historique) : cuisiné = +1,2 ; puis la note compte : 😋 +1 · 🙂 +0,3 · 😕 −1,2.
   M.hv garde ce qui a déjà été compté (synchronisé avec le compte, donc pas de double comptage d'un appareil à l'autre). */
const VAL={2:1,1:0.3,'-1':-1.2};
function apprendreHist(){const H=S.hist||[];if(!H.length)return;M.hv=M.hv||{};let ch=false;
 for(const x of H.slice(0,40)){const k=(x.t||'')+'|'+(x.d||'');const r=S.recipes[x.id]&&S.recipes[x.id][1]===x.t?S.recipes[x.id]:S.recipes.find(y=>y&&y[1]===x.t);if(!r)continue;
  const n=x.note==null||x.note==='skip'||x.note===0?'0':String(x.note),av=M.hv[k];
  if(av===undefined){apprendre(r,1.2);if(VAL[n])apprendre(r,VAL[n]);M.hv[k]=n;ch=true}
  else if(av!==n){const d=(VAL[n]||0)-(VAL[av]||0);if(d)apprendre(r,d);M.hv[k]=n;ch=true}}
 if(ch){const K=Object.keys(M.hv);if(K.length>200)for(const k of K.slice(0,K.length-200))delete M.hv[k];sauver()}}
const render0=root.render;root.render=function(){try{apprendreHist()}catch(e){}try{const L=S.saved||[];if(L.length<vus)vus=L.length;if(L.length>vus){for(const x of L.slice(vus)){const r=S.recipes[x.id];if(r&&x.type==='meal'){apprendre(r,1);M.gardes=(M.gardes||[]).concat([r[1]]).slice(-30);sauver()}}vus=L.length}}catch(e){}return render0.apply(this,arguments)};
if(typeof root.refuseSimilar==='function'){const rf=root.refuseSimilar;root.refuseSimilar=function(r){try{const p=S.phases&&S.phases[S.phaseIndex];if(!p||p.type==='meal'){phaseCourante();apprendre(r,-0.6)}}catch(e){}return rf.apply(this,arguments)}}
if(typeof root.startWeek==='function'){const sw=root.startWeek;root.startWeek=function(){try{nouvelleSemaine();MS={w:{},serie:[],phase:-1}}catch(e){}return sw.apply(this,arguments)}}
/* pré-sélection : sur un grand paquet, on ramène devant les ~150 plats les mieux notés + 50 dans l'ordre de base (découverte) */
function preselection(L,garder){if(!Array.isArray(L)||L.length<=220)return [L,[]];const n=L.length,sc=L.map((r,i)=>[score(r)+1.2*(1-i/n),i]).sort((a,b)=>b[0]-a[0]);
 const pris=new Set(sc.slice(0,150).map(x=>x[1]));for(let i=0;i<n&&pris.size<200;i++)pris.add(i);
 const devant=[],derriere=[];L.forEach((r,i)=>(pris.has(i)?devant:derriere).push(r));return [devant,derriere]}
function pousser(k,d){M.w[k]=borne((M.w[k]||0)+d,-6,8);MS.w[k]=borne((MS.w[k]||0)+d,-6,8);sauver()}   /* demande explicite à Daily : « plus de poisson » */
root.SRGout={pousser,traits,score,choisir,preselection,ressemble,memoire:()=>M,moment:()=>MS,_apprendre:apprendre,_reset:()=>{M={w:{},n:{},semaine:''};MS={w:{},serie:[],phase:-1};sauver()}};
})(window);
