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
/* 7.2.0 : RÉGLAGES VERSIONNÉS (data/moteur.json). Chaque réglage a sa valeur par défaut ici : sans le fichier (hors connexion), le moteur
   tourne exactement comme avant. Revenir à une version précédente = remettre l'ancien data/moteur.json (voir tools/moteur/LISEZ-MOI.md). */
let CFG={version:'gout-7.2.0',parametres:{}};
const PRM=(k,d)=>{const v=CFG.parametres&&CFG.parametres[k];return typeof v==='number'&&isFinite(v)?v:d};
try{fetch('./data/moteur.json?v=7340').then(x=>x.json()).then(j=>{if(j&&j.version)CFG=j}).catch(()=>{})}catch(e){}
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
/* 7.3.0 : CARACTÉRISTIQUES (g:) — pourquoi un plat plaît, au-delà de sa protéine ou de son féculent : croustillant, fondant, crémeux,
   croquant, fromagé, acidulé, fumé, copieux, léger, réconfortant. Lues dans le titre et les ingrédients, et dans les étiquettes
   d'envie calculées par le Desire Engine du PC (data/desire.json, confiance ≥ 6/10). Elles apprennent moitié moins vite que les
   traits principaux et ne touchent ni les zones, ni la ressemblance, ni le goût collectif : elles servent à retrouver, dans des plats
   jamais vus, ce qu'une famille aime. */
const CARAC=[   /* [nom, motif, où chercher] : « titre » = titre et étiquettes seulement (la chapelure d'une boulette ne la rend pas croustillante) */
 ['croustillant',/pane|croustill|\bfrit|beignet|tempura|nugget|croute|gratin|crumble|cordon bleu|panko|schnitzel|milanaise|fish and chips|tempura/,'titre'],
 ['fondant',/raclette|tartiflette|fondu|confit|mijot|braise|fondant|cocotte|bourguignon|carbonnade|stoofvlees|daube|blanquette/,'titre'],
 ['cremeux',/creme|bechamel|risotto|puree|veloute|carbonara|mascarpone|lait de coco|ricotta|fromage frais/,'tout'],
 ['croquant',/crudite|concombre|radis|noix|amande|cacahuete|cajou|graines de sesame|chou rouge|pousses|celeri branche/,'tout'],
 ['fromage',/fromage|emmental|gruyere|comte|parmesan|mozzarella|cheddar|raclette|reblochon|chevre|feta|roquefort|camembert|ricotta|mascarpone/,'tout'],
 ['acidule',/citron|vinaigre|cornichon|capre|tamarin|pickles|aigre/,'titre'],['fume',/fume|lardon|bacon|chorizo|barbecue|bbq/,'tout']];
const DESIRE_G={rich:'copieux',hearty:'copieux',light:'leger',comforting:'reconfort',indulgent:'reconfort',melting:'fondant',creamy:'cremeux',crispy:'croustillant',crunchy:'croquant',cheesy:'fromage',tangy:'acidule',smoky:'fume'};
let DES={};
let CACHE=new WeakMap();
try{fetch('./data/desire.json?v=6910').then(x=>x.json()).then(j=>{if(j&&j.p){DES=j.p;CACHE=new WeakMap()}}).catch(()=>{})}catch(e){}
const Ascii=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe');
function caracteristiques(r,ing){const ti=Ascii(r[1]+' '+r[3]),t=ti+' '+Ascii(ing),g=new Set();for(const[n,re,ou]of CARAC)if(re.test(ou==='titre'?ti:t))g.add(n);
 for(const x of String(DES[r[1]]||'').split(' ')){const[k,c]=x.split(':');if(DESIRE_G[k]&&Number(c)>=6)g.add(DESIRE_G[k])}
 return [...g].slice(0,4).map(n=>'g:'+n)}
