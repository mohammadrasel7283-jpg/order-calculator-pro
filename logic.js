//LOGIC
const dig=s=>s.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
const fold=s=>dig(s).normalize('NFC').toLowerCase().replace(/[\u200c\u200d]/g,'').replace(/\u09cd\u09af/g,'').replace(/\u09cd/g,'').replace(/[ডঢ]\u09bc/g,'র').replace(/য\u09bc/g,'য').replace(/\u0981/g,'').replace(/\u0982/g,'ঙ').replace(/\u09ce/g,'ত').replace(/[ীি]/g,'ি').replace(/[ূু]/g,'ু').replace(/ঈ/g,'ই').replace(/ঊ/g,'উ').replace(/ণ/g,'ন').replace(/[শষ]/g,'স').replace(/\u09cb/g,'').replace(/ও/g,'উ').replace(/অ\u09be/g,'আ').replace(/([\u09be-\u09cc])\1+/g,'$1').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
const sizeNum=l=>{const m=l.match(/^([\d.]+)\s*(GM|KG|ML|L|PCS)$/i);if(!m)return -1;const v=+m[1];return /^(KG|L)$/i.test(m[2])?v*1000:v};
let P=[],R=[];
function loadList(txt){const m={};txt.split('\n').forEach(l=>{const r=l.match(/^\s*\d+\.\s*(.+?)\s+-\s+(.+?)\s*::\s*(\d+)/);if(!r)return;const n=r[1].trim();{const o=(m[n]=m[n]||{name:n,f:fold(n),sk:tokSk(n),sizes:[]}),lb=r[2].trim();if(!o.sizes.some(z=>z.label===lb))o.sizes.push({label:lb,n:sizeNum(lb),price:+r[3]})}});P=Object.values(m);P.forEach(prep);return P.length}
const UNIT='(kgs|kg|kilo|কেজি|কেজী|k\\.?g|grams|gram|grm|grms|gms|gm|gr|গ্রাম|গ্রা|জিএম|g|ml|মিলি|এমএল|ltr|liter|litre|লিটার|l)';
function parseSeg(raw){let s=dig(raw).toLowerCase(),qty=1,sz=null;const W={এক:1,দুই:2,তিন:3,চার:4,পাঁচ:5,ছয়:6,সাত:7,আট:8,নয়:9,দশ:10};
s=s.replace(/(আধা|half)\s*(কেজি|kg)/,()=>{sz=500;return' '});
s=s.replace(new RegExp('(\\d+(?:\\.\\d+)?)\\s*'+UNIT+'(?![a-z])'),(m,n,u)=>{sz=+n*(/^(kgs?|kilo|কেজি|কেজী|k\.?g|ltr|liter|litre|লিটার|l)$/.test(u)?1000:1);return' '});
s=s.replace(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ)\s*(টা|টি|ট|পিস|প্যাকেট)/,(m,w)=>{qty=W[w];return' '});
s=s.replace(/(\d+)\s*(টা|টি|টো|ট|pcs|pc|pieces|piece|packet|প্যাকেট|পিস|ta|ti)(?![a-z\u0980-\u09ff])/,(m,n)=>{qty=+n;return' '});
s=s.replace(/(?:^|\s)x\s*(\d+)|(\d+)\s*x(?=\s|$)/,(m,a,b)=>{qty=+(a||b);return' '});
return{q:s,qty:Math.max(1,qty),sz}}
const bg=s=>{const r=[];for(let i=0;i<s.length-1;i++)r.push(s.slice(i,i+2));return r};
const bgCount=a=>{const c=new Map();bg(a).forEach(x=>c.set(x,(c.get(x)||0)+1));return c};
function prep(p){p.bgm=bgCount(p.f);p.bgn=Math.max(0,p.f.length-1);p.tk=p.f.split(' ');p.tkn=p.tk.filter(x=>x.length>1).length;p.skj=p.sk.join('');p.pd=p.f.match(/\d+/g);return p}
function prepQ(q){const a=fold(q);return{a,An:Math.max(0,a.length-1),qc:bgCount(a),t:a.split(' ').filter(x=>x.length>1)}}
function scoreQ(Q,p){const a=Q.a,b=p.f;if(!a)return 0;let h=0;Q.qc.forEach((c,x)=>{const k=p.bgm.get(x);if(k)h+=c<k?c:k});let d=2*h/((Q.An+p.bgn)||1);const t=Q.t;
if(t.length&&t.every(x=>b.includes(x)))d=Math.max(d+.3,.7);
if(t.length&&t.every(x=>p.tk.includes(x)))d=Math.max(d,.9+.4*Math.min(1,t.length/Math.max(p.tkn,1)));
if(a===b)d+=.5;return d}
const score=(q,p)=>scoreQ(prepQ(q),p);
const EN=`date jam=ডেট জ্যাম;choco peanut butter|chocolate peanut butter|choco pinut butter=চকলেট পিনাট বাটার;whole rajma|ast rajma|asto rajma|ost rajma=আস্ত রাজমা;almond milk shake|almond milkshake|badam milkshake|badam milk shake=বাদাম মিল্ক শেক;homemade|home made|homamade|hommade=হোমমেড;organic|orgainc=অর্গানিক;special|spacial=স্পেশাল;premium|primium=প্রিমিয়াম;rolled|roled=রোলেড;original|orginal|orijinal=অরিজিনাল;transparent|transparant=ট্রান্সপারেন্ট;binni|bini|binny=বিন্নি;badam|badaam=বাদাম;pahari|pahadi|khagrachari|khagrachhari=পাহাড়ি;powder|pauder|powdar=পাউডার;gura|guro|guda|gurha=গুড়া;alu bukhara|aloo bukhara|alubukhara|alu bokhara|aloo bokhara|alubokhara|aloobukhara=আলুবোখরার;chutney|chatni|chatney|chutni=চাটনি;cold press|coldpress|cold pressed=কোল্ডপ্রেস;oil|tel|tail=তেল;horlick|horlix|harlicks|harlics|hurlicks=হরলিক্স;porij|porrij|porige=পরিজ;booster|buster=বুষ্টার;chili powder|chilli powder|morich powder|morich gura|morich guro=মরিচ গুড়া;turmeric powder|holud gura|holud powder|haluder gura=হলুদ গুড়া;almond chocolate|chocolate almond=আলমন্ড চকলেট;laughing cow|laughing=লাফিং কাউ চিজ;3 fruit|three fruit|tin fol|3fol=৩ফল সিরিয়াল;beet with nut|bit with nut=বিট উইথ নাট;date sugar=ডেট সুগার;chocolate cookies|choco cookies|chocolate cookie=চকো কুকিজ;oatmeal|oat meal|otmeal|oatmil=ওটমিল;oats|oat=ওটস;rice=রাইস;suji|sooji|semolina|shuji=সুজি;noodles|noodle|nudles=নুডুলস;cookies|cookie|biscuit|kukis=কুকিজ;honey|modhu|madhu=মধু;ghee|ghi=ঘি;butter=বাটার;peanut|pinut=পিনাট;cashew|kaju|kaaju=কাজু;chocolate|chocolat=চকলেট;choco|choko=চকো;cereal|sirial=সিরিয়াল;barley|barli=বার্লি;ragi|raagi=রাগি;porridge|poridge=পরিজ;horlicks|horlics=হরলিক্স;khichuri|khichdi|khichri=খিচুড়ি;rajma=রাজমা;kaun|kawon=কাউন;egg=এগ;spinach|palongshak|palong=পালংশাক;beetroot|beet=বিটরুট;carrot|carat=ক্যারট;saffron|jafran|zafran=জাফরান;zafrani|jafrani=জাফরানি;healthy meal|healthy mill|healthy mix|helthy mill|healthy=হেলদি মিল;mix=মিক্স;dates|date|khejur|khajur=খেজুর;puree|pure=পিওরি;sugar|chini=চিনি;mishri|misri=মিছরি;tal=তাল;pink salt|salt=পিঙ্ক সল্ট;chia seed|chia=চিয়া সিড;sago|sagu|sabudana|sagudana|sabu dana|sagu dana|sabu=সাগুদানা;mustard oil|sorisha|shorisha|sarisha=সরিষার তেল;coconut oil|coconut=কোকোনাট ওয়েল;kalojira|black seed=কালোজিরার তেল;flax|tishi=তিসির তেল;garlic|rosun=রসুনের আচার;tamarind|tetul=তেঁতুলের আচার;protein=প্রোটিন;nut mix|nutmix=নাটমিক্স;nut|nuts=নাট;pancake=প্যানকেক;premix=প্রিমিক্স;firni|phirni|ferni=ফিরনি;shahi|shai=শাহী;semai|shemai|lachha=লাচ্ছা সেমাই;barfi|borfi=বরফি;medjool|medjul=মেডজুল;jam=জ্যাম;cheese|almarai=আলমারাই চিজ;almond=আলমন্ড;turmeric|holud|halud=হলুদ;chili|chilli|morich=মরিচ;brain booster=ব্রেইন বুষ্টার;energy booster=এনার্জি বুষ্টার;junior=জুনিয়র;mother=মাদার;baby=বেবি;fruity=ফ্রুটি;multigrain|multi grain=মাল্টিগ্রেইন;sprouted=স্প্রাউটেড;iron=আয়রন;apple=অ্যাপল;super=সুপার;nocilla|nutella=নসিলা;milk shake|milkshake=মিল্ক শেক;masala|moshla=মসলা;magic=ম্যাজিক;talbina=তালবিনা;pickle|achar=আচার`;
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const DROP=[];const ENR=[];EN.split(';').forEach(x=>{const[k,v]=x.split('=');k.split('|').forEach(w=>ENR.push([w,v]))});ENR.sort((a,b)=>b[0].length-a[0].length);
function toBn(q){if(!/[a-z]/i.test(q))return q;let s=' '+q.toLowerCase()+' ';
ENR.forEach(([k,v])=>{s=s.replace(new RegExp('(?<![a-z])'+k+'(?![a-z])','g'),' '+v+' ')});
s=s.replace(/[a-z]{5,}/g,w=>{let b=null,bd=9;ENR.forEach(([k,v])=>{if(k.length>=5&&!k.includes(' ')){const d=lev(w,k);if(d<bd&&d<=(k.length>=8?2:1)){bd=d;b=v}}});return b?' '+b+' ':(DROP.push(w),' ')});
return s.replace(/[a-z]+/g,w=>(DROP.push(w),' '))}
const BC={'ক':'k','খ':'k','গ':'g','ঘ':'g','ঙ':'n','চ':'s','ছ':'s','জ':'j','ঝ':'j','ঞ':'n','ট':'t','ঠ':'t','ড':'t','ঢ':'t','ণ':'n','ত':'t','থ':'t','দ':'t','ধ':'t','ন':'n','প':'p','ফ':'f','ব':'b','ভ':'b','ম':'m','য':'j','র':'r','ল':'l','শ':'s','ষ':'s','স':'s','ৎ':'t','ং':'n'};
const bSkel=w=>dig(w).normalize('NFC').replace(/\u09cd\u09af/g,'').replace(/[ডঢ]\u09bc/g,'র').replace(/য\u09bc/g,'').split('').map(c=>BC[c]||(/[0-9]/.test(c)?c:'')).join('').replace(/([a-z])\1+/g,'$1');
const lSkel=w=>w.toLowerCase().replace(/chh|ch|sh/g,'s').replace(/ph/g,'f').replace(/([kgbdtcnj])h/g,'$1').replace(/c/g,'k').replace(/[qx]/g,'k').replace(/z/g,'j').replace(/v/g,'b').replace(/d/g,'t').replace(/ng/g,'n').replace(/[aeiouhwy]/g,'').replace(/([a-z])\1+/g,'$1');
const tokSk=s=>s.split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean).map(w=>/[\u0980-\u09ff]/.test(w)?bSkel(w):lSkel(dig(w))).filter(Boolean);
const SIMC=new Map();
const sim=(a,b)=>{if(/\d/.test(a)||/\d/.test(b))return a===b?1:0;if(Math.min(a.length,b.length)<=1)return a===b?.6:0;const k=a+'|'+b,c=SIMC.get(k);if(c!==undefined)return c;const s=1-lev(a,b)/Math.max(a.length,b.length),v=Math.min(a.length,b.length)>=3&&(a.startsWith(b)||b.startsWith(a))?Math.max(s,.85):s;if(SIMC.size>40000)SIMC.clear();SIMC.set(k,v);return v};
function phQ(q){const Q=tokSk(q);return{Q,j:Q.join('')}}
function phScoreQ(o,p){const Q=o.Q,T=p.sk;if(!Q.length||!T.length)return 0;let sa=0;for(const a of Q){let m=0;for(const b of T){const s=sim(a,b);if(s>m)m=s}sa+=m}const a=sa/Q.length;let v=0;if(a>=.8){let sb=0;for(const b of T){let m=0;for(const x of Q){const s=sim(x,b);if(s>m)m=s}sb+=m}v=a*(.75+.25*(sb/T.length))}const j=sim(o.j,p.skj);if(j>=.75)v=Math.max(v,j);return v>=.6?v:0}
const phScore=(q,p)=>phScoreQ(phQ(q),p);
let ALIAS={};try{ALIAS=JSON.parse(localStorage.getItem('jbAlias')||'{}')}catch(e){}
const STOP=new Set(('আমি আমার আমাকে চাই চাইছি চাচ্ছি দিন দিবেন দিয়েন দিও দেন লাগবে লাগবেন নিবো নিব নেবো নেব অর্ডার করবো করব করতে করছি জন্য প্লিজ প্লীজ ভাই ভাইয়া আপু আপি স্যার ম্যাডাম ধন্যবাদ আচ্ছা হ্যাঁ জি জী করে কইরা করো করুন করেন কর পাঠাবেন পাঠান পাঠিয়ে প্রতিটা প্রতিটি প্রতি দিবা হবে হবেন আছে আছেন টাকা নাকি kore koire pathaben pathan pathiye each taka vai vaia apa bhabi dada '+
'ami amar amake chai chacchi den din dien diben dibo lagbe lagbo nibo nebo order korbo korte please plz pls bhai bhaiya vaiya apu sir madam thanks thank you ok okay hi hello assalamu alaikum walaikum salam ase ache ki kto koto price dam seen delivered sent today yesterday am pm').split(' '));
const QTYW='(?:টা|টি|টো|ট|pcs|pc|pieces|piece|packet|প্যাকেট|পিস|ta|ti)';
const MODRX=new RegExp('^(?:\\d+(?:\\.\\d+)?'+UNIT+'|\\d+'+QTYW+'|x\\d+|\\d+x|(?:এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ)(?:টা|টি|টো|ট|পিস|প্যাকেট)|(?:আধা|half)(?:কেজি|kg))$','i');
const UNITRX=new RegExp('^'+UNIT+'$','i'),QTYRX=new RegExp('^'+QTYW+'$','i'),NUMRX=/^\d+(?:\.\d+)?$/;
const TRIM=/^[^\p{L}\p{N}\p{M}]+|[^\p{L}\p{N}\p{M}]+$/gu;
const GL=new RegExp('^\\d+(?:\\.\\d+)?(?:'+UNIT.slice(1,-1)+'|'+QTYW.slice(3,-1)+')','i');
const WNQ={এক:1,দুই:2,দু:2,তিন:3,চার:4,পাঁচ:5,ছয়:6,সাত:7,আট:8,নয়:9,দশ:10};
function glued(s){const out=[];while(s){const m=s.match(GL);if(!m)return null;out.push(m[0]);s=s.slice(m[0].length)}return out.length>1?out:null}
function tokenize(seg){const raw=seg.replace(/[*×]/g,' x ').split(/[\s_/\-–—]+/).filter(Boolean),out=[],cl=x=>dig(x).toLowerCase().replace(TRIM,'');
for(let i=0;i<raw.length;i++){const tl=cl(raw[i]);if(!tl)continue;
if(/^\d+[.)।]$/.test(dig(raw[i]))&&raw[i+1]){const nx0=cl(raw[i+1]);if(nx0&&!UNITRX.test(nx0)&&!QTYRX.test(nx0)&&!NUMRX.test(nx0))continue}
if(/^\d{1,2}:\d{2}(am|pm)?$/.test(tl)||/^\+?\d{9,}$/.test(tl)||STOP.has(tl))continue;
const nx=raw[i+1]?cl(raw[i+1]):'';
if(NUMRX.test(tl)&&nx&&(UNITRX.test(nx)||QTYRX.test(nx))){out.push({s:tl+' '+nx,mod:1});i++;continue}
if(/^(আধা|half)$/.test(tl)&&/^(কেজি|kg)$/.test(nx)){out.push({s:tl+' '+nx,mod:1});i++;continue}
if(WNQ[tl]!=null&&nx&&(UNITRX.test(nx)||QTYRX.test(nx))){out.push({s:WNQ[tl]+' '+nx,mod:1});i++;continue}
const wm=tl.match(/^(এক|দুই|দু|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ)(টা|টি|টো|ট)$/);if(wm){out.push({s:WNQ[wm[1]]+'টা',mod:1});continue}
if(tl==='x'&&NUMRX.test(nx)){out.push({s:'x'+nx,mod:1});i++;continue}
if(/^(বক্স|box|boxes|carton|কার্টন)$/.test(tl)){out.push({s:'box',mod:1});continue}
const g=glued(tl);if(g){g.forEach(x=>out.push({s:x,mod:1}));continue}
if(MODRX.test(tl)){out.push({s:tl,mod:1});continue}
if(NUMRX.test(tl)){out.push({s:tl,num:1});continue}
out.push({s:tl})}
return out}
function matchItem(q0){const key=q0.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
const al=ALIAS[key]&&P.find(p=>p.name===ALIAS[key]);if(al)return{best:al,bs:9,sc:[],key};
const qd=q0.match(/\d+/g),forms=[q0];if(qd)forms.push(q0.replace(/\d+(?:\.\d+)?/g,' '));
const pre=forms.map(f=>({qs:variants(toBn(f)).map(prepQ),pq:phQ(f)})),sc=new Array(P.length);let best=null,bs=0;
for(let i=0;i<P.length;i++){const p=P[i],pd=p.pd;let c=0;
for(let fi=0;fi<pre.length;fi++){if(fi===1&&pd)continue;const o=pre[fi];let v=0;for(const x of o.qs){const s=scoreQ(x,p);if(s>v)v=s}const ph=phScoreQ(o.pq,p);if(ph&&ph+.2>v)v=ph+.2;if(fi===0&&qd&&pd)v+=qd.some(d=>pd.includes(d))?.25:-.6;if(v>c)c=v}
sc[i]=c;if(c>bs){bs=c;best=p}}
return{best,bs,sc,key}}
let CHK={},IGN=[];
function explFrac(words,p){DROP.length=0;const bnS=toBn(words.join(' ')),unm=DROP.slice(),bt=p.f.split(' '),bn=fold(bnS).split(' ').filter(x=>x.length>1),near=x=>{if(bt.includes(x))return true;const s=tokSk(x);return s.length>0&&s.every(k=>p.sk.some(y=>sim(k,y)>=.85))},exBn=new Set(bn.filter(near)).size,
exPh=new Set(unm.filter(w=>{const sk=tokSk(w);return sk.length&&sk.some(s=>p.sk.some(x=>sim(s,x)>=.8))})).size,wp=bn.length+unm.length;
return wp?Math.min(1,(exBn+exPh)/wp):0}
function chunkInfo(ch){const text=ch.map(t=>t.s).join(' ');if(text in CHK)return CHK[text];const m=matchItem(parseSeg(text).q),words=ch.filter(t=>!t.mod&&!t.num).map(t=>t.s),w=Math.max(1,words.length);
if(m.bs<.5)return CHK[text]={q:-1,p:null,w,v:-.8*w};
const f=explFrac(words,m.best),q=Math.min(m.bs,1.3);return CHK[text]={q,p:m.best,w,v:q*w*f-.15-.8*w*(1-f)}}
const hasMod=ch=>ch.some(t=>t.mod);
const modKind=s=>/^x\d+$|^\d+x$/i.test(s)||QTYRX.test(s.replace(/^[\d.\s]*/,'').trim())||/^(?:এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ)(?:টা|টি|টো|ট|পিস|প্যাকেট)$/.test(s)?'qt':'sz';
// grammar: [qty/number]* name-words (+digits) [size/qty/number]*   -> a SIZE always belongs to the product before it
function okUni(ch){let st=0;for(const t of ch){const w=!t.mod&&!t.num;if(st===0){if(w)st=1;else if(t.mod&&modKind(t.s)==='sz')return false}else if(st===1){if(t.mod)st=2}else if(w)return false}return st>=1}
function tieCost(ch,det){let c=0;if(det==='a'){for(const t of ch){if(!t.mod&&!t.num)break;c++}}else{for(let i=ch.length-1;i>=0;i--){const t=ch[i];if(!t.mod&&!t.num)break;if(t.num||modKind(t.s)==='qt')c++}}return c*.03}
function segmentU(toks,det){const n=toks.length,best=new Array(n+1).fill(-1e9),prev=new Array(n+1).fill(0);best[0]=0;
for(let j=1;j<=n;j++)for(let i=Math.max(0,j-8);i<j;i++){if(best[i]<-1e8)continue;const ch=toks.slice(i,j);if(!okUni(ch))continue;const v=best[i]+chunkInfo(ch).v-tieCost(ch,det);if(v>best[j]){best[j]=v;prev[j]=i}}
if(best[n]<-1e8)return null;const out=[];for(let j=n;j>0;j=prev[j])out.unshift(toks.slice(prev[j],j));return{score:best[n],chunks:out}}
function segment(toks,style){const n=toks.length,best=new Array(n+1).fill(-1e9),prev=new Array(n+1).fill(0);best[0]=0;
for(let j=1;j<=n;j++)for(let i=Math.max(0,j-8);i<j;i++){if(best[i]<-1e8)continue;const ch=toks.slice(i,j);if(!ch.some(t=>!t.mod&&!t.num))continue;
const f=ch[0],l=ch[ch.length-1];if(style==='a'&&(f.mod||f.num))continue;if(style==='b'&&(l.mod||l.num))continue;
const v=best[i]+chunkInfo(ch).v;if(v>best[j]){best[j]=v;prev[j]=i}}
if(best[n]<-1e8)return null;const out=[];for(let j=n;j>0;j=prev[j])out.unshift(toks.slice(prev[j],j));return{score:best[n],chunks:out}}
function splitItems(toks){if(toks.length<2||!toks.some(t=>!t.mod&&!t.num))return[toks];
const det=(toks[0].mod||toks[0].num)?'b':'a',allM=c=>c.every(x=>chunkInfo(x).p);let ch;const S=segmentU(toks,det);
if(S&&allM(S.chunks))ch=S.chunks;else{const A=segment(toks,'a'),B=segment(toks,'b'),L=!A?(B&&B.chunks):!B?A.chunks:((A.score+(det==='a'?.3:0)>=B.score+(det==='b'?.3:0))?A.chunks:B.chunks);ch=(S&&!(L&&allM(L)))?S.chunks:(L||(S&&S.chunks)||[toks])}
const out=[];ch.forEach(c=>{const l=out[out.length-1];if(l){const p1=chunkInfo(l).p,p2=chunkInfo(c).p;if(p1&&p1===p2&&!(hasMod(l)&&hasMod(c))){out[out.length-1]=l.concat(c);return}}out.push(c)});return out}
function addRow(txt){const ps=parseSeg(txt),q0=ps.q;let qty=ps.qty,sz=ps.sz;const m=matchItem(q0),r={t:txt,p:m.bs>=.5?m.best:null,qty,s:0,flag:'',sz,key:m.key,sug:[]};
if(!r.p){r.sug=m.sc.map((c,j)=>[c,P[j]]).filter(x=>x[0]>=.2).sort((a,b)=>b[0]-a[0]).slice(0,4).map(x=>x[1]);r.flag='Not recognised - choose the product';
if(/\d/.test(txt)||sz!=null||qty>1)R.push(r);else IGN.push(r);return}
const p=r.p,qd=q0.match(/\d+(?:\.\d+)?/g);
if(qd){const pd=p.f.match(/\d+/g)||[];qd.filter(d=>!pd.includes(d)).forEach(d=>{const v=+d;if(sz==null&&p.sizes.some(z=>z.n===v))sz=v;else if(qty===1&&v>=1&&v<=50)qty=v})}
if(sz==null&&qty>1&&p.sizes.some(z=>/PCS/i.test(z.label)&&z.n===qty)){sz=qty;qty=1}
const bx=/(^|\s)(বক্স|box)(\s|$)/i.test(q0)?p.sizes.findIndex(z=>/box/i.test(z.label)):-1;
if(bx>=0){r.s=bx}
else if(sz!=null){let i=p.sizes.findIndex(z=>z.n===sz);
if(i<0){let best=-1;p.sizes.forEach((z,j)=>{if(z.n>0&&sz>z.n&&sz%z.n===0&&sz/z.n<=10&&(best<0||z.n>p.sizes[best].n))best=j});
if(best>=0){const k=sz/p.sizes[best].n;qty*=k;i=best;r.flag='Size '+sz+' → '+k+' × '+p.sizes[best].label+' - please check'}}
if(i>=0)r.s=i;else r.flag='Size '+sz+' not available - please check'}
else if(p.sizes.length>1)r.flag='No size given (first size chosen) - please check';
r.qty=qty;r.sz=sz;
if(m.bs<9){const s2=m.sc.slice().sort((a,b)=>b-a);if(s2[1]>=.5&&s2[1]>=s2[0]-.12){r.flag=(r.flag?r.flag+'; ':'')+'Similar products - please check';r.sug=m.sc.map((c,j)=>[c,P[j]]).filter(x=>x[1]!==p&&x[0]>=.5&&x[0]>=s2[0]-.12).slice(0,4).map(x=>x[1])}}
const d=!r.flag&&R.find(x=>x.p===r.p&&x.s===r.s&&!x.flag);if(d)d.qty+=r.qty;else R.push(r)}
function numericSeg(toks){const before=!!toks[0].mod,list=[];let pend=null;
toks.forEach(t=>{if(t.num){const no=Math.round(+t.s);if(no<1||no>999)return;const it={no,qty:1,sz:null};if(before&&pend){it.qty=pend.qty;it.sz=pend.sz;pend=null}list.push(it)}
else{const q=parseSeg(t.s);if(before)pend={qty:q.qty,sz:q.sz};else if(list.length){const l=list[list.length-1];if(q.qty>1)l.qty=q.qty;if(q.sz!=null)l.sz=q.sz}}});
numRows(list)}
function analyse(msg){R=[];IGN=[];CHK={};
msg=dig(msg).replace(/(^|\s)(\d{1,2})\s*[)।]\s+/g,'$1 ');
const items=[];
msg.split(/[\n,;+&।|]|\s+(?:আর|এবং|and|ar|ebong|ও)\s+/i).forEach(seg0=>{if(seg0==null)return;
const seg=seg0.replace(/^\s*(?:[-•*·➤✅]+|\d+\s*[.)।])\s+/,'').trim();if(!seg)return;
const toks=tokenize(seg);if(!toks.length)return;
if(toks.every(t=>t.mod)&&items.length){items[items.length-1]=items[items.length-1].concat(toks);return}
items.push(toks)});
items.forEach(toks=>{if(toks.some(t=>t.num)&&toks.every(t=>t.num||t.mod)){numericSeg(toks);return}
splitItems(toks).forEach(c=>addRow(c.map(t=>t.s).join(' ')))});
if(!R.length&&IGN.length){IGN.forEach(r=>R.push(r));IGN=[]}}
let NL=[],NSEL=0;
const UM={'গ্রাম':'GM','গ্রা':'GM','gm':'GM','g':'GM','কেজি':'KG','kg':'KG','মিলি':'ML','ml':'ML','লিটার':'L','l':'L','পিস':'PCS','pcs':'PCS'};
function loadNum(txt){NL=[];let cur=null;const BND=/[০-৯]/.test(txt);let last='',lastNo=0;
dig(txt).replace(/(\d)[\u200c\u200d]+(?=\d)/g,'$1').split('\n').forEach(raw=>{const l=raw.trim();if(!l)return;
const m=l.match(/^(\d+)\s*[.।)\/]\s*(.*)$/);
if(!m){if(!/^https?:|^www\.|\.com\b/i.test(l)&&!/^বিঃ?\s*দ্র|^note/i.test(l)&&l.length<=70)last=l;return}
if(!cur||+m[1]<=lastNo){cur={name:(last.split('::')[0].trim()||'List '+(NL.length+1)),items:{}};NL.push(cur)}
lastNo=+m[1];last='';
let rest=m[2].replace(/\[[^\]]*\]\([^)]*\)/g,'').replace(/\s*https?:.*$/i,'').trim();const oos=/স্টক\s*আউট|stock\s*out/i.test(rest);rest=rest.replace(/[-–]?\s*\(?\s*(স্টক\s*আউট|stock\s*out)\s*\)?/ig,'').replace(/[\s\-–]+$/,'').trim();
const UN='(গ্রাম|গ্রা|কেজি|মিলি|লিটার|পিস|gm|kg|ml|pcs|g|l)',TK='\\s*(?:টাকা|টাক|tk|taka)?\\s*$';let price=null,head=rest,hm=null,pm=rest.match(new RegExp('^(.*?)\\s*:\\s*(\\d+)'+TK,'i'));
if(pm){head=pm[1];price=+pm[2];hm=head.match(new RegExp('^(.*?)[\\s,]*(\\d+(?:\\.\\d+)?)\\s*'+UN+'\\s*$','i'))}
else{const bm=rest.match(new RegExp('^(.*?)[\\s,]*(\\d+(?:\\.\\d+)?)\\s*'+UN+'\\s*:?\\s*(\\d+)'+TK,'i'));if(bm){hm=bm;head=bm[1];price=+bm[4]}}
if(oos)price=null;
const bnd=BND,name=(hm?hm[1]:head).replace(/[\s,]+$/,'').trim().replace(/\s+/g,' ').replace(/\d/g,d=>bnd?'০১২৩৪৫৬৭৮৯'[d]:d),label=hm?hm[2]+' '+(UM[hm[3].toLowerCase()]||hm[3]):'';
const it={no:+m[1],name,label,price};
if(price!=null)it.prod={name,f:fold(name),sk:tokSk(name),sizes:[{label,n:sizeNum(label),price}]};
cur.items[it.no]=it});
return NL.reduce((a,l)=>a+Object.keys(l.items).length,0)}
function matchMain(name){const f=fold(name),qd=f.match(/\d+/g);let best=null,bc=0;
P.forEach(p=>{let c=Math.max(score(name,p),(x=>x?x+.2:0)(phScore(name,p)));const pt=p.f.split(' ').filter(x=>x.length>1);if(pt.length&&pt.every(x=>f.includes(x)))c=Math.max(c,.85+pt.length*.01);
const pd=p.f.match(/\d+/g);if(qd&&pd)c+=qd.some(d=>pd.includes(d))?.25:-.6;if(c>bc){bc=c;best=p}});return bc>=.8?best:null}
function mergeProd(it){if(it.mp)return it.mp;const own=it.prod.sizes[0],m=matchMain(it.name),sizes=[own];
if(m)m.sizes.forEach(z=>{if(!(z.n>=0&&z.n===own.n)&&z.label!==own.label)sizes.push(z)});
sizes.sort((a,b)=>a.n-b.n);return it.mp=prep({name:it.name,f:it.prod.f,sk:it.prod.sk,sizes})}
function numRows(list){list.forEach(({no,qty,sz})=>{const L=NL[NSEL],it=L&&L.items[no],r={t:'#'+no,p:null,qty,s:0,flag:'',sz:sz==null?null:sz,key:'',sug:[]};
if(!L)r.flag='Number list not loaded - paste it in "Number lists"';
else if(!it)r.flag='No item '+no+' in "'+L.name+'" - check the list selected above';
else if(it.price==null)r.flag='Item '+no+' ('+it.name+') has no price / out of stock';
else{r.p=mergeProd(it);const own=r.p.sizes.indexOf(it.prod.sizes[0]);r.s=own<0?0:own;r.t='#'+no+' '+it.name;
if(sz!=null){const i=r.p.sizes.findIndex(z=>z.n===sz);if(i>=0)r.s=i;else r.flag='Size '+sz+' not available - please check'}}
const d=r.p&&!r.flag&&R.find(x=>x.p===r.p&&x.s===r.s&&!x.flag);if(d)d.qty+=r.qty;else R.push(r)})}
const SYN=[['সাগুদানা','সাবুদানা','সাগু','সাবু'],['তালমিছরি','মিছরি','তাল মিছরি'],['পিওরি','পিউরি','পিউরী']];
const variants=q=>{const v=[q];SYN.forEach(g=>g.forEach(w=>{if(q.includes(w))g.forEach(x=>{if(x!==w)v.push(q.replace(w,x))})}));return v};
function buildMemo(rows,o){let sub=0,n=0;const L=[];
rows.forEach(r=>{const z=r.p.sizes[r.s];sub+=z.price*r.qty;if(o.bq)L.push(`${++n}. ${r.p.name} - ${z.label} [${r.qty} টা] ${z.price*r.qty} টাকা`);else for(let k=0;k<r.qty;k++)L.push(`${++n}. ${r.p.name} - ${z.label} :: ${z.price} টাকা`)});
const flat=o.flat||0,pct=o.pct||0,fee=o.fee||0,disc=Math.min(sub,Math.round(sub*pct/100)+flat),after=sub-disc,tot=after+fee;
const SPL={paid:'PAID',gift:'গিফট',ret:'রিটার্ন'},tags=['paid','gift','ret'].filter(k=>(o.sp||[]).some(x=>x.k===k)).map(k=>SPL[k]),hasMk=tags.length>0;
let out=L.join('\n');
if(!disc){out+='\n';if(o.custom)out+=`-- ${o.custom} --\n`;if(fee)out+=`\nডেলিভারি চার্জ - ${o.lab} :: ${fee} টাকা\n`;if(!hasMk)out+=`মোট ${tot} টাকা`}
else{out+='\n\n';if(o.custom)out+=`-- ${o.custom} --\n\n`;if(fee)out+=`ডেলিভারি চার্জ - ${o.lab} :: ${fee} টাকা\n\n`;
const dl=pct&&flat?`${pct} % + ${flat} টাকা`:pct?`${pct} %`:`${flat} টাকা`;
out+=`ডিসকাউন্ট - ${dl}${fee?'  [ডেলিভারি চার্জ ডিস্কাউন্ট যোগ্য নয়]':''}\n\n`;
out+=`ডিসকাউন্ট এর পূর্বে - ${sub} টাকা\nডিসকাউন্ট দিয়ে - ${after} টাকা\n`;if(fee)out+='ডেলিভারি চার্জ এডের পরে\n';if(!hasMk)out+=`মোট ${tot} টাকা`}
if(hasMk)out=out.replace(/\n+$/,'')+'\n\n'+tags.join('\n')+'\n*****';
return{text:out,tot,sub}}
function srch(q){q=q.trim();if(!q)return[];const f=fold(q),qs=variants(toBn(q.toLowerCase())).map(prepQ),pq=phQ(q),o=[];
for(const p of P){let c=0;for(const x of qs){const s=scoreQ(x,p);if(s>c)c=s}const ph=phScoreQ(pq,p);if(ph>c)c=ph;if(f&&p.f.includes(f)&&c<.8)c=.8;if(c>=.35)o.push([c,p])}
return o.sort((x,y)=>y[0]-x[0]).slice(0,8).map(x=>x[1])}
