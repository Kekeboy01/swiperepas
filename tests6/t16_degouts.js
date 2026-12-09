// 6.14.3 : « je n'aime pas » respecté partout (petits-déj compris) + ce qu'on a dit à Daily
const {R,ok,ERR}=require('./h.js');
setTimeout(()=>{
 const deck=(type,n)=>{R(`Object.assign(state.week,{midMeals:0,eveMeals:1,petitdej:7,collations:5,entrees:3,desserts:0,detox:0,energy:0,potage:0,potageMid:0,antigaspi:0});state.saved=[];startWeek();state.phaseIndex=state.phases.findIndex(p=>p.type==='${type}');loadPhase()`);return R(`JSON.stringify(state.deck.slice(0,${n}).map(r=>[r[1],dislikeHit(r)]))`)};
 // fromage + œufs + avocat : il reste moins de 7 petits-déj « sûrs », avant 6.14.3 le filtre lâchait tout
 R("state.profile.disliked=['fromage','œufs','avocat','noix','banane']");
 const d=JSON.parse(deck('petit_dejeuner',30));console.log(d.map(x=>x[0]+(x[1].length?' ✗':'')).join(' | '));
 const premierMauvais=d.findIndex(x=>x[1].length),dernierBon=d.map(x=>!x[1].length).lastIndexOf(true);
 ok(d.length&&!d[0][1].length,'le 1er petit-déj proposé ne contient rien de ce que tu n’aimes pas');
 ok(premierMauvais<0||premierMauvais>dernierBon,'les plats avec un ingrédient détesté passent tous après les autres');
 ok(!d.some(x=>/fromage blanc aux tomates/.test(x[0])&&!x[1].length),'« fromage blanc » compte comme du fromage');
 // ce qu'on a dit à Daily (jeu) : naime sur « saumon fumé »
 R("state.profile.disliked=[];window.SRPredit={memoire:()=>({'saumon fume':{etat:'naime'}})}");
 ok(R("degoutsTous().includes('saumon fume')"),'un « J’aime pas » donné à Daily compte comme un dégoût');
 const d2=JSON.parse(deck('petit_dejeuner',3));ok(!d2.some(x=>/saumon/i.test(x[0])),'plus de tartine au saumon en tête');
 R("delete window.SRPredit");
 // le goût appris classe le paquet
 R("window.SRGout={score:r=>/porridge/i.test(r[1])?3:0}");
 const d3=JSON.parse(deck('petit_dejeuner',3));console.log('avec goût appris :',d3.map(x=>x[0]).join(' | '));
 ok(/porridge/i.test(d3[0][0]),'un goût appris fort fait remonter les plats qui y correspondent');
 R("delete window.SRGout");
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));
},2500);
