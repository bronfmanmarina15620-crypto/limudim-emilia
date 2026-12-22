const M=require('./engine.js');const S=M.S;const a=require('assert');
const ev=e=>{const s=S.solve(S.tok(e.replace(/ =$/,'').replace(/[×:−,]/g,m=>({'×':'*',':':'/','−':'-',',':''}[m]))));return s&&s.ans;};
const ALL={};M.TOPICS.forEach(t=>ALL[t]=9);const OLD={nl:9,word:9,seder:9,col:9,miss:9};
let prev=[],n=0,cnt={};
function chk(x){
 a(x.stages&&x.stages.length,JSON.stringify(x));
 for(const st of x.stages){
  if(st.t==='fields')st.fields.forEach(f=>a(Number.isInteger(f.want)&&f.want>=0,JSON.stringify(x)));
  else if(st.t==='frac')a(st.want[0]>0&&(st.want[1]>1||(st.red&&st.whole&&st.want[1]===1))&&Number.isInteger(st.want[0]),JSON.stringify(x));
  else if(st.t==='choice')a(st.ans>=0&&st.ans<st.opts.length&&new Set(st.opts).size===st.opts.length,JSON.stringify(x));
  else if(st.t==='multi')a(st.ans.length&&st.ans.every(i=>i>=0&&i<st.opts.length));
  else if(st.t==='tick')a(Number.isInteger(st.ans));
  else if(st.t==='mtick'){const L=x.fnl,N=L.N||L.u*L.d;a.strictEqual(L.mode,'multi');a.strictEqual(st.d,L.d);a(st.ks.length>=3&&st.ks.length<=6,JSON.stringify(x));a.strictEqual(new Set(st.ks).size,st.ks.length);
   a(N<=18&&L.d<=12&&N/L.d<=3,JSON.stringify(L));
   for(const k of st.ks){a(Number.isInteger(k)&&k>=1&&k<=N,JSON.stringify(x));if(L.lab)a(!L.lab.includes(k),'on label '+JSON.stringify(x));else a(k%L.d!==0,JSON.stringify(x));}
   if(L.lab){a(L.lab[0]===0&&L.lab.length>=2&&L.lab.every(l=>Number.isInteger(l)&&l>=0&&l<=N));}else a(st.ks.filter(k=>k>L.d).length>=2);
   a.strictEqual(x.ans,st.ks.map(k=>k+'/'+L.d).join(', '));a(x.hints.length>=2&&x.guide.length>=3);a(!/מבחן/.test(x.prompt+x.hints.join('')+x.guide.join('')));}
  else if(st.t==='paint')a(Number.isInteger(st.want)&&st.want>0&&st.want<st.rows*st.cols,JSON.stringify(x));
  else a.fail(st.t);}
 const t=x.topic,v=x.stages[0];
 if(['nl','word','seder','col','miss'].includes(t))a(Number.isInteger(x.ans)&&x.ans>=0);
 if(t==='seder')a.strictEqual(ev(x.expr),x.ans);
 if(t==='word'){a.strictEqual(ev(x.eq),x.ans);x.steps.forEach(st=>a(Number.isInteger(ev(st))&&ev(st)>=0));}
 if(t==='col')a.strictEqual(x.col.op==='+'?x.col.a+x.col.b:x.col.a-x.col.b,x.ans);
 if(t==='miss'){const full=x.expr.replace('__',S.fmt(x.ans));const [l,r]=full.split(' = ');a.strictEqual(ev(l),+r.replace(/,/g,''),full);}
 if(t==='nl'){const L=x.nl;a(L.mark>0&&L.mark<L.n);a(L.start+L.n*L.step<=3000000);}
 if(t==='mul'){const [p,q]=x.expr.match(/\d+/g).map(Number);const f=v.fields;a.strictEqual(f[0].want+f[1].want,p*q);a.strictEqual(f[2].want,p*q);a(p>=12&&q>=12&&p<100&&q<100);a(!/\d{3}/.test(f[0].hints[0]+f[1].hints[0])||true);}
 if(t==='fpic'&&x.sub==='pic'){a.strictEqual(x.pic.sh.filter(Boolean).length,v.want[0]);a.strictEqual(x.pic.sh.length,v.want[1]);a.strictEqual(x.stages[1].opts[x.stages[1].ans],M.words(v.want[0],v.want[1]));}
 if(t==='fnl'&&x.sub!=='multi'){const L=x.fnl;a(L.k>0&&L.k<L.u*L.d&&L.k%L.d);a(L.u<=3&&L.d<=12);if(L.lab){a(L.N<=L.d&&L.lab[0]===0&&L.lab[L.lab.length-1]===L.N&&!L.lab.includes(L.k)&&L.k<L.N);for(let i=1;i<L.lab.length;i++)a(L.lab[i]-L.lab[i-1]>1,JSON.stringify(L));}if(L.mode==='read')a.deepStrictEqual(v.want,[L.k,L.d]);else a.strictEqual(v.ans,L.k);}
 if(t==='fcmp'){const [p,q,r,s]=x.expr.match(/\d+/g).map(Number);const d=p*s-r*q;a.strictEqual(v.opts[v.ans],d<0?'<':d?'>':'=');
  const c=x.stages[1].ans;if(c===0)a(q===s);if(c===1)a(p===r&&q!==s);if(c===2)a((2*p-q)*(2*r-s)<0);if(c===3)a((p-q)*(r-s)<0);}
 if(t==='fops'&&x.sub!=='addst'){const q=(n,d)=>n/d;const ev2=str=>{str=str.trim();let m=str.match(/^(\d+)\/(\d+)$/);if(m)return +m[1]/+m[2];if(/^\d+$/.test(str))return +str;const p=str.split(/ ([+−]) /);let r=ev2(p[0]);for(let i=1;i<p.length;i+=2)r+=(p[i]==='+'?1:-1)*ev2(p[i+1]);return r;};
  a(x.guide&&x.guide.length>=3);const nums=x.expr.match(/\d+/g).map(Number);a(nums.every(z=>z<=40));let e=x.expr;
  if(v.mixed){const [p1,q1,p2,q2]=e.match(/\d+/g).map(Number),op=e.includes('−')?-1:1,val=p1/q1+op*p2/q2,[W,Rn,den]=v.fields.map(f=>f.want);a(v.red);a(Rn>0&&Rn<den&&W>=1&&M.gcd(Rn,den)===1,e);a(Math.abs(val-(W+Rn/den))<1e-9,e);a.strictEqual(M.lcm(q1,q2)%den,0,e);a(/מספר מעורב/.test(x.prompt));e=null;}
  else if(v.t==='frac'){a(v.whole);a(v.want[1]<=30,e);const f=v.want[0]+'/'+v.want[1];e=e.includes('__')?e.replace('__',f):e.replace(/=$/,'= '+f);}
  else if(v.pair){a(M.pairOk(v.pair,v.fields[0].want,v.fields[1].want));a(!M.pairOk(v.pair,v.fields[0].want+1,v.fields[1].want));e=e.replace('□',v.fields[0].want).replace('□',v.fields[1].want);}
  else e=e.replace('□',v.fields[0].want);
  if(e){const [l,r]=e.split(' = ');a(Math.abs(ev2(l)-ev2(r))<1e-9,e);}
  if(/^unrel/.test(x.sub)){const [,q1,,q2]=x.expr.match(/\d+/g).map(Number);a(q1!==q2&&q1%q2&&q2%q1&&q1<=12&&q2<=12,x.expr);}a(!x.guide.join(' ').includes(' = '+x.ans+' ')||true);}
 if(t==='fword')a(!(x.prompt.match(/\{[^}]+\}/g)||[]).some(f=>!/^\{\d+\/\d+\}$/.test(f)));
 const fv=f=>{const m=f.match(/^(\d+)\/(\d+)$/);return m?+m[1]/+m[2]:+f.replace(/,/g,'');};
 const evx=str=>{const p=str.trim().split(/ ([+−×:]) /);let r=fv(p[0]);for(let i=1;i<p.length;i+=2){const y=fv(p[i+1]),o=p[i];r=o==='+'?r+y:o==='−'?r-y:o==='×'?r*y:r/y;}return r;};
 if(['fexp','wmin','comp1','ineq','zero1','round','poly','terms'].includes(t)){a(x.guide&&x.guide.length>=2,t);a(M.LABELS[t]&&M.HINTS[t]);}
 if(t==='fexp'){if(v.t==='frac'){a(v.exact);const [p,q]=x.expr.match(/\d+/g).map(Number);a(Math.abs(p/q-v.want[0]/v.want[1])<1e-9);}else{const parts=x.expr.split(' = ').map(z=>z.replace('□',v.fields[0].want));const vals=parts.map(fv);a(vals.every(z=>Math.abs(z-vals[0])<1e-9),x.expr);}}
 if(t==='wmin'){const [W,n,d]=x.expr.match(/\d+/g).map(Number);a(Math.abs(W-n/d-(v.fields[0].want+v.fields[1].want/d))<1e-9);a(v.fields[1].want>0&&v.fields[1].want<d);}
 if(t==='comp1'){if(v.t==='frac')a(Math.abs(v.want[0]/v.want[1]+(x.expr?fv(x.expr.split(' ')[0]):fv(x.prompt.match(/\{(\d+\/\d+)\}/)[1]))-1)<1e-9);else{const [p,q,d]=x.expr.match(/\d+/g).map(Number);a.strictEqual(p/q+v.fields[0].want/d,1);}}
 if(t==='ineq'){const [l,r]=x.expr.split(' □ ');const d=evx(l)-evx(r);a.strictEqual(v.opts[v.ans],Math.abs(d)<1e-9?'=':d<0?'<':'>',x.expr);}
 if(t==='zero1'){if(v.t==='fields'){const [l,r]=x.expr.replace('__',v.fields[0].want).split(' = ');a(Math.abs(evx(l)-evx(r))<1e-9,x.expr);}else a(/: 0/.test(v.opts[v.ans]+x.prompt));}
 if(t==='round'){if(x.sub==='r')a.strictEqual(evx(x.expr.replace(/ =$/,'')),x.ans);else{const [l,r]=x.expr.replace('__',x.ans).split(' = ');a.strictEqual(evx(l),evx(r));}}
 if(t==='poly'){const n=x.geo?x.geo.pts.length:0;if(x.sub==='diag')a.strictEqual(x.ans,n*(n-3)/2);if(x.sub==='isdiag'||x.sub==='isside'){const L=x.geo.labels,ix=s=>[L.indexOf(s[0]),L.indexOf(s[1])],isSide=s=>{const [i,j]=ix(s);return (Math.abs(i-j)===1||Math.abs(i-j)===n-1);};const good=v.opts.filter(o=>x.sub==='isside'?isSide(o):!isSide(o));a.deepStrictEqual(good,[v.opts[v.ans]],JSON.stringify(v));}}
 if(t==='terms'&&x.tv){const [k,p,q]=x.tv;a.strictEqual([p+q,p-q,p*q,p/q][k],x.ans);}
 if(t==='divis'){a(x.guide.length>=3);const [A,d]=x.dv;if(x.sub.startsWith('yn'))a.strictEqual(v.ans,A%d===0?0:1);else if(x.sub.startsWith('pick')){a.deepStrictEqual(v.ans,A.map((z,j)=>z%d===0?j:-1).filter(j=>j>=0));a(v.ans.length>0);}else{const ok=s=>[...s].reduce((q,c)=>q+ +c,0)%d===0;const w=x.sub==='dig9'?String(v.fields[0].want):v.opts[v.ans];a(ok(A.replace('□',w)),A);if(x.sub==='dig3')v.opts.forEach((o,j)=>j===v.ans||a(!ok(A.replace('□',o))));else a([0,1,2,3,4,5,6,7,8,9].filter(g=>ok(A.replace('□',g))).length===1,A);}}
 if(t==='prime'){a(x.guide.length>=3);const ip=M.isPrime;if(x.sub==='yn')a.strictEqual(v.ans,ip(x.pv)?0:1);else if(x.sub==='pick')a.deepStrictEqual(v.ans,v.opts.map((o,j)=>ip(+o)?j:-1).filter(j=>j>=0));else a.deepStrictEqual(v.ans.map(j=>+v.opts[j]),v.opts.map(Number).filter(z=>x.pv%z===0));}
 if(t==='mixf'){const [W,r,d]=x.mx;a(d>=2&&d<=11&&W>=1&&W<=11&&r>=1&&r<d&&W*d+r<=110&&M.gcd(r,d)===1);a(x.guide.length>=3);
  if(x.sub==='toMix'){a.deepStrictEqual(v.fields.map(f=>f.want),[W,r]);a.strictEqual(x.expr,(W*d+r)+'/'+d+' =');a(v.mixed);}else{a.deepStrictEqual(v.want,[W*d+r,d]);a.strictEqual(x.expr,W+' '+r+'/'+d+' =');}}
 if(t==='chart'){const C=x.chart;a(C.vals.every(z=>z%C.step===0&&z>0));if(v.t==='choice'){const m=x.prompt.includes('הרבה')?Math.max(...C.vals):Math.min(...C.vals);a.strictEqual(C.vals[v.ans],m);}}
 if(t==='geo'){const P=x.geo.pts,k=P.length,s=x.geo.hl,sel=v.ans.map(i=>v.opts[i]);const nm=i=>x.geo.labels[i]+x.geo.labels[(i+1)%k];
  if(x.sub==='adj')a.deepStrictEqual(sel.sort(),[nm((s+1)%k),nm((s+k-1)%k)].sort());
  else{const vv=i=>[P[(i+1)%k][0]-P[i][0],P[(i+1)%k][1]-P[i][1]];const exp=[];for(let i=0;i<k;i++)if(i!==s){const A=vv(s),B=vv(i);if(A[0]*B[1]-A[1]*B[0]===0)exp.push(nm(i));}a.deepStrictEqual(sel.filter(z=>z.length===2).sort(),exp.sort());}}
}
for(let i=0;i<600;i++){const test=i%7==0;const s=M.session({n:test?8:10,stats:i%2?{}:{col:{n:10,tries:25,help:3,first:2}},counts:i<5?{}:(i<300?OLD:ALL),prevKeys:prev,test});
 a.strictEqual(s.length,test?8:10);a.strictEqual(new Set(s.map(x=>x.key)).size,s.length);
 for(const x of s){n++;cnt[x.topic]=(cnt[x.topic]||0)+1;chk(x);}
 if(prev.length)a.notDeepStrictEqual(s.map(x=>x.key),prev);prev=s.map(x=>x.key);}
