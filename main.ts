import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;const F=c=>[c],E=v=>Array.isArray(v),TH=v=>{throw v;};const DV='#DIV/0!',VL='#VALUE!',RF='#REF!',NM='#NAME?',NA='#N/A',NU='#NUM!',CR='#CIRC!';
const Q=x=>isFinite(x)?x:TH(F(NU)),EP=Date.UTC(1899,11,30)/864e5;const TN=v=>{if(v===+v)return v;if(v==null)return 0;if(E(v))TH(v);if(v===!!v)return v?1:0;const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return m?+m[1]/(m[2]?100:1):TH(F(VL));};const TT=v=>{if(v===''+v)return v;if(v==null)return'';if(E(v))TH(v);return v===!!v?v?'TRUE':'FALSE':String(Number(v.toPrecision(15)));};const TB=v=>{if(v===!!v)return v;if(E(v))TH(v);if(v==null)return false;if(v===+v)return v!==0;const u=v.toUpperCase();return u=='TRUE'?true:u=='FALSE'?false:TH(F(VL));};const PR=o=>o=='^'?5:'*/'.includes(o)?4:'+-'.includes(o)?3:o=='&'?2:'=<>'.includes(o[0])?1:0;function parse(s){
const t=[...s.matchAll(/(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),])/g)].map(m=>m[1]?['n',+m[1]]:m[2]?['n',m[2].slice(1,-1).replaceAll('""','"')]:m[3]?['r',m[3].replaceAll('$','')]:m[4]?['w',m[4].toUpperCase()]:['o',m[5]]);
let i=0;const op=v=>t[i]&&t[i][0]=='o'&&t[i][1]==v;function prim(){const x=t[i++];if(x[0]=='n')return['v',x[1]];if(x[0]=='r'){const[a,b]=x[1].split(':').map(x=>[x.charCodeAt(0)-64,+x.slice(1)]),q=b||a;return b?['g',Math.min(a[0],q[0]),Math.min(a[1],q[1]),Math.max(a[0],q[0]),Math.max(a[1],q[1])]:['c',a[0],a[1]];}
if(x[0]=='w'){if(op('(')){i++;const a=[];while(!op(')')){a.push(expr(1));if(op(','))i++;}i++;return['f',x[1],a];}
return x[1]=='TRUE'||x[1]=='FALSE'?['v',x[1]=='TRUE']:['w',x[1]];}
const e=expr(1);i++;return e;}
function post(){let a=op('-')||op('+')?['u',t[i++][1],post()]:prim();while(op('%')){i++;a=['u','%',a];}return a;}function expr(m){let a=post();while(t[i]&&t[i][0]=='o'&&PR(t[i][1])>=m){const o=t[i++][1];a=['b',o,a,expr(PR(o)+1)];}return a;}return expr(1);}
function run(text){const cells=new Map(),ord=[];for(const line of text.split('\n'))if(line){const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r};
if(s[0]=='='){x.a=parse(s.slice(1));ord.push([ref,c,r]);}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);}
const FML=[...cells.values()].filter(x=>x.a);const walk=(n,o)=>{if(n[0]=='c'||n[0]=='g')o.push(n);for(const x of n)if(E(x))walk(x,o);};
for(const f of FML){const ns=[],out=new Set();walk(f.a,ns);for(const s of ns){if(s[0]=='c'){const g=cells.get(s[2]*32+s[1]);if(g&&g.a)out.add(g);}
else for(const g of FML)if(g.c>=s[1]&&g.c<=s[3]&&g.r>=s[2]&&g.r<=s[4])out.add(g);}
f.d=[...out];}
const circ=new Set();for(const f of FML){const seen=new Set(),st=[...f.d];while(st.length){const w=st.pop();if(w===f){circ.add(f);break;}
if(seen.has(w))continue;seen.add(w);st.push(...w.d);}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return F(CR);if(!('v'in x))try{const v=ev(x.a);x.v=v==null?0:v;}catch(e){if(!E(e))throw e;x.v=e;}return x.v;};
const rect=n=>n[0]=='g'?n:n[0]=='c'?['g',n[1],n[2],n[1],n[2]]:null;const all=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o;};
const rank=v=>v===+v?0:v===''+v?1:2,BL=(x,o)=>x==null?o===+o?0:o===''+o?'':false:x;const ord2=(a,b)=>{a=BL(a,b);b=BL(b,a);const ra=rank(a),rb=rank(b);if(ra!=rb)return ra<rb?-1:1;
if(ra==1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0;}return a<b?-1:a>b?1:0;};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||E(x)||rank(x)!=rank(v))continue;const o=ord2(x,v);
if(t===0){if(o===0)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
const CK=(a,lo,hi)=>{if(a.length<lo||a.length>hi)TH(F(VL));},WI=n=>Math.trunc(TN(ev(n)));const VN=n=>{const v=ev(n);if(E(v))TH(v);if(v==null)TH(F(NA));return v;};const agg=(a,md)=>{const x=[];for(const n of a){const q=rect(n);
if(q){for(const v of all(q)){if(E(v))TH(v);if(v===+v)x.push(v);}}else x.push(TN(ev(n)));}
let s=0;for(const v of x)s+=v;if(md==0)return Q(s);if(md==1)return x.length?Q(s/x.length):TH(F(DV));
return x.reduce((m,v)=>(md==2?v<m:v>m)?v:m,x[0]||0);};
const FN={SUM:a=>agg(a,0),AVERAGE:a=>agg(a,1),MIN:a=>agg(a,2),MAX:a=>agg(a,3),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q)for(const v of all(q))n+=v===+v;
else try{const v=ev(x);n+=v===+v||v===!!v||(v===''+v&&(TN(v),1));}catch{}}return n;},
IF:a=>{CK(a,2,3);return TB(ev(a[0]))?ev(a[1]):a.length==3?ev(a[2]):false;},
VLOOKUP:a=>{CK(a,3,4);const v=VN(a[0]),q=rect(a[1]);if(!q)TH(F(VL));
const col=WI(a[2]),ap=a.length==4?TB(ev(a[3])):true;if(col<1)TH(F(VL));if(col>q[3]-q[1]+1)TH(F(RF));
const k=look(v,all(['g',q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?TH(F(NA)):get(q[1]+col-1,q[2]+k);},
INDEX:a=>{CK(a,2,3);const q=rect(a[0]);if(!q)TH(F(VL));let row=WI(a[1]),col=1;
if(a.length==3)col=WI(a[2]);else if(q[2]==q[4]&&q[3]>q[1]){col=row;row=1;}
if(row<1||col<1)TH(F(VL));if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)TH(F(RF));return get(q[1]+col-1,q[2]+row-1);},
MATCH:a=>{CK(a,2,3);const v=VN(a[0]),q=rect(a[1]);if(!q)TH(F(VL));const t=a.length==3?Math.sign(WI(a[2])):1;
if(q[2]!=q[4]&&q[1]!=q[3])TH(F(NA));const k=look(v,all(q),t);return k<0?TH(F(NA)):k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)])s+=TT(v);}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),LEN:a=>{CK(a,1,1);return TT(ev(a[0])).length;},
DATE:a=>{CK(a,3,3);const p=a.map(WI);if(p[0]<1900||p[0]>9999)TH(F(NU));
const s=Date.UTC(p[0],p[1]-1,p[2])/864e5-EP;return s>=61&&s<=2958465?s:TH(F(NU));},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function side(a,l){CK(a,1,2);const t=TT(ev(a[0]));const n=a.length==2?WI(a[1]):1;if(n<0)TH(F(VL));return l?t.slice(0,n):n===0?'':t.slice(-n);}
function part(a,k){CK(a,1,1);const n=Math.floor(TN(ev(a[0])));if(n<61||n>2958465)TH(F(NU));const d=new Date((n+EP)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
function ev(n){const k=n[0];if(k=='v')return n[1];if(k=='c')return get(n[1],n[2]);if(k=='g')TH(F(VL));if(k=='w')TH(F(NM));
if(k=='u'){if(n[1]=='+')return ev(n[2]);const x=TN(ev(n[2]));return n[1]=='%'?x/100:x===0?0:-x;}
if(k=='f'){const f=FN[n[1]];if(!f)TH(F(NM));return f(n[2]);}return bin(n[1],ev(n[2]),ev(n[3]));}
function bin(o,a,b){if(o=='&')return TT(a)+TT(b);if(PR(o)==1){if(E(a))TH(a);if(E(b))TH(b);const x=ord2(a,b);return{'=':!x,'<>':!!x,'<':x<0,'>':x>0,'<=':x<=0,'>=':x>=0}[o];}
const x=TN(a),y=TN(b);if(o=='/'){if(y===0)TH(F(DV));return Q(x/y);}if(o=='^')return x===0&&y<=0?TH(F(y<0?DV:NU)):Q(Math.pow(x,y));return Q(o=='+'?x+y:o=='-'?x-y:x*y);}
const fmt=v=>E(v)?v[0]:v===!!v?v?'TRUE':'FALSE':v===''+v?JSON.stringify(v):String(v);return ord.map(([ref,c,r])=>ref+'\t'+fmt(get(c,r))+'\n').join('');}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',run(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
