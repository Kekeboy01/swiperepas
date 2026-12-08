/* DeliSwipe — ASSEMBLAGE DES PLATS PAR COMPOSANTS 0.2 (6.11.0 ; 0.1 en 6.10.0).
   Idée de Jérémy (08/12/2026) : on garde des recettes de composants (frites maison, potatoes, steak avec ou sans
   matière grasse, sauce au poivre classique ou allégée, salade…) et des « plats types » (ex. steak frites salade).
   À l'affichage, le moteur choisit pour chaque place du plat le meilleur composant dans la table de substitution
   (data/substitutions.json), dans cet ordre :
     1. l'équipement de la personne (un composant qui demande un appareil qu'elle n'a pas n'est jamais choisi) ;
     2. son choix à la main sur la fiche, s'il y en a un ;
     3. ses objectifs (« plus léger » : l'option légère, puis la moins calorique) ;
     4. ses goûts et allergies (un composant qu'elle n'aime pas ou qui contient un allergène est écarté).
   Puis il fusionne les ingrédients, les kcal et les étapes (dans l'ordre de cuisson), et ajuste les quantités
   de l'accompagnement et de la sauce pour rester sous le plafond de kcal du profil.
   La recette assemblée remplace la ligne du plat type : courses, mode cuisine, filtres et nutrition suivent.
   Le cœur (Assemblage) ne touche ni à la page ni au stockage : il est testé seul (tools/assemblage/test_assemblage.js). */
