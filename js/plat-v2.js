/* SwipeRepas — ILLUSTRATIONS DES PLATS 2.0 (6.4.0-beta.21).
   Le moteur dessine le plat à partir de ce qu'il sait qu'il y a dedans : protéine (et sa forme), féculent, légume, sauce, herbes, citron.
   Version plus gourmande : table en bois, assiette avec relief, ombres, dégradés, reflets brillants sur la sauce,
   sauce froide servie dans un petit ramequin, herbes fraîches. Tout est dessiné (SVG), rien n'est copié.
   Les plats que ce dessin ne sait pas encore faire (soupes, salades, desserts…) gardent l'ancienne illustration. */
(function(root){
if(typeof root.plateImg!=='function')return;
const old=root.plateImg,CACHE=new Map();
const rng=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}return()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return(h%100000)/100000}};
const N=s=>(typeof norm==='function'?norm(s):String(s).toLowerCase());
const SAUCE_COUL={SAUCE_CURRY_COCO:['#e8b043','#f6d27c'],SAUCE_TOMATE_COCO:['#d9692e','#f0a35a'],SAUCE_TOMATE:['#c3341f','#e0583a'],SAUCE_ARRABBIATA:['#b82c1a','#dc4b2c'],
 SAUCE_POIVRE:['#c9ab7a','#e6d2a6'],SAUCE_CHAMPIGNONS:['#c3a078','#e3c9a2'],SAUCE_MOUTARDE_CREME:['#e3c35c','#f3df95'],SAUCE_ROQUEFORT:['#e9e3cf','#fbf8ee'],SAUCE_BECHAMEL:['#efe6cf','#fbf6e8'],
 SAUCE_MORNAY:['#ecd79c','#f8ecc4'],SAUCE_VIN_BLANC:['#e6d9b0','#f6eed4'],SAUCE_ESTRAGON:['#dfdcae','#f1efcf'],SAUCE_PAPRIKA:['#d9773d','#efa66a'],SAUCE_HERBES_CREME:['#e2e4c2','#f4f5df'],
 SAUCE_CREME_CITRON:['#efe8c4','#fbf7e2'],SAUCE_SOJA_MIEL:['#7a3a12','#b3652a'],SAUCE_AIGRE_DOUCE:['#c8461d','#e87a3d'],SAUCE_BARBECUE:['#6e2a14','#a4472a'],SAUCE_PESTO:['#4f7f22','#7fae3d'],
 SAUCE_CHIMICHURRI:['#3f6f1d','#6f9f35'],SAUCE_GREMOLATA:['#4d8a25','#86b84a'],SAUCE_VIERGE:['#d4412b','#f0b04a'],SAUCE_POIVRONS:['#d24a24','#ee7a45'],SAUCE_BEURRE_CITRON:['#f0d178','#fbe9ab'],
 SAUCE_YAOURT:['#f4f1e6','#ffffff'],SAUCE_TZATZIKI:['#eef0e2','#ffffff'],SAUCE_BLANCHE_AIL:['#f3f1e8','#ffffff'],SAUCE_YAOURT_CURRY:['#f1d98e','#fbefc6'],SAUCE_YAOURT_CUMIN_MENTHE:['#ecebd8','#fbfbef'],
 SAUCE_FROMAGE_BLANC_CIBOULETTE:['#f4f2ea','#ffffff'],SAUCE_ANDALOUSE_YAOURT:['#e9a072','#f6c9a6'],SAUCE_COCKTAIL_YAOURT:['#ef9c86','#f8c6b6'],SAUCE_SAMOURAI_YAOURT:['#e57f52','#f5ad87'],
 SAUCE_TAHINI:['#d9c19a','#efe0c4'],SAUCE_VINAIGRETTE:['#d8b445','#efd57a'],SAUCE_BALSAMIQUE_MIEL:['#5a2e1c','#8a4b2c'],SAUCE_MOUTARDE_MIEL:['#d9a52a','#efcc63']};