function traits(r){if(!r)return[];let f=CACHE.get(r);if(f)return f;
 const ing=String(r[4]||'').split('|').map(x=>x.split(';')[0]).join(' '),t=N(r[1]+' '+r[3]+' '+ing),titre=N(r[1]);f=[];
 for(const [k,L] of TRAITS){const hit=L.filter(([n,re])=>re.test(k==='p'||k==='f'?titre+' '+N(ing):t));(hit.length?hit.slice(0,2):[['aucun']]).forEach(([n])=>f.push(k+':'+n))}
 const mn=Number(r[2])||30;f.push('d:'+(mn<=20?'rapide':mn<=40?'moyen':'long'));
 const kc=Number(r[7])||0;if(kc)f.push('k:'+(kc<450?'leger':kc<700?'normal':'copieux'));
 try{if(root.SREnvies)root.SREnvies.familles(r).slice(0,2).forEach(e=>f.push('e:'+e))}catch(e){}
 const m=r[11]||{};if(m.compose)f.push('x:'+(m.famille==='pane'?'assiette_panee':'plat_sauce'));if(m.source==='livre')f.push('x:livre');
 try{for(const k of caracteristiques(r,ing))f.push(k)}catch(e){}
 CACHE.set(r,f);return f}
/* mémoire */
let M={w:{},n:{},semaine:''};try{M=Object.assign(M,JSON.parse(root.localStorage.getItem(LS)||'{}'))}catch(e){}
let MS={w:{},serie:[],phase:-1};   /* mémoire du moment */
const sauver=()=>{try{root.localStorage.setItem(LS,JSON.stringify(M))}catch(e){}};
const borne=(x,a,b)=>Math.max(a,Math.min(b,x));
function apprendre(r,signe){const f=traits(r).filter(k=>!/^[dk]:|:aucun$/.test(k));   /* on n'apprend que les traits qui distinguent un plat */if(!f.length)return;const nb=f.filter(k=>!k.startsWith('g:')).length||1,lr=1/Math.sqrt(nb),tot=Object.values(M.n).reduce((a,b)=>a+b,0),vite=tot<60?1.6:1;
 for(const k of f){const fg=k.startsWith('g:')?PRM('poids_caracteristiques',0):1,w0=M.w[k]||0;M.w[k]=borne(w0+signe*lr*vite*fg,-6,8);M.n[k]=(M.n[k]||0)+1;if(apprendre.jeu){M.jd=M.jd||{};M.jd[k]=(M.jd[k]||0)+M.w[k]-w0;M.jn=M.jn||{};M.jn[k]=(M.jn[k]||0)+1}   /* 6.12.12 : part du jeu, pour pouvoir l'effacer */MS.w[k]=borne((MS.w[k]||0)+signe*lr*2*fg,-6,8)}
 if(!apprendre.silencieux){MS.serie.push(signe>0?1:-1);if(MS.serie.length>6)MS.serie.shift()}sauver()}
function nouvelleSemaine(){const id=new Date().toISOString().slice(0,10);if(M.semaine===id)return;M.semaine=id;const o=PRM('oubli_semaine',0.9);for(const k in M.w)M.w[k]=Math.round(M.w[k]*o*100)/100;sauver()}
function phaseCourante(){if(MS.phase!==S.phaseIndex){MS={w:{},serie:[],phase:S.phaseIndex}}}
/* ---------- ZONES VERTE / ORANGE / ROUGE ----------
   On compte, pour chaque trait (poisson, sauce crème, pané…), combien de fois il a été gardé ou refusé,
   et pareil pour chaque PAIRE de traits (ex. poisson + sauce crème) : c'est là qu'on trouve les corrélations
   (« le poisson oui, la crème oui, mais le poisson à la crème non »).
   Taux lissé = (oui+1)/(oui+non+2) ; il faut au moins 3 décisions pour classer. ≥ 62 % vert, ≤ 38 % rouge, sinon orange. */
const PRINC=/^[pftsc]:/;
function compterOuiNon(f,oui,d){d=d||1;M.co=M.co||{};M.pc=M.pc||{};const c=oui?'o':'n';
 for(const k of f){const x=(M.co[k]=M.co[k]||{o:0,n:0});x[c]=Math.max(0,x[c]+d)}
 const g=f.filter(k=>PRINC.test(k)).sort();for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){if(g[i].split(':')[0]===g[j].split(':')[0])continue;const k=g[i]+'&'+g[j];const x=(M.pc[k]=M.pc[k]||{o:0,n:0});x[c]=Math.max(0,x[c]+d)}
 const K=Object.keys(M.pc);if(K.length>600){K.sort((a,b)=>(M.pc[a].o+M.pc[a].n)-(M.pc[b].o+M.pc[b].n)).slice(0,K.length-500).forEach(k=>delete M.pc[k])}}
