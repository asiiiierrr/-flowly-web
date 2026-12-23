/* Viaje en 2D, dibujo plano. La altura del juego (0..700) se convierte en píxeles con S. */
const Escena=(()=>{
const cv=document.getElementById('cielo'),g=cv.getContext('2d'),calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sv=k=>{k=cl(k);return k*k*(3-2*k)},rnd=(a,b)=>a+Math.random()*(b-a);
let W=0,H=0,S=23;const PI2=Math.PI*2;
const semilla=s=>()=>{s=s*16807%2147483647;return s/2147483647};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),rgb=c=>`rgb(${c.map(Math.round)})`;
/* cielo: [altura, arriba, abajo] */
const CIELO=[[0,'#16233a','#54708f'],[9,'#152136','#3a5675'],[20,'#121a29','#22364f'],[40,'#10141c','#161f2d'],[190,'#10131a','#171c26'],[236,'#14121a','#2a1c21'],[290,'#101319','#181c24'],[520,'#101319','#191d24'],[640,'#13120f','#2b221c'],[700,'#14120f','#33271e'],[830,'#10131a','#191d27'],[1e6,'#10131a','#191d27']].map(c=>[c[0],hex(c[1]),hex(c[2])]);
/* ---------- estrellas en tres capas ---------- */
const az=semilla(77),estr=[...Array(120)].map((_,i)=>({x:az(),y:az(),c:i%3,r:[.8,1.1,1.6][i%3]*(az()*.5+.75),o:.25+az()*.55}));
/* ---------- cohetes ---------- */
const co=[{c:'#ff6b57',s:'#d94c3c'},{c:'#4fa8cc',s:'#2f82a5'}].map(o=>({...o,h:0,a:null,x:0,f:0}));
function cohete(o,x,y,k,t,i){g.save();g.translate(x,y);g.scale(k/100,k/100);g.rotate((o.h>.5||o.a)?Math.sin(t*1.1+i)*.025:0);
  /* origen: base de la tobera; el cohete mide 100 de alto */
  if(o.f>.02){const L=26*o.f*(1+Math.sin(t*38+i)*.09);for(const[w,l,c]of[[8.5,1,'#ff8a4c'],[5.4,.68,'#ffc46b'],[2.6,.4,'#fff3d6']]){g.fillStyle=c;g.beginPath();g.moveTo(-w,-3);g.quadraticCurveTo(-w*1.1,L*l*.5,0,L*l);g.quadraticCurveTo(w*1.1,L*l*.5,w,-3);g.fill()}}
  g.fillStyle='#39414e';g.beginPath();g.moveTo(-7,-10);g.lineTo(7,-10);g.lineTo(9,-1);g.lineTo(-9,-1);g.fill();
  const ala=(s,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(s*12,-46);g.quadraticCurveTo(s*30,-32,s*29,-3);g.quadraticCurveTo(s*22,-13,s*11,-13);g.fill()};ala(-1,o.c);ala(1,o.s);
  const cu=()=>{g.beginPath();g.moveTo(0,-100);g.bezierCurveTo(13,-86,18,-64,17,-42);g.quadraticCurveTo(16,-22,11,-9);g.lineTo(-11,-9);g.quadraticCurveTo(-16,-22,-17,-42);g.bezierCurveTo(-18,-64,-13,-86,0,-100);g.closePath()};
  g.fillStyle='#f6f7f8';cu();g.fill();g.save();cu();g.clip();g.fillStyle='#d9dee5';g.fillRect(6,-100,20,100);g.fillStyle=o.c;g.fillRect(-20,-100,40,24);g.fillStyle=o.s;g.fillRect(6,-100,20,24);g.fillStyle=o.c;g.fillRect(-20,-24,40,3.6);g.fillStyle=o.s;g.fillRect(6,-24,20,3.6);g.restore();
  g.fillStyle='#39414e';g.beginPath();g.arc(0,-56,8.4,0,PI2);g.fill();g.fillStyle='#8fd3e8';g.beginPath();g.arc(0,-56,6,0,PI2);g.fill();g.fillStyle='#d5f1fa';g.beginPath();g.arc(-2,-58.2,1.9,0,PI2);g.fill();
  g.fillStyle=o.s;g.beginPath();g.roundRect(-2,-32,4,28,2);g.fill();g.restore()}
/* ---------- decorado. y(h) da el píxel de una altura; p<1 lo aleja ---------- */
let cy=0,vel=0,ep=150,ey=0,enc={px:150,y:0,q:0},tt=0,act=0,duo=false,qq=0;
const Y=h=>ey-(h-cy)*S;
const disco=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI2);g.fill()};
const luz=(x,y,r,f)=>{g.save();g.beginPath();g.arc(x,y,r,0,PI2);g.clip();f();/* sombra en media luna */g.fillStyle='rgba(8,10,16,.3)';g.beginPath();g.arc(x,y,r*1.02,0,PI2);g.arc(x-r*.24,y-r*.16,r*1.02,0,PI2,true);g.fill('evenodd');g.restore()};
function suelo(){const y=Y(0);if(y>H+40)return;const col=(c,b,a,f,d)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H+60);for(let x=0;x<=W+12;x+=12)g.lineTo(x,b-a*(.5+.5*Math.sin(x*f+d))*(.7+.3*Math.sin(x*f*2.3+d*2)));g.lineTo(W+12,H+60);g.fill()};
  col('#3f5a76',y-26,58,.0105,1.2);col('#2c435c',y-8,36,.017,4);
  /* torre */
  const k=ep/100,x=W/2-46*k,al=118*k;g.strokeStyle='#8da0b5';g.lineWidth=Math.max(1.2,1.7*k);g.beginPath();g.moveTo(x-7*k,y);g.lineTo(x-7*k,y-al);g.moveTo(x+7*k,y);g.lineTo(x+7*k,y-al);for(let i=0;i<8;i++){const a=y-al*i/8,b=y-al*(i+1)/8;g.moveTo(x-7*k,a);g.lineTo(x+7*k,b)}g.moveTo(x-7*k,y-al);g.lineTo(x+7*k,y-al);const r=1-ret;for(const q of[.38,.62]){g.moveTo(x+7*k,y-al*q);g.lineTo(x+7*k+22*k*r,y-al*q)}g.stroke();disco(x,y-al-5*k,2.4*k,Math.sin(tt*3)>0?'#ff6b57':'#8a4a4a');
  g.fillStyle='#1c2c3f';g.fillRect(0,y,W,H-y+60);g.fillStyle='#5a6f86';g.beginPath();g.roundRect(W/2-70*k,y,140*k,7*k,2);g.fill()}
