// Tests du cœur de l'assemblage par composants (js/assemblage.js), sur le vrai catalogue.
// Lancer : node tools/assemblage/test_assemblage.js
const assert=require('assert');const fs=require('fs');const path=require('path');
const A=require('../../js/assemblage.js');
const R=path.join(__dirname,'..','..');
const CAT=JSON.parse(fs.readFileSync(path.join(R,'data/recettes.json'),'utf8'));
const ING=JSON.parse(fs.readFileSync(path.join(R,'data/ingredients.json'),'utf8')).ingredients;
const TABLE=JSON.parse(fs.readFileSync(path.join(R,'data/substitutions.json'),'utf8'));
const PLAT=CAT.find(r=>r[11]&&r[11].plat_type&&r[11].plat_type.id==='STEAK_FRITES_SALADE');
const parTitre=new Map();for(const r of CAT)if(!(r[11]||{}).quarantaine&&!(r[11]||{}).plat_type&&!parTitre.has(r[1]))parTitre.set(r[1],r);
const kcal=r=>{const n=A.nutrition(r[4],ING,4);return n?n.kcal:null};
function faire({equip=[],leger=false,manuel=null,exclu=()=>false,kcalMax=0}={}){
 const choix=A.choisir(PLAT,TABLE,parTitre,{eq:A.equipement(equip),leger,manuel,exclu,kcal});assert.ok(choix,'choix');
 const a=A.assembler(PLAT,choix,{ING,kcalMax});const c={};for(const x of choix)c[x.role]=x.o.titre;return{a,c,choix}}
let n=0;const t=(nom,f)=>{f();n++;console.log('ok -',nom)};

t('plat type présent et composants trouvés',()=>{assert.ok(PLAT);for(const g of Object.values(TABLE.groupes))for(const o of g.options)assert.ok(parTitre.has(o.titre),o.titre)});

t('sans profil : la version classique',()=>{const{a,c}=faire();
 assert.deepStrictEqual(c,{viande:'Steak de bœuf à la poêle',accompagnement:'Frites maison',legume:'Salade verte vinaigrette',sauce:'Sauce au poivre'});
 assert.strictEqual(a[1],'Steak frites salade, sauce au poivre');
 assert.strictEqual(a[1],PLAT[1],'la ligne enregistrée = la version classique');assert.strictEqual(a[4],PLAT[4]);assert.strictEqual(a[7],PLAT[7])});

t('plus léger, cuisine standard : potatoes au four, steak sans matière grasse, sauce et salade allégées',()=>{const{a,c}=faire({leger:true});
 assert.deepStrictEqual(c,{viande:'Steak de bœuf sans matière grasse',accompagnement:'Potatoes maison au four',legume:'Salade verte vinaigrette légère',sauce:'Sauce au poivre allégée'});
 assert.strictEqual(a[1],'Steak potatoes salade, sauce au poivre allégée');assert.ok(a[7]<PLAT[7]-250,`kcal ${a[7]} vs ${PLAT[7]}`)});

t('plus léger avec un air fryer : potatoes au air fryer (plus rapides)',()=>{const{c}=faire({leger:true,equip:['Four','Airfryer','Plaques']});assert.strictEqual(c.accompagnement,'Potatoes maison au air fryer')});

t('équipement d\'abord : sans four, jamais les potatoes au four',()=>{
 assert.strictEqual(faire({leger:true,equip:['micro-ondes']}).c.accompagnement,'Purée maison','sans four ni air fryer, la purée est plus légère que les frites');
 assert.strictEqual(faire({leger:true,equip:['air fryer']}).c.accompagnement,'Potatoes maison au air fryer');
 const{choix}=faire({equip:['micro-ondes']});const acc=choix.find(x=>x.role==='accompagnement');
 assert.strictEqual(acc.options.find(o=>o.titre==='Potatoes maison au four').ok,false);assert.strictEqual(acc.options.find(o=>o.titre==='Potatoes maison au four').manque,'un four')});

t('sans objectif, l\'air fryer ne remplace pas les frites',()=>{assert.strictEqual(faire({equip:['air fryer']}).c.accompagnement,'Frites maison')});

