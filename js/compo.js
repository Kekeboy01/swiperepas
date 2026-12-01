/* SwipeRepas — PLATS COMPOSÉS AUTOUR D'UNE SAUCE 0.1 (6.4.0-beta.20).
   Idée de la personne : partir de la sauce et reconstruire le repas autour (protéine + féculent + légume qui s'accordent).
   Le moteur compose les plats sur le PC (règles d'accord privées) ; l'app reçoit seulement les plats finis
   (document « compositions » du serveur, gardé sur le téléphone pour le hors-connexion).
   Les plats composés deviennent des recettes comme les autres (filtres, adaptations, courses, mode cuisine)
   et, dans le swipe, environ 1 repas gardé sur 2 est un plat en sauce (règle dans envies.js). */
(function(root){
if(typeof state==='undefined')return;
const S=state,LS='swiperepas_compositions';
let DOC=null,ajoute=false;
try{const c=root.localStorage.getItem(LS);if(c)DOC=JSON.parse(c)}catch(e){}
const estCompo=r=>!!(r&&r[11]&&r[11].compose);
function versRecette(p){const m={type:'plat',compose:true,statut:'propose',creation:'COMPOSER_SAUCES_0.1',source:'moteur-sauces',portions:4,entier:false,
 steps:p.etapes.map(x=>({text:x.text,timer:x.timer||0})),sauce:p.sauce,sauce_nom:p.sauce_nom,proteine_slot:p.proteine,famille:p.famille||'sauce',
 note:p.famille==='pane'?'Assiette composée par le moteur autour d’une recette panée validée (livres scannés), avec une petite sauce froide à part.':'Plat composé par le moteur autour d’une sauce validée.'};
 return [p.emoji||'🍽️',p.titre,p.temps,p.tags,p.ings,p.etapes.map(x=>x.text).join(' '),'',p.n[0],p.n[1],p.n[2],p.n[3],m]}
function ajouter(){if(ajoute||!DOC||!Array.isArray(DOC.plats)||!S.recipes||!S.recipes.length)return false;
 const vus=new Set(S.recipes.map(r=>r[1]));let n=0;for(const p of DOC.plats){if(!p||vus.has(p.titre))continue;S.recipes.push(versRecette(p));n++}
 ajoute=true;S._qg=null;S.composes=n;return n>0}
/* au premier affichage où les recettes sont là, on ajoute les plats composés (une seule fois par lancement) */
const render0=root.render;root.render=function(){try{ajouter()}catch(e){}return render0.apply(this,arguments)};
/* mise à jour depuis le serveur : utilisée tout de suite si rien n'était en cache, sinon au prochain lancement (les numéros de recettes restent stables) */
function charger(){const sv=root.SRServeur;if(!sv||!sv.documentMoteur)return;sv.documentMoteur('compositions').then(d=>{if(!d||!Array.isArray(d.plats))return;
 try{root.localStorage.setItem(LS,JSON.stringify(d))}catch(e){}if(!ajoute){DOC=d;if(typeof root.render==='function')root.render()}}).catch(()=>{})}
setTimeout(charger,0);
root.SRCompo={estCompo,nb:()=>S.composes||0,_set:d=>{DOC=d}};
})(window);
