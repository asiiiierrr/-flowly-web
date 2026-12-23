{
const $=i=>document.getElementById(i),{NIVELES,lista,calcula,busca,cerca}=Rareza,LEE=3,TIEMPO=25;
/* ---------- día de misión: cambia a las 09:00 de Madrid ---------- */
const madrid=d=>{const o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(p=>o[p.type]=p.value);return o};
const mision=()=>{const m=madrid(new Date());let n=Math.floor(Date.UTC(m.year,m.month-1,m.day)/864e5);if(+m.hour<9)n--;return n};
const clave=n=>new Date(n*864e5).toISOString().slice(0,10),bonita=n=>{const[a,b,c]=clave(n).split('-');return c+'/'+b};
const falta=()=>{const m=madrid(new Date());let s=(9-m.hour)*3600-m.minute*60-m.second;if(s<=0)s+=86400;return Math.floor(s/3600)+' h '+String(Math.floor(s%3600/60)).padStart(2,'0')+' min'};
const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const baraja=(n,r)=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* desde el 24/12/2026 la misión sale de BANCO.D: 30 días seguidos sin repetir. Antes, bloques de 6 días con las 42 originales */
const CAMBIO=Math.floor(Date.UTC(2026,11,24)/864e5);
const preguntasDe=n=>{if(n>=CAMBIO)return BANCO.D[(n-CAMBIO)%BANCO.D.length].slice();const b=Math.floor(n/6);return baraja(42,azar(b*7919+13)).slice((n-b*6)*7,(n-b*6)*7+7)};
/* ---------- memoria de este navegador ---------- */
/* récords a batir (puestos a mano) */
const RECORD={dia:['Mario',685],inf:['Mario',3120],uno:['Mario',615]};
let mem={d:{},rec:0};try{mem={...mem,...JSON.parse(localStorage.getItem('jupiter')||'{}')}}catch(e){}
const guarda=()=>{const k=Object.keys(mem.d).sort().slice(-14);mem.d=Object.fromEntries(k.map(x=>[x,mem.d[x]]));try{localStorage.setItem('jupiter',JSON.stringify(mem))}catch(e){}};
/* ---------- votos de todos: los totales de cada día los suma el servidor ---------- */
const Votos={dias:{},avisa:null,cola:Promise.resolve(),
 async abre(){if(!Servidor.hay)return;await this.manda();setInterval(()=>{if(!document.hidden&&(fase=='menu'||P&&P.dia))this.trae()},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.manda()})},
 /* pide el recuento de hoy (y el del día que se está mirando) */
 async trae(){if(!Servidor.hay)return;for(const d of new Set([clave(mision()),P&&P.dia].filter(Boolean)))try{const c=await Servidor.llama('recuento',{p_dia:d});if(Array.isArray(c)&&c.length==7){this.dias[d]=c;this.avisa&&this.avisa()}}catch(e){}},
 /* manda mis respuestas de hoy. Si no hay conexión se quedan en este móvil y salen en el siguiente intento */
 manda(){if(!Servidor.hay)return Promise.resolve();return this.cola=this.cola.then(async()=>{const d=clave(mision()),r=(P&&P.dia?mem.d[P.dia]:mem.d[d])||[],k=P&&P.dia||d;if(r.length)try{await Servidor.llama('votar',{p_dia:k,p_r:r.slice(0,7)})}catch(e){}await this.trae()})},
 /* recuento de una pregunta, sin contar mi propio voto */
 cuenta(dia,i){const c=this.dias[dia];return c&&c[i]||{v:{},N:0}}};
const nivel=(iq,id,dia,i)=>{const{v,N}=dia?Votos.cuenta(dia,i):{v:{},N:0};const r=calcula(iq,v,N).get(id);return r?{...r,k:v[id]||0,N}:null};
/* ---------- sonido ---------- */
let ac,gen,mudo=false;const audio=()=>{try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();gen=ac.createGain();gen.gain.value=mudo?0:.5;gen.connect(ac.destination)}ac.resume()}catch(e){ac=null}};
const tono=(f,g,d,v,t=0,ty='sine')=>{if(!ac)return;const o=ac.createOscillator(),q=ac.createGain(),a=ac.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(g,a+d);q.gain.setValueAtTime(.001,a);q.gain.linearRampToValueAtTime(v,a+.012);q.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(q).connect(gen);o.start(a);o.stop(a+d)};
let rb;const motor=(d,v)=>{if(!ac)return;if(!rb){rb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const x=rb.getChannelData(0);let l=0;for(let i=0;i<x.length;i++){l=l*.97+(Math.random()*2-1)*.03;x[i]=l*7}}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),a=ac.currentTime;s.buffer=rb;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(250,a);f.frequency.linearRampToValueAtTime(1300,a+d*.5);f.frequency.linearRampToValueAtTime(200,a+d);g.gain.setValueAtTime(.001,a);g.gain.linearRampToValueAtTime(v,a+.3);g.gain.linearRampToValueAtTime(.001,a+d);s.connect(f).connect(g).connect(gen);s.start();s.stop(a+d)};
const COMO=['Es de las 5 más dichas.','Bien, pero no eras el único.','Poca gente habría ido por ahí.','Casi nadie la dice.','¡Era la respuesta secreta!'];
const notas=n=>[[392],[392,494],[392,494,587],[392,494,587,784],[392,494,587,784,988,1175]][n].forEach((f,i)=>tono(f,f,.4,.13,.25+i*.09,'triangle'));
/* ---------- partida ---------- */
let vuelo=null,P=null,fase='menu',t0=0,seg=0;
/* P: {modo,dia,qs:[[7],[7]],r:[[],[]],paso,pista:[1,1]} ; r guarda ids o null */
const pct=x=>(100*x).toLocaleString('es-ES',{maximumFractionDigits:x<.01?2:1})+'\u00a0%';
/* modos: dia, inf (sin fin, 3 fallos), duo (mismo móvil), online (sala en directo), crea (juegas y sale un código), reto (contra ese código) */
const turno=()=>P.modo=='duo'?P.paso%2:0,ind=()=>P.modo=='duo'?P.paso>>1:P.paso,total=()=>P.modo=='sup'?Infinity:P.modo=='duo'?14:P.modo=='inf'?(P.vidas>0?Infinity:0):7;
const rival=()=>P.modo=='online'||P.modo=='reto',dos=()=>P.modo=='duo'||rival(),quienes=j=>P.modo=='duo'?'Jugador '+(j+1):j?P.nom||'Rival':'Tú';
/* mejor marca de cada modo: la tuya si supera la que hay puesta */
const marcaDe=k=>{const m=(mem.rs||{})[k]||0;return m>RECORD[k][1]?['Tú',m]:RECORD[k]},apunta=(k,p)=>{mem.rs=mem.rs||{};const antes=marcaDe(k)[1];if(p>(mem.rs[k]||0)){mem.rs[k]=p;guarda()}return p>antes};
const pun=(j)=>P.G?punG(j):(j&&rival()?P.r[1].slice(0,P.r[0].length):P.r[j]).reduce((s,id,i)=>{if(!id)return s;const n=nivel(P.qs[j][i],id,P.dia,i);return s+(n?NIVELES[n.n].p:0)},0);
const ver=id=>['menu','uno','gru','juego','ron','fin'].forEach(x=>$(x).hidden=x!=id);
function empieza(modo){audio();const n=mision();if(modo=='dia'){const k=clave(n),r=(mem.d[k]||[]).slice(0,7);P={modo,n,dia:k,qs:[preguntasDe(n)],r:[r],paso:r.length,pista:[mem.pi==k?0:1]};if(r.length>=7)return final()}
  else{P={modo,dia:null,qs:[[],[]],r:[[],[]],paso:0,pista:[1,1],vidas:3};if(modo=='duo')P.qs=P.qs.map(()=>{const n=nuevaPartida();jugada(n);return deSemilla(n)});else P.qs=[[nuevaInf()]]}
  retoma()}
