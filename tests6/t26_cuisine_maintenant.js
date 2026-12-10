// 6.19.1 : « Je cuisine maintenant » — dinde + pommes de terre + petits pois + carottes ne doit plus sortir que de la semoule (signalé le 10/12)
const {R,T,H,ok,ERR}=require('./h.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(2500);
 const cas=[['filet',30],['morceaux',45],['',0],['cuisse',0]];
 R("state.profile.allergies=[];state.profile.disliked=[];state.stock=[];state.pantry=['sel','poivre','huile d’olive','farine','sucre','pâtes','riz','ail','oignons','moutarde','paprika','curry']");
 for(const [form,time] of cas){
  R(`Object.assign(state.now,{step:'results',protein:'dinde',form:'${form}',qty:'',starches:['pommes de terre'],vegetables:['petits pois','carottes'],people:4,time:${time},noMeat:false})`);
  const top=JSON.parse(R("JSON.stringify(nowResults().slice(0,3).map(x=>({t:x.r[1],m:x.e.missing.map(y=>y.name)})))"));
  console.log('    ',form||'toute forme',time||'sans limite','→',top.map(x=>x.t).join(' | '));
  ok(top.length===3&&top.every(x=>/pommes de terre/i.test(x.t)),`dinde ${form||''} ${time?time+' min':''} : les 3 idées sont avec des pommes de terre`);
  ok(top.every(x=>!x.m.some(n=>/dinde/i.test(n))),'la dinde qu’on a n’est pas comptée « manquante »');
 }
 R("Object.assign(state.now,{step:'results',protein:'dinde',form:'filet',starches:['pommes de terre'],vegetables:['carottes'],time:30});state.view='now';render()");
 const t=T(H());ok(!/Toutes en 30 minutes ou moins/.test(t)||!/35 min/.test(t),'si une idée dépasse le temps, c’est dit (pas « toutes en 30 minutes »)');
 ok(R("nForm('médaillons de dinde')")==='filet','« médaillons » reconnus comme escalopes / filets');
 R("Object.assign(state.now,{starches:['riz'],vegetables:['courgettes'],protein:'poulet',form:'',time:0})");
 const top2=JSON.parse(R("JSON.stringify(nowResults().slice(0,3).map(x=>x.r[1]))"));ok(top2.every(x=>/riz/i.test(x)),'poulet + riz + courgettes : idées avec du riz ('+top2[0]+')');
 ok(!ERR.length,'aucune erreur JS'+(ERR.length?' : '+ERR[0]:''));process.exit(process.exitCode||0)})();
