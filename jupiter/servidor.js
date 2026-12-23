/* Servidor del juego (Supabase). La clave publicable puede estar a la vista: las tablas están cerradas y solo deja usar dos funciones y las salas. */
const Servidor=(()=>{
const URL_='https://sakxwfewahnxvipiaoeg.supabase.co',CLAVE='sb_publishable_oVUggd7YULehB55I-oOzhA_PMYLasE6';
const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;return[...b].map((x,i)=>([4,6,8,10].includes(i)?'-':'')+x.toString(16).padStart(2,'0')).join('')};
/* id anónimo por navegador. No se enseña nunca a los demás */
let yo;try{yo=localStorage.getItem('jupiter-id');if(!yo){yo=uuid();localStorage.setItem('jupiter-id',yo)}}catch(e){yo=uuid()}
const llama=async(f,d)=>{const r=await fetch(URL_+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:CLAVE,'content-type':'application/json'},body:JSON.stringify({p_jugador:yo,...d}),keepalive:true});if(!r.ok){const e=new Error('servidor '+r.status);e.no=r.status>=400&&r.status<500&&r.status!=408&&r.status!=429;throw e}return r.status==204?null:r.json()};
/* la librería de las salas solo se descarga al abrir una */
let lib;const cliente=()=>lib||(lib=new Promise((si,no)=>{const s=document.createElement('script');s.src='supabase.js';s.onload=()=>si(window.supabase.createClient(URL_,CLAVE,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}));s.onerror=()=>{lib=null;s.remove();no(new Error('red'))};document.head.append(s)}));
/* join(nombre) → { presence(cambios), onPeers(oye, cae), leave }. Sirve para el 1 contra 1 (Red) y para los grupos (Gru).
   Supabase echa de la sala a quien cambia su presencia más de 5 veces en 30 s. Por eso la presencia dice quién está y guarda
   el último estado (4 cambios cada 30 s como mucho), y cada cambio sale además al momento como mensaje de la misma sala.
   Los estados van numerados: de cada jugador vale siempre el más nuevo, venga por donde venga. */
const CADA=31000,TOPE=4;
const sala={async join(nombre){const c=await cliente(),mio=uuid();let est={},n=0,oye=null,cae=null,canal=null,vivo=true,dentro=false,tm=0,tp=0,tr=0,hechos=[],fija=0;const rapidos=new Map();
  const cuenta=()=>{if(!oye||!canal)return;const s=canal.presenceState();oye({peers:Object.keys(s).map(k=>{const m=s[k].reduce((a,b)=>(b.n||0)>=(a.n||0)?b:a),q=rapidos.get(k);return{peer:k,kind:'viewer',sameTab:k==mio,presence:q&&q.n>(m.n||0)?q.e:m.e}})})};
  const grita=()=>{if(dentro&&n)canal.send({type:'broadcast',event:'e',payload:{k:mio,n,e:est}}).catch(()=>{})};
  const apunta=()=>{if(!dentro||!vivo||fija==n)return;const t=Date.now();hechos=hechos.filter(x=>t-x<CADA);if(hechos.length>=TOPE){if(!tp)tp=setTimeout(()=>{tp=0;apunta()},CADA-(t-hechos[0])+50);return}hechos.push(t);fija=n;return canal.track({n,e:est})};
  const roto=()=>{dentro=false;if(vivo&&!tm)tm=setTimeout(()=>{tm=0;if(vivo&&!dentro)cae&&cae()},25000)};
  const abre=()=>new Promise((si,no)=>{const ch=canal=c.channel(nombre,{config:{presence:{key:mio},broadcast:{self:false}}});
    ch.on('presence',{event:'sync'},()=>{if(ch==canal)cuenta()}).on('presence',{event:'join'},({key,currentPresences:a})=>{if(ch==canal&&key!=mio&&!(a&&a.length))grita()}) /* a quien llega se le manda lo último */
    .on('broadcast',{event:'e'},({payload:p})=>{if(ch!=canal||!p||typeof p.k!='string'||p.k==mio||!Number.isInteger(p.n)||!p.e||typeof p.e!='object')return;const q=rapidos.get(p.k);if(q&&q.n>=p.n||rapidos.size>40&&!q)return;rapidos.set(p.k,{n:p.n,e:p.e});cuenta()})
    .subscribe(e=>{if(ch!=canal||!vivo)return;if(e=='SUBSCRIBED'){dentro=true;clearTimeout(tm);tm=0;hechos=[];fija=0;clearTimeout(tp);tp=0;apunta();si()}else{roto();no(new Error(e));if(e=='CLOSED'&&!tr)tr=setTimeout(()=>{tr=0;vuelve()},1500)}})});
  /* al volver a la página (por ejemplo, tras mandar el código por WhatsApp) el móvil puede haber cortado la conexión: se entra de nuevo */
  const vuelve=async()=>{if(document.hidden||!vivo)return;if(c.realtime.isConnected()&&dentro&&canal&&canal.state=='joined'){grita();return}const v=canal;canal=null;dentro=false;if(v)await c.removeChannel(v).catch(()=>{});if(vivo&&!canal)abre().catch(()=>{})};
  document.addEventListener('visibilitychange',vuelve);addEventListener('online',vuelve);
  const leave=async()=>{vivo=false;[tm,tp,tr].forEach(clearTimeout);document.removeEventListener('visibilitychange',vuelve);removeEventListener('online',vuelve);if(canal)await c.removeChannel(canal)};
  try{await Promise.race([abre(),new Promise((_,no)=>setTimeout(()=>no(new Error('tarda')),12000))])}catch(e){leave().catch(()=>{});throw Object.assign(new Error('red'),{code:'upstream_error'})}
  return{async presence(d){est={...est,...d};n++;const primera=n==1;if(!primera)grita();const a=apunta();if(primera)await a},onPeers(f,g){oye=f;cae=g;cuenta();return()=>{oye=cae=null}},leave}}};
return{hay:!!URL_,yo,llama,sala}})();