const taux=x=>x?(x.o+1)/(x.o+x.n+2):0.5,total=x=>x?x.o+x.n:0;
const zoneDe=x=>total(x)<3?null:taux(x)>=0.62?'vert':taux(x)<=0.38?'rouge':'orange';
/* une paire est « parlante » si son taux s'écarte nettement de ce que ses deux traits laissent attendre */
function correlation(k){const x=(M.pc||{})[k];if(total(x)<3)return 0;const[a,b]=k.split('&'),att=(taux((M.co||{})[a])+taux((M.co||{})[b]))/2;const d=taux(x)-att;return Math.abs(d)>=0.2?d:0}
function bonusZones(r){const f=traits(r),co=M.co||{};let z=0;
 /* le goût de chaque trait seul est déjà dans les poids (M.w) : ici, seulement ce que l'addition ne voit pas, les combinaisons */
 const g=f.filter(k=>PRINC.test(k)).sort();for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const k=g[i]+'&'+g[j],d=correlation(k);if(!d)continue;const conf=Math.min(1,total(M.pc[k])/6),zp=zoneDe(M.pc[k]);
  z+=3*d*conf+(d<0&&zp==='rouge'?-2*conf:d>0&&zp==='vert'?0.8*conf:0);
  if(d<0&&zp==='rouge')z-=conf*(Math.max(0,M.w[g[i]]||0)+Math.max(0,M.w[g[j]]||0))}   /* combinaison refusée : on retire aussi le bonus que ses deux traits apportent seuls */   /* une combinaison clairement refusée passe avant le goût de chaque ingrédient seul */
 return borne(z,-3.5,1.8)}
/* ---------- PROFIL TYPE (goût collectif anonyme, servi par le serveur) ----------
   Pour un nouvel utilisateur, on part de ce que les gens aiment en général (traits, paires, plats) ;
   plus la personne swipe, plus SES goûts prennent le dessus (le profil type s'efface trait par trait). */
let PT=null,PTlu=0;
/* 6.12.7 : tant que le serveur a peu de données, on part du profil moyen franco-belge (data/profil-moyen.json), additionné au profil type */
let SEED=null;try{fetch('./data/profil-moyen.json?v=7111').then(x=>x.json()).then(j=>{SEED=j;root.SRProfilMoyen=j;PTlu=0;communaute()}).catch(()=>{})}catch(e){}
/* 6.12.9 : les vraies réponses du jeu « Entraîne Daily » (agrégées sur le serveur, 5 personnes au moins par aliment) corrigent
   le taux estimé : taux = (estimation × 10 + aimé) / (10 + aimé + pas aimé). Gardé un jour sur le téléphone (hors connexion). */
function melanger(G){const I=SEED&&SEED.ingredients;if(!I||!G)return;SEED.mesure=G;if(!(SEED.regles&&SEED.regles.appliquer_communaute))return;   /* décision de Jérémy (09/12) : on reste sur le profil de base pour l'instant, les mesures sont seulement affichées */
 for(const[i,v]of Object.entries(G)){const a=+v[0]||0,n=+v[1]||0,t=I[i]!=null?I[i]:0.8;I[i]=Math.round(((t*10+a)/(10+a+n))*100)/100;SEED.mesure[i]=v}}
function communaute(){const K='deliswipe_gouts_ing';try{const c=JSON.parse(root.localStorage.getItem(K)||'null');if(c&&Date.now()-c.t<864e5){melanger(c.g);return}}catch(e){}
 try{const PUB='sb_publishable_m7z5qaPnCa9Zj-JHiomJrQ_W7cIfKuq';fetch('https://vpgmogaauycrozgitxnw.supabase.co/rest/v1/rpc/gouts_ingredients',{method:'POST',headers:{apikey:PUB,Authorization:'Bearer '+PUB,'Content-Type':'application/json'},body:'{}'})
  .then(r=>r.ok?r.json():null).then(g=>{if(g&&typeof g==='object'){melanger(g);try{root.localStorage.setItem(K,JSON.stringify({t:Date.now(),g}))}catch(e){}}}).catch(()=>{})}catch(e){}}
