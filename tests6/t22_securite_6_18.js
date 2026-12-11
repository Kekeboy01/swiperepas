// 6.18.0 : sécurité — « autre allergie » en texte libre (familles, mots entiers), filtres sauces réparés, nombre de jours demandé, fiche Santé Grossesse
const {R,T,click,H,ok,ERR,ctx}=require('./h.js');
const vm=require('vm'),fs=require('fs'),path=require('path'),base=process.argv[2]||'./';
ctx.document.head=ctx.document.head||{appendChild(){}};
try{vm.runInContext(fs.readFileSync(path.join(base,'js/envies.js'),'utf8'),ctx,{filename:'js/envies.js'})}catch(e){ERR.push('envies.js: '+e.message)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const F=(n)=>`['','${n}',0,'','${n};1;g;E','']`;
(async()=>{await wait(2500);
 /* 1. familles et mots entiers */
 R("state.profile.allergies=['agrumes'];save()");
 ok(['citron','citron vert','orange','pamplemousse','clémentine','mandarine','jus d’orange','zeste de citron'].every(n=>R(`allergyHit(${F(n)})`)),'« agrumes » exclut citron, citron vert, orange, pamplemousse, clémentine, mandarine, jus d’orange, zeste');
 ok(!R(`allergyHit(${F('citronnelle')})`)&&!R(`allergyHit(${F('poulet')})`),'« agrumes » n’exclut pas la citronnelle ni le poulet');
 const nb=R("state.recipes.filter(r=>r&&allowed(r)&&/citron|orange|pamplemousse|clementine|mandarine/.test(norm(r[4]))).length");
 ok(nb===0,`aucune recette autorisée avec un agrume (${nb})`);
 R("state.profile.allergies=['kiwi'];save()");ok(R(`allergyHit(${F('kiwis')})`)&&!R(`allergyHit(${F('kiwano')})`),'texte libre « kiwi » : kiwis exclus (mot entier)');
 R("state.profile.allergies=['fruits de mer'];save()");ok(R(`allergyHit(${F('crevettes')})`)&&R(`allergyHit(${F('moules')})`),'« fruits de mer » : crevettes et moules exclues');
 R("state.profile.allergies=['cacahuète'];save()");ok(R(`allergyHit(${F('beurre de cacahuète')})`),'« cacahuète » : beurre de cacahuète exclu (code arachides)');
 R("state.profile.allergies=['lait'];save()");ok(R(`allergyHit(${F('crème fraîche')})`)&&!R(`allergyHit(${F('laitue')})`),'puce « lait » : crème exclue, laitue non');
 /* 2. sauces : le filtre allergies filtre vraiment (avant, .length sur un booléen laissait tout passer) */
 const sauceLait=R("(()=>{const r=state.recipes.find(r=>r&&(meta(r).sauces||[]).some(n=>{const i=sauceIdx(n);return i>=0&&allergyHit(state.recipes[i])}));return r?state.recipes.indexOf(r):-1})()");
 if(sauceLait>=0){const h=R(`sauceBox(state.recipes[${sauceLait}])`);const bad=R(`(meta(state.recipes[${sauceLait}]).sauces||[]).filter(n=>{const i=sauceIdx(n);return i>=0&&allergyHit(state.recipes[i])})`);ok(!bad.some(n=>h.includes(n)),'sauces proposées : aucune avec un allergène du profil ('+bad.slice(0,2).join(', ')+' retirée)')}
 else ok(true,'sauces : aucun cas à tester');
 /* 3. champ libre dans la présentation et le profil */
 R("state.profile.allergies=[];save();state.view='daily';state.dailyStep=DSTEPS.indexOf('allergies');render()");
 ok(/Autre allergie ou aliment à exclure/.test(T(H()))&&/vérifie toujours étiquettes, sauces et traces/.test(T(H())),'présentation : champ « Autre allergie ou aliment à exclure »');
 R("ajouterAutreAllergie('agrumes, Kiwi');render()");ok(R("JSON.stringify(state.profile.allergies)")==='["agrumes","Kiwi"]'&&/agrumes/.test(T(H())),'ajout de plusieurs aliments séparés par des virgules');
 await click({'data-autrealdel':'Kiwi'});ok(R("state.profile.allergies.join()")==='agrumes','retirer un aliment exclu');
 R("state.view='profile';render()");ok(/Autre allergie/.test(T(H()))&&/agrumes/.test(T(H())),'profil : le champ libre et « agrumes » sont visibles');
 /* 4. courses : alerte si une allergie arrive après le planning */
 R("state.profile.allergies=[];state.planner={'0-1':state.recipes.findIndex(r=>r&&/citron/.test(norm(r[4]))&&allowed(r))};save();state.profile.allergies=['agrumes'];state.view='shopping';render()");
 ok(/Attention allergie/.test(T(H())),'liste de courses : alerte quand un plat du planning contient un aliment exclu');
 /* 5. nombre de jours demandé clairement */
 R("state.planner={};state.profile.allergies=[];state.profile.joursOk=false;state.profile.prepMeal=false;state.profile.mealprep='non';state.profile._mp='non';state.profile.midis=0;state.profile.soirs=5;localStorage.setItem(K+'onboarded','true');save();state.view='home';render()");
 await click({'data-go6':'preparer'});ok(/Pour combien de jours/.test(T(H())),'« Préparer ma semaine » demande d’abord le nombre de jours');
 await click({'data-wq':'jours|7'});ok(R('state.week.eveMeals')===7&&R('state.profile.soirs')===7&&R('state.profile.joursOk')===true,'7 jours → 7 soirs, retenu pour la suite');
 ok(!/Pour combien de jours/.test(T(H()))&&/Changer le nombre de jours/.test(T(H())),'ensuite : récapitulatif, avec « Changer le nombre de jours »');
 await click({'data-joursre':''});ok(/Pour combien de jours/.test(T(H())),'on peut changer le nombre de jours');await click({'data-wq':'jours|5'});ok(R('state.week.eveMeals')===5,'5 jours → 5 soirs');
 /* 6. fiche Santé : profil Grossesse sourcé */
 const D=require(path.resolve(base,'js/health-templates.js')),g=D.templates.grossesse;
 ok(!!g&&g.sources.every(k=>/^https:\/\/www\.sante\.fr\//.test(D.sources[k].url)),'profil Grossesse : sources officielles (sante.fr / Santé publique France)');
 ok(g.foods.some(f=>f[0]==='saumon fumé'&&f[1]==='AVOID')&&g.foods.some(f=>f[0]==='vin blanc'&&f[1]==='AVOID')&&g.foods.some(f=>f[0]==='cabillaud'&&f[1]==='FAVOR'),'Grossesse : saumon fumé et alcool à éviter, poisson cuit conseillé');
 ok(!g.foods.some(f=>f[1]==='STRICT_EXCLUSION'),'Grossesse : rien n’est imposé, l’utilisateur décide');
 /* 7. femme enceinte : proposition de la fiche Grossesse + protection toxoplasmose */
 R("state.profile.sensible=['enceinte'];state.profile.toxo=undefined;state.profile.health=undefined;save();state.view='profile';render()");
 let hp=T(H());ok(/Activer la fiche « Grossesse »/.test(hp)&&/Toxoplasmose/.test(hp),'« femme enceinte » cochée : Daily propose la fiche Grossesse et pose la question toxoplasmose');
 await click({'data-grossesseon':''});ok(R("grossesseActive()")&&R("(state.profile.health.foodRules.find(r=>r.foodOrFamilyId==='saumon fumé')||{}).status")==='AVOID','fiche Grossesse activée en un geste : saumon fumé « à éviter »');
 ok(R("SRHealth.decide(['','x',0,'','saumon fumé;100;g;E',''],state.profile.health).action")==='downrank','saumon fumé proposé beaucoup moins (pas interdit)');
 const tartare=R("state.recipes.findIndex(r=>r&&/tartare|carpaccio|sushi/.test(norm(r[1]).replace(/sauces? tartare/g,'')))");
 ok(R("allergyHit(['🥩','Tartare de bœuf',15,'diner','bœuf haché;400;g;E',''])"),'7.0 : grossesse = protection activée par défaut, tartare retiré');R("state.profile.grossProt=false");ok(!R("allergyHit(['🥩','Tartare de bœuf',15,'diner','bœuf haché;400;g;E',''])"),'protection désactivée et pas de choix toxoplasmose : pas de retrait');
 await click({'data-toxo':'proteger'});ok(R("state.profile.toxo")==='proteger'&&/salades en sachet/.test(T(H())),'« protège-moi » : conseils affichés (même les salades en sachet)');
 ok(R("allergyHit(['🥩','Tartare de bœuf',15,'diner','bœuf haché;400;g;E|câpres;1;c. à soupe;F',''])")&&R("allergyHit(['🐟','Carpaccio de saumon',15,'diner','saumon;300;g;E',''])"),'protection active : tartare de bœuf et carpaccio de saumon retirés');
 ok(!R("allergyHit(state.recipes.find(r=>r&&/Carpaccio d.oranges/.test(r[1]))||['','',0,'','oranges;4;pce;E',''])")&&!R("allergyHit(state.recipes.find(r=>r&&/sauce tartare/.test(r[1]))||['','',0,'','',''])"),'« carpaccio d’oranges » et « sauce tartare » restent proposés');
 const sal=R("state.recipes.findIndex(r=>r&&/salade|laitue|roquette/.test(norm(r[4]))&&/boeuf|agneau|porc/.test(norm(r[4]))&&allowed(r))");
 if(sal>=0){const c=T(R(`safetyBox(state.recipes[${sal}])`));console.log('    ',c.slice(0,200));ok(/Lave à grande eau/.test(c)&&/prête à l’emploi/.test(c)&&/(bien cuit|cuisson à cœur)/.test(c),'recette avec salade et viande : laver (même en sachet) + viande bien cuite')}
 ok(R("etapesToxo('Saisir le steak 2 min, servir saignant ou à point')").includes('bien cuit à cœur')&&!/saignant/.test(R("steps(['','',0,'','','Saisir le steak. Servir saignant'])[1].text")),'le moteur réécrit « saignant / à point » en « bien cuit à cœur »');
 R("state.profile.grossProt=false");await click({'data-toxo':'immunisee'});ok(!R("allergyHit(['🥩','Tartare de bœuf',15,'diner','bœuf haché;400;g;E',''])"),'immunisée : plus de retrait');
 R("state.profile.sensible=[];save()");ok(!/Toxoplasmose/.test(R("grossesseBox()")),'pas de bloc grossesse sans « femme enceinte »');
 /* 8. personne fragile : fenêtre « qu'est-ce que c'est ? » reliée à la fiche Santé */
 R("state.profile.sensible=['fragile'];state.profile.health=undefined;save();state.view='profile';render()");
 ok(/Quel souci de santé ?/.test(T(H())),'« souci de santé » coché : Daily demande ce que c’est');
 await click({'data-fragile':'diabete_2'});ok(R("condsSante().some(c=>c.conditionId==='diabete_2')")&&R("state.profile.health.foodRules.length")>0&&R("state.profile.health.foodRules.every(r=>r.status==='UNKNOWN')"),'« Diabète » : ajouté à la fiche Santé, recommandations « à vérifier » (rien d’imposé)');
 await click({'data-fragile':'immunite'});ok(/Défenses affaiblies/.test(T(H())),'« défenses immunitaires affaiblies » : conseil de demander au médecin');
 R("fragileAutre('Après une opération');render()");ok(/Après une opération/.test(T(H())),'situation libre ajoutée');
 await click({'data-fragile':'diabete_2'});ok(!R("condsSante().some(c=>c.conditionId==='diabete_2')"),'re-toucher retire la situation');
 await click({'data-go':'health'});ok(R("state.view")==='health','« Ouvrir ma fiche Santé » ouvre la fiche');
 R("state.profile.sensible=[];save()");ok(R("fragileBox()")==='','pas de fenêtre sans « personne fragile »');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
