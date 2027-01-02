const PAGE='https://ravshanovshovqiddin069-hub.github.io/shashka/';
const BOT='shashka_shaxmat_uzbbot';
const CHANNEL='shaxmat_shashkachilar';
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

// shaxmat: oq 'w' (katta harf), qora 'k' (kichik harf)
const cInit=()=>({b:['rnbqkbnr','pppppppp','........','........','........','........','PPPPPPPP','RNBQKBNR'].map(r=>[...r].map(x=>x=='.'?null:x)),cas:'KQkq',ep:null,half:0,reps:[]});
const cSide=p=>p==p.toUpperCase()?'w':'k';
const KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const ORT=[[1,0],[-1,0],[0,1],[0,-1]],DIA=[[1,1],[1,-1],[-1,1],[-1,-1]],ALL=[...ORT,...DIA];
const on=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function attacked(b,r,c,by){
  const is=(y,x,set)=>{if(!on(y,x))return false;const p=b[y][x];return !!p&&cSide(p)==by&&set.includes(p.toLowerCase());};
  const pr=r+(by=='w'?1:-1);
  if(is(pr,c-1,'p')||is(pr,c+1,'p'))return true;
  for(const [a,d] of KN)if(is(r+a,c+d,'n'))return true;
  for(const [a,d] of ALL)if(is(r+a,c+d,'k'))return true;
  for(const [dirs,set] of [[ORT,'rq'],[DIA,'bq']])for(const [a,d] of dirs){
    let y=r+a,x=c+d;
    while(on(y,x)){if(b[y][x]){if(is(y,x,set))return true;break;}y+=a;x+=d;}
  }
  return false;
}
function inCheck(b,side){
  const k=side=='w'?'K':'k';
  for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(b[r][c]==k)return attacked(b,r,c,side=='w'?'k':'w');
  return false;
}
function pseudo(S,side){
  const b=S.b,out=[],w=side=='w';
  const add=(r,c,y,x,extra)=>out.push({from:[r,c],path:[[y,x]],...extra});
  const pawn=(r,c,y,x,extra)=>{if(y==0||y==7)for(const promo of 'qrbn')add(r,c,y,x,{...extra,promo});else add(r,c,y,x,extra);};
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=b[r][c]; if(!p||cSide(p)!=side)continue;
    const t=p.toLowerCase();
    if(t=='p'){
      const d=w?-1:1,y=r+d;
      if(on(y,c)&&!b[y][c]){
        pawn(r,c,y,c);
        if(r==(w?6:1)&&!b[r+2*d][c])add(r,c,r+2*d,c,{dbl:true});
      }
      for(const x of [c-1,c+1]){
        if(!on(y,x))continue;
        if(b[y][x]&&cSide(b[y][x])!=side)pawn(r,c,y,x);
        else if(S.ep&&S.ep[0]==y&&S.ep[1]==x)add(r,c,y,x,{ep:true});
      }
    }else if(t=='n'||t=='k'){
      for(const [a,d] of t=='n'?KN:ALL){
        const y=r+a,x=c+d;
        if(on(y,x)&&(!b[y][x]||cSide(b[y][x])!=side))add(r,c,y,x);
      }
    }else for(const [a,d] of t=='r'?ORT:t=='b'?DIA:ALL){
      let y=r+a,x=c+d;
      while(on(y,x)){
        if(!b[y][x])add(r,c,y,x);
        else{if(cSide(b[y][x])!=side)add(r,c,y,x);break;}
        y+=a;x+=d;
      }
    }
  }
  const h=w?7:0,foe=w?'k':'w',K=w?'K':'k',R=w?'R':'r';
  if(b[h][4]==K){
    if(S.cas.includes(K)&&b[h][7]==R&&!b[h][5]&&!b[h][6]&&![4,5,6].some(x=>attacked(b,h,x,foe)))add(h,4,h,6,{castle:true});
    if(S.cas.includes(w?'Q':'q')&&b[h][0]==R&&!b[h][1]&&!b[h][2]&&!b[h][3]&&![4,3,2].some(x=>attacked(b,h,x,foe)))add(h,4,h,2,{castle:true});
  }
  return out;
}
function cApply(S,m){
  const b=S.b.map(r=>r.slice()),[r,c]=m.from,[y,x]=m.path[0],p=b[r][c],take=b[y][x]||m.ep;
  b[r][c]=null; b[y][x]=m.promo?(cSide(p)=='w'?m.promo.toUpperCase():m.promo):p;
  if(m.ep)b[r][x]=null;
  if(m.castle){const from=x==6?7:0,to=x==6?5:3;b[y][to]=b[y][from];b[y][from]=null;}
  let cas=S.cas;
  const drop=s=>{cas=cas.replace(s,'');};
  if(p=='K'){drop('K');drop('Q');} if(p=='k'){drop('k');drop('q');}
  for(const [a,d,s] of [[7,7,'K'],[7,0,'Q'],[0,7,'k'],[0,0,'q']])if((r==a&&c==d)||(y==a&&x==d))drop(s);
  return {b,cas,ep:m.dbl?[(r+y)/2,c]:null,half:p.toLowerCase()=='p'||take?0:S.half+1,reps:S.reps};
}
const cMoves=(S,side)=>pseudo(S,side).filter(m=>!inCheck(cApply(S,m).b,side));
// yurishdan keyin: null | 'mate' | 'draw'
function cResult(S,next){
  if(!cMoves(S,next).length)return inCheck(S.b,next)?'mate':'draw';
  if(S.half>=100)return 'draw';
  const rest=[];
  S.b.forEach((row,r)=>row.forEach((p,c)=>{if(p&&p.toLowerCase()!='k')rest.push({p:p.toLowerCase(),dark:(r+c)%2});}));
  if(!rest.length||(rest.length==1&&'nb'.includes(rest[0].p))||rest.every(x=>x.p=='b'&&x.dark==rest[0].dark))return 'draw';
  const key=S.b.map(r=>r.map(p=>p||'.').join('')).join('')+next+S.cas+(S.ep||'');
  S.reps=S.half?[...S.reps,key]:[key];
  if(S.reps.filter(k=>k==key).length>=3)return 'draw';
  return null;
}
// tosh/doska dizaynlari: server narxni, ilova ko'rinishni shu yerdan oladi
const MATS=['tekis','yogoch','marmar','shisha','metall','neon'];
const PALS=[['#f4ead0','#b51b24','#e9c891','#7d4a2b','Klassik'],['#f5f5f0','#30343c','#eeeed2','#769656','Yashil'],['#eaf4ff','#1f4e9c','#dee3e6','#6d8ea8','Dengiz'],
 ['#ffe3ef','#8c2157','#f6dbe4','#b0607f','Gul'],['#fff1c2','#5a3a12','#f0d9b5','#a0703f','Asal'],['#e5fff4','#0f6b52','#d8f0e6','#3f8f78','Zumrad'],
 ['#efe6ff','#47247e','#e4dbf4','#7c62a8','Binafsha'],['#fff0e0','#c4501a','#f3e0cc','#8a5a44','Otash'],['#e8eef5','#111319','#c9d1da','#4a5566','Tun'],['#fffbe8','#7a0f2b','#e8d5a8','#5b2333','Shoh']];
const niceP=v=>{const s=v<1000?50:v<5000?100:500;return Math.round(v/s)*s;};
function builtin(kind,i){
  // 0 \u2014 bepul; qolganlari material (chiroyi) bo'yicha 100 dan 20000 gacha
  const p=PALS[i%10],tier=i<1?0:1+Math.floor((i-1)*5/49),m=i?MATS[tier]:'yogoch';
  const names={tekis:'Oddiy',yogoch:"Yog'och",marmar:'Marmar',shisha:'Shisha',metall:i%10==4||i%10==7?'Oltin':'Kumush',neon:'Neon'};
  return {id:kind+i,kind,name:i?p[4]+' '+names[m].toLowerCase():'Klassik (bepul)',price:i?niceP(100*200**((i-1)/48)):0,spec:{a:p[0],b:p[1],l:p[2],d:p[3],m,rings:i?1+i%3:3,mark:i%4,shape:i%3}};
}
const HEXC=/^#[0-9a-f]{6}$/i;
function cleanSpec(s){
  if(!s||!['a','b','l','d'].every(k=>HEXC.test(s[k]))||!MATS.includes(s.m))return null;
  const n=(v,max)=>Math.max(0,Math.min(max,parseInt(v)||0));
  return {a:s.a,b:s.b,l:s.l,d:s.d,m:s.m,rings:n(s.rings,3),mark:n(s.mark,3),shape:n(s.shape,2)};
}
// darajaga qarab ball: diff = raqib - men
const winPts=diff=>Math.max(5,Math.min(30,15+Math.round(diff/20)));
const stakes=(mine,his)=>({win:winPts(his-mine),draw:Math.max(2,Math.round(Math.max(5,Math.round(winPts(his-mine)/2))/3)),lose:winPts(mine-his)});
// doskalar: bir tekis rang, narxi 10..100 (b0 bepul)
const BOARDS=[['Klassik','#f7f3ea','#a8825c'],['Yashil','#eeeed2','#769656'],['Ko\'k','#dee3e6','#6d8ea8'],['Kulrang','#e4e4e4','#7d7d7d'],['Jigarrang','#f0d9b5','#946f51'],['Binafsha','#e7def5','#7d65a8'],
  ['Pushti','#f8e1e7','#b86b85'],['Feruza','#dcf1ee','#3f8f88'],['Qizil','#f5dcd3','#a84b3c'],['Tun','#c9ced8','#46526b'],['Oltin','#fdf0c4','#b8912f']]
  .map(([name,l,d],i)=>({id:'b'+i,kind:'b',name,price:i*10,spec:{l,d}}));
// takliflar soni bo'yicha unvonlar: har 5 kishiga bittadan
const TITLES=['askari','yefreytori','kichik serjanti','serjanti','katta serjanti','starshinasi','praporshchigi','katta praporshchigi','kichik leytenanti','leytenanti','katta leytenanti','kapitani','mayori','podpolkovnigi','polkovnigi','general-mayori','general-leytenanti','general-polkovnigi','armiya generali','marshali','eksperti','murabbiyi'].map(t=>"O'yin "+t);
// i-unvon uchun kerakli ball; n = shashka va shaxmat balidan kattasi
const titleAt=i=>i<20?1050+50*i:i==20?2150:2300;
const titleIdx=n=>{let i=-1;while(i<TITLES.length-1&&(n||0)>=titleAt(i+1))i++;return i;};
const titleOf=n=>TITLES[titleIdx(n)]||'';
const puzBoard=p=>[...Array(8)].map((_,r)=>[...p.slice(r*8,r*8+8)].map(c=>c=='.'?null:{s:c.toLowerCase(),q:c!=c.toLowerCase()}));
const puzState=p=>({b:[...Array(8)].map((_,r)=>[...p.slice(r*8,r*8+8)].map(c=>c=='.'?null:c)),cas:'',ep:null,half:0,reps:[]});
// damkaga chiqqanda ko'rinadigan effektlar
const FX=[['Gulchambar','\ud83c\udf39',400,0],['Yulduz','\u2b50',600,0],['Sovg\'a qutisi','\ud83c\udf81',800,0],['Yurak','\ud83d\udc96',1000,0],
  ['Olov','\ud83d\udd25',1500,1],['Chaqmoq','\u26a1',2000,1],['Kamalak','\ud83c\udf08',2500,1],['Raketa','\ud83d\ude80',3000,1],
  ['Burgut','\ud83e\udd85',4000,2],['Yo\'lbars','\ud83d\udc2f',5000,2],['Sher','\ud83e\udd81',6500,2],['Olmos','\ud83d\udc8e',8000,2],
  ['Ajdar','\ud83d\udc09',10000,3],['Kubok','\ud83c\udfc6',13000,3],['Feniks','\ud83d\udc26\u200d\ud83d\udd25',16000,3],['Shoh toji','\ud83d\udc51',20000,3]]
  .map(([name,e,price,tier],i)=>({id:'f'+i,kind:'f',name,price,spec:{e,tier}}));
// masalalar (yuruvchi: oq), dastur bilan yaratilgan va tekshirilgan
const PUZ={"sd":["...k...kk...k.k......k.kk...k........w..w.w.w.w......w..w.w.....","...k.W.kk.....k......k..k.....k.........w.w.w.w......w..w.w.....",".k.k.k.k..k.k.k......k......k....w......w.w.k......w...ww.w.w.w.",".k.k.k........k........k......k....k...ww.w......w...w..w.....w.","...k.k....k...k........k....w.k........ww........w...w..w.....w.","............k..........kk.k......w........w.w....w.....w........",".k.k.k.kk.....k..k.k...k....w....w...............w...w.ww.w.w.w.",".......kw...k...............k......w..........w..w.....w..w...w.","...W...k....k......w..........k......k..........................",".k......k.k........k...w.........k......w.w........w............",".k......w..........k.............k......w.w...w......w.ww.w...w.",".k.k...k..k...k......k..k...k....w........w.k.w....w.w.w..w...w.",".k.k.k.k..k.k.k..k...............k.w....w.w...w..w......w.w...w.",".W.k.k.k..k.k........k....................w......w.w...kw.....w.",".k...k.kk.k..........k....k...k....w.w..w...w......w.w..w.w.w.w."],"sz":[".k.k...k..k.k....k.....kk...k...........w.w.k.w..w.w...ww.w.w...",".k.....kk.....k..k.k...k..K........k...w..w......w.....ww.w.....","...k.k.kk.k...k....k......k.k.k........ww........w.w.w.w..w.w...","............k.k........w..k.............w............w....w.w...",".k.k.k.k..k...k..k.k.k.w......w........w.........w.....ww.w.w.w.",".W........k..........k.k..k........w...w................w.w.w...",".k...k.kk.k.k..........k..k...k....w....k.w...w..w......w.w.w...",".k.k.k.kk.....k..k.k.k.k.........k...............w.K.w.w....w.w.",".k.k...k..k.k.k..k.....w..k..........w..w.....w..w.....ww.w...w.","...k.k.kk...k....k.k.k.kw...............w.w......w.w.w..w...w...",".k...k.k..k.k.k.........k.k...k........ww...w....w...w..w.....w.","...k...kk...k.k......k..w.k......w.w....w.w.w....w...w.w..w.w...","...k...k....k.k......k..w.k......w......w.w.w....w...w.w..w.w...",".k.k.k.kk...k....k.k.k..w..........w....w........w.w...kw.w.w.w.","...k.k...........k.k....w..........w.k....w........w....w.w...w."],"sq":[".......kw...k........k.............w..........w........ww.w...w.","...W....w.....k...............................w..w.....w..w...w.","...W....w..............k..................w...w........w..w...w.","........w.k............w..................w........w............","........w..........k...w...........w...............w............","........w.k........k....w...............w.....w......w.ww.w...w.","........w.k.............w...k..........ww............w.ww.w...w.","........w.k.............w..........k...ww..........w.w.ww.....w.","...k.k.kw.k.k.k....k...............w......w...w..w.w....w.....w.","........w.....................k...........w.....................","........w..........................w...k........................","........w.k.k.k.........k.....................w...............w.","........w...k.k....k....k.....................w......w..........","........w...k.k....k.............k.....w.............w..........","........w...k......k.k...........k.....w......w................."],"x1":[".......k......................Q.p...............PnP.R.....R....K",".......k................................p.......PnP.R.....R...QK",".......k....R.....................n.....p.......P.P.......R...QK",".......k....R...........................p.......P.Pn........R.QK",".....k....Q......P...........P...P................PKP...R.......","....k.r.p.....p.....B................P.pB.....P.....P..PRN.QK..R","......k.R...................K...Q...P..PB.....P.........RN.B....","..............Q.k........p.P.....P......P..K..........R.........","..............Q..k.......p.P.....P......P...........K.R.........",".k.........Q.......P.............P......P.............R......K..","k..........Q.......P.............P......P....................KR.",".k.........Q.......P.....P..............P.............K...R.....","k..........Q.......P.....P..............P.............K......R..",".k.............Q...P.....P..............P.............K......R..",".nb.kb...p.ppp.rr.Q...p.p....n....P.P....P.P....P...NPP.RNB.KB.."],"x2":["......r..p....k.p..........Q..N.n....ppP....P...PPP....R..R..K..","......r..p....k.........p..Q..N.n....PpP........PPP....R..R..K..","...R..........k..........................P......p.P..Q......R..K","........r..b...kp.p..........NP......P.......N..QP.K............","....k............P.pp..............Q.P...........PP.P...R...K...","...........k.....P........Q.....RP...P............P.P.......K...",".............k...P..........Q...RP...P............PKP...........","......k..........P..............RP...P......Q.....PKP...........","...............k.P...........P..RP..........Q.....PKP...........",".....k...........P...........P..RP.............Q..PKP...........",".............k...P...........P...P........Q.......PKP...R.......","...........Q....B.....k.........p...P...B....KP........PRN.....R","..............................k.p...P...B....KP.....B..PRN.Q...R","..............k................B..Q.PK.PB.....P.........RN......","...........B..k.............P.K........PB.....P.....N......R.Q.."],"xw":["...k.................p.......P.p.n.....................r......K.","r.....n.p..b..p...pk.............N.PKR......B.......r......n.B.r","r.......p.....p...b............r......K.k................r......","......................p.p....b..k...................K........r..","r........p....q.p...kB....n..p.p.......P....PKPNPPPQ...RR.......",".............N.k................p....PQr........PnP.R.....R..K..",".............r.k................p...............PnP.RQ....R..K..","......k.......................r.p.............Q.PnP.R.....R....K","...R................k............P............r...P..K..........","rnb.kb.r.pp....pp..pp........R.......P.q...P..P.PPPBP...RN.QKBN.",".......N.k.....p...p.....P...P...r......N..........B.......K....","..........k....p..Np.........P...r................K.............",".rb..r..pp....kp..p.pn.....P.........P.....PP....P.K..PP.....q.R",".rb..r..pp....kp..p..n.....Pp......P.P......P....P.K..PP.....q.R",".r.....kpp...P.p...........pr......P.............PK....P........"]};
// bot o'yinchilar: ilovada doim \ud83e\udd16 belgisi bilan ko'rinadi, javob yozmaydi.
// Yurish tanlash yengil bo'lishi kerak (Cloudflare bepul tarifida CPU kam), shuning uchun qidiruv cheklangan.
const VAL={p:100,n:300,b:320,r:500,q:900,k:0};
const foe=s=>s=='w'?'k':'w';
function boardScore(B,side){
  let v=0;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=B[r][c];if(!p)continue;
    const adv=p.q?0:(p.s=='w'?7-r:r)*4,safe=(c==0||c==7?6:0)+(!p.q&&(p.s=='w'?r==7:r==0)?8:0);
    v+=(p.s==side?1:-1)*((p.q?300:100)+adv+safe);}
  return v;
}
function deep(B,side,depth,a,b,n){
  const list=moves(B,side);
  if(!list.length)return -100000-depth;
  // urish majburiy bo'lsa qidiruvni uzmaymiz
  if((depth<=0&&!list[0].cap.length)||--n.left<0)return boardScore(B,side);
  for(const m of list){
    const C=B.map(r=>r.slice());apply(C,m);
    const v=-deep(C,foe(side),depth-1,-b,-a,n);
    if(v>a)a=v;if(a>=b)break;
  }
  return a;
}
function botCheckers(B,side){
  const list=moves(B,side);if(list.length<2)return list[0];
  const n={left:900};let best=list[0],top=-1e9;
  for(const m of list){
    const C=B.map(r=>r.slice());apply(C,m);
    const v=-deep(C,foe(side),4,-1e9,-top+5,n)+Math.random()*4;
    if(v>top){top=v;best=m;}
  }
  return best;
}
// katakka hujum qilayotgan eng arzon dona qiymati (hujum bo'lmasa 0)
function attacker(b,r,c,by){
  const own=p=>p&&(p==p.toUpperCase())==(by=='w'),at=(y,x)=>y>=0&&y<8&&x>=0&&x<8?b[y][x]:undefined;
  let low=0;const add=v=>{if(!low||v<low)low=v;};
  const pr=by=='w'?r+1:r-1;for(const x of [c-1,c+1]){const p=at(pr,x);if(own(p)&&p.toLowerCase()=='p')add(100);}
  for(const [y,x] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){const p=at(r+y,c+x);if(own(p)&&p.toLowerCase()=='n')add(300);}
  for(const [y,x] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    for(let i=1;i<8;i++){const p=at(r+y*i,c+x*i);if(p===undefined)break;if(!p)continue;
      if(own(p)){const t=p.toLowerCase();if(t=='q')add(900);else if(t==(y&&x?'b':'r'))add(VAL[t]);else if(t=='k'&&i==1)add(2000);}break;}
  }
  return low;
}
function botChess(S,side){
  const list=cMoves(S,side),him=foe(side);let best=list[0],top=-1e9;
  for(const m of list){
    const T=cApply(S,m),b=T.b;let v=0,threat=0,gain=0;
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=b[r][c];if(!p)continue;
      const t=p.toLowerCase(),mine=(p==p.toUpperCase())==(side=='w'),mid=7-Math.abs(3.5-r)-Math.abs(3.5-c);
      let s=VAL[t]+(t=='n'||t=='b'?mid*6:t=='p'?mid*3:0);
      v+=mine?s:-s;
      if(t=='k')continue;
      const a=attacker(b,r,c,mine?him:side);if(!a)continue;
      const def=attacker(b,r,c,mine?side:him),loss=def?Math.max(0,VAL[t]-a):VAL[t];
      if(mine)threat=Math.max(threat,loss);else gain=Math.max(gain,loss);
    }
    v+=gain*.3-threat;
    if(inCheck(b,him)){v+=attacker(b,m.path[0][0],m.path[0][1],him)?5:30;if(!cMoves(T,him).length)v=1e9;}
    else if(v+250>top&&!cMoves(T,him).length)v=-50000;
    const pc=S.b[m.from[0]][m.from[1]].toLowerCase();
    if(pc=='k'&&Math.abs(m.from[1]-m.path[0][1])==2)v+=50;else if(pc=='k'||pc=='q')v-=8;
    v+=Math.random()*12;
    if(v>top){top=v;best=m;}
  }
  return best;
}