/* ---------- no repetir: cada móvil recuerda lo que ya le ha salido ---------- */
const vistas=k=>{mem.vi=mem.vi||{i:[],u:[]};return mem.vi[k]};
const nuevaInf=()=>{let v=new Set(vistas('i')),L=BANCO.I.filter(q=>!v.has(q));if(!L.length){mem.vi.i=[];L=BANCO.I}
  /* evita dos seguidas del mismo tema */const ult=new Set(P.qs[0].slice(-9).map(q=>BANCO.q[q-42][0])),M=L.filter(q=>!ult.has(BANCO.q[q-42][0]));return(M.length?M:L)[Math.random()*(M.length||L.length)|0]};
/* partidas de 1 contra 1: 7 preguntas fijas cada una. Devuelve el número (1, 2...) de una que no haya jugado ninguno de los dos */
const nuevaPartida=(otro=[])=>{const v=vistas('u'),T=BANCO.U.map((_,i)=>i+1),a=T.filter(n=>!v.includes(n)&&!otro.includes(n)),b=T.filter(n=>!v.includes(n)),L=a.length?a:b.length?b:v.slice(0,15);return L[Math.random()*L.length|0]};
const jugada=n=>{const v=vistas('u'),i=v.indexOf(n);if(i>=0)v.splice(i,1);v.push(n);guarda()};
const deSemilla=s=>s<=BANCO.U.length?BANCO.U[s-1].slice():baraja(42,azar(s*31+7)).slice(0,7);
function contra(modo,s,nom,r1){audio();const q=deSemilla(s);if(s<=BANCO.U.length)jugada(s);P={modo,dia:null,s,nom,qs:modo=='crea'?[q]:[q,q],r:[[],r1||[]],paso:0,pista:[1,1]};retoma()}
function retoma(){ver('juego');Escena.turno(0,dos());P.qs.forEach((_,j)=>Escena.pon(j,pun(j)));pregunta()}
function marca(j,h){$('alt').textContent=h;$('quien').textContent=P.G?P.modo=='equ'?'El equipo '+EQ[1-P.G.nave].toLowerCase()+' va por '+(fase=='vuela'?P.rv||0:P.rv=punG(1))+' m':'Quedáis '+P.G.d.V.length+'. Cae quien menos suba':P.modo=='duo'?'Turno del jugador '+(j+1)+'. El otro va por '+pun(1-j)+' m':rival()?quienes(1)+' va por '+(fase=='vuela'?P.rv||0:P.rv=pun(1))+' m':'';
  const u=$('pun');u.textContent='';if(P.modo=='sup'){P.G.ros.forEach((_,k)=>{const l=document.createElement('li');if(P.G.d.caida[k]<0){l.className='ya';l.style.setProperty('--c',k==P.G.yo?'#ff6b57':'#fff')}u.append(l)});return}if(P.modo=='inf'){for(let i=0;i<3;i++){const l=document.createElement('li');if(i<P.vidas){l.className='ya';l.style.setProperty('--c','#ff6b57')}u.append(l)}return}for(let i=0;i<7;i++){const l=document.createElement('li'),id=P.r[j][i];if(id!==undefined&&!(fase=='vuela'&&i==ind())){const n=id&&nivel(P.qs[j][i],id,P.dia,i);l.className='ya';l.style.setProperty('--c',n?NIVELES[n.n].c:'#ffffff80')}else if(i==ind())l.className='act';u.append(l)}}
function pregunta(){fase='lee';vuelo=null;const j=turno(),i=ind();$('sig').hidden=true;$('basta').hidden=true;if(P.modo=='inf'){if(i>=P.qs[0].length)P.qs[0].push(nuevaInf());const V=vistas('i'),q=P.qs[0][i];if(!V.includes(q)){V.push(q);guarda()}if(i&&i%7==0)P.pista[0]=1}Escena.turno(nave(),doble());marca(j,pun(j));$('sube').hidden=true;const c=$('carta');c.hidden=false;c.style.animation='none';void c.offsetWidth;c.style.animation='';
  $('num').firstChild.textContent=P.modo=='inf'?'Pregunta '+(i+1):P.modo=='sup'?'Ronda '+(i+1):(i+1)+' de 7';$('preg').textContent=lista[P.qs[j][i]].q;$('msg').textContent='';$('carta').classList.add('lee');$('pild').hidden=false;$('resp').value='';$('resp').focus({preventScroll:true});
  $('pista').disabled=!P.pista[j];$('pista').textContent=P.pista[j]?'Pedir una pista':'Pista gastada';fase='lee';t0=performance.now();seg=0;encuadra()}
function error(m){$('msg').textContent=m;encuadra();const c=$('carta');c.classList.remove('no');void c.offsetWidth;c.classList.add('no');tono(190,120,.18,.2)}
function responde(id){const j=turno(),i=ind(),iq=P.qs[j][i],antes=pun(j);P.r[j][i]=id;if(P.modo=='dia'){mem.d[P.dia]=P.r[0].slice();guarda();Votos.manda()}if(P.modo=='inf'&&!id)P.vidas--;if(P.modo=='online')Red.manda();if(P.G)Gru.manda(id);
  fase='vuela';$('resp').blur();encuadra();const n=id&&nivel(iq,id,P.dia,i),h=pun(j),z=$('sube');$('carta').hidden=true;$('pild').hidden=true;z.hidden=true;marca(j,antes);
  /* primero se ve subir el cohete cruzando niveles; el resultado sale al llegar */
  const llega=()=>{if(fase!='vuela')return;fase='llega';encuadra();marca(j,h);const[r,t,m,k]=z.children;if(n){const N=NIVELES[n.n];r.textContent=N.n;r.style.color=N.c;t.textContent=n.o.t;m.textContent='+'+N.p+' m'+(P.dia&&n.N?', la han dicho '+n.k+' de '+n.N:'');m.style.color=N.c;k.textContent=COMO[n.n];if(n.n==4){const f=$('flash');f.className='';void f.offsetWidth;f.className='va'}notas(n.n)}
    else{const u=[...calcula(iq).values()].find(x=>x.n==4);r.textContent='Sin tiempo';r.style.color='#fff';t.textContent='+0 m';m.textContent='';k.textContent='Por ejemplo, valía «'+u.o.t+'».'}
    z.hidden=false;z.style.animation='none';void z.offsetWidth;z.style.animation='';$('sig').textContent=P.paso+1>=total()?'Ver resultado':'Siguiente pregunta';$('sig').hidden=false;$('sig').disabled=false;z.querySelector('.v').textContent='';$('basta').hidden=P.modo!='inf'||!P.vidas;$('sig').className='p'+($('basta').hidden?'':' alto');if(!n&&P.modo=='inf')m.textContent=P.vidas?(P.vidas==1?'Te queda 1 vida':'Te quedan '+P.vidas+' vidas'):'Sin vidas';sigueRival();if(P.G){P.G.lleg=performance.now();esperaRonda();Gru.late()}$('sig').focus({preventScroll:true})};
  if(n){vuelo={de:antes,n:n.n,j,paso:-1};motor([1.3,1.7,2.3,2.8,3.5][n.n],.3+NIVELES[n.n].p/170);Escena.vuela(nave(),h,llega,n.n,NIVELES[n.n].c)}else{tono(300,110,.6,.2);llega()}}