let ret=0;
const NUB=[[5.5,.16,70],[7.5,.86,92],[9,.4,58],[10.5,.04,104],[11.5,.7,76],[13.5,.28,84],[16,.94,60]];
function nubes(){for(const[h,x,w]of NUB){const y=Y(h);if(y<-60||y>H+60)continue;const X=((x*W+tt*4*(w%3-1)+W*4)%(W+200))-100;const o=y<ey-ep*.9?1-qq:1;if(o<.02)continue;g.fillStyle='rgba(222,233,245,'+.2*o+')';g.beginPath();for(const[a,b,c]of[[0,0,1],[-.24,9,.6],[.2,-9,.5]])g.roundRect(X+a*w-w*c/2,y+b-6,w*c,12,6);g.fill()}}
function tierra(){const k=sv((cy-17)/14)*(1-sv((cy-95)/70));if(k<=0)return;const R=W*1.7,y=mix(H+30,H*.86,sv((cy-17)/14))+sv((cy-38)/110)*H*.32,x=W*.42;g.globalAlpha=k*.18;disco(x,y+R,R+16,'#8fd0ff');disco(x,y+R,R+7,'#8fd0ff');g.globalAlpha=k;disco(x,y+R,R,'#2d5f8c');g.save();g.beginPath();g.arc(x,y+R,R,0,PI2);g.clip();g.fillStyle='#4c84a8';for(const[a,b,w]of[[.08,34,120],[.5,20,150],[.34,58,190],[.78,48,110],[.6,90,170],[.1,96,140]]){g.beginPath();g.roundRect(a*W,y+b,w,9,5);g.fill()}g.restore();g.globalAlpha=1}
/* satélite */
function satelite(){const y=Y(37)*1;if(y<-60||y>H+60)return;g.save();g.translate(W*.2,y);g.rotate(-.35+Math.sin(tt*.5)*.08);g.globalAlpha=1-qq*(y<ey-ep*1.1?1:0);g.fillStyle='#4a77a8';g.fillRect(-46,-9,30,18);g.fillRect(16,-9,30,18);g.strokeStyle='#8fb4d8';g.lineWidth=1.2;for(const x of[-36,-26,26,36]){g.beginPath();g.moveTo(x,-9);g.lineTo(x,9);g.stroke()}g.strokeStyle='#aab6c4';g.beginPath();g.moveTo(-16,0);g.lineTo(16,0);g.moveTo(0,-12);g.lineTo(0,-21);g.stroke();g.fillStyle='#e8ecf0';g.beginPath();g.roundRect(-9,-12,18,24,4);g.fill();g.fillStyle='#f6d38a';g.fillRect(-9,-2,18,4);disco(0,-22,2.5,'#ff6b57');g.restore()}
function planeta(h,p,x,r,f){const y=ey-ep*.5-(h-cy)*S*p;if(y<-r-30||y>H+r+30)return;luz(x,y,r,()=>f(x,y,r))}
const luna=()=>planeta(88,.42,W*.86,W*.34,(x,y,r)=>{disco(x,y,r,'#c9ced6');for(const[a,b,c]of[[-.45,-.3,.2],[-.1,.35,.27],[-.62,.28,.12],[-.2,-.62,.13],[.2,-.1,.16],[-.38,.03,.07],[-.5,.62,.09],[.25,.6,.12]])disco(x+a*r,y+b*r,c*r,'#b0b7c1')});
const marte=()=>planeta(238,.34,W*.1,W*.46,(x,y,r)=>{disco(x,y,r,'#c9694a');g.fillStyle='#b05539';for(const[a,b,w,h]of[[-.2,-.42,.9,.1],[.12,-.2,.75,.07],[-.1,.12,1.1,.13],[.3,.34,.6,.08],[-.05,.58,.7,.1]]){g.beginPath();g.roundRect(x+a*r,y+b*r,w*r,h*r,h*r/2);g.fill()}g.fillStyle='#f3e6dc';g.beginPath();g.ellipse(x+.1*r,y-r*.98,r*.42,r*.13,0,0,PI2);g.fill();disco(x+.62*r,y-.05*r,.09*r,'#a04b32');disco(x+.4*r,y+.74*r,.07*r,'#a04b32')});
const AST=(()=>{const z=semilla(41);return[...Array(110)].map((_,i)=>{const s=z()<.16?rnd2(z,24,46):rnd2(z,4,16);let x=z();const p=s>23?.8:.55+z()*.5;if(s>10&&Math.abs(x-.5)<.2)x=x<.5?x-.24:x+.24;return{h:326+z()*170,x,s,p,r:z()*6,v:(z()-.5)*.5,l:[...Array(9)].map(()=>.74+z()*.34),c:['#6c7480','#59616d','#7d8590'][i%3]}})})();function rnd2(z,a,b){return a+z()*(b-a)}
function asteroides(){for(const a of AST){const y=ey-(a.h-cy)*S*a.p;if(y<-60||y>H+60)continue;const o=y<ey-ep*1.05?1-qq:1;if(o<.02)continue;g.globalAlpha=o;g.save();g.translate(a.x*W,y);g.rotate(a.r+tt*a.v);const f=(k,c,dx=0)=>{g.fillStyle=c;g.beginPath();a.l.forEach((l,i)=>{const t=i/9*PI2;g[i?'lineTo':'moveTo'](Math.cos(t)*l*a.s*k+dx,Math.sin(t)*l*a.s*k*.86+dx)});g.closePath();g.fill()};f(1,a.c);if(a.s>10){g.globalAlpha=o*.35;disco(-a.s*.25,-a.s*.12,a.s*.19,'#2f353e');disco(a.s*.26,a.s*.24,a.s*.12,'#2f353e')}g.restore();g.globalAlpha=1}}
function jupiter(){const r=W*1.05,y=mix(-r*1.15,H*.4,Math.pow(cl((cy-585)/115),.8))+Math.max(0,cy-700)*S*.3;if(cy<560||y>H+r+20)return;const x=W*.62;luz(x,y,r,()=>{disco(x,y,r,'#e6c9a0');const B=[[-.86,.1,'#b98760'],[-.66,.07,'#d3a577'],[-.5,.15,'#a9693f'],[-.27,.06,'#f3e2c6'],[-.13,.11,'#c98a58'],[.09,.17,'#a4603a'],[.33,.06,'#f3e2c6'],[.46,.1,'#c08a5e'],[.65,.08,'#ab7450'],[.82,.12,'#8f6246']];for(const[b,a,c]of B){g.fillStyle=c;g.beginPath();const n=(X,q)=>Math.sin(X*.014+b*20+tt*.12+q)*r*.008;for(let X=x-r;X<=x+r;X+=14)g.lineTo(X,y+b*r+n(X,0));for(let X=x+r;X>=x-r;X-=14)g.lineTo(X,y+(b+a)*r+n(X,2));g.fill()}g.fillStyle='#e8b48c';g.beginPath();g.ellipse(x-.38*r,y+.3*r,.17*r,.095*r,0,0,PI2);g.fill();g.fillStyle='#c4553c';g.beginPath();g.ellipse(x-.38*r,y+.3*r,.13*r,.066*r,0,0,PI2);g.fill()});
  if(cy>1500)return;const yi=ey-(676-cy)*S*.7;if(yi<H+30)luz(W*.17,yi,15,()=>disco(W*.17,yi,15,'#f0d47a'))}
