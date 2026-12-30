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
    db.prepare('CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,rating INTEGER DEFAULT 1000,wins INTEGER DEFAULT 0,losses INTEGER DEFAULT 0,draws INTEGER DEFAULT 0,photo TEXT,seen INTEGER DEFAULT 0,streak INTEGER DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS games(id TEXT PRIMARY KEY,w INTEGER,k INTEGER,minutes INTEGER,board TEXT,turn TEXT,tw INTEGER,tk INTEGER,last INTEGER,status TEXT,winner TEXT,delta INTEGER DEFAULT 0,open INTEGER,quiet INTEGER DEFAULT 0,ver INTEGER DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS refs(id INTEGER PRIMARY KEY,ref INTEGER,at INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS calls(game TEXT PRIMARY KEY,target INTEGER,at INTEGER)')
  ]);
  ready=true;
}
const user=(db,id)=>db.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
const game=(db,id)=>db.prepare('SELECT * FROM games WHERE id=?').bind(String(id)).first();

// g o'zgarishini saqlaydi; o'yin tugagan bo'lsa reytingni bir marta o'zgartiradi
async function save(db,g){
  let win,lose;
  if(g.status=='done'&&g.winner!='draw'){
    win=await user(db,g.winner=='w'?g.w:g.k); lose=await user(db,g.winner=='w'?g.k:g.w);
    g.delta=10;
  }
  if(g.status=='done'&&g.winner=='draw')g.delta=3;
  const res=await db.prepare('UPDATE games SET k=?,board=?,turn=?,tw=?,tk=?,last=?,status=?,winner=?,delta=?,quiet=?,ver=ver+1 WHERE id=? AND ver=?')
    .bind(g.k,g.board,g.turn,g.tw,g.tk,g.last,g.status,g.winner,g.delta,g.quiet,g.id,g.ver).run();
  if(!res.meta.changes)return false;
  g.ver++;
  if(g.status=='done') await db.prepare('UPDATE games SET last=? WHERE id=?').bind(Date.now(),g.id).run();
  if(win) await db.batch([
    db.prepare('UPDATE users SET rating=rating+?,wins=wins+1,streak=streak+1 WHERE id=?').bind(g.delta,win.id),
    db.prepare('UPDATE users SET rating=MAX(0,rating-?),losses=losses+1,streak=0 WHERE id=?').bind(g.delta,lose.id)]);
  else if(g.status=='done')
    await db.prepare('UPDATE users SET rating=rating+3,draws=draws+1 WHERE id IN (?,?)').bind(g.w,g.k).run();
  return true;
}
const other=s=>s=='w'?'k':'w';
const left=(g,s)=>(s=='w'?g.tw:g.tk)-(g.status=='play'&&g.turn==s?Date.now()-g.last:0);
async function timeout(db,g){
  if(g.status=='play'&&left(g,g.turn)<=0){
    g[g.turn=='w'?'tw':'tk']=0; g.status='done'; g.winner=other(g.turn); await save(db,g);
  }
}
const callOf=(db,id)=>db.prepare('SELECT * FROM calls WHERE game=?').bind(id).first();
const nameOf=u=>[u.first_name,u.last_name].filter(Boolean).join(' ').slice(0,40);
async function view(db,id,me){
  const g=await game(db,id); if(!g)return {error:"O'yin topilmadi"};
  await timeout(db,g);
  const side=g.w==me?'w':g.k==me?'k':null;
  if(!side)return {error:"Bu o'yin band"};
  const B=JSON.parse(g.board),a=await user(db,g.w),b=g.k?await user(db,g.k):null;
  const call=await callOf(db,g.id);
  return {id:g.id,call:!!call,side,status:g.status,turn:g.turn,winner:g.winner,delta:g.delta,open:g.open,board:B,ver:g.ver,
    tw:Math.max(0,left(g,'w')),tk:Math.max(0,left(g,'k')),
    w:a&&{name:a.name,rating:a.rating},k:b&&{name:b.name,rating:b.rating},
    moves:g.status=='play'&&g.turn==side?moves(B,side).map(m=>({from:m.from,path:m.path})):[]};
}
async function join(db,g,me){
  if(g&&g.status=='wait'&&g.w!=me){g.k=me;g.status='play';g.last=Date.now();return save(db,g);}
  return false;
}
async function create(db,me,minutes,open){
  const n=Math.min(10,Math.max(1,parseInt(minutes)||5)),id=crypto.randomUUID().replaceAll('-','').slice(0,10);
  await db.prepare("INSERT INTO games(id,w,minutes,board,turn,tw,tk,last,status,open) VALUES(?,?,?,?,'w',?,?,?,'wait',?)")
    .bind(id,me,n,JSON.stringify(init()),n*60000,n*60000,Date.now(),open).run();
  return id;
}
async function api(env,q,origin){
  const u=await auth(q.initData,env.BOT_TOKEN);
  if(!u)return {error:"Ilovani bot ichidan qayta oching"};
  const db=env.DB,me=u.id; await tables(db);
  const name=nameOf(u);
  if(['home','create','quick','join','challenge'].includes(q.action))
    await db.prepare('INSERT INTO users(id,name,photo,seen) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,photo=excluded.photo,seen=excluded.seen')
      .bind(me,name,u.photo_url||null,Date.now()).run();
  if(q.action=='home'){
    const all=async(s,...v)=>(await db.prepare(s).bind(...v).all()).results,since=Date.now()-60000;
    const user_=await user(db,me);
    const rank=(await db.prepare('SELECT COUNT(*)+1 AS n FROM users WHERE rating>?').bind(user_.rating).first()).n;
    return {bot:BOT,me,user:user_,rank,
      count:(await db.prepare('SELECT COUNT(*) AS n FROM users WHERE seen>?').bind(since).first()).n,
      online:(await all('SELECT id,name,photo,rating FROM users WHERE seen>? AND id!=? ORDER BY rating DESC LIMIT 12',since,me)),
      top:await all('SELECT id,name,photo,rating,wins FROM users ORDER BY rating DESC,wins DESC LIMIT 30'),
      recent:await all("SELECT u.name,g.minutes,g.winner,g.delta,CASE WHEN g.w=? THEN 'w' ELSE 'k' END AS side FROM games g JOIN users u ON u.id=CASE WHEN g.w=? THEN g.k ELSE g.w END WHERE g.status='done' AND g.k IS NOT NULL AND (g.w=? OR g.k=?) ORDER BY g.last DESC LIMIT 10",me,me,me,me),
      friends:(await all('SELECT id,name,photo,rating,seen FROM users WHERE id!=?1 AND (id IN (SELECT id FROM refs WHERE ref=?1) OR id IN (SELECT ref FROM refs WHERE id=?1) OR id IN (SELECT k FROM games WHERE w=?1 AND k IS NOT NULL) OR id IN (SELECT w FROM games WHERE k=?1)) ORDER BY seen DESC LIMIT 100',me))
        .map(f=>({...f,online:f.seen>since})),
      invited:await all('SELECT u.id,u.name,u.photo,u.rating FROM refs r JOIN users u ON u.id=r.id WHERE r.ref=? ORDER BY r.at DESC LIMIT 100',me),
      inviters:await all('SELECT u.id,u.name,u.photo,u.rating,COUNT(*) AS n FROM refs r JOIN users u ON u.id=r.ref GROUP BY u.id ORDER BY n DESC,u.rating DESC LIMIT 30'),
      calls:await all("SELECT g.id,g.minutes,u.name,u.photo FROM calls c JOIN games g ON g.id=c.game JOIN users u ON u.id=g.w WHERE c.target=? AND g.status='wait' AND g.last>? ORDER BY c.at DESC LIMIT 5",me,Date.now()-15000)};
  }
  if(q.action=='player'){
    const p=await db.prepare('SELECT id,name,photo,rating,wins,losses,draws,seen FROM users WHERE id=?').bind(Number(q.id)).first();
    if(!p)return {error:"O'yinchi topilmadi"};
    const invited=(await db.prepare('SELECT u.id,u.name,u.photo,u.rating FROM refs r JOIN users u ON u.id=r.id WHERE r.ref=? ORDER BY r.at DESC LIMIT 100').bind(p.id).all()).results;
    return {...p,online:p.seen>Date.now()-60000,invited};
  }
  if(q.action=='challenge'){
    const to=Number(q.to);
    if(to==me||!await user(db,to))return {error:"O'yinchi topilmadi"};
    if(await db.prepare('SELECT 1 AS x FROM calls c JOIN games g ON g.id=c.game WHERE g.w=? AND c.target=? AND c.at>?').bind(me,to,Date.now()-20000).first())
      return {error:"Biroz kuting, taklif hozirgina yuborildi"};
    const id=await create(db,me,q.minutes,0);
    await db.prepare('INSERT INTO calls(game,target,at) VALUES(?,?,?)').bind(id,to,Date.now()).run();
    const n=(await game(db,id)).minutes;
    await tg(env,'sendMessage',{chat_id:to,text:name+" sizni shashkaga chaqiryapti! Vaqt: "+n+" daqiqa",
      reply_markup:{inline_keyboard:[[{text:'鈾� Qabul qilish',web_app:{url:origin+'/?g='+id}}]]}});
    return view(db,id,me);
  }
  if(q.action=='create')return view(db,await create(db,me,q.minutes,0),me);
  if(q.action=='quick'){
    const found=await db.prepare("SELECT id FROM games WHERE status='wait' AND open=1 AND minutes=? AND w!=? AND last>? LIMIT 1")
      .bind(parseInt(q.minutes)||5,me,Date.now()-8000).first();
    if(found&&await join(db,await game(db,found.id),me))return view(db,found.id,me);
    return view(db,await create(db,me,q.minutes,1),me);
  }
  let g=await game(db,q.id); if(!g)return {error:"O'yin topilmadi"};
  await timeout(db,g);
  if(q.action=='join'&&g.w!=me){
    const call=await callOf(db,g.id);
    if(call&&call.target!=me)return {error:"Bu taklif boshqa o'yinchiga"};
    if(g.status=='done'||(call&&g.status=='wait'&&Date.now()-g.last>120000))return {error:"Taklif eskirgan"};
    await join(db,g,me);
  }
  const side=g.w==me?'w':g.k==me?'k':null;
  if(q.action=='state'&&side&&g.status=='wait')
    await db.prepare("UPDATE games SET last=? WHERE id=? AND status='wait'").bind(Date.now(),g.id).run();
  if(q.action=='resign'&&side){
    if(g.status=='wait'){g.status='done';g.winner='draw';await db.prepare("UPDATE games SET status='done' WHERE id=?").bind(g.id).run();}
    else if(g.status=='play'){g.status='done';g.winner=other(side);await save(db,g);}
  }
  if(q.action=='move'&&g.status=='play'&&g.turn==side){
    const B=JSON.parse(g.board),m=moves(B,side).find(m=>JSON.stringify([m.from,m.path])==JSON.stringify([q.from,q.path]));
    if(m){
      const kingQuiet=B[m.from[0]][m.from[1]].q&&!m.cap.length;
      apply(B,m);
      g[side=='w'?'tw':'tk']=left(g,side); g.last=Date.now(); g.turn=other(side); g.board=JSON.stringify(B);
      g.quiet=kingQuiet?g.quiet+1:0;
      if(!moves(B,g.turn).length){g.status='done';g.winner=side;}
      else if(g.quiet>=30){g.status='done';g.winner='draw';}
      await save(db,g);
    }
  }
  return view(db,g.id,me);
}