/* el rival se mueve cuando los dos habéis respondido: así nadie ve la respuesta del otro antes de tiempo */
function sigueRival(){if(!P||!rival()||fase!='llega')return;const i=P.paso,b=$('sig'),v=$('sube').querySelector('.v');if(P.r[1].length<=i&&!P.ido){b.disabled=true;b.textContent='Esperando a '+quienes(1);v.textContent='';return}
  b.disabled=false;b.textContent=i+1>=7?'Ver resultado':'Siguiente pregunta';if(P.visto===i)return;P.visto=i;const id=P.r[1][i],n=id&&nivel(P.qs[1][i],id),h=pun(1);v.textContent=P.r[1].length<=i?quienes(1)+' se ha ido':quienes(1)+': '+(n?n.o.t+', +'+NIVELES[n.n].p+' m':'sin respuesta');if(n)Escena.vuela(1,h,()=>{},n.n,'#4fa8cc');marca(0,pun(0))}
$('basta').onclick=()=>{if(fase=='llega')final()};
$('sig').onclick=()=>{if(fase!='llega')return;P.paso++;P.paso>=total()?final():pregunta()};
/* ---------- encuadre: con el teclado abierto todo cabe en la parte visible ---------- */
let maxH=innerHeight;
function visible(){const v=window.visualViewport;maxH=Math.max(maxH,innerHeight);if(v&&v.height<maxH-120)return v.height;if(innerHeight<maxH-120)return innerHeight;
  return document.activeElement==$('resp')&&matchMedia('(pointer:coarse)').matches?maxH*.53:innerHeight} /* dentro de un marco, iOS no avisa del teclado: se estima */
function encuadra(){const H=innerHeight;if(fase=='menu'||fase=='uno'||fase=='gru')return Escena.sitio(Math.min(170,H*.23),H*.64,1);if(fase=='vuela')return Escena.sitio(Math.min(118,H*.16),H*.64);if(fase=='llega')return Escena.sitio(Math.min(118,H*.16),H*.66);
  if(fase=='lee'||fase=='juega'){const b=visible(),t=b<H*.75||b<430;$('juego').classList.toggle('tec',t);$('juego').style.top=(window.visualViewport?Math.max(0,visualViewport.offsetTop):0)+'px';const f=$('carta').getBoundingClientRect().bottom,l=b-f-14;Escena.sitio(Math.max(54,Math.min(112,l*.72)),b-Math.max(16,Math.min(150,l*.8)*.17),1)}}
const reenc=()=>{encuadra();setTimeout(encuadra,350)};addEventListener('resize',reenc);window.visualViewport?.addEventListener('resize',reenc);window.visualViewport?.addEventListener('scroll',encuadra);$('resp').addEventListener('focus',()=>{scrollTo(0,0);reenc()});$('resp').addEventListener('blur',()=>setTimeout(encuadra,60));
/* ---------- altímetro y líneas de nivel ---------- */
const rg=$('regla'),g2=rg.getContext('2d');let RW=0,RH=0;const mide=()=>{const p=Math.min(devicePixelRatio||1,2);RW=innerWidth;RH=innerHeight;rg.width=RW*p;rg.height=RH*p;g2.setTransform(p,0,0,p,0,0)};addEventListener('resize',mide);mide();
function altimetro(){g2.clearRect(0,0,RW,RH);if(!P||$('juego').hidden)return;const j=nave(),h=Escena.alt(j),y=Escena.y,px=Math.abs(y(h)-y(h+10)),pide=fase=='lee'||fase=='juega';$('velo').style.opacity=fase=='vuela'||h<170||(h>330&&h<560)?0:h>560&&h<900?1:.85;g2.textBaseline='middle';g2.font='600 13px Figtree,sans-serif';
  for(let k=Math.max(0,Math.ceil((h-RH/px*10)/2)*2);k<=Math.min(P.modo=='inf'||P.G?1e9:700,h+RH/px*12);k+=2){const Y=y(k),d=k%10==0;if(Y<84||Y>RH)continue;g2.fillStyle=d?'#ffffffc0':'#ffffff40';g2.fillRect(RW-(d?16:9),Y-.75,d?16:9,1.5);if(d&&!pide&&Math.abs(Y-y(h))>22&&(fase=='vuela'||Y>RH*.45)){g2.textAlign='right';g2.fillText(k+' m',RW-22,Y)}}
  if(vuelo&&!pide){const v=vuelo;NIVELES.forEach((N,i)=>{const k=v.de+N.p,Y=y(k),pas=h>=k-.4;if(pas&&i>v.paso){v.paso=i;const f=[392,494,587,784,988][i];tono(f,f,.22,.12,0,'triangle')}if(Y<84||Y>RH-10||(fase=='llega'&&i!=v.n))return;g2.globalAlpha=pas?1:.5;g2.strokeStyle=g2.fillStyle=pas?N.c:'#fff';g2.lineWidth=1.5;g2.setLineDash([7,6]);g2.beginPath();g2.moveTo(24,Y);g2.lineTo(RW-76,Y);g2.stroke();g2.setLineDash([]);g2.textAlign='left';if(fase!='llega')g2.fillText(v.de?'+'+N.p+' m':N.n,24,Y-12);g2.globalAlpha=1})}
  if(rival()||P.modo=='equ'){const R=y(Escena.alt(1-j));if(R>90&&R<RH-10){g2.fillStyle=j?'#ff6b57':'#4fa8cc';g2.beginPath();g2.moveTo(RW-27,R-6);g2.lineTo(RW-17,R);g2.lineTo(RW-27,R+6);g2.fill()}}
  const Y=y(h),t=P.modo=='duo'?'J'+(j+1):'Tú';g2.fillStyle=j?'#4fa8cc':'#ff6b57';g2.beginPath();g2.roundRect(RW-60,Y-12,36,24,12);g2.fill();g2.beginPath();g2.moveTo(RW-27,Y-6);g2.lineTo(RW-17,Y);g2.lineTo(RW-27,Y+6);g2.fill();g2.fillStyle='#fff';g2.textAlign='center';g2.fillText(t,RW-42,Y+.5)}