function profilType(){if(Date.now()-PTlu>60000){PTlu=Date.now();let srv=null;try{srv=root.SRCollectif?root.SRCollectif.profil():null}catch(e){srv=null}
  if(SEED&&SEED.traits){const T={};for(const[k,v]of Object.entries(SEED.traits))T[k]=v.slice();if(srv&&srv.traits)for(const[k,v]of Object.entries(srv.traits)){const x=T[k]||[0,0];T[k]=[x[0]+(v[0]||0),x[1]+(v[1]||0)]}PT=Object.assign({},srv||{},{traits:T})}else PT=srv}
 return PT}
/* 6.12.7 : DÉCOUVERTE — les premiers swipes passent par des plats repères (data/profil-moyen.json), une grande famille à la fois
   (belge mijoté, brasserie, italien, mer, oriental, asiatique, végétarien…). Ensuite, le moteur approfondit les familles gardées. */
let REPK=null;
function reperes(){const L=SEED&&SEED.reperes;if(!L||!L.length)return null;const O=(typeof ORIG!=='undefined'&&ORIG)||S.recipes;
 if(!REPK){REPK=[];for(const x of L){let k=x.n+20;if(!O[k]||O[k][1]!==x.titre)k=O.findIndex(r=>r&&r[1]===x.titre);if(k>=0)REPK.push([k,x])}}
 const m=new Map();for(const[k,x]of REPK)if(S.recipes[k])m.set(S.recipes[k],x);return m}
function enDecouverte(){const R=(SEED&&SEED.regles)||{};return Object.keys(M.ep||{}).length<(R.decouverte_max||12)}
function famillesVues(){const L=(SEED&&SEED.reperes)||[],E=M.ep||{},v=new Set();for(const x of L)if(E[x.titre])v.add(x.famille);return v}
function bonusProfilType(r){const P=profilType();if(!P||!P.traits)return 0;const T=P.traits,f=traits(r).filter(k=>PRINC.test(k)&&!/:aucun$/.test(k)).sort();let z=0;
 const val=(k,mien)=>{const x=T[k];if(!x)return 0;const o=x[0],n=x[1],tot=o+n,rate=(o+2)/(tot+4);return (rate-0.5)*3*Math.min(1,tot/30)/(1+mien/4)};
 for(const k of f)z+=val(k,(M.n[k]||0));
 for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){const k=f[i]+'&'+f[j];if(T[k])z+=1.5*val(k,total((M.pc||{})[k]))}
 const R=P.recettes&&P.recettes[r[1]];if(R){const o=R[0]+R[3],n=R[1],tot=o+n;if(tot>=3)z+=(((o+1)/(tot+2))-0.5)*1.6*Math.min(1,tot/20)}
 return borne(z,-1.5,1.5)}
/* 7.4.0 : INTELLIGENCE COLLECTIVE — « les familles qui gardent X gardent aussi Y » (calcul de nuit du serveur, js/collectif.js).
   Un plat associé aux plats que CETTE famille a gardés ces dernières semaines gagne un peu (force = lift, confiance = nombre de familles).
   Plafonné (±1 avant le poids) : le collectif oriente, les goûts de la famille décident. Éteint si poids_collectif = 0 ou sans données. */
let ASSO={k:'',m:null};
function bonusCollectif(r){const w=PRM('poids_collectif',0);if(!w||!r||!r[1])return 0;const G=M.gardes||[];if(!G.length)return 0;
 let A=null;try{A=root.SRCollectif&&root.SRCollectif.associations&&root.SRCollectif.associations()}catch(e){A=null}
 const P=A&&A.paires;if(!P)return 0;const cle=G.length+'|'+G[G.length-1]+'|'+(A._recu||A.maj||'');
 if(ASSO.k!==cle){const m=new Map();for(const g of new Set(G.slice(-30))){for(const x of (P[g]||[])){const[t,l,c]=x;if(G.includes(t))continue;m.set(t,(m.get(t)||0)+Math.log(Number(l)||1)*Math.min(1,(Number(c)||0)/10))}}ASSO={k:cle,m}}
 const z=ASSO.m.get(r[1])||0;return w*borne(z,-1,1)}