// rasm: oddiy chizilgan qahramonlar
function botFace(bg,hair,shirt,girl){
  const back=girl?`<path d="M22 44c0-40 56-40 56 0v34c-8 6-48 6-56 0z" fill="${hair}"/>`:'';
  const top=girl?`<path d="M28 44c2-26 42-26 44 0-14-2-24-8-28-14-3 7-9 12-16 14z" fill="${hair}"/>`:`<path d="M29 42c-3-30 45-30 42 0-4-12-8-12-12-16-8 8-22 6-30 16z" fill="${hair}"/>`;
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${bg}"/>${back}<path d="M18 100c2-36 62-36 64 0z" fill="${shirt}"/><circle cx="50" cy="46" r="22" fill="#f3c9a4"/>${top}<circle cx="42" cy="47" r="3" fill="#33231c"/><circle cx="58" cy="47" r="3" fill="#33231c"/><path d="M42 57q8 7 16 0" fill="none" stroke="#a4503f" stroke-width="3" stroke-linecap="round"/></svg>`);
}
const BOTS=[
  {id:-1,name:'Dilshod',rating:1150,crating:1120,photo:botFace('#2f6fd0','#2b1d14','#1c2f52')},
  {id:-2,name:'Ali',rating:1080,crating:1060,photo:botFace('#1f9d74','#141414','#f2f2f2')},
  {id:-3,name:'Feruza',rating:1120,crating:1170,photo:botFace('#c0467e','#3a2216','#5b2a86',true)},
  {id:-4,name:'Gulsanam',rating:1050,crating:1090,photo:botFace('#d9822b','#1a1210','#0f6b6b',true)}];
const BYE=["Yaxshi o'yin! \ud83d\udc4f","Rahmat, zo'r o'ynadingiz \ud83e\udd1d","Ajoyib partiya bo'ldi \u2728"];
// do'stlik, xabar, sovg'a, layk, klub, mini o'yinlar, eslatma
const ENTRY=10,WELCOME=100,REFCOIN=100,CLUBFEE=200,DMFEE=1,MGCAP=50;
const FLOWERS={rose:['\ud83c\udf39',20],tulip:['\ud83c\udf37',30],sun:['\ud83c\udf3b',40],bouquet:['\ud83d\udc90',100]};
const infinite=async(db,id)=>id<0||String(id)===await kvGet(db,'owner')||!!await db.prepare('SELECT 1 AS x FROM admins WHERE id=?').bind(id).first();
const pay=async(db,id,n)=>await infinite(db,id)||!!(await db.prepare('UPDATE users SET coins=coins-?1 WHERE id=?2 AND coins>=?1').bind(n,id).run()).meta.changes;
const noCoins=n=>({error:`Tanga yetarli emas (${n} tanga kerak). Reytingsiz o'ynab mashq qilishingiz mumkin.`});
const BASIC='id,name,photo,rating,crating,seen';

async function isFriend(db,a,b){
  const r=await db.prepare('SELECT status FROM friends WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)').bind(a,b).first();
  if(r)return r.status=='ok';
  return !!await db.prepare('SELECT 1 AS x FROM refs WHERE paid=1 AND ((id=?1 AND ref=?2) OR (id=?2 AND ref=?1))').bind(a,b).first();
}
const friendList=(db,me)=>all(db,`SELECT ${BASIC} FROM users u WHERE u.id!=?1 AND u.id IN (
  SELECT b FROM friends WHERE a=?1 AND status='ok' UNION SELECT a FROM friends WHERE b=?1 AND status='ok'
  UNION SELECT x.uid FROM (SELECT ref AS uid FROM refs WHERE id=?1 AND paid=1 UNION SELECT id FROM refs WHERE ref=?1 AND paid=1) x
    WHERE NOT EXISTS(SELECT 1 FROM friends f WHERE (f.a=?1 AND f.b=x.uid) OR (f.a=x.uid AND f.b=?1))
  ) ORDER BY seen DESC LIMIT 100`,me);
// turnir chempionlari (toj)
const champs=async(db)=>(await all(db,"SELECT DISTINCT p.uid FROM tp p JOIN tours t ON t.id=p.tid WHERE t.ends<?1 AND p.games>0 AND NOT EXISTS(SELECT 1 FROM tp o WHERE o.tid=p.tid AND o.games>0 AND (o.pts>p.pts OR (o.pts=p.pts AND o.wins>p.wins)))",Date.now())).map(x=>x.uid);

async function extras(db,me){
  const n=async(s,...v)=>(await db.prepare(s).bind(...v).first()).n;
  return {inf:await infinite(db,me),champs:await champs(db),
    requests:await all(db,"SELECT u.id,u.name,u.photo,u.rating,u.crating FROM friends f JOIN users u ON u.id=f.a WHERE f.b=? AND f.status='req'",me),
    unread:await n('SELECT COUNT(*) AS n FROM dm WHERE dst=? AND seen=0',me)};
}
// profil uchun qo'shimcha ma'lumot
async function social(db,me,id){
  const f=await db.prepare('SELECT * FROM friends WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)').bind(me,id).first();
  const state=await isFriend(db,me,id)?'ok':f?.status=='req'?(f.a==me?'sent':'got'):'none';
  return {blocked:!!await db.prepare('SELECT 1 AS x FROM blocks WHERE uid=? AND target=?').bind(me,id).first(),
    watch:await (async()=>{if(id<=0||id==me)return null;const g=await db.prepare('SELECT * FROM games WHERE '+BUSY+'? AND (w=?2 OR k=?2) AND k IS NOT NULL ORDER BY last DESC').bind(Date.now(),id).first();return g&&g.w!=me&&g.k!=me&&await canWatch(db,me,g)?g.id:null;})(),friend:state,likes:(await db.prepare('SELECT COUNT(*) AS n FROM likes WHERE target=?').bind(id).first()).n,
    flowers:await all(db,"SELECT item,COUNT(*) AS n FROM gifts WHERE dst=? AND type='flower' GROUP BY item",id),
    champ:(await champs(db)).includes(id)};
}

// kuniga bir marta: 1 kundan beri kirmaganlarni eslatish (3 martagacha)
async function remind(env){
  const db=env.DB; await tables(db);
  const hour=new Date(Date.now()+5*3600000).getUTCHours(),origin=await kvGet(db,'origin');
  if(hour<10||hour>=21||!origin)return;
  const now=Date.now(),list=await all(db,'SELECT id FROM users WHERE id>0 AND seen>?1 AND seen<?2 AND (rem IS NULL OR rem<?2) AND COALESCE(remn,0)<3 LIMIT 20',now-14*86400000,now-86400000);
  for(const u of list){
    await db.prepare('UPDATE users SET rem=?,remn=COALESCE(remn,0)+1 WHERE id=?').bind(now,u.id).run();
    await tg(env,'sendMessage',{chat_id:u.id,text:"\u265f Bugun shashka o'ynamaysizmi? Sizni kutyapmiz!",reply_markup:{inline_keyboard:[[{text:"\u25b6\ufe0f O'ynash",web_app:{url:origin+'/'}}]]}});
  }
}

const clubOf=(db,id)=>db.prepare('SELECT * FROM clubs WHERE id=?').bind(String(id)).first();
const member=async(db,cid,uid)=>!!await db.prepare("SELECT 1 AS x FROM cm WHERE cid=? AND uid=? AND status='ok'").bind(cid,uid).first();
const clubCount=async(db,uid)=>(await db.prepare("SELECT COUNT(*) AS n FROM cm WHERE uid=? AND status='ok'").bind(uid).first()).n;
const clubList=(db,me,k)=>all(db,`SELECT c.id,c.name,c.owner,COUNT(m.uid) AS n,COALESCE(SUM(u.${k=='x'?'crating':'rating'}),0) AS pts,
  (SELECT status FROM cm WHERE cid=c.id AND uid=?1) AS mine FROM clubs c JOIN cm m ON m.cid=c.id AND m.status='ok' JOIN users u ON u.id=m.uid GROUP BY c.id ORDER BY pts DESC LIMIT 100`,me);
// klublar bellashuvi hisobi: ikki klub a'zolari orasidagi reytingli o'yinlar
async function warScore(db,w){
  const rows=await all(db,`SELECT g.w,g.k,g.winner,
    EXISTS(SELECT 1 FROM cm WHERE cid=?1 AND uid=g.w AND status='ok') AS wa,EXISTS(SELECT 1 FROM cm WHERE cid=?2 AND uid=g.k AND status='ok') AS kb,
    EXISTS(SELECT 1 FROM cm WHERE cid=?2 AND uid=g.w AND status='ok') AS wb,EXISTS(SELECT 1 FROM cm WHERE cid=?1 AND uid=g.k AND status='ok') AS ka
    FROM games g WHERE g.status='done' AND g.k IS NOT NULL AND COALESCE(g.casual,0)=0 AND g.winner!='none' AND g.last BETWEEN ?3 AND ?4`,w.a,w.b,w.begins,w.ends);
  let a=0,b=0;
  for(const r of rows){
    const aw=r.wa&&r.kb,bw=r.wb&&r.ka&&!aw; if(!aw&&!bw)continue;
    if(r.winner=='draw'){a+=.5;b+=.5;}else if((r.winner=='w')==!!aw)a++;else b++;
  }
  return {a,b};
}
async function clubView(db,me,id){
  const c=await clubOf(db,id); if(!c)return {error:'Klub topilmadi'};
  const list=await all(db,"SELECT u.id,u.name,u.photo,u.rating,u.crating,u.seen,m.status FROM cm m JOIN users u ON u.id=m.uid WHERE m.cid=? ORDER BY u.rating+u.crating DESC",c.id);
  const mine=list.find(x=>x.id==me)?.status||null;
  const wars=await all(db,"SELECT w.*,x.name AS an,y.name AS bn,x.owner AS ao,y.owner AS bo FROM cwar w JOIN clubs x ON x.id=w.a JOIN clubs y ON y.id=w.b WHERE (w.a=?1 OR w.b=?1) AND (w.status='req' OR w.ends>?2) ORDER BY w.begins DESC LIMIT 5",c.id,Date.now()-3*86400000);
  for(const w of wars){
    if(w.status=='on')w.score=await warScore(db,w);
    const rival=w.a==c.id?w.b:w.a;
    w.rivals=mine=='ok'&&w.status=='on'&&w.ends>Date.now()?await all(db,"SELECT u.id,u.name,u.photo,u.rating,u.crating,u.seen FROM cm m JOIN users u ON u.id=m.uid WHERE m.cid=? AND m.status='ok'",rival):[];
  }
  return {...c,me,mine,now:Date.now(),members:list.filter(x=>x.status=='ok'),requests:c.owner==me?list.filter(x=>x.status=='req'):[],wars,
    mylead:(await all(db,'SELECT id,name FROM clubs WHERE owner=?1 AND id!=?2',me,c.id))};
}