$('f').onsubmit=e=>{e.preventDefault();if(fase=='lee')return;if(fase!='juega')return;const v=$('resp').value;if(!v.trim())return;const iq=P.qs[turno()][ind()],o=busca(iq,v);if(!o){const c=cerca(iq,v);if(c.length)return propone(c);$('resp').select();return error('No está en la lista. Prueba otra, no pierdes nada.')}responde(o.id)};
/* se ha quedado cerca: se propone la buena y se acepta con un toque */
function propone(c){error('¿Querías decir ');c.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.className='casi';b.textContent=o.t;b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{if(fase!='juega')return;$('resp').value=o.t;responde(o.id)};$('msg').append(i?' o ':'',b)});$('msg').append('?');encuadra()}
/* el campo sigue enfocado (así el teclado del móvil no se cierra), pero no deja escribir durante la lectura */
$('resp').addEventListener('beforeinput',e=>{if(fase!='juega')e.preventDefault()});$('resp').addEventListener('input',()=>{if(fase=='lee')$('resp').value='';if($('msg').querySelector('.casi')){$('msg').textContent='';encuadra()}});
Escena.sube((j,h)=>{if(fase=='vuela'&&j==nave()){$('alt').textContent=h}});
$('pista').onclick=()=>{const j=turno();if(fase!='juega'||!P.pista[j])return;P.pista[j]=0;if(P.dia){mem.pi=P.dia;guarda()}const R=[...calcula(P.qs[j][ind()],...(P.dia?(x=>[x.v,x.N])(Votos.cuenta(P.dia,ind())):[])).values()].filter(x=>x.n<4&&x.n>0&&!/ .* /.test(x.o.t)),hn=Math.max(...R.map(x=>x.n)),H=R.filter(x=>x.n==hn),o=H[Math.random()*H.length|0].o.t;$('msg').textContent='Una de '+NIVELES[hn].p+' m: empieza por «'+[...o].slice(0,2).join('')+'» y tiene '+o.replace(/[^\p{L}\p{N}]/gu,'').length+' letras';$('pista').disabled=true;$('pista').textContent='Pista gastada';$('resp').focus()};
function reloj(){if(fase=='lee'||fase=='juega'){let s=(performance.now()-t0)/1000;if(fase=='lee'){$('seg').textContent=TIEMPO+' s';$('pild').textContent='El reloj empieza en '+Math.max(1,Math.ceil(LEE-s));$('seg').className='';$('barra').firstChild.style.transform='none';if(s>=LEE){fase='juega';t0+=LEE*1000;s-=LEE;$('msg').textContent='';$('carta').classList.remove('lee');$('pild').hidden=true;seg=TIEMPO;tono(660,660,.12,.12)}}
  if(fase=='juega'){const q=Math.max(0,TIEMPO-s),c=Math.ceil(q);$('seg').textContent=c+' s';$('seg').className=c<=5?'ya':'';$('barra').firstChild.style.transform='scaleX('+q/TIEMPO+')';if(c!=seg){seg=c;if(c<=5&&c>0)tono(880,880,.07,.1)}if(q<=0){const iq=P.qs[turno()][ind()],v=$('resp').value,c=cerca(iq,v),o=busca(iq,v)||(c.length==1&&lista[iq].fil!==null?c[0]:null);responde(o?o.id:null)}}}
  altimetro();requestAnimationFrame(reloj)}
/* ---------- resultados (se recalculan solos mientras entra gente) ---------- */
function pintaFin(){$('tot').className='';const duo=dos(),a=pun(0),L=$('lis'),ab=new Set([...L.querySelectorAll('details[open]')].map(d=>d.dataset.k));
  $('rank').hidden=true;$('otra').textContent=P.G?'Volver a la sala':'Jugar otra';if(P.G)pintaG();else if(duo){const b=pun(1);$('tot').textContent=a+' - '+b;$('tot').className='dd';$('via').hidden=true;$('ft').textContent=a==b?'Empate':P.modo=='duo'?'Gana el jugador '+(a>b?1:2):a>b?'¡Has ganado a '+quienes(1)+'!':'Gana '+quienes(1);$('fd').textContent=P.ido?quienes(1)+' se fue antes de terminar.':'Las respuestas de los dos:'}
  else if(P.modo=='inf'){const k=P.r[0].filter(Boolean).length;$('via').hidden=true;$('tot').textContent=a+' m';$('ft').textContent=P.nuevo?'¡Récord nuevo!':k+(k==1?' respuesta acertada':' respuestas acertadas');$('fd').textContent='Récord: '+marcaDe('inf').join(', ')+' m'}
  else{$('via').hidden=false;$('via').firstChild.style.left='clamp(17px,'+a/7+'%,calc(100% - 17px))';$('tot').textContent=a+' m';$('ft').textContent=a>=700?'¡Has llegado a Júpiter!':a>=480?'Más allá del cinturón de asteroides':a>=300?'Has pasado Marte':a>=100?'Has dejado atrás la Luna':'Casi no despegas';
    if(P.dia){const N=Math.max(0,...P.qs[0].map((_,i)=>Votos.cuenta(P.dia,i).N)),viva=P.n==mision();$('fd').textContent=(viva?'Tu altura puede cambiar hasta las 09:00. Faltan '+falta()+'. ':'Altura definitiva. ')+(N?'Has jugado contra '+N+(N==1?' persona.':' personas.'):'Aún no hay más jugadores: los niveles son una estimación.')}else $('fd').textContent='Ahora le toca a tu rival'}
  if(P.modo=='dia'&&P.nuevo)$('ft').textContent='¡Récord nuevo!';$('reto').hidden=P.modo!='crea';if(P.modo=='crea'){$('reto').textContent='Código de tu reto ';const e=document.createElement('b');e.textContent=codigo();$('reto').append(e)}
  L.textContent='';P.qs.forEach((qs,j)=>qs.forEach((iq,i)=>{if(i>=P.r[j].length)return;const id=P.r[j][i],n=id&&nivel(iq,id,P.dia,i),li=document.createElement('li'),x=(t,s)=>{const e=document.createElement(t);e.textContent=s;li.append(e);return e};x('small',(duo?quienes(j)+' · ':'')+lista[iq].q);x('b',n?n.o.t:'Sin respuesta');const b=x('b',n?NIVELES[n.n].p+' m':'0 m');b.style.color=n?NIVELES[n.n].c:'#ffffffb0';
    const c=P.dia?Votos.cuenta(P.dia,i):{v:{},N:0};x('small',n?NIVELES[n.n].n+' · '+(c.N?'la escribió el '+pct(n.k/c.N)+' de los jugadores':'se estima que la diría el '+pct(n.c)):'Se acabó el tiempo');
    const R=[...calcula(iq,c.v,c.N).values()],w=R.find(r=>r.n==4),u=document.createElement('div'),us=document.createElement('strong');u.className='uno';us.textContent=w.o.t;u.append(id==w.o.id?'¡Has dado la de 100 m! ':'La de 100 m era ',us,'. '+(DATOS[w.o.t]||''));li.append(u);const d=document.createElement('details'),su=document.createElement('summary');d.dataset.k=j+'-'+i;d.open=ab.has(d.dataset.k);su.textContent='Ver todas las respuestas';d.append(su);for(const k of[4,3,2,1,0]){const p=document.createElement('p'),z=document.createElement('strong'),l=R.filter(r=>r.n==k).map(r=>r.o.t);if(!l.length)continue;z.textContent=NIVELES[k].p+' m: ';z.style.color=NIVELES[k].c;p.append(z,l.slice(0,30).join(', ')+(l.length>30?' y '+(l.length-30)+' más':''));d.append(p)}li.append(d);L.append(li)}))}
function final(){fase='fin';const a=pun(0);P.nuevo=P.modo=='dia'?apunta('dia',a):P.modo=='inf'?apunta('inf',a):P.modo=='duo'?0:apunta('uno',a);ver('fin');$('fin').scrollTop=0;$('copia').textContent=P.modo=='crea'?'Copiar el reto':'Copiar resultado';P.qs.forEach((_,j)=>Escena.pon(j,pun(j)));Escena.turno(0,dos());Red.sal();pintaFin()}
$('copia').onclick=async()=>{const e=['🟤','🔵','🟡','🟠','🔴'],f=j=>P.r[j].slice(-21).map((id,k,l)=>{const i=P.r[j].length-l.length+k,n=id&&nivel(P.qs[j][i],id,P.dia,i);return n?e[n.n]:'⚫'}).join(''),
  m=P.G?'Rumbo a Júpiter, '+(P.modo=='equ'?'equipos\n'+EQ[P.G.nave]+' '+punG(0)+' m, '+EQ[1-P.G.nave]+' '+punG(1)+' m':'supervivencia\n'+orden().map((j,i)=>(i+1)+'. '+P.G.ros[j][1]).join('\n')):P.modo=='crea'?'Te reto en Rumbo a Júpiter: he hecho '+pun(0)+' m.\nEntra en «1 contra 1» y pega este código:\n'+codigo():dos()?'Rumbo a Júpiter, 1 contra 1\n'+(P.modo=='duo'?'Jugador 1':mem.nom||'Yo')+': '+pun(0)+' m '+f(0)+'\n'+quienes(1)+': '+pun(1)+' m '+f(1):P.modo=='inf'?'Rumbo a Júpiter, ilimitado\n'+pun(0)+' m con '+P.r[0].filter(Boolean).length+' respuestas\n¿Llegas más alto?':'Rumbo a Júpiter, misión del '+bonita(P.n)+'\n'+pun(0)+' de 700 m\n'+f(0)+'\n¿Llegas más alto?';try{await navigator.clipboard.writeText(m);$('copia').textContent='¡Copiado!'}catch(x){$('copia').textContent='No se ha podido copiar'}};

