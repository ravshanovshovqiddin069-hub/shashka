const PAGE='https://ravshanovshovqiddin069-hub.github.io/shashka/';
const BOT='shashka_shaxmat_uzbbot';
const D=[[1,1],[1,-1],[-1,1],[-1,-1]];
const inside=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const init=()=>[...Array(8)].map((_,r)=>[...Array(8)].map((_,c)=>(r+c)%2&&r!=3&&r!=4?{s:r<3?'k':'w',q:false}:null));
function captures(B,r,c,p,cap){
  const out=[];
  for(const [dr,dc] of D){
    let y=r+dr,x=c+dc;
    if(p.q) while(inside(y,x)&&!B[y][x]){y+=dr;x+=dc;}
    if(!inside(y,x)||!B[y][x]||B[y][x].s==p.s||cap.some(a=>a[0]==y&&a[1]==x))continue;
    let ly=y+dr,lx=x+dc;
    while(inside(ly,lx)&&!B[ly][lx]){
      const q=p.q||ly==(p.s=='w'?0:7), nc=[...cap,[y,x]];
      const next=captures(B,ly,lx,{s:p.s,q},nc);
      if(next.length) next.forEach(m=>out.push({...m,path:[[ly,lx],...m.path]}));
      else out.push({path:[[ly,lx]],cap:nc,q});
      if(!p.q)break;
      ly+=dr;lx+=dc;
    }
  }
  return out;
}
function moves(B,side){
  const caps=[],quiet=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=B[r][c]; if(!p||p.s!=side)continue;
    B[r][c]=null;
    captures(B,r,c,p,[]).forEach(m=>caps.push({...m,from:[r,c]}));
    B[r][c]=p;
    for(const [dr,dc] of D){
      if(!p.q&&dr!=(side=='w'?-1:1))continue;
      let y=r+dr,x=c+dc;
      while(inside(y,x)&&!B[y][x]){
        quiet.push({from:[r,c],path:[[y,x]],cap:[],q:p.q||y==(side=='w'?0:7)});
        if(!p.q)break; y+=dr;x+=dc;
      }
    }
  }
  return caps.length?caps:quiet;
}
function apply(B,m){
  const [r,c]=m.from,[y,x]=m.path[m.path.length-1],p=B[r][c];
  B[r][c]=null; m.cap.forEach(([a,b])=>B[a][b]=null);
  B[y][x]={s:p.s,q:m.q};
}

const enc=new TextEncoder();
async function hmac(key,msg){
  const k=await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(msg)));
}
const hex=a=>[...a].map(b=>b.toString(16).padStart(2,'0')).join('');
async function auth(initData,token){
  const p=new URLSearchParams(initData||''),hash=p.get('hash'); p.delete('hash');
  const str=[...p].map(([k,v])=>k+'='+v).sort().join('\n');
  if(!hash||hex(await hmac(await hmac(enc.encode('WebAppData'),token),str))!==hash)return null;
  if(Date.now()/1000-p.get('auth_date')>86400)return null;
  return JSON.parse(p.get('user'));
}
const secret=async t=>hex(await hmac(enc.encode('webhook'),t));
const tg=(env,method,data)=>fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
  {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)}).then(r=>r.json());

let ready=false;
async function tables(db){
  if(ready)return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,rating INTEGER DEFA
