// Loads a whole video in 1 MB pieces, the way the game does, keeps the pieces on the device, and says how far it is.
// Throws an Error whose message is a short reason, so that a failure can be shown and tried again from where it stopped.
export async function loadSong(file,size,progress=()=>{}){
  const PART=1<<20,key=i=>file+'?part='+i,wait=ms=>new Promise(r=>setTimeout(r,ms)),limit=(p,ms,A)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>{if(A)A.abort();no(new Error('no answer'));},ms);})]).finally(()=>clearTimeout(t));};
  let c=null;try{c=await limit(caches.open('pc-dedication'),2000);}catch(e){}
  const parts=[];let n=0,fails=0,whole=false;const add=b=>{parts.push(b);n+=b.size;progress(Math.min(1,n/size));};
  for(let i=0;n<size;){
    if(c&&!whole)try{const r=await limit(c.match(key(i)),2000);if(r){const b=await r.blob();if(b.size===Math.min(PART,size-i*PART)){add(b);i++;continue;}}}catch(e){}
    const A=new AbortController();
    try{
      const r=await limit(fetch(file,{signal:A.signal,headers:whole?{}:{Range:`bytes=${i*PART}-${Math.min(size,(i+1)*PART)-1}`}}),20000,A);
      if(!r.ok)throw new Error('answer '+r.status);
      if(r.status===206){const b=await limit(r.blob(),60000,A);if(b.size!==Math.min(PART,size-i*PART))throw new Error('piece size '+b.size);
        add(b);i++;fails=0;if(c)c.put(key(i-1),new Response(b)).catch(()=>{});continue;}
      parts.length=0;n=0; // this host sends it whole
      if(r.body&&r.body.getReader){const rd=r.body.getReader();for(;;){const{done,value}=await limit(rd.read(),20000,A);if(done)break;add(new Blob([value]));}}else add(await limit(r.blob(),180000,A));
      if(n!==size){const got=n;parts.length=0;n=0;i=0;throw new Error('got '+got);}
    }catch(e){A.abort();if(whole||n&&i===0){parts.length=0;n=0;i=0;}if(++fails>3)throw e;if(fails===3)whole=!parts.length;await wait(700*fails);}
  }
  return new Blob(parts,{type:'video/mp4'});}

// Starts a video from a tap and makes sure that it really moves. at: seconds, or null to go on. other: its plain address.
// First with sound. If the device refuses the sound or keeps it waiting (a call, for one), then without sound. Only a file that this device can't read is tried again from its plain address:
// swapping a good file for that would lose it.
// Resolves to {ok, muted, why, held}. held: the video is ready, but the device won't let it run (during a call, for one).
// ctl.stop() calls it off, for when the player is closed meanwhile.
export function startSong(v,at,other,ctl={}){return new Promise(res=>{
  const tries=[{ms:3500},{ms:5000,muted:true}];if(other&&v.src!==new URL(other,document.baseURI).href)tries.push({ms:10000,muted:true,src:other});
  let k=-1,tm=0,from=0,why='',over=false,said='',poll=0;
  const end=ok=>{if(over)return;over=true;clearTimeout(tm);clearInterval(poll);v.removeEventListener('timeupdate',moved);v.removeEventListener('error',next);res({ok,muted:v.muted,why,held:!ok&&!v.error&&v.readyState>2});};
  const moved=()=>{if(!v.paused&&!v.seeking&&v.currentTime>from+.05)end(true);};
  const next=()=>{if(over)return;if(k>=0)why+=(why?', ':'')+(v.error?'error '+v.error.code:(said||'stalled')+' '+v.readyState+'/'+v.networkState);said='';
    const t=tries[++k];if(!t||t.src&&!v.error&&v.readyState>0)return end(false);clearTimeout(tm);tm=setTimeout(next,t.ms);
    v.muted=!!t.muted;if(t.src)v.src=t.src;if(t.src||v.error||v.readyState===0)v.load(); // inside the tap: iPhone and iPad may have waited for exactly this
    from=at==null?v.currentTime:at;
    const seek=()=>{if(at!=null&&Math.abs(v.currentTime-at)>.3)v.currentTime=at;};if(v.readyState>0)seek();else v.addEventListener('loadedmetadata',seek,{once:true});
    const me=k,p=v.play();if(p)p.catch(e=>{if(me===k&&!v.error){said=e&&e.name||'refused';next();}});};
  ctl.stop=()=>{why='closed';end(false);};
  v.addEventListener('timeupdate',moved);v.addEventListener('error',next);poll=setInterval(moved,250);next();});}