/* ---------- reto por código: preguntas + respuestas + nombre, sin servidor ---------- */
const B36=n=>n.toString(36).toUpperCase(),limpia=t=>String(t||'').replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,14);
function codigo(){return B36(P.s).padStart(4,'0')+P.r[0].map((id,i)=>{const k=id?lista[P.qs[0][i]].L.findIndex(o=>o.id==id):-1;return k<0?'ZZ':B36(k).padStart(2,'0')}).join('')+'-'+(limpia(mem.nom)||'Rival').replace(/ /g,'_')}
function descifra(t){const m=t.trim().match(/([0-9A-Z]{18})-([\p{L}\p{N}_]{1,14})/iu);if(!m)return null;const c=m[1].toUpperCase(),s=parseInt(c.slice(0,4),36),q=deSemilla(s),r=q.map((iq,i)=>{const x=c.substr(4+i*2,2);if(x=='ZZ')return null;const o=lista[iq].L[parseInt(x,36)];return o?o.id:null});return{s,r,n:m[2].replace(/_/g,' ')}}

/* ---------- sala en directo ---------- */
const Red={api:null,sala:null,mia:{},off:null,peer:null,tm:0,
 abre(){if(Servidor.hay)this.api=Servidor.sala},
 async entra(cod,anfitrion){if(!this.api)return'no';try{this.sala=await this.api.join('jupiter-'+cod.toLowerCase())}catch(e){return e&&e.code=='upstream_error'?'red':'no'}
  this.peer=null;this.mia={v:2,h:anfitrion?1:0,n:limpia(mem.nom)||'Rival',s:0,j:vistas('u').slice(),r:[]};await this.sala.presence(this.mia).catch(()=>{});this.off=this.sala.onPeers(c=>this.oye(c.peers),()=>this.cae());return'ok'},
 oye(ps){const o=ps.filter(p=>p.kind=='viewer'&&!p.sameTab&&p.presence&&p.presence.v===2);
  if(fase=='uno'){if(!o.length)return;if(!this.mia.h&&o.length>1){this.sal();return espera(false,'Esa sala ya está llena.')}const x=this.mia.h?o[0]:o.find(p=>p.presence.h);if(!x)return;let s;if(this.mia.h){/* el anfitrión elige una partida que no haya jugado ninguno */s=this.mia.s=nuevaPartida(Array.isArray(x.presence.j)?x.presence.j.filter(Number.isInteger):[]);this.sala.presence({s}).catch(()=>{})}else s=Number(x.presence.s)|0;if(s<1||s>BANCO.U.length)return;this.peer=x.peer;contra('online',s,limpia(x.presence.n)||'Rival')}
  if(!P||P.modo!='online')return;const x=o.find(p=>p.peer==this.peer);if(!x){if(!this.tm)this.tm=setTimeout(()=>this.cae(),9000);return}clearTimeout(this.tm);this.tm=0;
  const a=Array.isArray(x.presence.r)?x.presence.r.slice(0,7).map((t,i)=>typeof t=='string'&&lista[P.qs[1][i]].L.some(o=>o.id==t)?t:null):[];if(a.length>P.r[1].length){P.r[1]=a;sigueRival()}},
 manda(){this.mia.r=P.r[0].slice();this.sala&&this.sala.presence({r:this.mia.r}).catch(()=>{})},
 cae(){if(P&&P.modo=='online'&&P.r[1].length<7){P.ido=true;sigueRival()}else if(fase=='uno')espera(false,'Se ha cortado la conexión. Prueba otra vez.')},
 sal(){clearTimeout(this.tm);this.tm=0;const s=this.sala;this.off&&this.off();this.off=this.sala=null;if(s)setTimeout(()=>s.leave().catch(()=>{}),fase=='fin'?4000:0)}};
const AVISO='Ahora mismo no se pueden abrir salas en directo. Usa «Jugar y mandar un reto»: funciona siempre.';
function espera(si,aviso=''){$('uini').hidden=si;$('uesp').hidden=!si;$('uavi').textContent=aviso}
function uno(){fase='uno';P=null;ver('uno');Escena.turno(0,false);Escena.pon(0,0);encuadra();$('unom').value=mem.nom||'';espera(false)}
const nombre=(k='u')=>{mem.nom=limpia($(k+'nom').value);guarda();if(mem.nom)return true;$(k+'avi').textContent='Pon antes tu nombre.';$(k+'nom').focus();return false};
async function sala(cod,anf){audio();espera(true);$('usala').textContent=cod;$('uest').textContent='Conectando…';const e=await Red.entra(cod,anf);if(fase!='uno')return;if($('uesp').hidden)return Red.sal();if(e!='ok')return espera(false,e=='red'?'No se ha podido conectar. Prueba otra vez.':AVISO);$('uest').textContent=anf?'Pásaselo a tu rival. Empieza solo cuando entre.':'Buscando a tu rival…'}
$('ucrea').onclick=()=>{if(!nombre())return;const L='BCDFGHJKLMNPRSTVXZ';sala([...Array(4)].map(()=>L[Math.random()*L.length|0]).join(''),true)};
$('uentra').onclick=()=>{if(!nombre())return;const t=$('ucod').value.trim(),d=descifra(t);if(d)return contra('reto',d.s,d.n,d.r);if(/^[a-z]{4}$/i.test(t))return sala(t.toUpperCase(),false);if(/^[a-z]{5}$/i.test(t)){grupo();return salaG(t.toUpperCase(),false)}$('uavi').textContent='Ese código no es válido. Revisa que esté completo.'};
$('unom').oninput=$('ucod').oninput=()=>$('uavi').textContent='';
$('ucod').onkeydown=e=>{if(e.key=='Enter')$('uentra').click()};
$('ureto').onclick=()=>{if(nombre())contra('crea',nuevaPartida())};$('umovil').onclick=()=>empieza('duo');$('uatras').onclick=()=>menu();$('usal').onclick=()=>{Red.sal();espera(false)};

/* ---------- en grupo: supervivencia y equipos, en la misma sala ----------
   Cada móvil publica sus respuestas. El primero de la lista que siga conectado cierra cada ronda (x) y los demás la copian;
   si ese móvil se queda parado, lo hace el siguiente. Todo lo demás (metros, quién cae, quién gana) se calcula a partir de x. */
