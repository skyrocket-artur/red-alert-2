require('../js/data.js');require('../js/sim.js');require('../js/missions.js');
const D=AF.D;const only=process.argv[2],diff=+(process.argv[3]??1),mins=+(process.argv[4]||40);
function view(g,step=1){const c='.~^=*:#';for(let z=0;z<g.n;z+=step){let s='';for(let x=0;x<g.n;x+=step){const i=z*g.n+x;const o=g.occ[i];s+=o?(g.ent(o).o===0?'P':g.ent(o).o===9?'n':'E'):g.ore[i]>0?'$':c[g.map.t[i]];}console.log(s);}}
function run(m){const g=new AF.Game(m,{diff});if(process.argv[5]==='map')view(g);
 const o0=g.S.ents.find(e=>e.o===0&&e.b)||g.S.ents.find(e=>e.o===0);const f=g.fieldTo(o0.x,o0.z+3);
 const bad=g.S.ents.filter(e=>e.hp>0&&(e.b?!(()=>{const c=g.freeNear(e.x,e.z+2);return f[g.idx(c[0],c[1])]<65535})():f[g.idx(e.x,e.z)]===65535)).map(e=>e.k+'@'+e.x+','+e.z);
 const ov={};g.S.ents.filter(e=>e.b).forEach(e=>{const d=D.b[e.k];for(let z=0;z<d.h;z++)for(let x=0;x<d.w;x++){const i=(e.cz+z)*g.n+e.cx+x;if(ov[i])console.log('OVERLAP',e.k,ov[i]);ov[i]=e.k;if([1,2].includes(g.map.t[i]))console.log('BAD TERRAIN',e.k,e.cx,e.cz,g.map.t[i]);}});
 if(bad.length)console.log(m.id,'unreachable',bad.join(' '));
 const p=g.pl(0);p.ai=g.mkAI({first:200,every:80,size:10,grow:3,max:40,order:['power','ref','bar','fac','gun','mg','radar','ref','fac','power','shop','lab','gun','aa','fac','gun','react'],...(m.id==='m5'?{first:9999}:{})});
 let t=Date.now(),mx=0,evs={},say=[];
 for(let i=0;i<mins*1200&&!g.S.over;i++){const a=performance.now();g.tick();const d=performance.now()-a;if(d>mx)mx=d;for(const e of g.ev){evs[e.t]=(evs[e.t]||0)+1;}g.ev.length=0;
  if(i%100===0){ // цели миссий
   const fr=g.S.ents.filter(e=>e.o===0&&!e.b&&e.hp>0);
   if(m.id==='m3'&&g.S.obj.cap!==1){p.ai.off=1;const en=fr.filter(e=>e.k==='eng'),h=fr.filter(e=>e.k!=='eng'&&!e.ord&&!e.tg);const es=g.S.ents.filter(e=>e.o===1&&!e.b);const y=g.ent(g.S.ms.yard);if(es.length>3){const q=es.sort((a,b)=>Math.hypot(a.x-9,a.z-57)-Math.hypot(b.x-9,b.z-57))[0];g.cmd(h.map(e=>e.id),'amove',q.x,q.z);}else {g.cmd(en.map(e=>e.id),'cap',0,0,y.id);}}
   else p.ai.off=0;
   if(m.id==='m4'){const n=g.S.ms.b.map(b=>g.ent(b)).filter(b=>b.o!==0);let en=fr.filter(e=>e.k==='eng');if(en.length<2&&!p.q.inf.some(q=>q.k==='eng'))p.q.inf.unshift({k:'eng',pr:0});n.forEach((b,j)=>en[j]&&!en[j].ord&&(en[j].ord={t:'cap',id:b.id}));}
   if(m.id==='m2'&&i>800){const tr=g.S.ents.find(e=>e.k==='truck'&&e.hp>0);const w=fr.filter(e=>D.u[e.k].w&&!e.tg);if(tr)g.cmd(w.map(e=>e.id),'amove',tr.x,tr.z);else g.cmd(w.map(e=>e.id),'amove',36,41);}
   if(i%2400===0&&process.argv[6])console.log((i/1200)+'m',p.money|0,'units',fr.length,'foe',g.S.ents.filter(e=>g.foe(0,e.o)&&!e.b).length,'fb',g.S.ents.filter(e=>g.foe(0,e.o)&&e.b).length,'mb',g.count(0,e=>e.b),JSON.stringify(g.S.obj),g.S.ms.txt||'');
  }}
 const T=(Date.now()-t)/g.S.tick;const js=JSON.stringify(g.save()).length;
 console.log(m.id,['timeout','WIN','LOSE'][g.S.over],(g.S.tick/1200).toFixed(1)+'min',g.S.why||'','avg',T.toFixed(2)+'ms max',mx.toFixed(0),'save',js>>10,'kb',JSON.stringify(g.S.obj),JSON.stringify(g.S.stat),g.S.ms.txt||'');
 if(js){const g2=new AF.Game(m,{diff,load:JSON.parse(JSON.stringify(g.save()))});for(let i=0;i<50;i++)g2.tick();}
}
const L=[...AF.missions,...AF.maps.map(m=>AF.skirmish(m,'L'))];L.filter(m=>!only||only==='all'||m.id===only).forEach(run);
