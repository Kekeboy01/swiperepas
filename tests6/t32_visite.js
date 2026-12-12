// 7.5.0 : la visite des menus avec Daily, après le premier parcours (une seule fois, « Passer » possible)
const {R,ok,ERR,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
const LIS=[];ctx.document.addEventListener=(t,f)=>LIS.push({t,f});ctx.document.head=ctx.document.head||{appendChild(){}};
for(const f of ['js/envies.js','js/gout.js','js/famille.js','js/parcours7.js','js/visite7.js'])try{vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f})}catch(e){ERR.push(f+': '+e.message)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const clic=ds=>{const b={dataset:ds};for(const l of LIS.filter(x=>x.t==='click'))l.f({target:{closest:()=>b},preventDefault(){},stopImmediatePropagation(){}})};
(async()=>{await wait(2500);
 ok(R("typeof visite7")==='object','visite7.js chargé');
 R("localStorage.removeItem('sr517_visite7');delete state.profile.visite7Vu;delete state.profile.mode7;state.view='home';render()");await wait(2600);
 ok(R("visite7.etape()")===null,'sans premier parcours (pas de mode lancé) : pas de visite');
 R("state.profile.mode7='soir';state.view='swipe';render()");await wait(2600);
 ok(R("visite7.etape()")===null,'pendant le swipe : pas de visite');
 R("state.view='shopping';render()");ok(R("visite7.etape()")===null,'fin du premier parcours : on laisse lire le message avant');
 await wait(2600);ok(R("visite7.etape()")===0&&R("state.view")==='home','… puis Daily commence par l’Accueil');
 const vues=[];for(let i=0;i<4;i++){clic({v7suite:''});vues.push(R("state.view")+'/'+R("visite7.ETAPES[visite7.etape()].menu"))}
 ok(vues.join(' ')==='search/search planning/planning shopping/shopping home/profile','ordre : Découvrir, Semaine, Courses, retour Accueil avec le Profil montré ('+vues.join(' ')+')');
 clic({v7profil:''});ok(R("state.view")==='profile'&&R("state.secOpen")==='gouts'&&R("visite7.etape()")===null,'« Remplir Mes repas » : Profil, Mes goûts ouvert');
 ok(R("localStorage.getItem('sr517_visite7')")==='vu'&&R("state.profile.visite7Vu")===true&&R("state.profile.invite7Vu")===true,'visite marquée vue (téléphone + compte), pas de 2e invitation au profil');
 R("state.view='home';render()");await wait(2600);ok(R("visite7.etape()")===null,'une seule fois : elle ne revient pas');
 R("visite7.refaire()");ok(R("visite7.etape()")===0,'Profil → Aide : on peut la refaire');
 clic({v7passer:''});ok(R("visite7.etape()")===null&&R("state.view")==='home'&&R("localStorage.getItem('sr517_visite7')")==='vu','« Passer la visite » : fermée tout de suite, retour à l’Accueil');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
