/* Puntuación por frecuencia inversa. votos = {respuesta: n}, N = jugadores (sin contar a quien mira). */
const Rareza=(()=>{
const NIVELES=[{n:'Atmósfera',p:10,c:'#c3ced9'},{n:'Órbita',p:30,c:'#8fd3e8'},{n:'Espacio lejano',p:60,c:'#f6d38a'},{n:'Borde exterior',p:85,c:'#ffac7d'},{n:'Una entre todas',p:100,c:'#ff7a68'}];
const CORTE=[.03,.01,.002];               /* con 400 respuestas posibles o más */
const PREVIA=[.045,.018,.005,.0011,.0004]; /* cuota estimada de cada nivel antes de tener datos */
/* con menos opciones las respuestas se repiten más: los cortes suben hasta el doble (100 o menos) */
const factor=n=>n>=400?1:n<=100?2:2-(n-100)/300;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9&+]+/g,' ').trim().replace(/^(el|la|los|las|un|una|unos|unas) (?=.)/,'');
const lista=PREGUNTAS.map(q=>{const L=[],m=new Map();q.r.forEach((t,i)=>t&&t.split(',').forEach(e=>{const a=e.split('='),o={t:a[0],id:norm(a[0]),i,letras:a[0]};L.push(o);a.forEach(x=>{const k=norm(x);if(!m.has(k))m.set(k,o)})}));return{q:q.q,L,m}});
function calcula(iq,votos={},N=0){
  const L=lista[iq].L,f=factor(L.length),corta=L.length<=100,K=mezcla(120,300,f-1),r=new Map(),X=[];
  L.forEach((o,k)=>{const c=((votos[o.id]||0)+K*PREVIA[o.i]*f)/(N+K),x={c,o,k,n:4};r.set(o.id,x);if(o.i<4)X.push(x)}); /* la de 100 m es fija */
  /* 10 m: solo las 5 más dichas. En listas cortas nadie se mueve más de un nivel */
  const cinco=new Set(X.filter(x=>!corta||x.o.i<2).sort((a,b)=>b.c-a.c||a.k-b.k).slice(0,5));
  for(const x of X){let n=cinco.has(x)?0:x.c>=CORTE[1]*f?1:x.c>=CORTE[2]*f?2:3;if(corta&&n)n=Math.min(x.o.i+1,Math.max(x.o.i-1,1,n));x.n=n}
  return r}
const mezcla=(a,b,k)=>a+(b-a)*k;
const lev=(a,b,mx)=>{if(Math.abs(a.length-b.length)>mx)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=q}return p[b.length]};
/* acepta tildes, artículos, plurales y una errata pequeña */
function busca(iq,txt){const m=lista[iq].m,k=norm(txt);if(!k)return null;const v=[k,k.replace(/ /g,''),k.replace(/es$/,''),k.replace(/s$/,''),k+'s'];for(const x of v)if(m.has(x))return m.get(x);for(const[a,o]of m)if(a.replace(/ /g,'')==v[1])return o;
  const mx=k.length>=9?2:k.length>=5?1:0;if(!mx)return null;let b=9,h=new Set();for(const[a,o]of m){const d=lev(k,a,mx);if(d<b){b=d;h=new Set([o])}else if(d==b)h.add(o)}return b<=mx&&h.size==1?[...h][0]:null}
/* cuando busca() no da con ella pero se queda cerca: hasta dos propuestas, de más a menos parecida */
function cerca(iq,txt){const k=norm(txt),h=new Map();if(k.length<4)return[];const pon=(o,p)=>{if(!h.has(o)||h.get(o)>p)h.set(o,p)};let sueltas=new Set();
  for(const[a,o]of lista[iq].m){const mx=Math.min(4,Math.floor(Math.max(a.length,k.length)*.34));if(a.length>=4&&mx){const d=lev(k,a,mx);if(d<=mx)pon(o,d/a.length)}
    if(a.startsWith(k)&&k.length>=a.length*.6)pon(o,.2);if((' '+a+' ').includes(' '+k+' ')||k.split(' ').length>1&&a.length>=4&&(' '+k+' ').includes(' '+a+' '))sueltas.add(o)}
  if(sueltas.size<=2)for(const o of sueltas)pon(o,.15); /* «Knicks» vale por «New York Knicks»; «República», con muchas, no */
  const r=[...h].sort((a,b)=>a[1]-b[1]);return r.filter(x=>x[1]<=r[0][1]+.06).slice(0,2).map(x=>x[0])}
return{NIVELES,lista,calcula,busca,cerca,norm}})();
