// 6.14.4 : à la fin de la présentation de Daily, une partie de 10 plats repères (Daily parie, la personne swipe)
const {R,T,click,H,ok,ERR,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
ctx.document.head=ctx.document.head||{appendChild(){}};ctx.MutationObserver=class{observe(){}disconnect(){}};
for(const f of ['js/predit.js','js/gout.js','js/jeu-daily.js']){try{vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f})}catch(e){ERR.push(f+': '+e.message)}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(2500);
 ok(R("!!(window.SRJeuDaily&&SRJeuDaily.pret())"),'le jeu est prêt (profil moyen chargé)');
 R("state.view='daily';state.dailyStep=DSTEPS.length-1;render()");
 await click({'data-dfinish':''});
 ok(R("state.demoJeu===true&&state.view==='daily'"),'« C’est parti » lance d’abord le jeu de démo');
 let h=T(H());console.log('   ',h.slice(0,200));
 ok(/Voyons si j’ai bien compris/.test(h)&&/Plat 1 sur 10/.test(h)&&/Daily parie/.test(h),'écran : Daily explique, plat 1 sur 10, pari');
 ok(/data-jpcarte/.test(H())&&/Glisse la carte/.test(h)&&/jp-montre/.test(H()),'la carte se glisse au doigt, avec l’explication du geste et l’animation sur le 1er plat');
 const titres=[];
 for(let k=0;k<10;k++){const c=R("SRJeuDaily._plats().carte&&SRJeuDaily._plats().carte[1]");if(!c)break;titres.push(c);R('SRJeuDaily._swipe('+(k%3?'true':'false')+')');}
 console.log('    plats :',titres.join(' | '));
 const rep=R("JSON.stringify([...SRGout.reperes().values()].map(x=>x.titre))");
 const nbRep=titres.filter(t=>rep.includes(JSON.stringify(t))).length;
 ok(titres.length===10,'10 plats joués');ok(nbRep>=6,`les premiers plats sont des repères (${nbRep}/10)`);
 ok(R("SRJeuDaily._plats().fini===true"),'partie terminée');
 R('render()');h=T(H());ok(/Daily a deviné \d+ plats sur 10/.test(h)&&/C’est parti/.test(h),'fin : score + bouton C’est parti');
 await click({'data-ddemofin':''});
 console.log('    après « C’est parti » : vue =',R("state.view"),'| étape p6 =',R("state.p6&&state.p6.step"),'|',T(H()).slice(0,160));
 ok(R("state.view")!=='home'&&R("state.view")!=='daily'&&R("localStorage.getItem(K+'onboarded')")==='true','6.17.0 : fin de la présentation → on enchaîne sur la préparation de la première semaine');
 ok(R("Object.keys(SRGout.memoire().ep||{}).length")>=5,'Daily a appris des plats joués');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
 process.exit(process.exitCode||0);
})();