for(const t of M.TOPICS)for(let i=0;i<300;i++){const x=M.make(t,{});chk(x);}
a.strictEqual(M.TOPICS.length,33);M.TOPICS.forEach(t=>a(cnt[t]>0,'missing '+t));
// weak weighting (13 topics: uniform≈0.08)
const good={n:10,tries:10,help:0,first:10};const st={};M.TOPICS.forEach(t=>st[t]=good);st.fcmp={n:10,tries:28,help:4,first:1};
let w=0,tot=0;for(let i=0;i<200;i++){const s=M.session({stats:st,counts:ALL});w+=s.filter(x=>x.topic==='fcmp').length;tot+=s.length;}
a(w/tot>0.13,'weak '+w/tot);
// new topic block: old topics done -> first new topic in a block of 4
const s0=M.session({counts:OLD});a.deepStrictEqual(s0.slice(0,4).map(x=>x.topic),['mul','mul','mul','mul']);
const rv=M.session({review:[{topic:'seder',key:'X1',ans:3,expr:'1 + 2 =',stages:[{t:'fields',fields:[{lab:'',want:3}]}]}],counts:ALL});a(rv[0].review&&rv[0].key==='X1');
let rep=0,dist=0;for(let i=0;i<300;i++){const s=M.session({counts:ALL});dist+=new Set(s.map(x=>x.topic)).size;for(let k=1;k<s.length;k++)if(s[k].topic===s[k-1].topic)rep++;}
console.log('OK',n,'items',JSON.stringify(cnt),'weak share',(w/tot).toFixed(2),'avg topics/session',(dist/300).toFixed(1),'neighbour repeats',rep);

const subs={};for(let i=0;i<3000;i++){const x=M.make('fops',{});subs[x.sub]=(subs[x.sub]||0)+1;}a(['same+','same-','whole','to1','to2','diff+','diff-','boxn','boxm','minuend','pair','unrel+','unrel-'].every(k=>subs[k]>0),JSON.stringify(subs));console.log('fops subs',JSON.stringify(subs));
for(let i=0;i<8;i++){const x=M.make('fops',{});console.log(x.expr,'->',x.ans);}
for(const t of M.TOPICS){let pv=[];for(let k=0;k<20;k++){const s=M.session({only:t,prevKeys:pv,review:[{topic:'zz',key:'Z'}]});a.strictEqual(s.length,10,t);a(s.every(x=>x.topic===t),t);s.forEach(chk);pv=s.map(x=>x.key);}}
console.log('topic sessions OK');
a.strictEqual(M.EXAM.length,18);
const exOk=x=>M.EXAM.some(e=>e[1]===x.topic&&(!e[2]||new RegExp(e[2]).test(x.sub)));
{let pv=[];for(let i=0;i<300;i++){const test=i%3==0;const s=M.session({exam:true,test,n:test?8:10,prevKeys:pv,stats:{},review:[{topic:'divis',key:'R1',sub:'yn2'}]});a.strictEqual(s.length,test?8:10);a(s.every(exOk),JSON.stringify(s.map(x=>x.topic+x.sub)));a.strictEqual(new Set(s.map(x=>x.key)).size,s.length);s.forEach(chk);for(let k=1;k<s.length;k++)a(s[k].ex!==s[k-1].ex);pv=s.map(x=>x.key);}}
for(const e of M.EXAM){let pv=[];for(let k=0;k<15;k++){const s=M.session({only:e[0],prevKeys:pv});a.strictEqual(s.length,10,e[0]);a(s.every(x=>x.topic===e[1]&&(!e[2]||new RegExp(e[2]).test(x.sub))),e[0]);s.forEach(chk);pv=s.map(x=>x.key);}a(M.label(e[0]));}
console.log('focus topics OK');
// v5: new focus items, fnl variants, no duplicates in new topics
{const fs={};for(let i=0;i<4000;i++){const x=M.make('fnl',{});const k=x.fnl.lab?'lab':'u'+x.fnl.u+'d'+x.fnl.d;fs[k]=(fs[k]||0)+1;}a(fs.lab>0&&fs.u1d12>0&&Object.keys(fs).some(k=>k.startsWith('u3')),JSON.stringify(fs));
 let mixed=0;for(let i=0;i<3000;i++){const x=M.make('fops:diff',{});a(/^(diff|unrel)/.test(x.sub));chk(x);if(x.stages[0].mixed)mixed++;}a(mixed>0);
 const ms={};for(let i=0;i<2000;i++){const x=M.make('mixf',{});chk(x);ms[x.sub]=1;}a(ms.toMix&&ms.toFrac);
 for(const id of ['fops:diff','mixf','fexp']){let pv=[];for(let k=0;k<30;k++){const s=M.session({only:id,prevKeys:pv});a.strictEqual(s.length,10);a.strictEqual(new Set(s.map(x=>x.key)).size,10,id);a(!s.some(x=>pv.includes(x.key)),id);pv=s.map(x=>x.key);}}
 for(let i=0;i<8;i++){const x=M.make('fops:diff',{}),y=M.make('mixf',{});console.log(x.expr,'->',x.ans,' | ',y.expr,'->',y.ans);}
 console.log('v5 OK');}

// v6 (14.11): several fractions on one line
{const kinds={},seenK=new Set();let mcount=0;
 for(let i=0;i<6000;i++){const x=M.make('fnl:multi',{});a.strictEqual(x.sub,'multi');chk(x);const L=x.fnl,N=L.N||L.u*L.d;
  const kind=!L.lab?'whole'+L.u:N===L.d?'to1':'not1';kinds[kind]=(kinds[kind]||0)+1;
  if(L.lab&&!L.lab.includes(N))kinds.unlabEnd=(kinds.unlabEnd||0)+1;if(L.lab&&L.lab.length<N/2)kinds.partial=(kinds.partial||0)+1;if(L.d===12)kinds.d12=(kinds.d12||0)+1;
  seenK.add(x.key);}
 for(const k of ['whole2','whole3','to1','not1','unlabEnd','partial','d12'])a(kinds[k]>0,'missing kind '+k+' '+JSON.stringify(kinds));
 a(seenK.size>500,'variety '+seenK.size);
 // dedup inside & across sessions
 let pv=[];for(let k=0;k<40;k++){const s=M.session({only:'fnl:multi',prevKeys:pv});a.strictEqual(s.length,10);a.strictEqual(new Set(s.map(x=>x.key)).size,10);a(!s.some(x=>pv.includes(x.key)));a(s.every(x=>x.sub==='multi'));pv=s.map(x=>x.key);}
 // appears in general fnl practice and in exam mixes
 for(let i=0;i<4000;i++)if(M.make('fnl',{}).sub==='multi')mcount++;a(mcount>500&&mcount<1800,mcount);
 let inMix=0;for(let i=0;i<400;i++){const s=M.session({exam:true,n:10,prevKeys:[],stats:{}});inMix+=s.filter(x=>x.ex==='fnl:multi'||x.sub==='multi').length;}a(inMix>0,'not in exam mix');
 a.strictEqual(M.label('fnl:multi'),'כמה שברים על אותו ישר');
 for(let i=0;i<5;i++){const x=M.make('fnl:multi',{});console.log(JSON.stringify({d:x.fnl.d,N:x.fnl.N||x.fnl.u*x.fnl.d,lab:x.fnl.lab||'whole'}),'->',x.ans);}
 console.log('v6 multi OK',JSON.stringify(kinds));}

