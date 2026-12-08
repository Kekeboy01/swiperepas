/* DeliSwipe — CUISSON SANS FOUR (6.12.2)
   Profil sans four mais avec un air fryer : les plats en morceaux qui se cuisent au four restent proposés
   (voir equipOk dans app.js) ; la fiche rappelle comment les faire à l'air fryer. */
(function(root){
if(typeof state==='undefined'||typeof root.modal!=='function'||typeof needsOven!=='function')return;
const S=state,doc=root.document;
const eq=()=>((S.profile&&S.profile.equipment)||[]).map(norm);
function astuce(r){const e=eq();if(!e.length||e.some(x=>x.includes('four'))||!e.some(x=>/air ?fryer/.test(x)))return '';const m=(r&&r[11])||{};if(m.assemblage||m.plat_type||!needsOven(r))return '';
 return `<div class="tip mat7">🍟 <b>Sans four ? À l’air fryer.</b> Compte 20 °C de moins et environ un quart de temps en moins que l’indication du four. Fais-le en deux fois si le panier est trop plein, et retourne à mi-cuisson.</div>`}
const m0=root.modal;root.modal=function(i){const h=m0.apply(this,arguments);try{if(S.sub6||S.cons6!=null)return h;const b=astuce(S.recipes[i]);if(!b)return h;const k=h.indexOf('<div class="tabs6">');return k>=0?h.slice(0,k)+b+h.slice(k):h}catch(e){return h}};
const st=doc.createElement('style');st.textContent='.mat7{margin:.6rem 0}';doc.head.appendChild(st);
root.SRMateriel={astuce};
})(window);