/* score de plaisir */
function score(r,bonusPop){const f=traits(r);if(!f.length)return 0;const tot=Object.values(M.n).reduce((a,b)=>a+b,0);
 let s=0,ex=0,ne=0;const gOn=PRM('poids_caracteristiques',0)>0;for(const k of f){if(!gOn&&k.startsWith('g:'))continue;s+=(M.w[k]||0)+PRM('poids_moment',1.5)*(MS.w[k]||0);if(!k.startsWith('g:')){ex+=1/Math.sqrt(1+(M.n[k]||0));ne++}}
 const pl=PRM('plafond_gout',3);s=pl*Math.tanh(s/pl);   /* plafonné : un goût appris ne doit pas tout écraser */const pop=Number(r[11]&&r[11].populaire||0);s+=PRM('poids_populaire',0.6)*pop/100+(bonusPop&&pop>=70?1:0);
 s+=(tot<40?0.35:tot<150?0.2:0.08)*ex/Math.max(1,ne);
 try{if(S.lovedHit&&S.lovedHit.has(r))s+=0.8}catch(e){}
 s+=bonusZones(r)+bonusProfilType(r)+bonusCollectif(r);
 /* 6.17.0 : flexitarien = peu de viande rouge : bœuf, veau, agneau reculent nettement (sans être interdits) */try{if(S.profile&&S.profile.diet==='flexitarien'&&f.some(k=>k==='p:boeuf'||k==='p:veau'||k==='p:agneau'))s-=1.6}catch(e){}
 /* 6.19.3 : femme enceinte = vigilance listeria automatique : les plats à risque reculent nettement (sans être interdits) */try{if(typeof root.listeriaItems==='function'&&root.listeriaItems(r).length)s-=1.8}catch(e){}
 return s}
/* 7.2.0 : PRÉVOIR PUIS VÉRIFIER. Avant chaque oui/non, Daily note sa prévision : chance que le plat soit gardé (p, de 0 à 1),
   son score brut (s) et si la carte était une découverte (d = plat jamais vu dont la protéine ou la cuisine est encore peu connue).
   Le journal anonyme l'envoie avec le geste ; le bilan admin compare prévisions et gestes réels, par version du moteur.
   Rien ne change à l'écran ni dans le choix des cartes. */
/* 7.3.0 : découverte = plat jamais vu qui apporte au moins un trait encore peu connu de la famille (vu moins de 3 fois) :
   protéine, féculent, cuisson ou cuisine du monde. Les caractéristiques (croustillant…) servent à choisir la bonne découverte. */
function decouverte(r){if(!r||!r[1]||(M.ep&&M.ep[r[1]]))return 0;return traits(r).some(k=>/^[pftc]:/.test(k)&&!/:aucun$/.test(k)&&(M.n[k]||0)<3)?1:0}
function prevoir(r){const s=score(r),a=PRM('calibration_a',1),b=PRM('calibration_b',-1.75);return{s:Math.round(s*100)/100,p:Math.round(1000/(1+Math.exp(-(a*s+b))))/1000,d:decouverte(r)}}
const PREV={};   /* dernière prévision par plat, prise AVANT l'apprentissage du geste */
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
 let REP=null,VUES=null;if(enDecouverte()){REP=reperes();if(REP&&REP.size){VUES=famillesVues();for(const x of (recents||[])){const q=REP.get(x);if(q)VUES.add(q.famille)}}else REP=null}
 const BREP=((SEED&&SEED.regles)||{}).bonus_repere||4;
 /* 7.3.0 : DÉCOUVERTE ~3 CARTES SUR 10 (décision de Jérémy, 12/12/2026), invisible : aucun badge. On compte les découvertes dans les
    cartes déjà montrées de cette série et dans celles déjà rangées devant ; s'il en manque, la meilleure découverte (selon les goûts
    appris, caractéristiques comprises) passe devant ; s'il y en a assez, les plats familiers reprennent la main. Pas pendant une série de refus. */
 const QD=PRM('part_decouverte',0),fen=(recents||[]).slice(-9),dRec=fen.filter(x=>decouverte(x)).length;
 const vus0=Math.min(MS.nv||0,10),nDec=dRec+Math.round((MS.nd||0)*vus0/Math.max(1,MS.nv||0)),nTot=fen.length+vus0;
 const veutDec=QD>0&&!rafale&&nDec<QD*(nTot+1),tropDec=QD>0&&!rafale&&!veutDec;   /* chaque place est soit « découverte », soit « familière » */
 for(const j of cands){const r=L[j];let s=score(r,bonusPop)+PRM('poids_rang',1.2)*(1-(j-c0)/cN),pen=0;   /* le rangement de base (goûts déclarés, profil) reste un a priori */for(const x of R)pen+=PRM('penalite_cartes_recentes',0.6)*ressemble(r,x);let pg=0;for(const x of garde)pg+=lassitude(r,x);
  const aime=Math.max(0,...traits(r).map(k=>(M.w[k]||0)+(MS.w[k]||0)));   /* un trait très aimé est moins pénalisé : on varie autour de ce qu'on aime */
  s-=pen/(1+0.15*aime)+pg*lambda;
  if(recent.has(r[1]))s-=PRM('penalite_deja_garde',1.0);   /* déjà gardé ces 2-3 dernières semaines : on laisse la place à autre chose */
  if(rafale)s+=0.6*Number(r[11]&&r[11].populaire||0)/100;
  if(REP){const q=REP.get(r);if(q&&!VUES.has(q.famille))s+=BREP}
  else if(veutDec||tropDec){const d=decouverte(r);if(d&&veutDec)s+=PRM('bonus_decouverte',2.5);else if(d&&tropDec)s-=PRM('malus_decouverte',2.5)}
  if(s>bs){bs=s;best=j}}
 return best}
