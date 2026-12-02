/* DeliSwipe — TUTORIEL DAILY (6.4.0-beta.8 ; 6.4.1 : page « Installe-moi »). Un tour guidé de l'app, expliqué par Daily, écran par écran.
   Ouverture : carte sur l'accueil tant que le tuto n'a pas été vu, bouton « 📘 Tutoriel » dans le profil, ou ?tuto=1.
   Aucune donnée envoyée : on retient seulement « vu » dans le téléphone (clé swiperepas_tuto_vu). */
(function(root){
if(typeof state==='undefined'||typeof root.render!=='function')return;
const S=state,app=root.document.getElementById('app'),KV='swiperepas_tuto_vu';
const vu=()=>{try{return localStorage.getItem(KV)==='1'}catch(e){return true}};
const marquer=()=>{try{localStorage.setItem(KV,'1')}catch(e){}};
const fig=p=>typeof root.dailyFig==='function'?root.dailyFig(p,'hero'):'';
/* [pose, titre, texte, bouton « Essayer » (vue) ] — texte court : un écran de téléphone */
const PAGES=[
 ['coucou','Salut, c’est Daily ! 👋','Je vais te montrer en 2 minutes tout ce que tu peux faire : trouver des idées en swipant, organiser ta semaine, cuisiner pas à pas et faire tes courses sans rien oublier.',null],
 ['montre','Installe-moi sur ton téléphone 📲','DeliSwipe n’est <b>pas encore sur le Play Store</b>, mais tu peux déjà l’installer depuis ce site : c’est gratuit et ça prend 10 secondes.<br>📱 <b>Android</b> : dans Chrome, touche <b>⋮</b> en haut à droite → <b>« Installer l’application »</b>.<br>🍏 <b>iPhone</b> : dans Safari, touche <b>Partager</b> → <b>« Sur l’écran d’accueil »</b>.<br>Tu retrouves ces explications en haut de ton <b>Profil</b>.','profile','install'],
 ['pointer','1. L’accueil','Trois gros boutons :<br>🗓️ <b>Préparer ma semaine</b> : je t’aide à choisir tes repas.<br>🍳 <b>Cuisiner maintenant</b> : une idée tout de suite, avec ce que tu as.<br>📖 <b>Ma semaine</b> : tu retrouves ton planning.<br>En bas, la barre te ramène partout : Accueil, Semaine, Cuisiner, Courses, Profil.','home'],
 ['montre','2. Swiper les plats','Je te montre des plats un par un.<br>❤️ <b>Il te tente</b> : je le garde pour ta semaine.<br>✕ <b>Pas pour cette fois</b> : je passe au suivant.<br>Touche la carte pour <b>voir la recette</b> avant de décider. Plus tu swipes, mieux je connais tes goûts.','prep'],
 ['reflechir','3. Organiser la semaine','Dans <b>Ma semaine</b>, chaque jour a son midi et son soir.<br>＋ <b>Ajouter</b> : place un plat sur un jour.<br>✨ <b>Générer</b> : je remplis la semaine pour toi, selon tes goûts et ton temps.<br>Je réutilise les restes quand c’est possible, et je te dis le temps gagné.','planning'],
 ['lit','4. Voir une recette','Touche un plat pour ouvrir sa fiche. Trois onglets :<br>🧺 <b>Ingrédients</b> (pour ton nombre de personnes),<br>👣 <b>Étapes</b>,<br>📊 <b>Nutrition</b> (calculée depuis les ingrédients, c’est une estimation).<br>En bas : ❄️ Conservation, 📤 Partager, ＋ Ajouter à la semaine.',null],
 ['cuisiner','5. Changer un ingrédient','Il te manque quelque chose, ou tu n’aimes pas ? Dans l’onglet Ingrédients, <b>touche l’ingrédient</b> pour le changer.<br>Le bloc <b>🔄 Remplacer un ingrédient</b> te propose aussi des remplaçants selon ton profil (sans lait, sans œufs, végétarien) et te dit ce que tu gagnes. Quand je ne sais pas, je te le dis.',null],
 ['applaudir','6. Cuisiner pas à pas','<b>Commencer à cuisiner</b> ouvre le mode cuisine : une étape à la fois, en gros, avec les <b>minuteurs</b> intégrés (ton téléphone sonne).<br>🔊 Je peux même te <b>lire</b> la recette. À la fin, touche ✅ <b>Je l’ai cuisiné</b>.',null],
 ['pointer','7. Les courses','Tout ce qui est dans ta semaine part dans <b>Courses</b>, déjà <b>additionné</b> et <b>rangé par rayon</b>. Tu coches au fur et à mesure dans le magasin. Les surgelés sont comptés en poids, pas à la pièce.','shopping'],
 ['reflechir','8. Ce que tu peux modifier','Dans <b>Profil</b> :<br>👥 nombre de personnes (adultes, enfants),<br>🎯 tes <b>objectifs</b> (tu peux en cocher plusieurs : plus léger <b>et</b> plus de protéines),<br>❤️ / 👎 ce que tu aimes ou évites, 🚫 tes allergies,<br>⏱️ ton temps pour cuisiner, ton matériel,<br>🛡️ ta fiche <b>Santé &amp; tolérances</b>.<br>Sur une recette : <b>version plus légère</b>, portions, programmer un jour.','profile'],
 ['conseils','Bon à savoir','• Les <b>calories</b> sont des estimations calculées depuis les ingrédients (table Ciqual).<br>• <b>Allergies</b> : je fais attention, mais vérifie toujours l’étiquette des produits que tu achètes.<br>• <b>Cuisson</b> : je te donne le signe que c’est cuit (ex. poisson opaque qui s’effeuille, 70 °C au cœur pour la viande hachée).<br>• <b>Restes</b> : au frigo dans l’heure, à manger sous 24 h, réchauffés une seule fois.<br>• Ta fiche <b>Santé</b> reste <b>dans ton téléphone</b>, elle n’est envoyée nulle part.',null],
 ['applaudir','À toi de jouer ! 🍳','Tu peux revoir ce tuto quand tu veux dans <b>Profil → 📘 Tutoriel</b>. Bon appétit !',null]];
S.tuto=S.tuto||{i:0};
function ecran(){const i=Math.max(0,Math.min(PAGES.length-1,S.tuto.i)),[pose,titre,txt0,go,special]=PAGES[i],der=i===PAGES.length-1;
 const dejaInst=special==='install'&&root.SRInstall&&root.SRInstall.installe(),txt=dejaInst?'Bonne nouvelle : tu m’as <b>déjà installé</b> sur ton téléphone 👍 Tu m’ouvres directement depuis mon icône, comme une vraie app.':txt0,instBloc=special==='install'&&!dejaInst&&root.SRInstall?root.SRInstall.bloc(true):'';
 return `<div class="daily-screen tuto6"><div class="dots">${PAGES.map((_,k)=>`<span class="${k<=i?'on':''}"></span>`).join('')}</div>
 <div class="daily-hero">${fig(pose)}<div class="bubble"><b>${titre}</b><br>${txt}</div></div>
 <div class="daily-body">${instBloc}${go&&!special?`<button class="btn secondary wide" data-tutogo="${go}">👀 Voir l’écran</button>`:''}
 <div class="actions"><button class="btn secondary" data-tutoprev ${i===0?'disabled':''}>← Retour</button><button class="btn" data-tutonext>${der?'Terminer':'Suivant →'}</button></div>
 <p class="center"><small><button class="linkbtn" data-tutoquit>Quitter le tuto</button> · ${i+1}/${PAGES.length}</small></p></div></div>`}
const render0=root.render;root.render=function(){
 if(S.view==='tuto'&&S.cook==null){const nv=typeof root.nav==='function'?root.nav():'';app.innerHTML=(root.topBar?root.topBar():'')+ecran()+nv;return}
 render0.apply(this,arguments);
 try{ if(S.view==='home'&&!vu()&&S.modal==null&&!(root.SRServeur&&!root.SRServeur.module_actif('tutoriel'))&&localStorage.getItem('sr517_onboarded')!==null){const c=app.querySelector&&app.querySelector('.tuto-carte');if(!c){const d=root.document.createElement('div');d.className='tuto-carte panel';d.innerHTML=`<p>📘 <b>Nouveau ici ?</b> Fais le tour de l’app avec Daily (2 min).</p><div class="actions"><button class="btn" data-tuto>C’est parti</button><button class="btn secondary" data-tutoquit>Plus tard</button></div>`;const main=app.querySelector('main')||app;if(main.insertBefore&&main.firstChild)main.insertBefore(d,main.firstChild.nextSibling);else if(main.appendChild)main.appendChild(d)}} }catch(e){}
};
const profile0=root.profile;if(typeof profile0==='function')root.profile=function(){const out=profile0.apply(this,arguments);const b=`<button class="act6" data-tuto><span>📘</span><b>Tutoriel</b><small>Le tour de l’app avec Daily</small></button>`;const k='<div class="actions"><button class="btn secondary" data-dailyagain>';return out.includes(k)?out.replace(k,b+k):out+b};
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,stop=()=>{e.stopPropagation();e.preventDefault()};
 if(D.tuto!==undefined){stop();S.tuto={i:0};S.modal=null;S.view='tuto';root.render();root.scrollTo&&root.scrollTo(0,0);return}
 if(D.tutonext!==undefined){stop();if(S.tuto.i>=PAGES.length-1){marquer();S.view='home';root.render();return}S.tuto.i++;root.render();root.scrollTo&&root.scrollTo(0,0);return}
 if(D.tutoprev!==undefined){stop();S.tuto.i=Math.max(0,S.tuto.i-1);root.render();return}
 if(D.tutoquit!==undefined){stop();marquer();if(S.view==='tuto')S.view='home';root.render();return}
 if(D.tutogo){stop();marquer();S.view=D.tutogo;root.render();root.scrollTo&&root.scrollTo(0,0);return}
},true);
try{if(/[?&]tuto=1/.test(root.location.search||'')){S.view='tuto';S.tuto={i:0}}}catch(e){}
root.SRTuto={pages:PAGES.length,ecran,vu};
})(typeof window!=='undefined'?window:globalThis);