t('choix à la main : gardé s\'il est faisable, ignoré sinon',()=>{
 const x=faire({leger:true,manuel:{accompagnement:'Frites maison'}});assert.strictEqual(x.c.accompagnement,'Frites maison');assert.strictEqual(x.choix[1].raison,'manuel');
 assert.strictEqual(faire({leger:true,equip:['air fryer'],manuel:{accompagnement:'Potatoes maison au four'}}).c.accompagnement,'Potatoes maison au air fryer')});

t('goûts : un composant écarté est remplacé',()=>{const{c,choix}=faire({exclu:r=>r[1]==='Frites maison'});assert.strictEqual(c.accompagnement,'Potatoes maison au four');assert.strictEqual(choix[1].raison,'gout')});

t('tout est écarté : on garde quand même un composant (le plat sera filtré par l\'app)',()=>{const{c}=faire({exclu:r=>/Sauce/.test(r[1])});assert.strictEqual(c.sauce,'Sauce au poivre')});

t('plafond de kcal : accompagnement et sauce réduits, jamais sous 50 %',()=>{
 const{a}=faire({kcalMax:800});const f=a[11].assemblage.facteur;assert.ok(f<1&&f>=0.5,String(f));assert.ok(a[7]<=810,`kcal ${a[7]}`);assert.ok(/ramenée à \d+ %/.test(a[11].assemblage.note));
 const steak=A.lireIngs(a[4]).find(x=>x.name==='steak de bœuf');assert.strictEqual(steak.qty,600,'la viande ne bouge pas');
 const b=faire({kcalMax:200}).a;assert.strictEqual(b[11].assemblage.facteur,0.5);
 const l=faire({kcalMax:2000}).a;assert.strictEqual(l[11].assemblage.facteur,1);assert.strictEqual(l[11].assemblage.note,'')});

t('plafond de kcal intenable en réduisant : on passe aux options légères',()=>{
 const ctx={eq:A.equipement([]),leger:false,manuel:null,exclu:()=>false,kcal,ING,kcalMax:700};const a=A.assemblerProfil(PLAT,TABLE,parTitre,ctx);
 assert.ok(/Potatoes/.test(a[11].assemblage.choix[1].titre));assert.strictEqual(a[11].assemblage.choix[1].raison,'kcal');assert.ok(a[7]<=700,`kcal ${a[7]}`);assert.ok(/plafond de 700 kcal/.test(a[11].assemblage.note));
 const b=A.assemblerProfil(PLAT,TABLE,parTitre,Object.assign({},ctx,{kcalMax:850}));assert.strictEqual(b[11].assemblage.choix[1].titre,'Frites maison','réduire suffit : on garde les frites');
 const m=A.assemblerProfil(PLAT,TABLE,parTitre,Object.assign({},ctx,{manuel:{accompagnement:'Frites maison'}}));assert.strictEqual(m[11].assemblage.choix[1].titre,'Frites maison','le choix à la main reste')});

t('ingrédients fusionnés, sans doublon de nom et d\'unité',()=>{const L=A.lireIngs(faire().a[4]),k=L.map(x=>x.name+'|'+x.unit);assert.strictEqual(new Set(k).size,k.length);
 assert.strictEqual(L.find(x=>x.name==='huile d’olive').qty,4,'1 (steak) + 3 (salade)')});

t('étapes : préparations, cuissons dans l\'ordre, froid, service',()=>{const st=faire().a[11].steps.map(x=>x.text);
 assert.ok(/^Lave la salade/.test(st[0]));assert.ok(/^Épluche les pommes de terre/.test(st[3])&&/150 °C/.test(st[4]),'la préparation des frites juste avant leur cuisson');assert.ok(/^Sers le steak bien chaud avec les frites et la salade, et la sauce au poivre à part\.$/.test(st[st.length-1]));
 assert.ok(/^Juste avant de servir : dans un saladier/.test(st[st.length-2]));
 const i150=st.findIndex(x=>/150 °C/.test(x)),i180=st.findIndex(x=>/180 °C/.test(x)),iSteak=st.findIndex(x=>/Quand il reste environ 5 min : chauffe un filet d’huile/.test(x));
 assert.ok(i150>=0&&iSteak>i150&&i180>iSteak,'frites 1re cuisson → steak → 2e cuisson');
 const sl=faire({leger:true}).a[11].steps.map(x=>x.text);assert.ok(sl.some(x=>/Préchauffe le four/.test(x)));assert.ok(sl.some(x=>/^Quand il reste environ 10 min : mets l’échalote/.test(x)))});

