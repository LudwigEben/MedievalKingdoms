// Misst, welche teuren Vorgänge im ersten Kampf anfallen: Shader, Texturen, Zielpuffer, Rechenzeit je Bild
import {bot} from './bot.mjs';
const g=await bot({w:480,h:300,g:'qualitaet'});const {ev,b,errs}=g;
const r=await ev(async()=>{const A=__game,G=A.G,E=A.E,gl=E.r.getContext(),Z={};const zahl=(n,k,gr)=>{const o=gl[n].bind(gl);gl[n]=(...a)=>{Z[k]=(Z[k]||0)+1;if(gr)Z[k+'_kB']=(Z[k+'_kB']||0)+(gr(a)/1024);return o(...a)}};
zahl('linkProgram','programme');zahl('texStorage2D','texturen',a=>a[3]*a[4]);zahl('texImage2D','texturen');zahl('renderbufferStorageMultisample','zielpuffer');zahl('bufferData','puffer',a=>a[1]?.byteLength||0);
const bild=(dt=1/30)=>{for(const k in Z)delete Z[k];const t=performance.now();A.last=1;A.frame(1+dt*1000);gl.finish();return [Math.round(performance.now()-t),{...Z}]};
const R=E.render;const logik=(s,name)=>{const o=G[name].bind(G);G[name]=(...a)=>{const t=performance.now(),q=o(...a);s[name]=Math.max(s[name]||0,performance.now()-t);return q}};
const L=[];const phase=(name,n,vor)=>{vor?.();const T=[],S={};let e=[];for(let i=0;i<n;i++){const [t,z]=bild();T.push(t);const v=Object.entries(z).filter(([k,v])=>k==='programme'||k==='texturen'||k==='zielpuffer'||k==='puffer_kB'&&v>400);if(v.length)e.push(i+': '+t+'ms '+v.map(([k,v])=>k+' '+Math.round(v)).join(', '))}T.sort((a,b)=>a-b);L.push(name+' Median '+T[n>>1]+' ms, höchstens '+T[n-1]+' ms'+(e.length?' | '+e.join(' ; '):''))};
B.warp(-150,40);G.S.eq.w=null;G.give('schwert',1,1);G.equip('schwert');G.give('rund',1,1);G.equip('rund');G.give('bogen',1,1);G.equip('bogen');G.give('pfeil',20,1);
phase('Ruhe',10);G.S.q.siegel={st:4,n:0};phase('Gegner erscheinen',4,()=>G.spawn());
const f=G.foes[0];phase('Annähern',6,()=>{B.warp(f.p.x+3,f.p.z,null);G.pl.ry=G.pl.cam.yaw=G.pl.face(f.p)});
phase('Schläge',14,()=>{A.I.press('angriff')});phase('Blocken',8,()=>{A.I.release('angriff');A.I.down.block=1});phase('Tod',10,()=>{delete A.I.down.block;f.hp=0;f.die()});
phase('Bogen',14,()=>{A.I.down.bogen=1});phase('Schuss',6,()=>{delete A.I.down.bogen});
for(const k of ['schlaeger','schuetze','soeldner','wolf','kunz','koehler'])phase('Neu: '+k,3,()=>{const P=G.pl.p;G.foes.push(new (G.foes[0].constructor)(G,k,P.x+3,P.z+3,{grp:'x',idx:0}))});
const s=performance.now();const S=G.snapshot();L.push('Spielstand '+(performance.now()-s).toFixed(1)+' ms, '+(JSON.stringify(S).length/1024|0)+' kB');
phase('Auflösung umschalten',2,()=>{E.scale=.9;E.resize()});phase('Himmelslicht neu',2,()=>{E.sky.envAt=-99});return L});
console.log(r.join('\n'));console.log(errs.length?'FEHLER '+errs.slice(0,3):'keine Fehler');await b.close();
