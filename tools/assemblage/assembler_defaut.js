// Calcule la version classique (choix par défaut, cuisine standard, sans objectif) d'un plat type,
// avec le même cœur que l'app (js/assemblage.js). Lit sur l'entrée : {plat, composants:[lignes], table, ING}.
// Écrit sur la sortie la ligne assemblée (JSON).
const A=require('../../js/assemblage.js');
let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const d=JSON.parse(s);const m=new Map(d.composants.map(r=>[r[1],r]));
 const choix=A.choisir(d.plat,d.table,m,{eq:A.equipement([]),leger:false,manuel:null,exclu:()=>false,kcal:r=>{const n=A.nutrition(r[4],d.ING,4);return n?n.kcal:null}});
 if(!choix){console.error('composant introuvable');process.exit(1)}
 const a=A.assembler(d.plat,choix,{ING:d.ING,kcalMax:0});delete a[11].assemblage;process.stdout.write(JSON.stringify(a))});
