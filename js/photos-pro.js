/* SwipeRepas — PHOTOS DES PLATS 0.2 (index : nom du plat → fichier, une photo peut servir à plusieurs variantes)
   0.1 (6.4.0-beta.22).
   Photos créées par la personne (Gemini, Copilot… à partir des prompts fournis) et rangées dans assets/photos/<nom-du-plat>.webp.
   La liste des photos disponibles est dans assets/photos/index.json. La photo de la personne elle-même (📷) reste prioritaire. */
(function(root){
if(typeof root.img!=='function')return;
const slug=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80);
let LISTE=new Map();
fetch('./assets/photos/index.json?v='+Date.now()).then(r=>r.ok?r.json():[]).then(L=>{LISTE=new Map(Array.isArray(L)?L.map(x=>[x,x]):Object.entries(L||{}));if(LISTE.size&&typeof root.render==='function')root.render()}).catch(()=>{});
const img0=root.img;root.img=function(r){try{const t=(r&&r._sr&&r._sr.t)||(r&&r[1]);const s=slug(t);if(s&&LISTE.has(s))return './assets/photos/'+LISTE.get(s)+'.webp'}catch(e){}return img0.apply(this,arguments)};
root.SRPhotosPro={slug,nb:()=>LISTE.size};
})(window);