/* apprentissage : nouveaux plats gardés (+1) et refus (−0,7) */
let vus=S.saved?S.saved.length:0;
/* ---------- ÉPISODES (6.8.1) : un plat = UNE observation sur 10 jours ----------
   Tous les gestes sur un même plat pendant 10 jours (gardé, refusé, cuisiné, noté) forment un seul épisode :
   on garde l'issue la plus forte, on n'additionne pas. Avant, un plat gardé puis cuisiné comptait 2 fois (et 3 avec les zones).
   Valeurs : refusé −0,6 · gardé +1 · cuisiné +2 · cuisiné 😋 +3 · cuisiné 🙂 +2,3 · cuisiné 😕 −1,2.
   Une fois cuisiné, un swipe sur le même plat ne change plus l'épisode (refuser un plat qu'on vient de manger = lassitude, pas un goût). */
const FEN=10*864e5;
function distinctifs(r){return traits(r).filter(k=>!/^[dk]:|:aucun$/.test(k))}
function episode(r,v,etape,swipe){if(!r||!r[1])return;M.ep=M.ep||{};const k=r[1],now=Date.now();let e=M.ep[k];
 if(e&&now-e.t>FEN)e=null;
 if(e&&e.etape==='cuisine'&&etape!=='cuisine')return;   /* déjà cuisiné : le swipe ne compte plus */
 const prev=e?e.v:0,d=v-prev;apprendre.silencieux=!swipe;apprendre.jeu=etape==='jeu';if(Math.abs(d)>1e-9)apprendre(r,d);apprendre.silencieux=false;apprendre.jeu=false;
 const f=distinctifs(r);if(f.length){const avant=e?(prev>0):null,apres=v>0;
  if(avant===null)compterOuiNon(f,apres,1);else if(avant!==apres){compterOuiNon(f,avant,-1);compterOuiNon(f,apres,1)}}
 M.ep[k]={t:e?e.t:now,v,etape};const K=Object.keys(M.ep);if(K.length>400){K.sort((a,b)=>M.ep[a].t-M.ep[b].t).slice(0,K.length-400).forEach(x=>delete M.ep[x])}sauver();
 try{if(root.SRPredit)root.SRPredit.geste(r,v,etape)}catch(e){}   /* 6.9.1 : Daily Prédit (mode ombre) */
}
/* plats cuisinés (historique) : chaque ligne d'historique a sa valeur ; une note changée plus tard corrige l'épisode */
const VCUIS={'0':2,'2':3,'1':2.3,'-1':-1.2};
function apprendreHist(){const H=S.hist||[];if(!H.length)return;M.hv=M.hv||{};let ch=false;
 for(const x of H.slice(0,40)){const k=(x.t||'')+'|'+(x.d||'');const r=S.recipes[x.id]&&S.recipes[x.id][1]===x.t?S.recipes[x.id]:S.recipes.find(y=>y&&y[1]===x.t);if(!r)continue;
  const n=x.note==null||x.note==='skip'||x.note===0?'0':String(x.note);if(M.hv[k]===n)continue;
  const v=VCUIS[n]!==undefined?VCUIS[n]:2;const e=M.ep&&M.ep[r[1]];
  if(M.hv[k]!==undefined&&!(e&&e.etape==='cuisine')){   /* note changée après la fin de l'épisode : on corrige seulement l'écart */
   const d=v-(VCUIS[M.hv[k]]!==undefined?VCUIS[M.hv[k]]:2);apprendre.silencieux=true;if(d)apprendre(r,d);apprendre.silencieux=false}
  else episode(r,v,'cuisine',false);
  M.hv[k]=n;ch=true}
 if(ch){const K=Object.keys(M.hv);if(K.length>200)for(const k of K.slice(0,K.length-200))delete M.hv[k];sauver()}}
