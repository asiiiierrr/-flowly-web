/* Servidor del juego (Supabase). La clave publicable puede estar a la vista: las tablas están cerradas y solo deja usar dos funciones y las salas. */
const Servidor=(()=>{
const URL_='https://sakxwfewahnxvipiaoeg.supabase.co',CLAVE='sb_publishable_oVUggd7YULehB55I-oOzhA_PMYLasE6';
const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;return[...b].map((x,i)=>([4,6,8,10].includes(i)?'-':'')+x.toString(16).padStart(2,'0')).join('')};
/* id anónimo por navegador. No se enseña nunca a los demás */
let yo;try{yo=localStorage.getItem('jupiter-id');if(!yo){yo=uuid();localStorage.setItem('jupiter-id',yo)}}catch(e){yo=uuid()}
const llama=async(f,d)=>{const r=await fetch(URL_+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:CLAVE,'content-type':'application/json'},body:JSON.stringify({p_jugador:yo,...d}),keepalive:true});if(!r.ok){const e=new Error('servidor '+r.status);e.no=r.status>=400&&r.status<500&&r.status!=408&&r.status!=429;throw e}return r.status==204?null:r.json()};
/* la librería de las salas solo se descarga al abrir una */
let lib;const cliente=()=>lib||(lib=new Promise((si,no)=>{const s=document.createElement('script');s.src='supabase.js';s.onload=()=>si(window.supabase.createClient(URL_,CLAVE,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}));s.onerror=()=>{lib=null;s.remove();no(new Error('red'))};document.head.append(s)}));
/* misma forma que la sala de Claude: join → { presence, onPeers, leave } */
const sala={async join(nombre){const c=await cliente(),mio=uuid();let est={},oye=null,cae=null,canal=null,vivo=true,dentro=false,tm=0;
  const cuenta=()=>{if(!oye||!canal)return;const s=canal.presenceState();oye({peers:Object.keys(s).map(k=>({peer:k,kind:'viewer',sameTab:k==mio,presence:s[k][s[k].length-1]}))})};
  const roto=()=>{dentro=false;if(vivo&&!tm)tm=setTimeout(()=>{tm=0;if(vivo&&!dentro){cae&&cae()}},25000)};
  const abre=()=>new Promise((si,no)=>{const ch=canal=c.channel(nombre,{config:{presence:{key:mio}}});ch.on('presence',{event:'sync'},()=>{if(ch==canal)cuenta()}).subscribe(e=>{if(ch!=canal||!vivo)return;if(e=='SUBSCRIBED'){dentro=true;clearTimeout(tm);tm=0;if(est.v)ch.track(est);si()}else{roto();no(new Error(e))}})});
  /* al volver a la página (por ejemplo, tras mandar el código por WhatsApp) el móvil puede haber cortado la conexión: se entra de nuevo */
  const vuelve=async()=>{if(document.hidden||!vivo)return;if(c.realtime.isConnected()&&dentro&&canal.state=='joined'){canal.track(est);return}const v=canal;canal=null;await c.removeChannel(v).catch(()=>{});if(vivo)abre().catch(()=>{})};
  document.addEventListener('visibilitychange',vuelve);addEventListener('online',vuelve);
  const leave=async()=>{vivo=false;clearTimeout(tm);document.removeEventListener('visibilitychange',vuelve);removeEventListener('online',vuelve);if(canal)await c.removeChannel(canal)};
  try{await Promise.race([abre(),new Promise((_,no)=>setTimeout(()=>no(new Error('tarda')),12000))])}catch(e){leave().catch(()=>{});throw Object.assign(new Error('red'),{code:'upstream_error'})}
  return{async presence(d){est={...est,...d};if(dentro)await canal.track(est)},onPeers(f,g){oye=f;cae=g;cuenta();return()=>{oye=cae=null}},leave}}};
return{hay:!!URL_,yo,llama,sala}})();