/* más allá de Júpiter, para el modo ilimitado: un planeta cada 300 m, en bucle */
function lejos(){if(cy<800)return;const n=Math.round((cy-1000)/300);for(let q=Math.max(0,n-1);q<=n+1;q++){const h=1000+q*300,t=q%4,x=W*(q%2?.12:.86),r=W*[.3,.3,.36,.24][t];
  if(t==0){const y=ey-ep*.5-(h-cy)*S*.34,an=f=>{g.save();g.translate(x,y);g.rotate(-.32);g.beginPath();g.rect(-r*3,f?0:-r*3,r*6,r*3);g.clip();for(const[a,w,c]of[[1.95,.2,'#b99c70'],[1.62,.26,'#dcc296']]){g.strokeStyle=c;g.lineWidth=r*w;g.beginPath();g.ellipse(0,0,r*a,r*a*.26,0,0,PI2);g.stroke()}g.restore()};if(y>-r*2&&y<H+r*2){an(0);luz(x,y,r,()=>{disco(x,y,r,'#e3c793');for(const[b,a]of[[-.5,.14],[-.12,.1],[.3,.16]]){g.fillStyle='#cda872';g.fillRect(x-r,y+b*r,2*r,a*r)}});an(1)}}
  else planeta(h,.34,x,r,t==1?(x,y,r)=>{disco(x,y,r,'#9ed8dc');g.fillStyle='#b9e6e6';g.fillRect(x-r,y-r*.35,2*r,r*.2);g.fillStyle='#86c6cd';g.fillRect(x-r,y+r*.3,2*r,r*.24)}:t==2?(x,y,r)=>{disco(x,y,r,'#3f6fc4');g.fillStyle='#5584d6';for(const[a,b,w]of[[-.7,-.4,1],[-.2,.1,.9],[-.6,.5,.8]]){g.beginPath();g.roundRect(x+a*r,y+b*r,w*r,r*.09,r*.05);g.fill()}g.fillStyle='#2f559c';g.beginPath();g.ellipse(x+.15*r,y-.1*r,.22*r,.12*r,0,0,PI2);g.fill()}:(x,y,r)=>{disco(x,y,r,'#d9d3c7');g.fillStyle='#eee9df';g.beginPath();g.ellipse(x-.15*r,y+.2*r,.42*r,.34*r,.4,0,PI2);g.fill();disco(x+.4*r,y-.4*r,.14*r,'#bdb5a6');disco(x-.5*r,y-.45*r,.1*r,'#bdb5a6')})}}
