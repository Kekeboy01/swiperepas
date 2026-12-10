// 6.17.0 : profil flexitarien (test utilisateur du 10/12) : peu de viande rouge dans le jeu et dans le swipe, jamais deux fois le même plat dans le jeu
const {R,T,click,H,ok,ERR,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
ctx.document.head=ctx.document.head||{appendChild(){}};ctx.MutationObserver=class{observe(){}disconnect(){}};
for(const f of ['js/predit.js','js/gout.js','js/jeu-daily.js']){try{vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f})}catch(e){ERR.push(f+': '+e.message)}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ROUGE=/\bboeuf|steak|carbonnade|bavette|entrecote|bolognaise|agneau|merguez|gigot|\bveau|blanquette|vol-au-vent|stoofvlees|bourguignon|chili con carne|hachis parmentier/;
const nrm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
(async()=>{await wait(2500);
 R("state.profile.people=2;state.profile.diet='flexitarien';state.profile.disliked=['coriandre','olives','aubergine'];state.profile.loved=['poulet','poisson'];state.profile.cookTime=30;save()");
 let totalRouge=0,doublon=0;
 for(let partie=0;partie<5;partie++){
  R("state.view='daily';state.demoJeu=false;state.dailyStep=DSTEPS.length-1;render()");
  await click({'data-dfinish':''});
  const titres=[];
  for(let k=0;k<10;k++){const c=R("SRJeuDaily._plats().carte&&[SRJeuDaily._plats().carte[1],SRJeuDaily._plats().carte[4]]");if(!c)break;titres.push(c);R('SRJeuDaily._swipe('+(ROUGE.test(nrm(c[0]+' '+c[1]))?'false':'true')+')');}
  const rouges=titres.filter(c=>ROUGE.test(nrm(c[0]+' '+String(c[1]).split('|').map(x=>x.split(';')[0]).join(' '))));totalRouge+=rouges.length;
  const mots=titres.map(c=>nrm(c[0]).split(/[^a-z0-9]+/).filter(w=>w.length>4));
  for(let i=0;i<mots.length;i++)for(let j=0;j<i;j++)if(/carbonnade|bolognaise|steak|blanquette/.test(mots[i].join(' '))&&mots[i].some(w=>mots[j].includes(w)))doublon++;
  ok(!titres.some(c=>/(?<!huile d.)olive|coriandre|aubergine/.test(nrm(c[0]+' '+c[1]))),`partie ${partie+1} : aucun plat avec olives, coriandre ou aubergine`);
  console.log(`    partie ${partie+1} : ${rouges.length} viande rouge — `+titres.map(c=>c[0]).join(' | '));
  ok(titres.length===10,`partie ${partie+1} : 10 plats joués`);ok(rouges.length<=1,`partie ${partie+1} : au plus 1 plat de viande rouge (${rouges.length})`);
 }
 ok(doublon===0,'jamais deux fois le même classique dans une partie');
 /* swipe de la semaine : part de viande rouge dans les 30 premières cartes, flexitarien vs je mange de tout */
 const part=diet=>{R(`state.profile.diet='${diet}';save();state.week.eveMeals=5;state.week.midMeals=0;startWeek()`);const d=R("JSON.stringify(state.deck.slice(0,30).map(r=>{return r?r[1]+' '+String(r[4]).split('|').map(x=>x.split(';')[0]).join(' '):''}))");const L=JSON.parse(d);console.log('      ('+diet+') cartes : '+L.length+' — '+L.slice(0,6).map(x=>x.split(' ').slice(0,4).join(' ')).join(' | '));return L.filter(t=>ROUGE.test(nrm(t))).length/Math.max(1,L.length)};
 const pOmni=part('omnivore'),pFlex=part('flexitarien');
 console.log(`    viande rouge dans les 30 premières cartes de la semaine : je mange de tout ${Math.round(pOmni*100)} % → flexitarien ${Math.round(pFlex*100)} %`);
 ok(pFlex<=0.15,'flexitarien : 15 % de viande rouge au plus dans le swipe de la semaine');
 ok(pFlex<pOmni||pOmni===0,'flexitarien : moins de viande rouge que « je mange de tout »');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
 process.exit(process.exitCode||0);
})();