// klublar turniri: boshlangandan tugaguncha a'zolar o'yinlarda olgan (va yo'qotgan) ballar
async function ctScores(db,t){
  return all(db,`SELECT c.id,c.name,c.owner,COALESCE((SELECT SUM(x.p) FROM (SELECT w AS uid,pw AS p FROM games WHERE status='done' AND k IS NOT NULL AND COALESCE(casual,0)=0 AND COALESCE(kind,'s')=?1 AND last BETWEEN ?2 AND ?3
    UNION ALL SELECT k,pk FROM games WHERE status='done' AND k IS NOT NULL AND COALESCE(casual,0)=0 AND COALESCE(kind,'s')=?1 AND last BETWEEN ?2 AND ?3) x JOIN cm m ON m.uid=x.uid AND m.status='ok' AND m.cid=c.id),0) AS pts
    FROM ctm JOIN clubs c ON c.id=ctm.cid WHERE ctm.tid=?4 ORDER BY pts DESC,c.at`,t.kind,t.begins,t.ends,t.id);
}
async function clubChamps(db){
  const out=[];
  for(const t of await all(db,'SELECT * FROM ctour WHERE ends<?1 ORDER BY ends DESC LIMIT 20',Date.now())){const top=(await ctScores(db,t))[0];if(top&&top.pts>0)out.push(top.id);}
  return out;
}
const MORE=['ctours','ctour','ctnew','ctdel','ctjoin','chats','friend','inbox','dm','dmsend','gift','like','likes','clubs','club','cnew','cjoin','cdecide','ckick','cleave','cdelete','cwar','cwarset','mgstart','mgprog','mgtop','titles','friends'];
async function more(env,q,me,name,isBoss){
  const db=env.DB,a=q.action,to=Number(q.to),note=(id,text)=>tg(env,'sendMessage',{chat_id:id,text});
  if(a=='friend'){
    if(to==me||!await user(db,to))return {error:"O'yinchi topilmadi"};
    const row=await db.prepare('SELECT * FROM friends WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)').bind(me,to).first();
    const set=(x,y,s)=>db.batch([db.prepare('DELETE FROM friends WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)').bind(x,y),db.prepare('INSERT INTO friends(a,b,status) VALUES(?,?,?)').bind(x,y,s)]);
    if(q.op=='add'){
      if(await blocked(db,me,to))return {error:'Bu foydalanuvchi bilan aloqa bloklangan'};
      if(await isFriend(db,me,to))return {ok:1};
      if(row?.status=='req'){if(row.a!=me){await set(to,me,'ok');await note(to,`\ud83e\udd1d ${name} do'stlik so'rovingizni qabul qildi`);}return {ok:1};}
      await set(me,to,'req');await note(to,`\ud83d\udc4b ${name} siz bilan do'stlashmoqchi. Ilovada \u00abDo'stlar\u00bb bo'limidan javob bering.`);
    }else if(q.op=='accept'){
      if(row?.status!='req'||row.b!=me)return {error:"So'rov topilmadi"};
      await set(to,me,'ok');await note(to,`\ud83e\udd1d ${name} do'stlik so'rovingizni qabul qildi`);
    }else await set(me,to,'no');
    return {ok:1};
  }
  if(a=='friends')return {list:await friendList(db,me)};
  if(a=='inbox'){
    return {list:await all(db,`SELECT u.id,u.name,u.photo,u.seen,(SELECT text FROM dm WHERE (src=?1 AND dst=u.id) OR (dst=?1 AND src=u.id) ORDER BY id DESC LIMIT 1) AS text,
      (SELECT MAX(id) FROM dm WHERE (src=?1 AND dst=u.id) OR (dst=?1 AND src=u.id)) AS mid,(SELECT COUNT(*) FROM dm WHERE src=u.id AND dst=?1 AND dm.seen=0) AS n
      FROM users u WHERE u.id IN (SELECT dst FROM dm WHERE src=?1 UNION SELECT src FROM dm WHERE dst=?1) ORDER BY mid DESC LIMIT 60`,me)};
  }
  if(a=='dm'||a=='dmsend'){
    const u=await user(db,to); if(!u||to==me)return {error:"O'yinchi topilmadi"};
    const friend=await isFriend(db,me,to);
    if(a=='dmsend'){
      const text=String(q.text||'').trim().slice(0,200); if(!text)return {error:"Xabar bo'sh"};
      if(await muted(db,me))return {error:'Sizga xabar yuborish cheklangan'};
      if(await blocked(db,me,to))return {error:'Bu foydalanuvchi bilan aloqa bloklangan'};
      if(!friend&&(await db.prepare('SELECT COUNT(*) AS n FROM dm WHERE src=? AND dst=?').bind(me,to).first()).n>=3)return {error:"Do'st bo'lmaganga 3 ta xabar yuborish mumkin. Avval do'stlashing."};
      if(to>0&&!await pay(db,me,DMFEE))return {error:'Tanga yetarli emas (1 xabar = 1 tanga)'};
      const unread=await db.prepare('SELECT 1 AS x FROM dm WHERE src=? AND dst=? AND seen=0').bind(me,to).first();
      await db.prepare('INSERT INTO dm(src,dst,text,at,seen) VALUES(?,?,?,?,0)').bind(me,to,text,Date.now()).run();
      if(!unread&&u.seen<Date.now()-60000)await note(to,`\u2709\ufe0f ${name} sizga xabar yozdi`);
    }
    await db.prepare('UPDATE dm SET seen=1 WHERE src=? AND dst=? AND seen=0').bind(to,me).run();
    const list=(await all(db,'SELECT id,src AS uid,text,at FROM dm WHERE (src=?1 AND dst=?2) OR (src=?2 AND dst=?1) ORDER BY id DESC LIMIT 60',me,to)).reverse();
    return {me,list,friend,name:u.name,photo:u.photo,online:u.seen>Date.now()-60000,inf:await infinite(db,me),left:friend?null:Math.max(0,3-list.filter(m=>m.uid==me).length),coins:(await user(db,me)).coins||0};
  }
  if(a=='gift'){
    const u=await user(db,to); if(!u||to==me)return {error:"O'yinchi topilmadi"};
    if(await muted(db,me)||await blocked(db,me,to))return {error:"Sovg'a yuborib bo'lmaydi"};
    const add=(type,item)=>db.prepare('INSERT INTO gifts(src,dst,type,item,at) VALUES(?,?,?,?,?)').bind(me,to,type,item,Date.now()).run();
    if(q.type=='flower'){
      const f=FLOWERS[q.item]; if(!f)return {error:'Gul topilmadi'};
      if(!await pay(db,me,f[1]))return {error:'Tanga yetarli emas'};
      await add('flower',q.item);await note(to,`\ud83c\udf81 ${name} sizga ${f[0]} yubordi!`);
    }else if(q.type=='coin'){
      const n=Math.floor(Number(q.item)); if(!(n>=10&&n<=10000))return {error:"10 dan 10000 tangagacha yuborish mumkin"};
      if(!await pay(db,me,n))return {error:'Tanga yetarli emas'};
      await addCoins(db,to,n);await add('coin',String(n));await note(to,`\ud83c\udf81 ${name} sizga ${n} tanga sovg'a qildi!`);
    }else{
      const s=await findSkin(db,q.item); if(!s||!s.price)return {error:'Tosh topilmadi'};
      if(s.owner==to||await db.prepare('SELECT 1 AS x FROM owns WHERE uid=? AND skin=?').bind(to,s.id).first())return {error:'Bu tosh unda bor'};
      if(!await pay(db,me,s.price))return {error:'Tanga yetarli emas'};
      const got=await db.prepare('INSERT OR IGNORE INTO owns(uid,skin) VALUES(?,?)').bind(to,s.id).run();
      if(!got.meta.changes){await addCoins(db,me,s.price);return {error:'Bu tosh unda bor'};}
      if(s.owner){await addCoins(db,s.owner,s.price);await db.prepare('INSERT INTO sales(skin,seller,kind,price,at) VALUES(?,?,?,?,?)').bind(s.id,s.owner,s.kind,s.price,Date.now()).run();}
      await add('skin',s.id);await note(to,`\ud83c\udf81 ${name} sizga \u00ab${s.name}\u00bb toshini sovg'a qildi!`);
    }
    return {ok:1,coins:(await user(db,me)).coins||0};
  }
  if(a=='like'){
    let target=to,ctx=today();
    if(q.game){const g=await game(db,q.game);if(!g||(g.w!=me&&g.k!=me)||!g.k)return {error:"O'yin topilmadi"};target=g.w==me?g.k:g.w;ctx=g.id;}
    if(target==me||!await user(db,target))return {error:"O'yinchi topilmadi"};
    const r=await db.prepare('INSERT OR IGNORE INTO likes(uid,target,ctx,at) VALUES(?,?,?,?)').bind(me,target,ctx,Date.now()).run();
    if(!r.meta.changes)return {error:'Layk bosib bo\'lgansiz \u2764\ufe0f'};
    return {ok:1};
  }
  if(a=='likes')return {list:await all(db,'SELECT u.id,u.name,u.photo,u.seen,COUNT(*) AS n FROM likes l JOIN users u ON u.id=l.target GROUP BY u.id ORDER BY n DESC,u.id LIMIT 50'),
    mine:(await db.prepare('SELECT COUNT(*) AS n FROM likes WHERE target=?').bind(me).first()).n};
  if(a=='titles')return {mine:(await db.prepare('SELECT MAX(rating,crating) AS n FROM users WHERE id=?').bind(me).first())?.n||0};

  // suhbatlar ro'yxati
  if(a=='chats'){
    const last=room=>db.prepare('SELECT m.text,m.at,u.name FROM msgs m JOIN users u ON u.id=m.uid WHERE m.room=? ORDER BY m.id DESC LIMIT 1').bind(room).first();
    const clubs=await all(db,"SELECT c.id,c.name FROM clubs c JOIN cm m ON m.cid=c.id WHERE m.uid=? AND m.status='ok'",me);
    for(const c of clubs)c.last=await last('c:'+c.id);
    return {all:await last('all'),clubs,...await more(env,{...q,action:'inbox'},me,name,isBoss)};
  }
  // klublar turniri
  if(a=='ctours')return {admin:await isBoss(),now:Date.now(),list:await all(db,'SELECT t.*,(SELECT COUNT(*) FROM ctm WHERE tid=t.id) AS n FROM ctour t ORDER BY t.ends DESC LIMIT 30')};
  if(a=='ctnew'){
    if(!await isBoss())return {error:'Turnirni egasi va adminlar ochadi'};
    const title=String(q.title||'').trim().slice(0,60),p=[0,1,2].map(i=>String(q.prizes?.[i]||'').trim().slice(0,100));
    if(!title||!p[0])return {error:"Nomi va 1-o'rin sovg'asini yozing"};
    const hours=Math.max(1,Math.min(720,Number(q.hours)||24));
    await db.prepare('INSERT INTO ctour(id,kind,title,p1,p2,p3,begins,ends) VALUES(?,?,?,?,?,?,?,?)').bind(crypto.randomUUID().slice(0,8),KIND(q.kind),title,...p,Date.now(),Date.now()+hours*3600000).run();
    return {ok:1};
  }
  if(a=='ctour'||a=='ctjoin'||a=='ctdel'){
    const t=await db.prepare('SELECT * FROM ctour WHERE id=?').bind(String(q.tid)).first(); if(!t)return {error:'Turnir topilmadi'};
    if(a=='ctdel'){
      if(!await isBoss())return {error:"Ruxsat yo'q"};
      await db.batch(['DELETE FROM ctm WHERE tid=?','DELETE FROM ctour WHERE id=?'].map(s=>db.prepare(s).bind(t.id)));return {ok:1};
    }
    if(a=='ctjoin'){
      const c=await clubOf(db,q.id); if(!c||c.owner!=me)return {error:"Klubni faqat egasi qo'sha oladi"};
      if(t.ends<Date.now())return {error:'Turnir tugagan'};
      await db.prepare('INSERT OR IGNORE INTO ctm(tid,cid) VALUES(?,?)').bind(t.id,c.id).run();
    }
    const clubs=await ctScores(db,t);
    return {...t,now:Date.now(),admin:await isBoss(),clubs,mine:await all(db,'SELECT id,name FROM clubs WHERE owner=?1 AND id NOT IN (SELECT cid FROM ctm WHERE tid=?2)',me,t.id)};
  }

  // klublar
  if(a=='clubs')return {me,list:await clubList(db,me,KIND(q.kind)),champs:await clubChamps(db),count:await clubCount(db,me),fee:CLUBFEE};
  if(a=='cnew'){
    const title=String(q.name||'').trim().slice(0,30); if(title.length<3)return {error:'Klub nomini yozing (kamida 3 harf)'};
    if(await clubCount(db,me)>=2)return {error:"Siz 2 ta klubga a'zosiz"};
    if(await db.prepare('SELECT 1 AS x FROM clubs WHERE lower(name)=lower(?)').bind(title).first())return {error:'Bunday nomli klub bor'};
    if(!await pay(db,me,CLUBFEE))return {error:`Klub ochish ${CLUBFEE} tanga`};
    const id=crypto.randomUUID().slice(0,8);
    await db.batch([db.prepare('INSERT INTO clubs(id,name,owner,at) VALUES(?,?,?,?)').bind(id,title,me,Date.now()),db.prepare("INSERT INTO cm(cid,uid,status) VALUES(?,?,'ok')").bind(id,me)]);
    return clubView(db,me,id);
  }
  if(a=='cwarset'){
    const w=await db.prepare("SELECT * FROM cwar WHERE id=? AND status='req'").bind(String(q.id)).first(); if(!w)return {error:'Chaqiruv topilmadi'};
    const b=await clubOf(db,w.b); if(b?.owner!=me)return {error:"Faqat klub egasi"};
    if(q.yes){
      await db.prepare("UPDATE cwar SET status='on',begins=?,ends=? WHERE id=?").bind(Date.now(),Date.now()+86400000,w.id).run();
      const x=await clubOf(db,w.a);await note(x.owner,`\u2694\ufe0f \u00ab${b.name}\u00bb klubi bellashuvni qabul qildi! 24 soat vaqt bor.`);
    }else await db.prepare('DELETE FROM cwar WHERE id=?').bind(w.id).run();
    return clubView(db,me,w.b);
  }
  const c=await clubOf(db,q.id); if(!c)return {error:'Klub topilmadi'};
  const owner=c.owner==me,uid=Number(q.uid);
  if(a=='cjoin'){
    if(await clubCount(db,me)>=2)return {error:"Siz 2 ta klubga a'zosiz"};
    const r=await db.prepare("INSERT OR IGNORE INTO cm(cid,uid,status) VALUES(?,?,'req')").bind(c.id,me).run();
    if(r.meta.changes)await note(c.owner,`\ud83c\udff0 ${name} \u00ab${c.name}\u00bb klubiga qo'shilmoqchi. Klub sahifasida tasdiqlang.`);
  }
  if(a=='cdecide'){
    if(!owner)return {error:'Faqat klub egasi'};
    if(q.yes){
      if(await clubCount(db,uid)>=2)return {error:"U allaqachon 2 ta klubga a'zo"};
      const r=await db.prepare("UPDATE cm SET status='ok' WHERE cid=? AND uid=? AND status='req'").bind(c.id,uid).run();
      if(r.meta.changes)await note(uid,`\u2705 Siz \u00ab${c.name}\u00bb klubiga qabul qilindingiz`);
    }else await db.prepare("DELETE FROM cm WHERE cid=? AND uid=? AND status='req'").bind(c.id,uid).run();
  }
  if(a=='ckick'){if(!owner||uid==me)return {error:'Faqat klub egasi'};await db.prepare('DELETE FROM cm WHERE cid=? AND uid=?').bind(c.id,uid).run();}
  if(a=='cleave'){if(owner)return {error:"Egasi chiqolmaydi, klubni o'chirishi mumkin"};await db.prepare('DELETE FROM cm WHERE cid=? AND uid=?').bind(c.id,me).run();}
  if(a=='cdelete'){
    if(!owner&&!await isBoss())return {error:"Ruxsat yo'q"};
    await db.batch(['DELETE FROM cm WHERE cid=?1','DELETE FROM ctm WHERE cid=?1','DELETE FROM cwar WHERE a=?1 OR b=?1','DELETE FROM clubs WHERE id=?1'].map(s=>db.prepare(s).bind(c.id)));
    return {ok:1};
  }
  if(a=='cwar'){
    const mine=await clubOf(db,q.from); if(!mine||mine.owner!=me||mine.id==c.id)return {error:'Faqat klub egasi chaqira oladi'};
    if(await db.prepare("SELECT 1 AS x FROM cwar WHERE ((a=?1 AND b=?2) OR (a=?2 AND b=?1)) AND (status='req' OR ends>?3)").bind(mine.id,c.id,Date.now()).first())return {error:'Bellashuv allaqachon bor'};
    await db.prepare("INSERT INTO cwar(id,a,b,status,begins,ends) VALUES(?,?,?,'req',?,0)").bind(crypto.randomUUID().slice(0,8),mine.id,c.id,Date.now()).run();
    await note(c.owner,`\u2694\ufe0f \u00ab${mine.name}\u00bb klubi \u00ab${c.name}\u00bb klubingizni bellashuvga chaqirdi!`);
  }
  if(a=='club'||a=='cjoin'||a=='cdecide'||a=='ckick'||a=='cleave'||a=='cwar')return clubView(db,me,c.id);

  return {error:"Noma'lum amal"};
}

// mini o'yinlar: kirish 10 tanga, o'chirilgan har qator 1 tanga (kuniga 50 gacha)
async function mini(db,q,me){
  const a=q.action,game_=q.game=='place'?'place':'fall';
  const earned=async()=>(await db.prepare('SELECT mgc FROM daily WHERE uid=? AND day=?').bind(me,today()).first())?.mgc||0;
  if(a=='mgtop')return {earned:await earned(),cap:MGCAP,
    list:await all(db,'SELECT u.id,u.name,u.photo,u.seen,b.score AS n FROM best b JOIN users u ON u.id=b.uid WHERE b.game=? ORDER BY b.score DESC LIMIT 30',game_)};
  if(a=='mgstart'){
    if(!await pay(db,me,ENTRY))return {error:`O'yin ${ENTRY} tanga. Tangangiz yetarli emas.`};
    const id=crypto.randomUUID().slice(0,12);
    await db.prepare('INSERT INTO mg(id,uid,game,at,lines) VALUES(?,?,?,?,0)').bind(id,me,game_,Date.now()).run();
    return {sid:id};
  }
  const s=await db.prepare('SELECT * FROM mg WHERE id=? AND uid=?').bind(String(q.sid),me).first(); if(!s)return {error:"O'yin topilmadi"};
  const secs=(Date.now()-s.at)/1000,lines=Math.min(Math.floor(Number(q.lines)||0),Math.floor(secs/2)+4),score=Math.max(0,Math.min(1e6,Math.floor(Number(q.score)||0)));
  let got=0;
  if(lines>s.lines){
    const r=await db.prepare('UPDATE mg SET lines=? WHERE id=? AND lines=?').bind(lines,s.id,s.lines).run();
    if(r.meta.changes){
      got=Math.max(0,Math.min(lines-s.lines,MGCAP-await earned()));
      if(got){await db.prepare('INSERT INTO daily(uid,day,mgc) VALUES(?,?,?) ON CONFLICT(uid,day) DO UPDATE SET mgc=COALESCE(mgc,0)+excluded.mgc').bind(me,today(),got).run();await addCoins(db,me,got);}
    }
  }
  if(score&&score<=lines*400+secs*60)await db.prepare('INSERT INTO best(uid,game,score) VALUES(?,?,?) ON CONFLICT(uid,game) DO UPDATE SET score=MAX(score,excluded.score)').bind(me,s.game,score).run();
  return {got,earned:await earned(),cap:MGCAP};
}