/* ---------- humo, destellos y vuelo ---------- */
const hum=[];let sm=0;
const FX=[{d:1.5,k:.7,p:0,lag:9,t:.3},{d:1.9,k:1,p:0,lag:7,t:.6},{d:2.5,k:1.3,p:12,lag:5,t:1},{d:2.9,k:1.65,p:30,lag:3.8,t:1.6},{d:3.6,k:2.1,p:80,lag:3,t:2.4}];let fx=FX[1],oye=null,ond=null;
const chi=[];
function avanza(dt){tt+=dt;let va=0;co.forEach((c,i)=>{const quieto=c.h<.4&&!c.a;let e=quieto?0:.5;if(c.a){c.a.t+=dt;const k=cl(c.a.t/c.a.d),z=c.a.de<.5?.2:.1,s=k<z?0:sv((k-z)/(1-z)),h=mix(c.a.de,c.a.a,s),v=(h-c.h)/Math.max(dt,.001);c.h=h;e=k<z?.4+k/z*.6*fx.k:.6+Math.sin(Math.PI*cl((k-.05)/.95))*fx.k;if(k>=z&&!c.a.b){c.a.b=1;if(!calma){for(let q=0;q<fx.p;q++)chi.push({x:c.x+W/2,h:c.h,vx:rnd(-90,90),vh:rnd(-9,-2),l:rnd(.6,1.4),c:Math.random()<.5?c.a.col:'#ffffff'});if(fx.p>=30)ond={x:c.x+W/2,h:c.h,t:0,c:c.a.col}}}
    if(i==act){va=v;oye&&oye(i,Math.round(c.h))}
    if(!calma){sm+=dt*34;while(sm>1){sm--;hum.push({x:W/2+c.x+rnd(-5,5)*ep/100,h:c.h-.4,vx:c.h<3?rnd(-70,70):rnd(-7,7),r:rnd(3,6)*ep/100,l:1.5,m:1.5,c:c.a.col})}}
    if(k>=1){const f=c.a.cb;c.a=null;f&&f()}}
   c.f+=(e-c.f)*Math.min(1,dt*9);c.x+=((duo?(i?1:-1)*ep*.42:0)-c.x)*Math.min(1,dt*5)});
  vel+=(va-vel)*Math.min(1,dt*6);cy+=(co[act].h-cy)*Math.min(1,dt*(co[act].a?fx.lag:4));const k=tt<.1?1:Math.min(1,dt*4.5);if(!ey)ey=enc.y||H*.66;ep+=(enc.px-ep)*k;ey+=(enc.y-ey)*k;qq+=((enc.q||0)-qq)*Math.min(1,dt*7);ret+=((co.some(c=>c.a)||co[act].h>.4?1:0)-ret)*Math.min(1,dt*3);
  for(const l of[hum,chi])for(let i=l.length;i--;)if((l[i].l-=dt)<=0)l.splice(i,1);hum.forEach(p=>{p.x+=p.vx*dt;p.vx*=1-dt*1.5;p.h-=dt*.35});chi.forEach(p=>{p.x+=p.vx*dt;p.h+=p.vh*dt});if(ond&&(ond.t+=dt)>1)ond=null}