(function(root){
'use strict';
/* ------------------------------------------------------------------ CŒUR (sans page) */
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const APPAREILS={four:'un four',plaques:'des plaques',friteuse:'une friteuse','air fryer':'un air fryer'};
/* « Airfryer », « air fryer », « Four »… → mêmes clés ; liste vide (pas encore répondu) = cuisine standard (four + plaques).
   Les plaques sont toujours supposées : presque tout le monde en a, et beaucoup ne les cochent pas. */
function equipement(liste){const s=new Set();for(const x of liste||[]){const k=nrm(x).replace(/[^a-z]/g,'');if(k==='airfryer')s.add('air fryer');else if(k==='four')s.add('four');else if(k==='friteuse')s.add('friteuse');else if(k==='plaques'||k==='plaque')s.add('plaques');else if(k)s.add(k)}
 if(!s.size)s.add('four');s.add('plaques');return s}
const besoinOk=(opt,eq)=>!(opt.equip&&opt.equip.length)||opt.equip.some(a=>eq.has(a));
const manque=opt=>(opt.equip||[]).map(a=>APPAREILS[a]||a).join(' ou ');
function lireIngs(s){return String(s||'').split('|').filter(Boolean).map(x=>{const a=x.split(';');return{name:a[0],qty:Number(a[1]||0),unit:a[2]||'',flag:a[3]||'E'}})}
const ecrireIngs=L=>L.map(x=>[x.name,arrondi(x.qty),x.unit,x.flag].join(';')).join('|');
function arrondi(q){if(q>=20)return Math.round(q/5)*5;if(q>=2)return Math.round(q);return Math.round(q*2)/2||0.5}
/* kcal par portion (recette pour 4) : même calcul que l'app (nutri) et que le vérificateur */
function nutrition(ingsTxt,ING,portions){const t=[0,0,0,0];for(const x of lireIngs(ingsTxt)){const e=ING[x.name];if(!e||!e.n)return null;const g=x.unit==='g'||x.unit==='ml'?x.qty:(e.u&&e.u[x.unit]!=null?x.qty*e.u[x.unit]:null);if(g==null)return null;for(let i=0;i<4;i++)t[i]+=e.n[i]*g/100}
 const d=portions||4;return{kcal:Math.round(t[0]/d),prot:Math.round(t[1]/d),gluc:Math.round(t[2]/d),lip:Math.round(t[3]/d)}}
const etapesDe=r=>{const m=(r&&r[11])||{};return m.steps&&m.steps.length?m.steps.map(x=>({text:x.text,timer:Number(x.timer)||0})):String(r[5]||'').split(/(?<=\.)\s+/).filter(Boolean).map(x=>({text:x.trim(),timer:0}))};
/* ctx : {eq:Set, leger:bool, manuel:{role:titre}, exclu:(ligne)=>bool, kcal:(ligne)=>nombre} ; parTitre : Map titre → ligne */
function choisir(plat,table,parTitre,ctx){const pt=plat[11].plat_type,out=[];
 for(const pl of pt.places){const g=table.groupes[pl.groupe];if(!g)return null;
  const opts=g.options.map((o,k)=>({o,k,r:parTitre.get(o.titre)})).filter(x=>x.r&&!(x.r[11]||{}).quarantaine);if(!opts.length)return null;
  const okEq=opts.filter(x=>besoinOk(x.o,ctx.eq));let base=okEq.length?okEq:opts;
  const sansSouci=base.filter(x=>!ctx.exclu(x.r));if(sansSouci.length)base=sansSouci;
  const kc=x=>{const v=ctx.kcal(x.r);return v==null?1e9:v};
  let pick=null,raison='classique';const m=ctx.manuel&&ctx.manuel[pl.role];
  if(m){pick=base.find(x=>x.o.titre===m)||null;if(pick)raison='manuel'}
  if(!pick&&ctx.leger){/* à 10 kcal près, c'est pareil : on garde l'appareil en plus, puis l'ordre de la table (potatoes avant frites au four) */
  const L=base.slice().sort((a,b)=>(!!b.o.leger-!!a.o.leger)||(Math.abs(kc(a)-kc(b))>10?kc(a)-kc(b):0)||(spec(b.o,ctx.eq)-spec(a.o,ctx.eq))||(a.k-b.k));pick=L[0];raison=pick.k===0?'classique':'leger'}
  if(!pick){pick=base[0];raison=pick.k===0?'classique':(!besoinOk(opts[0].o,ctx.eq)?'equip':'gout')}
  out.push({role:pl.role,label:pl.label||g.label,groupe:pl.groupe,ajustable:!!pl.ajustable,a_part:!!pl.a_part,o:pick.o,r:pick.r,raison,
   sansAppareil:!okEq.length,defaut:opts[0].o.titre,
   options:opts.map(x=>({titre:x.o.titre,emoji:x.o.emoji||x.r[0],leger:!!x.o.leger,ok:besoinOk(x.o,ctx.eq),manque:manque(x.o),exclu:ctx.exclu(x.r),kcal:ctx.kcal(x.r)}))})}
 return out}
/* un appareil « en plus » (air fryer, friteuse) que la personne a vraiment : petit bonus à égalité */
const spec=(o,eq)=>(o.equip||[]).some(a=>a!=='plaques'&&a!=='four'&&eq.has(a))?1:0;
const minu=t=>t?t[0].toLowerCase()+t.slice(1):t;
const remplir=(tpl,choix,champ)=>String(tpl||'').replace(/\{(\w+)\}/g,(m,k)=>{const c=choix.find(x=>x.role===k);return c?(c.o[champ]||c.o.nom||''):''});
/* étapes : d'abord les préparations (étapes sans minuteur du début), puis les cuissons rangées par heure de départ
   (la plus longue commence, les autres arrivent « quand il reste environ X min »), puis ce qui se fait à froid. */
function ordonner(choix){const prep=[],chaud=[],froid=[];
 choix.forEach((c,ci)=>{const L=etapesDe(c.r);let k=0;while(k<L.length&&!L[k].timer)k++;
  if(k===L.length){if(L.length>1){prep.push({r:1e9,ci,x:L[0]});froid.push(...L.slice(1))}else froid.push(...L);return}
  const reste=L.slice(k),d=reste.reduce((a,x)=>a+x.timer,0);chaud.push({ci,d,P:L.slice(0,k),L:reste})});
 const T=Math.max(0,...chaud.map(x=>x.d)),ev=[],r5=v=>Math.max(5,Math.round(v/5)*5);
 chaud.sort((a,b)=>b.d-a.d||a.ci-b.ci).forEach((c,rang)=>{let t=T-c.d;
  /* préparation : au début, sauf pour un élément qui démarre tard (plus de 20 min après le début) : juste avant sa cuisson */
  if(t>20&&c.P.length)c.P.forEach((x,n)=>ev.push({t:t-10,rang,n:n-100,text:n===0?`Quand il reste environ ${r5(c.d+10)} min : ${minu(x.text)}`:x.text,timer:0}));else c.P.forEach(x=>prep.push({r:rang,ci:c.ci,x}));
  c.L.forEach((x,n)=>{let text=x.text;if(n===0&&rang>0)text=`Quand il reste environ ${r5(c.d)} min : ${minu(text)}`;ev.push({t,rang,n,text,timer:x.timer});t+=x.timer})});
 ev.sort((a,b)=>a.t-b.t||a.rang-b.rang||a.n-b.n);
 /* préparations : celle de l'élément qui cuit en premier vient juste avant sa cuisson */
 prep.sort((a,b)=>b.r-a.r||a.ci-b.ci);const out=prep.map(p=>({text:p.x.text,timer:0})).concat(ev.map(x=>({text:x.text,timer:x.timer})));
 froid.forEach((x,n)=>out.push({text:n===froid.length-1&&chaud.length?`Juste avant de servir : ${minu(x.text)}`:x.text,timer:0}));
 return out}
function fusion(listes){const m=new Map(),ordre=[];for(const L of listes)for(const x of L){const k=x.name+'|'+x.unit;if(!m.has(k)){m.set(k,{...x});ordre.push(k);continue}const y=m.get(k);if(x.flag==='F'&&y.flag==='F')y.qty=Math.max(y.qty,x.qty);else{y.qty+=x.qty;if(x.flag==='E')y.flag='E'}}return ordre.map(k=>m.get(k))}
/* ctx : {ING, kcalMax} → la ligne assemblée (copie) */
function assembler(plat,choix,ctx){const pt=plat[11].plat_type;let f=1,note='';
 const parts=choix.map(c=>({c,L:lireIngs(c.r[4])}));
 const kcalDe=L=>{const n=nutrition(ecrireIngs(L),ctx.ING,4);return n?n.kcal:null};
 const max=Number(ctx.kcalMax)||0;
 if(max){const tot=kcalDe(parts.flatMap(p=>p.L)),flex=parts.filter(p=>p.c.ajustable).flatMap(p=>p.L),fx=kcalDe(flex);
  if(tot!=null&&fx&&tot>max){const fixe=tot-fx;f=Math.max(0.5,Math.min(1,(max-fixe)/fx));f=Math.floor(f*20)/20;
   const noms=parts.filter(p=>p.c.ajustable).map(p=>p.c.o.nom).join(' et ');
   note=`Portion de ${noms} ramenée à ${Math.round(f*100)} % pour rester ${f>0.5?'sous':'au plus près de'} ${max} kcal par repas.`}}
 const L=fusion(parts.map(p=>p.c.ajustable&&f<1?p.L.map(x=>x.unit==='pincée'?x:{...x,qty:x.qty*f}):p.L));
 const ings=ecrireIngs(L),n=nutrition(ings,ctx.ING,4)||{kcal:0,prot:0,gluc:0,lip:0};
 const st=ordonner(choix);st.push({text:remplir(pt.service,choix,'article'),timer:0});for(const t of pt.apres||[])st.push({text:t,timer:0});
 const chauds=choix.filter(c=>etapesDe(c.r).some(x=>x.timer));
 const temps=Math.max(...choix.map(c=>Number(c.r[2])||0))+(chauds.length>1?5:0);
 const out=plat.slice();out[1]=remplir(pt.titre,choix,'nom').replace(/\s+/g,' ').trim();out[1]=out[1][0].toUpperCase()+out[1].slice(1);
 out[2]=temps;out[4]=ings;out[5]=st.map(x=>x.text).join(' ');out[7]=n.kcal;out[8]=n.prot;out[9]=n.gluc;out[10]=n.lip;
 out[11]=Object.assign({},plat[11],{steps:st,assemblage:{choix:choix.map(c=>({role:c.role,label:c.label,titre:c.o.titre,raison:c.raison,sansAppareil:c.sansAppareil,options:c.options})),facteur:f,note}});
 return out}
/* tout le chemin : choix puis assemblage. Si le plafond de kcal du profil n'est pas tenu même en réduisant
   l'accompagnement et la sauce, on reprend les options légères (sauf choix à la main) avant de réduire. */
function assemblerProfil(plat,table,parTitre,ctx){let choix=choisir(plat,table,parTitre,ctx);if(!choix)return null;let a=assembler(plat,choix,ctx);
 const max=Number(ctx.kcalMax)||0;
 if(max&&!ctx.leger&&a[7]>max){const c2=choisir(plat,table,parTitre,Object.assign({},ctx,{leger:true}));
  if(c2){c2.forEach(c=>{if(c.raison==='leger')c.raison='kcal'});const b=assembler(plat,c2,ctx);if(b[7]<a[7]){b[11].assemblage.note=`Version plus légère choisie pour ton plafond de ${max} kcal par repas.`+(b[11].assemblage.note?' '+b[11].assemblage.note:'');a=b}}}
 return a}
const Assemblage={equipement,choisir,assembler,assemblerProfil,ordonner,fusion,nutrition,lireIngs,ecrireIngs,APPAREILS};
if(typeof module!=='undefined'&&module.exports){module.exports=Assemblage;return}
root.Assemblage=Assemblage;
/* ------------------------------------------------------------------ DANS L'APP */
if(typeof state==='undefined')return;
const S=state,LS='swiperepas_substitutions',LSM='sr517_assemblage';
let TABLE=null;try{const c=root.localStorage.getItem(LS);if(c)TABLE=JSON.parse(c)}catch(e){}
let MANUEL={};try{MANUEL=JSON.parse(root.localStorage.getItem(LSM)||'{}')||{}}catch(e){}
const saveM=()=>{try{root.localStorage.setItem(LSM,JSON.stringify(MANUEL))}catch(e){}};
fetch('./data/substitutions.json?v=6998',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(!d||!d.groupes)return;const neuf=JSON.stringify(d)!==JSON.stringify(TABLE);TABLE=d;try{root.localStorage.setItem(LS,JSON.stringify(d))}catch(e){}if(neuf&&typeof root.render==='function')root.render()}).catch(()=>{});
const P=()=>S.profile||{};
const leger=()=>{const p=P();return p.mode==='allege'||(Array.isArray(p.goals)&&p.goals.includes('leger'))||p.goal==='leger'};
const idPlat=r=>(r[11].plat_type&&r[11].plat_type.id)||r[11].base_id||'';
/* le plat type d'origine (gardé à part : la ligne affichée est remplacée par la version assemblée).
   L'app (adaptAll, régime) peut remplacer une ligne par une copie adaptée : on retrouve l'original par sa
   position dans ORIG (app.js), et on assemble avec les composants adaptés (ex. sans porc). */
const BASE=new WeakMap();
const origApp=k=>{try{return (typeof ORIG!=='undefined'&&ORIG&&ORIG[k])||null}catch(e){return null}};
const estType=r=>!!(r&&r[11]&&r[11].plat_type);
function platDe(r,k){if(BASE.has(r))return BASE.get(r);const o=origApp(k);if(o&&o!==r){if(BASE.has(o))return BASE.get(o);if(estType(o))return o}return estType(r)?r:null}
function parTitre(){const m=new Map();S.recipes.forEach((r,k)=>{if(!r||!r[1])return;const o=origApp(k),b=(o&&(BASE.get(o)||o))||BASE.get(r)||r;if(estType(b))return;const t=b[1];if(!m.has(t))m.set(t,r)});return m}
function exclu(r){try{return !!allergyHit(r)||(typeof dislikeHit==='function'&&dislikeHit(r).length>0)||(typeof dietOk==='function'&&!dietOk(r))}catch(e){return false}}
function kcalLigne(r){const n=nutrition(r[4],typeof ING!=='undefined'?ING:{},4);return n?n.kcal:null}
function signature(i){const p=P();return JSON.stringify([TABLE&&TABLE.version,S.recipes.length,p.equipment||[],leger(),p.kcalMax||0,p.allergies||[],p.disliked||[],p.diet||'',p.adapt,MANUEL[i]||{}])}
function toutAssembler(){if(!TABLE||!S.recipes||!S.recipes.length||typeof ING==='undefined'||!Object.keys(ING).length)return false;let pt=null,ch=false;
 S.recipes.forEach((r,k)=>{if(!r)return;const o=platDe(r,k);if(!o)return;const sig=signature(idPlat(o));if(r._asm===sig)return;
  pt=pt||parTitre();const a=assemblerProfil(o,TABLE,pt,{eq:equipement(P().equipment),leger:leger(),manuel:MANUEL[idPlat(o)],exclu,kcal:kcalLigne,ING,kcalMax:P().kcalMax});if(!a)return;
  /* on écrit dans la même ligne (les autres modules gardent leurs références) */
  if(!BASE.has(r))BASE.set(r,o===r?JSON.parse(JSON.stringify(r)):o);
  /* « touche un ingrédient pour le changer » (app.js, state.swaps par titre) : appliqué sur la version assemblée */
  try{if(typeof applySwaps==='function'){const sw=applySwaps(a,a[1]);if(sw&&sw!==a){for(let j=0;j<12;j++)a[j]=sw[j]}}}catch(e){}
  if(a[11].assemblage.choix.some(c=>c.sansAppareil))a[11]=Object.assign({},a[11],{quarantaine:'sans_appareil'});
  if(r._sr)delete r._sr;for(let j=0;j<12;j++)r[j]=a[j];r._asm=sig;ch=true;try{_kcalCache.delete(r)}catch(e){}});
 if(ch){S._qg=null;try{root.SRAdapt&&root.SRAdapt.toutAdapter(true)}catch(e){}}
 return ch}
const render0=root.render;if(typeof render0==='function')root.render=function(){try{toutAssembler()}catch(e){console.warn('assemblage',e)}return render0.apply(this,arguments)};
/* ------------------------------------------------------------------ FICHE : « Assemblé pour toi » */
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RAISON={classique:'classique',manuel:'ton choix',leger:'plus léger',kcal:'pour ton plafond de kcal',equip:'selon ton matériel',gout:'selon tes goûts'};
function box(r,i){const a=r&&r[11]&&r[11].assemblage;if(!a)return '';const id=idPlat(BASE.get(r)||r),man=MANUEL[id]&&Object.keys(MANUEL[id]).length;
 const lignes=a.choix.map(c=>{const j=idxDe(c.titre),lire=j>=0?` <button class="asm-lire" data-recipe="${j}" aria-label="Voir la recette de ${esc(c.titre)}">📖</button>`:'';
  const tete=`<div class="asm-t"><b>${esc(c.label)}</b> · ${esc(c.titre)}${c.options.length>1?` <small class="muted">(${RAISON[c.raison]||c.raison}${c.sansAppareil?' · il te manque l’appareil':''})</small>`:''}${lire}</div>`;
  if(c.options.length<2)return `<div class="asm-l">${tete}</div>`;
  const cartes=c.options.map(o=>{const on=o.titre===c.titre,x=S.recipes[idxDe(o.titre)],em=o.emoji||(x?x[0]:'🍽️'),k=o.kcal!=null?`${o.kcal} kcal`:'';
   if(!o.ok)return `<button class="asm-c off" disabled><span class="asm-e">${em}</span><span class="asm-n">${esc(o.titre)}</span><small>il faut ${esc(o.manque)}</small></button>`;
   return `<button class="asm-c ${on?'on':''}" data-asm="${i}|${esc(c.role)}|${encodeURIComponent(o.titre)}" aria-pressed="${on}"><span class="asm-e">${em}</span><span class="asm-n">${esc(o.titre)}</span><small>${k}${o.leger?' · 🪶':''}${o.exclu?' · ⚠️':''}</small></button>`}).join('');
  return `<div class="asm-l" data-asmrole="${esc(c.role)}">${tete}<div class="asm-sc">${cartes}</div></div>`}).join('');
 return `<div class="panel asm-b"><h3>🧩 Assemblé pour toi</h3><p class="muted small">Choisi selon ton matériel, puis tes objectifs et tes goûts. Fais glisser et touche un autre choix : ingrédients, kcal, étapes et courses suivent.</p>${lignes}${a.note?`<p class="muted small">⚖️ ${esc(a.note)}</p>`:''}${man?`<button class="chip" data-asmauto="${i}">↩️ Laisser Daily choisir</button>`:''}</div>`}
/* après chaque affichage : le choix actuel est centré dans sa rangée */
function centrer(){try{document.querySelectorAll('.asm-sc').forEach(sc=>{const on=sc.querySelector('.asm-c.on');if(on)sc.scrollLeft=on.offsetLeft-sc.offsetLeft-(sc.clientWidth-on.clientWidth)/2})}catch(e){}}
/* toucher l'ingrédient principal d'un élément (ex. pommes de terre) amène à sa rangée au lieu d'ouvrir la fenêtre « Changer » */
function roleDeIngredient(r,nom){const a=r&&r[11]&&r[11].assemblage;if(!a)return null;
 for(const c of a.choix){if(c.options.length<2)continue;const L=c.options.map(o=>{const x=S.recipes[idxDe(o.titre)];return x?lireIngs(x[4]):[]});if(L.some(l=>!l.length))continue;
  const cur=lireIngs((S.recipes[idxDe(c.titre)]||[])[4]),lourd=cur.slice().sort((x,y)=>(y.unit==='g'||y.unit==='ml'?y.qty:0)-(x.unit==='g'||x.unit==='ml'?x.qty:0))[0];
  if(lourd&&lourd.name===nom&&L.every(l=>l.some(z=>z.name===nom)))return c.role}return null}
const modal0=root.modal;if(typeof modal0==='function')root.modal=function(i){const h=modal0.apply(this,arguments);try{const r=S.recipes[i],b=box(r,i);if(!b)return h;const k=h.indexOf('<div class="tabs6">');if(k>=0)return h.slice(0,k)+b+h.slice(k);const k2=h.indexOf('<h2>Ingrédients</h2>');return k2>=0?h.slice(0,k2)+b+h.slice(k2):h+b}catch(e){return h}};
(typeof app!=='undefined'?app:document.body).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.asm===undefined&&D.asmauto===undefined)return;e.stopPropagation();e.preventDefault();
 if(D.asmauto!==undefined){const r=S.recipes[Number(D.asmauto)];if(r)delete MANUEL[idPlat(BASE.get(r)||r)]}
 else{const[i,role,t]=D.asm.split('|'),r=S.recipes[Number(i)];if(!r)return;const id=idPlat(BASE.get(r)||r);(MANUEL[id]=MANUEL[id]||{})[role]=decodeURIComponent(t)}
 saveM();root.render()},true);