const MAXG=8,EQ=['Rojo','Azul'],CEQ=['#ff9384','#8ccfea'],MODOG={sup:'En cada ronda cae quien menos sube. Si hay empate, el más lento. Gana el último que quede. De 3 a 8 jugadores.',equ:'Siete preguntas. Se suman los metros de todo el equipo. 2 contra 2, 3 contra 3 o 4 contra 4.'};
const nave=()=>P.G?P.G.nave:turno(),doble=()=>dos()||P.modo=='equ';
const lista2=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
function deriva(G){const n=G.ros.length,tot=Array(n).fill(0),caida=Array(n).fill(-1),R=[];let V=[...Array(n).keys()];
  G.x.forEach((fila,i)=>{const iq=G.qs[i],f=V.map(j=>{const a=fila[j],o=Array.isArray(a)?lista[iq].L[a[0]]:null,n=o&&nivel(iq,o.id),p=n?NIVELES[n.n].p:0;tot[j]+=p;return{j,id:n?o.id:null,o:n?o.t:null,n:n?n.n:-1,p,t:n?a[1]:999}});let c=[];
    if(G.m=='sup'){const z=f.filter(a=>!a.o);c=z.length?(z.length<f.length?z:[]):[[...f].sort((a,b)=>a.p-b.p||b.t-a.t||tot[a.j]-tot[b.j])[0]]}
    c.forEach(a=>caida[a.j]=i);V=V.filter(j=>caida[j]<0);R.push({f,c:c.map(a=>a.j)})});
  return{tot,caida,R,V,fin:G.m=='equ'?G.x.length>=7:V.length<=1||G.x.length>=G.qs.length}}
const equipo=(G,e)=>G.d.tot.reduce((s,t,j)=>s+(G.ros[j][2]==e?t:0),0);
/* j=0: lo mío (o mi equipo), con mi respuesta aunque la ronda siga abierta. j=1: el otro equipo */
function punG(j){const G=P.G,a=G.m=='equ'?equipo(G,j?1-G.nave:G.nave):j?0:G.d.tot[G.yo],i=G.x.length,id=!j&&P.r[0][i],n=id&&nivel(P.qs[0][i],id);return a+(n?NIVELES[n.n].p:0)}
const Gru={sala:null,off:null,mia:null,ps:[],ya:new Set(),
 async entra(cod,crea){if(!Red.api)return'no';let s;try{s=await Red.api.join('jupiter-g-'+cod.toLowerCase())}catch(e){return e&&e.code=='upstream_error'?'red':'no'}
  this.sala=s;this.ps=[];this.ya=new Set();this.mia={v:3,i:Math.random().toString(36).slice(2,10),n:limpia(mem.nom)||'Jugador',t:crea?1:Date.now(),e:-1,l:1,m:'sup',j:vistas('u').slice(),k:0,g:0,r:[],x:[]};
  await s.presence(this.mia).catch(()=>{});this.off=s.onPeers(c=>this.oye(c.peers),()=>this.cae());return'ok'},
 di(p){Object.assign(this.mia,p);this.sala&&this.sala.presence(p).catch(()=>{})},
 /* por orden de llegada. Quien no ha elegido equipo (-1) va alternando: rojo, azul, rojo... */
 todos(){return[this.mia,...this.ps].sort((a,b)=>a.t-b.t||(a.i<b.i?-1:1)).map((p,i)=>p.e<0?{...p,e:i%2}:p)},
 anf(){return this.todos()[0].i==this.mia.i},
 oye(ps){if(!this.mia)return;const v=new Map();for(const p of ps){const q=p.presence;if(p.kind!='viewer'||p.sameTab||!q||q.v!==3||typeof q.i!='string'||q.i==this.mia.i)continue;v.set(q.i,{i:q.i,n:limpia(q.n)||'Jugador',t:Number(q.t)||9e15,e:q.e===0||q.e===1?q.e:-1,l:q.l?1:0,m:q.m=='equ'?'equ':'sup',j:Array.isArray(q.j)?q.j:[],k:q.k,g:q.g,r:Array.isArray(q.r)?q.r:[],x:Array.isArray(q.x)?q.x:[]})}
  this.ps=[...v.values()];const T=this.todos();
  if(!P&&T.findIndex(p=>p.i==this.mia.i)>=MAXG){this.sal();return esperaG(false,'Esa sala ya está llena.')}
  if(T[0].i!=this.mia.i&&T[0].m!=this.mia.m)this.di({m:T[0].m});
  if(this.mia.l)for(const p of this.ps)if(p.g&&!this.ya.has(p.g.k)&&this.arranca(p.g))return;
  const G=P&&P.G;if(G){G.ros.forEach(([id],j)=>{if(j==G.yo||v.has(id))delete G.sin[id];else G.sin[id]=G.sin[id]||Date.now()});
    for(const p of this.ps){const j=G.ros.findIndex(r=>r[0]==p.i);if(j<0||p.k!==G.k)continue;if(p.x.length>G.x.length||(p.x.length==G.x.length&&j<G.src&&p.x.length&&JSON.stringify(p.x)!=JSON.stringify(G.x))){const x=p.x.slice(0,G.qs.length).map(f=>G.ros.map((_,q)=>this.vale(Array.isArray(f)?f[q]:-1)));G.x=x;G.src=j;this.cambia()}}this.cierra()}
  pintaSala()},
 vale:a=>Array.isArray(a)&&Number.isInteger(a[0])&&a[0]>=0&&a[0]<3000?[a[0],Math.min(250,Math.max(0,+a[1]||0))]:a===0?0:-1,
 empieza(){const T=this.todos().filter(p=>p.l).slice(0,MAXG);if(!this.anf()||puede(T,this.mia.m))return;const usa=new Set(T.flatMap(p=>p.j)),s=[],N=BANCO.U.map((_,i)=>i+1);
  for(let q=0;q<3;q++){const mi=vistas('u'),L=[N.filter(n=>!usa.has(n)),N.filter(n=>!mi.includes(n)),N].map(a=>a.filter(n=>!s.includes(n))).find(a=>a.length);s.push(L[Math.random()*L.length|0])}
  const g={k:Math.random().toString(36).slice(2,9),m:this.mia.m,s,ros:T.map(p=>[p.i,p.n,p.e])};this.di({g});this.arranca(g)},
 arranca(g){if(!g||typeof g.k!='string'||!MODOG[g.m]||!Array.isArray(g.ros)||g.ros.length>MAXG||!Array.isArray(g.s)||g.s.length!=3||g.s.some(n=>!Number.isInteger(n)||n<1||n>BANCO.U.length))return false;const ros=g.ros.map(r=>[String(r[0]),limpia(r[1])||'Jugador',r[2]?1:0]),yo=ros.findIndex(r=>r[0]==this.mia.i);if(yo<0)return false;
  this.ya.add(g.k);jugada(g.s[0]);const qs=g.s.flatMap(deSemilla).slice(0,g.m=='equ'?7:21),G={k:g.k,m:g.m,s:g.s,ros,yo,qs,x:[],src:99,sin:{},desde:Date.now(),lis:0,nave:g.m=='equ'?ros[yo][2]:0};G.d=deriva(G);
  P={modo:g.m,dia:null,qs:[qs],r:[[]],paso:0,pista:[1,1],G};this.di({l:0,k:g.k,r:[],x:[]});ver('juego');Escena.turno(nave(),doble());Escena.pon(0,0);Escena.pon(1,0);pregunta();return true},
 manda(id){const i=P.paso,r=this.mia.r.slice();while(r.length<i)r.push(-1);const k=id?lista[P.qs[0][i]].L.findIndex(o=>o.id==id):-1;r[i]=k<0?-1:[k,Math.min(250,Math.round((performance.now()-t0)/100))];this.di({r});setTimeout(()=>this.cierra(),30)},
 /* respuesta de j en la ronda abierta; undefined si aún no ha contestado */
 resp(j){const G=P.G,i=G.x.length;if(j==G.yo)return this.mia.r[i];const p=this.ps.find(p=>p.i==G.ros[j][0]&&p.k===G.k);return p&&p.r[i]!==undefined?this.vale(p.r[i]):this.esta(j)?undefined:-1},
 esta(j){const G=P.G,s=G.sin[G.ros[j][0]];return!s||Date.now()-s<9000},
 cierra(){const G=P&&P.G;if(!G||G.d.fin)return;const now=Date.now(),rango=G.ros.filter((_,j)=>j<G.yo&&this.esta(j)).length,f=G.ros.map((_,j)=>G.d.V.includes(j)?this.resp(j):0),listo=!f.includes(undefined);if(!listo)G.lis=0;else G.lis=G.lis||now;
  if(listo?now-G.lis<rango*4000:now-G.desde<(55+15*rango)*1000)return;G.x=[...G.x,f.map(a=>a===undefined?-1:a)];G.src=G.yo;this.di({x:G.x});this.cambia()},
 cambia(){const G=P.G,n=G.x.length,pend=P.r[0][n];G.d=deriva(G);G.desde=Date.now();G.lis=0;const c=G.d.caida[G.yo];P.r[0]=G.d.R.slice(0,c<0?n:c+1).map(R=>(R.f.find(a=>a.j==G.yo)||{}).id||null);if(pend!==undefined&&c<0)P.r[0].push(pend);
  if(G.m=='sup'&&!G.d.fin&&n%7==0)jugada(G.s[n/7]);if(fase=='mira')muestra();else this.late()},
 /* dos veces por segundo: cerrar rondas, enseñar resultados y pasar sola a la siguiente */
 late(){const G=P&&P.G;if(!G||fase=='fin')return;const n=G.x.length;
  if(n>P.paso&&(fase=='lee'||fase=='juega'||(fase=='llega'&&performance.now()-G.lleg>1700)))return muestra();
  if(fase=='llega')esperaRonda();if(fase=='mira')faltan();
  if(fase=='ron'){const q=Math.ceil((G.auto-Date.now())/1000);if(q<=0)return sigueRonda();$('rsig').textContent=(G.d.fin?'Ver resultado':'Siguiente ronda')+' ('+q+')'}},
 vuelve(){this.di({l:1,g:0,r:[],x:[],j:vistas('u').slice()});P=null;fase='gru';ver('gru');Escena.turno(0,false);Escena.pon(0,0);encuadra();esperaG(true);pintaSala();this.oyeYa()},
 oyeYa(){for(const p of this.ps)if(p.g&&!this.ya.has(p.g.k)&&this.arranca(p.g))return},
 cae(){if(P&&P.G&&fase!='fin'){const G=P.G;G.ros.forEach(([id],j)=>{if(j!=G.yo)G.sin[id]=1})}else if(fase=='gru')esperaG(false,'Se ha cortado la conexión. Prueba otra vez.')},
 sal(){const s=this.sala;this.off&&this.off();this.off=this.sala=this.mia=null;this.ps=[];if(s)s.leave().catch(()=>{})}};