/* 6.12.8 : VITESSE DE SWIPE — un geste net compte plus, une longue hésitation moins (tout reste sur le téléphone).
   < 1,5 s : ×1,3 (décision évidente) · 1,5 à 8 s : ×1 · > 8 s : ×0,7 (hésitation). Fiche ouverte avant de décider : ×1 (on lisait).
   Au-delà de 60 s, l'app a sans doute été laissée ouverte : pas de mesure. */
let CARTE={k:null,t:0,fiche:false};const VIT={};
function vitesse(dt,fiche){if(fiche||!(dt>0)||dt>60000)return 1;return dt<1500?1.3:dt>8000?0.7:1}
function suivreCarte(){if(S.view!=='swipe'||!Array.isArray(S.deck))return;const r=S.deck[S.deckIndex];if(!r)return;if(r[1]!==CARTE.k)CARTE={k:r[1],t:Date.now(),fiche:false};if(S.modal!=null)CARTE.fiche=true}
try{const app0=root.document.getElementById('app');if(app0)app0.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.dataset||b.dataset.swipe===undefined)return;
 const r=S.deck&&S.deck[S.deckIndex];try{if(r&&r[1]){PREV[r[1]]=prevoir(r);phaseCourante();MS.nv=(MS.nv||0)+1;if(PREV[r[1]].d)MS.nd=(MS.nd||0)+1}}catch(er){}if(r&&r[1]===CARTE.k){VIT[r[1]]=vitesse(Date.now()-CARTE.t,CARTE.fiche);M.vit=M.vit||{n:0,eclair:0,hesite:0};M.vit.n++;if(VIT[r[1]]>1)M.vit.eclair++;if(VIT[r[1]]<1)M.vit.hesite++}},true)}catch(e){}
/* 6.14.3 : on apprend aussi des petits-déj, collations, entrées, desserts et soupes (poids moitié moindre que les repas) */
const APPRIS=['meal','petit_dejeuner','collation','entree','dessert','potage'];
const facteur=r=>{const f=VIT[r&&r[1]]||1;if(r)delete VIT[r[1]];return f};
const render0=root.render;root.render=function(){try{suivreCarte()}catch(e){}try{apprendreHist()}catch(e){}try{const L=S.saved||[];if(L.length<vus)vus=L.length;if(L.length>vus){for(const x of L.slice(vus)){const r=S.recipes[x.id];if(r&&APPRIS.includes(x.type)){episode(r,(x.type==='meal'?1:0.5)*facteur(r),'swipe',true);M.gardes=(M.gardes||[]).concat([r[1]]).slice(-30);sauver()}}vus=L.length}}catch(e){}return render0.apply(this,arguments)};
if(typeof root.refuseSimilar==='function'){const rf=root.refuseSimilar;root.refuseSimilar=function(r){try{const p=S.phases&&S.phases[S.phaseIndex];if(!p||APPRIS.includes(p.type)){phaseCourante();episode(r,-0.6*(!p||p.type==='meal'?1:0.5)*facteur(r),'swipe',true)}}catch(e){}return rf.apply(this,arguments)}}
/* 6.12.7 : en découverte, le paquet commence par les plats repères encore jamais vus, une famille chacun */
if(typeof root.phasePool==='function'){const pp=root.phasePool;root.phasePool=function(p){const a=pp.apply(this,arguments);
 try{if(!Array.isArray(a)||!p||p.type!=='meal'||!enDecouverte())return a;const REP=reperes();if(!REP||!REP.size)return a;
  const vues=famillesVues(),dans=new Map(),pris=[];for(const r of a){const q=REP.get(r);if(q)dans.set(q.titre,r)}
  for(const x of SEED.reperes){if(vues.has(x.famille))continue;const r=dans.get(x.titre);if(r){pris.push(r);vues.add(x.famille)}}   /* le plat principal d'une famille d'abord, sa version rapide s'il ne passe pas (temps, matériel…) */
  const n=Math.max(0,(((SEED&&SEED.regles)||{}).decouverte_max||12)-Object.keys(M.ep||{}).length);if(!pris.length||!n)return a;
  const devant=pris.slice(0,n),D=new Set(devant);return devant.concat(a.filter(r=>!D.has(r)))}catch(e){return a}}}