// ===== bloklash, shikoyat, jonli tomosha, qayta ko'rish, kunlik sovg'a, panel =====
const blocked=async(db,a,b)=>!!await db.prepare('SELECT 1 AS x FROM blocks WHERE (uid=?1 AND target=?2) OR (uid=?2 AND target=?1)').bind(a,b).first();
const muted=async(db,id)=>!!(await db.prepare('SELECT muted FROM users WHERE id=?').bind(id).first())?.muted;
const GIFTDAY=[10,15,20,25,30,40,60];
const dayName=back=>new Date(Date.now()+5*3600000-back*86400000).toISOString().slice(0,10);
function dailyGift(u){
  const ready=u.dg!=dayName(0),streak=u.dg==dayName(1)||!ready?u.dgn||0:0;
  return {ready,streak,day:ready?streak%7+1:(streak-1)%7+1,amount:GIFTDAY[ready?streak%7:(streak-1+7)%7]};
}
const canWatch=async(db,me,g)=>!!g.tid||await isFriend(db,me,g.w)||await isFriend(db,me,g.k);
async function watchView(db,g){
  const B=JSON.parse(g.board),a=await user(db,g.w),b=await user(db,g.k),c=col(g.kind),x=g.kind=='x',hi=b[c.r]>a[c.r]?b:a;
  return {watch:true,id:g.id,kind:KIND(g.kind),side:'w',status:g.status,turn:g.turn,winner:g.winner,ver:g.ver,lm:g.lm?JSON.parse(g.lm):null,
    board:x?B.b:B,check:x&&g.status=='play'&&inCheck(B.b,g.turn),tw:Math.max(0,left(g,'w')),tk:Math.max(0,left(g,'k')),moves:[],chat:[],
    look:{skin:await specOf(db,x?'x':'s',x?hi.cskin:hi.skin),board:(BOARDS.find(v=>v.id==hi.board)||BOARDS[0]).spec},fx:{w:a.fx,k:b.fx},
    w:{name:a.name,rating:a[c.r]},k:{name:b.name,rating:b[c.r],bot:b.id<0}};
}
// hammaga xabar: har chaqiruvda 30 tadan (Cloudflare cheklovi)
async function broadcastStep(env){
  const db=env.DB,raw=await kvGet(db,'bc'); if(!raw)return null;
  const bc=JSON.parse(raw); if(bc.done)return bc;
  const list=await all(db,'SELECT id FROM users WHERE id>? ORDER BY id LIMIT 30',bc.last);
  if(!list.length)bc.done=true;
  else{
    bc.last=list.at(-1).id;
    await kvSet(db,'bc',JSON.stringify(bc)); // takror yubormaslik uchun avval belgilaymiz
    for(const u of list){const r=await tg(env,'sendMessage',{chat_id:u.id,text:bc.text});if(r.ok)bc.sent++;bc.tried++;}
  }
  await kvSet(db,'bc',JSON.stringify(bc));
  return bc;
}
const PLUS=['poyga','rprize','ask','users','tglink','invcup','rjoin','rview','block','report','live','watch','replay','claim','panel','bc','bcstep','repdone','mute'];
async function plus(env,q,me,name,mem){
  const db=env.DB,a=q.action,to=Number(q.to);
  if(a=='block'){
    if(to==me||!await user(db,to))return {error:"O'yinchi topilmadi"};
    if(q.on)await db.batch([db.prepare('INSERT OR IGNORE INTO blocks(uid,target) VALUES(?,?)').bind(me,to),
      db.prepare('DELETE FROM friends WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)').bind(me,to),db.prepare("INSERT INTO friends(a,b,status) VALUES(?,?,'no')").bind(me,to)]);
    else await db.prepare('DELETE FROM blocks WHERE uid=? AND target=?').bind(me,to).run();
    return {ok:1};
  }
  if(a=='report'){
    const u=await user(db,to),text=String(q.text||'').trim().slice(0,300);
    if(!u||to==me||to<0)return {error:"O'yinchi topilmadi"};
    if(!text)return {error:'Shikoyat sababini yozing'};
    if((await db.prepare('SELECT COUNT(*) AS n FROM reports WHERE src=? AND at>?').bind(me,Date.now()-86400000).first()).n>=5)return {error:'Bugun 5 ta shikoyat yubordingiz'};
    await db.prepare('INSERT INTO reports(src,dst,text,at,done) VALUES(?,?,?,?,0)').bind(me,to,text,Date.now()).run();
    const o=await kvGet(db,'owner');
    if(o)await tg(env,'sendMessage',{chat_id:Number(o),text:`\u26a0\ufe0f Shikoyat\nKimdan: ${name} (${me})\nKimga: ${u.name} (${to})\nSabab: ${text}`});
    return {ok:1};
  }
  if(a=='live'){
    const rows=await all(db,'SELECT g.id,g.kind,g.tid,g.w,g.k,x.name AS wn,y.name AS kn FROM games g JOIN users x ON x.id=g.w JOIN users y ON y.id=g.k WHERE '+BUSY+'? AND g.w!=?2 AND g.k!=?2 ORDER BY g.last DESC LIMIT 60',Date.now(),me);
    const list=[];for(const g of rows)if(await canWatch(db,me,g))list.push(g);
    return {list};
  }
  if(a=='watch'||a=='replay'){
    const g=await game(db,q.id); if(!g||!g.k)return {error:"O'yin topilmadi"};
    await timeout(db,g);
    if(a=='watch'){if(!await canWatch(db,me,g))return {error:"Faqat do'stlar va turnir o'yinlarini kuzatish mumkin"};return watchView(db,g);}
    if(g.status!='done')return {error:"O'yin hali tugamagan"};
    if(!g.hist)return {error:"Bu o'yinda saqlangan yurish yo'q"};
    const x=await user(db,g.w),y=await user(db,g.k);
    return {kind:KIND(g.kind),hist:JSON.parse(g.hist),w:x.name,k:y.name,winner:g.winner};
  }
  if(a=='claim'){
    const u=await user(db,me),d=dailyGift(u); if(!d.ready)return {error:'Bugungi sovg\'ani olgansiz'};
    const r=await db.prepare('UPDATE users SET dg=?1,dgn=?2,coins=COALESCE(coins,0)+?3 WHERE id=?4 AND (dg IS NULL OR dg!=?1)').bind(dayName(0),d.streak+1,d.amount,me).run();
    if(!r.meta.changes)return {error:'Bugungi sovg\'ani olgansiz'};
    return {amount:d.amount};
  }
  if(a=='rjoin'){
    const r=await raceOf(db,q.kind,me);
    if(!r||Date.now()>r.ends)return {error:'Musobaqa tugagan'};
    await db.prepare('INSERT OR IGNORE INTO rp(rid,uid) VALUES(?,?)').bind(r.id,me).run();
    return {ok:1};
  }
  if(a=='rview')return {race:await raceOf(db,q.kind,me),now:Date.now()};
  if(a=='rprize'){
    if(!mem.admin)return {error:'Faqat bot egasi uchun'};
    await kvSet(db,'rg_'+KIND(q.kind),JSON.stringify([0,1,2].map(i=>String(q.prizes?.[i]||'').slice(0,100))));
    return {ok:1};
  }
  if(a=='poyga')return poygaPage(db,q,me,mem);
  if(a=='invcup'){
    if(q.stop||q.title!=null){
      if(!mem.admin)return {error:'Faqat bot egasi uchun'};
      if(q.stop)await db.prepare("DELETE FROM kv WHERE k='invcup'").run();
      else{
        const title=String(q.title).trim().slice(0,60),hours=Math.max(1,Math.min(2160,Number(q.hours)||0));
        if(!title||!Number(q.hours))return {error:'Nomi va davomiyligini yozing'};
        await kvSet(db,'invcup',JSON.stringify({title,prizes:[0,1,2].map(i=>String(q.prizes?.[i]||'').slice(0,100)),begins:Date.now(),ends:Date.now()+hours*3600000}));
      }
    }
    const cup=JSON.parse(await kvGet(db,'invcup')||'null');
    return {cup,admin:mem.admin,me,now:Date.now(),list:cup?await all(db,'SELECT u.id,u.name,u.photo,u.seen,COUNT(*) AS n FROM refs r JOIN users u ON u.id=r.ref WHERE r.paid=1 AND r.at>=? AND r.at<=? GROUP BY u.id ORDER BY n DESC,MAX(r.at),u.id LIMIT 100',cup.begins,cup.ends):[]};
  }
  // faqat bot egasi
  if(!mem.admin)return {error:'Faqat bot egasi uchun'};
  if(a=='users'){
    const off=Math.max(0,Number(q.off)||0);
    const list=await all(db,'SELECT id,name,photo,seen,un,coins FROM users WHERE id>0 AND id!=? ORDER BY seen DESC,id LIMIT 51 OFFSET ?',me,off);
    return {list:list.slice(0,50),more:list.length>50,off};
  }
  if(a=='tglink'){
    const u=await user(db,to); if(!u||to<0)return {error:"O'yinchi topilmadi"};
    const safe=u.name.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
    const r=await tg(env,'sendMessage',{chat_id:me,parse_mode:'HTML',text:`\ud83d\udc64 <a href="tg://user?id=${to}">${safe||'Foydalanuvchi'}</a>\nLichkasini ochish uchun ism ustiga bosing.`});
    return r.ok?{ok:1}:{error:'Havola yuborilmadi. Botga /start bosib qayta urinib ko\'ring'};
  }
  if(a=='bc'){
    const text=String(q.text||'').trim().slice(0,1000); if(!text)return {error:'Xabar matnini yozing'};
    const old=JSON.parse(await kvGet(db,'bc')||'null'); if(old&&!old.done)return {error:'Oldingi xabar hali yuborilmoqda'};
    await kvSet(db,'bc',JSON.stringify({text,last:0,sent:0,tried:0,done:false}));
    return {bc:await broadcastStep(env)};
  }
  if(a=='bcstep')return {bc:await broadcastStep(env)};
  if(a=='repdone')await db.prepare('UPDATE reports SET done=1 WHERE id=?').bind(Number(q.rid)).run();
  if(a=='mute'){if(to==me||to<0)return {error:"Bo'lmaydi"};await db.prepare('UPDATE users SET muted=? WHERE id=?').bind(q.on?1:0,to).run();}
  const n=async(s,...v)=>(await db.prepare(s).bind(...v).first()).n,day=dayStart();
  return {users:await n('SELECT COUNT(*) AS n FROM users WHERE id>0'),today:await n('SELECT COUNT(*) AS n FROM users WHERE id>0 AND seen>=?',day),
    fresh:await n('SELECT COUNT(*) AS n FROM users WHERE id>0 AND joined>=?',day),online:await n('SELECT COUNT(*) AS n FROM users WHERE id>0 AND seen>?',Date.now()-60000),
    games:await n("SELECT COUNT(*) AS n FROM games WHERE status='done' AND k IS NOT NULL AND last>=?",day),bc:JSON.parse(await kvGet(db,'bc')||'null'),
    reports:await all(db,'SELECT r.id,r.text,r.at,r.dst,r.src,x.name AS sn,y.name AS dn,y.muted FROM reports r JOIN users x ON x.id=r.src JOIN users y ON y.id=r.dst WHERE r.done=0 ORDER BY r.id DESC LIMIT 40')};
}

// ===== tanga so'rash =====
async function askCoins(env,me,name,origin){
  const db=env.DB,k='ask_'+me,day=dayName(0),o=await kvGet(db,'owner');
  if(!o)return {error:"Hozircha so'rov yuborib bo'lmaydi"};
  const old=JSON.parse(await kvGet(db,k)||'null');
  if(old?.day==day)return {error:"Bugun so'rov yuborgansiz. Ertaga yana so'rashingiz mumkin"};
  const u=await user(db,me),tok=crypto.randomUUID().slice(0,8);
  await kvSet(db,k,JSON.stringify({day,tok}));
  // tugmalar ishlashi uchun webhookga callback_query ni ham qo'shamiz
  await tg(env,'setWebhook',{url:origin+'/tg',secret_token:await secret(env.BOT_TOKEN),allowed_updates:['message','callback_query']});
  const r=await tg(env,'sendMessage',{chat_id:Number(o),text:`\ud83e\ude99 Tanga so'rovi\nKim: ${name}${u.un?' (@'+u.un+')':''}\nID: ${me}\nHozir: ${u.coins||0} tanga`,
    reply_markup:{inline_keyboard:[[{text:'+100 \ud83e\ude99',callback_data:`g:${me}:100:${tok}`},{text:'+500 \ud83e\ude99',callback_data:`g:${me}:500:${tok}`}]]}});
  if(!r.ok){await db.prepare('DELETE FROM kv WHERE k=?').bind(k).run();return {error:"So'rov yuborilmadi, keyinroq urinib ko'ring"};}
  return {ok:1};
}
async function giveCoins(env,cb){
  const db=env.DB,[t,uid,n,tok]=String(cb.data||'').split(':'),say=text=>tg(env,'answerCallbackQuery',{callback_query_id:cb.id,text});
  if(t!='g'||String(cb.from.id)!=await kvGet(db,'owner')||!['100','500'].includes(n))return say("Ruxsat yo'q");
  const raw=await kvGet(db,'ask_'+uid),st=JSON.parse(raw||'null');
  if(!st||st.tok!=tok||st.done)return say('Bu so\'rov eskirgan yoki berib bo\'lingan');
  const r=await db.prepare('UPDATE kv SET v=? WHERE k=? AND v=?').bind(JSON.stringify({...st,done:true}),'ask_'+uid,raw).run();
  if(!r.meta.changes)return say('Berib bo\'lingan');
  await addCoins(db,Number(uid),Number(n));
  await say('\u2705 +'+n+' tanga berildi');
  if(cb.message)await tg(env,'editMessageText',{chat_id:cb.message.chat.id,message_id:cb.message.message_id,text:cb.message.text+'\n\n\u2705 +'+n+' tanga berildi'});
  await tg(env,'sendMessage',{chat_id:Number(uid),text:'\ud83c\udf81 Sizga +'+n+' tanga berildi!'});
}

