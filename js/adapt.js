/* SwipeRepas — LE MOTEUR ADAPTE LES RECETTES 0.1 (6.4.0-beta.12).
   Les recettes sont des guides : avant le swipe, chaque recette est adaptée au profil avec les résultats du moteur
   (calculés sur le PC, servis par le serveur dans le document « adaptations », jamais le code du moteur).
   - « Je n'aime pas » / régime / allergie : l'ingrédient est remplacé au lieu d'éliminer la recette, si le moteur a un remplaçant sûr.
   - Allergie : remplacement + avertissement « vérifie les étiquettes ».
   - Protéine aimée : environ 1 plat sur 3 prend une protéine que la personne aime (pour garder de la variété).
   - Mode allégé : la version plus légère s'applique déjà d'office (ui6).
   Seuls les rôles « sûrs » sont remplacés (protéine, légume, féculent, matière grasse) ; les bases de sauce ne le sont jamais.
   Les filtres existants (allergies, régime, goûts) relisent la recette adaptée : rien d'autre à changer.
   Sans le document (hors connexion), l'app marche comme avant. */
(function(root){
if(typeof state==='undefined')return;
const S=state,P=()=>S.profile,EFF=k=>(root.SRFamille&&root.SRFamille.eff)?root.SRFamille.eff(k):(S.profile[k]||[]),LS='swiperepas_adapt',LS_OFF='swiperepas_adapt_off';
const ROLES_OK=new Set(['PROTEINE_PRINCIPALE','LEGUME_ACCOMPAGNEMENT','FECULENT','GRAS_DE_CUISSON']);
let DOC=null,sig='';
try{const c=root.localStorage.getItem(LS);if(c)DOC=JSON.parse(c)}catch(e){}
function h32(s,seed){let x=seed>>>0;for(const ch of s){x^=ch.codePointAt(0);x=Math.imul(x,16777619)>>>0}return x}
const hex=n=>('00000000'+n.toString(16)).slice(-8);
const empreinte=k=>hex(h32(k,2166136261))+hex(h32(k,(0x811c9dc5^0x5bd1e995)>>>0));
const cle=r=>(r._sr&&r._sr.k)||r[1]+'|'+r[4];
let OFF=new Set();try{OFF=new Set(JSON.parse(root.localStorage.getItem(LS_OFF)||'[]'))}catch(e){}
const saveOff=()=>{try{root.localStorage.setItem(LS_OFF,JSON.stringify([...OFF]))}catch(e){}};
/* un ingrédient seul passe-t-il les filtres de la personne ? (on réutilise les vrais filtres de l'app) */
const faux=n=>['','',0,'',n+';1;g;E','',,0,0,0,0,{}];
const allergie=n=>{try{return !!allergyHit(faux(n))}catch(e){return false}};
const regime=n=>{try{return dietOk(faux(n))}catch(e){return true}};
const pasAime=n=>EFF('disliked').some(d=>degoutTouche(n,d));
const aime=n=>EFF('loved').some(d=>degoutTouche(n,d));
const VIANDE_PLUS=/chipolata|saucisse|merguez|chorizo|jambon|lard|bacon|saucisson|boudin|andouille|knack|salami|pancetta|coppa|rillette|viande|steak|hache/,PORC_PLUS=/porc|chipolata|jambon|lard|bacon|chorizo|saucisson|boudin|andouille|knack|salami|pancetta|coppa|rillette/;
const regimePlus=n=>{const d=P().diet,x=norm(n);if(d==='sans_porc')return !PORC_PLUS.test(x);if(d==='pescetarien'||d==='vegetarien'||d==='vegan')return !VIANDE_PLUS.test(x);return true};
const okIng=n=>!allergie(n)&&regime(n)&&regimePlus(n)&&!pasAime(n);
const LEGUMINEUSE=/lentille|pois chiche|haricots? (rouge|blanc|noir)|feve/;
function profilCle(){const al=EFF('allergies'),d=P().diet;if(al.includes('lait'))return 'lait';if(al.includes('œufs')||al.includes('oeufs'))return 'oeufs';if(d==='vegetarien'||d==='vegan')return 'vegetarien';return 'aucun'}
function signature(){const p=P();return JSON.stringify([S.recipes.length,DOC&&DOC.version,DOC&&Object.keys(DOC.rec||{}).length,EFF('loved'),EFF('disliked'),EFF('allergies'),p.diet,p.mode,[...OFF].length])}
/* remplacement d'un nom dans un texte (majuscule conservée) */
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function remplacerTexte(t,de,vers){if(typeof t!=='string'||!t)return t;let re=new RegExp(esc(de),'gi');
 if(!re.test(t)){const d1=de.split(/\s+/)[0],v1=vers.split(/\s+/)[0];if(d1.length<4)return t;re=new RegExp('(^|[^\\p{L}])('+esc(d1)+')(?=[^\\p{L}]|$)','giu');return t.replace(re,(m,a,b)=>a+(b[0]===b[0].toUpperCase()?v1[0].toUpperCase()+v1.slice(1):v1))}
 re.lastIndex=0;return t.replace(re,m=>m[0]===m[0].toUpperCase()?vers[0].toUpperCase()+vers.slice(1):vers)}
function remplacerProfond(o,de,vers){if(typeof o==='string')return remplacerTexte(o,de,vers);if(Array.isArray(o))return o.map(x=>remplacerProfond(x,de,vers));if(o&&typeof o==='object'){const c={};for(const k in o)c[k]=remplacerProfond(o[k],de,vers);return c}return o}
/* « à la bœuf haché » → « au bœuf haché », « au dinde » → « à la dinde » */
const MASC='bœuf|boeuf|porc|veau|poulet|thon|saumon|cabillaud|colin|merlu|lieu|jambon|lard|poisson|tofu|steak|haché|seitan|tempeh|falafel|agneau|canard|lapin|chorizo|bar|maquereau';
const FEM='dinde|volaille|crevette|saucisse|merguez|chipolata|truite|dorade|sardine|viande|escalope|cuisse|aubergine|courgette|lentille';
function accord(t){if(typeof t!=='string')return t;const R=(a,b)=>new RegExp('(^|[\\s(\'’])'+a+' ('+b+')(?![\\p{L}])','gu');
 return t.replace(R('([àÀ]) la',MASC),(m,p,a,n)=>p+(a==='À'?'Au ':'au ')+n).replace(R('([dD]e) la',MASC),(m,p,a,n)=>p+(a[0]==='D'?'Du ':'du ')+n).replace(R('([aA])u',FEM),(m,p,a,n)=>p+(a==='A'?'À la ':'à la ')+n).replace(R('([dD])u',FEM),(m,p,a,n)=>p+(a==='D'?'De la ':'de la ')+n)}
function grammes(q,u){q=Number(q);if(!isFinite(q))return null;u=String(u||'').trim().toLowerCase();if(u==='g')return q;if(u==='kg')return q*1000;return null}
/* remise à l'état d'origine */
function instantane(r,k){if(r._sr)return r._sr;const m=r[11]||{};r._sr={k:k||r[1]+'|'+r[4],t:r[1],tags:r[3],ings:r[4],st:r[5],kcal:r[7],pro:r[8],glu:r[9],lip:r[10],steps:m.steps?JSON.parse(JSON.stringify(m.steps)):undefined,al:m.allege?{ings:m.allege.ings,kcal:m.allege.kcal}:null,changes:[]};return r._sr}
function restaurer(r){const o=r._sr;if(!o)return;r[1]=o.t;r[3]=o.tags;r[4]=o.ings;r[5]=o.st;r[7]=o.kcal;if(o.pro!==undefined){r[8]=o.pro;r[9]=o.glu;r[10]=o.lip}const m=r[11];if(m){if(o.steps!==undefined)m.steps=o.steps;if(m.allege&&o.al){m.allege.ings=o.al.ings;m.allege.kcal=o.al.kcal}if('sauces0'in o){if(o.sauces0===undefined)delete m.sauces;else m.sauces=o.sauces0}}delete r._sr}
function choisir(n,res,raison){const pk=profilCle(),ordre=[Math.max(0,DOC.profils.indexOf(pk))]; /* allergie ou végétarien : seulement la liste calculée pour cette contrainte */const vus=new Set(),L=[];
 for(const j of ordre){const k=res[j+1];if(k==null||k<0)continue;const [role,cands]=DOC.res[k];if(!ROLES_OK.has(role))continue;
  for(const [cible,dk] of cands){if(vus.has(cible)||norm(cible)===norm(n))continue;vus.add(cible);if(role==='LEGUME_ACCOMPAGNEMENT'&&LEGUMINEUSE.test(norm(cible)))continue;if(!okIng(cible))continue;L.push({cible,dk:dk==null?null:Number(dk),role})}}
 if(!L.length)return null;
 if(raison==='gout'){const a=L.filter(x=>aime(x.cible));return a.length?a[0]:null}
 const a=L.filter(x=>aime(x.cible));if(a.length)return a[0];
 if(P().mode==='allege'){L.sort((x,y)=>(x.dk??0)-(y.dk??0))}return L[0]}
function adapter(r){if(!DOC||!r||!r[4])return;if(/dessert|boisson|gouter/.test(norm(r[3])))return;const k=cle(r);if(OFF.has(k))return;const L=DOC.rec[empreinte(k)];if(!L)return;
 const changes=[],ings=String(r[4]).split('|'),al=new Set(P().allergies||[]),pk=profilCle();let nbGout=0;
 const tour=(h32(k,7)%3)===0; /* 1 plat sur 3 environ peut prendre la protéine aimée */
 for(const res of L){const n=res[0],pos=ings.findIndex(x=>x.split(';')[0].trim()===n);if(pos<0)continue;
  let raison=null;if(allergie(n))raison='allergie';else if(!regime(n))raison='regime';else if(pasAime(n))raison='degout';
  else if(tour&&!nbGout&&EFF('loved').length&&!aime(n)){const k0=res[1];if(k0>=0&&DOC.res[k0][0]==='PROTEINE_PRINCIPALE')raison='gout'}
  if(!raison)continue;const c=choisir(n,res,raison);if(!c)continue;if(raison==='gout')nbGout++;
  changes.push({de:n,vers:c.cible,raison,dk:c.dk,pos})}
 if(!changes.length)return;
 const m=r[11]||{};instantane(r,k);r._sr.changes=changes;
 const repIngs=s=>String(s||'').split('|').map(x=>{const p=x.split(';'),c=changes.find(c=>c.de===p[0].trim());if(c)p[0]=c.vers;return p.join(';')}).join('|');
 let dK=0,dKl=0;const kcalDe=(s,c)=>{const g=String(s||'').split('|').map(x=>x.split(';')).find(p=>p[0].trim()===c.de);const gr=g&&grammes(g[1],g[2]);return gr!=null&&c.dk!=null?c.dk*gr/100/4:0};
 for(const c of changes){dK+=kcalDe(r[4],c);if(m.allege)dKl+=kcalDe(m.allege.ings,c)}
 r[4]=repIngs(r[4]);if(m.allege){m.allege=Object.assign({},m.allege,{ings:repIngs(m.allege.ings),kcal:Math.round(Number(m.allege.kcal||0)+dKl)})}
 for(const c of changes){r[1]=accord(remplacerTexte(r[1],c.de,c.vers));r[5]=accord(remplacerTexte(r[5],c.de,c.vers));if(m.steps)m.steps=remplacerProfond(m.steps,c.de,c.vers)}
 r[3]=String(r[3]||'').split(',').filter(t=>!changes.some(c=>norm(c.de).includes(norm(t))&&norm(t).length>2)).join(',');
 if(Number(r[7]))r[7]=Math.round(Number(r[7])+dK)}
/* ---------- 6.4.0-beta.31 : « JE N'AIME PAS » SUR UN PETIT ÉLÉMENT → LE MOTEUR LE RETIRE ET PROPOSE UNE SAUCE ----------
   Quand le moteur n'a pas de remplaçant (recettes des livres, garnitures…) et que l'ingrédient pèse peu dans le plat
   (≤ 15 % du poids, jamais la protéine principale), il est retiré : titre, ingrédients et étapes suivent,
   et si le plat n'a pas de sauce, Daily en propose une qui va bien (sans ce que la personne n'aime pas). Jamais pour une allergie. */
const SAUCES_POUR=[[/pane|cordon|nugget|schnitzel|croquette|beignet|frit|tempura/,['Sauce yaourt citron et ciboulette','Mayonnaise maison','Sauce tomate maison']],
 [/poisson|saumon|cabillaud|colin|merlu|truite|dorade|lieu|eglefin|thon|crevette/,['Sauce yaourt citron et ciboulette','Sauce tomate maison','Sauce béarnaise']],
 [/steak|boeuf|bœuf|entrecote|bavette|veau|escalope|cote de porc|filet mignon|porc|agneau/,['Sauce au poivre','Sauce moutarde à la crème','Sauce béarnaise']],
 [/poulet|dinde|volaille|canard/,['Sauce moutarde à la crème','Sauce curry au lait de coco','Sauce yaourt citron et ciboulette']],
 [/pates|spaghetti|penne|tagliatelle|gnocchi/,['Sauce tomate maison','Pesto au basilic']],
 [/./,['Sauce tomate maison','Sauce yaourt citron et ciboulette']]];
function poidsG(x){const p=x.split(';'),n=p[0].trim();let g=grammes(p[1],p[2]);if(g==null&&String(p[2]).trim()==='ml')g=Number(p[1]);if(g==null){const e=(typeof ING!=='undefined')&&ING[n],w=e&&e.u&&e.u[String(p[2]).trim()];if(w)g=Number(p[1])*w}return g}
function sansDansTitre(t,mots){let out=String(t);for(const w of mots){const e=esc(w);out=out.replace(new RegExp("\\s*(,|\\s+et|\\s+aux?|\\s+à\\s+la|\\s+à\\s+l[’']|\\s+avec(\\s+des|\\s+du|\\s+de\\s+la)?|\\s+de|\\s+des)\\s+"+e+"(?![\\p{L}])",'giu'),'').replace(new RegExp(e+"(?![\\p{L}])\\s*(,|et)\\s*",'giu'),'')}return out.replace(/\s{2,}/g,' ').replace(/\s+([,.])/g,'$1').trim()}
function sansDansTexte(t,mots){if(typeof t!=='string'||!t)return t;let out=t;for(const w of mots){const e=esc(w);
  out=out.replace(new RegExp("(,\\s*|\\s+et\\s+)(les?\\s+|la\\s+|l[’']|des\\s+|du\\s+)?"+e+"(?![\\p{L}])",'giu'),'').replace(new RegExp("(les?\\s+|la\\s+|l[’']|des\\s+|du\\s+)?"+e+"(?![\\p{L}])\\s*(,|\\s+et)\\s+",'giu'),'')}
 const reste=mots.some(w=>new RegExp(esc(w)+'(?![\\p{L}])','iu').test(out));if(reste){const ph=out.split(/(?<=[.!?])\s+/),ok=ph.filter(x=>!mots.some(w=>new RegExp(esc(w)+'(?![\\p{L}])','iu').test(x)));out=ok.length?ok.join(' '):out}
 return out.replace(/\s{2,}/g,' ').replace(/\s+([,.])/g,'$1')}
function retirer(r){if(!estRepas(r)&&!/plat|diner|dejeuner/.test(norm(r[3])))return;const k=cle(r);if(OFF.has(k))return;const dis=EFF('disliked');if(!dis.length)return;
 const L=String(r[4]).split('|');const tot=L.reduce((a,x)=>a+(poidsG(x)||0),0);if(!tot)return;
 const vire=[];L.forEach((x,i)=>{const n=x.split(';')[0].trim();if(!i||!pasAime(n)||allergie(n))return;const e=(typeof ING!=='undefined')&&ING[n];if(e&&e.c==='p')return;const g=poidsG(x);if(g==null||g/tot>0.15)return;vire.push(n)});
 if(!vire.length)return;
 /* les mots à enlever du titre et des étapes : le nom de l'ingrédient + les mots du titre de la même famille (ex. « champignons » pour « cèpe ») */
 const motsT=[];for(const w of String(r[1]).split(/[\s,’'-]+/))if(w.length>2&&dis.some(d=>degoutTouche(w,d)))motsT.push(w);
 const mots=[...new Set(vire.concat(vire.map(n=>n.replace(/s$/,'')+'s'),motsT))].sort((a,b)=>b.length-a.length);
 const o=instantane(r,k),m=r[11]||(r[11]={});o.changes=(o.changes||[]).concat(vire.map(n=>({de:n,vers:'',raison:'retire'})));
 const garde=s=>String(s||'').split('|').filter(x=>!vire.includes(x.split(';')[0].trim())).join('|');
 r[4]=garde(r[4]);if(m.allege&&m.allege.ings)m.allege=Object.assign({},m.allege,{ings:garde(m.allege.ings)});
 r[1]=sansDansTitre(r[1],mots)||r[1];r[5]=sansDansTexte(r[5],mots);if(Array.isArray(m.steps))m.steps=m.steps.map(x=>x&&typeof x==='object'?Object.assign({},x,{text:sansDansTexte(x.text,mots)}):sansDansTexte(x,mots));
 r[3]=String(r[3]||'').split(',').filter(t=>!(t.length>2&&dis.some(d=>degoutTouche(t,d)))).join(',');
 if(!(m.sauces||[]).length&&!m.compose){const t=norm(r[1]+' '+r[3]+' '+r[4]),choix=(SAUCES_POUR.find(([re])=>re.test(t))||[,[]])[1];const ok=choix.filter(n=>{const sr=S.recipes.find(x=>x[1]===n&&meta(x).type==='sauce');if(!sr)return false;try{return !allergyHit(sr).length&&!String(sr[4]).split('|').some(x=>pasAime(x.split(';')[0]))}catch(e){return true}});
  if(ok.length){o.sauces0=m.sauces;m.sauces=ok;o.changes.push({de:'',vers:'une sauce au choix',raison:'sauce'})}}}
/* ---------- PLATS SANS PROTÉINE : le moteur complète (un repas = protéine + légume + féculent) ---------- */
const PROT_RE=/œuf|oeuf|tofu|lentille|pois chiche|haricots rouges|haricots blancs|fromage|feta|mozzarella|parmesan|emmental|gruyere|cheddar|raclette|jambon|thon|lardons|crevette|saumon|chorizo|bacon|ricotta|chevre|halloumi|seitan|tempeh|falafel|edamame/;
const OEUFS_PLAT={nom:'œufs',ing:'œufs;8;pce;E',court:'œufs au plat',etapes:[{text:'Pendant ce temps, fais cuire les œufs au plat dans une poêle huilée 4 à 5 min : le blanc est bien pris (jaune bien cuit pour les enfants et les personnes fragiles).',timer:5}]};
const OEUFS_DURS={nom:'œufs',ing:'œufs;8;pce;E',court:'œufs durs',etapes:[{text:'Pendant ce temps, fais cuire les œufs 9 min dans l’eau bouillante, refroidis-les et écale-les.',timer:9}]};
const COURT={'filets de poulet':'poulet','escalopes de dinde':'dinde','pavés de saumon':'saumon','steak de bœuf':'steak de bœuf','merguez':'merguez','tofu ferme':'tofu poêlé','pois chiches':'pois chiches','cabillaud':'cabillaud','émincé de poulet':'poulet','saucisses de volaille':'saucisses'};
const BRIQUES_PLAT=['Filets de poulet à la poêle','Escalopes de dinde à la poêle','Pavés de saumon à la poêle','Steak de bœuf à la poêle','Merguez à la poêle','Cabillaud à la poêle','Tofu ferme à la poêle','Pois chiches réchauffés à la poêle'];
let _briques=null;function briques(){if(_briques)return _briques;_briques=[];for(const t of BRIQUES_PLAT){const r=S.recipes.find(x=>x[1]===t&&meta(x).type==='brique');if(!r)continue;const p=String(r[4]).split('|')[0],nom=p.split(';')[0];_briques.push({nom,ing:p,court:COURT[nom]||nom,etapes:(meta(r).steps||[]).map((x,j)=>({text:j?String(x.text||''):'Pendant ce temps : '+String(x.text||'').replace(/^./,c=>c.toLowerCase()),timer:x.timer||0}))})}return _briques}
const estRepas=r=>{const m=meta(r);if(m.quarantaine||!Number(r[7]))return false;if(m.type&&m.type!=='plat')return false;return !/dessert|boisson|accompagnement|sauce|entree|brique|petit_dej|gouter|aperitif/.test(norm(r[3]))};
const sansProteine=r=>{if(Number(r[8]||0)>=15)return false;return !String(r[4]).split('|').some(x=>{const n=x.split(';')[0].trim(),e=(typeof ING!=='undefined')&&ING[n];return (e&&e.c==='p')||PROT_RE.test(norm(n))})};
function choixProteine(r,soupe){const L=soupe?[OEUFS_DURS].concat(briques().filter(b=>/poulet|saumon/.test(b.nom))):briques().concat([OEUFS_PLAT]);const ok=L.filter(b=>okIng(b.nom));if(!ok.length)return null;
 const a=ok.filter(b=>aime(b.nom));if(a.length)return a[h32(cle(r),3)%a.length];return ok[h32(cle(r),5)%ok.length]}
function nutriPlus(ing){const p=ing.split(';'),e=(typeof ING!=='undefined')&&ING[p[0]];if(!e||!e.n)return [0,0,0,0];let g=Number(p[1]);const u=p[2];if(u!=='g'&&u!=='ml'){const w=(e.u||{})[u];if(!w)return [0,0,0,0];g*=w}return e.n.map(v=>v*g/100/4)}
function completer(r){if(!estRepas(r)||!sansProteine(r))return;const k=cle(r);if(OFF.has(k))return;const soupe=/soupe|veloute|potage|bortsch/.test(norm(r[1]));const b=choixProteine(r,soupe);if(!b)return;
 const o=instantane(r,k),m=r[11]||{};o.changes=(o.changes||[]).concat([{de:'',vers:b.court,raison:'complement'}]);
 r[4]=String(r[4])+'|'+b.ing;if(m.allege&&m.allege.ings)m.allege=Object.assign({},m.allege,{ings:String(m.allege.ings)+'|'+b.ing});
 const t=String(r[1]),i=t.lastIndexOf(' et ');r[1]=i>0&&t.indexOf(',')<0?t.slice(0,i)+', '+t.slice(i+4)+' et '+b.court:t+' et '+b.court;
 const art=/^(œufs|pois|merguez|saucisses)/.test(b.court)?'les ':/^dinde/.test(b.court)?'la ':'le ',fin=soupe?'Sers la soupe avec '+art+b.court+' à côté.':'Sers avec '+art+b.court+'.';
 const etapes=b.etapes.concat([{text:fin,timer:0}]);
 if(Array.isArray(m.steps)){const n=m.steps.length;const pos=Math.max(0,n-(/restes/i.test(String((m.steps[n-1]||{}).text||''))?1:0));m.steps=m.steps.slice(0,pos).concat(etapes,m.steps.slice(pos))}
 r[5]=String(r[5]||'')+' '+etapes.map(x=>x.text).join(' ');
 const d=nutriPlus(b.ing);r[7]=Math.round(Number(r[7]||0)+d[0]);r[8]=Math.round(Number(r[8]||0)+d[1]);r[9]=Math.round(Number(r[9]||0)+d[2]);r[10]=Math.round(Number(r[10]||0)+d[3]);if(m.allege&&m.allege.kcal)m.allege.kcal=Math.round(Number(m.allege.kcal)+d[0])}
function toutAdapter(force){const s=signature();if(!force&&s===sig)return false;sig=s;if(!S.recipes||!S.recipes.length)return false;
 for(const r of S.recipes)restaurer(r);_briques=null;for(const r of S.recipes){try{if(DOC)adapter(r);retirer(r);completer(r)}catch(e){restaurer(r)}}
 S._qg=null;try{for(const r of S.recipes)_kcalCache.delete(r)}catch(e){}return true}
/* chargement du document depuis le serveur (une fois par lancement ; gardé pour le hors-connexion) */
function charger(){const sv=root.SRServeur;if(!sv||!sv.documentMoteur)return;sv.documentMoteur('adaptations').then(d=>{if(!d||!d.rec)return;const neuf=!DOC||DOC.version!==d.version||Object.keys(DOC.rec).length!==Object.keys(d.rec).length;DOC=d;
 try{root.localStorage.setItem(LS,JSON.stringify(d))}catch(e){}if(neuf&&typeof root.render==='function')root.render()}).catch(()=>{})}
/* chaque affichage : si le profil ou les données ont changé, on ré-adapte avant de dessiner */
const render0=root.render;root.render=function(){try{toutAdapter()}catch(e){}return render0.apply(this,arguments)};
const RAISON={degout:'tu n’aimes pas',gout:'tu aimes',allergie:'allergie',regime:'ton régime',complement:'le plat n’avait pas de protéine',retire:'tu n’aimes pas',sauce:'je te propose une sauce dans la fiche'};
const txtChange=c=>c.raison==='retire'?`sans <b>${c.de}</b> (${RAISON.retire})`:c.raison==='sauce'?`➕ <b>${c.vers}</b>`:c.raison==='complement'?`➕ <b>${c.vers}</b> (${RAISON.complement})`:`${c.de} → <b>${c.vers}</b> (${RAISON[c.raison]})`;
function liste(r){return (r&&r._sr&&r._sr.changes)||[]}
function ligne(r){const L=liste(r);if(!L.length)return '';const al=L.some(c=>c.raison==='allergie');
 return `<p class="muted adapt-l">🔄 Adapté pour toi : ${L.map(txtChange).join(', ')}</p>${al?'<p class="muted adapt-l">⚠️ Adapté pour ton allergie : vérifie les étiquettes.</p>':''}`}
function boxFiche(r,i){const k=r&&cle(r);if(!r)return '';const L=liste(r);
 if(!L.length){return OFF.has(k)?`<div class="panel adapt-b"><p class="muted"><small>Recette d’origine affichée.</small></p><button class="chip" data-adapton="${i}">🔄 Revenir à la version adaptée pour moi</button></div>`:''}
 const al=L.some(c=>c.raison==='allergie');
 return `<div class="panel adapt-b"><h3>🔄 Adaptée pour toi par le moteur</h3><ul class="blist">${L.map(c=>c.raison==='retire'?`<li><s>${c.de}</s> retiré <small class="muted">(${RAISON.retire})</small></li>`:c.raison==='sauce'?`<li>➕ <b>${c.vers}</b> <small class="muted">(${RAISON.sauce})</small></li>`:c.raison==='complement'?`<li>➕ <b>${c.vers}</b> ajouté <small class="muted">(${RAISON.complement})</small></li>`:`<li><s>${c.de}</s> → <b>${c.vers}</b> <small class="muted">(${RAISON[c.raison]})</small></li>`).join('')}</ul>
 ${al?'<p class="adapt-al">⚠️ Recette adaptée pour ton allergie : vérifie bien les étiquettes des produits.</p>':''}<p class="muted"><small>${L.some(c=>c.raison!=='complement'&&c.raison!=='retire'&&c.raison!=='sauce')?'Même quantité, même cuisson. Propositions du moteur, pas encore validées une par une. ':''}La liste de courses suit.</small></p>
 <button class="chip" data-adaptoff="${i}">Voir la recette d’origine</button></div>`}
(typeof app!=='undefined'?app:document.body).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.adaptoff!==undefined||D.adapton!==undefined){e.stopPropagation();e.preventDefault();const r=S.recipes[Number(D.adaptoff??D.adapton)];if(!r)return;const k=cle(r);if(D.adaptoff!==undefined)OFF.add(k);else OFF.delete(k);saveOff();toutAdapter(true);root.render()}},true);
const st=document.createElement('style');st.textContent='.adapt-l{margin:.2rem 0}.adapt-b h3{margin:.1rem 0 .4rem}.adapt-al{background:#fff4e0;border-radius:10px;padding:.5rem .7rem;font-size:.92rem}';document.head.appendChild(st);
root.SRAdapt={ligne,boxFiche,toutAdapter,empreinte,cle,_doc:()=>DOC,_set:d=>{DOC=d;sig=''}};
setTimeout(charger,0);
})(window);