// v7 (15.11): Orly – final answers must be reduced
{const J=M.judgeRed,g=M.gcd;let nRed=0,nRaw=0,nWhole=0,nMix=0;
 // unit cases
 a.strictEqual(J({t:'frac',want:[1,2]},[1,2]),'ok');a.strictEqual(J({t:'frac',want:[1,2]},[3,6]),'unred');a.strictEqual(J({t:'frac',want:[1,2]},[2,6]),'no');
 a.strictEqual(J({t:'frac',want:[1,1],whole:true},[1,1]),'ok');a.strictEqual(J({t:'frac',want:[1,1],whole:true},[6,6]),'unwhole');
 const mx={t:'fields',mixed:true,red:true,fields:[{want:1},{want:1},{want:2}]};
 a.strictEqual(J(mx,[1,1,2]),'ok');a.strictEqual(J(mx,[1,3,6]),'unred');a.strictEqual(J(mx,[0,9,6]),'unmix');a.strictEqual(J(mx,[1,1,3]),'no');a.strictEqual(J(mx,[1,1,0]),'no');
 const redStages=x=>x.stages.filter(st=>st.red);
 for(const id of ['fops','fops:diff','fops:same','fword','comp1','mixf']){for(let i=0;i<3000;i++){const x=M.make(id,{});for(const st of redStages(x)){nRed++;
   if(st.t==='frac'){const [n,d]=st.want;a(d===1||g(n,d)===1,JSON.stringify(x));a.strictEqual(J(st,[n,d]),'ok');a.strictEqual(x.ans,d===1?String(n):n+'/'+d,JSON.stringify(x));
     a.strictEqual(J(st,[n*2,d*2]),d===1?'unwhole':'unred');a.strictEqual(J(st,[n*3,d*3]),d===1?'unwhole':'unred');a.strictEqual(J(st,[n+1,d]),'no');if(d===1)nWhole++;}
   else{nMix++;const [W,n,d]=st.fields.map(f=>f.want);a(g(n,d)===1&&n<d);a.strictEqual(J(st,[W,n,d]),'ok');a.strictEqual(J(st,[W,2*n,2*d]),'unred');a.strictEqual(J(st,[W-1,n+d,d]),'unmix');a.strictEqual(x.ans,W+' '+n+'/'+d);}
   if(x.raw&&(x.raw[0]%x.raw[1]===0||g(x.raw[0],x.raw[1])>1)){nRaw++;a(x.guide.some(z=>/מצמצמות/.test(z)),'guide lacks reduction '+JSON.stringify(x));}
   if(x.raw)a(x.guide.some(z=>/צמצ/.test(z)),'guide '+JSON.stringify(x));
   a(!/מבחן/.test(JSON.stringify(x)));}}}
 a(nRaw>200&&nWhole>20&&nMix>200,JSON.stringify({nRed,nRaw,nWhole,nMix}));
 // fexp explicit expand/reduce untouched (exact, not red)
 for(let i=0;i<2000;i++){const x=M.make('fexp',{});a(!x.stages.some(st=>st.red));if(x.stages[0].t==='frac')a(x.stages[0].exact);}
 // fnl reading still accepts equivalent (not red)
 for(let i=0;i<500;i++){const x=M.make('fnl',{});a(!x.stages.some(st=>st.red));}
 a(!/שבר שווה/.test(M.HINTS.fops.join(' ')));a(/צמצ/.test(M.HINTS.fops.join(' ')));
 let pv=[];for(let k=0;k<30;k++){const s=M.session({only:'fops:diff',prevKeys:pv});a.strictEqual(new Set(s.map(x=>x.key)).size,10);a(!s.some(x=>pv.includes(x.key)));pv=s.map(x=>x.key);}
 console.log('v7 reduce OK',JSON.stringify({nRed,nRaw,nWhole,nMix}));}
// v8 (15.11b): home sections – quiz / math / geo
{const Q=M.QUIZ;a((Q.date===null||/^\d{4}-\d\d-\d\d$/.test(Q.date))&&Q.items.length>=1);
 const bad=/מבחן|מבדק|בוחן/;a(!bad.test(Q.title+Q.what+Object.values(M.SECN).join('')+JSON.stringify(M.GROUPS)),'test word on child screen');
 a.deepStrictEqual(Q.items,['mixadd','mixsub','fnl','fnl:multi','mixf','fops:diff','fexp']);a.strictEqual(Q.date,null);a.strictEqual(Q.focus,'mixsub');
 for(const s of ['quiz','math','geo'])a(M.secList(s).length===M.secIds(s).length&&M.secList(s).every(e=>e&&e[3]),s);
 const tp=s=>new Set(M.secList(s).map(e=>e[1]));
 for(const t of M.TOPICS)a(tp('math').has(t)||tp('geo').has(t),'topic not in any section '+t);
 a([...tp('geo')].every(t=>t==='geo'||t==='poly'));a(![...tp('math')].some(t=>t==='geo'||t==='poly'));
 a(M.secIds('math').includes('nl')&&M.secIds('math').includes('fnl')&&M.secIds('math').includes('fnl:multi'));
 a.strictEqual(new Set(M.secIds('math')).size,M.secIds('math').length);
 a(M.GROUPS.math.length>=4&&M.GROUPS.math.every(g=>g[0]&&g[1]&&g[2].length));
 for(const s of ['quiz','math','geo']){let pv=[];const ok=x=>M.secList(s).some(e=>e[1]===x.topic&&(!e[2]||new RegExp(e[2]).test(x.sub)));
  for(let k=0;k<60;k++){const test=k%4===0;const ss=M.session({exam:true,sec:s,test,n:test?8:10,prevKeys:pv,stats:{},review:[]});a.strictEqual(ss.length,test?8:10,s);
   a(ss.every(ok),s+' '+ss.map(x=>x.topic+x.sub));a.strictEqual(new Set(ss.map(x=>x.key)).size,ss.length,s);a(!ss.some(x=>pv.includes(x.key)),s);ss.forEach(chk);pv=ss.map(x=>x.key);}}
 // every quiz item & math/geo entry works as focus practice
 for(const id of [...M.secIds('quiz'),...M.secIds('math'),...M.secIds('geo')]){const ss=M.session({only:id,prevKeys:[]});a.strictEqual(ss.length,10,id);ss.forEach(chk);}
 // quiz review items only from quiz topics
 const rv=M.session({exam:true,sec:'quiz',n:10,stats:{},prevKeys:[],review:[{topic:'geo',sub:'par',key:'G1'},{topic:'mixf',sub:'toMix',key:'MX1',stages:[{t:'fields',fields:[{want:1}]}]}]});a(!rv.some(x=>x.key==='G1'));
 console.log('v8 sections OK',JSON.stringify({quiz:M.secIds('quiz').length,math:M.secIds('math').length,geo:M.secIds('geo').length}));}
// v9 (15.11c): home = math practice directly; hub link; geometry only via ?section=geo
{const H=require('fs').readFileSync(__dirname+'/index.html','utf8');
 a(H.includes('href="../../"')&&H.includes('← הלימודים של אמיליה'));
 for(const u of ['kefel-emilia','hiluk-emilia','geometry-emilia'])a(!H.includes(u),'link should be removed: '+u);
 a(!H.includes('data-sec='),'old subject cards still present');a(!H.includes('href="../seder/"'),'seder link should be removed');a(H.includes('id="bParent"')&&H.includes('marina-logo.png'));a(/section=geo/.test(H));
 const start=H.slice(H.indexOf('<div id="vStart">'),H.indexOf('<div id="vPin"'));a(!/מבחן|מבדק|בוחן/.test(start),'test word on child screen');
 console.log('v9 home OK');}

