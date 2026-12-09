// 6.15.0 : Daily astuce « ça existe tout fait » (doc 26)
const {R,ok,ERR,click}=require('./h.js');
setTimeout(async()=>{
 const idx=t=>R(`state.recipes.findIndex(r=>r&&r[1]===${JSON.stringify(t)})`);
 ok(R("TF_PAR.size")>=9,'tout-fait.json chargé');
 const st=idx('Sauce tomate maison'),q=idx('Quiche lorraine'),mayo=idx('Mayonnaise maison'),pesto=idx('Pesto au basilic'),vin=idx('Vinaigrette à la moutarde');
 ok(R(`!!tfOffre(state.recipes[${st}])`),'sauce tomate maison : proposée (25 min de gagnées)');
 ok(R(`!!tfOffre(state.recipes[${mayo}])`),'mayonnaise : proposée (technique délicate)');
 ok(!R(`tfOffre(state.recipes[${vin}])`),'vinaigrette : jamais proposée');
 R("state.profile.equipment=[]");ok(!R(`tfOffre(state.recipes[${pesto}])`),'pesto : pas proposé si le matériel n’est pas renseigné');
 R("state.profile.equipment=['four','plaques']");ok(!!R(`tfOffre(state.recipes[${pesto}])`),'pesto : proposé sans mixeur');
 R("state.profile.equipment=['four','plaques','robot / mixeur']");ok(!R(`tfOffre(state.recipes[${pesto}])`),'pesto : pas proposé avec un mixeur');
 // fiche : maison d'abord, wording
 const h=R(`toutFaitBox(state.recipes[${st}],${st})`);
 ok(/fait maison reste le mieux/.test(h)&&/fait très bien l’affaire/.test(h)&&/Vérifie toujours l’étiquette/.test(h)&&/plutôt transformé/.test(h),'texte : maison d’abord, « fait l’affaire », transformé, étiquette');
 ok(!/meilleur/i.test(h),'jamais « meilleur »');
 ok(/Je le prends tout fait/.test(R(`modal(${st})`)),'l’astuce apparaît bien sur la fiche (affichage 6)');
 // je le prends tout fait
 const kc0=R(`nutri(state.recipes[${q}],4).kcal`);
 await click({'data-toutfait':q+'|pate_brisee_quiche'});
 const r=JSON.parse(R(`JSON.stringify(state.recipes[${q}])`));
 ok(r[4].includes('pâte brisée;230;g')&&!/farine/.test(r[4])&&!/beurre/.test(r[4]),'quiche : pâte brisée achetée, farine et beurre retirés');
 ok(r[2]===50&&r[11].temps_maison===80,'quiche : temps recalculé (80 → 50 min)');
 ok(/Déroule la pâte brisée/.test(r[5])&&!/Prépare la pâte brisée/.test(r[5]),'quiche : l’étape de la pâte est remplacée');
 const kc1=R(`nutri(state.recipes[${q}],4).kcal`);ok(kc1>0,'kcal jamais à 0 ('+kc0+' → '+kc1+')');
 ok(R("JSON.parse(localStorage.getItem(K+'toutfait')||'{}')['Quiche lorraine']")==='pate_brisee_quiche','choix gardé');
 ok(/Revenir au fait maison/.test(R(`toutFaitBox(state.recipes[${q}],${q})`)),'bouton pour revenir au fait maison');
 // courses : la sauce choisie avec un plat suit le tout fait
 await click({'data-toutfait':st+'|sauce_tomate'});
 ok(R(`ings(state.recipes[${st}],4).map(x=>x.name).join(',')`).includes('sauce tomate cuisinée'),'sauce tomate : le pot remplace les tomates (les courses suivent)');
 await click({'data-toutfait':q+'|'});
 ok(/farine/.test(R(`state.recipes[${q}][4]`))&&R(`state.recipes[${q}][2]`)===80,'retour au fait maison');
 // allergie : pas de béchamel toute prête si allergie au gluten
 R("state.profile.allergies=['gluten'];adaptAll(true)");ok(!R(`tfOffre(state.recipes[${idx('Béchamel')}])`),'allergie : produit tout fait jamais proposé s’il contient l’allergène');
 R("state.profile.allergies=[];adaptAll(true)");
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
 process.exit(0)
},2500);
