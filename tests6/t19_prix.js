// 6.16.0 : prix moyen par portion, classes € / €€ / €€€, petit budget
const {R,ok,ERR,click}=require('./h.js');
setTimeout(async()=>{
 const idx=t=>R(`state.recipes.findIndex(r=>r&&r[1]===${JSON.stringify(t)})`);
 ok(R("Object.keys(PRIX).length")>=250,'prix.json chargé');
 ok(R("PRIX_T[0]>1&&PRIX_T[1]>PRIX_T[0]&&PRIX_T[1]<6"),'seuils € / €€ / €€€ plausibles ('+R("PRIX_T.map(x=>x.toFixed(2)).join(' / ')")+' € par portion)');
 const n=R("state.recipes.filter(r=>r&&!meta(r).quarantaine&&searchType(r)==='meal').length"),c=R("state.recipes.filter(r=>r&&!meta(r).quarantaine&&searchType(r)==='meal'&&prixPortion(r)!=null).length");
 ok(c/n>0.8,`prix connu pour ${c} repas sur ${n}`);
 const m=idx('Moules marinières et frites'),p=R(`prixPortion(state.recipes[${m}])`);ok(p>3&&p<12,'moules-frites : '+p.toFixed(2)+' € par portion');
 ok(R("prixPortion([0,'x','','','eau;500;ml;E|sel;1;pincée;F',0,0,0,0,0,0,{}])")<0.2,'l’eau du robinet ne coûte rien');
 ok(R("prixPortion([0,'x','','','truc inconnu;800;g;E|riz;200;g;E',0,0,0,0,0,0,{}])")===null,'moins de 80 % du poids avec un prix : pas de prix affiché');
 const i=R("state.recipes.findIndex(r=>r&&!meta(r).quarantaine&&searchType(r)==='meal'&&prixClasse(r)==='€€€')");
 ok(/💶 ≈ [0-9]+,[0-9]{2} € · €€€/.test(R(`modal(${i})`)),'la fiche affiche le prix par portion et sa classe');
 R("state.tab6='nut'");ok(/par portion/.test(R(`modal(${i})`))&&/Open Prices/.test(R(`modal(${i})`)),'onglet Nutrition : prix détaillé et source');R("state.tab6='ing'");
 // recherche : filtre par classe de prix
 R("state.search={q:'',type:'meal',time:90}");const tous=R("searchRows().length");
 ok(/data-prixfiltre="€€€"/.test(R("search()"))&&/€ moins de [0-9],[0-9]{2} €/.test(R("search()")),'recherche : boutons Tous / € / €€ / €€€ avec les seuils');
 for(const c of ['€','€€','€€€']){await click({'data-prixfiltre':c});ok(R("searchRows().length")>0&&R(`searchRows().every(r=>prixClasse(r)===${JSON.stringify(c)})`),`filtre ${c} : seulement des plats ${c}`)}
 await click({'data-prixfiltre':''});ok(R("searchRows().length")===tous&&!R("state.search.prix"),'« Tous » enlève le filtre');
 // petit budget : les plats € passent devant au swipe
 const deck=()=>JSON.parse(R("(()=>{Object.assign(state.week,{midMeals:0,eveMeals:7,petitdej:0,collations:0,entrees:0,desserts:0,detox:0,energy:0,potage:0,potageMid:0,antigaspi:0});state.saved=[];startWeek();return JSON.stringify(state.deck.slice(0,20).map(r=>prixClasse(r)))})()"));
 R("state.profile.budget=''");const d0=deck();R("state.profile.budget='petit'");const d1=deck();
 const nb=d=>d.filter(x=>x==='€').length;console.log('   € dans les 20 premières cartes :',nb(d0),'→',nb(d1));
 ok(nb(d1)>nb(d0)&&!d1.slice(0,10).includes('€€€'),'petit budget : plus de plats € en tête, pas de €€€ dans les 10 premières cartes');
 R("state.profile.budget=''");
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
 process.exit(process.exitCode||0)
},2500);