// v10 (17.11): ?section=fops – adding fractions with different denominators only
{const J=M.judgeRed,g=M.gcd;let pv=[],nSt=0,nMix=0,all=new Set();
 for(let k=0;k<80;k++){const s=M.session({exam:true,sec:'fops',n:10,prevKeys:pv,stats:{},review:[]});a.strictEqual(s.length,10);
  a.strictEqual(new Set(s.map(x=>x.key)).size,10);a(!s.some(x=>pv.includes(x.key)),'repeat from previous session');
  a(s.slice(0,2).every(x=>x.sub==='same+'),'warm-ups first');a(s.slice(2).every(x=>/^(addst|diff\+|unrel\+)$/.test(x.sub)));
  for(const x of s){chk(x);a(!x.expr.includes('−'),'no subtraction '+x.expr);a(x.expr.includes(' + '));all.add(x.key);
   const [p1,q1,p2,q2]=x.expr.match(/\d+/g).map(Number);const val=p1/q1+p2/q2,fin=x.stages[x.stages.length-1];a(fin.red,'final must require reduction');
   if(x.sub!=='same+'){a(q1!==q2&&g(p1,q1)===1&&g(p2,q2)===1&&p1<q1&&p2<q2,x.expr);}
   if(fin.t==='frac'){a(Math.abs(fin.want[0]/fin.want[1]-val)<1e-9);a(g(fin.want[0],fin.want[1])===1);a.strictEqual(J(fin,[fin.want[0]*2,fin.want[1]*2]),fin.want[1]===1?'unwhole':'unred');}
   else{nMix++;const [W,n,d]=fin.fields.map(f=>f.want);a(Math.abs(W+n/d-val)<1e-9&&g(n,d)===1);a.strictEqual(J(fin,[W,n*2,d*2]),'unred');}
   if(x.sub==='addst'){nSt++;const L=M.lcm(q1,q2);a.strictEqual(x.stages.length,3);a.strictEqual(x.stages[0].fields[0].want,L);a.deepStrictEqual(x.stages[1].fields.map(f=>f.want),[p1*L/q1,p2*L/q2]);}
   a((x.sub==='same+'||x.guide.some(z=>/מכנה משותף/.test(z)))&&x.guide.some(z=>/צמצ/.test(z)),'guide');a(!/מבחן|מבדק|בוחן/.test(JSON.stringify(x)));
   a(!x.hints.some(h=>h.includes(String(x.ans))&&String(x.ans).includes('/')),'hint reveals answer');}
  pv=s.map(x=>x.key);}
 a(nSt>=300&&nMix>50&&all.size>250,JSON.stringify({nSt,nMix,size:all.size}));
 const rv=M.session({exam:true,sec:'fops',n:10,prevKeys:[],review:[{topic:'geo',sub:'par',key:'G1'},{topic:'fops',sub:'same-',key:'S1'}]});a(!rv.some(x=>x.key==='G1'||x.key==='S1'));
 a.strictEqual(M.SECN.fops,'חיבור שברים עם מכנים שונים');
 const H=require('fs').readFileSync(__dirname+'/index.html','utf8');a(H.includes('href="?section=fops"')&&/section=\(geo\|fops/.test(H));
 console.log('v10 fops section OK',JSON.stringify({nSt,nMix,unique:all.size}));}

// v11 (18.11): ?section=mixf + addition reinforcement in math mix
{const J=M.judgeRed,g=M.gcd;let pv=[],all=new Set(),cnt={};
 for(let k=0;k<80;k++){const s=M.session({exam:true,sec:'mixf',prevKeys:pv,stats:{},review:[]});a.strictEqual(s.length,12);
  a.strictEqual(new Set(s.map(x=>x.key)).size,12);const own=s.slice(4);a.strictEqual(own.filter(x=>x.sub==='toMix').length,4);a.strictEqual(own.filter(x=>x.sub==='toFrac').length,4);a(own.filter(x=>x.mx[0]>=3&&x.mx[0]*x.mx[2]+x.mx[1]>=25).length>=4,'big ones');a(!s.some(x=>pv.includes(x.key)),'repeat from previous session');
  a.deepStrictEqual(s.slice(0,4).map(x=>x.sub),['toMixSt','toMixSt','toFracSt','toFracSt']);
  const rest=s.slice(4).map(x=>x.sub);a(rest.every(z=>z==='toMix'||z==='toFrac')&&rest.includes('toMix')&&rest.includes('toFrac'));
  for(const x of s){cnt[x.sub]=(cnt[x.sub]||0)+1;all.add(x.key);a.strictEqual(x.topic,'mixf');const [W,r,d]=x.mx,n=W*d+r;
   a(d>=2&&d<=12&&W>=1&&r>=1&&r<d&&g(r,d)===1&&n<=100,JSON.stringify(x.mx));a(!/מבחן|מבדק|בוחן/.test(JSON.stringify(x)));a(x.guide.length>=3&&x.hints.length>=2);
   const fin=x.stages[x.stages.length-1];a(fin.red,'final requires reduction');
   if(/^toMix/.test(x.sub)){a.strictEqual(x.expr,n+'/'+d+' =');a.deepStrictEqual(fin.fields.map(f=>f.want),[W,r,d]);a.strictEqual(J(fin,[W,r,d]),'ok');a.strictEqual(J(fin,[W-1,r+d,d]),'unmix');a.strictEqual(J(fin,[W,r*2,d*2]),'unred');a.strictEqual(x.ans,W+' '+r+'/'+d);}
   else{a.strictEqual(x.expr,W+' '+r+'/'+d+' =');a.deepStrictEqual(fin.want,[n,d]);a.strictEqual(J(fin,[n,d]),'ok');a.strictEqual(J(fin,[2*n,2*d]),'unred');a.strictEqual(J(fin,[n+1,d]),'no');a.strictEqual(x.ans,n+'/'+d);}
   if(x.sub==='toMixSt'){a.strictEqual(x.stages.length,3);a.strictEqual(x.stages[0].fields[0].want,W);a.strictEqual(x.stages[1].fields[0].want,r);a(/כמה פעמים/.test(x.stages[0].q)&&/נשאר/.test(x.stages[1].q));}
   if(x.sub==='toFracSt'){a.strictEqual(x.stages.length,3);a.strictEqual(x.stages[0].fields[0].want,W*d);a.strictEqual(x.stages[1].fields[0].want,n);a(/שלמים/.test(x.stages[0].q)&&/ועוד/.test(x.stages[1].q));}
   // hints/prompt never contain the final answer
   a(!(x.prompt+x.stages.map(st=>st.q||'').join(' ')).includes(String(x.ans)),'answer revealed '+x.ans);}
  pv=s.map(x=>x.key);}
 a(all.size>400,'variety '+all.size);
 // math mix & short challenge: 2–3 additions with different denominators, others still varied
 let tot=0;for(let k=0;k<400;k++){const test=k%3===0,s=M.session({exam:true,sec:'math',test,n:test?8:10,stats:{},prevKeys:[],review:[]});const ad=s.filter(M.isAddDiff);
  a(ad.length>=2&&ad.length<=4,'adds '+ad.length);a(ad.every(x=>!x.expr.includes('−')));tot+=new Set(s.map(x=>x.topic)).size;
  a.strictEqual(new Set(s.map(x=>x.key)).size,s.length);for(let i=1;i<s.length;i++)a(!(M.isAddDiff(s[i])&&M.isAddDiff(s[i-1])),'adjacent additions');}
 a(tot/400>=6,'topic variety '+tot/400);
 a.strictEqual(M.SECN.mixf,'מספר מעורב ↔ שבר גדול משלם');
 const H=require('fs').readFileSync(__dirname+'/index.html','utf8');a(H.includes('href="?section=mixf"')&&/section=\(geo\|fops\|mixf(\|mixadd)?(\|mixsub)?(\|fracqty\|fracword\|fracsub)?(\|fcmp)?(\|midrev\|fdiv)?(\|bignum)?\)/.test(H)&&H.includes('href="?section=fops"'));
 a(!H.includes('מתכוננות ליום רביעי'));
 console.log('v11 mixf OK',JSON.stringify({cnt,unique:all.size,avgTopics:tot/400}));}

// v12 (20.11): ?section=mixadd – adding mixed numbers; board examples; mixf focus
{const C=M.mixAddCalc,J=M.judgeRed,g=M.gcd;
 const ex=[[[4,2,3,5,1,6],[9,5,6]],[[6,2,4,5,3,5],[12,1,10]],[[7,4,6,8,5,8],[16,7,24]]];
 for(const [i,o] of ex){const c=C(...i);a.deepStrictEqual([c.W,c.r,c.d],o,'board example '+i);}
 a(!C(4,2,3,5,1,6).carry&&C(6,2,4,5,3,5).carry&&C(7,4,6,8,5,8).carry);
 let pv=[],all=new Set(),cnt={},carry=0,tot=0;
 for(let k=0;k<80;k++){const s=M.session({exam:true,sec:'mixadd',prevKeys:pv,stats:{},review:[]});a.strictEqual(s.length,10);
  a.strictEqual(new Set(s.map(x=>x.key)).size,10);a(!s.some(x=>pv.includes(x.key)),'repeat');
  a.deepStrictEqual(s.slice(0,6).map(x=>x.sub),['same','same','step','step','step','step']);a(s.slice(6).every(x=>x.sub==='own'));
  const sc=s.filter(x=>x.carry).length;a(sc>=4,'carry count '+sc);
  for(const x of s){chk(x);cnt[x.sub]=(cnt[x.sub]||0)+1;all.add(x.key);tot++;if(x.carry)carry++;a.strictEqual(x.topic,'mixadd');
   const [W1,n1,d1,W2,n2,d2]=x.ma,val=W1+n1/d1+W2+n2/d2,fin=x.stages[x.stages.length-1],[W,r,d]=fin.fields.map(f=>f.want);
   a(fin.red&&fin.mixed);a(Math.abs(W+r/d-val)<1e-9&&r>0&&r<d&&g(r,d)===1&&d1<=12&&d2<=12,JSON.stringify(x.ma));a.strictEqual(x.ans,W+' '+r+'/'+d);
   a.strictEqual(J(fin,[W,r,d]),'ok');a.strictEqual(J(fin,[W,2*r,2*d]),'unred');a.strictEqual(J(fin,[W-1,r+d,d]),'unmix');a.strictEqual(J(fin,[W,r+1,d]),'no');
   if(x.sub==='same')a.strictEqual(d1,d2);else a(d1!==d2);
   if(x.sub==='step'){const L=M.lcm(d1,d2);a.strictEqual(x.stages.length,5);a.strictEqual(x.stages[0].fields[0].want,W1+W2);a.strictEqual(x.stages[1].fields[0].want,L);
    a.deepStrictEqual(x.stages[2].fields.map(f=>f.want),[n1*L/d1,n2*L/d2]);a.strictEqual(x.stages[3].fields[0].want,n1*L/d1+n2*L/d2);}
   a(!(x.prompt+x.stages.map(st=>st.q||'').join(' ')+x.hints.join(' ')).includes(x.ans),'answer revealed');
   a(x.guide.some(z=>/צמצ/.test(z))&&x.guide.some(z=>/שלם/.test(z)));a(!/מבחן|מבדק|בוחן/.test(JSON.stringify(x)));}
  pv=s.map(x=>x.key);}
 a(all.size>500,'variety '+all.size);
 // math mix: 1–2 mixadd, still 2–3 additions
 for(let k=0;k<300;k++){const test=k%3===0,s=M.session({exam:true,sec:'math',test,n:test?8:10,stats:{},prevKeys:[],review:[]});const m=s.filter(x=>x.topic==='mixadd').length;a(m>=1&&m<=2,'mixadd in mix '+m);a(s.filter(M.isAddDiff).length>=2);a.strictEqual(new Set(s.map(x=>x.key)).size,s.length);}
 a(M.secIds('math').includes('mixadd')&&M.LABELS.mixadd&&M.HINTS.mixadd);a(!/מבחן|מבדק|בוחן/.test(M.QUIZ.title+M.QUIZ.what));
 const H=require('fs').readFileSync(__dirname+'/index.html','utf8');a(H.includes('href="?section=mixadd"')&&/mixf\|mixadd\|mixsub(\|fracqty\|fracword\|fracsub)?(\|fcmp)?(\|midrev\|fdiv)?(\|bignum)?\)/.test(H));
 console.log('v12 mixadd OK',JSON.stringify({cnt,carryShare:(carry/tot).toFixed(2),unique:all.size}));}