// ===== Sovg'a poygasi: faol ishtirok ('a') va do'st taklifi ('i'), doimiy va davriy =====
const json_=(s,d)=>{try{return JSON.parse(s)||d;}catch(e){return d;}};
const list3=async(db,k)=>json_(await kvGet(db,k),['','','']);
const cupKey={a:'actcup',i:'invcup'};
const cupOf=async(db,t)=>json_(await kvGet(db,cupKey[t]),null);
const permPrizes=async(db,t)=>json_(await kvGet(db,'pz_'+t),t=='i'?await list3(db,'lg_r'):[]);
const ten_=a=>[...Array(10)].map((_,i)=>String(a?.[i]||'').slice(0,100));
// faollik bali: g'alaba 3, durang 2, mag'lubiyat 1 (faqat ikki odam o'rtasida, kamida 10 yurish)
async function actPoints(db,g){
  if(!(g.w>0&&g.k>0)||g.ver<10||g.winner=='none')return;
  const cup=await cupOf(db,'a'),now=Date.now(),cups=[0];
  if(cup&&now>=cup.begins&&now<cup.ends)cups.push(cup.begins);
  await db.batch(cups.flatMap(c=>[['w',g.w],['k',g.k]].map(([s,id])=>
    db.prepare('INSERT INTO act(cup,uid,pts) VALUES(?,?,?) ON CONFLICT(cup,uid) DO UPDATE SET pts=pts+excluded.pts').bind(c,id,g.winner=='draw'?2:g.winner==s?3:1))));
}
// eski o'yinlar doimiy reytingga bir marta qo'shiladi
async function backfillAct(db){
  if(await kvGet(db,'act0'))return;
  const side=s=>`SELECT ${s} AS uid,CASE winner WHEN '${s}' THEN 3 WHEN 'draw' THEN 2 ELSE 1 END AS p FROM games WHERE status='done' AND w>0 AND k>0 AND ver>=10 AND winner!='none'`;
  await db.prepare(`INSERT OR IGNORE INTO act(cup,uid,pts) SELECT 0,uid,SUM(p) FROM (${side('w')} UNION ALL ${side('k')}) GROUP BY uid`).run();
  await kvSet(db,'act0','1');
}
const actTop=(db,c,n)=>all(db,'SELECT u.id,u.name,u.photo,a.pts AS n FROM act a JOIN users u ON u.id=a.uid WHERE a.cup=? AND a.pts>0 ORDER BY a.pts DESC,a.uid LIMIT ?',c,n);
const invAll=(db,cup)=>all(db,'SELECT u.id,u.name,u.photo,COUNT(*) AS n FROM refs r JOIN users u ON u.id=r.ref WHERE r.paid=1 AND r.at>=? AND r.at<=? GROUP BY u.id ORDER BY n DESC,MAX(r.at),u.id LIMIT 1000',cup?cup.begins:0,cup?cup.ends:9e15);
async function myPlace(db,t,cup,me,list){
  if(t=='i'){const i=list.findIndex(p=>p.id==me);return i<0?{place:0,pts:0}:{place:i+1,pts:list[i].n};}
  const c=cup?cup.begins:0,pts=(await db.prepare('SELECT pts FROM act WHERE cup=? AND uid=?').bind(c,me).first())?.pts||0;
  if(!pts)return {place:0,pts:0};
  return {place:(await db.prepare('SELECT COUNT(*)+1 AS n FROM act WHERE cup=? AND pts>?').bind(c,pts).first()).n,pts};
}
// bosh sahifadagi karta: davom etayotgan davriy musobaqa bo'lsa o'sha, bo'lmasa doimiy
async function poygaCard(db,me){
  const out={now:Date.now()};
  for(const t of ['a','i']){
    let cup=await cupOf(db,t);if(cup&&Date.now()>=cup.ends)cup=null;
    const key='po'+t+(cup?cup.begins+':'+cup.ends:0);
    const list=await cached(key,()=>t=='a'?actTop(db,cup?cup.begins:0,1):invAll(db,cup));
    const prizes=cup?cup.prizes:await permPrizes(db,t);
    out[t]={cup:!!cup,ends:cup?.ends,title:cup?.title,prize:prizes[0]||'',places:prizes.filter(Boolean).length,champ:list[0]||null,...await myPlace(db,t,cup,me,list)};
  }
  return out;
}
async function poygaPage(db,q,me,mem){
  const t=q.tur=='i'?'i':'a',mode=q.mode=='cup'?'cup':'all';
  if(q.stop||q.prizes){
    if(!mem.admin)return {error:'Faqat bot egasi uchun'};
    if(mode=='all')await kvSet(db,'pz_'+t,JSON.stringify(ten_(q.prizes)));
    else if(q.stop)await db.prepare('DELETE FROM kv WHERE k=?').bind(cupKey[t]).run();
    else{
      let cup=await cupOf(db,t);
      if(q.hours){
        const title=String(q.title||'').trim().slice(0,60),hours=Math.max(1,Math.min(2160,Number(q.hours)||0));
        if(!title||!Number(q.hours))return {error:'Nomi va davomiyligini yozing'};
        cup={title,prizes:ten_(q.prizes),begins:Date.now(),ends:Date.now()+hours*3600000};
      }else{
        if(!cup)return {error:'Nomi va davomiyligini yozing'};
        cup.prizes=ten_(q.prizes);
      }
      await kvSet(db,cupKey[t],JSON.stringify(cup));
    }
  }
  const cup=mode=='cup'?await cupOf(db,t):null,none=mode=='cup'&&!cup;
  const list=none?[]:t=='a'?await actTop(db,cup?cup.begins:0,50):await invAll(db,cup);
  return {now:Date.now(),admin:mem.admin,cup,prizes:ten_(none?[]:cup?cup.prizes:await permPrizes(db,t)),list:list.slice(0,50),mine:none?{place:0,pts:0}:await myPlace(db,t,cup,me,list)};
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
  return {...JSON.parse(p.get('user')),sp:(p.get('start_param')||'').replace(/[^a-z0-9]/gi,'')};
}
const secret=async t=>hex(await hmac(enc.encode('webhook'),t));
const tg=(env,method,data)=>Number(data.chat_id)<0?Promise.resolve({ok:false}):fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
  {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)}).then(r=>r.json()).catch(e=>({ok:false,description:'network'}));

let ready=false;
async function tables(db){
  if(ready)return;
  await db.batch([
    'users(id INTEGER PRIMARY KEY,name TEXT,rating INTEGER DEFAULT 1000,wins INTEGER DEFAULT 0,losses INTEGER DEFAULT 0,draws INTEGER DEFAULT 0,photo TEXT,seen INTEGER DEFAULT 0,streak INTEGER DEFAULT 0)',
    'games(id TEXT PRIMARY KEY,w INTEGER,k INTEGER,minutes INTEGER,board TEXT,turn TEXT,tw INTEGER,tk INTEGER,last INTEGER,status TEXT,winner TEXT,delta INTEGER DEFAULT 0,open INTEGER,quiet INTEGER DEFAULT 0,ver INTEGER DEFAULT 0)',
    'refs(id INTEGER PRIMARY KEY,ref INTEGER,at INTEGER)',
    'calls(game TEXT PRIMARY KEY,target INTEGER,at INTEGER)',
    'tours(id TEXT PRIMARY KEY,kind TEXT,title TEXT,prize TEXT,minutes INTEGER,begins INTEGER,ends INTEGER)',
    'tp(tid TEXT,uid INTEGER,pts INTEGER DEFAULT 0,games INTEGER DEFAULT 0,wins INTEGER DEFAULT 0,PRIMARY KEY(tid,uid))',
    'msgs(id INTEGER PRIMARY KEY AUTOINCREMENT,room TEXT,uid INTEGER,text TEXT,at INTEGER)',
    'skins(id TEXT PRIMARY KEY,kind TEXT,owner INTEGER,name TEXT,spec TEXT,price INTEGER,at INTEGER,hidden INTEGER DEFAULT 0)',
    'owns(uid INTEGER,skin TEXT,PRIMARY KEY(uid,skin))',
    'admins(id INTEGER PRIMARY KEY)',
    'kv(k TEXT PRIMARY KEY,v TEXT)',
    'daily(uid INTEGER,day TEXT,wins INTEGER DEFAULT 0,s INTEGER DEFAULT 0,x INTEGER DEFAULT 0,bot INTEGER DEFAULT 0,ps INTEGER DEFAULT 0,px INTEGER DEFAULT 0,paid INTEGER DEFAULT 0,PRIMARY KEY(uid,day))',
    'awards(day TEXT PRIMARY KEY)',
    'wd(id INTEGER PRIMARY KEY AUTOINCREMENT,uid INTEGER,sum INTEGER,card TEXT,at INTEGER,status TEXT)',
    'sales(skin TEXT,seller INTEGER,kind TEXT,price INTEGER,at INTEGER)',
    'solved(uid INTEGER,pid TEXT,PRIMARY KEY(uid,pid))',
    'races(id TEXT PRIMARY KEY,kind TEXT,title TEXT,prize TEXT,begins INTEGER,ends INTEGER)',
    'friends(a INTEGER,b INTEGER,status TEXT,PRIMARY KEY(a,b))',
    'dm(id INTEGER PRIMARY KEY AUTOINCREMENT,src INTEGER,dst INTEGER,text TEXT,at INTEGER,seen INTEGER DEFAULT 0)',
    'gifts(id INTEGER PRIMARY KEY AUTOINCREMENT,src INTEGER,dst INTEGER,type TEXT,item TEXT,at INTEGER)',
    'likes(uid INTEGER,target INTEGER,ctx TEXT,at INTEGER,PRIMARY KEY(uid,target,ctx))',
    'clubs(id TEXT PRIMARY KEY,name TEXT,owner INTEGER,at INTEGER)',
    'cm(cid TEXT,uid INTEGER,status TEXT,PRIMARY KEY(cid,uid))',
    'cwar(id TEXT PRIMARY KEY,a TEXT,b TEXT,status TEXT,begins INTEGER,ends INTEGER)',
    'mg(id TEXT PRIMARY KEY,uid INTEGER,game TEXT,at INTEGER,lines INTEGER DEFAULT 0)',
    'best(uid INTEGER,game TEXT,score INTEGER,PRIMARY KEY(uid,game))',
    'ctour(id TEXT PRIMARY KEY,kind TEXT,title TEXT,p1 TEXT,p2 TEXT,p3 TEXT,begins INTEGER,ends INTEGER)',
    'ctm(tid TEXT,cid TEXT,PRIMARY KEY(tid,cid))',
    'blocks(uid INTEGER,target INTEGER,PRIMARY KEY(uid,target))','act(cup INTEGER,uid INTEGER,pts INTEGER DEFAULT 0,PRIMARY KEY(cup,uid))','rp(rid TEXT,uid INTEGER,PRIMARY KEY(rid,uid))',
    'reports(id INTEGER PRIMARY KEY AUTOINCREMENT,src INTEGER,dst INTEGER,text TEXT,at INTEGER,done INTEGER DEFAULT 0)'
  ].map(t=>db.prepare('CREATE TABLE IF NOT EXISTS '+t)));
  // eski bazaga yangi ustunlar (bor bo'lsa xato beradi va o'tkazib yuboriladi)
  for(const c of ['users ADD COLUMN crating INTEGER DEFAULT 1000','users ADD COLUMN cwins INTEGER DEFAULT 0','users ADD COLUMN closses INTEGER DEFAULT 0',
    'users ADD COLUMN cdraws INTEGER DEFAULT 0','users ADD COLUMN cstreak INTEGER DEFAULT 0','users ADD COLUMN peak INTEGER DEFAULT 1000','users ADD COLUMN cpeak INTEGER DEFAULT 1000',
    'users ADD COLUMN wheel TEXT','games ADD COLUMN kind TEXT DEFAULT \'s\'','games ADD COLUMN tid TEXT','refs ADD COLUMN paid INTEGER DEFAULT 1',
    'users ADD COLUMN coins INTEGER DEFAULT 0','users ADD COLUMN spins INTEGER DEFAULT 0','users ADD COLUMN wc INTEGER DEFAULT 0','users ADD COLUMN skin TEXT','users ADD COLUMN cskin TEXT',
    'games ADD COLUMN lm TEXT','games ADD COLUMN offer TEXT','games ADD COLUMN st TEXT','games ADD COLUMN pw INTEGER','games ADD COLUMN pk INTEGER',
    'tours ADD COLUMN prize2 TEXT','tours ADD COLUMN prize3 TEXT','users ADD COLUMN board TEXT','users ADD COLUMN sup TEXT','games ADD COLUMN ws INTEGER','games ADD COLUMN ks INTEGER','games ADD COLUMN casual INTEGER DEFAULT 0','users ADD COLUMN fx TEXT','users ADD COLUMN rem INTEGER','users ADD COLUMN remn INTEGER DEFAULT 0','daily ADD COLUMN mgc INTEGER DEFAULT 0','games ADD COLUMN at INTEGER','games ADD COLUMN hist TEXT','games ADD COLUMN rid TEXT','users ADD COLUMN un TEXT','users ADD COLUMN muted INTEGER DEFAULT 0','users ADD COLUMN dg TEXT','users ADD COLUMN dgn INTEGER DEFAULT 0','users ADD COLUMN joined INTEGER'])
    try{await db.prepare('ALTER TABLE '+c).run();}catch(e){}
  // indekslar: har so'rovda butun jadval o'qilmasin (D1 bepul limiti o'qilgan qatorlar bo'yicha)
  await db.batch(['games(w)','games(k)','games(status,last)','games(rid)','msgs(room,id)','refs(ref,paid)','calls(target,at)','calls(game)',
    'friends(b,status)','dm(dst,seen)','dm(src,dst)','users(seen)','users(rating DESC,wins DESC)','users(crating DESC,cwins DESC)','gifts(dst,type)','likes(target)','tp(uid)','cm(uid)','races(kind,begins)','act(cup,pts DESC)']
    .map(x=>db.prepare('CREATE INDEX IF NOT EXISTS i_'+x.replace(/ DESC/g,'').replace(/\W+/g,'_')+' ON '+x)));
  for(const b of BOTS)await db.prepare('INSERT OR IGNORE INTO users(id,name,photo,rating,peak,crating,cpeak,seen) VALUES(?,?,?,?,?,?,?,?)').bind(b.id,b.name,b.photo,b.rating,b.rating,b.crating,b.crating,Date.now()).run();
  await backfillAct(db);
  ready=true;
}
const user=(db,id)=>db.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
const game=(db,id)=>db.prepare('SELECT * FROM games WHERE id=?').bind(String(id)).first();
const callOf=(db,id)=>db.prepare('SELECT * FROM calls WHERE game=?').bind(id).first();
const all=async(db,s,...v)=>(await db.prepare(s).bind(...v).all()).results;
const nameOf=u=>[u.first_name,u.last_name].filter(Boolean).join(' ').slice(0,40);
const col=k=>k=='x'?{r:'crating',w:'cwins',l:'closses',d:'cdraws',s:'cstreak',p:'cpeak'}:{r:'rating',w:'wins',l:'losses',d:'draws',s:'streak',p:'peak'};
const KIND=k=>k=='x'?'x':'s';
const kindName=k=>k=='x'?'Shaxmat':'Shashka';

// reytingga n ball qo'shish (eng yuqori ball ham yangilanadi)
const addPts=(db,id,k,n,extra='')=>{const c=col(k);
  return db.prepare(`UPDATE users SET ${c.p}=MAX(COALESCE(${c.p},1000),${c.r}+?1),${c.r}=MAX(0,${c.r}+?1)${extra} WHERE id=?2`).bind(n,id);};