if(typeof root.startWeek==='function'){const sw=root.startWeek;root.startWeek=function(){try{nouvelleSemaine();MS={w:{},serie:[],phase:-1}}catch(e){}return sw.apply(this,arguments)}}
/* pré-sélection : sur un grand paquet, on ramène devant les ~150 plats les mieux notés + 50 dans l'ordre de base (découverte) */
function preselection(L,garder){if(!Array.isArray(L)||L.length<=220)return [L,[]];const n=L.length,sc=L.map((r,i)=>[score(r)+1.2*(1-i/n),i]).sort((a,b)=>b[0]-a[0]);
 const pris=new Set(sc.slice(0,150).map(x=>x[1]));for(let i=0;i<n&&pris.size<200;i++)pris.add(i);
 const devant=[],derriere=[];L.forEach((r,i)=>(pris.has(i)?devant:derriere).push(r));return [devant,derriere]}
function pousser(k,d){M.w[k]=borne((M.w[k]||0)+d,-6,8);MS.w[k]=borne((MS.w[k]||0)+d,-6,8);sauver()}   /* demande explicite à Daily : « plus de poisson » */
/* 6.12.12 : « Réinitialiser le jeu » : on retire ce que les plats swipés en jouant avaient appris. */
function oublierJeu(){const E=M.ep||{};for(const k of Object.keys(E)){const e=E[k];if(e.etape!=='jeu')continue;const r=S.recipes.find(y=>y&&y[1]===k);
  if(r){const f=distinctifs(r);if(f.length)compterOuiNon(f,e.v>0,-1)}delete E[k]}
 for(const k in (M.jd||{}))M.w[k]=Math.round(((M.w[k]||0)-M.jd[k])*1e6)/1e6;for(const k in (M.jn||{})){M.n[k]=Math.max(0,(M.n[k]||0)-M.jn[k]);if(!M.n[k])delete M.n[k]}delete M.jd;delete M.jn;sauver()}
root.SRGout={bonusCollectif,caracteristiques:r=>traits(r).filter(k=>k.startsWith('g:')),version:()=>CFG.version,reglages:()=>CFG,prevoir,decouverte,prevision:r=>{const k=r&&r[1];const x=k&&PREV[k];if(x)delete PREV[k];return x||null},episode,oublierJeu,reperes,enDecouverte,_instantane:()=>JSON.stringify({M,MS}),_restaurer:j=>{try{const o=JSON.parse(j);for(const k of Object.keys(M))delete M[k];Object.assign(M,o.M);for(const k of Object.keys(MS))delete MS[k];Object.assign(MS,o.MS);sauver()}catch(e){}},zones:()=>({co:M.co||{},pc:M.pc||{}}),zoneDe,correlation,taux,total,oublier:k=>{if(M.co)delete M.co[k];if(M.pc)for(const p in M.pc)if(p.split('&').includes(k))delete M.pc[p];if(M.pc)delete M.pc[k];delete M.w[k];sauver()},pousser,traits,score,choisir,preselection,ressemble,memoire:()=>M,moment:()=>MS,_apprendre:apprendre,_reset:()=>{M={w:{},n:{},semaine:''};MS={w:{},serie:[],phase:-1};sauver()}};
})(window);