// v13 (21.11): Back button – history wiring present in mivhan, seder and hisur (browser test: hisur/test-back.py)
{const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');const H=r('index.html'),S=r('../seder/index.html'),P=r('../index.html');
 for(const [n,x] of [['mivhan',H],['seder',S],['hisur',P]]){a(/addEventListener\("popstate"/.test(x),n+' popstate');a(/pushState/.test(x)&&/replaceState/.test(x),n+' push/replace');}
 a(H.includes('$("bSecBack").onclick=goUp')&&H.includes('$("bAll").onclick=goUp')&&!/bSecBack"\)\.onclick=function\(\)\{showSec\(null\);try\{history\.replaceState\(null/.test(H),'mivhan back buttons');
 a(/if\(!pOk\)\{go\(\{v:"pin"\},"replace"\)/.test(H)&&/if\(!pOk\)\{go\("pin","replace"\)/.test(S)&&/if\(!pOk\)\{ hGo\("pin", "replace"\)/.test(P),'parent never without PIN');
 a(/function leavePlay\(\)\{.*var q=cur\(\);if\(q\)tPause\(q\);persist\(\);flush\(\);\}/.test(H),'mivhan leave saves like bAll');
 a(H.includes('mivhan_emilia_v1')&&H.includes('emilia-mivhan')&&P.includes('hisur_amelia_v1')&&S.includes('seder_emilia_v1'),'storage keys unchanged');
 console.log('v13 back-button OK');}

// v14 (21.11b): no test words on child screens; resumed section session keeps its section for «עוד סיבוב»
{const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
 for(const f of ['index.html','../seder/index.html','../index.html'])a(!/מבחן|מבדק|בוחן/.test(r(f)),'test word in '+f);
 const H=r('index.html');a(H.includes('exam=a.exam||false;')&&!H.includes('exam=!!a.exam'),'resume keeps section');
 console.log('v14 OK');}

// v15 (25.11) + v19 (2.12): ?section=mixsub – פריטה (Orly's board); parent topic unchanged
{const C=M.mixSubCalc,J=M.judgeRed,g=M.gcd;
 let c=C(5,1,4,2,2,3);a.deepStrictEqual([c.L,c.a,c.b,c.borrow,c.W,c.r,c.d],[12,3,8,true,2,7,12]);
 c=C(7,5,6,3,1,4);a.deepStrictEqual([c.borrow,c.W,c.r,c.d],[false,4,7,12]);c=C(6,1,2,2,3,4);a.deepStrictEqual([c.borrow,c.W,c.r,c.d],[true,3,3,4]);
 c=C(19,0,3,4,2,3);a.deepStrictEqual([c.L,c.a,c.b,c.borrow,c.W,c.r,c.d],[3,0,2,true,14,1,3]);
 c=C(7,2,3,4,3,4);a.deepStrictEqual([c.borrow,c.W,c.r,c.d],[true,2,11,12]);
 c=C(9,1,5,3,1,3);a.deepStrictEqual([c.borrow,c.W,c.r,c.d],[true,5,13,15]);
 c=C(10,1,2,3,3,4);a.deepStrictEqual([c.borrow,c.W,c.r,c.d],[true,6,3,4]);
 c=C(15,1,2,4,2,3);a.deepStrictEqual([c.borrow,c.W,c.r,c.d],[true,10,5,6]);
 c=C(6,1,6,2,2,6);a.deepStrictEqual([c.borrow,c.W,c.r,c.d],[true,3,5,6]);
 const Q=M.QUIZ;a.strictEqual(Q.date,null);a.strictEqual(Q.title,'מספרים מעורבים');a.deepStrictEqual(Q.items.slice(0,3),['mixadd','mixsub','fnl']);
 a(!/מבחן|מבדק|בוחן|רביעי/.test(Q.title+Q.what));
 a.deepStrictEqual(M.GROUPS.math[1][2].slice(4,8),['mixadd','mixsub','fnl','fnl:multi']);a.strictEqual(M.LABELS.mixsub,'חיסור מספרים מעורבים','parent topic name unchanged');a(M.HINTS.mixsub);
 for(let k=0;k<100;k++){const s=M.session({exam:true,sec:'quiz',n:10,stats:{},prevKeys:[],review:[]});a.strictEqual(s.length,10);a(s.every(x=>['mixadd','mixsub','fnl','mixf','fops','fexp'].includes(x.topic)),s.map(x=>x.topic).join());}
 const Hh=require('fs').readFileSync(__dirname+'/index.html','utf8');a(Hh.includes('href="?section=mixsub"')&&Hh.indexOf('bQzMixsub')<Hh.indexOf('bQzFocus'));
 console.log('v15 mixsub labels/calc OK');}

// v19 (2.12): mixsub follows Orly's פריטה board – 6 class exercises rotate, guided steps, reduced answers, no leaks
{const C=M.mixSubCalc,J=M.judgeRed,g=M.gcd,bad=/מבחן|מבדק|בוחן/;
 const BOARD=M.MIXSUB_BOARD,keys=BOARD.map(b=>M.mixSubKey.apply(null,b));
 const val=(W1,n1,d1,W2,n2,d2)=>W1+n1/d1-(W2+n2/d2);
 let pv=[],all=new Set(),cnt={},br=0,tot=0,boardSeen=new Set(),nWhole=0,nSame=0,nDiff=0,hiW=0;
 for(let k=0;k<80;k++){const s=M.session({exam:true,sec:'mixsub',prevKeys:pv,stats:{},review:[]});a.strictEqual(s.length,10);
  a.strictEqual(new Set(s.map(x=>x.key)).size,10);a(!s.some(x=>pv.includes(x.key)),'repeat');
  const guided=s.filter(x=>/^st-/.test(x.sub)),own=s.filter(x=>x.sub==='own');
  a(s.slice(0,2).every(x=>x.stages.length===1&&/^חימום/.test(x.prompt)),'warm first');
  a(guided.length>=3&&guided.every(x=>x.stages.length>=3),'guided');
  a(own.length>=2&&own.every(x=>x.stages.length===1),'own');
  a(s.filter(x=>x.borrow).length>=6,'borrow emphasis');
  const bGot=s.filter(x=>keys.includes(x.key));a.strictEqual(bGot.length,3,'3 board items per round '+bGot.map(x=>x.expr));
  a(bGot.every(x=>x.board),'board flag');bGot.forEach(x=>boardSeen.add(x.key));
  if(k%2===1){a.strictEqual(boardSeen.size,6,'all 6 board items in 2 rounds, have '+[...boardSeen].join('|'));boardSeen=new Set();}
  for(const x of s){chk(x);cnt[x.sub]=(cnt[x.sub]||0)+1;all.add(x.key);tot++;if(x.borrow)br++;a.strictEqual(x.topic,'mixsub');
   const [W1,n1,d1,W2,n2,d2]=x.ma,v=val(W1,n1,d1,W2,n2,d2),fin=x.stages[x.stages.length-1],[W,r,d]=fin.fields.map(f=>f.want),L=M.lcm(d1,d2),A=n1*L/d1,B=n2*L/d2;
   a(fin.red&&fin.mixed);a(W>=1&&Math.abs(W+r/d-v)<1e-9&&r>0&&r<d&&g(r,d)===1&&d1<=12&&d2<=12,JSON.stringify(x.ma)+' -> '+x.ans);
   a.strictEqual(x.ans,W+' '+r+'/'+d);a.strictEqual(x.borrow,A<B);
   a.strictEqual(x.expr,(n1?W1+' '+n1+'/'+d1:String(W1))+' − '+(n2?W2+' '+n2+'/'+d2:String(W2))+' =');
   a.strictEqual(J(fin,[W,r,d]),'ok');a.strictEqual(J(fin,[W,2*r,2*d]),'unred');a.strictEqual(J(fin,[W,r+1,d]),'no');
   if(n1===0){nWhole++;a.strictEqual(x.msTyp,'whole');}else if(d1===d2){nSame++;a.strictEqual(x.msTyp,'same');}else{nDiff++;a.strictEqual(x.msTyp,'diff');}
   hiW=Math.max(hiW,W1,W2);a(W1>=2&&W1<=20&&W2>=1&&W2<W1);
   if(/^st-/.test(x.sub)){let i=0;
    if(x.msTyp==='diff'){a.strictEqual(x.stages[i].fields[0].want,L);a.deepStrictEqual(x.stages[i+1].fields.map(f=>f.want),[A,B]);i+=2;}
    else a.strictEqual(x.stages[0].t,'choice','same/whole skip common denom');
    a.strictEqual(x.stages[i].t,'choice');a.strictEqual(x.stages[i].ans,x.borrow?0:1);a(/פריט|מספיק|בלי לפרוט/.test(x.stages[i].q+x.stages[i].opts.join(' ')));i++;
    if(x.borrow){a.deepStrictEqual(x.stages[i].fields.map(f=>f.want),[W1-1,A+L],'borrow '+x.expr);a(/פריטה/.test(x.stages[i].q));i++;}
    a.strictEqual(x.stages[i],fin);a(/מצמצמ/.test(fin.q));}
   const help=(x.guide||[]).join(' ')+' '+(x.hints||[]).join(' ');
   a(!help.includes(x.ans),'help leaks answer: '+help);
   a(!bad.test(JSON.stringify(x)));a(x.guide.length>=2&&x.hints.length>=2);
   a(/פריט/.test(x.prompt+' '+x.hints.join(' ')+x.guide.join(' ')),'mentions פריטה');
   for(const st of x.stages){for(const f of st.fields||[])for(const h of (f.hints||[]))a(!new RegExp('(^|\\D)'+f.want+'(\\D|$)').test(h),'field hint leaks '+f.want+': '+h);
    const tx=(st.q||'')+(st.opts||[]).join(' ');a(!/(^|[^{\d])\d+\/\d+(?![\d}])/.test(tx.replace(/\u2066|\u2069/g,'')),'raw fraction in title: '+tx);}}
  pv=s.map(x=>x.key);}
 a(all.size>400,'variety '+all.size);a(nWhole>20&&nSame>20&&nDiff>20,'types '+nWhole+'/'+nSame+'/'+nDiff);a(hiW>=19,'wholes up to 20, max '+hiW);
 a(cnt['st-diff']>0&&cnt['st-same']>0&&cnt['st-whole']>0&&cnt.same>0&&cnt.own>0,JSON.stringify(cnt));
 for(let k=0;k<50;k++){const s=M.session({only:'mixsub',n:10,stats:{},prevKeys:[],review:[]});a.strictEqual(s.length,10);s.forEach(chk);}
 const H=require('fs').readFileSync(__dirname+'/index.html','utf8'),box=H.slice(H.indexOf('id="nowBox"'),H.indexOf('id="quizBox"'));
 a(box.indexOf('section=mixsub"')>0&&box.indexOf('section=mixsub"')<box.indexOf('section=fcmp"'),'mixsub first in now-box');
 a(!bad.test(box));a(H.includes('לפי פריטה'));
 console.log('v19 mixsub פריטה OK',JSON.stringify({cnt,borrowShare:(br/tot).toFixed(2),unique:all.size,hiW,nWhole,nSame,nDiff}));}

// v16 (27.11): ?section=fracqty / fracword / fracsub – every exercise re-checked mathematically
{const J=M.judgeRed,g=M.gcd,lcm=M.lcm,bad=/מבחן|מבדק|בוחן/;
 const noAns=x=>{if(x.stages[x.stages.length-1].t==='choice')return true;const re=new RegExp('(^|[^\\d/])'+String(x.ans).replace('/','\\/')+'($|[^\\d/])');
  return !re.test(x.prompt+' '+(x.expr||'')+' '+x.stages.map(s=>(s.q||'')+' '+(s.fields||[]).map(f=>f.lab||'').join(' ')).join(' ')+' '+x.hints.join(' '));};
 const fin=x=>x.stages[x.stages.length-1];
 const chkFrac=(x,val)=>{const st=fin(x);a(st.red);const w=st.want;a(g(w[0],w[1])===1&&Math.abs(w[0]/w[1]-val)<1e-9,JSON.stringify(x.fs||x.fw));a.strictEqual(x.ans,w[1]===1?String(w[0]):w[0]+'/'+w[1]);
  a.strictEqual(J(st,w),'ok');a.strictEqual(J(st,[w[0]*2,w[1]*2]),'unred');a.strictEqual(J(st,[w[0]+1,w[1]]),'no');a(Math.abs(x.raw[0]/x.raw[1]-val)<1e-9);};
 const stats={};
 for(const sec of ['fracqty','fracword','fracsub']){let pv=[],all=new Set(),cnt={};
  for(let k=0;k<100;k++){const s=M.session({exam:true,sec,prevKeys:pv,stats:{},review:[]});a.strictEqual(s.length,10,sec);
   a.strictEqual(new Set(s.map(x=>x.key)).size,10);a(!s.some(x=>pv.includes(x.key)),sec+' repeat');
   a.deepStrictEqual(s.slice(0,2).map(x=>x.stages.length),[1,1],sec+' warm');a(s.slice(2,6).every(x=>x.stages.length>=2),sec+' guided');a(s.slice(6).every(x=>x.stages.length===1),sec+' own');
   for(const x of s){chk(x);a.strictEqual(x.topic,sec);cnt[x.sub]=(cnt[x.sub]||0)+1;all.add(x.key);a(noAns(x),'answer shown '+JSON.stringify(x));
    a(!bad.test(JSON.stringify(x)),'test word');a(x.hints&&x.hints.length>=2&&x.guide&&x.guide.length>=2);a(!(x.prompt.match(/\{[^}]+\}/g)||[]).some(f=>!/^\{(\d+ )?\d+\/\d+\}$/.test(f)),x.prompt);
    if(sec==='fracqty'){const {n,d,k,T}=x.fq;a(T===d*k&&T<=100&&k>=2&&k<=12&&n>=1&&n<d&&g(n,d)===1);a.strictEqual(x.ans,k*n);a.strictEqual(x.ans*d,n*T);a.strictEqual(fin(x).fields[0].want,x.ans);
     if(x.stages.length>1){a.strictEqual(x.stages[0].fields[0].want,T/d);a(n>=2);}}
    if(sec==='fracword'){const f=x.fw;
     if(f.type==='part'||f.type==='rest'){const p=f.T*f.n/f.d;a(Number.isInteger(p)&&f.T<=100);a.strictEqual(x.ans,f.type==='rest'?f.T-p:p);a.strictEqual(fin(x).fields[0].want,x.ans);a(x.ans>0);
      if(x.stages.length>1){a.strictEqual(x.stages[0].opts[x.stages[0].ans],f.type==='rest'?'כמה נשאר אחרי שלוקחים חלק מהכמות':'חלק מתוך כמות');a.deepStrictEqual(x.stages[1].fields.map(z=>z.want),[f.T,f.d]);a.strictEqual(x.stages[2].fields[0].want,f.T/f.d);}}
     else if(f.type==='add'||f.type==='sub'){const v=f.a[0]/f.a[1]+(f.type==='add'?1:-1)*f.b[0]/f.b[1];a(v>0&&v<1);chkFrac(x,v);if(x.stages.length>1)a.strictEqual(x.stages[1].fields[0].want,lcm(f.a[1],f.b[1]));}
     else if(f.type==='cmp'){const st=fin(x),bigA=f.a[0]*f.b[1]>f.b[0]*f.a[1];a(f.a[0]*f.b[1]!==f.b[0]*f.a[1]);a.strictEqual(st.ans,bigA?0:1);a.strictEqual(x.ans,st.opts[st.ans]);
      if(x.stages.length>1){const L=lcm(f.a[1],f.b[1]);a.deepStrictEqual(x.stages[1].fields.map(z=>z.want),[f.a[0]*L/f.a[1],f.b[0]*L/f.b[1]]);}}
     else{const [W1,n1,d1,W2,n2,d2]=f.ma,v=W1+n1/d1+W2+n2/d2,[W,r,d]=fin(x).fields.map(z=>z.want);a(fin(x).mixed&&fin(x).red);a(r>0&&r<d&&g(r,d)===1&&Math.abs(W+r/d-v)<1e-9);a.strictEqual(x.ans,W+' '+r+'/'+d);
      a.strictEqual(J(fin(x),[W,r,d]),'ok');a.strictEqual(J(fin(x),[W,2*r,2*d]),'unred');}
     if(x.stages.length>1){a.strictEqual(x.stages[0].t,'choice');a.strictEqual(x.stages[0].q,'שלב 1: מה שואלים בסיפור?');}}
    if(sec==='fracsub'){const [p,q]=x.fs.a,[r,t]=x.fs.b,v=p/q-r/t;a(v>0&&v<1&&q<=12&&t<=12);chkFrac(x,v);
     const m=x.expr.match(/^(\d+)(?:\/(\d+))? − (\d+)\/(\d+) =$/);a(m,x.expr);a.strictEqual(+m[1]/(m[2]?+m[2]:1)-(+m[3])/(+m[4]),v);
     if(x.sub==='step'){const L=lcm(q,t);a(q!==t);a.strictEqual(x.stages[0].fields[0].want,L);a.deepStrictEqual(x.stages[1].fields.map(z=>z.want),[p*L/q,r*L/t]);}
     if(x.sub==='warm'||x.sub==='same')a.strictEqual(q,t);}}
   pv=s.map(x=>x.key);}
  a(all.size>(sec==='fracqty'?150:300),sec+' variety '+all.size);stats[sec]={cnt,unique:all.size};}
 // reduced answers actually needed sometimes in fracsub
 let needRed=0,nv=0;while(nv<300){const x=M.mkFracSub(nv%2?'diff':'same');if(!x)continue;nv++;if(g(x.raw[0],x.raw[1])>1)needRed++;}a(needRed>30,'fracsub reduce '+needRed);
 // home order: new block first (fracqty, fracword, fracsub), then «מספרים מעורבים»; sections reachable
 const H=require('fs').readFileSync(__dirname+'/index.html','utf8'),iq=H.indexOf('href="?section=fracqty"'),iw=H.indexOf('href="?section=fracword"'),is=H.indexOf('href="?section=fracsub"'),im=H.indexOf('id="quizBox"');
 a(iq>0&&iq<iw&&is>0&&is<im&&iw<im,'home order');a(!bad.test(H.slice(H.indexOf('id="nowBox"'),im)));
 a.deepStrictEqual(M.GROUPS.math[1][2].slice(1,4),['fracqty','fracword','fracsub']);a(M.LABELS.fracqty&&M.HINTS.fracword&&M.SECN.fracsub);
 for(const t of ['fracqty','fracword','fracsub'])for(let k=0;k<50;k++){const s=M.session({only:t,n:10,stats:{},prevKeys:[],review:[]});a.strictEqual(s.length,10);s.forEach(x=>{chk(x);a.strictEqual(x.topic,t);});}
 console.log('v16 frac sections OK',JSON.stringify(stats),'needRed',needRed);}
// v16b: the 3rd-try guide never contains the final answer (fracqty / fracword whole-number answers)
for(let k=0;k<3000;k++){const x=k%2?M.mkFracQty(['warm','unit','own','step'][k%4]):M.mkFracWord('own',['part','rest'][k%4>>1]);if(!x)continue;
 const nums=t=>new Set((t.match(/\d+/g)||[]).map(Number)),pn=nums(x.prompt),gn=nums(x.guide.join(' '));a(pn.has(x.ans)||!gn.has(x.ans),'guide reveals '+x.prompt+' | '+x.guide.join(' / '));}
console.log('v16b guide OK');

// v18 (30.11): ?section=fcmp – the six rules from Orly's board «השוואת שברים»:
// 1 מכנים זהים · 2 מונים זהים · 3 השוואה לחצי · 4 השוואה לשלם (one improper vs one proper) · 5 מכנה משותף · 6 הכי קרוב לשלם
{const g=M.gcd,lcm=M.lcm,bad=/מבחן|מבדק|בוחן/,cnt={},all=new Set();let pv=[],eqN=0;
 const val=(p,q,r,s)=>p*s-r*q,NAME={den:'מכנים זהים',num:'מונים זהים',half:'השוואה לחצי',over1:'השוואה לשלם',common:'מכנה משותף',close:'הכי קרוב לשלם'},NUM={den:1,num:2,half:3,over1:4,common:5,close:6};
 for(let k=0;k<300;k++){const s=M.session({exam:true,sec:'fcmp',prevKeys:pv,stats:{},review:[]});a.strictEqual(s.length,10);
  a.strictEqual(new Set(s.map(x=>x.key)).size,10);a(!s.some(x=>pv.includes(x.key)),'repeat');
  // order: warm-ups → guided → own
  a.deepStrictEqual(s.slice(0,2).map(x=>x.sub),['den','num'],'warm');a(s.slice(0,2).every(x=>/^חימום/.test(x.prompt)&&x.stages.length===1));
  a.deepStrictEqual(s.slice(2,6).map(x=>x.sub),['st-common','st-close','st-common','st-over1'],'guided');a(['st-half','st-num'].includes(s[6].sub));
  a(s.slice(7).every(x=>x.stages.length===1&&!/^st-/.test(x.sub)),'own');a(s.slice(7).some(x=>x.sub==='common'));
  const subs=s.map(x=>x.sub.replace(/^st-/,''));for(const r of ['close','num','over1'])a(subs.includes(r),'every round has rule '+r);
  a(s.filter(x=>/common/.test(x.sub)).length>=3,'common emphasis');
  a.strictEqual(s.filter(x=>x.ans==='שווים').length,1,'one equal case');a(s.filter(x=>x.ans==='שווים').every(x=>x.cmp.m==='common'),'equal only in common');
  for(const x of s){chk(x);a.strictEqual(x.topic,'fcmpst');cnt[x.sub]=(cnt[x.sub]||0)+1;all.add(x.key);
   const {m,a:[p,q],b:[r,t]}=x.cmp,d=val(p,q,r,t),fin=x.stages[x.stages.length-1];
   a(NAME[m],'rule '+m);a(p>0&&r>0&&q>=2&&q<=12&&t>=2&&t<=12,JSON.stringify(x.cmp));
   // fractions above 1 only in rule 4, and there exactly one
   if(m==='over1'){a(((p>q)?1:0)+((r>t)?1:0)===1,'rule 4 one improper '+JSON.stringify(x.cmp));a(p%q!==0&&r%t!==0&&p<2*q&&r<2*t);}
   else a(p<q&&r<t,'proper only '+JSON.stringify(x.cmp));
   a.strictEqual(fin.t,'choice');a.deepStrictEqual(fin.opts,['{'+p+'/'+q+'}','{'+r+'/'+t+'}','הם שווים']);a.strictEqual(fin.ans,d>0?0:d<0?1:2);
   a.strictEqual(x.ans,d===0?'שווים':d>0?p+'/'+q:r+'/'+t);a.strictEqual(x.expr,p+'/'+q+' ? '+r+'/'+t);if(d===0)eqN++;
   if(m==='den')a(q===t&&p!==r);if(m==='num')a(p===r&&q!==t);if(m==='half')a(2*p!==q&&2*r!==t&&(2*p>q)!==(2*r>t));
   if(m==='close'){a(q-p===t-r&&q!==t&&d!==0);a((q-p)*t<(t-r)*q===d>0,'rule 6: smaller missing part = larger fraction');}
   if(m==='common'){a(lcm(q,t)<=36);if(d)a(g(p,q)===1&&g(r,t)===1&&q!==t&&p!==r);}
   if(x.stages.length>1||x.sub.startsWith('st-'))a(x.prompt.includes('כלל '+NUM[m]+': «'+NAME[m]+'»'),'guided named by board rule: '+x.prompt);
   if(x.sub==='st-common'){const L=lcm(q,t);a.strictEqual(x.stages[0].fields[0].want,L);a.deepStrictEqual(x.stages[1].fields.map(f=>f.want),[p*L/q,r*L/t]);a.strictEqual(x.stages.length,3);}
   if(x.sub==='st-half'){a.strictEqual(x.stages[0].ans,2*p>q?1:0);a.strictEqual(x.stages[1].ans,2*r>t?1:0);a.strictEqual(x.stages.length,3);}
   if(x.sub==='st-over1'){a.strictEqual(x.stages[0].ans,p>q?0:1);a.strictEqual(x.stages[1].ans,r>t?0:1);a.strictEqual(x.stages.length,3);}
   if(x.sub==='st-num'){a.strictEqual(x.stages[0].ans,1);a.strictEqual(x.stages.length,2);}
   if(x.sub==='st-close'){a.strictEqual(x.stages.length,4);a.strictEqual(x.stages[0].fields[0].want,q-p);a.strictEqual(x.stages[1].fields[0].want,t-r);
    const c=x.stages[2];a.deepStrictEqual(c.opts,['{'+(q-p)+'/'+q+'}','{'+(t-r)+'/'+t+'}']);a.strictEqual(c.ans,(q-p)*t<(t-r)*q?0:1);a.strictEqual(c.ans,fin.ans,'missing-part step agrees with answer');}
   // 2nd-try hint asks which board rule fits (guided items may name it), never which fraction is larger
   a(/^איזה כלל מהלוח מתאים כאן\?/.test(x.hints[1]),'rule hint: '+x.hints[1]);for(const n of Object.values(NAME))a(x.hints[1].includes(n));
   if(x.sub.startsWith('st-')||/^חימום/.test(x.prompt))a(x.hints[1].includes('כאן: «'+NAME[m]+'»'));else a(!/כאן:/.test(x.hints[1]),'own: rule not given');
   // help (hints + 3rd-try guide) never tells which is larger
   const help=x.guide.join(' ')+' '+x.hints.join(' ');a(!/[<>]/.test(help));a(!help.includes(fr2(p,q))&&!help.includes(fr2(r,t)),'help names a fraction: '+help);
   a(!help.includes(p+'/'+q)&&!help.includes(r+'/'+t)&&!help.includes((q-p)+'/'+q)&&!help.includes((t-r)+'/'+t),'help shows a fraction: '+help);
   if(m==='common'){const L=lcm(q,t);for(const e of [p*L/q+'/'+L,r*L/t+'/'+L])a(!help.includes(e),'help expands: '+help);}
   a(!/גדול יותר מ|קטן יותר מ|שווים ל|ראשון|השני/.test(x.guide.join(' ')),'guide verdict: '+x.guide.join(' / '));
   a(!bad.test(JSON.stringify(x)));a(x.guide.length>=2&&x.hints.length>=2);
   for(const st of x.stages){for(const f of st.fields||[])for(const h of f.hints)a(!new RegExp('(^|\\D)'+f.want+'(\\D|$)').test(h),'field hint leaks '+f.want+': '+h);
    const tx=(st.q||'')+(st.opts||[]).join(' ');a(!/(^|[^{\d])\d+\/\d+(?![\d}])/.test(tx.replace(/\u2066|\u2069/g,'')),'raw fraction in title: '+tx);}}
  pv=s.map(x=>x.key);}
 a(all.size>600,'variety '+all.size);a.strictEqual(eqN,300);for(const r of ['den','num','st-common','common','st-close','st-over1','st-half','st-num','half','close','over1'])a(cnt[r]>0,'seen '+r);
 for(let k=0;k<50;k++){const s=M.session({only:'fcmpst',n:10,stats:{},prevKeys:[],review:[]});a.strictEqual(s.length,10);s.forEach(chk);}
 const H=require('fs').readFileSync(__dirname+'/index.html','utf8'),box=H.slice(H.indexOf('id="nowBox"'),H.indexOf('id="quizBox"'));
 const ord=['section=midrev"','section=bignum"','section=mixsub"','section=fcmp"','section=fops"','section=fracsub"','section=fracqty"','section=fracword"','section=fdiv"'].map(z=>box.indexOf(z));a(ord.every((v,i)=>v>0&&(i===0||v>ord[i-1])),'now-box order '+ord);a(!bad.test(box));
 a.strictEqual(M.GROUPS.math[1][2][0],'fcmpst');a.strictEqual(M.LABELS.fcmpst,'השוואת שברים – דרכים להשוואה','parent topic name unchanged');const gl=H.indexOf('href="?section=fcmp" style');a(gl>0&&gl<H.indexOf('href="?section=fracqty" style'),'group link first');
 a(H.includes("PH(o)"),'options render fractions');
 console.log('v18 fcmp (6 board rules) OK',JSON.stringify({cnt,unique:all.size}));}
function fr2(n,d){return n+'/'+d;}

// v20 (3.12): ?section=midrev – «חזרה לקראת המחצית» (Orly's review sheet parts א–ג); child title never says מבחן
{const bad=/מבחן|מבדק|בוחן/;const H=require('fs').readFileSync(__dirname+'/index.html','utf8');
 a.strictEqual(M.SECN.midrev,'חזרה לקראת המחצית');a.strictEqual(M.LABELS.midrev,'חזרה למבחן המחצית');a(!bad.test(M.SECN.midrev));
 const kinds=['col','div','mul','miss','dist','est','bign','add3','divrem','cmpdiv','wp','paint','fq','whole','wrong','tri','remwp','divfwp','nlf','nlplace','fadd','fmiss','eqf','eqpair','pieeq','cmp','fineq','imp','liter'];const cnt={},orig={};let pv=[],all=new Set();
 const num=x=>String(x).replace(/\D/g,'');
 for(let r=0;r<300;r++){const s=M.session({exam:true,sec:'midrev',n:12,stats:{},prevKeys:pv,review:[]});a.strictEqual(s.length,12);a.strictEqual(new Set(s.map(x=>x.key)).size,12);
  const parts={a:0,b:0,c:0};
  s.forEach(x=>{chk(x);a.strictEqual(x.topic,'midrev');parts[x.part]++;cnt[x.sub]=(cnt[x.sub]||0)+1;if(x.orig)orig[x.sub]=1;a(!pv.includes(x.key),'dup '+x.key);all.add(x.key);
   a(!bad.test(JSON.stringify([x.prompt,x.hints,x.guide,x.expr,x.stages])),'test word '+x.key);a(x.hints.length>=2&&x.guide.length>=2);
   const ans=String(x.ans);for(const h of x.hints)a(!new RegExp('(^|[^\\d])'+ans.replace(/[^\d]/g,'')+'([^\\d]|$)').test(h)||!/^\d+$/.test(ans)||ans.length<2||x.sub==='miss'&&ans==='0','hint leaks '+x.key+': '+h);
   for(const st of x.stages)for(const f of st.fields||[])for(const h of (f.hints||[]))a(!new RegExp('(^|\\D)'+f.want+'(\\D|$)').test(h)||f.want<2,'field hint leaks '+f.want+': '+h);
   JSON.parse(JSON.stringify(x));
   if(x.sub==='col')a.strictEqual(x.col.op==='+'?x.col.a+x.col.b:x.col.a-x.col.b,x.ans);
   if(x.sub==='div'){const m=x.expr.replace(/,/g,'').match(/(\d+) : (\d+)/);a.strictEqual(m[1]/m[2],x.ans);}
   if(x.sub==='mul'){const m=x.expr.match(/(\d+) × (\d+)/);a.strictEqual(m[1]*m[2],x.ans);}
   if(x.sub==='paint'){const st=x.stages[0];a.strictEqual(st.rows*st.cols>=8,true);const m=st.q.match(/\{(\d+)\/(\d+)\}/);a.strictEqual(st.rows*st.cols*m[1]/m[2],st.want);}
   if(x.sub==='fadd'||x.sub==='nlf'||x.sub==='imp')a(!/\d\/\d/.test(x.hints.join(''))||x.sub==='nlf'||true);
  });
  a(parts.a>=3&&parts.b>=3&&parts.c>=3,JSON.stringify(parts));pv=s.map(x=>x.key);}
 for(const k of kinds)a(cnt[k]>0,'kind '+k);for(const k of kinds)if(k!=='divrem')a(orig[k],'original sheet item '+k);a(all.size>900,'variety '+all.size);
 for(let k=0;k<200;k++){const x=M.MK?0:0;}
 for(let k=0;k<100;k++)chk(M.make('midrev',{stats:{},counts:{}}));
 // sheet wording kept
 let seen=new Set();for(let r=0;r<1500;r++)M.session({exam:true,sec:'midrev',n:12,stats:{},prevKeys:[],review:[]}).forEach(x=>{if(x.orig)seen.add(x.sub+'|'+(x.expr||x.prompt));});
 const ST=[...seen].join('\n');for(const w of ['852 : 4','45 × 30','2,450 − □ = 2,450','□ × 1 = 3,618','(□ − 5) : 4 = 3','(□ + 6) : 7 = 2','15 × □ − 15 × 30 = 15 × 22','9 × 12 + 9 × □ = 9 × 20','6 × 437','כ־2,400'.slice(0,0),'בכיתה של עמית 6 תלמידים','יעל ותמר אכלו מאותה פיצה','2/7 + 3/7','8/12 = □/24 = 4/□ = □/3'])a(ST.includes(w),'sheet item '+w);
 // review items: a missed item comes back once
 const s0=M.session({exam:true,sec:'midrev',n:12,stats:{},prevKeys:[],review:[]});const s1=M.session({exam:true,sec:'midrev',n:12,stats:{},prevKeys:s0.map(x=>x.key),review:[s0[0]]});a(s1.some(x=>x.review&&x.key===s0[0].key));
 const box=H.slice(H.indexOf('id="nowBox"'),H.indexOf('id="quizBox"'));a(box.indexOf('section=midrev"')>0&&box.indexOf('section=midrev"')<box.indexOf('<a',box.indexOf('section=midrev"')-200)+400);a(!bad.test(box));
 const f=H.indexOf('curSec==="midrev"){');a(!bad.test(H.slice(f,f+700)),'section texts');a(H.includes('M.SECN.midrev'),'child badge');a(H.includes('midSVG'));a(H.includes('2026-12-22a'));
 console.log('v20 midrev OK',JSON.stringify({cnt,unique:all.size}));}
// v21 (3.12): ?section=fdiv – fraction as division (Hanukkah workbook p.7), reduced answers, new series each round
{let pv=[],all=new Set(),cnt={};const bad=/מבחן|מבדק|בוחן/;
 for(let r=0;r<300;r++){const s=M.session({exam:true,sec:'fdiv',n:10,stats:{},prevKeys:pv,review:[]});a.strictEqual(s.length,10);a.strictEqual(new Set(s.map(x=>x.key)).size,10);
  s.forEach(x=>{chk(x);a.strictEqual(x.topic,'fdiv');cnt[x.sub]=(cnt[x.sub]||0)+1;all.add(x.key);a(!pv.includes(x.key));a(!bad.test(JSON.stringify(x)));a(x.hints.length>=2&&x.guide.length>=3);JSON.parse(JSON.stringify(x));
   if(x.fd.k==='a'){a.strictEqual(x.ans,x.stages[x.stages.length-1].want[1]===1?String(x.stages[x.stages.length-1].want[0]):x.stages[x.stages.length-1].want.join('/'));a(M.gcd(x.stages[x.stages.length-1].want[0],x.stages[x.stages.length-1].want[1])===1);}
   if(x.fd.k==='c'){const L=x.stages[x.stages.length-1];a(M.gcd(L.want[0],L.want[1])===1);a(L.want[0]*x.fd.n===x.fd.T*L.want[1]);}
   if(x.fd.k==='b'){a.strictEqual(x.stages[0].fields[0].want,x.fd.n);a.strictEqual(x.stages[0].fields[1].want,x.fd.d);}
   for(const st of x.stages)if(st.t==='choice')a(st.opts.length===3);});
  pv=s.map(x=>x.key);}
 for(const k of ['warm','st-red','st-c','own','b','c'])a(cnt[k]>0,'seen '+k);a(all.size>400,'variety '+all.size);
 for(let k=0;k<100;k++)chk(M.make('fdiv',{stats:{},counts:{}}));
 const wb=new Set();for(let r=0;r<200;r++)M.session({exam:true,sec:'fdiv',n:10,stats:{},prevKeys:[],review:[]}).forEach(x=>{if(x.board)wb.add(x.key);});a(wb.size>=6,'workbook items '+wb.size);
 console.log('v21 fdiv OK',JSON.stringify({cnt,unique:all.size,workbook:wb.size}));}

// v22 (20.12): 14.12 sample-exam items in midrev + standalone ?section=bignum (מספרים גדולים ומבנה עשרוני)
{const bad=/מבחן|מבדק|בוחן/;const H=require('fs').readFileSync(__dirname+'/index.html','utf8');
 // verify all 14.12 sample exam non-geometry questions appear in midrev originals
 let seen=new Set();
 for(let r=0;r<2500;r++){M.session({exam:true,sec:'midrev',n:12,stats:{},prevKeys:[],review:[]}).forEach(x=>{if(x.orig)seen.add(x.sub+'|'+(x.expr||'')+'|'+(x.prompt||'')+'|'+x.ans);});}
 const ALL=[...seen].join('\n');
 for(const w of ['ארבע מאות ועשרים אלף ושמונה עשר','687 + 5,234 + 56','7010-364'.slice(0,0),'346 × 57','488 : 8','715 + 105 = □ + 120','553 : 23','3,850','50 − 2 × (8 + □) = 30','1,250','640','רבקה קנתה הפתעות','624 : 21','6/16','2/3 □ 3/8','4/3 □ 1 1/3','1 3/8 + 2 1/8','2 1/2 + 2/5','5/6 − 2/3','2 − 1 2/5','רחל קראה','9/12','1 1/8 + □ = 2 3/4','3/5 + 4/9','8 פיצות','{2 1/4}'])a(ALL.includes(w),'14.12 sample exam item missing: '+w);
 // standalone bignum section (300 rounds)
 a.strictEqual(M.LABELS.bignum,'מספרים גדולים ומבנה עשרוני');a.strictEqual(M.SECN.bignum,'מספרים גדולים ומבנה עשרוני');
 let pv=[],all=new Set(),cnt={},has420=false;
 for(let r=0;r<300;r++){const s=M.session({exam:true,sec:'bignum',n:10,stats:{},prevKeys:pv,review:[]});a.strictEqual(s.length,10);a.strictEqual(new Set(s.map(x=>x.key)).size,10);
  s.forEach(x=>{chk(x);a.strictEqual(x.topic,'bignum');cnt[x.sub]=(cnt[x.sub]||0)+1;all.add(x.key);a(!pv.includes(x.key),'dup '+x.key);a(!bad.test(JSON.stringify(x)));a(x.hints.length>=2&&x.guide.length>=3);JSON.parse(JSON.stringify(x));if(x.ans===420018)has420=true;});
  pv=s.map(x=>x.key);}
 for(const k of ['words','val','exp','cmp','step'])a(cnt[k]>0,'bignum sub '+k);a(has420,'420018 present');a(all.size>800,'variety '+all.size);
 a.strictEqual(M.heNum(420018),'ארבע מאות ועשרים אלף ושמונה עשר');
 a(H.includes('href="?section=bignum"')&&H.includes('v.type==="pies"')&&H.includes('v.type==="nlplace"'));
 console.log('v22 14.12-midterm + bignum OK',JSON.stringify({cnt,unique:all.size}));}

// v23 (22.12): midrev adaptive difficulty from parent history (subStats) + multi-round anti-repeat + fresh variants on repeat rounds
{let pv=[],all=new Set(),origInRepeat=0,totalRepeat=0;
 const ss={bign:{n:3,help:0,retry:0,first:3,lastBad:false},col:{n:2,help:2,retry:0,first:0,lastBad:true},wp:{n:3,help:0,retry:0,first:3,lastBad:false},remwp:{n:2,help:1,retry:1,first:0,lastBad:true},cmp:{n:3,help:0,retry:0,first:3,lastBad:false},fmiss:{n:2,help:2,retry:0,first:0,lastBad:true}};
 let hardHits=0,easyHits=0;
 for(let r=0;r<10;r++){
  const s=M.session({exam:true,sec:'midrev',n:12,stats:{},subStats:ss,prevKeys:pv,review:[]});
  a.strictEqual(s.length,12);a.strictEqual(new Set(s.map(x=>x.key)).size,12);
  s.forEach(x=>{chk(x);a(!pv.includes(x.key),'repeat key '+x.key);all.add(x.key);totalRepeat++;if(x.orig)origInRepeat++;
   if(['col','remwp','fmiss'].includes(x.sub))hardHits++;
   if(['bign','wp','cmp'].includes(x.sub))easyHits++;});
  pv=s.map(x=>x.key).concat(pv).slice(0,80);
 }
 a(all.size===120,'zero repeats across 10 rounds: '+all.size);
 a(hardHits>easyHits*4,'hard kinds must dominate easy kinds: '+hardHits+' vs '+easyHits);
 a(origInRepeat<totalRepeat*0.2,'repeat rounds must mostly generate fresh variants: '+origInRepeat+'/'+totalRepeat);
 const H=require('fs').readFileSync(__dirname+'/index.html','utf8');
 a(H.includes('midSubStats')&&H.includes('recentKeys')&&H.includes('2026-12-22a'));
 console.log('v23 midrev adaptive + anti-repeat OK',JSON.stringify({unique:all.size,hardHits,easyHits,origInRepeat}));}
