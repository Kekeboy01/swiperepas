/* DeliSwipe — DAILY ASSISTANT 0.1 (6.4.0-beta.29).
   On parle à Daily comme à quelqu'un : il comprend la demande et c'est le MOTEUR qui agit (pas d'IA inventive) :
   - « j'ai envie de pâtes bolo »        → il demande ce qu'on a, puis propose les meilleures recettes (ce qu'il manque est indiqué) ;
   - « avec ce que j'ai : poulet, riz »   → recettes qui utilisent le plus ces ingrédients ;
   - « plus de poisson dans mes swipes » → les prochaines cartes vont dans ce sens (envies + moteur de goût) ; « moins de… » aussi ;
   - dans une recette : « je n'ai pas de crème » → remplacements du moteur ; « combien de temps ? », « les pâtes, combien de temps ? » ;
     « ça se garde combien de temps ? » ; « pour 6 personnes ? ».
   Fonctionne sur le téléphone, tout de suite, même sans Internet. Les questions libres pourront plus tard partir vers l'IA locale du PC.
   Rien n'est envoyé ni gardé : la conversation reste en mémoire le temps de l'écran. */
(function(root){
if(typeof state==='undefined'||typeof app==='undefined')return;
const S=state;
const N=s=>norm(String(s||'')).replace(/[’']/g,' ');
const C={ouvert:false,msgs:[],attente:null,envie:null,menu:null};
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fig=p=>root.dailyFig?root.dailyFig(p):'🧑‍🍳';
const VIDE=new Set('je j ai a de des du la le les un une pour avec et ou en au aux me moi mon ma mes on veut voudrais aimerais envie faim manger mange ce soir midi aujourd hui demain bien plat plats truc chose quelque fais faire tu peux propose proposer donne donner idee idees recette recettes svp stp merci please un peu beaucoup bon bonne'.split(' '));
const mots=t=>N(t).split(/[^a-z0-9]+/).filter(w=>w.length>1&&!VIDE.has(w));
const dire=(html,pose,actions)=>{C.msgs.push({de:'daily',html,pose:pose||'base',actions:actions||[]})};
const recette=()=>(S.modal!=null&&S.recipes[S.modal])?S.recipes[S.modal]:null;
const idx=r=>S.recipes.indexOf(r);
const carte=r=>{const i=idx(r);return {label:`📖 ${r[1].length>48?r[1].slice(0,46)+'…':r[1]} · ${r[2]} min`,act:'ouvrir',v:i}};
/* --- trouver des recettes */
function chercher(q,n){try{const old=S.search.q,ot=S.search.time,oty=S.search.type;S.search.q=q;S.search.time=9999;S.search.type='all';const L=typeof searchRows==='function'?searchRows():[];S.search.q=old;S.search.time=ot;S.search.type=oty;return L.filter(r=>r&&r[11]&&r[11].type!=='brique').slice(0,n||3)}catch(e){return[]}}
function avecCeQueJai(liste,base){const L=liste.map(x=>N(x).replace(/^(du|de la|de l|des|les|le|la|l|un|une|d|de|quelques?|un peu de|reste de)\s+/,'').trim()).filter(x=>x.length>2),pool=base&&base.length?base:S.recipes.filter(r=>typeof allowed!=='function'||allowed(r));
 const sc=pool.map(r=>{const noms=String(r[4]||'').split('|').map(x=>N(x.split(';')[0]));const ok=L.filter(x=>noms.some(n=>n.includes(x.replace(/s$/,''))));
  const manque=noms.filter(n=>!L.some(x=>n.includes(x.replace(/s$/,'')))&&!/^(sel|poivre|huile|eau)/.test(n)&&!(S.pantry||[]).some(p=>n.includes(N(p))));return {r,ok:ok.length,manque}}).filter(x=>x.ok>0);
 sc.sort((a,b)=>b.ok-a.ok||a.manque.length-b.manque.length||(Number(b.r[11]&&b.r[11].populaire||0)-Number(a.r[11]&&a.r[11].populaire||0)));return sc.slice(0,3)}
/* remplacements de cuisine courants (quand le moteur n'a pas de règle pour cet ingrédient) */
const SECOURS=[[/creme|mascarpone/,[['yaourt grec ou fromage blanc','hors du feu pour qu’il ne tranche pas'],['lait + 1 c. à soupe de farine','épaissis 2 min à feu doux'],['lait de coco','goût plus doux, parfait avec curry ou poulet']]],
 [/champignon/,[['courgettes en dés','même cuisson'],['poivrons','un peu plus sucré'],['rien','le plat reste bon sans']]],[/beurre/,[['huile d’olive ou de colza','même quantité, un peu moins']]],
 [/^lait/,[['boisson végétale (avoine, soja)','même quantité'],['eau + un peu de crème','pour une sauce']]],[/parmesan|gruyere|emmental|comte|fromage rape/,[['autre fromage râpé que tu as','emmental, gruyère, comté, mozzarella']]],
 [/echalote/,[['oignon','un demi-oignon pour une échalote']]],[/^oignon/,[['échalote','2 échalotes pour un oignon'],['poireau','le blanc, émincé']]],[/^ail/,[['ail en poudre','1/4 c. à café par gousse']]],
 [/bouillon/,[['eau + 1 pincée de sel et des herbes','ou un fond de sauce soja']]],[/vin blanc/,[['bouillon + un filet de citron','même quantité']]],[/tomates? concass|coulis|passata|pulpe/,[['tomates fraîches coupées','compte 10 min de cuisson de plus'],['concentré de tomate + eau','2 c. à soupe pour 20 cl']]],
 [/poulet|dinde/,[['dinde ou poulet','même cuisson'],['pois chiches','version végétarienne']]],[/boeuf hache|hache/,[['porc ou poulet haché','même cuisson'],['lentilles cuites','version végétarienne']]],
 [/pates|spaghetti|penne/,[['riz','adapte la cuisson'],['gnocchis','3 min dans l’eau bouillante']]],[/citron/,[['vinaigre','une cuillère suffit']]],[/oeuf/,[['rien ou 1 c. à soupe de fécule + 3 c. à soupe d’eau','pour lier']]],
 [/moutarde/,[['un peu de raifort ou de wasabi','ou simplement s’en passer']]],[/herbes|persil|basilic|ciboulette|coriandre|thym/,[['herbes séchées','3 fois moins'],['rien','pour décorer, ce n’est pas indispensable']]]];
function secours(nom){const t=N(nom);const x=SECOURS.find(([re])=>re.test(t));return x?x[1].map(([name,note])=>({name,note,available:(S.pantry||[]).some(p=>N(name).includes(N(p)))})):[]}
/* --- comprendre */
const RX={plus:/\b(plus de|davantage de|encore des?|beaucoup de)\b/,moins:/\b(moins de|pas de .*swipe|plus jamais|arrete (les|de)|evite)\b/,swipe:/\b(swipe|swip|cartes?|proposition|propose[sz]? moi|semaine)\b/,
 manque:/\b(j ai pas|je n ai pas|n ai pas|pas de|plus de .* (chez moi|dans le frigo)|remplacer|a la place|sans)\b/,temps:/\b(combien de temps|temps de cuisson|cuisson|minutes?|quand .* cuit|c est cuit|cuire combien)\b/,
 garder:/\b(garde|conserve|conserver|frigo|congel|restes?)\b/,portions:/\b(pour|on est|nous sommes|ils sont)\s*(\d+)\s*(personnes?|pers|invites?)?/,ai:/\b(j ai|il me reste|dans (mon|le) frigo|avec ce que j ai|j ai du|j ai des)\b/,
 envie:/\b(envie|j ai faim|je veux|on mange quoi|qu est ce qu on mange|propose|idee|donne moi|fais moi)\b/,salut:/^(salut|bonjour|hello|coucou|hey|yo)\b/,merci:/\b(merci|top|super|genial|parfait)\b/};
function familleDe(t){try{return (root.SREnvies?root.SREnvies.ENVIES:[]).filter(e=>e[3].test(t)).map(e=>e[0])}catch(e){return[]}}
function traitsDe(t){const out=[];const P={poulet:/poulet|volaille/,dinde:/dinde/,boeuf:/boeuf|steak|bolo/,porc:/porc|jambon|lard|saucisse/,poisson:/poisson|saumon|cabillaud|thon|colin/,mer:/crevette|moule|calamar/,vege:/vege|vegetarien|legumineuse|tofu|lentille/};
 for(const [k,re] of Object.entries(P))if(re.test(t))out.push('p:'+k);
 const F={riz:/\briz\b/,pates:/pates|spaghetti|lasagne|bolo/,frites:/frite|potatoes/,pdt:/pomme de terre|puree|stoemp/,semoule:/semoule|couscous/};for(const [k,re] of Object.entries(F))if(re.test(t))out.push('f:'+k);
 const T={pane:/pane|croustillant|nugget|cordon/,four:/four|gratin/,mijote:/mijote|carbonnade|ragout/,wok:/wok/,cru:/salade|bowl/,soupe:/soupe/};for(const [k,re] of Object.entries(T))if(re.test(t))out.push('t:'+k);
 const Cu={italien:/italien/,asiatique:/asiat|chinois|thai|japonais/,belge:/belge/,oriental:/oriental|marocain|libanais/,mexicain:/mexicain|tacos/,indien:/indien|curry/};for(const [k,re] of Object.entries(Cu))if(re.test(t))out.push('c:'+k);
 if(/leger|light|healthy|sain/.test(t))out.push('k:leger');if(/rapide|vite|express/.test(t))out.push('d:rapide');if(/epice|piquant|pimente/.test(t))out.push('s:epice');if(/creme|cremeux|fromage/.test(t))out.push('s:creme');
 return out}
function repondre(texte){const t=N(texte),r=recette();
 /* réponse à une question posée par Daily */
 if(C.attente==='ingredients'){C.attente=null;const liste=texte.split(/,|\bet\b|\n|;/).map(x=>x.trim()).filter(Boolean);
  if(/^(rien|non|pas grand chose|je sais pas)/.test(t)){const L=chercher(C.envie||'',3);return L.length?dire(`Pas de souci : voici les plus simples, je mets ce qu'il faut acheter dans la recette 🛒`,'pointer',L.map(carte)):dire(`Je n'ai rien trouvé pour « ${esc(C.envie)} ». Essaie avec d'autres mots ?`,'reflechir')}
  const base=C.envie?chercher(C.envie,60):null;const R=avecCeQueJai(liste,base&&base.length?base:null);
  if(!R.length)return dire(`Avec ça je ne trouve pas de recette${C.envie?` de ${esc(C.envie)}`:''}. Tu veux que je cherche sans tenir compte de ce que tu as ?`,'reflechir',[{label:'🔎 Oui, cherche',act:'dire',v:C.envie||texte}]);
  return dire(`Voilà ce que je te propose avec ce que tu as :<br>${R.map(x=>`• <b>${esc(x.r[1])}</b> — ${x.manque.length?`il te manque : ${esc(x.manque.slice(0,4).join(', '))}${x.manque.length>4?'…':''}`:'tu as tout ✅'}`).join('<br>')}`,'cuisiner',R.map(x=>carte(x.r)))}
 if(C.attente==='menu_n'){const m=t.match(/(\d+)/);C.menu.n=m?Math.max(1,Math.min(30,Number(m[1]))):(S.profile.people||4);C.attente='menu_pref';
  return dire(`Super, pour ${C.menu.n} ! Une envie particulière ? <small>(fête, léger, poisson, végétarien, italien, belge, rapide… ou « non »)</small>`,'reflechir',['Fête','Léger','Poisson','Belge','Non'].map(x=>({label:x,act:'dire',v:x})))}
 if(C.attente==='menu_pref'){C.attente=null;C.menu.pref=texte;return proposerMenu()}
 if(/\b(autre menu|un autre menu|change le menu)\b/.test(t)&&C.menu)return proposerMenu();
 if(/\b(menu|3 services|trois services|entree plat dessert|repas de fete|repas de noel|reveillon)\b/.test(t)){C.menu={n:null,pref:''};const m=t.match(/(\d+)\s*(personnes?|pers|invites?)/);
  const p=/(fete|noel|reveillon|nouvel an|paques|anniversaire|leger|poisson|vege|vegetarien|italien|belge|rapide)/.exec(t);if(p)C.menu.pref=p[1];
  if(m){C.menu.n=Number(m[1]);if(p)return proposerMenu();C.attente='menu_pref';return dire(`Un menu 3 services pour ${C.menu.n} 🎉 Une envie particulière ? <small>(fête, léger, poisson, végétarien, italien, belge… ou « non »)</small>`,'reflechir',['Fête','Léger','Poisson','Belge','Non'].map(x=>({label:x,act:'dire',v:x})))}
  C.attente='menu_n';return dire(`Avec plaisir ! Vous serez combien à table ?`,'reflechir',['2','4','6','8'].map(x=>({label:x+' personnes',act:'dire',v:x})))}
 if(RX.salut.test(t)&&t.length<20)return dire(`Coucou ! Dis-moi ce qui te ferait plaisir (« j'ai envie de pâtes bolo »), ce que tu veux plus souvent dans tes swipes, ou pose-moi une question sur une recette.`,'saluer');
 if(RX.merci.test(t)&&t.length<25)return dire('Avec plaisir 😊 Bon appétit !','applaudir');
 /* dans une recette */
 if(r){
  const P=t.match(RX.portions);if(P&&/personne|pers|invite|on est|nous sommes/.test(t)){const n=Math.max(1,Math.min(20,Number(P[2])));S.profile.people=n;try{save()}catch(e){};return dire(`C'est fait : la recette est calculée pour <b>${n} personnes</b> (quantités et liste de courses).`,'applaudir',[{label:'📖 Revoir la recette',act:'ouvrir',v:idx(r)}])}
  if(RX.manque.test(t)&&!RX.swipe.test(t)){const I=ings(r,S.profile.people||4),w=mots(texte).filter(x=>!/^(pas|ai|plus|remplacer|place|sans)$/.test(x));
   const g=I.find(x=>w.some(m=>N(x.name).includes(m.replace(/s$/,''))||m.includes(N(x.name).split(' ')[0])));
   if(g){let subs=(typeof subFor==='function'?subFor(g):[]).slice(0,4);if(!subs.length)subs=secours(g.name);
    if(subs.length)return dire(`Pas de <b>${esc(g.name)}</b> ? Tu peux prendre :<br>${subs.map(s=>`• <b>${esc(s.name)}</b>${s.available?' ✅ tu en as':''}${s.note?` — <small>${esc(s.note)}</small>`:''}`).join('<br>')}<br><small>Touche l'ingrédient dans la recette pour l'échanger.</small>`,'conseils');
    const ess=String(r[4]).split('|').find(x=>x.split(';')[0]===g.name);if(ess&&ess.endsWith(';F'))return dire(`<b>${esc(g.name)}</b> n'est pas indispensable : tu peux simplement t'en passer 👍`,'conseils');
    return dire(`Je n'ai pas de remplacement sûr pour <b>${esc(g.name)}</b> dans ce plat. Tu veux une recette proche sans cet ingrédient ?`,'reflechir',[{label:'🔎 Recette sans '+g.name,act:'dire',v:'sans '+g.name+' '+mots(r[1]).slice(0,2).join(' ')}])}
   }
  if(RX.garder.test(t)){const rest=steps(r).find(x=>/^restes|se garde/i.test(x.text));return dire(rest?esc(rest.text):`Au frigo dans l'heure qui suit, dans une boîte fermée : à manger dans les 48 h, réchauffé une seule fois et bien chaud. Au congélateur : jusqu'à 2 mois pour la plupart des plats cuisinés.`,'conseils')}
  if(RX.manque.test(t)&&!RX.swipe.test(t)&&mots(texte).filter(x=>!/^(pas|ai|plus|remplacer|place|sans)$/.test(x)).length)return dire(`Bonne nouvelle : il n'y a pas de <b>${esc(mots(texte).filter(x=>!/^(pas|ai|plus|remplacer|place|sans)$/.test(x)).join(' '))}</b> dans cette recette 👍`,'applaudir');
  if(RX.temps.test(t)){const E=steps(r).filter(x=>x.timer);const w=mots(texte).filter(x=>!/^(combien|temps|cuisson|minutes?|cuit|cuire|quand)$/.test(x));
   const cible=w.length?E.filter(x=>w.some(m=>N(x.text).includes(m.replace(/s$/,'')))):[];
   if(cible.length)return dire(cible.map(x=>`⏱️ <b>${x.timer} min</b> — ${esc(x.text)}`).join('<br>'),'cuisiner');
   return dire(`En tout, compte <b>${r[2]} min</b>.${E.length?`<br>${E.slice(0,5).map(x=>`⏱️ ${x.timer} min — ${esc(x.text.length>80?x.text.slice(0,78)+'…':x.text)}`).join('<br>')}`:''}<br><small>Les minuteurs se lancent depuis le mode cuisine.</small>`,'cuisiner',[{label:'🍳 Mode cuisine',act:'cuisiner',v:idx(r)}])}
 }
 /* les swipes */
 if((RX.plus.test(t)||RX.moins.test(t))&&(RX.swipe.test(t)||!r)){const moins=RX.moins.test(t)&&!RX.plus.test(t),fam=familleDe(t),tr=traitsDe(t);
  if(!fam.length&&!tr.length)return dire(`Plus de quoi ? Dis-moi par exemple « plus de poisson », « plus de plats rapides », « moins de soupes ».`,'reflechir');
  if(root.SRGout&&root.SRGout.pousser){for(const k of tr.concat(fam.map(f=>'e:'+f)))root.SRGout.pousser(k,moins?-3:3)}
  if(!moins&&fam.length){S.week.envies=Array.from(new Set(fam.concat(S.week.envies||[]))).slice(0,3)}
  if(moins&&fam.length)S.week.envies=(S.week.envies||[]).filter(k=>!fam.includes(k));
  S._envBouge=true;
  const quoi=texte.replace(/.*\b(plus|moins) de\b/i,'').replace(/\b(dans|sur) (mes|les) (swipes?|cartes?).*$/i,'').trim()||'ça';
  return dire(moins?`D'accord, <b>moins de ${esc(quoi)}</b> dans tes prochaines cartes.`:`C'est noté : <b>plus de ${esc(quoi)}</b> dans tes prochaines cartes 👍`,'applaudir',S.view==='swipe'?[]:[{label:'🃏 Préparer ma semaine',act:'go',v:'weekSetup'}])}
 /* « avec ce que j'ai » */
 if(RX.ai.test(t)&&/,|\bet\b/.test(texte)){const liste=texte.replace(/.*?(j ai|j'ai|il me reste|frigo|avec ce que j ai)\s*:?/i,'').split(/,|\bet\b/).map(x=>x.trim()).filter(Boolean);C.envie=null;C.attente='ingredients';return repondre(liste.join(','))}
 /* une envie de plat */
 if(/surprend/.test(t)){const P=S.recipes.filter(r=>r&&r[11]&&r[11].type!=='brique'&&(typeof allowed!=='function'||allowed(r))&&!/dessert|boisson|sauce|entree|accompagnement/.test(N(r[3])));
  const top=P.map(r=>[root.SRGout?root.SRGout.score(r)+Math.random():Math.random(),r]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]);return dire('Et pourquoi pas un de ceux-là ? 😋','pointer',top.map(carte))}
 const w=mots(texte);
 if(/^(comment|pourquoi|est ce que|c est quoi|qu est ce que|quel|quelle|quels|tu (as|connais|peux|sais)|peut on|on peut|combien)\b/.test(t)&&!RX.envie.test(t.replace(/^tu (as|connais|peux|sais)\b/,''))&&demanderIA(texte))return;
 if(RX.envie.test(t)||w.length&&w.length<=5){const q=w.join(' ');const L=chercher(q,40);
  if(!L.length&&demanderIA(texte))return;
  if(!L.length)return dire(`Je n'ai rien trouvé pour « ${esc(texte)} ». Tu peux me dire un plat (pâtes bolo, poulet curry…), un ingrédient, ou « surprends-moi ».`,'reflechir');
  C.envie=q;C.attente='ingredients';
  return dire(`Miam, <b>${esc(q)}</b> ! J'ai ${L.length>=40?'plein de':L.length} recettes. Qu'est-ce que tu as déjà à la maison ? <small>(écris par ex. « haché, oignon, tomates » — ou « rien »)</small>`,'reflechir',L.slice(0,2).map(carte))}
 if(demanderIA(texte))return;
 return dire(`Je n'ai pas encore compris 🙈 Je sais : proposer une recette (« j'ai envie de… »), cuisiner avec ce que tu as (« j'ai du poulet, du riz »), orienter tes swipes (« plus de poisson »), et dans une recette : remplacer un ingrédient, les temps de cuisson, la conservation, le nombre de personnes.`,'reflechir')}
/* --- MENU 3 SERVICES : entrée, plat, dessert qui vont bien ensemble */
const estDessert=r=>/dessert/.test(N(r[3]))||(r[11]&&r[11].type==='dessert');
const estEntree=r=>/(^|,)entree/.test(N(r[3]))||(r[11]&&r[11].type==='entree')||(/soupe|veloute|potage|gaspacho|carpaccio|tartare de|oeufs mimosa|verrine|bruschetta|terrine/.test(N(r[1]))&&Number(r[7]||0)<420);
const estPlat=r=>!estDessert(r)&&!estEntree(r)&&!/boisson|sauce|base|accompagnement/.test(N(r[3]))&&!(r[11]&&/brique|accompagnement|sauce/.test(r[11].type||''));
const ok=r=>r&&(typeof allowed!=='function'||allowed(r))&&!(typeof dislikeHit==='function'&&dislikeHit(r).length);
const tr=r=>root.SRGout?root.SRGout.traits(r):[];
function composerMenu(pref){const t=N(pref||''),fete=/fete|noel|reveillon|nouvel an|paques|anniversaire|invite|reception|saint/.test(t),leger=/leger|light|healthy|minceur/.test(t),
 rapide=/rapide|vite|express|simple/.test(t),vege=/vege|vegetarien|sans viande/.test(t),pref_tr=traitsDe(t).filter(k=>!/^k:|^d:/.test(k));
 const note=r=>{let s=Number(r[11]&&r[11].populaire||0)/100+(root.SRGout?0.3*root.SRGout.score(r):0)+Math.random()*0.7;const f=tr(r);
  for(const k of pref_tr)if(f.includes(k))s+=1.5;if(fete&&(r[11]&&(r[11].fete||r[11].fete_aussi)))s+=1.2;if(fete&&Number(r[2])>45)s+=0.3;
  if(leger)s-=Number(r[7]||0)/500;if(rapide&&Number(r[2])>30)s-=1.5;if(vege&&f.some(k=>/^p:(poulet|dinde|boeuf|porc|veau|agneau|poisson|mer)/.test(k)))s-=5;return s};
 const deja=(C.menu&&C.menu.vus)||new Set();const top=(f,n)=>S.recipes.filter(r=>ok(r)&&f(r)&&!deja.has(r[1])).map(r=>[note(r),r]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
 const E=top(estEntree,8),P=top(estPlat,8),D=top(estDessert,8);if(!E.length||!P.length||!D.length)return null;
 let best=null,bs=-1e9;const prot=r=>tr(r).filter(k=>k.startsWith('p:')&&!k.endsWith('aucun')),cuis=r=>tr(r).filter(k=>k.startsWith('c:')&&!k.endsWith('aucun'));
 for(const e of E)for(const p of P)for(const d of D){let s=note(e)*0.6+note(p)+note(d)*0.6;
  if(prot(e).some(k=>prot(p).includes(k)))s-=1.2;                                   // pas deux fois la même protéine
  const crem=[e,p,d].filter(r=>tr(r).includes('s:creme')||/creme|fromage/.test(N(r[1]))).length;if(crem>=2)s-=0.8*(crem-1);
  const lourd=Number(p[7]||0)>650;if(lourd&&Number(e[7]||0)>300)s-=0.8;if(lourd&&/chocolat|creme|tiramisu|fondant|brownie|gateau/.test(N(d[1])))s-=0.6;
  if(cuis(e).some(k=>cuis(p).includes(k)))s+=0.4;                                  // même univers (italien, belge…)
  if(s>bs){bs=s;best=[e,p,d]}}
 return best}
function proposerMenu(){const n=C.menu.n||S.profile.people||4,M=composerMenu(C.menu.pref);
 if(!M)return dire(`Je n'ai pas assez de recettes pour composer ce menu 😕 Essaie une autre préférence.`,'reflechir');C.menu.plats=M;C.menu.vus=C.menu.vus||new Set();M.forEach(r=>C.menu.vus.add(r[1]));
 const tot=M.reduce((a,r)=>a+Number(r[2]||0),0);
 return dire(`Voici ton menu pour <b>${n} personnes</b>${C.menu.pref&&!/^(non|rien|pas)/.test(N(C.menu.pref))?` (${esc(C.menu.pref)})`:''} :<br>🥗 <b>Entrée</b> — ${esc(M[0][1])}<br>🍽️ <b>Plat</b> — ${esc(M[1][1])}<br>🍰 <b>Dessert</b> — ${esc(M[2][1])}<br><small>Temps de préparation cumulé : environ ${tot} min. Astuce : le dessert se prépare souvent la veille.</small>`,'applaudir',
  M.map(carte).concat([{label:'🛒 Tout ajouter aux courses',act:'menucourses',v:''},{label:'🔁 Un autre menu',act:'dire',v:'autre menu'}]))}
/* --- IA de Daily : questions libres. Gratuit : 5/jour, IA du PC. Premium : 30/jour, IA OVH (fonction daily-premium). */
const CLIENT=(()=>{try{let c=root.localStorage.getItem('swiperepas_client');if(!c){c=Math.random().toString(36).slice(2)+Date.now().toString(36);root.localStorage.setItem('swiperepas_client',c)}return c}catch(e){return 'anonyme-'+Date.now()}})();
/* 6.5.6 : filet de sécurité allergènes sur TOUTES les réponses de l'IA (PC ou OVH) : « l'IA propose, la sécurité décide ».
   Si la réponse cite un aliment lié à une allergie du profil, un avertissement bien visible est ajouté en tête. */
const MOTS_ALLERG={gluten:/farine|\bpains?\b|p[aâ]tes\b|spaghetti|penne|tagliatelle|lasagne|chapelure|semoule|couscous|boulgour|\bbl[ée]\b|seigle|orge|biscuit|brioche|cro[uû]tons?|gnocchi|wrap|tortilla|pain d.[ée]pices|bi[eè]re/i,
 lait:/\blait\b|cr[eè]me|beurre|fromage|mozzarella|parmesan|emmental|gruy[eè]re|comt[ée]|cheddar|yaourt|mascarpone|ricotta|feta|ch[eè]vre|raclette|b[ée]chamel/i,
 'œufs':/(?<![bB])(oeufs?|œufs?)\b|mayonnaise|jaunes? d|blancs? d/i,arachides:/arachide|cacahu/i,'fruits à coque':/noix(?! de coco| de muscade)|noisette|amande|pistache|cajou|p[ée]can|macadamia|pralin/i,
 poisson:/saumon|thon|cabillaud|colin|merlu|truite|sardine|maquereau|poisson|anchois|surimi/i,'crustacés':/crevette|scampi|crabe|homard|langoustine|[ée]crevisse/i,mollusques:/moule|calamar|seiche|poulpe|hu[iî]tre|coquille saint|bulot/i,
 soja:/\bsoja\b|tofu|edamame|tempeh|miso/i,'sésame':/s[ée]same|tahin/i,moutarde:/moutarde/i,'céleri':/c[ée]leri/i,lupin:/lupin/i,sulfites:/\bvin\b|vinaigre|sulfite/i};
function alerteAllergie(rep){const N2=t=>String(t||'').toLowerCase();const hits=[];for(const a of (S.profile.allergies||[])){const re=MOTS_ALLERG[a]||MOTS_ALLERG[N2(a)]||new RegExp(N2(a).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');try{if(re.test(rep))hits.push(a)}catch(e){}}
 return hits.length?`<div class="bwarn"><b>⚠️ Attention allergie (${hits.map(esc).join(', ')})</b> : cette réponse cite un aliment qui peut en contenir. Ne l’utilise pas tel quel, remplace-le, et vérifie toujours les étiquettes.</div>`:''}
function demanderIA(texte){const sv=root.SRServeur;if(!sv||!sv.rpc)return false;const r=recette();
 const ctx={recette:r?{titre:r[1],temps:r[2],ingredients:String(r[4]).split('|').map(x=>x.split(';')[0]).slice(0,25),etapes:steps(r).map(x=>x.text).slice(0,12)}:null,
  aime:(S.profile.loved||[]).slice(0,8),naime:(S.profile.disliked||[]).slice(0,8),allergies:(S.profile.allergies||[]).slice(0,8),personnes:S.profile.people||4};
 const m={de:'daily',html:'Je réfléchis… 🤔',pose:'reflechir',actions:[]};C.msgs.push(m);
 const SAIT=`Je sais déjà : proposer une recette, cuisiner avec ce que tu as, orienter tes swipes, faire un menu 3 services, et dans une recette : remplacer un ingrédient, les temps, la conservation.`;
 const fin=(rep,x)=>{const reste=x&&x.reste!=null?(x.reste===0?`<br><small>C’était ta dernière question à l’IA pour aujourd’hui${x.premium?'':' (5 par jour en gratuit, 30 en premium)'}.</small>`:x.reste===1?'<br><small>Il te reste 1 question à l’IA aujourd’hui.</small>':''):'';
  m.html=alerteAllergie(rep)+esc(rep).replace(/\n/g,'<br>')+'<br><small>✨ réponse de l’IA de Daily — vérifie toujours les allergies sur l’étiquette.</small>'+reste;m.pose='saluer';afficher()};
 sv.rpc('daily_poser2',{client_id:CLIENT,texte:texte.slice(0,300),ctx}).then(x=>{
  if(!x||x.erreur==='limite'){m.html=x&&x.erreur==='limite'?`Tu as utilisé tes ${x.limite||5} questions à l’IA pour aujourd’hui 🙂 Reviens demain${x.premium?'':', ou passe en premium pour en avoir 30 par jour'}. ${SAIT}`:`Je n'ai pas compris 🙈 ${SAIT}`;afficher();return}
  if(!x.id)throw 0;const id=x.id;let n=0,max=x.cible==='ovh'?30:25;
  if(x.cible==='ovh'&&sv.fonction)sv.fonction('daily-premium',{qid:id,client_id:CLIENT}).then(f=>{if(f&&f.ok&&f.reponse){n=999;fin(f.reponse,x)}}).catch(()=>{});
  const tic=()=>{if(n>=999)return;n++;sv.rpc('daily_reponse',{qid:id,client_id:CLIENT}).then(y=>{if(n>=999)return;if(y&&y.statut==='repondu'&&y.reponse){n=999;fin(y.reponse,x);return}
   if(n<max)setTimeout(tic,2000);else{m.html=`Je ne peux pas répondre à ça pour l'instant (je me repose un peu 😴, réessaie plus tard). ${SAIT}`;afficher()}}).catch(()=>{if(n<max)setTimeout(tic,2000)})};setTimeout(tic,2500)})
 .catch(()=>{m.html=`Je n'ai pas compris 🙈 et je ne peux pas demander à mon cerveau pour l'instant. ${SAIT}`;afficher()});
 return true}
/* --- affichage */
function vue(){const r=recette();return `<div class="dl-fond" data-dlfermer></div><section class="dl-panneau" role="dialog" aria-label="Parler à Daily">
 <header class="dl-tete">${fig('saluer')}<div><b>Daily</b><small>${r?'à propos de : '+esc(r[1].slice(0,40)):'ton assistant cuisine'}</small></div><button class="dl-x" data-dlfermer aria-label="Fermer">✕</button></header>
 <div class="dl-fil">${C.msgs.map(m=>m.de==='moi'?`<p class="dl-moi">${esc(m.texte)}</p>`:`<div class="dl-lui"><p>${m.html}</p>${(m.actions||[]).map(a=>`<button class="chip" data-dlact="${a.act}" data-dlv="${esc(a.v)}">${esc(a.label)}</button>`).join('')}</div>`).join('')}</div>
 <div class="dl-sugg">${(r?["Je n'ai pas de crème","Combien de temps ?","Pour 6 personnes","Ça se garde ?"]:["Fais-moi un menu 3 services","J'ai envie de pâtes bolo","Plus de poisson dans mes swipes","J'ai du poulet et du riz","Surprends-moi"]).map(s=>`<button class="chip" data-dlsugg="${esc(s)}">${esc(s)}</button>`).join('')}</div>
 <form class="dl-saisie" data-dlform><input data-dlin placeholder="Écris à Daily…" autocomplete="off" enterkeyhint="send"><button class="btn" type="submit">➤</button></form></section>`}
let boite=null;
function afficher(){if(!C.ouvert){if(boite){boite.remove();boite=null}return}if(!boite){boite=document.createElement('div');boite.className='dl-boite';document.body.appendChild(boite)}
 boite.innerHTML=vue();const fil=boite.querySelector('.dl-fil');if(fil)fil.scrollTop=fil.scrollHeight;const inp=boite.querySelector('[data-dlin]');if(inp&&!('ontouchstart' in root))inp.focus()}
function ouvrir(){C.ouvert=true;if(!C.msgs.length){const r=recette();dire(r?`Une question sur <b>${esc(r[1])}</b> ? Un ingrédient qui manque, un temps de cuisson, le nombre de personnes…`:`Salut ! Qu'est-ce qui te ferait plaisir ? Je peux te trouver une recette, cuisiner avec ce que tu as, ou orienter tes swipes.`,'saluer')}afficher()}
function envoyer(texte){texte=String(texte||'').trim();if(!texte)return;C.msgs.push({de:'moi',texte});try{repondre(texte)}catch(e){dire('Oups, je me suis emmêlé les pinceaux 😅 Réessaie avec d\'autres mots ?','reflechir')}afficher();if(S._envBouge&&typeof root.render==='function'&&S.view==='swipe')root.render()}
document.addEventListener('submit',e=>{if(!e.target.matches||!e.target.matches('[data-dlform]'))return;e.preventDefault();const i=e.target.querySelector('[data-dlin]');const v=i.value;i.value='';envoyer(v)},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-dlouvrir],[data-dlfermer],[data-dlsugg],[data-dlact]');if(!b)return;
 if(b.hasAttribute('data-dlouvrir')){e.preventDefault();e.stopPropagation();return ouvrir()}
 if(b.hasAttribute('data-dlfermer')){C.ouvert=false;return afficher()}
 if(b.dataset.dlsugg)return envoyer(b.dataset.dlsugg);
 const a=b.dataset.dlact,v=b.dataset.dlv;
 if(a==='ouvrir'){C.ouvert=false;afficher();S.modal=Number(v);root.render();return}
 if(a==='cuisiner'){C.ouvert=false;afficher();S.cook=Number(v);S.modal=null;S.cookStep=0;root.render();return}
 if(a==='go'){C.ouvert=false;afficher();S.modal=null;S.view=v;root.render();return}
 if(a==='menucourses'&&C.menu&&C.menu.plats){const n=C.menu.n||S.profile.people||4;for(const r of C.menu.plats)for(const x of ings(r,n))S.shopping.manual.push({key:'r-'+Date.now()+'-'+Math.random(),...x});try{save()}catch(e){};dire(`C'est ajouté à ta liste de courses 🛒 (pour ${n} personnes).`,'applaudir',[{label:'🛒 Voir la liste',act:'go',v:'shopping'}]);return afficher()}
 if(a==='dire')return envoyer(v)},true);
/* bouton flottant : accueil, swipe et fiche recette */
const render0=root.render;root.render=function(){const out=render0.apply(this,arguments);try{let f=document.querySelector('.dl-fab');const montrer=S.view!=='cook'&&S.cook==null&&S.view!=='daily'&&S.view!=='inscription'&&S.view!=='shopping'&&/* 6.18.2 : dans les courses, la bulle cachait les ✕ */!document.querySelector('.accord7');/* 6.17.2 : la bulle ne cache plus « Installer », la connexion ni les liens légaux */
 if(montrer&&!f){f=document.createElement('button');f.className='dl-fab';f.setAttribute('data-dlouvrir','');f.setAttribute('aria-label','Parler à Daily');f.innerHTML=`${fig('saluer')}<span>💬</span>`;document.body.appendChild(f)}
 if(f)f.style.display=montrer?'':'none'}catch(e){}return out};
const st=document.createElement('style');st.textContent=`.dl-fab{position:fixed;right:14px;bottom:86px;z-index:60;width:62px;height:62px;border-radius:50%;border:0;background:#fff;box-shadow:0 6px 18px #0003;padding:0;cursor:pointer}
.dl-fab .daily-fig{width:58px;height:58px;object-fit:contain;border-radius:50%}.dl-fab span{position:absolute;right:-4px;top:-4px;background:#A92F55;color:#fff;border-radius:50%;width:24px;height:24px;font-size:.8rem;display:grid;place-items:center}
.dl-boite{position:fixed;inset:0;z-index:80}.dl-fond{position:absolute;inset:0;background:#0006}.dl-panneau{position:absolute;left:0;right:0;bottom:0;max-height:86vh;background:#FFF8EC;border-radius:22px 22px 0 0;display:flex;flex-direction:column;box-shadow:0 -6px 24px #0003}
.dl-tete{display:flex;align-items:center;gap:.6rem;padding:.7rem .9rem;border-bottom:1px solid #EFE3CB}.dl-tete .daily-fig{width:44px;height:44px;object-fit:contain}.dl-tete div{flex:1;display:flex;flex-direction:column}.dl-tete small{color:#5E6B62}.dl-x{border:0;background:none;font-size:1.3rem;cursor:pointer}
.dl-fil{overflow:auto;padding:.8rem;display:flex;flex-direction:column;gap:.5rem;min-height:30vh}.dl-moi{align-self:flex-end;background:#A92F55;color:#fff;padding:.55rem .8rem;border-radius:16px 16px 4px 16px;max-width:82%;margin:0}
.dl-lui{align-self:flex-start;max-width:90%}.dl-lui p{background:#fff;border:1px solid #EFE3CB;padding:.6rem .8rem;border-radius:16px 16px 16px 4px;margin:0 0 .3rem}.dl-lui .chip{margin:.15rem .2rem .15rem 0}
.dl-sugg{display:flex;gap:.35rem;overflow-x:auto;padding:.3rem .8rem}.dl-sugg .chip{white-space:nowrap}.dl-saisie{display:flex;gap:.4rem;padding:.6rem .8rem calc(.6rem + env(safe-area-inset-bottom))}.dl-saisie input{flex:1;padding:.7rem .9rem;border:1.5px solid #E9DCC3;border-radius:14px;font:inherit;font-size:1rem}`;
document.head.appendChild(st);
root.SRDaily={ouvrir,envoyer,repondre:t=>{repondre(t);return C.msgs[C.msgs.length-1]},etat:()=>C};
})(window);
