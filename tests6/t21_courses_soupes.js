// 6.17.1 : test utilisateur du 10/12 (famille de 4) : quantité « infinie », doublons dans les courses, coût estimé, soupes du midi
const {R,T,H,ok,ERR}=require('./h.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(2500);
 /* 1. pièce sans poids moyen : jamais « Infinity » */
 const a=R("JSON.stringify([achatQty({name:'céleri-rave',qty:600,unit:'g'},'céleri-rave'),achatQty({name:'chou blanc',qty:300,unit:'g'},'chou blanc'),achatQty({name:'fenouil',qty:500,unit:'g'},'fenouil')])");
 console.log('   ',a);ok(!/Infinity|null/.test(a),'aucune quantité infinie (céleri-rave, chou, fenouil)');
 ok(/"qty":1,"unit":"céleri-rave/.test(a),'céleri-rave : 600 g → 1 céleri-rave (≈ 800 g)');ok(/chou blanc","qty":300,"unit":"g"/.test(a),'chou blanc sans poids moyen : on garde 300 g');
 /* 2. singulier / pluriel */
 ok(R("shopCanon('escalopes de dinde')===shopCanon('escalope de dinde')"),'« escalopes de dinde » et « escalope de dinde » : une seule ligne');
 ok(R("shopCanon('citrons')===shopCanon('citron')&&shopCanon('bananes')===shopCanon('banane')"),'citrons / citron, bananes / banane : une seule ligne');
 ok(R("shopCanon('pois chiches')==='pois chiches'&&shopCanon('petits pois')==='petits pois'"),'pas de faux singulier (pois chiches, petits pois)');
 /* 3. même aliment dans deux unités : une seule ligne */
 R("state.planner={};state.plannerPeople={};state.planner['0-1']=state.recipes.findIndex(r=>r&&r[1]==='Compote de pommes');state.planner['1-1']=state.recipes.findIndex(r=>r&&r[1]==='Crumble aux pommes');state.planner['2-6']=state.recipes.findIndex(r=>r&&r[1]==='Velouté de céleri-rave');state.week.evePeople=4;state.week.midPeople=4;state.pantry=[];state.stock=[];save()");
 const rows=JSON.parse(R("JSON.stringify(shopRows().map(x=>[x.name,x.qty,x.unit]))"));
 const can=rows.filter(x=>/cannelle/.test(x[0]));console.log('    lignes :',rows.length,JSON.stringify(rows.slice(0,40)));console.log('    cannelle :',JSON.stringify(can),'| céleri :',JSON.stringify(rows.filter(x=>/celeri/.test(x[0]))));
 ok(can.length===1,'cannelle (pincée + cuillère) : une seule ligne');ok(!rows.some(x=>!isFinite(x[1])&&x[1]!==''),'aucune quantité infinie dans la liste');
 /* 4. coût estimé */
 R("state.view='shopping';render()");const h=T(H());const m=h.match(/Coût estimé des repas : ≈ [\d,]+ €[^.]*?par personne et par repas/);console.log('   ',m&&m[0]);
 ok(!!m,'la liste de courses affiche le coût estimé et le prix par personne et par repas');
 /* 5. soupes du midi avec la séance de prep (préparation des soirs) */
 R("state.week.potageMid=2;state.week.potage=0;state.planner={};const F=prepFamilles();state.prep={repas:'eve',jour:'dim',bases:F.slice(0,1).map(f=>f.id).join(','),choix:'',done:false,soupe:true};prepRemplir()");
 const k=JSON.parse(R("JSON.stringify(Object.keys(state.planner))"));const mid=k.filter(x=>x.endsWith('-6')).length,soir=k.filter(x=>x.endsWith('-5')).length;
 console.log(`    soupes après la séance de prep : ${mid} midis, ${soir} soirs`);
 ok(mid>0&&soir===0,'soupes demandées à midi → placées à midi, pas le soir');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
