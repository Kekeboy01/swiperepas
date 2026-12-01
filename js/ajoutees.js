/* SwipeRepas — RECETTES VALIDÉES DEPUIS LA PAGE ADMIN 0.1 (6.4.0-beta.26).
   Les livres scannés sur le PC deviennent des recettes réécrites par le moteur ; l'admin les valide (onglet « 📥 À valider »).
   L'app reçoit ici les recettes validées (et leurs nouveaux ingrédients avec leur nutrition), gardées sur le téléphone
   pour le hors-connexion, et les ajoute au catalogue comme les autres (swipe, recherche, courses, mode cuisine). */
(function(root){
if(typeof state==='undefined')return;
const S=state,LS='swiperepas_ajoutees';
let LISTE=null,fait=false;
try{const c=root.localStorage.getItem(LS);if(c)LISTE=JSON.parse(c)}catch(e){}
function ajouter(){if(fait||!Array.isArray(LISTE)||!S.recipes||!S.recipes.length)return false;
 const vus=new Set(S.recipes.map(r=>r[1]));let n=0;
 for(const x of LISTE){if(!x||!Array.isArray(x.r))continue;
  try{for(const [k,v] of Object.entries(x.ing||{}))if(typeof ING!=='undefined'&&!ING[k])ING[k]=v}catch(e){}
  const rm=x.r[11]&&x.r[11].remplace;if(rm){const j=S.recipes.findIndex(z=>z&&z[1]===rm);if(j>=0){const r=JSON.parse(JSON.stringify(x.r));r[11]=Object.assign({},r[11]||{},{statut:'valide',ajoutee:x.id});S.recipes[j]=r;vus.add(r[1]);n++;continue}}   /* recette du catalogue réécrite (étapes précises) : remplacée sur place */
  if(vus.has(x.r[1]))continue;const r=JSON.parse(JSON.stringify(x.r));r[11]=Object.assign({},r[11]||{},{statut:'valide',ajoutee:x.id});S.recipes.push(r);vus.add(r[1]);n++}
 fait=true;S._qg=null;S.ajoutees=n;return n>0}
const render0=root.render;root.render=function(){try{ajouter()}catch(e){}return render0.apply(this,arguments)};
function charger(){const sv=root.SRServeur;if(!sv||!sv.rpc)return;sv.rpc('recettes_ajoutees').then(d=>{if(!Array.isArray(d))return;
 try{root.localStorage.setItem(LS,JSON.stringify(d))}catch(e){}if(!fait){LISTE=d;if(typeof root.render==='function')root.render()}}).catch(()=>{})}
setTimeout(charger,0);
root.SRAjoutees={nb:()=>S.ajoutees||0,_set:d=>{LISTE=d}};
})(window);