setInterval(()=>{Gru.cierra();Gru.late()},500);
const nomG=j=>j==P.G.yo?'Tú':P.G.ros[j][1];
const quienFalta=()=>P.G.d.V.filter(j=>Gru.resp(j)===undefined).map(nomG);
function esperaRonda(){const b=$('sig'),f=quienFalta();b.disabled=true;b.textContent=f.length?f.length>2?'Faltan '+f.length+' por responder':'Esperando a '+lista2(f):'Cerrando la ronda…'}
function muestra(){const G=P.G,i=G.x.length-1;P.paso=i;$('resp').blur();const mira=G.d.caida[G.yo]>=0&&!G.d.fin;fase=mira?'mira':'ron';encuadra();ver('ron');$('ron').scrollTop=0;G.auto=Date.now()+(G.d.fin?6000:9000);
  if(G.m=='equ')for(const e of[0,1])Escena.vuela(e,equipo(G,e),()=>{},1,CEQ[e]);
  const R=G.d.R[i],yo=R.c.includes(G.yo),h=$('rtit');h.textContent='';h.style.color='';
  if(G.m=='equ'){[0,1].forEach(e=>{const s=document.createElement('span');s.textContent=equipo(G,e);s.style.color=CEQ[e];h.append(e?' - ':'',s)});const a=punG(0),b=punG(1);$('rsub').textContent=(a==b?'Vais empatados':a>b?'Vais ganando':'Vais perdiendo')+'. Eres del equipo '+EQ[G.nave].toLowerCase()+'.'}
  else{const c=R.c.filter(j=>j!=G.yo).map(nomG);h.textContent=yo?'Has caído':c.length?(c.length>1?'Caen ':'Cae ')+lista2(c):'No cae nadie';if(yo)h.style.color='#ff9384';$('rsub').textContent=(!R.c.length?'Nadie ha respondido a tiempo. ':yo&&c.length?'Contigo '+(c.length>1?'caen ':'cae ')+lista2(c)+'. ':'')+(G.d.V.length>1?'Quedan '+G.d.V.length+'.':'')}
  $('rpre').textContent=lista[G.qs[i]].q;const L=$('rlis');L.textContent='';[...R.f].sort((a,b)=>b.p-a.p||a.t-b.t).forEach(a=>{const l=document.createElement('li'),n=document.createElement('b'),o=document.createElement('span'),m=document.createElement('b');n.textContent=nomG(a.j);if(G.m=='equ')n.style.color=CEQ[G.ros[a.j][2]];o.textContent=(a.o||'Sin respuesta')+(R.c.includes(a.j)?' · cae':'');m.textContent='+'+a.p+' m';m.style.color=a.o?NIVELES[a.n].c:'#ffffffb0';if(R.c.includes(a.j))l.className='cae';l.append(n,m,o);L.append(l)});
  $('rsig').hidden=mira;$('rsal').hidden=$('rfal').hidden=!mira;if(yo)tono(392,130,.7,.2);else if(G.m=='sup')[523,659].forEach((f,k)=>tono(f,f,.3,.12,k*.1,'triangle'));Gru.late()}
function faltan(){const G=P.G,f=quienFalta();$('rfal').textContent='Ronda '+(G.x.length+1)+' en marcha: '+lista[G.qs[G.x.length]].q+'.'+(f.length?' '+(f.length>1?'Faltan ':'Falta ')+lista2(f)+'.':'')}
function sigueRonda(){const G=P&&P.G;if(!G||fase!='ron')return;if(G.d.fin)return finalG();P.paso=G.x.length;ver('juego');Escena.turno(nave(),doble());if(G.m=='equ')for(const e of[0,1])Escena.pon(e,equipo(G,e));else Escena.pon(0,punG(0));pregunta()}
function orden(){const G=P.G,d=G.d;return[...G.ros.keys()].sort((a,b)=>{const x=d.caida[a]<0?99:d.caida[a],y=d.caida[b]<0?99:d.caida[b];return y-x||d.tot[b]-d.tot[a]||a-b})}
function finalG(){fase='fin';ver('fin');$('fin').scrollTop=0;$('copia').textContent='Copiar resultado';pintaFin();const G=P.G;if(G.m=='equ'?punG(0)>punG(1):orden()[0]==G.yo)notas(4)}
function pintaG(){const G=P.G,d=G.d,o=orden(),K=$('rank');$('via').hidden=true;K.hidden=false;K.textContent='';
  if(G.m=='equ'){const a=punG(0),b=punG(1);$('tot').className='dd';$('tot').textContent=a+' - '+b;$('ft').textContent=a==b?'Empate':'Gana '+(a>b?'tu equipo':'el equipo '+EQ[1-G.nave].toLowerCase());$('fd').textContent='Lo que ha subido cada uno:'}
  else{const p=o.indexOf(G.yo)+1;$('tot').textContent=p==1?'¡Ganas!':p+'.º';$('ft').textContent=p==1?'Eres el último en pie':'Gana '+nomG(o[0]);$('fd').textContent=p==1?'Has aguantado '+G.x.length+(G.x.length==1?' ronda.':' rondas.'):d.caida[G.yo]<0?'Has llegado al final.':'Has caído en la ronda '+(d.caida[G.yo]+1)+'.'}
  (G.m=='equ'?[...o].sort((a,b)=>d.tot[b]-d.tot[a]):o).forEach((j,i)=>{const l=document.createElement('li'),n=document.createElement('b'),m=document.createElement('b');n.textContent=(i+1)+'. '+nomG(j);if(G.m=='equ')n.style.color=CEQ[G.ros[j][2]];m.textContent=d.tot[j]+' m';l.append(n,m);K.append(l)})}