/* capture sur la fenêtre : passe avant l'écouteur de ui6 qui ouvrirait « Changer » */
root.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.sub6&&S.modal!=null){const r=S.recipes[S.modal],role=roleDeIngredient(r,D.sub6);if(role){e.stopPropagation();e.preventDefault();if(S.tab6&&S.tab6!=='ing'){S.tab6='ing'}const el=document.querySelector(`.asm-l[data-asmrole="${role}"]`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('asm-flash');void el.offsetWidth;el.classList.add('asm-flash')}return}}},true);
const render1=root.render;root.render=function(){const out=render1.apply(this,arguments);setTimeout(centrer,0);return out};
const st=document.createElement('style');st.textContent='.asm-b h3{margin:.1rem 0 .3rem}.asm-l{margin:.5rem 0;border-top:1px solid rgba(0,0,0,.06);padding-top:.45rem;border-radius:12px;transition:background .4s}.asm-t{line-height:1.35;margin-bottom:.35rem}.asm-lire{border:0;background:none;font-size:1rem;cursor:pointer;padding:0 .2rem}.asm-sc{display:flex;gap:.5rem;overflow-x:auto;scroll-snap-type:x proximity;padding:.15rem .1rem .5rem;-webkit-overflow-scrolling:touch;scrollbar-width:none}.asm-sc::-webkit-scrollbar{display:none}.asm-c{flex:0 0 7.2rem;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;gap:.15rem;padding:.55rem .4rem;border:1.5px solid #EADFD3;border-radius:14px;background:#fff;font:inherit;color:inherit;cursor:pointer;text-align:center;position:relative}.asm-c .asm-e{font-size:1.7rem;line-height:1}.asm-c .asm-n{font-size:.8rem;font-weight:600;line-height:1.15}.asm-c small{font-size:.72rem;color:#7a6f66}.asm-c.on{border-color:#D8613F;background:#FFF1EA;box-shadow:0 2px 8px rgba(216,97,63,.18)}.asm-c.on::after{content:"✓";position:absolute;top:.25rem;right:.4rem;font-size:.75rem;color:#D8613F;font-weight:700}.asm-c.off{opacity:.45;cursor:default}.asm-flash{background:#FFF1EA}';document.head.appendChild(st);
/* ------------------------------------------------------------------ « 🔄 Remplacer un ingrédient » (moteur-beta)
   Les remplacements sont calculés par recette (titre + ingrédients) : un plat assemblé est nouveau pour le
   serveur. On affiche donc ceux de ses composants, puis, à défaut, ceux de la recette figée d'origine ; sinon
   rien (la carte « Assemblé pour toi » et « touche un ingrédient » servent à changer). */
