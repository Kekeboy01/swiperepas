/* DeliSwipe — PHOTOS DES PLATS 0.3 (6.4.3) : + photos faites par l'IA d'OVH sur le PC, rangées dans Supabase (dossier public « photos »,
   liste dans la table photos_plats, gardée 12 h sur le téléphone). Ordre : ta photo 📷 > photo du dossier assets > photo OVH > dessin.
   0.2 (index : nom du plat → fichier, une photo peut servir à plusieurs variantes)
   0.1 (6.4.0-beta.22).
   Photos créées par la personne (Gemini, Copilot… à partir des prompts fournis) et rangées dans assets/photos/<nom-du-plat>.webp.
   La liste des photos disponibles est dans assets/photos/index.json. La photo de la personne elle-même (📷) reste prioritaire. */
(function(root){
if(typeof root.img!=='function')return;
const slug=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80);
let LISTE=new Map();
fetch('./assets/photos/index.json?v='+Date.now()).then(r=>r.ok?r.json():[]).then(L=>{LISTE=new Map(Array.isArray(L)?L.map(x=>[x,x]):Object.entries(L||{}));if(LISTE.size&&typeof root.render==='function')root.render()}).catch(()=>{});
const img0=root.img;const SUPA='https://vpgmogaauycrozgitxnw.supabase.co',PUB='sb_publishable_m7z5qaPnCa9Zj-JHiomJrQ_W7cIfKuq',KL='deliswipe_photos_ovh';
let OVH=new Map();
try{const c=JSON.parse(localStorage.getItem(KL)||'null');if(c&&c.l)OVH=new Map(c.l)}catch(e){}
function chargerOVH(){let c=null;try{c=JSON.parse(localStorage.getItem(KL)||'null')}catch(e){}
 if(c&&c.t&&Date.now()-c.t<12*3600e3)return;
 const L=[];const page=de=>fetch(SUPA+'/rest/v1/photos_plats?select=slug,maj&order=slug',{headers:{apikey:PUB,Authorization:'Bearer '+PUB,Range:de+'-'+(de+999)}}).then(r=>r.ok?r.json():[]).then(T=>{(T||[]).forEach(x=>L.push([x.slug,String(x.maj||'').replace(/\D/g,'').slice(0,12)]));return T&&T.length===1000?page(de+1000):null});
 page(0).then(()=>{if(!L.length&&OVH.size)return;OVH=new Map(L);try{localStorage.setItem(KL,JSON.stringify({t:Date.now(),l:L}))}catch(e){}if(typeof root.render==='function')root.render()}).catch(()=>{})}
setTimeout(chargerOVH,1500);
root.img=function(r){try{const t=(r&&r._sr&&r._sr.t)||(r&&r[1]);const s=slug(t);if(s&&LISTE.has(s))return './assets/photos/'+LISTE.get(s)+'.webp';const s7=s.slice(0,70).replace(/-+$/,'');if(s7&&OVH.has(s7))return SUPA+'/storage/v1/object/public/photos/'+s7+'.webp?v='+OVH.get(s7)}catch(e){}return img0.apply(this,arguments)};
root.SRPhotosPro={slug,nb:()=>LISTE.size,nbOVH:()=>OVH.size,recharger:()=>{try{localStorage.removeItem(KL)}catch(e){}chargerOVH()}};
})(window);
