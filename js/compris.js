/* DeliSwipe — « CE QUE DAILY A COMPRIS DE TES GOÛTS » (6.7.0).
   Dans Profil → Mes repas : les zones 🟢 tu aimes / 🟠 à voir / 🔴 tu évites, calculées sur les plats gardés,
   refusés et cuisinés, + les combinaisons repérées (« poisson + sauce crème : plutôt non »).
   Un ✕ sur une ligne = « ce n'est pas vrai » : Daily oublie ce trait et réapprend. Tout reste sur le téléphone (et le compte). */
(function(root){
if(typeof state==='undefined')return;
const S=state,doc=root.document,app=doc.getElementById('app');if(!app)return;
const NOMS={p:{poulet:'le poulet',dinde:'la dinde',boeuf:'le bœuf',porc:'le porc',veau:'le veau',agneau:'l’agneau',poisson:'le poisson',mer:'les fruits de mer',oeuf:'les œufs',vege:'les plats végétariens'},
 f:{riz:'le riz',pates:'les pâtes',nouilles:'les nouilles',frites:'les frites',pdt:'les pommes de terre',semoule:'la semoule',pain:'pizzas, wraps et tartes'},
 t:{pane:'le pané',four:'les plats au four',mijote:'les plats mijotés',wok:'le wok',grill:'le grillé',cru:'les salades et bowls',soupe:'les soupes'},
 s:{creme:'les sauces crème ou fromage',tomate:'la sauce tomate',epice:'l’épicé',asie:'les saveurs d’Asie',sucre_sale:'le sucré-salé'},
 g:{croustillant:'le croustillant',fondant:'le fondant',cremeux:'le crémeux',croquant:'le croquant',fromage:'le fromagé',acidule:'l’acidulé',fume:'le fumé',copieux:'les plats copieux',leger:'les plats légers',reconfort:'les plats réconfortants'},
 c:{italien:'la cuisine italienne',asiatique:'la cuisine asiatique',belge:'la cuisine belge',oriental:'la cuisine orientale',mexicain:'la cuisine mexicaine',indien:'la cuisine indienne'}};
const nom=k=>{const[g,v]=k.split(':');if(NOMS[g]&&NOMS[g][v])return NOMS[g][v];return null};   /* les familles d'envies (e:) servent au calcul mais doublonnent à l'écran */
const court=k=>(nom(k)||'').replace(/^(le |la |les |l’)/,'');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pct=x=>Math.round(100*x)+' %';
/* 6.18.2 : un goût « aimé » qui touche une allergie à table (la tienne ou celle d'un invité coché) est signalé : ces plats ne sont jamais proposés */
const ECH={'p:poisson':'cabillaud','p:mer':'crevettes|moules','p:oeuf':'œufs','s:creme':'crème fraîche|emmental râpé','p:boeuf':'bœuf haché','p:porc':'lardons','p:poulet':'filets de poulet','f:pates':'pâtes','f:pain':'pâte à pizza','f:nouilles':'nouilles aux œufs'};
function bloque(k){try{const e=ECH[k];if(!e||typeof root.allergyHit!=='function')return false;return !!root.allergyHit(['','',0,'',e.split('|').map(n=>n+';100;g;E').join('|'),''])}catch(x){return false}}

function contenu(){const G=root.SRGout;if(!G||!G.zones)return '<p class="muted">Pas encore disponible.</p>';
 const Z=G.zones(),L={vert:[],orange:[],rouge:[]};
 for(const[k,x]of Object.entries(Z.co)){const z=G.zoneDe(x),n=nom(k);if(z&&n)L[z].push([k,n,x])}
 for(const z in L)L[z].sort((a,b)=>z==='rouge'?G.taux(a[2])-G.taux(b[2]):G.taux(b[2])-G.taux(a[2]));
 const combos=Object.keys(Z.pc).map(k=>[k,G.correlation(k)]).filter(([k,d])=>d&&k.split('&').every(nom)).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,6);
 const nbDec=Object.values(Z.co).reduce((m,x)=>Math.max(m,G.total(x)),0);
 if(!L.vert.length&&!L.orange.length&&!L.rouge.length)return `<p class="muted">Daily apprend en te regardant swiper, garder, refuser et cuisiner. Il lui faut au moins 3 décisions sur un même type de plat pour se faire une idée. Swipe encore un peu ! 😉</p>`;
 const ligne=([k,n,x])=>`<div class="shop-row" style="display:flex;align-items:center;gap:.5rem"><span style="flex:1">${esc(n)}</span><small class="muted">${x.o} 👍 · ${x.n} 👎</small><button class="chip" data-goutoubli="${esc(k)}" title="Ce n’est pas vrai">✕</button></div>${bloque(k)?`<p class="small" style="margin:.1rem 0 .4rem;color:#A92F55">🚫 Allergie à table (toi ou un invité coché) : ces plats ne sont pas proposés.</p>`:''}`;
 const bloc=(t,arr,vide)=>`<h3 style="margin:.8rem 0 .3rem">${t}</h3>${arr.length?arr.slice(0,8).map(ligne).join(''):`<p class="muted"><small>${vide}</small></p>`}`;
 return `<p class="muted"><small>Calculé sur tes plats gardés, refusés et cuisinés. Un ✕ = « ce n’est pas vrai » : Daily oublie et réapprend.</small></p>
 ${bloc('🟢 Tu aimes',L.vert,'Rien de sûr pour l’instant.')}
 ${bloc('🟠 Ça dépend',L.orange,'Rien pour l’instant.')}
 ${bloc('🔴 Tu évites',L.rouge,'Rien de sûr pour l’instant.')}
 ${combos.length?`<h3 style="margin:.8rem 0 .3rem">🔗 Les combinaisons repérées</h3>${combos.map(([k,d])=>{const[a,b]=k.split('&'),x=Z.pc[k];return `<div class="shop-row" style="display:flex;align-items:center;gap:.5rem"><span style="flex:1">${d<0?'🔴':'🟢'} ${esc(court(a))} + ${esc(court(b))} : <b>${d<0?'plutôt non':'plutôt oui'}</b></span><small class="muted">${x.o} 👍 · ${x.n} 👎</small><button class="chip" data-goutoubli="${esc(k)}" title="Ce n’est pas vrai">✕</button></div>`}).join('')}<p class="muted"><small>Ex. tu peux aimer le poisson et la crème séparément, mais pas ensemble : Daily en tient compte.</small></p>`:''}
 <p class="muted"><small>Ces zones changent les prochaines propositions : le vert remonte, le rouge descend (sans jamais disparaître).</small></p>`}

function inserer(){if(S.view!=='profile'||app.querySelector('[data-sec="compris"]'))return;
 const grp=[...app.querySelectorAll('.prof7 .grp7')][2];const lst=grp&&grp.querySelector('.lst7');if(!lst)return;
 const d=doc.createElement('details');d.className='sec6 sec7';d.dataset.sec='compris';if(S.secOpen==='compris')d.open=true;
 d.innerHTML=`<summary>Ce que Daily a compris de mes goûts</summary><div class="compris7">${contenu()}</div>`;
 d.addEventListener('toggle',()=>{if(d.open){S.secOpen='compris';d.querySelector('.compris7').innerHTML=contenu()}});
 lst.insertBefore(d,lst.firstChild)}

app.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-goutoubli]');if(!b)return;e.stopPropagation();
 if(root.SRGout&&root.SRGout.oublier)root.SRGout.oublier(b.dataset.goutoubli);const c=app.querySelector('.compris7');if(c)c.innerHTML=contenu();if(typeof root.toast==='function')root.toast('C’est noté, Daily réapprend 👍')},true);
new MutationObserver(inserer).observe(app,{childList:true});setInterval(inserer,1200);
})(typeof window!=='undefined'?window:globalThis);