function idxDe(t){return S.recipes.findIndex(x=>x&&x[1]===t&&!(x[11]||{}).quarantaine)}
function boxRemplacer(box0,r,i){const a=r&&r[11]&&r[11].assemblage;if(!a)return box0(r,i);
 const cands=a.choix.map(c=>idxDe(c.titre)).filter(j=>j>=0);
 const base=BASE.get(r)||r,orig=((base[11]||{}).issu_de)||[];let dec=0;try{dec=typeof curated==='function'?curated().length:0}catch(e){}
 const parts=[];let attente=false;
 const essai=j=>{const x=S.recipes[j];if(!x)return;const h=box0(x,j);if(/pas encore disponible/.test(h))return;if(/Chargement|Je demande/.test(h)){attente=true;return}
  parts.push(h.replace('</h3>',`</h3><p class="muted small">Pour : <b>${esc(x[1])}</b></p>`))};
 cands.forEach(essai);if(!parts.length)[].concat(orig).forEach(n=>essai(Number(n)+dec));
 if(parts.length)return parts.join('');if(attente)return `<div class="panel brec"><p class="muted">🔄 Je demande les remplacements au serveur…</p></div>`;return ''}
if(root.SRBeta&&typeof root.SRBeta.boxRecette==='function'){const b0=root.SRBeta.boxRecette;root.SRBeta.boxRecette=(r,i)=>{try{return boxRemplacer(b0,r,i)}catch(e){return b0(r,i)}}}
root.SRAssemblage={toutAssembler,box,_table:()=>TABLE,_manuel:()=>MANUEL};
})(typeof window!=='undefined'?window:globalThis);