// o'yinni saqlaydi; tugagan bo'lsa ballarni bir marta yozadi
async function save(db,g){
  const done=g.status=='done',draw=g.winner=='draw';
  let st=null;
  if(done&&g.casual){g.pw=0;g.pk=0;g.delta=0;}
  else if(done){
    st=g.st?JSON.parse(g.st):await stakeOf(db,g);
    g.pw=draw?st.w.draw:g.winner=='w'?st.w.win:-st.w.lose;
    g.pk=draw?st.k.draw:g.winner=='k'?st.k.win:-st.k.lose;
    g.delta=Math.abs(g.winner=='k'?g.pk:g.pw);
  }
  const res=await db.prepare('UPDATE games SET k=?,board=?,turn=?,tw=?,tk=?,last=?,status=?,winner=?,delta=?,quiet=?,lm=?,st=?,pw=?,pk=?,hist=?,offer=NULL,ver=ver+1 WHERE id=? AND ver=?')
    .bind(g.k,g.board,g.turn,g.tw,g.tk,g.last,g.status,g.winner,g.delta,g.quiet,g.lm??null,g.st??null,g.pw??null,g.pk??null,g.hist??null,g.id,g.ver).run();
  if(!res.meta.changes)return false;
  g.ver++;
  if(!done)return true;
  await db.prepare('UPDATE games SET last=? WHERE id=?').bind(Date.now(),g.id).run();
  if(g.k<0){
    await db.prepare('INSERT INTO msgs(room,uid,text,at) VALUES(?,?,?,?)').bind(g.id,g.k,BYE[Math.random()*BYE.length|0],Date.now()).run();
    if(g.ver>=10&&Math.random()<.25)await db.prepare("INSERT INTO gifts(src,dst,type,item,at) VALUES(?,?,'flower','rose',?)").bind(g.k,g.w,Date.now()).run();
  }
  await actPoints(db,g);
  if(g.casual)return true;
  const c=col(g.kind);
  const win=g.winner=='w'?g.w:g.k,lose=g.winner=='w'?g.k:g.w;
  await db.batch(draw?[[g.w,g.pw],[g.k,g.pk]].map(([id,n])=>addPts(db,id,g.kind,n,`,${c.d}=${c.d}+1`))
    :[addPts(db,win,g.kind,Math.max(g.pw,g.pk),`,${c.w}=${c.w}+1,${c.s}=${c.s}+1,wc=COALESCE(wc,0)+${g.ver>=10?1:0},coins=COALESCE(coins,0)+CASE WHEN ${g.ver>=10?1:0}=1 AND (COALESCE(wc,0)+1)%5=0 THEN 30 ELSE 0 END`),
      addPts(db,lose,g.kind,Math.min(g.pw,g.pk),`,${c.l}=${c.l}+1,${c.s}=0`)]);
  // qisqa (10 yurishdan kam) o'yin vazifalarga sanalmaydi
  if(g.ver>=10){
    for(const id of [g.w,g.k])await progress(db,id,KIND(g.kind));
    if(!draw)await progress(db,win,'wins');
  }
  if(g.tid)await db.batch([g.w,g.k].map(id=>{const won=!draw&&id==win;
    return db.prepare('UPDATE tp SET pts=pts+?,games=games+1,wins=wins+? WHERE tid=? AND uid=?').bind(draw?1:won?3:0,won?1:0,g.tid,id);}));
  return true;
}
async function stakeOf(db,g){
  const c=col(g.kind),a=(await user(db,g.w))[c.r],b=(await user(db,g.k))[c.r];
  return {w:stakes(a,b),k:stakes(b,a)};
}
function checkPuzzle(type,pos,mv){
  if(!mv)return false;
  const same=m=>JSON.stringify([m.from,m.path])==JSON.stringify([mv.from,mv.path]);
  if(type=='sd'){const m=moves(puzBoard(pos),'w').find(same);return !!m&&m.cap.length>=2;}
  const S=puzState(pos),m=cMoves(S,'w').find(m=>same(m)&&(m.promo||null)==(mv.promo||null));
  if(!m)return false;const T=cApply(S,m);return inCheck(T.b,'k')&&!cMoves(T,'k').length;
}
const addCoins=(db,id,n)=>db.prepare('UPDATE users SET coins=COALESCE(coins,0)+? WHERE id=?').bind(n,id).run();
// kunlik vazifalar: [ustun, kerakli son, tanga, biti]
const TASKS=[['wins',2,30,1],['s',1,15,2],['x',1,15,4],['bot',1,15,8],['ps',1,20,16],['px',1,20,32]];
async function progress(db,uid,field){
  const day=today();
  await db.prepare(`INSERT INTO daily(uid,day,${field}) VALUES(?,?,1) ON CONFLICT(uid,day) DO UPDATE SET ${field}=${field}+1`).bind(uid,day).run();
  const d=await db.prepare('SELECT * FROM daily WHERE uid=? AND day=?').bind(uid,day).first();
  for(const [f,need,coin,bit] of TASKS)if(d[f]>=need&&!(d.paid&bit)){
    const r=await db.prepare('UPDATE daily SET paid=paid|?1 WHERE uid=?2 AND day=?3 AND (paid&?1)=0').bind(bit,uid,day).run();
    if(r.meta.changes)await addCoins(db,uid,coin);
  }
}
const dayStart=()=>Math.floor((Date.now()+5*3600000)/86400000)*86400000-5*3600000;
async function boards(db,from,to,limit){
  const pts=k=>all(db,"SELECT u.id,u.name,u.photo,u.seen,SUM(x.p) AS n FROM (SELECT w AS uid,pw AS p FROM games WHERE status='done' AND k IS NOT NULL AND COALESCE(kind,'s')=?1 AND last>=?2 AND last<?3 UNION ALL SELECT k,pk FROM games WHERE status='done' AND k IS NOT NULL AND COALESCE(kind,'s')=?1 AND last>=?2 AND last<?3) x JOIN users u ON u.id=x.uid AND u.id>0 GROUP BY u.id HAVING n>0 ORDER BY n DESC,u.id LIMIT ?4",k,from,to,limit);
  return {s:await pts('s'),x:await pts('x'),
    r:await all(db,'SELECT u.id,u.name,u.photo,u.seen,COUNT(*) AS n FROM refs r JOIN users u ON u.id=r.ref WHERE r.paid=1 GROUP BY u.id ORDER BY n DESC,u.id LIMIT ?',limit)};
}
const LEAGUE=[100,60,30];
// kechagi liga g'oliblarini mukofotlash (yangi kunda birinchi murojaatda, bir marta)
async function award(env){
  const db=env.DB,from=dayStart()-86400000;
  const r=await db.prepare('INSERT OR IGNORE INTO awards(day) VALUES(?)').bind(String(from)).run();
  if(!r.meta.changes)return;
  const b=await boards(db,from,from+86400000,3);
  for(const [k,label] of [['s','Shashka'],['x','Shaxmat']])for(let i=0;i<b[k].length;i++){
    await addCoins(db,b[k][i].id,LEAGUE[i]);
    const gift=JSON.parse(await kvGet(db,'lg_'+k)||'["","",""]')[i];
    await tg(env,'sendMessage',{chat_id:b[k][i].id,text:`\ud83c\udfc6 Kunlik liga (${label}): siz ${i+1}-o'rinni oldingiz! +${LEAGUE[i]} tanga${gift?'\n\ud83c\udf81 Sovg\'a: '+gift:''}`});
    if(gift){const o=await kvGet(db,'owner');if(o)await tg(env,'sendMessage',{chat_id:Number(o),text:`\ud83c\udf81 Liga g'olibi (${label}, ${i+1}-o'rin): ${b[k][i].name}, ID ${b[k][i].id}. Sovg'a: ${gift}`});}
  }
}
const kvGet=async(db,k)=>(await db.prepare('SELECT v FROM kv WHERE k=?').bind(k).first())?.v;
const kvSet=(db,k,v)=>db.prepare('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k,v).run();
const other=s=>s=='w'?'k':'w';
const left=(g,s)=>(s=='w'?g.tw:g.tk)-(g.status=='play'&&g.turn==s?Date.now()-g.last:0);
async function timeout(db,g){
  if(g.status=='play'&&left(g,g.turn)<=0){
    g[g.turn=='w'?'tw':'tk']=0; g.status='done'; g.winner=other(g.turn); await save(db,g);
  }
}
const legal=(g,B,side)=>g.kind=='x'?cMoves(B,side).map(m=>({from:m.from,path:m.path,promo:m.promo})):moves(B,side).map(m=>({from:m.from,path:m.path}));
const invites=async(db,id)=>(await db.prepare('SELECT COUNT(*) AS n FROM refs WHERE ref=? AND paid=1').bind(id).first()).n;
async function view(db,id,me){
  const g=await game(db,id); if(!g)return {error:"O'yin topilmadi"};
  await timeout(db,g);
  const side=g.w==me?'w':g.k==me?'k':null;
  if(!side)return {error:"Bu o'yin band"};
  const B=JSON.parse(g.board),a=await user(db,g.w),b=g.k?await user(db,g.k):null,c=col(g.kind);
  const call=await callOf(db,g.id);
  const st=g.st?JSON.parse(g.st):null;
  const chat=(await all(db,'SELECT id,uid,text,at FROM msgs WHERE room=? ORDER BY id DESC LIMIT 30',g.id)).reverse();
  const hi=b&&b[c.r]>a[c.r]?b:a,x=g.kind=='x';
  const look={name:hi.name,skin:await specOf(db,x?'x':'s',x?hi.cskin:hi.skin),board:(BOARDS.find(v=>v.id==hi.board)||BOARDS[0]).spec};
  return {me,callee:call&&g.status=='wait'?(await user(db,call.target))?.name:undefined,minutes:g.minutes,opp:side=='w'?g.k:g.w,chat,look,casual:!!g.casual,fx:{w:a.fx,k:b?.fx},offer:g.offer,lm:g.lm?JSON.parse(g.lm):null,stake:st&&st[side],pts:side=='w'?g.pw:g.pk,id:g.id,kind:KIND(g.kind),tid:g.tid,call:!!call,side,status:g.status,turn:g.turn,winner:g.winner,delta:g.delta,open:g.open,ver:g.ver,
    board:g.kind=='x'?B.b:B,check:g.kind=='x'&&g.status=='play'&&inCheck(B.b,g.turn),
    tw:Math.max(0,left(g,'w')),tk:Math.max(0,left(g,'k')),
    w:a&&{name:a.name,rating:a[c.r],inv:Math.max(a.rating,a.crating)},k:b&&{name:b.name,rating:b[c.r],bot:b.id<0,inv:b.id<0?0:Math.max(b.rating,b.crating)},
    moves:g.status=='play'&&g.turn==side?legal(g,B,side):[]};
}
async function join(db,g,me){
  if(g&&g.status=='wait'&&g.w!=me){
    const fee=g.casual?0:ENTRY;
    if(fee){
      if(!await pay(db,me,fee))return false;
      if(!await pay(db,g.w,fee)){await addCoins(db,me,fee);return false;}
    }
    g.k=me;g.status='play';g.last=Date.now();g.st=g.casual?null:JSON.stringify(await stakeOf(db,g));
    if(!await save(db,g)){if(fee){await addCoins(db,me,fee);await addCoins(db,g.w,fee);}return false;}
    await db.prepare('UPDATE games SET ws=?,ks=? WHERE id=?').bind(Date.now()+30000,Date.now(),g.id).run();return true;}
  return false;
}
const mins=m=>Math.min(10,Math.max(1,parseInt(m)||5));
async function create(db,me,minutes,open,kind,tid=null,casual=0){
  const n=mins(minutes),id=crypto.randomUUID().replaceAll('-','').slice(0,10);
  await db.prepare("INSERT INTO games(id,w,minutes,board,turn,tw,tk,last,status,open,kind,tid,casual,at) VALUES(?,?,?,?,'w',?,?,?,'wait',?,?,?,?,?)")
    .bind(id,me,n,JSON.stringify(kind=='x'?cInit():init()),n*60000,n*60000,Date.now(),open,KIND(kind),tid,casual?1:0,Date.now()).run();
  return id;
}
async function makeMove(db,g,side,q){
  const B=JSON.parse(g.board),chess=g.kind=='x';
  const want=JSON.stringify([q.from,q.path,q.promo||null]);
  const m=(chess?cMoves(B,side):moves(B,side)).find(m=>JSON.stringify([m.from,m.path,m.promo||null])==want);
  if(!m)return;
  g[side=='w'?'tw':'tk']=left(g,side); g.last=Date.now(); g.turn=other(side);
  const to=m.path[m.path.length-1],cap=chess?!!(B.b[to[0]][to[1]]||m.ep):m.cap.length>0;
  g.lm=JSON.stringify({from:m.from,path:m.path,cap});
  const hist=g.hist?JSON.parse(g.hist):[];
  if(hist.length<600){hist.push(m.promo?[m.from,m.path,m.promo]:[m.from,m.path]);g.hist=JSON.stringify(hist);}
  if(chess){
    const S=cApply(B,m),res=cResult(S,g.turn);
    g.board=JSON.stringify(S);
    if(res){g.status='done';g.winner=res=='mate'?side:'draw';}
  }else{
    const kingQuiet=B[m.from[0]][m.from[1]].q&&!m.cap.length;
    apply(B,m); g.board=JSON.stringify(B); g.quiet=kingQuiet?g.quiet+1:0;
    if(!moves(B,g.turn).length){g.status='done';g.winner=side;}
    else if(g.quiet>=30){g.status='done';g.winner='draw';}
  }
  await save(db,g);
}

// kanalga a'zolik
const members=new Map();
async function membership(env,id){
  const c=members.get(id);
  if(c&&Date.now()-c.at<600000)return c;
  const r=await tg(env,'getChatMember',{chat_id:'@'+CHANNEL,user_id:id});
  // bot kanalda admin bo'lmasa hammani bloklab qo'ymaslik uchun o'tkazib yuboramiz
  if(!r.ok&&/inaccessible|chat not found|not a member|network|too many/i.test(r.description||''))return {ok:true,admin:false,broken:true};
  const s=r.result?.status,ok=['creator','administrator','member'].includes(s)||(s=='restricted'&&r.result.is_member);
  const v={ok,admin:s=='creator',at:Date.now()};
  if(ok)members.set(id,v);
  return v;
}
const today=()=>new Date(Date.now()+5*3600000).toISOString().slice(0,10); // Toshkent kuni

const incoming=(db,me)=>all(db,"SELECT g.id,g.minutes,g.kind,g.casual,u.id AS uid,u.name,u.photo,u.rating,u.crating FROM calls c JOIN games g ON g.id=c.game JOIN users u ON u.id=g.w WHERE c.target=? AND c.at>? AND g.status='wait' AND g.last>? ORDER BY c.at DESC LIMIT 3",me,Date.now()-180000,Date.now()-15000);

async function specOf(db,kind,id){
  if(!id)return builtin(kind,0).spec;
  const m=id.match(/^([sx])(\d+)$/); if(m)return builtin(m[1],+m[2]).spec;
  const r=await db.prepare('SELECT spec FROM skins WHERE id=? AND hidden=0').bind(id).first();
  return r?JSON.parse(r.spec):builtin(kind,0).spec;
}
async function raceOf(db,kind,me){
  const r=await db.prepare('SELECT * FROM races WHERE kind=? ORDER BY begins DESC LIMIT 1').bind(KIND(kind)).first();
  if(!r||Date.now()>r.ends+3*86400000)return null;
  const rows=await all(db,"SELECT u.id,u.name,u.photo,u.seen,COALESCE(SUM(x.p),0) AS pts FROM rp JOIN users u ON u.id=rp.uid LEFT JOIN (SELECT w AS uid,pw AS p FROM games WHERE status='done' AND rid=?1 UNION ALL SELECT k,pk FROM games WHERE status='done' AND rid=?1) x ON x.uid=rp.uid WHERE rp.rid=?1 GROUP BY u.id ORDER BY pts DESC,u.id LIMIT 500",r.id);
  const i=rows.findIndex(x=>x.id==me);
  return {...r,now:Date.now(),n:rows.length,list:rows.slice(0,100),top:rows.slice(0,10),mine:i<0?null:{place:i+1,pts:rows[i].pts}};
}
async function skinList(db,me,kind){
  const u=await user(db,me),owned=new Set((await all(db,'SELECT skin FROM owns WHERE uid=?',me)).map(x=>x.skin));
  if(kind=='f')return {coins:u.coins||0,active:u.fx||null,list:FX.map(s=>({...s,own:owned.has(s.id)}))};
  if(kind=='b')return {coins:u.coins||0,active:u.board||'b0',list:BOARDS.map(s=>({...s,own:s.price==0||owned.has(s.id)}))};
  const custom=await all(db,'SELECT s.id,s.kind,s.name,s.price,s.spec,s.owner,u.name AS author FROM skins s JOIN users u ON u.id=s.owner WHERE s.kind=? AND s.hidden=0 ORDER BY s.at DESC LIMIT 100',kind);
  const active=(kind=='x'?u.cskin:u.skin)||kind+'0';
  return {coins:u.coins||0,active,list:[...custom.map(s=>({...s,spec:JSON.parse(s.spec)})),...Array.from({length:50},(_,i)=>builtin(kind,i))]
    .map(s=>({...s,own:s.price==0||owned.has(s.id)||s.owner==me}))};
}
async function findSkin(db,id){
  const b=BOARDS.find(x=>x.id==id)||FX.find(x=>x.id==id); if(b)return b;
  const m=String(id).match(/^([sx])(\d+)$/);
  if(m)return +m[2]<50?builtin(m[1],+m[2]):null;
  return db.prepare('SELECT * FROM skins WHERE id=? AND hidden=0').bind(String(id)).first();
}
const WHEEL=[{c:10,p:18},{c:20,p:16},{c:30,p:14},{c:40,p:12},{c:50,p:9},{c:60,p:7},{c:70,p:5},{s:3,p:6},{s:5,p:3},{r:10,p:10}];
// hozir o'ynayotganlar (soati tugamagan o'yinlar)
const INVITE="\u265f Do'stingizni yuta olasizmi? \ud83d\ude0f\n\nShashka va shaxmat Telegramning o'zida: onlayn jang, turnirlar, klublar va reyting \ud83c\udfc6\n\n\ud83c\udf81 Yangi kirganlarga 100 tanga!\n\n\ud83d\udc49 ";
const BUSY="status='play' AND last>CAST(strftime('%s','now') AS INTEGER)*1000-900000 AND last+CASE turn WHEN 'w' THEN tw ELSE tk END>";
const playing=async(db,id)=>id>0&&!!await db.prepare('SELECT 1 AS x FROM games WHERE '+BUSY+'? AND (w=? OR k=?)').bind(Date.now(),id,id).first();
const botsOn=async db=>await kvGet(db,'bots')!=='0';
const memo=new Map();
async function cached(key,get){
  const c=memo.get(key);if(c&&Date.now()-c.at<300000&&!globalThis.NOCACHE)return c.v;
  const v=await get();memo.set(key,{v,at:Date.now()});return v;
}
async function home(db,me,kind,admin){
  const c=col(kind),since=Date.now()-60000,u=await user(db,me);
  const rank=(await db.prepare(`SELECT COUNT(*)+1 AS n FROM users WHERE id>0 AND ${c.r}>?`).bind(u[c.r]).first()).n;
  return {...await extras(db,me),bot:BOT,me,admin,user:u,rank,spun:u.wheel==today(),
    race:await raceOf(db,kind,me),board:(BOARDS.find(b=>b.id==u.board)||BOARDS[0]).spec,skins:{s:await specOf(db,'s',u.skin),x:await specOf(db,'x',u.cskin)},
    count:(await db.prepare('SELECT COUNT(*) AS n FROM users WHERE id>0 AND seen>?').bind(since).first()).n,
    botsOn:await botsOn(db),
    online:(await all(db,`SELECT id,name,photo,rating,crating,(id>0 AND EXISTS(SELECT 1 FROM games WHERE ${BUSY}?1 AND (w=users.id OR k=users.id))) AS busy FROM users WHERE (id>0 AND seen>?2 AND id!=?3) OR (id<0 AND ?4=1) ORDER BY (id<0) DESC,rating DESC LIMIT 24`,Date.now(),since,me,(await botsOn(db))?1:0)),
    top:await all(db,`SELECT id,name,photo,seen,${c.r} AS rating,${c.w} AS wins FROM users WHERE id>0 ORDER BY ${c.r} DESC,${c.w} DESC,id LIMIT 50`),
    recent:await history(db,me,5),
    friends:(await friendList(db,me))
      .map(f=>({...f,online:f.seen>since})),
    invited:await all(db,'SELECT u.id,u.name,u.photo,u.rating,u.crating FROM refs r JOIN users u ON u.id=r.id WHERE r.ref=? ORDER BY r.at DESC LIMIT 100',me),
    inviters:await cached('inviters',()=>all(db,'SELECT u.id,u.name,u.photo,COUNT(*) AS n FROM refs r JOIN users u ON u.id=r.ref GROUP BY u.id ORDER BY n DESC,u.rating DESC LIMIT 30')),
    calls:await incoming(db,me),
    ttl:await cached('ttl',async()=>Object.fromEntries((await all(db,'SELECT id,MAX(rating,crating) AS n FROM users WHERE id>0 AND (rating>=1050 OR crating>=1050)')).map(x=>[x.id,x.n]))),
    poyga:await poygaCard(db,me),rprize:await list3(db,'rg_'+KIND(kind))};
}
async function history(db,id,limit){
  const rows=await all(db,"SELECT g.id,g.kind,g.minutes,g.winner,g.delta,g.last AS at,CASE WHEN g.w=?1 THEN 'w' ELSE 'k' END AS side,CASE WHEN g.w=?1 THEN g.pw ELSE g.pk END AS pts,u.id AS uid,u.name FROM games g JOIN users u ON u.id=CASE WHEN g.w=?1 THEN g.k ELSE g.w END WHERE g.status='done' AND g.k IS NOT NULL AND COALESCE(g.casual,0)=0 AND (g.w=?1 OR g.k=?1) ORDER BY g.last DESC LIMIT ?2",id,limit);
  return rows.map(r=>({...r,kind:KIND(r.kind)}));
}
async function profile(db,id){
  const u=await user(db,id); if(!u)return {error:"O'yinchi topilmadi"};
  // Bullet 1-2, Blits 3-5, Rapid 6-10 daqiqa
  const rows=await all(db,"SELECT COALESCE(kind,'s') AS kind,CASE WHEN minutes<=2 THEN 0 WHEN minutes<=5 THEN 1 ELSE 2 END AS cat,COUNT(*) AS n,SUM(COALESCE(CASE WHEN w=?1 THEN pw ELSE pk END,CASE WHEN winner='draw' THEN delta WHEN (winner='w')=(w=?1) THEN delta ELSE -delta END)) AS pts FROM games WHERE status='done' AND k IS NOT NULL AND COALESCE(casual,0)=0 AND (w=?1 OR k=?1) GROUP BY 1,2",id);
  const stats={};
  for(const k of ['s','x']){
    const c=col(k);
    stats[k]={rating:u[c.r],peak:Math.max(u[c.p]||1000,u[c.r]),wins:u[c.w],losses:u[c.l],draws:u[c.d],
      cats:[0,1,2].map(i=>{const r=rows.find(r=>r.kind==k&&r.cat==i);return {n:r?.n||0,rating:1000+(r?.pts||0)};})};
  }
  const invited=await all(db,'SELECT u.id,u.name,u.photo,u.rating,u.crating FROM refs r JOIN users u ON u.id=r.id WHERE r.ref=? ORDER BY r.at DESC LIMIT 100',id);
  return {id:u.id,name:u.name,photo:u.photo,online:u.seen>Date.now()-60000,stats,invited};
}
async function tourList(db,me){
  return all(db,'SELECT t.*,(SELECT COUNT(*) FROM tp WHERE tid=t.id) AS n,EXISTS(SELECT 1 FROM tp WHERE tid=t.id AND uid=?) AS joined FROM tours t ORDER BY t.ends DESC LIMIT 30',me);
}
async function tour(db,me,id){
  const t=(await tourList(db,me)).find(t=>t.id==id); if(!t)return {error:'Turnir topilmadi'};
  return {...t,now:Date.now(),players:await all(db,'SELECT u.id,u.name,u.photo,u.seen,p.pts,p.games,p.wins FROM tp p JOIN users u ON u.id=p.uid WHERE p.tid=? ORDER BY p.pts DESC,p.wins DESC,p.games LIMIT 100',id)};
}

async function api(env,q,origin){
  const u=await auth(q.initData,env.BOT_TOKEN);
  if(!u)return {error:"Ilovani bot ichidan qayta oching"};
  const db=env.DB,me=u.id,a=q.action; await tables(db);
  // to'g'ridan-to'g'ri ilova havolasi orqali kelgan yangi odam
  if(u.sp&&!await user(db,me)){
    const ref=u.sp.startsWith('ref')?Number(u.sp.slice(3))||0:(await game(db,u.sp))?.w||0;
    if(ref&&ref!=me&&await user(db,ref)){
      await db.prepare('INSERT OR IGNORE INTO users(id,name,seen,coins) VALUES(?,?,0,?)').bind(me,nameOf(u),WELCOME).run();
      await db.prepare('INSERT OR IGNORE INTO refs(id,ref,at,paid) VALUES(?,?,?,0)').bind(me,ref,Date.now()).run();
    }
  }
  const mem=await membership(env,me);
  if(!mem.ok)return {gate:CHANNEL};
  const name=nameOf(u);
  const isBoss=async()=>mem.admin||!!await db.prepare('SELECT 1 AS x FROM admins WHERE id=?').bind(me).first();
  if(MORE.includes(a)||PLUS.includes(a)||['home','ping','create','quick','join','challenge','spin','tjoin','tquick','say','market','buy','publish','equip','tasks','botwin','solve','support','mgstart','mgprog','rquick'].includes(a)){
    await db.prepare('INSERT INTO users(id,name,photo,seen,coins) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,photo=excluded.photo,seen=excluded.seen,remn=0 WHERE users.seen<excluded.seen-25000 OR users.name IS NOT excluded.name OR users.photo IS NOT excluded.photo')
      .bind(me,name,u.photo_url||null,Date.now(),WELCOME).run();
    await db.prepare('UPDATE users SET un=? WHERE id=? AND un IS NOT ?').bind(u.username||null,me,u.username||null).run();
  }
  if(a=='home'){
    // taklif bonusi: yangi do'st kanalga a'zo bo'lib ilovani ochganda, bir marta
    const paid=await db.prepare('UPDATE refs SET paid=1 WHERE id=? AND paid=0').bind(me).run();
    if(paid.meta.changes){
      const r=await db.prepare('SELECT ref FROM refs WHERE id=?').bind(me).first();
      await db.batch([addPts(db,r.ref,'s',7),addPts(db,r.ref,'x',7)]);
      await addCoins(db,r.ref,REFCOIN);
      await tg(env,'sendMessage',{chat_id:r.ref,text:name+" sizning havolangiz orqali qo'shildi. +7 ball va +"+REFCOIN+" tanga!"});
    }
    await award(env);
    if(mem.admin)await kvSet(db,'owner',String(me));
    await kvSet(db,'origin',origin);
    {const on=await botsOn(db);await db.prepare('UPDATE users SET seen=?1 WHERE id<0 AND (CASE WHEN ?1=0 THEN seen!=0 ELSE seen<?1-25000 END)').bind(on?Date.now():0).run();}
    for(const x of await all(db,"SELECT id FROM games WHERE status='play' AND k<0 AND w=?",me))await timeout(db,await game(db,x.id));
    await db.prepare('UPDATE users SET joined=? WHERE id=? AND joined IS NULL AND wins+losses+draws+cwins+closses+cdraws=0').bind(Date.now(),me).run();
    const h=await home(db,me,KIND(q.kind),await isBoss());
    h.gift=dailyGift(h.user);
    h.link=await linkBase(env);
    if(mem.admin)h.pendingWd=(await db.prepare("SELECT COUNT(*) AS n FROM wd WHERE status='wait'").first()).n;
    if(mem.admin){h.owner=true;h.admins=await all(db,'SELECT u.id,u.name,u.photo,u.rating,u.crating FROM admins a JOIN users u ON u.id=a.id');}
    return h;
  }
  if(a=='ping')return {calls:await incoming(db,me)};
  if(a=='player'){const p=await profile(db,Number(q.id)||me);if(!p.error)Object.assign(p,await social(db,me,p.id),{busy:await playing(db,p.id)});if(!p.error){
    const x=await user(db,p.id);
    p.rank={s:0,x:0};for(const k of ['s','x']){const c=col(k);p.rank[k]=(await db.prepare(`SELECT COUNT(*)+1 AS n FROM users WHERE id>0 AND ${c.r}>?`).bind(x[c.r]).first()).n;}
    p.nfriends=(await friendList(db,p.id)).length;p.recent=await history(db,p.id,8);
    p.stones=(await db.prepare("SELECT COUNT(*) AS n FROM gifts WHERE dst=? AND type='skin'").bind(p.id).first()).n;}if(mem.admin&&!p.error)p.un=(await user(db,p.id)).un;if(mem.admin&&!p.error)p.isAdmin=!!await db.prepare('SELECT 1 AS x FROM admins WHERE id=?').bind(p.id).first();return p;}
  if(a=='setadmin'){
    if(!mem.admin)return {error:"Adminlarni faqat bot egasi tayinlaydi"};
    const id=Number(q.id);
    if(id==me||id<0||!await user(db,id))return {error:"O'yinchi topilmadi"};
    if(q.on){
      await db.prepare('INSERT OR IGNORE INTO admins(id) VALUES(?)').bind(id).run();
      await tg(env,'sendMessage',{chat_id:id,text:"\ud83d\udc6e Siz botda admin qilib tayinlandingiz. Endi turnir va musobaqa ochishingiz mumkin."});
    }else await db.prepare('DELETE FROM admins WHERE id=?').bind(id).run();
    return {ok:1};
  }
  if(a=='mgstart'||a=='mgprog'||a=='mgtop')return mini(db,q,me);
  if(a=='ask')return askCoins(env,me,name,origin);
  if(MORE.includes(a))return more(env,q,me,name,isBoss);
  if(PLUS.includes(a))return plus(env,q,me,name,mem);
  if(a=='bots'){
    if(!mem.admin)return {error:"Faqat bot egasi uchun"};
    await kvSet(db,'bots',q.on?'1':'0');
    await db.prepare('UPDATE users SET seen=? WHERE id<0').bind(q.on?Date.now():0).run();
    return {ok:1};
  }
  if(a=='history')return {list:await history(db,Number(q.id)||me,50)};
  if(a=='spin'){
    let r=await db.prepare('UPDATE users SET wheel=?1 WHERE id=?2 AND (wheel IS NULL OR wheel!=?1)').bind(today(),me).run();
    if(!r.meta.changes)r=await db.prepare('UPDATE users SET spins=spins-1 WHERE id=? AND spins>0').bind(me).run();
    if(!r.meta.changes)return {error:'Bugun aylantirib bo\'ldingiz. Ertaga qayting!'};
    let n=crypto.getRandomValues(new Uint32Array(1))[0]%100,seg=0;
    while(n>=WHEEL[seg].p)n-=WHEEL[seg++].p;
    const w=WHEEL[seg];
    if(w.c)await db.prepare('UPDATE users SET coins=COALESCE(coins,0)+? WHERE id=?').bind(w.c,me).run();
    else if(w.s)await db.prepare('UPDATE users SET spins=COALESCE(spins,0)+? WHERE id=?').bind(w.s,me).run();
    else await db.batch([addPts(db,me,'s',w.r),addPts(db,me,'x',w.r)]);
    return {seg,...w};
  }
  if(a=='tasks'){
    const d=await db.prepare('SELECT * FROM daily WHERE uid=? AND day=?').bind(me,today()).first()||{};
    return {list:TASKS.map(([f,need,coin])=>({f,need,coin,n:Math.min(need,d[f]||0)}))};
  }
  if(a=='botwin'){await progress(db,me,'bot');return {ok:1};}
  if(a=='puzzles'){
    const day=Math.floor((Date.now()+5*3600000)/86400000);
    const d=await db.prepare('SELECT ps,px FROM daily WHERE uid=? AND day=?').bind(me,today()).first();
    return {day,done:{s:!!d?.ps,x:!!d?.px},solved:(await all(db,'SELECT pid FROM solved WHERE uid=?',me)).map(x=>x.pid)};
  }
  if(a=='solve'){
    const m=String(q.pid).match(/^(sd|sz|sq|x1|x2|xw)(\d+)$/);
    if(!m||!PUZ[m[1]][+m[2]])return {error:'Masala topilmadi'};
    await db.prepare('INSERT OR IGNORE INTO solved(uid,pid) VALUES(?,?)').bind(me,q.pid).run();
    // kunlik masala: yechim serverda tekshiriladi, mukofot kuniga bir marta
    if(q.daily){
      const k=q.daily=='x'?'x':'s',type=k=='x'?'x1':'sd',day=Math.floor((Date.now()+5*3600000)/86400000),idx=day%PUZ[type].length;
      if(q.pid!=type+idx||!checkPuzzle(type,PUZ[type][idx],q.move))return {error:"Yechim noto'g'ri"};
      const d=await db.prepare('SELECT ps,px FROM daily WHERE uid=? AND day=?').bind(me,today()).first();
      if(!d?.[k=='x'?'px':'ps'])await progress(db,me,k=='x'?'px':'ps');
    }
    return {ok:1};
  }
  if(a=='league'){
    await award(env);
    const k=['s','x','r'].includes(q.league)?q.league:'s';
    if(q.gifts){
      if(!await isBoss())return {error:"Ruxsat yo'q"};
      await kvSet(db,'lg_'+k,JSON.stringify([0,1,2].map(i=>String(q.gifts[i]||'').slice(0,100))));
    }
    const from=dayStart(),b=await boards(db,from,from+86400000,100);
    return {now:Date.now(),end:from+86400000,prizes:LEAGUE,admin:await isBoss(),gifts:JSON.parse(await kvGet(db,'lg_'+k)||'["","",""]'),list:b[k]};
  }
  if(a=='active')return {list:await all(db,'SELECT u.id,u.name,u.photo,u.seen,COUNT(*) AS n FROM refs r JOIN users u ON u.id=r.ref WHERE r.paid=1 GROUP BY u.id ORDER BY n DESC,u.id LIMIT 50'),
    mine:(await db.prepare('SELECT COUNT(*) AS n FROM refs WHERE ref=? AND paid=1').bind(me).first()).n};
  if(a=='sellers'){
    const k=KIND(q.kind);
    if(q.prizes){
      if(!await isBoss())return {error:"Ruxsat yo'q"};
      await kvSet(db,'sell_'+k,JSON.stringify([0,1,2].map(i=>String(q.prizes[i]||'').slice(0,100))));
    }
    return {admin:await isBoss(),prizes:JSON.parse(await kvGet(db,'sell_'+k)||'["","",""]'),
      list:await all(db,'SELECT u.id,u.name,u.photo,u.seen,COUNT(*) AS n,SUM(s.price) AS sum FROM sales s JOIN users u ON u.id=s.seller WHERE s.kind=? GROUP BY u.id ORDER BY n DESC,sum DESC LIMIT 50',k)};
  }
  if(a=='support'){
    const owner=await kvGet(db,'owner'); if(!owner)return {error:"Hozircha mavjud emas"};
    const r=await db.prepare('UPDATE users SET sup=?1 WHERE id=?2 AND (sup IS NULL OR sup!=?1)').bind(today(),me).run();
    if(!r.meta.changes)return {error:'Bugun yuborgansiz. Rahmat!'};
    await tg(env,'sendMessage',{chat_id:Number(owner),text:`\u2764\ufe0f Loyihani qo'llab-quvvatlash\nKim: ${name}${u.username?' (@'+u.username+')':''}\nID: ${me}\nXabar: ${String(q.text||'').slice(0,500)||'\u2014'}`});
    return {ok:1};
  }
  if(a=='wdlist'||a=='wdset'){
    if(!mem.admin)return {error:"Faqat bot egasi uchun"};
    if(a=='wdset'){
      const row=await db.prepare('SELECT * FROM wd WHERE id=?').bind(Number(q.id)).first();
      const r=await db.prepare("UPDATE wd SET status=? WHERE id=? AND status='wait'").bind(q.paid?'paid':'no',Number(q.id)).run();
      if(r.meta.changes){
        if(!q.paid)await addCoins(db,row.uid,row.sum);
        await tg(env,'sendMessage',{chat_id:row.uid,text:q.paid?`\u2705 ${row.sum} so'm kartangizga o'tkazildi.`:`\u274c Pul chiqarish so'rovi rad etildi, ${row.sum} tanga qaytarildi.`});
      }
    }
    return {list:await all(db,"SELECT w.id,w.sum,w.card,w.at,w.status,w.uid,u.name,u.photo FROM wd w JOIN users u ON u.id=w.uid ORDER BY w.status='wait' DESC,w.id DESC LIMIT 50")};
  }
  if(a=='share'){
    const gm=q.game?await game(db,q.game):null,url=await linkBase(env)+(gm&&gm.w==me?gm.id:'ref'+me);
    const r=await tg(env,'savePreparedInlineMessage',{user_id:me,allow_user_chats:true,allow_group_chats:true,allow_channel_chats:true,
      result:{type:'photo',id:'i'+me+Date.now().toString(36),photo_url:PAGE+'share.jpg',thumbnail_url:PAGE+'share.jpg',photo_width:1280,photo_height:960,
        caption:INVITE+url,
        reply_markup:{inline_keyboard:[[{text:gm?'\u2705 Qabul qilish':'\u25b6\ufe0f Ishga tushirish',url}]]}}});
    return {id:r.ok?r.result.id:null};
  }
  if(a=='market')return skinList(db,me,q.shop=='b'||q.shop=='f'?q.shop:KIND(q.kind));
  if(a=='buy'){
    const s=await findSkin(db,q.skin); if(!s)return {error:'Dizayn topilmadi'};
    if(s.owner==me||s.price==0||await db.prepare('SELECT 1 AS x FROM owns WHERE uid=? AND skin=?').bind(me,s.id).first())return {error:'Bu sizda bor'};
    if(!await pay(db,me,s.price))return {error:'Tanga yetarli emas'};
    const got=await db.prepare('INSERT OR IGNORE INTO owns(uid,skin) VALUES(?,?)').bind(me,s.id).run();
    if(!got.meta.changes){await db.prepare('UPDATE users SET coins=coins+? WHERE id=?').bind(s.price,me).run();return {error:'Bu sizda bor'};}
    if(s.owner){
      await addCoins(db,s.owner,s.price);
      await db.prepare('INSERT INTO sales(skin,seller,kind,price,at) VALUES(?,?,?,?,?)').bind(s.id,s.owner,s.kind,s.price,Date.now()).run();
      await tg(env,'sendMessage',{chat_id:s.owner,text:`\ud83d\udcb0 ${name} "${s.name}" toshingizni sotib oldi. +${s.price} tanga`});
    }
    return skinList(db,me,s.kind);
  }
  if(a=='equip'){
    const s=await findSkin(db,q.skin); if(!s)return {error:'Dizayn topilmadi'};
    if(!(s.price==0||s.owner==me||await db.prepare('SELECT 1 AS x FROM owns WHERE uid=? AND skin=?').bind(me,s.id).first()))return {error:'Avval sotib oling'};
    await db.prepare(`UPDATE users SET ${s.kind=='b'?'board':s.kind=='f'?'fx':s.kind=='x'?'cskin':'skin'}=? WHERE id=?`).bind(s.id,me).run();
    return skinList(db,me,s.kind);
  }
  if(a=='publish'){
    const spec=cleanSpec(q.spec),title=String(q.title||'').trim().slice(0,30),price=Math.round(Number(q.price));
    if(!spec||!title)return {error:'Nom va dizaynni tanlang'};
    if(!(price>=100&&price<=20000))return {error:'Narx 100 dan 20000 gacha bo\'lsin'};
    if((await db.prepare('SELECT COUNT(*) AS n FROM skins WHERE owner=? AND at>?').bind(me,Date.now()-86400000).first()).n>=10)return {error:'Kuniga 10 tagacha tosh chiqarish mumkin'};
    const id='u'+crypto.randomUUID().slice(0,8);
    await db.prepare('INSERT INTO skins(id,kind,owner,name,spec,price,at) VALUES(?,?,?,?,?,?,?)').bind(id,KIND(q.kind),me,title,JSON.stringify(spec),price,Date.now()).run();
    return {ok:1};
  }
  if(a=='skindel'){
    if(!await isBoss())return {error:"Ruxsat yo'q"};
    await db.prepare('UPDATE skins SET hidden=1 WHERE id=?').bind(String(q.skin)).run(); return {ok:1};
  }
  if(a=='chat'||a=='say'){
    const room=String(q.room||'all');
    const club=room.startsWith('c:')?room.slice(2):null;
    if(club){if(!await member(db,club,me))return {error:"Faqat klub a'zolari yoza oladi"};}
    else if(room!='all'){const x=await game(db,room);if(!x||(x.w!=me&&x.k!=me))return {error:"Ruxsat yo'q"};}
    if(a=='say'){
      const text=String(q.text||'').trim().slice(0,200);
      if(!text)return {error:"Xabar bo'sh"};
      if(await muted(db,me))return {error:'Sizga xabar yozish cheklangan'};
      if(await db.prepare('SELECT 1 AS x FROM msgs WHERE uid=? AND at>?').bind(me,Date.now()-1500).first())return {error:'Juda tez yozyapsiz'};
      await db.prepare('INSERT INTO msgs(room,uid,text,at) VALUES(?,?,?,?)').bind(room,me,text,Date.now()).run();
      if(room!='all'&&!club)return view(db,room,me);
    }
    const list=(await all(db,'SELECT m.id,m.uid,m.text,m.at,u.name,u.photo FROM msgs m JOIN users u ON u.id=m.uid WHERE m.room=? AND m.uid NOT IN (SELECT target FROM blocks WHERE uid=?) ORDER BY m.id DESC LIMIT 60',room,me)).reverse();
    return {me,admin:await isBoss(),list};
  }
  if(a=='chatdel'){
    if(!await isBoss())return {error:"Ruxsat yo'q"};
    await db.prepare('DELETE FROM msgs WHERE id=?').bind(Number(q.mid)).run(); return {ok:1};
  }
  if(a=='race'){
    if(!await isBoss())return {error:'Musobaqani faqat bot egasi boshqaradi'};
    if(q.stop){await db.prepare('DELETE FROM races WHERE kind=?').bind(KIND(q.kind)).run();return {ok:1};}
    const title=String(q.title||'').trim().slice(0,60),prize=String(q.prize||'').trim().slice(0,150),hours=Math.max(1,Math.min(720,Number(q.hours)||0));
    if(!title||!prize)return {error:"Nomi va sovg'ani yozing"};
    await db.prepare('DELETE FROM races WHERE kind=?').bind(KIND(q.kind)).run();
    await db.prepare('INSERT INTO races VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID().slice(0,8),KIND(q.kind),title,prize,Date.now(),Date.now()+hours*3600000).run();
    return {ok:1};
  }
  if(a=='tours')return {admin:await isBoss(),now:Date.now(),list:await tourList(db,me)};
  if(a=='tour')return tour(db,me,String(q.id));
  if(a=='tcreate'||a=='tdelete'){
    if(!await isBoss())return {error:'Turnirni faqat bot egasi boshqaradi'};
    if(a=='tdelete'){await db.batch([db.prepare('DELETE FROM tours WHERE id=?').bind(String(q.id)),db.prepare('DELETE FROM tp WHERE tid=?').bind(String(q.id))]);return {ok:1};}
    const title=String(q.title||'').trim().slice(0,60),prize=String(q.prize||'').trim().slice(0,100);
    if(!title||!prize)return {error:'Nomi va yutuqni yozing'};
    const id=crypto.randomUUID().slice(0,8),begins=Date.now()+Math.max(0,Math.min(10080,Number(q.after)||0))*60000;
    const p2=String(q.prize2||'').trim().slice(0,100),p3=String(q.prize3||'').trim().slice(0,100);
    await db.prepare('INSERT INTO tours(id,kind,title,prize,minutes,begins,ends,prize2,prize3) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,KIND(q.kind),title,prize,mins(q.minutes),begins,begins+Math.max(10,Math.min(10080,Number(q.long)||60))*60000,p2,p3).run();
    return tour(db,me,id);
  }
  if(a=='tjoin'){
    const t=await db.prepare('SELECT * FROM tours WHERE id=?').bind(String(q.id)).first();
    if(!t||t.ends<Date.now())return {error:'Turnir tugagan'};
    await db.prepare('INSERT OR IGNORE INTO tp(tid,uid) VALUES(?,?)').bind(t.id,me).run();
    return tour(db,me,t.id);
  }
  const casual=q.casual?1:0,poor=async()=>!await infinite(db,me)&&((await user(db,me)).coins||0)<ENTRY;
  if(['quick','create','challenge'].includes(a)&&!casual&&await poor())return noCoins(ENTRY);
  if((a=='tquick'||a=='rquick')&&await poor())return noCoins(ENTRY);
  if(a=='rquick'){
    const r=await raceOf(db,q.kind,me),now=Date.now();
    if(!r||now>r.ends)return {error:'Musobaqa tugagan'};
    if(!r.mine)return {error:'Avval musobaqaga qatnashing'};
    const found=await db.prepare("SELECT id FROM games WHERE status='wait' AND rid=? AND w!=? AND last>? LIMIT 1").bind(r.id,me,now-8000).first();
    if(found&&await join(db,await game(db,found.id),me))return view(db,found.id,me);
    const id=await create(db,me,5,1,r.kind);
    await db.prepare('UPDATE games SET rid=? WHERE id=?').bind(r.id,id).run();
    return view(db,id,me);
  }
  if(a=='create')return view(db,await create(db,me,q.minutes,0,q.kind,null,casual),me);
  if(a=='quick'){
    const found=await db.prepare("SELECT id FROM games WHERE status='wait' AND open=1 AND tid IS NULL AND rid IS NULL AND COALESCE(kind,'s')=? AND minutes=? AND w!=? AND last>? AND COALESCE(casual,0)=? LIMIT 1")
      .bind(KIND(q.kind),mins(q.minutes),me,Date.now()-8000,casual).first();
    if(found&&await join(db,await game(db,found.id),me))return view(db,found.id,me);
    return view(db,await create(db,me,q.minutes,1,q.kind,null,casual),me);
  }
  if(a=='tquick'){
    const t=await db.prepare('SELECT * FROM tours WHERE id=?').bind(String(q.id)).first(),now=Date.now();
    if(!t||now<t.begins||now>t.ends)return {error:'Turnir hozir faol emas'};
    if(!await db.prepare('SELECT 1 AS x FROM tp WHERE tid=? AND uid=?').bind(t.id,me).first())return {error:'Avval turnirga qatnashing'};
    const found=await db.prepare("SELECT id FROM games WHERE status='wait' AND tid=? AND w!=? AND last>? LIMIT 1").bind(t.id,me,now-8000).first();
    if(found&&await join(db,await game(db,found.id),me))return view(db,found.id,me);
    return view(db,await create(db,me,t.minutes,1,t.kind,t.id),me);
  }
  if(a=='challenge'){
    const to=Number(q.to);
    if(to==me||!await user(db,to)||(to<0&&!await botsOn(db)))return {error:"O'yinchi topilmadi"};
    if(await playing(db,to))return {error:"U hozir o'ynamoqda"};
    if(await blocked(db,me,to))return {error:'Bu foydalanuvchi bilan aloqa bloklangan'};
    if(await db.prepare('SELECT 1 AS x FROM calls c JOIN games g ON g.id=c.game WHERE g.w=? AND c.target=? AND c.at>?').bind(me,to,Date.now()-20000).first())
      return {error:"Biroz kuting, taklif hozirgina yuborildi"};
    const id=await create(db,me,q.minutes,0,q.kind,null,casual);
    await db.prepare('INSERT INTO calls(game,target,at) VALUES(?,?,?)').bind(id,to,Date.now()).run();
    const me_=await user(db,me);
    await tg(env,'sendMessage',{chat_id:to,text:`\ud83d\udcde ${name} sizni ${casual?'reytingsiz ':''}o'yinga chaqiryapti!\n\u265f O'yin: ${kindName(q.kind)}\n\u23f1 Vaqt: ${mins(q.minutes)} daqiqa\n\u2b50 Bali: shashka ${me_.rating}, shaxmat ${me_.crating}`,
      reply_markup:{inline_keyboard:[[{text:'\u2705 Qabul qilish',web_app:{url:origin+'/?g='+id}}]]}});
    return view(db,id,me);
  }
  let g=await game(db,q.id); if(!g)return {error:"O'yin topilmadi"};
  await timeout(db,g);
  if(a=='decline'){
    const call=await callOf(db,g.id);
    if(call?.target==me)await db.prepare("UPDATE games SET status='done',winner='none',ver=ver+1 WHERE id=? AND status='wait'").bind(g.id).run();
    return {ok:1};
  }
  if(a=='join'&&g.w!=me){
    const call=await callOf(db,g.id);
    if(call&&call.target!=me)return {error:"Bu taklif boshqa o'yinchiga"};
    if(g.rid&&!await db.prepare('SELECT 1 AS x FROM rp WHERE rid=? AND uid=?').bind(g.rid,me).first())return {error:"Bu musobaqa o'yini. Avval Reyting bo'limida qatnashing"};
    if(g.status=='done'||(call&&g.status=='wait'&&Date.now()-g.last>120000))return {error:"Taklif eskirgan"};
    if(g.status=='wait'&&!await join(db,g,me)&&!g.casual){
      if(await poor())return noCoins(ENTRY);
      return {error:"Raqibda tanga yetarli emas"};
    }
  }
  const side=g.w==me?'w':g.k==me?'k':null;
  if(a=='offer'&&side&&g.status=='play'&&!g.offer&&g.k>0)await db.prepare('UPDATE games SET offer=? WHERE id=?').bind(side,g.id).run();
  if(a=='answer'&&side&&g.status=='play'&&g.offer==other(side)){
    if(q.yes){g.status='done';g.winner='draw';await save(db,g);}
    else await db.prepare('UPDATE games SET offer=NULL WHERE id=?').bind(g.id).run();
  }
  if(a=='state'&&side&&g.status=='wait'&&!g.tid&&!g.rid){
    const call=await callOf(db,g.id),age=Date.now()-(g.at||0);
    let bot=null;
    if(!await botsOn(db)){}
    else if(call&&call.target<0&&age>1500)bot=call.target;
    else if(g.open&&!call){
      const u=await user(db,me),newbie=u.wins+u.losses+u.draws+u.cwins+u.closses+u.cdraws<5;
      if(age>(newbie?3000:8000))bot=BOTS[Math.random()*BOTS.length|0].id;
    }
    if(bot&&await join(db,g,bot))return view(db,g.id,me);
  }
  if(g.k<0&&g.status=='play'&&(a=='state'||a=='offer')){
    if(g.offer)await db.prepare('UPDATE games SET offer=NULL WHERE id=?').bind(g.id).run(),g.offer=null;
    // 1-5 soniya "o'ylaydi"
    const think=500+(parseInt(g.id.slice(0,6),16)+g.ver*2654435761)%3500;
    if(g.turn=='k'&&Date.now()-g.last>=think){
      const B=JSON.parse(g.board),m=g.kind=='x'?botChess(B,'k'):botCheckers(B,'k');
      if(m)await makeMove(db,g,'k',m);
    }
  }
  if(a=='state'&&side&&g.status=='play'&&g.k>0){
    const now=Date.now(),mine=side=='w'?'ws':'ks',his=side=='w'?g.ks:g.ws;
    if(his&&now-his>30000){g.status='done';g.winner=side;await save(db,g);}
    else if(now-(g[mine]||0)>8000)await db.prepare(`UPDATE games SET ${mine}=? WHERE id=?`).bind(now,g.id).run();
  }
  if(a=='state'&&side&&g.status=='wait'&&Date.now()-g.last>3000)
    await db.prepare("UPDATE games SET last=? WHERE id=? AND status='wait'").bind(Date.now(),g.id).run();
  if(a=='resign'&&side){
    if(g.status=='wait')await db.prepare("UPDATE games SET status='done',winner='none',ver=ver+1 WHERE id=? AND status='wait'").bind(g.id).run();
    else if(g.status=='play'){g.status='done';g.winner=other(side);await save(db,g);}
  }
  if(a=='move'&&g.status=='play'&&g.turn==side)await makeMove(db,g,side,q);
  return view(db,g.id,me);
}

let reminded=0,mainApp={at:0,has:false};
// BotFather'da Main Mini App yoqilgan bo'lsa havola to'g'ri ilovani ochadi
async function linkBase(env){
  if(Date.now()-mainApp.at>600000){const r=await tg(env,'getMe',{});mainApp={at:Date.now(),has:!!r.result?.has_main_web_app};}
  return 'https://t.me/'+BOT+(mainApp.has?'?startapp=':'?start=');
}

export default {
  async scheduled(e,env,ctx){ctx.waitUntil(remind(env).then(()=>broadcastStep(env)));},
  async fetch(req,env,ctx){
    const url=new URL(req.url),json=o=>Response.json(o);
    if(url.pathname=='/api'&&req.method=='POST'){
      const out=await api(env,await req.json(),url.origin);
      // Cron sozlanmagan bo'lsa ham eslatmalar soatiga bir marta yuboriladi
      if(Date.now()-reminded>3600000&&ctx?.waitUntil){reminded=Date.now();ctx.waitUntil(remind(env).catch(()=>{}));}
      return json(out);
    }
    if(url.pathname=='/tg'&&req.method=='POST'){
      if(req.headers.get('X-Telegram-Bot-Api-Secret-Token')!==await secret(env.BOT_TOKEN))return new Response('no',{status:403});
      const upd=await req.json(),m=upd.message;
      if(upd.callback_query){await tables(env.DB);await giveCoins(env,upd.callback_query);return new Response('ok');}
      if(m&&m.chat.type=='private'&&m.text?.startsWith('/start')){
        let code=(m.text.split(' ')[1]||'').replace(/[^a-z0-9]/gi,'');
        const db=env.DB; await tables(db);
        let ref=0;
        if(code.startsWith('ref')){ref=Number(code.slice(3))||0;code='';}
        else if(code)ref=(await game(db,code))?.w||0;
        if(!await user(db,m.from.id)){
          await db.prepare('INSERT OR IGNORE INTO users(id,name,seen,coins) VALUES(?,?,0,?)').bind(m.from.id,nameOf(m.from),WELCOME).run();
          if(ref&&ref!=m.from.id&&await user(db,ref))
            await db.prepare('INSERT OR IGNORE INTO refs(id,ref,at,paid) VALUES(?,?,?,0)').bind(m.from.id,ref,Date.now()).run();
        }
        await tg(env,'sendMessage',{chat_id:m.chat.id,text:code?"Do'stingiz sizni o'yinga chaqiryapti!":"Shashka va shaxmat o'yiniga xush kelibsiz!",
          reply_markup:{inline_keyboard:[[{text:code?'\u2705 Qabul qilish':"\u265f O'ynash",web_app:{url:url.origin+'/'+(code?'?g='+code:'')}}]]}});
      }
      return new Response('ok');
    }
    if(url.pathname=='/setup'){
      const a=await tg(env,'setWebhook',{url:url.origin+'/tg',secret_token:await secret(env.BOT_TOKEN),allowed_updates:['message','callback_query']});
      const b=await tg(env,'setChatMenuButton',{menu_button:{type:'web_app',text:"\u265f O'ynash",web_app:{url:url.origin+'/'}}});
      return new Response(a.ok&&b.ok&&env.DB?'Tayyor!':'Xato: BOT_TOKEN yoki DB sozlamasini tekshiring');
    }
    const page=await fetch(PAGE,{cf:{cacheTtl:60}});
    return new Response(page.body,{headers:{'content-type':'text/html;charset=utf-8'}});
  }
};
