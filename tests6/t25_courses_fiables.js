// 6.18.2 : liste de courses fiable (avis du 10/12) — rayons, doublons, placard unifié, unités d'achat, accords, noms complets
const {R,T,H,ok,ERR}=require('./h.js');
const fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
const ING=JSON.parse(fs.readFileSync(path.join(base,'data/ingredients.json'),'utf8')).ingredients;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(2500);
 /* 1. rayons : chaque ingrédient de la base a un rayon vérifié, et les cas signalés sont justes */
 const sans=Object.keys(ING).filter(k=>!R(`RAYON_DE[${JSON.stringify(k)}]`));ok(!sans.length,`chaque ingrédient de la base a son rayon (${Object.keys(ING).length})`+(sans.length?' — manque : '+sans.slice(0,5).join(', '):''));
 const attendu={'emmental râpé':'🥛 Crèmerie & frais','jambon blanc':'🥩 Viandes & charcuterie','merguez':'🥩 Viandes & charcuterie','haricots verts':'🥕 Fruits & légumes','œufs':'🥛 Crèmerie & frais','bœuf haché':'🥩 Viandes & charcuterie','semoule':'🍚 Pâtes, riz & légumineuses','lardons':'🥩 Viandes & charcuterie','saumon fumé':'🐟 Poissons & fruits de mer','concentré de tomate':'🥫 Épicerie','muscade':'🧂 Épices & aromates séchés','levure de boulanger':'🥫 Épicerie','nouilles aux œufs':'🍚 Pâtes, riz & légumineuses'};
 const faux=Object.entries(attendu).filter(([k,v])=>R(`shopRayon(${JSON.stringify(k)})`)!==v);ok(!faux.length,'rayons des cas signalés (emmental, jambon, merguez, haricots verts, œufs…)'+(faux.length?' — faux : '+faux.map(([k])=>k+' → '+R(`shopRayon(${JSON.stringify(k)})`)).join(', '):''));
 ok(R("shopRayon('emmental rape')")==='🥛 Crèmerie & frais'&&R("shopRayon('boeuf hache')")==='🥩 Viandes & charcuterie','rayon trouvé aussi sans accents');
 const rayons=new Set(Object.values(JSON.parse(R('JSON.stringify(RAYON_DE)'))));ok(![...rayons].some(r=>/Épicerie & condiments/.test(r)),'un seul rayon « Épicerie »');
 /* 2. scénario de l'avis : ajouts manuels + garde-manger coché */
 R(`state.planner={};state.plannerPeople={};state.sides={};state.sauceChoix={};state.stock=[];state.shopping={checked:{},edits:{},manual:[
  {name:'lait',qty:250,unit:'ml'},{name:'lait demi-écrémé',qty:1,unit:'l'},{name:'emmental râpé',qty:100,unit:'g'},{name:'jambon blanc',qty:4,unit:'tranche'},
  {name:'merguez',qty:6,unit:'pce'},{name:'haricots verts',qty:400,unit:'g'},{name:'concentré de tomate',qty:2,unit:'c. à soupe'},{name:'levure de boulanger',qty:1,unit:'sachet'},
  {name:'huile d’olive',qty:4.5,unit:'c. à soupe'},{name:"huile d'olive",qty:1,unit:'c. à soupe'},{name:'poivre',qty:2,unit:'pincée'},{name:'sel',qty:3,unit:'pincée'},{name:'ail',qty:6,unit:'gousse'},
  {name:'farine',qty:500,unit:'g'},{name:'sucre',qty:50,unit:'g'},{name:'moutarde',qty:1,unit:'c. à soupe'},{name:'muscade',qty:1,unit:'pincée'},{name:'oignon',qty:3,unit:'pce'}]};
  state.pantry=['sel','poivre','huile d’olive','farine','sucre','ail','moutarde'];save()`);
 const L=JSON.parse(R("JSON.stringify(shopRows())")),achat=L.filter(x=>!x.placard),plac=L.filter(x=>x.placard);
 console.log('    à acheter :',achat.map(x=>`${x.name} ${x.qty} ${x.unit} [${x.rayon}]`).join(' | '));console.log('    placard :',plac.map(x=>x.name+(x.hint?' ('+x.hint+')':'')).join(', '));
 const nom=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
 ok(!achat.some(x=>/^(sel|poivre|huile d.olive|farine|sucre|ail|moutarde)$/.test(nom(x.name))),'garde-manger coché : sel, poivre, huile, farine, sucre, ail, moutarde ne sont plus à acheter (même ajoutés depuis une recette)');
 ok(['sel','poivre','huile d’olive','farine','sucre','ail','moutarde'].every(n=>plac.some(x=>nom(x.name)===nom(n))),'… ils sont regroupés dans « À vérifier au placard »');
 ok(!L.some(x=>/pincée|c\. à soupe|c\. à café/.test(String(x.unit))),'aucune quantité en pincée ou en cuillère dans les articles à acheter');
 ok(plac.some(x=>/muscade/.test(x.name)),'muscade (épice, 1 pincée) : au placard, pas à acheter');
 ok(achat.filter(x=>/^lait/.test(nom(x.name))).length===1,'lait et lait demi-écrémé : une seule ligne');
 ok(!achat.some(x=>x.rayon==='🥫 Épicerie'&&/emmental|jambon|merguez|haricots verts/.test(nom(x.name))),'emmental, jambon, merguez, haricots verts : plus dans Épicerie');
 ok(achat.some(x=>x.name==='emmental râpé')&&achat.some(x=>x.name==='concentré de tomate'||x.name==='levure de boulanger'),'noms complets avec accents (emmental râpé, pas « emmental rape »)');
 ok(!achat.some(x=>/^\d|^(gousse|pincée|tranche|feuille) /.test(x.unit)&&Number(x.qty)>1),'pas de « 6 gousse » ni « 2 pincée »');
 ok(R("uniteJolie(6,'gousse')")==='gousses'&&R("uniteJolie(2,'pincée')")==='pincées'&&R("uniteJolie(1,'gousse')")==='gousse','accords : 6 gousses, 2 pincées, 1 gousse');
 const cles=achat.map(x=>nom(x.name)+'|'+x.rayon);ok(new Set(cles).size===cles.length,'aucun doublon dans les articles à acheter');
 /* 3. affichage */
 R("state.view='shopping';render()");const h=H(),t=T(h);
 ok(/À vérifier au placard/.test(t)&&/dans ton garde-manger/.test(t),'écran : section « À vérifier au placard » en bas');
 ok(/class="shop-q"/.test(h)&&/class="chip shop-x"/.test(h),'écran : quantité sur une 2e ligne, bouton ✕ séparé (plus de texte coupé)');
 const txt=R('listText()');ok(/À vérifier au placard/.test(txt)&&!/pincée/.test(txt),'texte copié : articles à acheter + une ligne « placard »');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
