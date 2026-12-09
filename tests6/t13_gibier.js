const {R,ok}=require('./h.js');
setTimeout(()=>{
 const t=(nom,titre)=>R(`(()=>{const r=state.recipes.find(x=>x&&x[4]&&x[4].includes(${JSON.stringify(nom)}+';')${titre?`&&x[1]===${JSON.stringify(titre)}`:''});return r?r[1]+' → '+JSON.stringify(swapCands(${JSON.stringify(nom)},r)):'(aucune recette)'})()`);
 for(const n of ['morceaux de porc','porc haché','chipolatas de porc','steak de bœuf','bœuf à braiser','cuisses de poulet','lapin','épaule d’agneau']){const s=t(n);console.log(n,':',s)}
 const p=t('morceaux de porc');ok(/sanglier/.test(p),'porc en morceaux → sauté de sanglier proposé');
 ok(/sanglier/.test(t('porc haché')),'porc haché → haché de sanglier proposé');
 ok(/chevreuil|biche|canard/.test(t('steak de bœuf')),'steak de bœuf → pavé de gibier ou magret proposé');
 R("state.profile.diet='sans_porc'");ok(!/porc/.test(t('bœuf à braiser').split('→')[1]),'sans porc : aucun porc proposé');
 R("state.profile.diet='vegetarien'");ok(!/sanglier|chevreuil|canard/.test(t('pois chiches')),'végétarien : aucun gibier proposé');
},2500);