t('plats populaires : plat + accompagnement, préparation tardive juste avant la cuisson',()=>{
 const pt=id=>CAT.find(r=>r[11]&&r[11].plat_type&&r[11].plat_type.id===id);
 const car=pt('CARBONNADE');assert.ok(car,'carbonnade');const st=car[11].steps.map(x=>x.text);
 assert.ok(/^Coupe le bœuf/.test(st[0]));const ie=st.findIndex(x=>/^Quand il reste environ 20 min : épluche/.test(x)),im=st.findIndex(x=>/mijoter 2 h/.test(x));assert.ok(ie>im,'les frites s’épluchent pendant que ça mijote');
 assert.ok(/^Restes/.test(st[st.length-1]));assert.strictEqual(car[1],'Carbonnade flamande et frites');
 const bur=pt('BURGERS_MAISON');const sb=bur[11].steps.map(x=>x.text),ic=sb.findIndex(x=>/^Cuis-les/.test(x));assert.ok(/^Forme 4 steaks/.test(sb[ic-1]),'« Cuis-les » suit les steaks');
 const m=new Map(parTitre);const choix=A.choisir(bur,TABLE,m,{eq:A.equipement([]),leger:true,manuel:null,exclu:()=>false,kcal});
 assert.ok(/poulet|dinde/.test(choix[0].o.titre),'plus léger : burger de volaille');assert.ok(/Potatoes/.test(choix[1].o.titre));
 for(const id of ['BURGER_CHEDDAR','VOL_AU_VENT','POULET_COMPOTE','BOULETS_LIEGEOISE','MOULES','NUGGETS'])assert.ok(/ et frites$/.test(pt(id)[1]),id)});

t('sans four : versions à la poêle ou au air fryer',()=>{
 const pt=id=>CAT.find(r=>r[11]&&r[11].plat_type&&r[11].plat_type.id===id);
 const ch=(id,equip,leger=false)=>A.choisir(pt(id),TABLE,parTitre,{eq:A.equipement(equip),leger,manuel:null,exclu:()=>false,kcal})[0];
 assert.strictEqual(ch('VOL_AU_VENT',[]).o.titre,'Vol-au-vent maison');
 const v=ch('VOL_AU_VENT',['plaques']);assert.strictEqual(v.o.titre,'Vol-au-vent maison, garniture seule');assert.strictEqual(v.raison,'equip');assert.strictEqual(v.sansAppareil,false);
 assert.strictEqual(ch('POULET_COMPOTE',['micro-ondes']).o.titre,'Poulet à la cocotte et compote');
 assert.strictEqual(ch('NUGGETS',['plaques']).o.titre,'Nuggets de poulet maison à la poêle');
 assert.strictEqual(ch('NUGGETS',['air fryer']).o.titre,'Nuggets de poulet maison au air fryer');
 assert.strictEqual(ch('NUGGETS',['four','air fryer'],true).o.titre,'Nuggets de poulet maison au four','plus léger : le four sans huile');
 for(const r of CAT)if(r[11]&&r[11].plat_type&&!r[11].quarantaine)for(const c of A.choisir(r,TABLE,parTitre,{eq:A.equipement(['plaques']),leger:false,manuel:null,exclu:()=>false,kcal}))assert.strictEqual(c.sansAppareil,false,r[1]+' sans four : '+c.role)});

t('équipement : orthographes du profil',()=>{assert.deepStrictEqual([...A.equipement(['Airfryer','Four'])].sort(),['air fryer','four','plaques']);assert.deepStrictEqual([...A.equipement([])].sort(),['four','plaques'])});

console.log(`${n} tests OK`);