export default {
  async fetch(req,env){
    const url=new URL(req.url),json=o=>Response.json(o);
    if(url.pathname=='/api'&&req.method=='POST')return json(await api(env,await req.json(),url.origin));
    if(url.pathname=='/tg'&&req.method=='POST'){
      if(req.headers.get('X-Telegram-Bot-Api-Secret-Token')!==await secret(env.BOT_TOKEN))return new Response('no',{status:403});
      const m=(await req.json()).message;
      if(m&&m.chat.type=='private'&&m.text?.startsWith('/start')){
        let code=(m.text.split(' ')[1]||'').replace(/[^a-z0-9]/gi,'');
        const db=env.DB; await tables(db);
        let ref=0;
        if(code.startsWith('ref')){ref=Number(code.slice(3))||0;code='';}
        else if(code)ref=(await game(db,code))?.w||0;
        if(!await user(db,m.from.id)){
          await db.prepare('INSERT OR IGNORE INTO users(id,name,seen) VALUES(?,?,0)').bind(m.from.id,nameOf(m.from)).run();
          if(ref&&ref!=m.from.id&&await user(db,ref))
            await db.prepare('INSERT OR IGNORE INTO refs(id,ref,at) VALUES(?,?,?)').bind(m.from.id,ref,Date.now()).run();
        }
        await tg(env,'sendMessage',{chat_id:m.chat.id,text:code?"Do'stingiz sizni shashkaga chaqiryapti!":"Shashka o'yiniga xush kelibsiz!",
          reply_markup:{inline_keyboard:[[{text:code?'鈾� Qabul qilish':"鈾� O'ynash",web_app:{url:url.origin+'/'+(code?'?g='+code:'')}}]]}});
      }
      return new Response('ok');
    }
    if(url.pathname=='/setup'){
      const a=await tg(env,'setWebhook',{url:url.origin+'/tg',secret_token:await secret(env.BOT_TOKEN),allowed_updates:['message']});
      const b=await tg(env,'setChatMenuButton',{menu_button:{type:'web_app',text:"鈾� O'ynash",web_app:{url:url.origin+'/'}}});
      return new Response(a.ok&&b.ok&&env.DB?'Tayyor!':'Xato: BOT_TOKEN yoki DB sozlamasini tekshiring');
    }
    const page=await fetch(PAGE,{cf:{cacheTtl:60}});
    return new Response(page.body,{headers:{'content-type':'text/html;charset=utf-8'}});
  }
};