const FROIDE=/YAOURT|TZATZIKI|BLANCHE|FROMAGE_BLANC|ANDALOUSE|COCKTAIL|SAMOURAI|TAHINI|VINAIGRETTE|BALSAMIQUE|MOUTARDE_MIEL|CHIMICHURRI|PESTO/;
function analyser(r){const names=String(r[4]||'').split('|').map(x=>N(x.split(';')[0])),t=N(r[1]),has=re=>names.some(n=>re.test(n))||re.test(t);const m=r[11]||{};
 let prot=null;
 if(has(/boulette/))prot='boulettes';else if(has(/burger/)&&has(/hache/))prot='burger';else if(has(/hache/))prot=(has(/tomates concassees/)&&has(/pate|spaghetti/))?'bolo':'galette';
 else if(has(/saucisse|chipolata|merguez/))prot='saucisses';else if(has(/^steak|entrecote|bavette/))prot='steak';else if(has(/cuisse/))prot='cuisse';
 else if(has(/saumon|truite/))prot='saumon';else if(has(/poisson|cabillaud|colin|merlu|lieu|eglefin|dorade|\bbar\b|thon(?! en)|maquereau|sardine/))prot='poisson';
 else if(has(/crevette/))prot='crevettes';else if(has(/tofu/))prot='tofu';else if(has(/falafel/))prot='falafels';else if(has(/pois chiches/))prot='poischiches';else if(has(/lentilles/))prot='lentilles';
 else if(has(/lardons|bacon|jambon|chorizo/))prot='lardons';
 else if(has(/emince|morceaux|bœuf a braiser|boeuf a braiser|porc/))prot='emince';else if(has(/filets? de poulet|escalope|poulet|dinde|volaille/))prot='filet';else if(has(/oeuf/)&&!has(/farine/))prot='oeufs';
 const fec=has(/^riz|\briz\b/)?'riz':has(/quinoa/)?'quinoa':has(/semoule|boulgour|couscous/)?'semoule':has(/spaghetti|tagliatelle|linguine/)?'spag':has(/nouille|vermicelle/)?'nouilles':has(/pates|penne|macaroni|fusilli|coquillette/)?'pates':has(/potatoes/)?'potatoes':has(/puree/)?'puree':has(/pommes? de terre/)?'pdt':null;
 const legs=[];const L=[['brocoli',/brocoli/],['haricots',/haricots verts/],['carottes',/carotte/],['courgettes',/courgette/],['epinards',/epinard/],['tomates',/^tomates?$|tomates cerises|^tomate /],['poivrons',/poivron/],['champignons',/champignon/],['poireaux',/poireau/],['salade',/laitue|salade|roquette|mesclun/],['petitspois',/petits pois/]];
 for(const [k,re] of L)if(names.some(n=>re.test(n)))legs.push(k);
 let sauce=null,froide=false;if(m.sauce&&SAUCE_COUL[m.sauce]){sauce=SAUCE_COUL[m.sauce];froide=FROIDE.test(m.sauce)}
 else if(has(/lait de coco/))sauce=has(/tomate/)?SAUCE_COUL.SAUCE_TOMATE_COCO:SAUCE_COUL.SAUCE_CURRY_COCO;else if(has(/sauce soja/)&&has(/miel/))sauce=SAUCE_COUL.SAUCE_SOJA_MIEL;
 else if(has(/tomates concassees|coulis|sauce tomate/))sauce=SAUCE_COUL.SAUCE_TOMATE;else if(has(/pesto/))sauce=SAUCE_COUL.SAUCE_PESTO;else if(has(/creme/))sauce=has(/moutarde/)?SAUCE_COUL.SAUCE_MOUTARDE_CREME:has(/champignon/)?SAUCE_COUL.SAUCE_CHAMPIGNONS:SAUCE_COUL.SAUCE_BECHAMEL;
 else if(has(/yaourt|fromage blanc/)){sauce=SAUCE_COUL.SAUCE_YAOURT;froide=true}
 return {prot,fec,legs:legs.slice(0,2),sauce,froide,herbes:has(/persil|ciboulette|coriandre|basilic|menthe|aneth|estragon/),citron:has(/citron/),poivre:has(/poivre/)||/poivre/.test(t),paprika:has(/paprika|curry/),fromage:has(/parmesan|gruyere|emmental|cheddar|mozzarella/)}}