function foto(){let i=0;while(i<CIELO.length-2&&CIELO[i+1][0]<cy)i++;const a=CIELO[i],b=CIELO[i+1],z=sv((cy-a[0])/(b[0]-a[0])),q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,rgb(a[1].map((v,j)=>mix(v,b[1][j],z))));q.addColorStop(1,rgb(a[2].map((v,j)=>mix(v,b[2][j],z))));g.fillStyle=q;g.fillRect(0,0,W,H);
  const es=mix(.28,1,sv((cy-4)/26)),st=calma?0:Math.min(70,Math.max(0,vel-4)*1.3);g.fillStyle='#fff';for(const s of estr){const p=[.05,.12,.24][s.c],y=((s.y*H+cy*S*p)%H+H)%H,l=st*[.35,.7,1.2][s.c];g.globalAlpha=s.o*es;if(l>2)g.fillRect(s.x*W-s.r/2,y-l/2,s.r,l);else{g.beginPath();g.arc(s.x*W,y,s.r*.8,0,PI2);g.fill()}}g.globalAlpha=1;
  jupiter();lejos();luna();marte();tierra();suelo();nubes();asteroides();satelite();
  for(const p of hum){const k=1-p.l/p.m;g.globalAlpha=(1-k)*.38;disco(p.x,Y(p.h)+2,p.r*(1+k*2.6),k<.25?p.c:'#c8d2de')}g.globalAlpha=1;
  if(ond){g.globalAlpha=(1-ond.t)*.8;g.strokeStyle=ond.c;g.lineWidth=2;g.beginPath();g.arc(ond.x,Y(ond.h),20+ond.t*170,0,PI2);g.stroke()}for(const p of chi){g.globalAlpha=Math.min(1,p.l*1.5);disco(p.x,Y(p.h),2.2,p.c)}g.globalAlpha=1;
  co.forEach((c,i)=>{if(i&&!duo)return;const t=calma||!c.a?0:c.f*fx.t*.55;cohete(c,W/2+c.x+rnd(-t,t),Y(c.h)+(c.h>.5&&!c.a?Math.sin(tt*1.7+i)*2.5:0),ep,tt,i)})}
function medida(){const p=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;S=Math.max(17,Math.min(26,H/30));cv.width=W*p;cv.height=H*p;g.setTransform(p,0,0,p,0,0);foto()}addEventListener('resize',medida);medida();
let ul=performance.now();function cuadro(ms){if(window.__para)return;avanza(cl((ms-ul)/1000,0,.05));ul=ms;foto();requestAnimationFrame(cuadro)}requestAnimationFrame(cuadro);
return{sitio:(px,y,q)=>{enc.px=px;enc.y=y;enc.q=q?1:0},sube:f=>oye=f,y:Y,alt:i=>co[i].h,vuela(i,a,cb,n=1,col='#fff'){if(i==act)fx=FX[n];co[i].a={t:0,d:FX[n].d+(co[i].h<.5?.4:0),de:co[i].h,a,cb,col}},pon(i,h){co[i].a=null;co[i].h=h;if(i==act)cy=h},turno(i,d){act=i;duo=d},avanza,foto}
})();