$('rsig').onclick=sigueRonda;$('rsal').onclick=()=>menu();
/* sala de espera */
const puede=(T,m)=>{if(m=='sup')return T.length>=3?'':T.length==2?'Falta 1 jugador para empezar':'Faltan 2 jugadores para empezar';const a=T.filter(p=>!p.e).length,b=T.length-a;return T.length<4?'Hacen falta 4 jugadores para empezar':a!=b?'Los dos equipos tienen que ser iguales':''};
function pintaSala(){if(fase!='gru'||!Gru.mia||$('gesp').hidden)return;const T=Gru.todos(),anf=Gru.anf(),m=Gru.mia.m,D=T.filter(p=>p.l),L=$('gl');L.textContent='';L.className=m;
  const fila=(p,q)=>{const l=document.createElement('li');l.textContent=p.n+(p.i==Gru.mia.i?' (tú)':'')+(p.l?'':' · jugando');q.append(l)};
  if(m=='equ')[0,1].forEach(e=>{const c=document.createElement('li'),t=document.createElement('b'),u=document.createElement('ul');t.textContent=EQ[e];t.style.color=CEQ[e];T.filter(p=>p.e==e).forEach(p=>fila(p,u));c.append(t,u);L.append(c)});else T.forEach(p=>fila(p,L));
  for(const[b,k]of[['gsup','sup'],['gequ','equ']]){$(b).setAttribute('aria-pressed',m==k);$(b).disabled=!anf}$('gexp').textContent=MODOG[m];$('gcam').hidden=m!='equ';
  const no=puede(D,m);$('gemp').hidden=!anf;$('gemp').disabled=!!no;$('gest').textContent=anf?no:T[0].l?no||'Esperando a que '+T[0].n+' empiece':'Hay una partida en marcha. Entras en la siguiente.'}
function esperaG(si,aviso=''){$('gini').hidden=si;$('gesp').hidden=!si;$('gavi').textContent=aviso}
function grupo(){fase='gru';P=null;ver('gru');Escena.turno(0,false);Escena.pon(0,0);encuadra();$('gnom').value=mem.nom||'';esperaG(false)}
async function salaG(cod,crea){audio();esperaG(true);$('gsala').textContent=cod;$('gl').textContent='';$('gemp').hidden=$('gcam').hidden=true;$('gest').textContent='Conectando…';const e=await Gru.entra(cod,crea);if(fase!='gru'||$('gesp').hidden)return Gru.sal();if(e!='ok')return esperaG(false,e=='red'?'No se ha podido conectar. Prueba otra vez.':'Ahora mismo no se pueden abrir salas de grupo. Prueba dentro de un rato.');pintaSala()}
const letrasG=n=>{const L='BCDFGHJKLMNPRSTVXZ';return[...Array(n)].map(()=>L[Math.random()*L.length|0]).join('')};
/* salas de 1 contra 1: 4 letras. De grupo: 5. Valga donde valga, cada código lleva a la suya */
$('gcrea').onclick=()=>{if(nombre('g'))salaG(letrasG(5),true)};
$('gentra').onclick=()=>{if(!nombre('g'))return;const t=$('gcod').value.trim().toUpperCase();if(/^[A-Z]{5}$/.test(t))return salaG(t,false);if(/^[A-Z]{4}$/.test(t)){uno();return sala(t,false)}$('gavi').textContent='Ese código no es válido. Tiene 5 letras.'};
$('gcod').onkeydown=e=>{if(e.key=='Enter')$('gentra').click()};$('gnom').oninput=$('gcod').oninput=()=>$('gavi').textContent='';
$('gsup').onclick=()=>{Gru.di({m:'sup'});pintaSala()};$('gequ').onclick=()=>{Gru.di({m:'equ'});pintaSala()};$('gcam').onclick=()=>{Gru.di({e:1-Gru.todos().find(p=>p.i==Gru.mia.i).e});pintaSala()};
$('gemp').onclick=()=>Gru.empieza();$('gsal').onclick=()=>{Gru.sal();esperaG(false)};$('gatras').onclick=()=>menu();$('bgru').onclick=()=>grupo();
function menu(){Gru.sal();fase='menu';encuadra();P=null;ver('menu');Escena.turno(0,false);Escena.pon(0,0);estado()}
function estado(){const n=mision(),r=mem.d[clave(n)]||[];$('bdia').textContent=r.length>=7?'Ver mi misión de hoy':r.length?'Seguir la misión de hoy':'Misión de hoy';$('est').textContent='Récord de '+marcaDe('dia').join(': ').replace('Tú:','la misión, tuyo:')+' m';const L=$('recs');L.textContent='';for(const[k,t]of[['dia','Misión de hoy'],['inf','Ilimitado'],['uno','1 contra 1']]){const l=document.createElement('li'),m=(mem.rs||{})[k];l.textContent=t+': '+marcaDe(k).join(', ')+' m'+(m?'. Lo tuyo: '+m+' m':'');L.append(l)}}
['10 m: solo las 5 respuestas más dichas.','30 m: las dice el 1 % de la gente o más.','60 m: entre el 0,2 % y el 1 %.','85 m: menos del 0,2 %.','100 m: una respuesta elegida de antemano en cada pregunta. No cambia.','Si la pregunta tiene menos de 400 respuestas posibles, esos cortes suben. Con 100 o menos, se duplican y una respuesta solo puede moverse un nivel.','En la misión de hoy se empieza con una estimación, y los porcentajes van cambiando con lo que responde la gente hasta las 09:00.','Los demás modos usan solo la estimación.','En el ilimitado, con tres preguntas sin responder se acaba.','Tus respuestas se guardan sin nombre.'].forEach(t=>{const l=document.createElement('li');l.textContent=t;$('reglas').append(l)});
$('bdia').onclick=()=>empieza('dia');$('binf').onclick=()=>empieza('inf');$('buno').onclick=()=>uno();$('otra').onclick=()=>P.G?Gru.vuelve():P.modo=='duo'?empieza('duo'):dos()||P.modo=='crea'?uno():empieza('inf');$('casa').onclick=menu;
$('son').onclick=()=>{mudo=!mudo;if(gen)gen.gain.value=mudo?0:.5;$('son').setAttribute('aria-pressed',!mudo)};
Votos.avisa=()=>{if(fase=='fin'&&P.dia)pintaFin();if(fase=='menu')estado()};setInterval(()=>{if(fase=='menu')estado()},20000);
const hot=window.claude?.hot;hot?.snapshot?.(()=>P&&fase!='fin'&&P.modo!='online'&&!P.G?{P:{...P,paso:P.modo=='duo'?P.r[0].length+P.r[1].length:P.r[0].length}}:{});
const arranca=d=>{menu();if(d&&d.P&&Array.isArray(d.P.qs)&&(d.P.modo=='inf'?d.P.vidas>0:d.P.paso<(d.P.modo=='duo'?14:7))){P=d.P;retoma()}Votos.abre();Red.abre();requestAnimationFrame(reloj)};hot?.ready?hot.ready(arranca):arranca(hot?.data??{});
}