function dessiner(r){const A=analyser(r);if(!A.prot&&!A.fec)return null;const key=r[1]+'|'+r[4],rnd=rng(key),R=(a,b)=>a+rnd()*(b-a),o=[],P=s=>o.push(s);
 const sc=(cx,cy,rad,n,f)=>{for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*rad;f(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.72,rnd()*360,i)}};
 const f1=v=>v.toFixed(1);
 /* ---- définitions : dégradés, ombres ---- */
 P(`<defs><linearGradient id="bois" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6440"/><stop offset=".5" stop-color="#b47a4f"/><stop offset="1" stop-color="#8a5634"/></linearGradient>
 <radialGradient id="ass" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#f6f2eb"/><stop offset="1" stop-color="#e3dccf"/></radialGradient>
 <radialGradient id="fond" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fbf9f5"/><stop offset="1" stop-color="#ede7dc"/></radialGradient>
 <filter id="om" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2" dy="4" stdDeviation="4" flood-color="#3b2414" flood-opacity=".28"/></filter>
 <filter id="om2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="2" stdDeviation="1.6" flood-color="#2b1a0e" flood-opacity=".3"/></filter>
 <radialGradient id="dore" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#e9b86a"/><stop offset=".7" stop-color="#c88a3c"/><stop offset="1" stop-color="#9c6227"/></radialGradient>
 <radialGradient id="brun" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#9a5530"/><stop offset=".7" stop-color="#6e3519"/><stop offset="1" stop-color="#4a210e"/></radialGradient>
 <radialGradient id="rizg" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e1cf"/></radialGradient>
 ${A.sauce?`<radialGradient id="sau" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="${A.sauce[1]}"/><stop offset="1" stop-color="${A.sauce[0]}"/></radialGradient>`:''}</defs>`);
 /* ---- table, serviette, couverts ---- */
 P(`<rect width="400" height="300" fill="url(#bois)"/>`);for(let i=0;i<9;i++){const y=R(0,300);P(`<path d="M0 ${f1(y)} Q120 ${f1(y+R(-8,8))} 220 ${f1(y+R(-6,6))} T400 ${f1(y+R(-8,8))}" stroke="#7a4a2c" stroke-width="${f1(R(.6,1.6))}" fill="none" opacity=".35"/>`)}
 P(`<g filter="url(#om)"><path d="M-10 -10 L95 -10 L70 70 L-10 92z" fill="#f3ead8"/><path d="M8 -10 L8 84 M26 -10 L22 78 M44 -10 L36 74 M62 -10 L50 70" stroke="#d96b3b" stroke-width="3" opacity=".55"/></g>`);
 P(`<g filter="url(#om2)" fill="#d9d9d9" stroke="#b9b9b9" stroke-width=".8"><rect x="360" y="70" width="7" height="150" rx="3.5"/><path d="M352 30 h23 v34 q0 12 -11.5 12 q-11.5 0 -11.5 -12z"/><path d="M357 30 v26 M363.5 30 v26 M370 30 v26" stroke="#a9a9a9"/></g>`);
 /* ---- assiette ---- */
 const C={x:196,y:152};P(`<g filter="url(#om)"><circle cx="${C.x}" cy="${C.y}" r="132" fill="url(#ass)"/></g><circle cx="${C.x}" cy="${C.y}" r="102" fill="url(#fond)"/><circle cx="${C.x}" cy="${C.y}" r="102" fill="none" stroke="#ddd5c7" stroke-width="2"/><path d="M${C.x-110} ${C.y-60} A125 125 0 0 1 ${C.x+40} ${C.y-124}" stroke="#ffffff" stroke-width="5" fill="none" opacity=".8"/>`);
 /* sauce froide : petit ramequin à côté de l'assiette */
 if(A.sauce&&A.froide)P(`<g filter="url(#om)"><circle cx="336" cy="252" r="34" fill="#f6f1e8"/><circle cx="336" cy="252" r="27" fill="url(#sau)"/><ellipse cx="327" cy="244" rx="10" ry="5" fill="#fff" opacity=".45"/></g>${A.herbes?[0,1,2,3,4].map(i=>`<circle cx="${f1(336+R(-14,14))}" cy="${f1(252+R(-12,12))}" r="1.6" fill="#3f8a35"/>`).join(''):''}`);
 const S={x:150,y:166},Q={x:222,y:126},V={x:236,y:200};P(`<g transform="translate(${C.x} ${C.y}) scale(1.22) translate(${-C.x} ${-C.y})">`);
 /* ---- féculent ---- */
 const fec=A.fec;P('<g filter="url(#om2)">');
 if(fec==='riz'||fec==='semoule'||fec==='quinoa'){const base=fec==='riz'?'url(#rizg)':fec==='semoule'?'#e7cf92':'#e3d2a6';P(`<ellipse cx="${S.x}" cy="${S.y}" rx="58" ry="46" fill="${base}"/>`);
  sc(S.x,S.y,50,fec==='riz'?150:200,(x,y,a)=>P(fec==='riz'?`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3.6" ry="1.5" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="#fffdf8" stroke="#ddd3bd" stroke-width=".4"/>`:`<circle cx="${f1(x)}" cy="${f1(y)}" r="${fec==='quinoa'?1.6:1.1}" fill="${fec==='quinoa'?(rnd()<.2?'#b5523a':'#f3e6c4'):'#d9b96c'}" ${fec==='quinoa'?'stroke="#c9b27e" stroke-width=".5"':''}/>`));
  P(`<ellipse cx="${S.x-14}" cy="${S.y-16}" rx="22" ry="12" fill="#fff" opacity=".35"/>`)}
 else if(fec==='pates'){for(let i=0;i<48;i++){const x=S.x+R(-46,46),y=S.y+R(-34,34);if(((x-S.x)/50)**2+((y-S.y)/40)**2>1)continue;const a=R(0,180);P(`<g transform="rotate(${a|0} ${f1(x)} ${f1(y)})"><rect x="${f1(x-11)}" y="${f1(y-4.5)}" width="22" height="9" rx="3" fill="#efc35f" stroke="#c99a35" stroke-width=".8"/><path d="M${f1(x-7)} ${f1(y-4)} v8 M${f1(x)} ${f1(y-4)} v8 M${f1(x+7)} ${f1(y-4)} v8" stroke="#d7aa45" stroke-width=".7"/></g>`)}}
 else if(fec==='spag'||fec==='nouilles'){const col=fec==='nouilles'?'#e9c373':'#efcb6c';for(let i=0;i<20;i++){const rr=R(8,46),a0=R(0,6.28);P(`<path d="M${f1(S.x+Math.cos(a0)*rr)} ${f1(S.y+Math.sin(a0)*rr*.75)} A${f1(rr)} ${f1(rr*.75)} 0 1 1 ${f1(S.x+Math.cos(a0+2.4)*rr)} ${f1(S.y+Math.sin(a0+2.4)*rr*.75)}" stroke="${col}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`)}for(let i=0;i<6;i++){const rr=R(8,40),a0=R(0,6.28);P(`<path d="M${f1(S.x+Math.cos(a0)*rr)} ${f1(S.y+Math.sin(a0)*rr*.75)} A${f1(rr)} ${f1(rr*.75)} 0 0 1 ${f1(S.x+Math.cos(a0+1.4)*rr)} ${f1(S.y+Math.sin(a0+1.4)*rr*.75)}" stroke="#fff3c9" stroke-width="1.4" fill="none" opacity=".7"/>`)}}
 else if(fec==='potatoes'||fec==='pdt'){for(let i=0;i<13;i++){const x=S.x+R(-40,40),y=S.y+R(-30,30),a=R(0,360);P(fec==='potatoes'?`<g transform="rotate(${a|0} ${f1(x)} ${f1(y)})"><path d="M${f1(x-22)} ${f1(y+6)} Q${f1(x)} ${f1(y-20)} ${f1(x+22)} ${f1(y+6)} Z" fill="url(#dore)" stroke="#7a4416" stroke-width="1.4"/><path d="M${f1(x-14)} ${f1(y+2)} Q${f1(x)} ${f1(y-10)} ${f1(x+14)} ${f1(y+2)}" stroke="#f6dc9c" stroke-width="2" fill="none" opacity=".7"/></g>`:`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="15" ry="12" fill="#efd28c" stroke="#c89a4c" stroke-width="1"/><ellipse cx="${f1(x-4)}" cy="${f1(y-4)}" rx="6" ry="3.5" fill="#fff4cf" opacity=".7"/>`)}}
 else if(fec==='puree'){P(`<ellipse cx="${S.x}" cy="${S.y}" rx="56" ry="44" fill="#f4e2ae"/><path d="M${S.x-40} ${S.y} q20 -26 40 -4 t40 -2 M${S.x-30} ${S.y+18} q18 -14 34 -2 t30 0" stroke="#e1c784" stroke-width="3" fill="none"/><ellipse cx="${S.x-10}" cy="${S.y-6}" rx="10" ry="6" fill="#f8d65a" opacity=".85"/>`)}
 P('</g>');
 if(A.sauce&&!A.froide&&(fec==='pates'||fec==='spag'||fec==='nouilles'))P(`<ellipse cx="${S.x}" cy="${S.y}" rx="50" ry="38" fill="${A.sauce[1]}" opacity=".38"/>`);
 /* ---- légumes ---- */
 const legs=A.legs.length?A.legs:(A.prot?['salade']:[]);
 legs.forEach((lg,k)=>{const c=k===0?V:{x:150,y:236},rad=k===0?40:28;P('<g filter="url(#om2)">');
  if(lg==='brocoli')sc(c.x,c.y,rad,k?7:12,(x,y)=>P(`<path d="M${f1(x)} ${f1(y+6)} l-3 12 h6z" fill="#8fb458"/><circle cx="${f1(x-7)}" cy="${f1(y)}" r="8" fill="#3d7a2a"/><circle cx="${f1(x+7)}" cy="${f1(y)}" r="8" fill="#356d24"/><circle cx="${f1(x)}" cy="${f1(y-7)}" r="9" fill="#4b8c33"/><circle cx="${f1(x-2)}" cy="${f1(y-10)}" r="3" fill="#7fb35a" opacity=".8"/>`));
  if(lg==='haricots')for(let i=0;i<(k?12:20);i++){const x=c.x+R(-rad,rad*.6),y=c.y+R(-rad*.5,rad*.5),a=R(-25,25);P(`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(R(34,46))}" height="5" rx="2.5" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="${rnd()<.5?'#4d8b2c':'#5c9b34'}"/>`)}
  if(lg==='carottes')sc(c.x,c.y,rad,k?10:18,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#e8762b"/><circle cx="${f1(x)}" cy="${f1(y)}" r="4.5" fill="#f39a4c"/><circle cx="${f1(x-2)}" cy="${f1(y-2)}" r="2" fill="#ffd2a1" opacity=".7"/>`));
  if(lg==='courgettes')sc(c.x,c.y,rad,k?10:16,(x,y,a)=>P(`<g transform="rotate(${a|0} ${f1(x)} ${f1(y)})"><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="#3f7a2c"/><circle cx="${f1(x)}" cy="${f1(y)}" r="7.2" fill="#e5e8b8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="3" fill="#d4d89a"/><path d="M${f1(x-5)} ${f1(y-5)} l2 2" stroke="#c99a3a" stroke-width="2"/></g>`));
  if(lg==='epinards')sc(c.x,c.y,rad,k?14:24,(x,y,a)=>P(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="12" ry="7" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="${rnd()<.5?'#245d22':'#2f6e2a'}"/><path d="M${f1(x-9)} ${f1(y)} h18" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" stroke="#6aa04c" stroke-width=".8"/>`));
  if(lg==='tomates')sc(c.x,c.y,rad,k?7:11,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="10" fill="#d83a26"/><circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="#ef6a4b"/><circle cx="${f1(x-2)}" cy="${f1(y+1)}" r="1.4" fill="#f9d28a"/><circle cx="${f1(x+2.5)}" cy="${f1(y-1)}" r="1.4" fill="#f9d28a"/><ellipse cx="${f1(x-3)}" cy="${f1(y-5)}" rx="3" ry="1.6" fill="#fff" opacity=".55"/>`));
  if(lg==='poivrons')for(let i=0;i<(k?10:16);i++){const x=c.x+R(-rad,rad*.5),y=c.y+R(-rad*.5,rad*.5),col=['#d8311f','#f2b31c','#e8571f'][i%3];P(`<path d="M${f1(x)} ${f1(y)} q16 -10 32 0" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(${R(-30,30)|0} ${f1(x)} ${f1(y)})"/>`)}
  if(lg==='champignons')sc(c.x,c.y,rad,k?7:12,(x,y)=>P(`<path d="M${f1(x-10)} ${f1(y)} a10 9 0 0 1 20 0 z" fill="#a9825a"/><path d="M${f1(x-9)} ${f1(y)} h18 l-3 3 h-4 v8 h-4 v-8 h-4z" fill="#efe2cc"/>`));
  if(lg==='poireaux')sc(c.x,c.y,rad,k?9:15,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#dfe8b6" stroke="#9cbf5a" stroke-width="2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="none" stroke="#b9d37c" stroke-width="1.2"/>`));
  if(lg==='salade')sc(c.x,c.y,rad,k?8:13,(x,y,a)=>P(`<path d="M${f1(x)} ${f1(y)} q14 -16 26 -2 q-6 16 -26 2z" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="${rnd()<.5?'#8cc04f':'#a6d36a'}" stroke="#6a9a35" stroke-width=".8"/>`));
  if(lg==='petitspois')sc(c.x,c.y,rad,30,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="#6fae3a"/><circle cx="${f1(x-1)}" cy="${f1(y-1)}" r="1.4" fill="#b8e08a"/>`));
  P('</g>')});
 /* ---- sauce chaude sous la protéine ---- */
 if(A.sauce&&!A.froide)P(`<g filter="url(#om2)"><path d="M${Q.x-66} ${Q.y+6} q-6 -40 50 -44 q60 -6 78 22 q16 34 -30 46 q-62 16 -98 -24z" fill="url(#sau)"/></g><ellipse cx="${Q.x-24}" cy="${Q.y-22}" rx="22" ry="7" fill="#fff" opacity=".35"/>`);
 /* ---- protéine ---- */
 const p=A.prot;P('<g filter="url(#om)">');
 if(p==='filet'||p==='emince'){const n=p==='filet'?5:9;for(let i=0;i<n;i++){const x=Q.x-44+i*(88/(n-1)),y=Q.y+R(-6,6)-(p==='emince'?R(-10,10):0),a=p==='filet'?-18:R(-40,40);P(`<g transform="rotate(${a|0} ${f1(x)} ${f1(y)})"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${p==='filet'?13:10}" ry="${p==='filet'?26:9}" fill="url(#dore)"/><ellipse cx="${f1(x+2)}" cy="${f1(y)}" rx="${p==='filet'?8:6}" ry="${p==='filet'?21:6}" fill="#f6e5c6"/>${p==='filet'?`<path d="M${f1(x-11)} ${f1(y-14)} l9 6 M${f1(x-12)} ${f1(y)} l9 6 M${f1(x-11)} ${f1(y+12)} l8 5" stroke="#7a4518" stroke-width="2.4" stroke-linecap="round"/>`:''}</g>`)}}
 if(p==='steak'){for(let i=0;i<5;i++){const x=Q.x-40+i*20,y=Q.y+R(-3,3);P(`<g transform="rotate(-12 ${f1(x)} ${f1(y)})"><rect x="${f1(x-10)}" y="${f1(y-28)}" width="19" height="56" rx="7" fill="url(#brun)"/><rect x="${f1(x-6)}" y="${f1(y-23)}" width="11" height="46" rx="5" fill="#b4594a"/><rect x="${f1(x-3.5)}" y="${f1(y-18)}" width="6" height="36" rx="3" fill="#c96a5c"/></g>`)}}
 if(p==='galette'||p==='burger'){P(`<ellipse cx="${Q.x}" cy="${Q.y}" rx="50" ry="36" fill="url(#brun)"/>`);sc(Q.x,Q.y,40,40,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="1.6" fill="#a9673d" opacity=".8"/>`));for(let k=-2;k<=2;k++)P(`<line x1="${Q.x+k*16-14}" y1="${Q.y-26}" x2="${Q.x+k*16+6}" y2="${Q.y+26}" stroke="#2f1508" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`);if(A.fromage||p==='burger')P(`<path d="M${Q.x-38} ${Q.y-18} h76 l-8 22 -12 -6 -10 18 -12 -14 -14 12 -8 -16 -12 4z" fill="#f3b22e" opacity=".92"/>`)}
 if(p==='lardons')sc(Q.x,Q.y,40,22,(x,y,a)=>P(`<rect x="${f1(x-7)}" y="${f1(y-4.5)}" width="14" height="9" rx="2.5" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="#c9675a" stroke="#8e3a2c" stroke-width="1"/><rect x="${f1(x-5)}" y="${f1(y-4)}" width="4" height="8" fill="#f3d9c6" transform="rotate(${a|0} ${f1(x)} ${f1(y)})"/>`));
 if(p==='bolo'){sc(Q.x,Q.y,40,60,(x,y,a)=>P(`<path d="M${f1(x)} ${f1(y-4)} l6 3 -1 6 -7 1 -4 -5z" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="${rnd()<.5?'#7a3a1c':'#94482a'}"/>`))}
 if(p==='boulettes')for(let i=0;i<6;i++){const x=Q.x-40+(i%3)*40+R(-4,4),y=Q.y-14+Math.floor(i/3)*28+R(-3,3);P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="url(#brun)"/><ellipse cx="${f1(x-5)}" cy="${f1(y-6)}" rx="5" ry="3" fill="#e9b58c" opacity=".55"/>`)}
 if(p==='saucisses')for(let i=0;i<3;i++){const y=Q.y-22+i*22;P(`<g transform="rotate(-8 ${Q.x} ${y})"><rect x="${Q.x-48}" y="${y-9}" width="96" height="18" rx="9" fill="url(#brun)"/><path d="M${Q.x-24} ${y-8} l-6 16 M${Q.x} ${y-8} l-6 16 M${Q.x+24} ${y-8} l-6 16" stroke="#2f1508" stroke-width="2.6" opacity=".7"/><rect x="${Q.x-40}" y="${y-6}" width="70" height="3" rx="1.5" fill="#e3a77a" opacity=".55"/></g>`)}
 if(p==='cuisse')for(let i=0;i<2;i++){const x=Q.x-28+i*56,y=Q.y-4;P(`<g transform="rotate(${i?30:-30} ${x} ${y})"><rect x="${x-4}" y="${y+16}" width="8" height="26" rx="4" fill="#f4ecdc" stroke="#d8cbb0"/><circle cx="${x-5}" cy="${y+43}" r="5" fill="#f4ecdc"/><circle cx="${x+5}" cy="${y+43}" r="5" fill="#f4ecdc"/><ellipse cx="${x}" cy="${y}" rx="24" ry="28" fill="url(#dore)"/><ellipse cx="${x-7}" cy="${y-9}" rx="8" ry="5" fill="#ffe2a8" opacity=".6"/></g>`)}
 if(p==='saumon'){P(`<g transform="rotate(-10 ${Q.x} ${Q.y})"><rect x="${Q.x-58}" y="${Q.y-28}" width="116" height="56" rx="18" fill="#f08a5d"/><rect x="${Q.x-58}" y="${Q.y-28}" width="116" height="14" rx="7" fill="#c86a3a" opacity=".8"/>${[0,1,2,3,4].map(k=>`<path d="M${Q.x-42+k*22} ${Q.y-24} q-10 24 0 48" stroke="#ffd6c1" stroke-width="3" fill="none" opacity=".85"/>`).join('')}<ellipse cx="${Q.x-20}" cy="${Q.y-10}" rx="20" ry="6" fill="#fff" opacity=".3"/></g>`)}
 if(p==='poisson'){P(`<g transform="rotate(-10 ${Q.x} ${Q.y})"><path d="M${Q.x-62} ${Q.y} q10 -30 62 -30 q52 0 62 26 q-8 30 -62 30 q-54 0 -62 -26z" fill="#fbf6ec" stroke="#e1c48a" stroke-width="5"/>${[0,1,2,3].map(k=>`<path d="M${Q.x-36+k*24} ${Q.y-22} q-8 22 0 44" stroke="#e7dcc5" stroke-width="2.2" fill="none"/>`).join('')}<path d="M${Q.x-50} ${Q.y-8} q50 -26 100 0" stroke="#d9a659" stroke-width="5" fill="none" opacity=".6"/></g>`)}
 if(p==='crevettes')for(let i=0;i<7;i++){const x=Q.x-42+(i%4)*28+R(-4,4),y=Q.y-14+Math.floor(i/4)*30;P(`<path d="M${f1(x)} ${f1(y)} a13 13 0 1 1 13 13" stroke="#f07b52" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${f1(x)} ${f1(y)} a13 13 0 1 1 13 13" stroke="#ffc1a3" stroke-width="3" fill="none" stroke-dasharray="3 4"/>`)}
 if(p==='tofu')sc(Q.x,Q.y,40,11,(x,y,a)=>P(`<rect x="${f1(x-11)}" y="${f1(y-11)}" width="22" height="22" rx="4" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="#f4e3bb" stroke="#d29a45" stroke-width="3"/>`));
 if(p==='falafels')sc(Q.x,Q.y,38,7,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="13" fill="#8a6326"/><circle cx="${f1(x-4)}" cy="${f1(y-4)}" r="4" fill="#c99d50" opacity=".7"/>`));
 if(p==='poischiches')sc(Q.x,Q.y,44,40,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#e6c27a" stroke="#c39b52" stroke-width="1"/><circle cx="${f1(x-2)}" cy="${f1(y-2)}" r="1.8" fill="#fbe7b6"/>`));
 if(p==='lentilles'){P(`<ellipse cx="${Q.x}" cy="${Q.y}" rx="56" ry="36" fill="#7d5f3e"/>`);sc(Q.x,Q.y,50,140,(x,y,a,i)=>P(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3" ry="2.2" fill="${i%3?'#6a4e33':'#a08259'}"/>`))}
 if(p==='oeufs')for(let i=0;i<2;i++){const x=Q.x-28+i*56,y=Q.y;P(`<path d="M${x-26} ${y} q-4 -24 22 -26 q30 -2 30 22 q-2 26 -28 24 q-22 -2 -24 -20z" fill="#fffdf8"/><circle cx="${x+2}" cy="${y-2}" r="11" fill="#f5b222"/><circle cx="${x-2}" cy="${y-6}" r="3.5" fill="#fff0b0" opacity=".8"/>`)}
 P('</g>');
 /* ---- nappage : filet de sauce chaude sur la protéine, reflet ---- */
 if(A.sauce&&!A.froide&&p&&!['lentilles','bolo','poischiches'].includes(p))P(`<path d="M${Q.x-40} ${Q.y-6} q14 -12 28 0 t28 0 t26 -2" stroke="${A.sauce[0]}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/><path d="M${Q.x-36} ${Q.y-8} q12 -8 22 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55"/>`);
 if(p==='bolo'&&A.sauce)P(`<ellipse cx="${Q.x}" cy="${Q.y}" rx="48" ry="32" fill="${A.sauce[0]}" opacity=".45"/>`);
 P('</g>');
 /* ---- finitions : herbes, poivre, paprika, citron, fromage ---- */
 if(A.herbes||true)sc(C.x,C.y-6,82,A.herbes?26:12,(x,y,a)=>P(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2.6" ry="1.3" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="${rnd()<.5?'#3f8a35':'#5aa648'}"/>`));
 if(A.poivre)sc(Q.x,Q.y,46,30,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r=".9" fill="#2b2118"/>`));
 if(A.paprika)sc(Q.x,Q.y,44,22,(x,y)=>P(`<circle cx="${f1(x)}" cy="${f1(y)}" r="1.1" fill="#b8321f" opacity=".8"/>`));
 if(A.fromage&&(fec==='pates'||fec==='spag'))sc(S.x,S.y-6,40,40,(x,y,a)=>P(`<rect x="${f1(x)}" y="${f1(y)}" width="5" height="1.6" transform="rotate(${a|0} ${f1(x)} ${f1(y)})" fill="#fff6cf"/>`));
 if(A.citron)P(`<g filter="url(#om2)" transform="rotate(-25 292 96)"><path d="M266 96 a26 26 0 0 1 52 0z" fill="#f2c824"/><path d="M270 96 a22 22 0 0 1 44 0z" fill="#fbe98c"/><path d="M292 96 L278 82 M292 96 L292 76 M292 96 L306 82" stroke="#f2c824" stroke-width="2"/></g>`);
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${o.join('')}</svg>`)}
root.plateImg=function(r){if(!r)return old.apply(this,arguments);const k=r[1]+'|'+r[4];if(CACHE.has(k))return CACHE.get(k);let u=null;try{const m=r[11]||{};if(!/dessert|boisson|soupe|veloute|salade|gouter|petit_dej/.test(N(r[3]+' '+r[1]))&&m.type!=='dessert')u=dessiner(r)}catch(e){u=null}
 if(!u)u=old.apply(this,arguments);CACHE.set(k,u);return u};
root.SRPlat2={dessiner,analyser};
})(window);
