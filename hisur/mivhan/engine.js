(function(root){
var S=(typeof module!=="undefined")?require("../seder/engine.js"):root.Seder;
var R=function(a,b){return a+Math.floor(Math.random()*(b-a+1));};
var P=function(a){return a[Math.floor(Math.random()*a.length)];};
var fmt=S.fmt;
var TOPICS=["nl","word","seder","col","miss","mul","fpic","fnl","fcmp","fword","fops","geo","chart","fexp","wmin","comp1","ineq","zero1","round","poly","terms","divis","prime","mixf","mixadd","mixsub","fracqty","fracword","fracsub","fcmpst","midrev","fdiv","bignum"];
var LABELS={nl:"ישר המספרים",word:"שאלות מילוליות",seder:"סדר פעולות",col:"חיבור וחיסור במאונך",miss:"מספר חסר",mul:"כפל דו־ספרתי",fpic:"שברים בציור ובמילים",fnl:"שברים על ישר",fcmp:"השוואת שברים",fword:"שאלות עם שברים",fops:"חיבור וחיסור שברים",geo:"צלעות מקבילות וסמוכות",chart:"דיאגרמות",fexp:"הרחבה וצמצום שברים",wmin:"שלם פחות שבר",comp1:"השלמה לשלם",ineq:"אי־שוויונות (גדול, קטן, שווה)",zero1:"תכונות האפס והאחד",round:"כפל מספרים עגולים",poly:"מצולעים ואלכסונים",terms:"סכום, הפרש, מכפלה, מנה",divis:"סימני התחלקות",prime:"מספרים ראשוניים ופריקים",mixf:"שבר מדומה ↔ מספר מעורב",mixadd:"חיבור מספרים מעורבים",mixsub:"חיסור מספרים מעורבים",fracqty:"חלק מכמות",fracword:"שאלות סיפור עם שברים",fracsub:"חיסור שברים",fcmpst:"השוואת שברים – דרכים להשוואה",midrev:"חזרה למבחן המחצית",fdiv:"שבר כמנת חילוק",bignum:"מספרים גדולים ומבנה עשרוני"};
var HINTS={
 nl:["כמה קפיצות יש בין שני המספרים הכתובים? חלקי כדי לגלות כמה שווה כל קפיצה.","התחילי מהמספר הכתוב הקרוב, וספרי קפיצות עד הנקודה."],
 word:["סמני את המספרים ואת המילה שקובעת איזו פעולה לעשות.","כתבי את החישוב הראשון בתיבת הביניים. האם התשובה הגיונית?"],
 seder:["זכרי: קודם סוגריים, אחר כך כפל וחילוק, בסוף חיבור וחיסור.","כתבי את התוצאה של הפעולה הראשונה בתיבת הביניים, ואז המשיכי."],
 col:["התחילי מעמודת האחדות – הכי ימינה.","בדקי כל עמודה: בחיבור – אם יצא 10 או יותר מעבירים 1 הלאה; בחיסור – אם הספרה למעלה קטנה, פורטים מהשכנה."],
 mul:["חשבי כל שורה בנפרד, ובסוף חברי.","בדקי כל שורה שוב."],
 fpic:["ספרי כמה חלקים יש בכל הצורה – זה המכנה. כמה צבועים – זה המונה.","המכנה למטה, המונה למעלה."],
 fnl:["לכמה חלקים שווים מחולק כל שלם (מ־0 עד 1)? זה המכנה.","ספרי את הקפיצות מ־0 ועד החץ."],
 fcmp:["אם המכנה שווה – משווים מונים. אם המונה שווה – מכנה קטן יותר = חלק גדול יותר.","נסי להשוות כל שבר לחצי או לשלם."],
 fword:["מצאי קודם כמה זה חלק אחד (חלקי במכנה).","בשבר עם אותו מכנה – מחברים או מחסרים רק את המונים."],
 fops:["אם המכנים שונים – קודם מוצאים מכנה משותף וממירים. אחר כך מחברים או מחסרים רק את המונים.","בדקי: המכנה המשותף נכון? ההמרה נכונה? ובסוף – צמצמת את השבר עד הסוף?"],
 geo:["צלעות מקבילות לא נפגשות לעולם, גם אם ממשיכים אותן.","צלעות סמוכות נוגעות זו בזו בקודקוד משותף."],
 chart:["קראי את הכותרת ואת המקרא לפני שמתחילות.","עקבי עם האצבע מראש העמודה אל המספרים בצד."],
 fexp:["הרחבה: כופלים מונה ומכנה באותו מספר. צמצום: מחלקים את שניהם באותו מספר.","בדקי: עשית אותו דבר למעלה ולמטה?"],
 wmin:["מפרקים שלם אחד לשבר עם אותו מכנה.","בדקי: כמה שלמים נשארו? וכמה חלקים?"],
 comp1:["שלם = כל החלקים (מונה שווה למכנה).","בדקי: כמה חלקים חסרים עד המכנה?"],
 ineq:["חשבי או השווי כל צד לבד.","< קטן מ, > גדול מ. הפה של הסימן פתוח לצד הגדול."],
 zero1:["כפל ב־0 = 0. כפל או חילוק ב־1 – המספר לא משתנה.","אסור לחלק ב־0!"],
 round:["מסתירים את האפסים, כופלים, ומחזירים את כל האפסים.","ספרי שוב את האפסים."],
 poly:["אלכסון מחבר קודקודים שאינם שכנים.","ספרי בציור."],
 terms:["סכום – חיבור, הפרש – חיסור, מכפלה – כפל, מנה – חילוק.","בדקי את החישוב."],
 divis:["השתמשי בכלל ההתחלקות – אין צורך לחלק עד הסוף.","בדקי שוב: ספרת האחדות? סכום הספרות?"],
 prime:["ראשוני = רק 2 מחלקים: 1 והמספר עצמו.","נסי לחלק ב־2, 3, 5, 7."],
 midrev:["חשבי לאט, צעד אחר צעד – ואפשר לכתוב את דרך הפתרון על דף.","בדקי שוב את החישוב, ואם צריך – חשבי בדרך אחרת."],
 bignum:["חלקי את המספר לשלשות מימין לשמאל: יחידות, אלפים, מיליונים.","בדקי כל ספרה ומיקומה – ושימי לב לאפסים במקומות הריקים."],
 fdiv:["חילוק אפשר לכתוב כשבר: המספר שמחלקים הוא המונה, והמספר שמחלקים בו הוא המכנה.","קו השבר הוא סימן חילוק. ובסוף – בודקות אם אפשר לצמצם."],
 fcmpst:["בדקי מה זהה בשני השברים, או השווי לחצי או לשלם – ואם לא, מכנה משותף.","איזה כלל מהלוח מתאים כאן? מכנים זהים? מונים זהים? השוואה לחצי? השוואה לשלם? הכי קרוב לשלם? או מכנה משותף?"],
 fracqty:["קודם מחלקות את הכמות במכנה – כך יודעות כמה שווה חלק אחד.","ואז כופלות במונה: כמה חלקים לוקחים?"],
 fracword:["קראי לאט: מה שואלים? אילו מספרים יש בסיפור?","חלק מכמות: מחלקות במכנה וכופלות במונה. שברים: מכנה משותף, ובסוף מצמצמים."],
 fracsub:["מוצאות מכנה משותף ומרחיבות את שני השברים.","מחסירות רק את המונים – ובסוף מצמצמות."],
 mixsub:["בודקות אם השבר הראשון מספיק. אם לא – פורטים שלם אחד (שלם = שבר שהמונה שווה למכנה) ומוסיפים למונה. אם המכנים שונים – קודם מכנה משותף.","לפי הלוח: מכנה משותף והרחבה (אם צריך), פריטה אם צריך, מחסירות שלמים ומונים, ובסוף מצמצמות."],
 mixadd:["מחברים קודם את השלמים, ואחר כך את השברים (עם מכנה משותף).","יצא שבר של 1 או יותר? מוציאים ממנו שלם ומוסיפים לשלמים. ובסוף – מצמצמים."],
 mixf:["שבר מדומה ← מעורב: כמה פעמים המכנה נכנס במונה? אלה השלמים. מה שנשאר – המונה החדש.","מעורב ← שבר מדומה: כופלים את השלמים במכנה ומוסיפים את המונה. המכנה לא משתנה."],
 miss:["נסי להציב את המספר שלך ובדקי אם יוצא נכון.","איזו פעולה הפוכה תעזור למצוא את המספר החסר?"]};
// ---- number line
var STEPS=[100,500,1000,2000,5000,10000,20000,25000,50000,100000,250000];
function mkNL(){var st=P(STEPS),n=10,top=st>=100000?1000000:st>=10000?900000:200000,start=R(0,Math.max(0,Math.floor((top-n*st)/(st*n))))*st*n;var mark=R(1,n-1);if(mark===5)mark=4;var mode=Math.random()<.5?"read":"place";
 var nl={start:start,step:st,n:n,mark:mark,mode:mode,mid:mode==="read"&&Math.random()<.5};
 var v=start+mark*st;
 return {topic:"nl",sub:mode,prompt:mode==="read"?"איזה מספר מסומן בחץ על הישר?":"געי בשנתה שבה נמצא המספר:",expr:mode==="place"?fmt(v):"",nl:nl,ans:mode==="read"?v:mark,key:"nl"+mode+start+"/"+st+"/"+mark};}
// ---- word problems
var W1=[
 function(){var a=R(120,900),b=R(50,500);return ["בספרייה היו "+fmt(a)+" ספרים. הגיעו עוד "+fmt(b)+" ספרים. כמה ספרים יש עכשיו?",a+"+"+b];},
 function(){var a=R(200,999),b=R(40,a-10);return ["בקופה של הכיתה היו "+fmt(a)+" ₪. קנו מתנה ב־"+fmt(b)+" ₪. כמה כסף נשאר?",a+"-"+b];},
 function(){var a=R(6,12),b=R(3,9);return ["בכל קופסה יש "+a+" עפרונות. יש "+b+" קופסאות. כמה עפרונות יש בסך הכול?",a+"*"+b];},
 function(){var a=R(12,30),b=R(11,25);return ["באולם יש "+a+" שורות, ובכל שורה "+b+" כיסאות. כמה כיסאות יש באולם?",a+"*"+b];},
 function(){var a=R(20000,90000),b=R(1000,a-1000);return ["בעיר גרו "+fmt(a)+" תושבים. "+fmt(b)+" עברו לגור בעיר אחרת. כמה תושבים נשארו?",a+"-"+b];},
 function(){var a=R(10000,500000),b=R(10000,400000);return ["בשבוע הראשון ביקרו במוזיאון "+fmt(a)+" אנשים, ובשבוע השני "+fmt(b)+". כמה מבקרים היו בשני השבועות?",a+"+"+b];}];
var W2=[
 function(){var a=R(2,6),p=R(4,15),c=R(5,30);return ["אמיליה קנתה "+a+" מחברות ב־"+p+" ₪ כל אחת, וגם קלמר ב־"+c+" ₪. כמה שילמה בסך הכול?",a+"*"+p+"+"+c];},
 function(){var a=R(2,5),p=R(20,45),m=a*p+R(5,80);return ["לאבא היו "+m+" ₪. הוא קנה "+a+" כרטיסים לסרט ב־"+p+" ₪ כל אחד. כמה כסף נשאר לו?",m+"-"+a+"*"+p];},
 function(){var b=R(30,200),c=R(30,200),a=b+c+R(10,500);return ["בחנות היו "+a+" כדורים. בבוקר נמכרו "+b+" ובערב "+c+". כמה כדורים נשארו?",a+"-"+b+"-"+c];},
 function(){var s=R(40,55),k=R(2,5),e=R(3,25);return ["בכל אוטובוס יש "+s+" ילדים. לטיול יצאו "+k+" אוטובוסים מלאים, ועוד "+e+" ילדים נסעו במכוניות. כמה ילדים יצאו לטיול?",s+"*"+k+"+"+e];},
 function(){var r=R(4,12),t=R(6,15),d=R(2,r*t-5);return ["בפרדס יש "+r+" שורות, ובכל שורה "+t+" עצים. "+d+" עצים נעקרו בסערה. כמה עצים נשארו?",r+"*"+t+"-"+d];},
 function(){var a=R(1000,9000),b=R(1000,9000),c=R(500,a+b-100);return ["במפעל ייצרו "+fmt(a)+" בקבוקים ביום ראשון ו־"+fmt(b)+" ביום שני. "+fmt(c)+" בקבוקים נשלחו לחנויות. כמה בקבוקים נשארו במפעל?","("+a+"+"+b+")-"+c];}];
function mkWord(){var two=Math.random()<.55,t=P(two?W2:W1)();var s=S.solve(S.tok(t[1]));if(!s)return null;
 return {topic:"word",sub:two?"w2":"w1",prompt:t[0],expr:"",eq:S.show(S.tok(t[1])),ans:s.ans,steps:s.steps.map(function(x){return S.show(x.expr);}),stepBoxes:two?2:1,key:"w"+t[1]};}
// ---- order of operations (seder generators)
function mkSeder(){var lv=P([1,2,3,8,4,5,9,2,3]);var e=S.mkExpr(lv);if(!e)return null;
 return {topic:"seder",sub:"s"+lv,prompt:"כמה יוצא?",expr:e.display,ans:e.ans,steps:e.steps.map(function(x){return S.show(x.expr);}),stepBoxes:e.steps.length>1?2:0,key:"s"+e.key};}
// ---- vertical add/sub
function mkCol(){var add=Math.random()<.5,dA=R(3,6),a,b;
 if(add){a=R(Math.pow(10,dA-1),Math.pow(10,dA)-1);b=R(Math.pow(10,R(2,dA)-1),Math.pow(10,dA)-1);if(a+b>=10000000)return null;}
 else{a=R(Math.pow(10,dA-1)*2,Math.pow(10,dA)-1);b=R(Math.pow(10,R(2,dA)-1),a-1);}
 var ans=add?a+b:a-b;if(ans<0)return null;
 return {topic:"col",sub:add?"add":"sub",prompt:add?"פתרי בחיבור במאונך:":"פתרי בחיסור במאונך:",col:{a:a,b:b,op:add?"+":"−"},ans:ans,steps:[],key:"c"+a+(add?"+":"-")+b};}
// ---- missing number
function mkMiss(){if(Math.random()<.5){var m=S.mkMissing();if(!m)return null;return {topic:"miss",sub:"mp",prompt:"איזה מספר חסר?",expr:m.display,ans:m.ans,steps:[m.full],key:"m"+m.key};}
 var k=R(0,3),a,b,x,disp;
 if(k===0){x=R(100,90000);a=R(100,90000);disp=fmt(a)+" + __ = "+fmt(a+x);}
 else if(k===1){a=R(1000,90000);x=R(100,a-1);disp=fmt(a)+" − __ = "+fmt(a-x);}
 else if(k===2){a=R(2,9);x=R(2,99);disp=a+" × __ = "+fmt(a*x);}
 else {x=R(500,90000);b=R(100,x-1);disp="__ − "+fmt(b)+" = "+fmt(x-b);}
 return {topic:"miss",sub:"m"+k,prompt:"איזה מספר חסר?",expr:disp,ans:x,steps:[disp.replace("__",fmt(x))],key:"m"+disp};}

// ======== v2 topics ========
function gcd(a,b){return b?gcd(b,a%b):a;}
var DN={2:["חצי","חצאים",1],3:["שליש","שלישים",1],4:["רבע","רבעים",1],5:["חמישית","חמישיות",0],6:["שישית","שישיות",0],8:["שמינית","שמיניות",0],10:["עשירית","עשיריות",0]};
var NM=["","","שני","שלושה","ארבעה","חמישה","שישה","שבעה","שמונה","תשעה"],NF=["","","שתי","שלוש","ארבע","חמש","שש","שבע","שמונה","תשע"];
function words(n,d){var x=DN[d];if(n===1)return x[0];return (x[2]?NM:NF)[n]+" "+x[1];}
function fr(n,d){return n+"/"+d;}
// reduction (Orly 15.11: final answers must be fully reduced)
function redF(n,d){var g=gcd(n,d)||1;return [n/g,d/g];}
function frR(w){return w[1]===1?String(w[0]):fr(w[0],w[1]);}
var RED_G="בסוף מצמצמות: מחלקות את המונה ואת המכנה באותו מספר, עד שאי אפשר לצמצם יותר.",RED_W="המונה מתחלק במכנה? אז התשובה היא מספר שלם.",RED_C="בסוף בודקות: אפשר לצמצם? (מספר שמחלק גם את המונה וגם את המכנה)";
function redGuide(raw){if(!raw)return [];if(raw[0]%raw[1]===0)return [RED_G,RED_W];return gcd(raw[0],raw[1])>1?[RED_G]:[RED_C];}
// judge a stage that requires a reduced answer: "ok" | "unred" | "unwhole" | "unmix" | "no"
function judgeRed(st,v){
 if(st.t==="frac"){var n=v[0],d=v[1];if(!(d>0)||n*st.want[1]!==d*st.want[0])return "no";if(d===1||gcd(n,d)===1)return "ok";return st.want[1]===1?"unwhole":"unred";}
 var W=v[0],m=v[1],dd=v[2],f=st.fields,tw=f[0].want,tn=f[1].want,td=f[2].want;if(!(dd>0))return "no";
 if((W*dd+m)*td!==(tw*td+tn)*dd)return "no";if(m>=dd)return "unmix";if(gcd(m,dd)!==1)return "unred";return "ok";}
function F(st){return st;} // stage passthrough
function numStage(ans,lab){return {t:"fields",fields:[{lab:lab||"",want:ans}]};}
// 2-digit x 2-digit (kefel-up logic)
function mkMul(){var a=R(12,99),b=R(12,99);if(a%10===0||b%10===0)return null;var t=Math.floor(b/10)*10,u=b%10,at=Math.floor(a/10)*10,au=a%10;
 return {topic:"mul",sub:"dd",prompt:"פתרי בשלבים:",expr:a+" × "+b+" =",ans:a*b,steps:[a+" × "+t+" = "+fmt(a*t),a+" × "+u+" = "+fmt(a*u),fmt(a*t)+" + "+fmt(a*u)+" = "+fmt(a*b)],
  stages:[{t:"fields",fields:[{lab:a+" × "+t+" =",want:a*t,hints:["חשבי "+a+" × "+(t/10)+" ואז הוסיפי 0 בסוף","בדקי שוב את השורה הראשונה."]},
   {lab:a+" × "+u+" =",want:a*u,hints:["פרקי: "+at+" × "+u+" ועוד "+au+" × "+u,"בדקי שוב את השורה השנייה."]},
   {lab:"סכום =",want:a*b,hints:["חברי את שתי השורות שלמעלה.","בדקי את החיבור, עמודה אחרי עמודה."]}]}],key:"x"+a+"*"+b};}
// fraction picture / words
function mkFpic(){var d=P([2,3,4,5,6,8,10]),n=R(1,d-1);
 if(Math.random()<.3)return {topic:"fpic",sub:"w2d",prompt:"כתבי במספרים: "+words(n,d),expr:"",ans:fr(n,d),stages:[{t:"frac",want:[n,d],exact:true}],key:"fw"+n+"/"+d};
 var shape=d<=8&&Math.random()<.5?"pie":"bar",sh=[];for(var i=0;i<d;i++)sh.push(i<n);if(shape==="bar"&&Math.random()<.5)sh.sort(function(){return Math.random()-.5;});
 var opts=[words(n,d)],cand=[[d-n,d],[n,d===10?8:d+1],[n+1<d?n+1:n-1,d]];
 cand.forEach(function(c){if(c[0]>=1&&c[0]<c[1]&&DN[c[1]]){var w=words(c[0],c[1]);if(opts.indexOf(w)<0)opts.push(w);}});
 while(opts.length<3){var dd=P([2,3,4,5,6,8,10]),nn=R(1,dd-1),w2=words(nn,dd);if(opts.indexOf(w2)<0)opts.push(w2);}
 var o=opts.slice().sort(function(){return Math.random()-.5;});
 return {topic:"fpic",sub:"pic",prompt:"איזה חלק מהצורה צבוע?",pic:{shape:shape,sh:sh},ans:fr(n,d),
  stages:[{t:"frac",want:[n,d],exact:true,q:"כתבי כשבר:"},{t:"choice",opts:o,ans:o.indexOf(words(n,d)),q:"ואיך קוראים לשבר הזה?"}],key:"fp"+shape+sh.map(Number).join("")};}
// fractions on number line
// several fractions on the same line (like Orly's sheet 11.11)
function mkFnlMulti(){var st=R(0,2),d,N,lab=null,u=1,j,cand=[],ks,m;
 if(st===2){d=P([2,3,4,5,5,6,4,3]);u=P([2,3,3]);N=u*d;if(N>18)return null;for(j=1;j<N;j++)if(j%d)cand.push(j);}
 else{d=P([5,6,8,10,12,12,8,6]);
  if(st===0)N=d;else{N=P([d-1,d-2,d-3,d+1,d+2,d+3]);if(N<5||N>18)return null;}
  var s=N>=8&&Math.random()<.6?P([2,3]):0,t,g;lab=[0];
  if(s){var top=st===0||Math.random()<.5?N:N-R(1,s);for(j=s;j<=top;j+=s)lab.push(j);}
  else{lab.push(st===0||Math.random()<.7?N:N-R(1,2));for(g=0;g<12&&lab.length<R(3,4);g++){t=R(2,N-2);if(lab.every(function(l){return Math.abs(l-t)>1;}))lab.push(t);}}
  if(st===0&&lab.indexOf(N)<0)lab.push(N);
  if(N>d&&lab.indexOf(d)<0&&Math.random()<.5)lab.push(d);
  lab=lab.filter(function(x,i,arr){return arr.indexOf(x)===i&&x<=N;}).sort(function(x,y){return x-y;});
  if(lab.length<2)return null;
  for(j=1;j<=N;j++)if(lab.indexOf(j)<0)cand.push(j);}
 if(cand.length<3)return null;m=Math.min(cand.length,R(4,6));ks=shuf(cand).slice(0,m);
 if(st===2&&ks.filter(function(k){return k>d;}).length<2)return null;
 var sorted=ks.slice().sort(function(a,b){return a-b;}),fl=ks.map(function(k){return fr(k,d);});
 var nl={u:u,d:d,mode:"multi",ks:ks};if(lab){nl.N=N;nl.lab=lab;}
 var H=lab?["השברים שבמקום הנכון נשארו ירוקים ✓. לשאר: הסתכלי על שני שברים שכתובים על הישר – כמה קפיצות ביניהם? כך תדעי כמה שווה כל קפיצה.","התחילי משבר כתוב שקרוב לשבר שלך, וספרי קפיצות קדימה או אחורה. שימי לב: הישר לא תמיד נגמר ב־1."]
  :["השברים שבמקום הנכון נשארו ירוקים ✓. לשאר: לכמה חלקים שווים מחולק כל שלם (מ־0 עד 1)? זה המכנה – כל קפיצה היא 1/"+d+".","שבר שהמונה שלו גדול מהמכנה נמצא אחרי 1. ספרי קפיצות מהשלם הכתוב הקרוב (1 = "+d+"/"+d+", 2 = "+(2*d)+"/"+d+")."];
 return {topic:"fnl",sub:"multi",prompt:"מקמי את כל השברים על הישר: געי בשבר ואז בשנתה שלו"+(lab?" (שימי לב לשברים שכתובים על הישר)":"")+".",expr:"",fnl:nl,ans:fl.join(", "),hints:H,
  stages:[{t:"mtick",ks:ks,d:d}],key:"fnM"+d+"/"+N+"/"+(lab?lab.join(","):"w")+"/"+sorted.join(","),
  guide:["כל קפיצה בין שתי שנתות שכנות שווה 1/"+d+".","כדי למקם שבר סופרים קפיצות לפי המונה: מ־0, או משבר או שלם כתוב שקרוב אליו.","עברו יחד שבר אחרי שבר, ובדקו כל אחד בספירה."]};}
function mkFnl(){var r=Math.random();if(r<.25)return mkFnlMulti();r=Math.random();
 if(r<.3){var d=P([6,8,10,12,12]),N=Math.random()<.5?d:R(Math.max(4,d-4),d-1),lab=[0,N],c=R(1,2),j;for(j=0;j<c;j++){var t=R(2,N-2);if(lab.every(function(l){return Math.abs(l-t)>1;}))lab.push(t);}lab.sort(function(a,b){return a-b;});
  var free=[];for(j=1;j<N;j++)if(lab.indexOf(j)<0)free.push(j);if(!free.length)return null;var k=P(free),mode=Math.random()<.5?"read":"place",nl={u:1,d:d,k:k,mode:mode,N:N,lab:lab};
  return {topic:"fnl",sub:"lab"+mode,hints:["הסתכלי על שני שברים שכתובים על הישר: כמה קפיצות יש ביניהם? כך תדעי כמה שווה כל קפיצה.","התחילי משבר כתוב שקרוב ל"+(mode==="read"?"חץ":"מקום")+", וספרי קפיצות."],prompt:mode==="read"?"איזה שבר מסומן בחץ? (שימי לב לשברים שכתובים על הישר)":"געי בשנתה של השבר (שימי לב לשברים שכתובים על הישר):",expr:mode==="place"?fr(k,d):"",fnl:nl,ans:mode==="read"?fr(k,d):k,
   stages:[mode==="read"?{t:"frac",want:[k,d]}:{t:"tick",ans:k}],key:"fnL"+mode+d+"/"+N+"/"+lab.join(",")+"/"+k};}
 var u=P([1,1,2,2,3]),d=u===1?P([2,3,4,5,6,8,10,12]):u===2?P([2,3,4,5,6]):P([2,3,4,5]),N=u*d,k=R(1,N-1);if(u>1&&Math.random()<.6)k=R(d+1,N-1);if(k%d===0)k=k===1?2:k-1;if(k%d===0||k<1)return null;
 var mode=Math.random()<.5?"read":"place",nl={u:u,d:d,k:k,mode:mode};
 return {topic:"fnl",sub:mode,prompt:mode==="read"?"איזה שבר מסומן בחץ?":"געי בשנתה של השבר:",expr:mode==="place"?fr(k,d):"",fnl:nl,ans:mode==="read"?fr(k,d):k,
  stages:[mode==="read"?{t:"frac",want:[k,d]}:{t:"tick",ans:k}],key:"fn"+mode+u+"/"+d+"/"+k};}
// compare fractions
var REASONS=["אותו מכנה – משווים את המונים","אותו מונה – כשהמכנה קטן יותר, החלקים גדולים יותר","משווים לחצי","משווים לשלם"];
function mkFcmp(){var c=R(0,3),a,b,x,y;
 if(c===0){x=P([3,4,5,6,8,10]);a=R(1,x-1);b=R(1,x-1);if(Math.random()<.15)b=a;y=x;var A=[a,x],B=[b,x];}
 else if(c===1){var n=R(1,5);x=R(n+1,10);y=R(n+1,10);if(x===y)return null;A=[n,x];B=[n,y];}
 else if(c===2){var d1=P([4,5,6,8,10]),d2=P([3,4,5,6,8,10]);if(d1===d2)return null;var s=R(1,Math.ceil(d1/2)-1);var l=R(Math.floor(d2/2)+1,d2-1);if(s*2>=d1||l*2<=d2)return null;A=[s,d1];B=[l,d2];if(Math.random()<.5){var t=A;A=B;B=t;}}
 else{var d3=P([2,3,4,5,6]),d4=P([3,4,5,8]);A=[R(1,d3-1),d3];B=[R(d4+1,2*d4-1),d4];if(Math.random()<.5){var t2=A;A=B;B=t2;}}
 var v=A[0]*B[1]-B[0]*A[1],sym=v<0?0:v===0?1:2;
 return {topic:"fcmp",sub:"c"+c,prompt:"השווי בין השברים:",expr:fr(A[0],A[1])+" ? "+fr(B[0],B[1]),ans:["<","=",">"][sym],
  stages:[{t:"choice",opts:["<","=",">"],ans:sym,ltr:true,q:"בחרי סימן:"},{t:"choice",opts:REASONS,ans:c,q:"איך ידעת?"}],key:"fc"+A+"|"+B};}
// fraction word problems
var FW=[function(){var d=P([2,3,4,5]),n=R(1,d-1),T=d*R(3,8);return ["בכיתה יש "+T+" ילדים. {"+fr(n,d)+"} מהם הלכו לחוג ציור. כמה ילדים הלכו לחוג?",T*n/d];},
 function(){var d=P([2,4,5,10]),n=R(1,d-1),T=d*R(2,10);return ["לאמיליה יש "+T+" ₪. היא הוציאה {"+fr(n,d)+"} מהכסף על ספר. כמה שקלים עלה הספר?",T*n/d];},
 function(){var d=P([3,4,5,6]),n=R(1,d-1),T=d*R(3,7);return ["בטיול יש "+T+" ילדים. {"+fr(n,d)+"} מהם בנות. כמה בנים יש בטיול?",T-T*n/d];},
 function(){var d=P([4,5,6,8,10]),a=R(1,d-2),b=R(1,d-1-a);return ["אמיליה אכלה {"+fr(a,d)+"} מהפיצה, ואחיה אכל {"+fr(b,d)+"} מהפיצה. איזה חלק מהפיצה אכלו יחד?",[a+b,d]];},
 function(){var d=P([4,5,6,8,10]),a=R(2,d-1),b=R(1,a-1);return ["בבקבוק היו {"+fr(a,d)+"} ליטר מיץ. שתו {"+fr(b,d)+"} ליטר. כמה ליטר נשאר?",[a-b,d]];}];
function mkFword(){var t=P(FW)(),f=Array.isArray(t[1]),wr=f?redF(t[1][0],t[1][1]):null;
 return {topic:"fword",sub:f?"frac":"whole",prompt:t[0],expr:"",ans:f?frR(wr):t[1],stages:[f?{t:"frac",want:wr,whole:wr[1]===1,red:true}:numStage(t[1])],key:"fw"+t[0],raw:f?t[1]:undefined,
  guide:f?["באותו מכנה – מחברים או מחסרים רק את המונים. המכנה נשאר "+t[1][1]+"."].concat(redGuide(t[1])):undefined};}
function pairOk(p,a,b){return b>0&&a>=0&&a*b+p.n2*p.d1===p.T*p.d1*b;}
// add/sub fractions (worksheet 25.10): same denom, 1−x, missing to 1/2, related denoms, boxes
function lcm(a,b){return a/gcd(a,b)*b;}
function gd(a,b,op){var d=lcm(b[1],a[1]),G=["מוצאים מכנה משותף: "+d+"."],cv=[];[a,b].forEach(function(f){if(f[1]!==d)cv.push(fr(f[0],f[1])+" = "+fr(f[0]*d/f[1],d));});
 G.push(cv.length?"ממירים: "+cv.join(" , "):"המכנים כבר שווים – לא צריך להמיר.");G.push("עכשיו "+(op==="+"?"מחברים":"מחסרים")+" רק את המונים. המכנה נשאר "+d+".");G.push("בודקות: מציבות את התשובה בתרגיל ורואות שזה מסתדר.");return G;}
function mkFops(){var k=P([0,0,1,2,2,3,3,3,4,5,6,7,7,7]),d,a,b,e,x,want,st,sub,pr="כמה יוצא?",G,T,L,ans0;
 if(k===0){d=R(3,12);var add=Math.random()<.55;if(add){a=R(1,d-1);b=R(1,d-a);}else{a=R(2,d);b=R(1,a-1);}
  sub=add?"same+":"same-";e=fr(a,d)+(add?" + ":" − ")+fr(b,d)+" =";want=[add?a+b:a-b,d];G=gd([a,d],[b,d],add?"+":"-");}
 else if(k===1){d=R(3,12);a=R(1,d-1);sub="whole";e="1 − "+fr(a,d)+" =";want=[d-a,d];G=["כותבות את 1 כשבר עם אותו מכנה: 1 = "+fr(d,d)+".","עכשיו מחסרים את המונים. המכנה נשאר "+d+".","בודקות: התשובה ועוד "+fr(a,d)+" צריך לתת 1."];}
 else if(k===2){T=P([1,1,2]);d=R(3,T===2?10:20);a=R(1,d-1);sub="to"+T;pr="מה חסר?";e=fr(a,d)+" + __ = "+T;want=[T*d-a,d];
  G=["כותבות את "+T+" כשבר עם המכנה "+d+": "+T+" = "+fr(T*d,d)+".","כמה חסר במונה מ־"+a+" עד "+T*d+"?","בודקות: "+fr(a,d)+" ועוד התשובה צריך לתת "+T+"."];}
 else if(k===3){var s=R(2,10),m=P([2,2,3,4]);L=s*m;if(L>20)return null;var A=[R(1,s-1),s],B=[R(1,L-1),L];if(Math.random()<.5){var t=A;A=B;B=t;}
  var op=Math.random()<.7?"+":"-";x=A[0]*L/A[1]+(op==="+"?1:-1)*B[0]*L/B[1];if(x<=0)return null;sub="diff"+op;e=fr(A[0],A[1])+(op==="+"?" + ":" − ")+fr(B[0],B[1])+" =";want=[x,L];G=gd(A,B,op);}
 else if(k===7){var d1=R(2,12),d2=R(2,12);if(d1===d2||d1%d2===0||d2%d1===0)return null;var L7=lcm(d1,d2);if(L7>30)return null;var A7=[R(1,d1-1),d1],B7=[R(1,d2-1),d2];if(gcd(A7[0],d1)!==1||gcd(B7[0],d2)!==1)return null;
  var op7=Math.random()<.65?"+":"-";if(op7==="-"&&A7[0]*d2<B7[0]*d1){var t7=A7;A7=B7;B7=t7;}x=A7[0]*L7/A7[1]+(op7==="+"?1:-1)*B7[0]*L7/B7[1];if(x<=0)return null;L=L7;
  sub="unrel"+op7;e=fr(A7[0],A7[1])+(op7==="+"?" + ":" − ")+fr(B7[0],B7[1])+" =";want=[x,L7];G=gd(A7,B7,op7);}
 else if(k===4){var s2=R(2,6),m2=P([2,3,4]),L2=s2*m2;if(L2>20)return null;
  if(Math.random()<.6){a=R(1,s2-1);x=L2-a*m2;sub="boxn";pr="איזה מספר חסר בריבוע?";e=fr(a,s2)+" + □/"+L2+" = 1";G=["כדי לחבר צריך מכנה משותף: "+L2+".","ממירים: "+fr(a,s2)+" = "+fr(a*m2,L2)+" , ו־1 = "+fr(L2,L2)+".","כמה חסר במונה עד "+L2+"?"];}
  else{b=R(1,L2-1);x=L2-b;sub="boxm";pr="איזה מספר חסר בריבוע?";e="1 − □/"+L2+" = "+fr(b,L2);G=["כותבות את 1 כשבר: 1 = "+fr(L2,L2)+".","כמה צריך להוריד מ־"+L2+" כדי שיישאר "+b+"?","בודקות: מציבות ובודקות שזה מסתדר."];}
  st={t:"fields",fields:[{lab:"□ =",want:x}]};want=null;}
 else if(k===5){d=R(3,12);a=R(1,d-2);b=R(1,d-a);sub="minuend";pr="מה חסר?";e="__ − "+fr(a,d)+" = "+fr(b,d);want=[a+b,d];G=["חיסור הפוך: מחברים את מה שהורידו לתוצאה.",fr(b,d)+" + "+fr(a,d)+" – המכנה נשאר "+d+", מחברים את המונים.","בודקות: מהתשובה מורידים "+fr(a,d)+" – יוצא "+fr(b,d)+"?"];}
 else{d=R(4,12);b=R(1,d-1);sub="pair";pr="השלימי את שני הריבועים:";e="□/"+d+" + "+b+"/□ = 1";
  st={t:"fields",pair:{d1:d,n2:b,T:1},fields:[{lab:"□/"+d+" ←",want:d-b},{lab:b+"/□ ←",want:d}]};want=null;
  G=["רמז: נסי לבחור לשבר השני את אותו מכנה – "+d+".","1 = "+fr(d,d)+". כמה חסר ל־"+b+" כדי להגיע ל־"+d+"?","בודקות: מחברים את שני השברים – יוצא 1?"];}
 var raw=null;
 if(!st&&/^(diff|unrel)/.test(sub)&&want[0]>want[1]&&want[0]%want[1]){var Wm=Math.floor(want[0]/want[1]),Rm=want[0]%want[1],rr=redF(Rm,want[1]);raw=[Rm,want[1]];pr="כמה יוצא? כתבי את התשובה כמספר מעורב:";
  st={t:"fields",mixed:true,red:true,fields:[{lab:"שלמים",want:Wm,hints:["יצא יותר משלם? "+want[1]+"/"+want[1]+" = 1 שלם.","בדקי: כמה שלמים יש בתשובה?"]},{lab:"מונה",want:rr[0],hints:["קודם מוצאים מכנה משותף. אחר כך מחברים את המונים ומוציאים את השלמים.","בדקי את החיבור של המונים, ומה נשאר אחרי שהוצאת שלם."]},{lab:"מכנה",want:rr[1],hints:["המכנה של התשובה: המכנה המשותף – ואחרי צמצום, אם אפשר.","בדקי שצמצמת את השבר עד הסוף."]}]};
  ans0=Wm+" "+fr(rr[0],rr[1]);G=G.concat(["יצא שבר גדול משלם? מוציאים ממנו שלמים: כל "+fr(want[1],want[1])+" הוא שלם אחד."]).concat(redGuide(raw));}
 if(!st){raw=want;var wr=redF(want[0],want[1]);st={t:"frac",want:wr,whole:true,red:true};ans0=frR(wr);G=(G||[]).concat(redGuide(raw));}
 if(!G)G=gd([1,2],[1,2],"+");
 return {topic:"fops",sub:sub,prompt:pr,expr:e,ans:ans0||(want?fr(want[0],want[1]):st.fields.map(function(f){return f.want;}).join(",")),stages:[st],guide:G,key:"fo"+e,fv:want||undefined,raw:raw||undefined};}
// geometry: parallel / adjacent sides
var SHAPES=[["מלבן",[[60,40],[300,40],[300,170],[60,170]]],["מקבילית",[[100,40],[320,40],[260,170],[40,170]]],["טרפז",[[110,40],[250,40],[320,170],[40,170]]],
 ["טרפז ישר־זווית",[[60,40],[220,40],[320,170],[60,170]]],["מרובע",[[90,30],[290,70],[320,170],[50,150]]],["משושה",[[120,30],[240,30],[300,105],[240,180],[120,180],[60,105]]]];
var HL=["א","ב","ג","ד","ה","ו"];
function mkGeo(){var sh=P(SHAPES),pts=sh[1],k=pts.length,names=[],i;for(i=0;i<k;i++)names.push(HL[i]+HL[(i+1)%k]);
 var s=R(0,k-1),mode=Math.random()<.5?"par":"adj",ans=[];
 var vec=function(j){return [pts[(j+1)%k][0]-pts[j][0],pts[(j+1)%k][1]-pts[j][1]];};
 for(i=0;i<k;i++){if(i===s)continue;if(mode==="adj"){if(i===(s+1)%k||i===(s+k-1)%k)ans.push(i);}else{var a=vec(s),b=vec(i);if(Math.abs(a[0]*b[1]-a[1]*b[0])<1e-6)ans.push(i);}}
 var opts=[],map=[];for(i=0;i<k;i++)if(i!==s){opts.push(names[i]);map.push(i);}
 if(mode==="par")opts.push("אין צלע מקבילה");
 var ansIdx=ans.map(function(x){return map.indexOf(x);});if(mode==="par"&&!ans.length)ansIdx=[opts.length-1];
 return {topic:"geo",sub:mode,prompt:(mode==="par"?"סמני את כל הצלעות המקבילות לצלע ":"סמני את כל הצלעות הסמוכות לצלע ")+names[s]+" ("+sh[0]+")",geo:{pts:pts,labels:HL.slice(0,k),hl:s},ans:ansIdx.map(function(x){return opts[x];}).join(", "),
  stages:[{t:"multi",opts:opts,ans:ansIdx}],key:"g"+sh[0]+mode+s};}
// diagrams
var CATS=[["תפוח","בננה","תות","ענבים","אגס"],["כלב","חתול","ארנב","דג","תוכי"],["כדורגל","שחייה","ריקוד","ציור","שחמט"]];
var TITLES=["פירות שהילדים אוהבים","חיות מחמד בכיתה","חוגים של הילדים"];
function mkChart(){var ci=R(0,2),cats=CATS[ci].slice().sort(function(){return Math.random()-.5;}).slice(0,4),kind=Math.random()<.5?"bar":"pict",step=kind==="bar"?P([1,2,5,10]):P([2,5,10]),vals;
 vals=cats.map(function(){return step*R(1,kind==="bar"?9:6);});var mx=Math.max.apply(0,vals),mn=Math.min.apply(0,vals);
 if(vals.filter(function(v){return v===mx;}).length>1||vals.filter(function(v){return v===mn;}).length>1)return null;
 var q=R(0,4),i=R(0,3),j=(i+R(1,3))%4,st,txt;
 if(q===0){txt="כמה ילדים בחרו "+cats[i]+"?";st=numStage(vals[i]);}
 else if(q===1){txt="מה בחרו הכי הרבה ילדים?";st={t:"choice",opts:cats,ans:vals.indexOf(mx)};}
 else if(q===2){txt="מה בחרו הכי מעט ילדים?";st={t:"choice",opts:cats,ans:vals.indexOf(mn)};}
 else if(q===3){var hi=vals[i]>=vals[j]?i:j,lo=hi===i?j:i;if(vals[hi]===vals[lo])return null;txt="בכמה ילדים יותר בחרו "+cats[hi]+" מאשר "+cats[lo]+"?";st=numStage(vals[hi]-vals[lo]);}
 else{txt="כמה ילדים בחרו בסך הכול?";st=numStage(vals.reduce(function(a,b){return a+b;},0));}
 var ans=st.t==="choice"?cats[st.ans]:st.fields[0].want;
 return {topic:"chart",sub:kind+q,prompt:txt,chart:{kind:kind,cats:cats,vals:vals,step:step,title:TITLES[ci]},ans:ans,stages:[st],key:"ch"+kind+cats+vals+q+i+j};}
// ======== v3 topics (29.10) ========
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function choiceSt(opts,right,ltr){var o=shuf(opts);return {t:"choice",opts:o,ans:o.indexOf(right),ltr:!!ltr};}
// expand / reduce fractions (worksheet הרחבה וצמצום)
function mkFexp(){var k=R(0,4),q=R(2,12),p=R(1,q+2),m=R(2,8),e,st,pr,G;if(gcd(p,q)!==1)return null;
 if(k===0){pr="הרחיבי את השבר פי "+m+":";e=fr(p,q)+" =";st={t:"frac",want:[p*m,q*m],exact:true};G=["הרחבה: כופלים את המונה ואת המכנה באותו מספר – "+m+".",p+" × "+m+" = ? (המונה)",q+" × "+m+" = ? (המכנה)"];}
 else if(k===1){pr="צמצמי את השבר ב־"+m+":";e=fr(p*m,q*m)+" =";st={t:"frac",want:[p,q],exact:true};G=["צמצום: מחלקים את המונה ואת המכנה באותו מספר – "+m+".",(p*m)+" : "+m+" = ? (המונה)",(q*m)+" : "+m+" = ? (המכנה)"];}
 else if(k===2){var top=Math.random()<.5;pr="איזה מספר חסר כדי שהשברים יהיו שווים?";e=fr(p,q)+" = "+(top?"□/"+q*m:p*m+"/□");st=numStage(top?p*m:q*m);
  G=[top?"במכנה: "+q+" הפך ל־"+(q*m)+". בכמה כפלו?":"במונה: "+p+" הפך ל־"+(p*m)+". בכמה כפלו?","את אותו מספר כופלים גם "+(top?"במונה.":"במכנה."),"בודקות: הרחבה – כופלים למעלה ולמטה באותו מספר."];}
 else if(k===3){var a=R(2,5),b=R(2,5);if(a===b)return null;pr="חשבי בדרך חכמה: איזה מספר חסר?";e=fr(p*a,q*a)+" = □/"+q*b;st=numStage(p*b);
  G=["קודם צמצמי את "+fr(p*a,q*a)+" ב־"+a+".","עכשיו הרחיבי את השבר שקיבלת כך שהמכנה יהיה "+(q*b)+".","בודקות שהשברים שווים."];}
 else{var red=Math.random()<.5,ks=[1,2,3,4,5].map(function(x){return x*R(1,2);});ks=ks.filter(function(x,i){return ks.indexOf(x)===i;}).sort(function(x,y){return x-y;});if(ks.length<4)return null;if(red)ks.reverse();
  var h=R(1,ks.length-1),parts=ks.map(function(x,i){return i===h?(Math.random()<.5?"□/"+q*x:p*x+"/□"):fr(p*x,q*x);});var wantTop=parts[h][0]==="□";
  pr="רכבת שברים: השלימי את המספר החסר כך שכל השברים יהיו שווים ("+(red?"צמצום":"הרחבה")+").";e=parts.join(" = ");st=numStage(wantTop?p*ks[h]:q*ks[h]);
  G=["מצאי את השבר הכי פשוט ברכבת – "+fr(p,q)+"?","בכל קרון כופלים את המונה ואת המכנה באותו מספר.","בודקות: השבר בקרון שלך שווה לשכנים שלו?"];k="t";}
 return {topic:"fexp",sub:"k"+k,prompt:pr,expr:e,ans:st.t==="frac"?fr(st.want[0],st.want[1]):st.fields[0].want,stages:[st],guide:G,key:"fx"+k+e};}
// whole minus fraction (3 − 4/8)
function mkWmin(){var W=R(2,5),d=R(2,12),a=R(1,d-1),e=W+" − "+fr(a,d)+" =";
 var st={t:"fields",fields:[{lab:"שלמים",want:W-1},{lab:"□/"+d,want:d-a}]};
 return {topic:"wmin",sub:"w"+W,prompt:"כתבי את התשובה כמספר מעורב (שלמים ושבר):",expr:e,ans:(W-1)+" "+fr(d-a,d),stages:[st],key:"wm"+e,
  guide:["מפרקות שלם אחד: "+W+" = "+(W-1)+" + 1.","את ה־1 כותבות כשבר: 1 = "+fr(d,d)+".","עכשיו "+fr(d,d)+" − "+fr(a,d)+", ו־"+(W-1)+" השלמים נשארים."]};}
// complete to a whole
var FOOD=[["פיצה","משולשים","שווים"],["עוגה","פרוסות","שוות"],["חפיסת שוקולד","קוביות","שוות"],["פשטידה","חתיכות","שוות"]];
function mkComp1(){var d=R(2,12),a=R(1,d-1),k=R(0,2),e,pr,st;
 if(k===0){pr="כמה חסר כדי להשלים לשלם?";e=fr(a,d)+" + __ = 1";st={t:"frac",want:redF(d-a,d),whole:false,red:true};}
 else if(k===1){pr="איזה מספר חסר בריבוע?";e=fr(a,d)+" + □/"+d+" = 1";st=numStage(d-a);}
 else{var f=P(FOOD);pr=f[0]+" חולקה ל־"+d+" "+f[1]+" "+f[2]+". אכלו {"+a+"/"+d+"} מה"+f[0]+". איזה חלק מה"+f[0]+" נשאר?";e="";st={t:"frac",want:redF(d-a,d),red:true};}
 var rd=st.red?redF(d-a,d):[d-a,d];return {topic:"comp1",sub:"c"+k,prompt:pr,expr:e,ans:fr(rd[0],rd[1]),stages:[st],key:"c1"+k+a+"/"+d,raw:st.red?[d-a,d]:undefined,
  guide:["שלם אחד = "+fr(d,d)+" (כל החלקים).","כמה חלקים כבר יש? "+a+". כמה חסרים עד "+d+"?","בודקות: מחברים – יוצא "+fr(d,d)+" = 1?"].concat(st.red?redGuide([d-a,d]):[])};}
// inequalities
function cmpSign(x,y){return x<y?"<":x>y?">":"=";}
function mkIneq(){var k=R(0,4),L,Rr,lv,rv,G;
 if(k===0){var a=R(1000,9999),b=R(10,99),c=b+P([100,10,-10,0]);if(c<=0)return null;var op=Math.random()<.5?"−":"+";L=fmt(a)+" "+op+" "+b;Rr=fmt(a)+" "+op+" "+c;lv=op==="+"?a+b:a-b;rv=op==="+"?a+c:a-c;
  G=["המספר הראשון זהה בשני הצדדים. הסתכלי רק על המספר השני.",op==="−"?"בחיסור: מורידים יותר → נשאר פחות.":"בחיבור: מוסיפים יותר → יוצא יותר.","אפשר לחשב בלי לחשב הכול!"];}
 else if(k===1){var x=R(100,900),y=R(100,900),dd=R(1,30)*P([1,-1]),t=P([0,0,R(1,9)]);L=x+" + "+y;var y2=y+dd+t*P([1,-1]);Rr=(x-dd)+" + "+y2;lv=x+y;rv=x-dd+y2;
  G=["כמה הורידו מהמספר הראשון? כמה הוסיפו לשני?","אם מורידים ומוסיפים אותו דבר – הסכום לא משתנה.","השוו את השינויים."];}
 else if(k===2){var n=R(2,15),ops=[[n+" + 0",n],[n+" − 0",n],[n+" × 0",0],[n+" × 1",n],[n+" : 1",n],[n+" : "+n,1],["0 : "+n,0],[n+" + 1",n+1],[n+" − 1",n-1]];var A=P(ops),B=P(ops);if(A===B)return null;L=A[0];Rr=B[0];lv=A[1];rv=B[1];
  G=["כפל ב־0 נותן 0. כפל או חילוק ב־1 לא משנה את המספר.","מספר חלקי עצמו = 1. 0 חלקי מספר = 0.","חשבי כל צד לבד ואז השווי."];}
 else if(k===3){var d=R(2,10),p=R(1,d-1),m=R(2,4),q=p*m+P([0,0,1,-1]);if(q<=0)return null;L=fr(p,d);Rr=fr(q,d*m);lv=p*d*m;rv=q*d;
  G=["הרחיבי את "+fr(p,d)+" פי "+m+" כך שהמכנה יהיה "+(d*m)+".","עכשיו המכנים שווים – משווים את המונים.","זוכרות: שברים שווים מקבלים ="];}
 else{var d2=R(2,12),p2=R(1,2*d2);if(p2===d2&&Math.random()<.5)p2++;L=fr(p2,d2);Rr="1";lv=p2;rv=d2;G=["1 שלם = "+fr(d2,d2)+".","השווי את המונה "+p2+" למכנה "+d2+".","מונה גדול מהמכנה → השבר גדול מ־1."];}
 var s=cmpSign(lv,rv),e=L+" □ "+Rr;
 return {topic:"ineq",sub:"i"+k,prompt:"מה מתאים בריבוע: < , > או = ?",expr:e,ans:s,stages:[{t:"choice",opts:["<",">","="],ans:["<",">","="].indexOf(s),ltr:true}],guide:G,key:"iq"+e,cmp:[lv,rv]};}
// properties of 0 and 1
function mkZero1(){var n=R(2,99),k=R(0,8),e,a,G=["כפל ב־0 תמיד 0. חיבור או חיסור של 0 לא משנים את המספר.","כפל או חילוק ב־1 לא משנים את המספר. מספר חלקי עצמו = 1.","אסור לחלק ב־0 – אין לזה משמעות!"];
 if(k===7)return {topic:"zero1",sub:"none",prompt:"איזה תרגיל הוא חסר משמעות?",expr:"",ans:n+" : 0",stages:[choiceSt([n+" × 1 = "+n,"0 : "+n+" = 0",n+" : 0",n+" : 1 = "+n],n+" : 0",true)],guide:G,key:"z1n"+n};
 if(k===8)return {topic:"zero1",sub:"div0",prompt:"כמה זה "+n+" : 0 ?",expr:"",ans:"אין משמעות",stages:[choiceSt(["0",String(n),"1","אין משמעות – אסור לחלק ב־0"],"אין משמעות – אסור לחלק ב־0")],guide:G,key:"z1d"+n};
 var F=[[n+" − 0 = __",n],[n+" × 0 = __",0],[n+" : 1 = __",n],["0 : "+n+" = __",0],["__ × "+n+" = 0",0],[n+" : __ = 1",n],["__ : 1 = "+n,n],[n+" + __ = "+n,0],[n+" − __ = 0",n],["0 : "+n+" = 0 + __",0],[n+" × __ = "+n,1]];
 var f=F[k===0?R(0,F.length-1):k%F.length];if(Math.random()<.5)f=P(F);e=f[0];a=f[1];
 return {topic:"zero1",sub:"m",prompt:"איזה מספר חסר?",expr:e,ans:a,stages:[numStage(a)],guide:G,key:"z1"+e};}
// multiply round numbers
function mkRound(){var k=R(0,3);
 if(k<3){var a=R(2,12),b=R(2,9),p=R(1,3),q=R(0,2);if(p+q>5)return null;var A=a*Math.pow(10,p),B=b*Math.pow(10,q);if(Math.random()<.5){var t=A;A=B;B=t;}
  return {topic:"round",sub:"r",prompt:"כמה יוצא?",expr:fmt(A)+" × "+fmt(B)+" =",ans:A*B,stages:[numStage(A*B)],key:"rn"+A+"*"+B,
   guide:["מסתירות את האפסים: "+a+" × "+b+" = ?","סופרות כמה אפסים הסתרנו בשני המספרים יחד.","מוסיפות את כל האפסים בסוף התשובה."]};}
 var a2=R(2,9),c=P([2,3,4,5,10,20]),x=P([2,4,5,10,20,25]),B2=c*x,e2=a2+" × "+B2+" = "+a2+" × __ × "+c;
 return {topic:"round",sub:"split",prompt:"השלימי כך שיתקבל שוויון:",expr:e2,ans:x,stages:[numStage(x)],key:"rs"+e2,
  guide:["בצד שמאל כופלים ב־"+B2+". בצד ימין כבר יש "+c+".","איזה מספר כפול "+c+" נותן "+B2+"?","בודקות: __ × "+c+" צריך להיות "+B2+"."]};}
// polygons & diagonals
var PN={3:"משולש",4:"מרובע",5:"מחומש",6:"משושה",7:"משובע",8:"מתומן"},HL8=["א","ב","ג","ד","ה","ו","ז","ח"];
function regPts(n){var p=[];for(var i=0;i<n;i++){var a=-Math.PI/2-2*Math.PI*i/n;p.push([Math.round(180+85*Math.cos(a)),Math.round(105+85*Math.sin(a))]);}return p;}
function mkPoly(){var n=R(3,8),k=R(0,3),G=["אלכסון מחבר שני קודקודים שאינם שכנים. צלע מחברת קודקודים שכנים.","ספרי את הקודקודים במצולע.","בדקי שוב בציור."];
 if(k===0)return {topic:"poly",sub:"sides",prompt:"כמה צלעות יש ל"+PN[n]+"?",expr:"",ans:n,stages:[numStage(n)],guide:["משולש – 3, מרובע – 4… השם רומז על המספר!","מחומש – חמש, משושה – שש.","ספרי בציור אם צריך."],key:"pl0"+n};
 if(k===1){var dg=n*(n-3)/2;return {topic:"poly",sub:"diag",prompt:"כמה אלכסונים יש ב"+PN[n]+"? (אפשר לספור בציור)",expr:"",geo:{pts:regPts(n),labels:HL8.slice(0,n),hl:-1},ans:dg,stages:[numStage(dg)],guide:["מכל קודקוד יוצאים אלכסונים לכל הקודקודים חוץ ממנו ומשני השכנים שלו.","מכל קודקוד: "+n+" − 3 = "+(n-3)+" אלכסונים.","כל אלכסון נספר פעמיים (משני הקצוות) – אז מחלקים ב־2."],key:"pl1"+n};}
 if(n<4)n=R(4,8);var L=HL8.slice(0,n),i=R(0,n-1),side=L[i]+L[(i+1)%n],j=R(2,n-2),diag=L[i]+L[(i+j)%n];
 var DG=[];for(var u=0;u<n;u++)for(var v=u+2;v<n;v++)if(!(u===0&&v===n-1))DG.push(L[u]+L[v]);DG=shuf(DG);var opts=k===2?[side,L[(i+2)%n]+L[(i+3)%n],diag]:[side].concat(DG.slice(0,2));
 if(new Set(opts).size<3)return null;
 return {topic:"poly",sub:k===2?"isdiag":"isside",prompt:"ב"+PN[n]+" "+L.join("")+" – איזה קטע הוא "+(k===2?"אלכסון":"צלע")+"?",expr:"",geo:{pts:regPts(n),labels:L,hl:-1},ans:k===2?diag:side,
  stages:[choiceSt(opts,k===2?diag:side)],guide:G,key:"pl"+k+n+i+j};}
// sum / difference / product / quotient
function mkTerms(){var k=R(0,4),a,b,ans,txt,G;
 if(k===4){var w=P([["חיבור","סכום"],["חיסור","הפרש"],["כפל","מכפלה"],["חילוק","מנה"]]);return {topic:"terms",sub:"name",prompt:"איך קוראים לתוצאה של תרגיל "+w[0]+"?",expr:"",ans:w[1],stages:[choiceSt(["סכום","הפרש","מכפלה","מנה"],w[1])],key:"tm"+w[0],
  guide:["חיבור → סכום, חיסור → הפרש.","כפל → מכפלה, חילוק → מנה.","נסי לזכור: סכום – כמו 'סך הכול'."]};}
 if(k===0){a=R(100,9999);b=R(100,9999);ans=a+b;txt="מהו הסכום של "+fmt(a)+" ו־"+fmt(b)+"?";G=["סכום = תוצאה של חיבור.","כתבי "+fmt(a)+" + "+fmt(b)+" וחשבי."];}
 else if(k===1){a=R(1000,30000);b=R(100,a-100);ans=a-b;txt="מהו ההפרש בין "+fmt(a)+" ל־"+fmt(b)+"?";G=["הפרש = תוצאה של חיסור: הגדול פחות הקטן.","כתבי "+fmt(a)+" − "+fmt(b)+" וחשבי."];}
 else if(k===2){a=R(2,9)*P([1,10,100]);b=R(2,9)*P([1,10]);ans=a*b;txt="מהי המכפלה של "+fmt(a)+" ב־"+fmt(b)+"?";G=["מכפלה = תוצאה של כפל.","כתבי "+fmt(a)+" × "+fmt(b)+" וחשבי."];}
 else{b=R(2,9)*P([1,10,100]);ans=R(2,12);a=b*ans;txt="מהי המנה של "+fmt(a)+" ב־"+fmt(b)+"?";G=["מנה = תוצאה של חילוק.","כתבי "+fmt(a)+" : "+fmt(b)+" וחשבי. אפשר להסתיר אפסים בשני המספרים."];}
 G.push("בודקות שהתשובה הגיונית.");
 return {topic:"terms",sub:"t"+k,prompt:txt,expr:"",ans:ans,stages:[numStage(ans)],guide:G,key:"tm"+k+a+"/"+b,tv:[k,a,b]};}
// ======== v4 topics (1.11): divisibility, primes ========
var DR={2:"מתחלק ב־2 אם ספרת האחדות זוגית (0, 2, 4, 6, 8).",3:"מתחלק ב־3 אם סכום הספרות מתחלק ב־3.",4:"מתחלק ב־4 אם המספר משתי הספרות האחרונות מתחלק ב־4.",5:"מתחלק ב־5 אם ספרת האחדות היא 0 או 5.",6:"מתחלק ב־6 אם הוא מתחלק גם ב־2 וגם ב־3.",9:"מתחלק ב־9 אם סכום הספרות מתחלק ב־9.",10:"מתחלק ב־10 אם ספרת האחדות היא 0."};
function mkDivis(){var k=R(0,2),d=P([2,3,4,5,6,9,10,3,9,5]);
 if(k===0){var n=R(100,9999);if(Math.random()<.5)n=n-n%d;if(n<100)return null;var yes=n%d===0;
  return {topic:"divis",sub:"yn"+d,prompt:"האם "+fmt(n)+" מתחלק ב־"+d+" בלי שארית?",expr:"",ans:yes?"כן":"לא",stages:[{t:"choice",opts:["כן","לא"],ans:yes?0:1}],key:"dv0"+n+"/"+d,dv:[n,d],
   guide:["הכלל: "+DR[d],"בדקי את הכלל על "+fmt(n)+" – אל תחלקי עד הסוף.","אם הכלל מתקיים – כן. אם לא – לא."]};}
 if(k===1){var ns=[],i;for(i=0;i<5;i++){var m=R(10,999);if(i<2||Math.random()<.4)m=m-m%d;if(m<10||ns.indexOf(m)>=0){i--;continue;}ns.push(m);}ns=shuf(ns);
  var ans=[];ns.forEach(function(x,j){if(x%d===0)ans.push(j);});
  return {topic:"divis",sub:"pick"+d,prompt:"סמני את כל המספרים שמתחלקים ב־"+d+":",expr:"",ans:ans.map(function(j){return ns[j];}).join(", "),stages:[{t:"multi",opts:ns.map(String),ans:ans,ltr:true}],key:"dv1"+d+ns,dv:[ns,d],
   guide:["הכלל: "+DR[d],"בדקי כל מספר בנפרד לפי הכלל.","אחרי שסימנת – לחצי «בדיקה»."]};}
 var dd=Math.random()<.6?9:3,len=R(3,4),dig=[R(1,9)];for(var j=1;j<len;j++)dig.push(R(0,9));var pos=R(1,len-1),s=0;dig.forEach(function(x,j){if(j!==pos)s+=x;});
 var need=(dd-s%dd)%dd,opts=[];for(var v=need;v<=9;v+=dd)opts.push(v);if(dd===9&&(need===0))return null;
 var shown=dig.map(function(x,j){return j===pos?"□":x;}).join("");
 if(dd===9)return {topic:"divis",sub:"dig9",prompt:"איזו ספרה חסרה בריבוע כדי שהמספר יתחלק ב־9?",expr:shown,ans:need,stages:[numStage(need)],key:"dv2"+shown,dv:[shown,9],
  guide:["הכלל: "+DR[9],"חברי את הספרות שאת רואה: מה הסכום?","כמה צריך להוסיף כדי להגיע למספר הבא שמתחלק ב־9 (9, 18, 27…)?"]};
 var cand=shuf([0,1,2,3,4,5,6,7,8,9].filter(function(x){return opts.indexOf(x)<0;})).slice(0,2),o=[String(opts[R(0,opts.length-1)])].concat(cand.map(String));
 return {topic:"divis",sub:"dig3",prompt:"איזו ספרה מתאימה לריבוע כדי שהמספר יתחלק ב־3?",expr:shown,ans:o[0],stages:[choiceSt(o,o[0],true)],key:"dv3"+shown,dv:[shown,3],
  guide:["הכלל: "+DR[3],"חברי את הספרות שאת רואה.","נסי כל אפשרות: הסכום החדש מתחלק ב־3?"]};}
function isPrime(n){if(n<2)return false;for(var i=2;i*i<=n;i++)if(n%i===0)return false;return true;}
function mkPrime(){var k=R(0,2),G=["מספר ראשוני מתחלק רק ב־1 ובעצמו (בדיוק 2 מחלקים).","מספר פריק יש לו עוד מחלקים. 1 – לא ראשוני ולא פריק.","נסי לחלק ב־2, 3, 5, 7."];
 if(k===0){var n=R(2,60);var pr=isPrime(n);return {topic:"prime",sub:"yn",prompt:"האם "+n+" הוא מספר ראשוני או פריק?",expr:"",ans:pr?"ראשוני":"פריק",stages:[{t:"choice",opts:["ראשוני","פריק"],ans:pr?0:1}],guide:G,key:"pr0"+n,pv:n};}
 if(k===1){var ns=[],i;while(ns.length<6){var m=R(2,50);if(ns.indexOf(m)<0)ns.push(m);}if(!ns.some(isPrime))return null;ns=shuf(ns);
  var ans=[];ns.forEach(function(x,j){if(isPrime(x))ans.push(j);});
  return {topic:"prime",sub:"pick",prompt:"סמני את כל המספרים הראשוניים:",expr:"",ans:ans.map(function(j){return ns[j];}).join(", "),stages:[{t:"multi",opts:ns.map(String),ans:ans,ltr:true}],guide:G,key:"pr1"+ns.slice().sort()};}
 var N=R(6,40),dv=[],nd=[];for(var x=1;x<=N;x++)(N%x===0?dv:nd).push(x);if(dv.length<3)return null;
 var op=dv.concat(shuf(nd).slice(0,Math.max(2,10-dv.length))).sort(function(a,b){return a-b;});
 return {topic:"prime",sub:"divs",prompt:"סמני את כל המחלקים של "+N+":",expr:"",ans:dv.join(", "),stages:[{t:"multi",opts:op.map(String),ans:dv.map(function(x){return op.indexOf(x);}),ltr:true}],key:"pr2"+N,pv:N,
  guide:["מחלק = מספר ש־"+N+" מתחלק בו בלי שארית.","מחפשות זוגות: 1 × "+N+" , 2 × ? …","אל תשכחי את 1 ואת "+N+" עצמו."]};}
// ======== v5 topics (11.11): improper fraction <-> mixed number ========
function mkMixf(){var d=R(2,11),W=R(1,11),r=R(1,d-1),n=W*d+r;if(n>110||gcd(r,d)!==1)return null;
 if(Math.random()<.5)return {topic:"mixf",sub:"toMix",prompt:"המירי את השבר המדומה למספר מעורב:",expr:fr(n,d)+" =",ans:W+" "+fr(r,d),mx:[W,r,d],
  stages:[{t:"fields",mixed:true,fields:[{lab:"שלמים",want:W,hints:["כמה פעמים "+d+" נכנס ב־"+n+"? היעזרי בלוח הכפל של "+d+".","בדקי: שלמים × "+d+" צריך להיות קרוב ל־"+n+" אבל לא יותר."]},{lab:"□/"+d,want:r,hints:["מה נשאר מ־"+n+" אחרי שהוצאת את השלמים?","בדקי: המונה שנשאר קטן מ־"+d+"?"]}]}],key:"mxA"+n+"/"+d,
  guide:["מחלקות את המונה במכנה: "+n+" : "+d+".","המנה (כמה פעמים נכנס) = מספר השלמים.","השארית = המונה החדש. המכנה נשאר "+d+"."]};
 return {topic:"mixf",sub:"toFrac",prompt:"המירי את המספר המעורב לשבר מדומה:",expr:W+" "+fr(r,d)+" =",ans:fr(n,d),mx:[W,r,d],
  stages:[{t:"frac",want:[n,d],red:true}],key:"mxB"+W+"_"+r+"/"+d,
  guide:["כל שלם הוא "+fr(d,d)+". כופלות את השלמים במכנה: "+W+" × "+d+".","מוסיפות את המונה "+r+" – זה המונה החדש.","המכנה נשאר "+d+"."]};}
var MK={midrev:mkMidAny,fdiv:mkFdivAny,bignum:mkBignAny,fcmpst:mkFcmpStAny,fracqty:mkFracQtyAny,fracword:mkFracWordAny,fracsub:mkFracSubAny,mixsub:mkMixSubAny,mixadd:mkMixAddAny,mixf:mkMixf,divis:mkDivis,prime:mkPrime,fexp:mkFexp,wmin:mkWmin,comp1:mkComp1,ineq:mkIneq,zero1:mkZero1,round:mkRound,poly:mkPoly,terms:mkTerms,mul:mkMul,fpic:mkFpic,fnl:mkFnl,fcmp:mkFcmp,fword:mkFword,fops:mkFops,geo:mkGeo,chart:mkChart,nl:mkNL,word:mkWord,seder:mkSeder,col:mkCol,miss:mkMiss};
var EXAM=[["nl","nl",null,"מספרים גדולים על ישר המספרים"],["word","word",null,"שאלות מילוליות (חיבור, חיסור, כפל)"],["mul","mul",null,"כפל דו־ספרתי בדו־ספרתי"],["seder","seder",null,"סדר פעולות"],["col","col",null,"חיבור וחיסור במאונך"],["miss","miss",null,"משוואות: מספר חסר"],
 ["fpic","fpic",null,"זיהוי שבר – במילים ובמספרים"],["fnl","fnl",null,"שברים על ישר המספרים"],["fnl:multi","fnl","^multi$","כמה שברים על אותו ישר"],["fcmp:r","fcmp","^c[23]$","השוואת שברים עם נימוק (חצי, שלם)"],["fword","fword",null,"שאלות מילוליות עם שברים"],
 ["fops:same","fops","^same","חיבור וחיסור שברים – אותו מכנה"],["fops:diff","fops","^(diff|unrel)","חיבור וחיסור שברים – מכנים שונים"],["mixf","mixf",null,"שבר מדומה ↔ מספר מעורב"],["fexp","fexp",null,"הרחבה וצמצום שברים"],["geo:par","geo","^par$","זיהוי צלעות מקבילות"],["geo:adj","geo","^adj$","זיהוי צלעות סמוכות"],["chart","chart",null,"דיאגרמות"]];
// ======== home sections (15.11) ========
// QUIZ: the only thing to edit when the class moves to the next quiz. Child screens never show test words.
// date:null = no countdown (block always shown). 18.11: new class topic – mixed number <-> improper fraction.
var QUIZ={title:"מספרים מעורבים",icon:"🔢",what:"חיבור וחיסור של מספרים מעורבים, שברים על ישר המספרים, והמרה בין מספר מעורב לשבר גדול משלם",date:null,focus:"mixsub",items:["mixadd","mixsub","fnl","fnl:multi","mixf","fops:diff","fexp"],w:{"mixadd":2,"mixsub":2,"fnl":1.5,"fnl:multi":1,"mixf":1.5,"fops:diff":1}};
var GROUPS={math:[["פעולות חשבון","🧮",["col","seder","miss","mul","round","ineq"]],["שברים","🍕",["fcmpst","fracqty","fracword","fracsub","mixadd","mixsub","fnl","fnl:multi","fpic","fcmp","fops","fops:diff","mixf","fexp","wmin","comp1","fdiv","midrev"]],["מספרים ותכונות","🔢",["bignum","nl","divis","prime","zero1","terms"]],["שאלות מילוליות ודיאגרמות","📖",["word","fword","chart"]]],
 geo:[["גיאומטריה","🔷",["geo:par","geo:adj","poly"]]]};
var SECN={quiz:"האימון של השבוע",math:"חשבון",geo:"גיאומטריה",fops:"חיבור שברים עם מכנים שונים",mixf:"מספר מעורב ↔ שבר גדול משלם",mixadd:"חיבור מספרים מעורבים",mixsub:"חיסור מספרים מעורבים",fracqty:"חלק מכמות",fracword:"שאלות סיפור עם שברים",fracsub:"חיסור שברים",fcmp:"השוואת שברים",midrev:"חזרה לקראת המחצית",fdiv:"שבר כמנת חילוק",bignum:"מספרים גדולים ומבנה עשרוני"};
var OLAB={midrev:"חזרה לקראת המחצית",fdiv:"שבר כמנת חילוק",bignum:"מספרים גדולים ומבנה עשרוני",fops:"חיבור וחיסור שברים – כל הסוגים",fcmp:"השוואת שברים",fnl:"שבר אחד על ישר",nl:"ישר המספרים – מספרים גדולים"};
function entry(id){var e=exEntry(id);if(e)return e;return MK[id]?[id,id,null,OLAB[id]||LABELS[id]]:null;}
function secIds(sec){if(sec==="quiz")return QUIZ.items.slice();var g=GROUPS[sec]||[],r=[];g.forEach(function(x){r=r.concat(x[2]);});return r;}
function secList(sec){return secIds(sec).map(entry).filter(Boolean);}
function secOf(topic){return topic==="geo"||topic==="poly"?"geo":"math";}
// ======== focused: adding fractions with different denominators (?section=fops, 17.11) ========
function mkAddWarm(){var d=R(3,10),a=R(1,d-2),b=R(1,d-1-a);if(a+b>=d)return null;var e=fr(a,d)+" + "+fr(b,d)+" =",w=redF(a+b,d);
 return {topic:"fops",sub:"same+",prompt:"חימום – כמה יוצא?",expr:e,ans:frR(w),stages:[{t:"frac",want:w,whole:true,red:true}],raw:[a+b,d],key:"fo"+e,fv:[a+b,d],
  guide:["אותו מכנה – מחברים רק את המונים: "+a+" + "+b+".","המכנה נשאר "+d+"."].concat(redGuide([a+b,d]))};}
function mkAdd(steps){var rel=Math.random()<.35,d1,d2;
 if(rel){d1=R(2,6);d2=d1*P([2,2,3,4]);if(d2>12)return null;}else{d1=R(2,12);d2=R(2,12);if(d1===d2||d1%d2===0||d2%d1===0)return null;}
 if(Math.random()<.5){var t=d1;d1=d2;d2=t;}
 var L=lcm(d1,d2);if(L>30)return null;var n1=R(1,d1-1),n2=R(1,d2-1);if(gcd(n1,d1)!==1||gcd(n2,d2)!==1)return null;
 var m1=L/d1,m2=L/d2,x=n1*m1+n2*m2,e=fr(n1,d1)+" + "+fr(n2,d2)+" =",G=gd([n1,d1],[n2,d2],"+"),fin,ans,raw;
 if(x>L&&Math.random()<.5)return null;
 if(x>L){var W=Math.floor(x/L),rr=redF(x%L,L);raw=[x%L,L];fin={t:"fields",mixed:true,red:true,q:steps?"עכשיו מחברים את המונים. יצא יותר משלם – כתבי כמספר מעורב (ולצמצם בסוף):":"",
   fields:[{lab:"שלמים",want:W,hints:["יצא יותר משלם? "+fr(L,L)+" = 1 שלם.","בדקי: כמה שלמים יש בתשובה?"]},{lab:"מונה",want:rr[0],hints:["מחברים את המונים, ומוציאים את השלמים.","בדקי את החיבור של המונים, ומה נשאר אחרי שהוצאת שלם."]},{lab:"מכנה",want:rr[1],hints:["המכנה: המכנה המשותף – ואחרי צמצום, אם אפשר.","בדקי שצמצמת את השבר עד הסוף."]}]};
   ans=W+" "+fr(rr[0],rr[1]);G=G.concat(["יצא שבר גדול משלם? מוציאים ממנו שלמים: כל "+fr(L,L)+" הוא שלם אחד."]);}
 else{raw=[x,L];var w=redF(x,L);fin={t:"frac",want:w,whole:true,red:true,q:steps?"עכשיו מחברים את המונים (המכנה נשאר) – ובסוף מצמצמים:":""};ans=frR(w);}
 G=G.concat(redGuide(raw));var st=[fin],H=null;
 if(steps)fin.q="שלב 3: \u2066"+fr(n1*m1,L)+" + "+fr(n2*m2,L)+"\u2069 – "+fin.q;
 if(steps){st=[{t:"fields",q:"שלב 1: מה המכנה המשותף הקטן ביותר?",fields:[{lab:"מכנה־משותף",want:L,hints:["כתבי את הכפולות של "+Math.max(d1,d2)+": איזו מהן מתחלקת גם ב־"+Math.min(d1,d2)+"?","המכנה המשותף הקטן ביותר מתחלק גם ב־"+d1+" וגם ב־"+d2+" – ואין קטן ממנו."]}]},
   {t:"fields",q:"שלב 2: מרחיבות את שני השברים למכנה "+L+":",fields:[{lab:fr(n1,d1)+" = □/"+L,want:n1*m1,hints:["בכמה כופלים את "+d1+" כדי לקבל "+L+"? באותו מספר כופלים גם את המונה.","הרחבה: כופלים את המונה ואת המכנה באותו מספר."]},{lab:fr(n2,d2)+" = □/"+L,want:n2*m2,hints:["בכמה כופלים את "+d2+" כדי לקבל "+L+"? באותו מספר כופלים גם את המונה.","הרחבה: כופלים את המונה ואת המכנה באותו מספר."]}]}].concat(st);
  H=["בדקי שוב את השלב הזה, לאט – אפשר להיעזר בלוח הכפל.","עוד ניסיון אחד – מה השלב מבקש בדיוק?"];}
 var it={topic:"fops",sub:(steps?"addst":(rel?"diff+":"unrel+")),prompt:steps?"נחבר צעד אחר צעד:":(x>L?"כמה יוצא? כתבי את התשובה כמספר מעורב:":"כמה יוצא?"),expr:e,ans:ans,stages:st,guide:G,key:"fo"+e,fv:[x,L],raw:raw};
 if(H)it.hints=H;return it;}
function addSession(o){var n=o.n||10,seen={},out=[],i,g;(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 (o.review||[]).filter(function(it){return it.topic==="fops"&&/^(addst|diff\+|unrel\+)$/.test(it.sub||"");}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var plan=[];for(i=0;i<2;i++)plan.push("w");for(i=0;i<4;i++)plan.push("s");while(plan.length<n)plan.push("d");plan=plan.slice(out.length?Math.min(out.length,2):0);
 plan.forEach(function(k){if(out.length>=n)return;for(g=0;g<500;g++){var x=k==="w"?mkAddWarm():mkAdd(k==="s");if(x&&!seen[x.key]){seen[x.key]=1;x.hints=x.hints||HINTS.fops;x.ex="fops";out.push(x);return;}}});
 return out.slice(0,n);}
// ======== focused: mixed number <-> improper fraction (?section=mixf, 18.11) ========
var DNAME={2:"חצאים",3:"שלישים",4:"רבעים",5:"חמישיות",6:"שישיות",7:"שביעיות",8:"שמיניות",9:"תשיעיות",10:"עשיריות"};
function dname(d){return DNAME[d]||"חלקים של 1/"+d;}
function mixNums(big){var d=R(2,12),W=big?R(3,d<=5?9:8):R(1,d<=5?9:6),r=R(1,d-1),n=W*d+r;if(n>100||gcd(r,d)!==1)return null;if(big&&n<25)return null;return [W,r,d,n];}
function mkMixStep(dir){var z=mixNums();if(!z)return null;var W=z[0],r=z[1],d=z[2],n=z[3];
 if(dir==="toMix")return {topic:"mixf",sub:"toMixSt",prompt:"נמיר צעד אחר צעד למספר מעורב:",expr:fr(n,d)+" =",ans:W+" "+fr(r,d),mx:[W,r,d],key:"mxA"+n+"/"+d,
  hints:["בדקי שוב את השלב הזה, לאט – אפשר להיעזר בלוח הכפל של "+d+".","עוד ניסיון אחד – מה השלב מבקש בדיוק?"],
  stages:[{t:"fields",q:"שלב 1: כמה פעמים "+d+" נכנס ב־"+n+"? (כמה שלמים?)",fields:[{lab:"שלמים",want:W,hints:["היעזרי בלוח הכפל של "+d+": מה המכפלה הכי גדולה שלא עוברת את "+n+"?","בדקי: שלמים × "+d+" צריך להיות קטן או שווה ל־"+n+"."]}]},
   {t:"fields",q:"שלב 2: כמה נשאר? ("+n+" פחות "+W+" × "+d+")",fields:[{lab:"נשאר",want:r,hints:["חשבי "+W+" × "+d+", והורידי מ־"+n+".","מה שנשאר צריך להיות קטן מ־"+d+"."]}]},
   {t:"fields",mixed:true,red:true,q:"שלב 3: כתבי את המספר המעורב (שלמים, מונה, מכנה):",fields:[{lab:"שלמים",want:W,hints:["השלמים – מה שמצאת בשלב 1.","בדקי את מספר השלמים."]},{lab:"מונה",want:r,hints:["המונה – מה שנשאר בשלב 2.","בדקי את המונה."]},{lab:"מכנה",want:d,hints:["המכנה לא משתנה.","בדקי את המכנה."]}]}],
  guide:["מחלקות את המונה במכנה: "+n+" : "+d+".","המנה (כמה פעמים נכנס) = מספר השלמים.","השארית = המונה החדש. המכנה נשאר "+d+".","בסוף בודקות: אפשר לצמצם את השבר שנשאר?"]};
 return {topic:"mixf",sub:"toFracSt",prompt:"נמיר צעד אחר צעד לשבר גדול משלם:",expr:W+" "+fr(r,d)+" =",ans:fr(n,d),mx:[W,r,d],key:"mxB"+W+"_"+r+"/"+d,
  hints:["בדקי שוב את השלב הזה, לאט – אפשר להיעזר בלוח הכפל של "+d+".","עוד ניסיון אחד – מה השלב מבקש בדיוק?"],
  stages:[{t:"fields",q:"שלב 1: כמה "+dname(d)+" יש ב־"+W+" שלמים?",fields:[{lab:"□/"+d,want:W*d,hints:["בכל שלם יש "+d+" "+dname(d)+". כמה יש ב־"+W+" שלמים?","כופלות: שלמים × "+d+"."]}]},
   {t:"fields",q:"שלב 2: ועוד "+r+" – כמה "+dname(d)+" יש בסך הכול?",fields:[{lab:"□/"+d,want:n,hints:["מוסיפות את המונה "+r+" למה שמצאת בשלב 1.","בדקי את החיבור."]}]},
   {t:"frac",red:true,q:"שלב 3: כתבי את השבר הגדול משלם:",want:[n,d]}],
  guide:["כל שלם הוא "+fr(d,d)+". כופלות את השלמים במכנה: "+W+" × "+d+".","מוסיפות את המונה "+r+" – זה המונה החדש.","המכנה נשאר "+d+"."]};}
function mkMixOwn(dir,big){var z=mixNums(big);if(!z)return null;var W=z[0],r=z[1],d=z[2],n=z[3];
 if(dir==="toMix")return {topic:"mixf",sub:"toMix",prompt:"המירי את השבר הגדול משלם למספר מעורב:",expr:fr(n,d)+" =",ans:W+" "+fr(r,d),mx:[W,r,d],key:"mxA"+n+"/"+d,
  stages:[{t:"fields",mixed:true,red:true,fields:[{lab:"שלמים",want:W,hints:["כמה פעמים "+d+" נכנס ב־"+n+"? היעזרי בלוח הכפל של "+d+".","בדקי: שלמים × "+d+" צריך להיות קרוב ל־"+n+" אבל לא יותר."]},{lab:"מונה",want:r,hints:["מה נשאר מ־"+n+" אחרי שהוצאת את השלמים?","בדקי: המונה שנשאר קטן מ־"+d+"?"]},{lab:"מכנה",want:d,hints:["המכנה לא משתנה כשמוציאים שלמים.","בדקי את המכנה."]}]}],
  guide:["מחלקות את המונה במכנה: "+n+" : "+d+".","המנה (כמה פעמים נכנס) = מספר השלמים.","השארית = המונה החדש. המכנה נשאר "+d+"."]};
 return {topic:"mixf",sub:"toFrac",prompt:"המירי את המספר המעורב לשבר גדול משלם:",expr:W+" "+fr(r,d)+" =",ans:fr(n,d),mx:[W,r,d],stages:[{t:"frac",want:[n,d],red:true}],key:"mxB"+W+"_"+r+"/"+d,
  guide:["כל שלם הוא "+fr(d,d)+". כופלות את השלמים במכנה: "+W+" × "+d+".","מוסיפות את המונה "+r+" – זה המונה החדש.","המכנה נשאר "+d+"."]};}
function mixSession(o){var n=o.n||12,seen={},out=[],i,g;(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 (o.review||[]).filter(function(it){return it.topic==="mixf";}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var own=[];for(i=0;i<n-4;i++)own.push((i%2?"FtoFrac":"FtoMix")+(i%4<2?"":"B"));
 var plan=["StoMix","StoMix","StoFrac","StoFrac"].concat(shuf(own)).slice(0,n-out.length);
 plan.forEach(function(k){for(g=0;g<800;g++){var big=k.slice(-1)==="B",dir=k.replace(/B$/,"").slice(1),x=k[0]==="S"?mkMixStep(dir):mkMixOwn(dir,big);if(x&&!seen[x.key]){seen[x.key]=1;x.hints=x.hints||HINTS.mixf;x.ex="mixf";out.push(x);return;}}});
 return out.slice(0,n);}
// ======== adding mixed numbers (?section=mixadd, 20.11 – board: 4 2/3 + 5 1/6, 6 2/4 + 5 3/5, 7 4/6 + 8 5/8) ========
function mixAddCalc(W1,n1,d1,W2,n2,d2){var L=lcm(d1,d2),x=n1*L/d1+n2*L/d2,W=W1+W2+Math.floor(x/L),r=redF(x%L,L);return {L:L,x:x,W:W,r:r[0],d:r[1],carry:x>=L};}
function mixAddNums(same,carry){var d1=R(2,12),d2=same?d1:R(2,12);if(!same&&d1===d2)return null;var L=lcm(d1,d2);if(L>24)return null;
 var n1=R(1,d1-1),n2=R(1,d2-1);if(!same&&(gcd(n1,d1)!==1||gcd(n2,d2)!==1)&&Math.random()<.85)return null;
 var W1=R(1,9),W2=R(1,9),c=mixAddCalc(W1,n1,d1,W2,n2,d2);if(c.x%L===0||c.carry!==carry||c.W>20)return null;return [W1,n1,d1,W2,n2,d2,c];}
function mkMixAdd(kind,carry){if(carry==null)carry=Math.random()<.5;var z=mixAddNums(kind==="warm",carry);if(!z)return null;
 var W1=z[0],n1=z[1],d1=z[2],W2=z[3],n2=z[4],d2=z[5],c=z[6],L=c.L,m1=L/d1,m2=L/d2,e=W1+" "+fr(n1,d1)+" + "+W2+" "+fr(n2,d2)+" =";
 var fin={t:"fields",mixed:true,red:true,q:"",fields:[{lab:"שלמים",want:c.W,hints:["מחברים את השלמים – ואם השבר יצא 1 או יותר, מוסיפים עוד שלם.","בדקי את מספר השלמים."]},{lab:"מונה",want:c.r,hints:["מחברים את המונים אחרי שהמכנים שווים. נשאר 1 או יותר? מוציאים שלם.","בדקי את המונה – ואם אפשר לצמצם."]},{lab:"מכנה",want:c.d,hints:["המכנה: המכנה המשותף – ואחרי צמצום, אם אפשר.","בדקי שצמצמת עד הסוף."]}]};
 var G=["מחברים את השלמים: "+W1+" + "+W2+"."];if(d1!==d2)G=G.concat(gd([n1,d1],[n2,d2],"+").slice(0,2));G.push("מחברים את המונים. המכנה נשאר "+L+".");
 G.push("יצא שבר של 1 או יותר? מוציאים ממנו שלם ("+fr(L,L)+" = 1) ומוסיפים לשלמים.");G=G.concat(redGuide([c.x%L,L]));
 var it={topic:"mixadd",sub:kind==="warm"?"same":kind==="step"?"step":"own",prompt:kind==="warm"?"חימום – כמה יוצא? כתבי כמספר מעורב:":kind==="step"?"נחבר צעד אחר צעד:":"כמה יוצא? כתבי כמספר מעורב:",expr:e,ans:c.W+" "+fr(c.r,c.d),stages:[fin],guide:G,key:"ma"+e,ma:[W1,n1,d1,W2,n2,d2],carry:c.carry,raw:[c.x%L,L]};
 if(kind==="step"){var H=["בדקי שוב את השלב הזה, לאט – אפשר להיעזר בלוח הכפל.","עוד ניסיון אחד – מה השלב מבקש בדיוק?"];
  fin.q="שלב 5: יצא \u2066"+fr(c.x,L)+"\u2069 – אם זה 1 או יותר, מוציאים שלם ומוסיפים לשלמים. בסוף מצמצמים. כתבי את התשובה:";
  it.stages=[{t:"fields",q:"שלב 1: כמה שלמים יחד?",fields:[{lab:"שלמים",want:W1+W2,hints:["מחברים רק את המספרים השלמים: "+W1+" + "+W2+".","בדקי את החיבור."]}]},
   {t:"fields",q:"שלב 2: מה המכנה המשותף הקטן ביותר?",fields:[{lab:"מכנה־משותף",want:L,hints:["כתבי את הכפולות של "+Math.max(d1,d2)+": איזו מהן מתחלקת גם ב־"+Math.min(d1,d2)+"?","המכנה המשותף הקטן ביותר מתחלק גם ב־"+d1+" וגם ב־"+d2+"."]}]},
   {t:"fields",q:"שלב 3: מרחיבות את שני השברים למכנה "+L+":",fields:[{lab:fr(n1,d1)+" = □/"+L,want:n1*m1,hints:["בכמה כופלים את "+d1+" כדי לקבל "+L+"? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."]},{lab:fr(n2,d2)+" = □/"+L,want:n2*m2,hints:["בכמה כופלים את "+d2+" כדי לקבל "+L+"? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."]}]},
   {t:"fields",q:"שלב 4: מחברות את השברים \u2066"+fr(n1*m1,L)+" + "+fr(n2*m2,L)+"\u2069 – כמה יוצא במונה?",fields:[{lab:"□/"+L,want:c.x,hints:["מחברים רק את המונים. המכנה נשאר "+L+".","בדקי את החיבור של המונים."]}]},fin];it.hints=H;}
 return it;}
function mkMixAddAny(){return mkMixAdd("own");}
function mixAddSession(o){var n=o.n||10,seen={},out=[],i,g;(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 (o.review||[]).filter(function(it){return it.topic==="mixadd";}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var plan=[["warm",false],["warm",true],["step",false],["step",true],["step",true],["step",false]],own=[];for(i=6;i<n;i++)own.push(["own",i%3!==2]);
 plan=plan.concat(shuf(own)).slice(out.length?Math.min(out.length,2):0);
 plan.forEach(function(k){if(out.length>=n)return;for(g=0;g<800;g++){var x=mkMixAdd(k[0],k[1]);if(x&&!seen[x.key]){seen[x.key]=1;x.hints=x.hints||HINTS.mixadd;x.ex="mixadd";out.push(x);return;}}});
 return out.slice(0,n);}
// ======== 27.11: fraction of a quantity (?section=fracqty), fraction word problems (?section=fracword), subtracting fractions (?section=fracsub) ========
var UNITW={2:"חצי",3:"שליש",4:"רבע",5:"חמישית",6:"שישית",8:"שמינית",10:"עשירית"};
function noLeak(it){if(it.stages[it.stages.length-1].t==="choice")return true;var re=new RegExp("(^|[^\\d/])"+String(it.ans).replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&")+"($|[^\\d/])"),t=it.prompt+" "+(it.expr||"")+" "+it.stages.map(function(s){return (s.q||"")+" "+(s.fields||[]).map(function(f){return f.lab||"";}).join(" ")+" "+(s.opts&&s.t!=="choice"?"":"");}).join(" ")+" "+(it.hints||[]).join(" ");return !re.test(t);}
function fqNums(unit,maxT){var ds=unit?[2,3,4,5,6,8,10]:[3,4,5,6,8,10,12],d=P(ds),k=R(2,unit?12:10),T=d*k,n=unit?1:R(2,d-1);if(T>(maxT||100)||gcd(n,d)!==1)return null;return {n:n,d:d,k:k,T:T};}
function mkFracQty(kind){var z=fqNums(kind==="warm"||kind==="unit",kind==="warm"?60:100);if(!z)return null;var n=z.n,d=z.d,k=z.k,T=z.T,A=k*n,useW=n===1&&UNITW[d]&&Math.random()<.8;
 var pr=useW?"כמה זה "+UNITW[d]+" מתוך "+T+"?":P(["כמה זה {"+fr(n,d)+"} מתוך "+T+"?","כמה זה {"+fr(n,d)+"} מ־"+T+"?"]);
 var it={topic:"fracqty",sub:kind,prompt:pr,expr:"",ans:A,stages:[numStage(A)],key:"fq"+n+"/"+d+"|"+T,fq:z,
  guide:n>1?["מחלקות את "+T+" ל־"+d+" חלקים שווים (חלקי המכנה): "+T+" : "+d+" = "+k+". זה {"+fr(1,d)+"} מתוך "+T+".","עכשיו כופלות במונה: לוקחות "+n+" חלקים כאלה – "+k+" × "+n+"."]:["{"+fr(1,d)+"} זה חלק אחד מתוך "+d+" חלקים שווים.","מחלקות את "+T+" ל־"+d+" חלקים שווים: "+T+" : "+d+". כמה יש בכל חלק?"]};
 if(kind==="step"){it.prompt="נפתור צעד אחר צעד: "+pr;
  it.stages=[{t:"fields",q:"שלב 1: מחלקות במכנה – כמה זה {"+fr(1,d)+"} מתוך "+T+"?",fields:[{lab:T+" : "+d,want:k,hints:["מחלקות את "+T+" ל־"+d+" חלקים שווים. איזה מספר כפול "+d+" נותן "+T+"?","היעזרי בלוח הכפל של "+d+"."]}]},
   {t:"fields",q:"שלב 2: כופלות במונה – כמה זה {"+fr(n,d)+"}? (לוקחות "+n+" חלקים כאלה)",fields:[{lab:k+" × "+n,want:A,hints:["כל חלק שווה "+k+". כמה זה "+n+" חלקים?","היעזרי בלוח הכפל."]}]}];
  it.hints=["בדקי שוב את השלב הזה, לאט – אפשר להיעזר בלוח הכפל.","עוד ניסיון אחד – מה השלב מבקש בדיוק?"];}
 else it.hints=["קודם מחלקות במכנה ("+T+" : "+d+") – כך יודעות כמה שווה חלק אחד.",n>1?"ואז כופלות במונה: כמה זה "+n+" חלקים?":"חלק אחד – זאת התשובה. בדקי את החילוק."];
 return noLeak(it)?it:null;}
function fracQtySession(o){return planSession(o,"fracqty",[["warm"],["warm"],["step"],["step"],["step"],["step"],["unit"],["own"],["own"],["own"]],mkFracQty,shuf);}
function planSession(o,topic,plan,mk,mix){var n=o.n||10,seen={},out=[],g;(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 (o.review||[]).filter(function(it){return it.topic===topic;}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var fixed=plan.slice(0,6),rest=mix(plan.slice(6));plan=fixed.concat(rest).slice(out.length?Math.min(out.length,2):0);
 plan.forEach(function(k){if(out.length>=n)return;for(g=0;g<800;g++){var x=mk.apply(null,k);if(x&&!seen[x.key]){seen[x.key]=1;x.hints=x.hints||HINTS[topic];x.ex=topic;out.push(x);return;}}});
 return out.slice(0,n);}
// --- word problems ---
var FQS=[["בכיתה של אמיליה יש T ילדים. F מהם הולכים לחוג ציור.","כמה ילדים הולכים לחוג ציור?","כמה ילדים לא הולכים לחוג ציור?","ילדים בכיתה"],
 ["לאמיליה יש T ₪. היא הוציאה F מהכסף על ספר.","כמה שקלים עלה הספר?","כמה שקלים נשארו לה?","שקלים"],
 ["בקופסה יש T עפרונות צבעוניים. F מהם אדומים.","כמה עפרונות אדומים יש בקופסה?","כמה עפרונות בקופסה אינם אדומים?","עפרונות"],
 ["בספר יש T עמודים. אמיליה קראה F מהספר.","כמה עמודים קראה אמיליה?","כמה עמודים נשאר לה לקרוא?","עמודים"],
 ["בגינה יש T פרחים. F מהם ורודים.","כמה פרחים ורודים יש בגינה?","כמה פרחים בגינה אינם ורודים?","פרחים"],
 ["בשקית יש T סוכריות. אמיליה נתנה לחברה F מהסוכריות.","כמה סוכריות נתנה אמיליה?","כמה סוכריות נשארו לאמיליה?","סוכריות"],
 ["באוטובוס של הטיול יש T מקומות. F מהמקומות תפוסים.","כמה מקומות תפוסים?","כמה מקומות פנויים?","מקומות"],
 ["אמיליה צריכה לתרגל T דקות. היא כבר תרגלה F מהזמן.","כמה דקות כבר תרגלה?","כמה דקות נשאר לה לתרגל?","דקות"],
 ["בסל יש T תפוחים. F מהתפוחים ירוקים.","כמה תפוחים ירוקים יש בסל?","כמה תפוחים בסל אינם ירוקים?","תפוחים"],
 ["בספרייה של הכיתה יש T ספרים. F מהם ספרי קומיקס.","כמה ספרי קומיקס יש?","כמה ספרים אינם ספרי קומיקס?","ספרים"]];
var FADD=[["אמיליה אכלה A מהעוגה, ואחיה אכל B מהעוגה.","איזה חלק מהעוגה אכלו יחד?"],["ביום ראשון אמיליה צבעה A מהציור, וביום שני צבעה עוד B מהציור.","איזה חלק מהציור צבעה בשני הימים יחד?"],["בבוקר מילאו A מהבריכה הקטנה, ובצהריים עוד B ממנה.","איזה חלק מהבריכה מילאו יחד?"]];
var FSUB=[["בבקבוק היו A ליטר מיץ. אמיליה שתתה B ליטר.","כמה ליטר מיץ נשארו בבקבוק?"],["לאמיליה היה סרט באורך A מטר. היא גזרה ממנו B מטר.","כמה מטר נשארו מהסרט?"],["בקערה היו A קילוגרם ענבים. אכלו B קילוגרם.","כמה קילוגרם ענבים נשארו?"]];
var FCMP=[["נועה","דנה","קראה","מהספר שלה","מי קראה חלק גדול יותר מהספר שלה?"],["אמיליה","מאיה","אכלה","מהפיצה שלה","מי אכלה חלק גדול יותר מהפיצה שלה?"],["יעל","תמר","עברה","מהמסלול","מי עברה חלק גדול יותר מהמסלול?"]];
var FMIX=[["ביום ראשון אמיליה הלכה X קילומטרים, וביום שני Y קילומטרים.","כמה קילומטרים הלכה בשני הימים יחד?"],["אמיליה קנתה X קילוגרם תפוחים ועוד Y קילוגרם אגסים.","כמה קילוגרם פירות קנתה בסך הכול?"],["האימון הראשון נמשך X שעות, והשני Y שעות.","כמה שעות נמשכו שני האימונים יחד?"]];
var FWASK=["חלק מתוך כמות","כמה נשאר אחרי שלוקחים חלק מהכמות","חיבור – כמה יחד","חיסור – כמה נשאר","השוואה – מי יותר"];
function askStage(c){var others=[0,1,2,3,4].filter(function(i){return i!==c&&!(c===1&&i===3)&&!(c===3&&i===1);}),op=shuf([c].concat(shuf(others).slice(0,2)));
 return {t:"choice",q:"שלב 1: מה שואלים בסיפור?",opts:op.map(function(i){return FWASK[i];}),ans:op.indexOf(c)};}
var STEPH=["בדקי שוב את השלב הזה – קראי שוב את הסיפור, לאט.","עוד ניסיון אחד – מה השלב מבקש בדיוק?"];
function mkFracWord(kind,type){if(!type)type=kind==="warm"?"part":P(["part","part","part","rest","rest","add","sub","cmp","mix"]);var it,s,i;
 if(type==="part"||type==="rest"){var z=fqNums(kind==="warm",type==="rest"?80:100);if(!z)return null;i=R(0,FQS.length-1);s=FQS[i];var n=z.n,d=z.d,k=z.k,T=z.T,part=k*n,A=type==="rest"?T-part:part;
  var story=s[0].replace("T",T).replace("F","{"+fr(n,d)+"}"),qq=type==="rest"?s[2]:s[1];
  it={topic:"fracword",sub:type,prompt:story+" "+qq,expr:"",ans:A,stages:[numStage(A)],key:"fw"+i+type+n+"/"+d+"|"+T,fw:{type:type,n:n,d:d,T:T},
   guide:["מה שואלים? "+qq,"המספרים: הכמות כולה היא "+T+", והחלק הוא {"+fr(n,d)+"}.",k!==A?"מחלקות במכנה: "+T+" : "+d+" = "+k+" – זה {"+fr(1,d)+"} מהכמות.":"מחלקות במכנה: "+T+" : "+d+" – כמה יש בכל חלק? זה {"+fr(1,d)+"} מהכמות."].concat(n>1?[k!==A?"כופלות במונה: "+k+" × "+n+".":"כופלות במונה: כמה זה "+n+" חלקים כאלה?"]:[]).concat(type==="rest"?["ובסוף מחסירות מהכמות כולה את החלק שלקחו."]:[])};
  if(kind==="step"){var st=[askStage(type==="rest"?1:0),{t:"fields",q:"שלב 2: אילו מספרים יש בסיפור?",fields:[{lab:"כל־הכמות",want:T,hints:["כמה "+s[3]+" יש בהתחלה?","חפשי בסיפור את המספר השלם."]},{lab:"מכנה",want:d,hints:["המכנה הוא המספר שלמטה בשבר.","המכנה מראה לכמה חלקים שווים מחלקים."]}]},
    {t:"fields",q:"שלב 3: כמה זה {"+fr(1,d)+"} מתוך "+T+"?",fields:[{lab:T+" : "+d,want:k,hints:["מחלקות את "+T+" ל־"+d+" חלקים שווים.","היעזרי בלוח הכפל של "+d+"."]}]}];
   if(n>1||type==="part")st.push({t:"fields",q:"שלב 4: כמה זה {"+fr(n,d)+"} מתוך "+T+"?",fields:[{lab:k+" × "+n,want:part,hints:["כל חלק שווה "+k+". כמה זה "+n+" חלקים?","היעזרי בלוח הכפל."]}]});
   if(type==="rest")st.push({t:"fields",q:"שלב "+(st.length+1)+": "+qq,fields:[{lab:T+" − "+part,want:A,hints:["מהכמות כולה מחסירות את החלק שלקחו.","בדקי את החיסור."]}]});
   it.stages=st;it.hints=STEPH;}
  else it.hints=["מחלקות את הכמות כולה במכנה, וכופלות במונה.",type==="rest"?"שימי לב: שואלים כמה נשאר – מחסירות את החלק מהכמות כולה.":"בדקי את החילוק ואת הכפל."];}
 else if(type==="add"||type==="sub"){var d1=P([2,3,4,5,6,8,10]),d2=P([2,3,4,5,6,8,10]),L=lcm(d1,d2);if(L>24)return null;var a=R(1,d1-1),b=R(1,d2-1);if(gcd(a,d1)!==1||gcd(b,d2)!==1)return null;
  var x=type==="add"?a*L/d1+b*L/d2:a*L/d1-b*L/d2;if(x<=0||(type==="add"&&x>=L))return null;var w=redF(x,L);i=R(0,2);s=(type==="add"?FADD:FSUB)[i];
  it={topic:"fracword",sub:type,prompt:s[0].replace("A","{"+fr(a,d1)+"}").replace("B","{"+fr(b,d2)+"}")+" "+s[1],expr:"",ans:frR(w),stages:[{t:"frac",want:w,whole:true,red:true}],raw:[x,L],key:"fw"+type+i+a+"/"+d1+"|"+b+"/"+d2,fw:{type:type,a:[a,d1],b:[b,d2]},
   guide:["מה שואלים? "+s[1],(type==="add"?"מחברים":"מחסירים")+" את שני השברים: {"+fr(a,d1)+"} "+(type==="add"?"+":"−")+" {"+fr(b,d2)+"}."].concat(d1!==d2?["מכנה משותף: "+L+". מרחיבות את שני השברים למכנה "+L+"."]:["המכנים שווים – "+(type==="add"?"מחברים":"מחסירים")+" רק את המונים."]).concat(redGuide([x,L]))};
  if(kind==="step"){var fin=it.stages[0];fin.q="שלב 3: "+(type==="add"?"מחברות":"מחסירות")+" את המונים (המכנה נשאר "+L+") – ובסוף מצמצמות. כתבי את התשובה:";
   it.stages=[askStage(type==="add"?2:3),{t:"fields",q:"שלב 2: מה המכנה המשותף הקטן ביותר של {"+fr(a,d1)+"} ו־{"+fr(b,d2)+"}?",fields:[{lab:"מכנה־משותף",want:L,hints:["חפשי מספר שמתחלק גם ב־"+d1+" וגם ב־"+d2+".","הכי קטן שאפשר."]}]},fin];it.hints=STEPH;}
  else it.hints=["מוצאות מכנה משותף, מרחיבות, ואז "+(type==="add"?"מחברות":"מחסירות")+" את המונים.","ובסוף – מצמצמות."];}
 else if(type==="cmp"){var e1=P([3,4,5,6,8,10,12]),e2=P([3,4,5,6,8,10,12]);if(e1===e2)return null;var p=R(1,e1-1),q=R(1,e2-1);if(gcd(p,e1)!==1||gcd(q,e2)!==1||p*e2===q*e1)return null;var L2=lcm(e1,e2);if(L2>40)return null;
  i=R(0,2);s=FCMP[i];var big=p*e2>q*e1?0:1,pr2=s[0]+" "+s[2]+" {"+fr(p,e1)+"} "+s[3]+", ו"+s[1]+" "+s[2]+" {"+fr(q,e2)+"} "+s[3]+". "+s[4];
  it={topic:"fracword",sub:"cmp",prompt:pr2,expr:"",ans:[s[0],s[1]][big],stages:[{t:"choice",q:"",opts:[s[0],s[1]],ans:big}],key:"fwc"+i+p+"/"+e1+"|"+q+"/"+e2,fw:{type:"cmp",a:[p,e1],b:[q,e2]},
   guide:["מה שואלים? "+s[4],"משווים בין {"+fr(p,e1)+"} ל־{"+fr(q,e2)+"}.","מרחיבות את שני השברים למכנה משותף ("+L2+") ומשוות את המונים."]};
  if(kind==="step"){it.stages=[askStage(4),{t:"fields",q:"שלב 2: מרחיבות את שני השברים למכנה "+L2+":",fields:[{lab:fr(p,e1)+" = □/"+L2,want:p*L2/e1,hints:["בכמה כופלים את "+e1+" כדי לקבל "+L2+"? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."]},{lab:fr(q,e2)+" = □/"+L2,want:q*L2/e2,hints:["בכמה כופלים את "+e2+" כדי לקבל "+L2+"? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."]}]},{t:"choice",q:"שלב 3: "+s[4],opts:[s[0],s[1]],ans:big}];it.hints=STEPH;}
  else it.hints=["מרחיבות את שני השברים לאותו מכנה, ואז משוות את המונים.","המונה הגדול יותר – החלק הגדול יותר."];}
 else{var z2=mixAddNums(false,Math.random()<.5);if(!z2)return null;var W1=z2[0],n1=z2[1],f1=z2[2],W2=z2[3],n2=z2[4],f2=z2[5],c=z2[6];if(W1>6||W2>6)return null;i=R(0,2);s=FMIX[i];
  var fin2={t:"fields",mixed:true,red:true,q:kind==="step"?"שלב 3: מחברות שלמים ושברים (ואם יצא שבר של 1 או יותר – מוציאות שלם). בסוף מצמצמות:":"",fields:[{lab:"שלמים",want:c.W,hints:["מחברים את השלמים – ואם השבר יצא 1 או יותר, מוסיפים עוד שלם.","בדקי את מספר השלמים."]},{lab:"מונה",want:c.r,hints:["מחברים את המונים אחרי שהמכנים שווים.","בדקי את המונה – ואם אפשר לצמצם."]},{lab:"מכנה",want:c.d,hints:["המכנה: המכנה המשותף – ואחרי צמצום, אם אפשר.","בדקי שצמצמת עד הסוף."]}]};
  it={topic:"fracword",sub:"mix",prompt:s[0].replace("X","{"+W1+" "+fr(n1,f1)+"}").replace("Y","{"+W2+" "+fr(n2,f2)+"}")+" "+s[1]+" (כתבי כמספר מעורב)",expr:"",ans:c.W+" "+fr(c.r,c.d),stages:[fin2],raw:[c.x%c.L,c.L],key:"fwm"+i+W1+"_"+n1+"/"+f1+"|"+W2+"_"+n2+"/"+f2,fw:{type:"mix",ma:[W1,n1,f1,W2,n2,f2]},
   guide:["מה שואלים? "+s[1],"מחברים: קודם את השלמים ("+W1+" + "+W2+"), ואחר כך את השברים עם מכנה משותף ("+c.L+").","יצא שבר של 1 או יותר? מוציאים ממנו שלם ומוסיפים לשלמים."].concat(redGuide([c.x%c.L,c.L]))};
  if(kind==="step"){it.stages=[askStage(2),{t:"fields",q:"שלב 2: מה המכנה המשותף הקטן ביותר?",fields:[{lab:"מכנה־משותף",want:c.L,hints:["חפשי מספר שמתחלק גם ב־"+f1+" וגם ב־"+f2+".","הכי קטן שאפשר."]}]},fin2];it.hints=STEPH;}
  else it.hints=["מחברים שלמים לחוד ושברים לחוד (עם מכנה משותף).","יצא שבר של 1 או יותר? מוציאים שלם. ובסוף – מצמצמים."];}
 return noLeak(it)?it:null;}
function fracWordSession(o){return planSession(o,"fracword",[["warm","part"],["warm","part"],["step","part"],["step","rest"],["step",P(["add","sub","mix"])],["step","cmp"],["own","part"],["own","rest"],["own",P(["add","sub","mix"])],["own",P(["part","cmp"])]],mkFracWord,shuf);}
// --- subtracting fractions ---
function mkFracSub(kind){var d1,d2,a,b,sub;
 if(kind==="warm"||kind==="same"){d1=d2=R(3,12);a=R(2,d1-1);b=R(1,a-1);sub="same";}
 else if(kind==="one"){d1=1;a=1;d2=R(3,12);b=R(1,d2-1);sub="whole";}
 else{var rel=Math.random()<.35;if(rel){d2=R(2,6);d1=d2*P([2,2,3,4]);if(d1>12)return null;if(Math.random()<.5){var t=d1;d1=d2;d2=t;}}else{d1=R(2,12);d2=R(2,12);if(d1===d2||d1%d2===0||d2%d1===0)return null;}
  a=R(1,d1-1);b=R(1,d2-1);if(gcd(a,d1)!==1||gcd(b,d2)!==1)return null;sub=rel?"rel":"unrel";}
 var L=lcm(d1,d2);if(L>30)return null;var x=a*L/d1-b*L/d2;if(x<=0)return null;var w=redF(x,L),A=d1===1?"1":fr(a,d1),e=A+" − "+fr(b,d2)+" =",wb=redF(b,d2);if(w[0]===wb[0]&&w[1]===wb[1])return null;
 if(kind==="step"&&d1===d2)return null;
 var G=d1===1?["כותבות את 1 כשבר עם המכנה "+d2+": 1 = "+fr(d2,d2)+".","מחסירות את המונים. המכנה נשאר "+d2+"."]:d1===d2?["אותו מכנה – מחסירות רק את המונים: "+a+" − "+b+".","המכנה נשאר "+d1+"."]:gd([a,d1],[b,d2],"-").slice(0,3);
 G=G.concat(redGuide([x,L]));
 var it={topic:"fracsub",sub:kind==="step"?"step":kind==="warm"?"warm":sub,prompt:kind==="warm"?"חימום – כמה יוצא?":kind==="step"?"נחסיר צעד אחר צעד:":"כמה יוצא?",expr:e,ans:frR(w),stages:[{t:"frac",want:w,whole:true,red:true}],raw:[x,L],key:"fs"+e,fs:{a:[a,d1],b:[b,d2]},guide:G};
 if(kind==="step"){var m1=L/d1,m2=L/d2,fin=it.stages[0];fin.q="שלב 3: \u2066"+fr(a*m1,L)+" − "+fr(b*m2,L)+"\u2069 – מחסירות את המונים (המכנה נשאר) – ובסוף מצמצמות:";
  it.stages=[{t:"fields",q:"שלב 1: מה המכנה המשותף הקטן ביותר?",fields:[{lab:"מכנה־משותף",want:L,hints:["כתבי את הכפולות של "+Math.max(d1,d2)+": איזו מהן מתחלקת גם ב־"+Math.min(d1,d2)+"?","המכנה המשותף הקטן ביותר מתחלק גם ב־"+d1+" וגם ב־"+d2+"."]}]},
   {t:"fields",q:"שלב 2: מרחיבות את שני השברים למכנה "+L+":",fields:[{lab:fr(a,d1)+" = □/"+L,want:a*m1,hints:["בכמה כופלים את "+d1+" כדי לקבל "+L+"? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."]},{lab:fr(b,d2)+" = □/"+L,want:b*m2,hints:["בכמה כופלים את "+d2+" כדי לקבל "+L+"? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."]}]},fin];
  it.hints=["בדקי שוב את השלב הזה, לאט – אפשר להיעזר בלוח הכפל.","עוד ניסיון אחד – מה השלב מבקש בדיוק?"];}
 return it;}
function fracSubSession(o){return planSession(o,"fracsub",[["warm"],["warm"],["step"],["step"],["step"],["step"],["diff"],["diff"],["same"],[P(["one","diff"])]],mkFracSub,shuf);}
function mkFracQtyAny(){return mkFracQty(Math.random()<.3?"unit":"own");}
function mkFracWordAny(){return mkFracWord("own");}
function mkFracSubAny(){return mkFracSub(P(["diff","diff","same","one"]));}
// ======== 29.11 / 30.11: comparing fractions (?section=fcmp) – the six rules from Orly's board «השוואת שברים» (30.11) ========
// 1 מכנים זהים · 2 מונים זהים · 3 השוואה לחצי · 4 השוואה לשלם (שבר גדול משלם מול שבר קטן משלם) · 5 מכנה משותף · 6 הכי קרוב לשלם (החלק החסר קטן יותר)
var CMPM={den:"מכנים זהים",num:"מונים זהים",half:"השוואה לחצי",over1:"השוואה לשלם",common:"מכנה משותף",close:"הכי קרוב לשלם"};
var CMPN={den:1,num:2,half:3,over1:4,common:5,close:6};
var CMPRULE="איזה כלל מהלוח מתאים כאן? מכנים זהים? מונים זהים? השוואה לחצי? השוואה לשלם? הכי קרוב לשלם? או מכנה משותף?";
function cmpPair(m,eq){var p,q,r,s,t,k1,k2;
 if(m==="den"){q=R(3,12);p=R(1,q-1);r=R(1,q-1);if(p===r)return null;s=q;}
 else if(m==="num"){p=R(1,5);q=R(p+1,12);s=R(p+1,12);if(q===s)return null;r=p;}
 else if(m==="half"){q=R(3,12);s=R(3,12);if(q===s)return null;p=R(1,q-1);r=R(1,s-1);if(2*p===q||2*r===s||(2*p>q)===(2*r>s))return null;if(p===r)return null;}
 else if(m==="over1"){q=R(2,10);p=R(q+1,2*q-1);s=R(2,12);r=R(1,s-1);if(gcd(p,q)!==1||gcd(r,s)!==1&&Math.random()<.7)return null;}
 else if(m==="close"){var miss=Math.random()<.75?1:2;q=R(miss+2,12);s=R(miss+2,12);if(q===s)return null;p=q-miss;r=s-miss;if(gcd(p,q)!==1&&Math.random()<.7)return null;}
 else{if(eq){var b=R(2,6),a=R(1,b-1);if(gcd(a,b)!==1)return null;k1=R(1,6);k2=R(1,6);if(k1===k2||b*k1>12||b*k2>12)return null;p=a*k1;q=b*k1;r=a*k2;s=b*k2;}
  else{q=R(2,12);s=R(2,12);if(q===s)return null;p=R(1,q-1);r=R(1,s-1);if(p===r||p*s===r*q)return null;if(gcd(p,q)!==1||gcd(r,s)!==1)return null;}
  if(lcm(q,s)>36)return null;}
 if(Math.random()<.5){t=p;p=r;r=t;t=q;q=s;s=t;}
 return [p,q,r,s];}
function cmpOpts(p,q,r,s){return ["{"+fr(p,q)+"}","{"+fr(r,s)+"}","הם שווים"];}
function cmpAns(p,q,r,s){var d=p*s-r*q;return d>0?0:d<0?1:2;}
function cmpName(m){return "כלל "+CMPN[m]+": «"+CMPM[m]+"»";}
function cmpGuide(m,p,q,r,s){var L=lcm(q,s),N=cmpName(m)+".";
 if(m==="den")return [N+" לשני השברים אותו מכנה ("+q+") – כל החלקים באותו גודל.","כשהמכנים זהים, השבר הגדול הוא בעל המונה הגדול יותר. משוות את המונים."];
 if(m==="num")return [N+" בשני השברים לוקחות אותו מספר חלקים ("+p+").","כשהמונים זהים, השבר הגדול הוא בעל המכנה הקטן יותר: פחות חלקים – וכל חלק גדול יותר."];
 if(m==="half")return [N+" חצי זה כשהמונה הוא בדיוק חצי מהמכנה.","בודקות כל שבר לבד: האם הוא קטן מחצי או גדול מחצי?","שבר שגדול מחצי – גדול משבר שקטן מחצי."];
 if(m==="over1")return [N+" שבר שהמונה שלו גדול מהמכנה – גדול משלם. שבר שהמונה שלו קטן מהמכנה – קטן משלם.","בודקות כל שבר: גדול משלם או קטן משלם? שבר שגדול משלם – גדול משבר שקטן משלם."];
 if(m==="close")return [N+" בודקות כמה חסר לכל שבר כדי להגיע לשלם.","משוות את החלקים החסרים (כמו בכלל מונים זהים). למי שחסר חלק קטן יותר – הוא הכי קרוב לשלם, ולכן גדול יותר."];
 return [N+" מוצאות מכנה משותף ל־"+q+" ול־"+s+": "+L+".","מרחיבות את שני השברים למכנה "+L+" (כופלות מונה ומכנה באותו מספר) – עכשיו המכנים זהים.","משוות את המונים: מונה גדול יותר – שבר גדול יותר. מונים שווים – השברים שווים."];}
var CMPH1={den:"המכנים זהים – משווים רק את המונים.",num:"המונים זהים – בדקי את המכנים: מכנה קטן יותר = חלקים גדולים יותר.",half:"השווי כל שבר לחצי: המונה יותר או פחות מחצי המכנה?",over1:"בדקי כל שבר: המונה גדול מהמכנה (גדול משלם) או קטן ממנו (קטן משלם)?",close:"כמה חסר לכל שבר עד שלם? חסר פחות = קרוב יותר לשלם.",common:"מוצאות מכנה משותף, מרחיבות, ומשוות את המונים. ייתכן שהשברים שווים."};
function mkFcmpSt(kind,m,eq){if(!m)m=P(["common","common","den","num","half","over1","close"]);var z=cmpPair(m,eq);if(!z)return null;
 var p=z[0],q=z[1],r=z[2],s=z[3],A="{"+fr(p,q)+"}",B="{"+fr(r,s)+"}",an=cmpAns(p,q,r,s),op=cmpOpts(p,q,r,s),L=lcm(q,s);
 var XH=["בכמה כופלים את המכנה כדי לקבל את המכנה המשותף? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."],MH=["שלם אחד = כל החלקים (המונה שווה למכנה). כמה חלקים חסרים עד שלם?","חיסור: המכנה פחות המונה."],fin={t:"choice",q:"",opts:op,ans:an},pr=P(["איזה שבר גדול יותר?","מי גדול יותר?"]);
 var it={topic:"fcmpst",sub:kind==="step"?"st-"+m:m,prompt:kind==="warm"?"חימום – "+cmpName(m)+": "+pr:pr,expr:fr(p,q)+" ? "+fr(r,s),ans:an===2?"שווים":fr([p,r][an],[q,s][an]),stages:[fin],key:"fx"+[fr(p,q),fr(r,s)].sort().join("|"),cmp:{m:m,a:[p,q],b:[r,s]},guide:cmpGuide(m,p,q,r,s),
  hints:[CMPH1[m],CMPRULE+(kind==="own"?"":" כאן: «"+CMPM[m]+"».")]};
 if(kind==="step"){it.prompt="נשווה צעד אחר צעד – "+cmpName(m)+".";
  var half=function(x,d,n){return {t:"choice",q:"שלב "+n+": {"+fr(x,d)+"} – קטן מחצי או גדול מחצי? (חצי של "+d+" זה "+(d%2?Math.floor(d/2)+" וחצי":d/2)+")",opts:["קטן מחצי","גדול מחצי"],ans:2*x>d?1:0};};
  var one=function(x,d,n){return {t:"choice",q:"שלב "+n+": {"+fr(x,d)+"} – גדול משלם או קטן משלם?",opts:["גדול משלם","קטן משלם"],ans:x>d?0:1};};
  if(m==="common"){fin.q="שלב 3: עכשיו המכנים זהים – משוות את המונים. איזה שבר גדול יותר?";
   it.stages=[{t:"fields",q:"שלב 1: מה המכנה המשותף הקטן ביותר של "+q+" ו־"+s+"?",fields:[{lab:"מכנה־משותף",want:L,hints:["כתבי את הכפולות של המכנה הגדול: איזו מהן מתחלקת גם במכנה הקטן?","המכנה המשותף הקטן ביותר מתחלק בשני המכנים."]}]},
    {t:"fields",q:"שלב 2: מרחיבות את שני השברים למכנה "+L+":",fields:[{lab:fr(p,q)+" = □/"+L,want:p*L/q,hints:XH},{lab:fr(r,s)+" = □/"+L,want:r*L/s,hints:XH}]},fin];}
  else if(m==="half"){fin.q="שלב 3: אז איזה שבר גדול יותר?";it.stages=[half(p,q,1),half(r,s,2),fin];}
  else if(m==="over1"){fin.q="שלב 3: אז איזה שבר גדול יותר?";it.stages=[one(p,q,1),one(r,s,2),fin];}
  else if(m==="close"){fin.q="שלב 4: אז איזה שבר הכי קרוב לשלם – וגדול יותר?";var mq=q-p,ms=s-r;
   it.stages=[{t:"fields",q:"שלב 1: כמה חסר ל־"+A+" כדי להגיע לשלם?",fields:[{lab:"□/"+q,want:mq,hints:MH}]},
    {t:"fields",q:"שלב 2: כמה חסר ל־"+B+" כדי להגיע לשלם?",fields:[{lab:"□/"+s,want:ms,hints:MH}]},
    {t:"choice",q:"שלב 3: איזה חלק חסר קטן יותר?",opts:["{"+fr(mq,q)+"}","{"+fr(ms,s)+"}"],ans:mq*s<ms*q?0:1},fin];}
  else if(m==="den"){fin.q="שלב 2: כשהמכנים זהים, השבר הגדול הוא בעל המונה הגדול יותר. איזה שבר גדול יותר?";it.stages=[{t:"choice",q:"שלב 1: מה זהה בשני השברים?",opts:["המכנים","המונים"],ans:0},fin];}
  else{fin.q="שלב 2: כשהמונים זהים, השבר הגדול הוא בעל המכנה הקטן יותר. איזה שבר גדול יותר?";it.stages=[{t:"choice",q:"שלב 1: מה זהה בשני השברים?",opts:["המכנים","המונים"],ans:1},fin];}}
 return it;}
function fcmpSession(o){var pool=shuf(["den","num","half","close","over1"]).slice(0,2);
 var plan=[["warm","den"],["warm","num"],["step","common"],["step","close"],["step","common"],["step","over1"],["step",P(["half","num"])],["own","common"],["own",pool[0]],["own",pool[1]]];
 var fixed=plan.slice(0,7),own=shuf(plan.slice(7));plan=fixed.concat(own);var ci=[];plan.forEach(function(k,i){if(k[1]==="common")ci.push(i);});var e=P(ci);plan[e]=plan[e].concat([true]);
 return planSession(o,"fcmpst",plan,mkFcmpSt,function(a){return a;});}
function mkFcmpStAny(){return mkFcmpSt("own",null,Math.random()<.15);}
// ======== 3.12: «חזרה לקראת המחצית» (?section=midrev) – Orly's review sheet, parts א–ג (child title has no test words); ?section=fdiv – fraction as division ========
var MIDT="חזרה לקראת המחצית";
function fmtN(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function mrIt(kind,part,o){var it={topic:"midrev",sub:kind,part:part,prompt:o.prompt,expr:o.expr||"",ans:o.ans,stages:o.stages,key:"mr:"+kind+":"+o.key,guide:o.guide,hints:o.hints,orig:!!o.orig};if(o.col)it.col=o.col;if(o.txt)it.txt=o.txt;return it;}
var MRH=["חשבי לאט, צעד אחר צעד – ואפשר לכתוב את דרך הפתרון על דף.","בדקי שוב את החישוב, ואם צריך – חשבי בדרך אחרת."];
// --- א: vertical add / subtract (sheet q1)
function mrCol(orig){var add,a,b;
 if(orig){var o=P([[4786,597,true],[5203,1468,false],[7010,364,false]]);a=o[0];b=o[1];add=o[2];}
 else{add=Math.random()<.5;if(add){a=R(1200,9800);b=R(120,980);if((a%10)+(b%10)<10)return null;}
  else{a=R(2100,9900);b=R(210,a-400);if(!((a%10<b%10)||(Math.floor(a/10)%10<Math.floor(b/10)%10)))return null;}}
 var ans=add?a+b:a-b;
 return mrIt("col","a",{prompt:"פתרי במאונך:",ans:ans,col:{a:a,b:b,op:add?"+":"−"},stages:[numStage(ans)],key:a+(add?"+":"-")+b,orig:orig,
  hints:["התחילי מעמודת האחדות – הכי ימינה.",add?"בדקי כל עמודה: אם הסכום 10 או יותר – כותבים את האחדות ומעבירים 1 לעמודה הבאה.":"בדקי כל עמודה: אם הספרה למעלה קטנה מהספרה שמתחת – פורטים מהשכנה משמאל."],
  guide:add?["מחברים עמודה עמודה, מימין לשמאל – מהאחדות.","כשהסכום בעמודה הוא 10 או יותר – כותבים את הספרה האחרונה ומעבירים 1 לעמודה הבאה.","בסוף בודקות: חיסור אחד המחוברים מהסכום מחזיר את המחובר השני."]
   :["מחסירים עמודה עמודה, מימין לשמאל – מהאחדות.","כשהספרה למעלה קטנה מהספרה שמתחת – פורטים מהעמודה משמאל (גם דרך אפס: פורטים הלאה).","בסוף בודקות: חיבור התוצאה והמחוסר צריך להחזיר את המספר הראשון."]});}
// --- א: division and multiplication exactly as on the sheet (q1)
function mrDiv(orig){var a,b,q;if(orig){var o=P([[852,4],[488,8]]);a=o[0];b=o[1];}else{b=R(3,9);q=R(45,490);a=b*q;if(a<200||a>4500||(a===852&&b===4)||(a===488&&b===8))return null;}
 var ans=a/b;return mrIt("div","a",{prompt:"פתרי (אפשר לכתוב את דרך הפתרון על דף):",expr:fmtN(a)+" : "+b+" =",ans:ans,stages:[numStage(ans)],key:a+":"+b,orig:orig,
  hints:["חלקי ספרה אחרי ספרה, מהספרה השמאלית: כמה פעמים המחלק נכנס? מה שנשאר עובר לספרה הבאה.","בדקי בכפל: המנה כפול המחלק צריכה לתת את המספר שחילקת."],
  guide:["מתחילים מהספרה השמאלית ובודקים כמה פעמים המחלק ("+b+") נכנס בה.","כופלים, מחסירים, ומורידים את הספרה הבאה – וממשיכים.","בודקות בכפל: מנה × מחלק = המחולק."]});}
function mrMul(orig){var a,b,r2;if(orig){var o=P([[45,30],[346,57]]);a=o[0];b=o[1];}else if(Math.random()<.5){a=R(12,99);b=10*R(2,9);if(a===45&&b===30)return null;}else{a=R(120,490);b=R(13,69);if(b%10===0||(a===346&&b===57))return null;}
 var ans=a*b;r2=b%10===0;
 return mrIt("mul","a",{prompt:"פתרי (אפשר לכתוב את דרך הפתרון על דף):",expr:fmtN(a)+" × "+b+" =",ans:ans,stages:[numStage(ans)],key:a+"x"+b,orig:orig,
  hints:r2?["כפלי קודם בלי האפס שבסוף המספר העגול, ואחר כך הוסיפי אותו.","אפשר לחשוב כך: כפל במספר העשרות, ואז כפל ב־10."]
   :["בכפל דו־ספרתי במאונך: קודם כופלים בספרת האחדות, אחר כך בעשרות (עם 0 בסוף), ובסוף מחברים.","בדקי את השורה השנייה – זכרת לשים 0 במקום האחדות?"],
  guide:r2?[b+" = "+(b/10)+" × 10.","מכפילים את "+a+" ב־"+(b/10)+" ואחר כך ב־10 (מוסיפים אפס בסוף).","בודקות באומדן: התשובה צריכה להיות קרובה לכפל של מספרים עגולים."]
   :["כופלים את המספר הראשון בספרת האחדות של המספר השני.","כופלים את המספר הראשון בספרת העשרות (ושמים 0 במקום האחדות).","מחברים את שתי השורות ובודקות באומדן שהתוצאה הגיונית."]});}
// --- א: missing number (sheet q2 א–ו)
function mrMiss(orig,only){var L=only||P(["A","B","C","D","E","F","G","H"]),e,ans,hs,gd,key;
 if(L==="A"){var N=orig?2450:R(1000,9999),plus=!orig&&Math.random()<.5;ans=0;e=fmtN(N)+(plus?" + □":" − □")+" = "+fmtN(N);key="A"+N+(plus?"p":"m");
  hs=["חשבי: איזה מספר אפשר לחסר או לחבר בלי לשנות את התוצאה?","אם התוצאה היא אותו מספר שהתחלנו ממנו – כמה שינינו?"];gd=["התוצאה שווה למספר שהתחלנו ממנו, לכן לא הוספנו ולא הורדנו כלום.","בדקות: מציבות את המספר שמצאת במקום הריבוע."];}
 else if(L==="B"){var M0=orig?3618:R(1000,9999),t=orig?0:R(0,2);ans=t===0?M0:1;e=t===0?"□ × 1 = "+fmtN(M0):t===1?fmtN(M0)+" × □ = "+fmtN(M0):fmtN(M0)+" : □ = "+fmtN(M0);key="B"+M0+t;
  hs=["מה קורה לכל מספר כשמכפילים או מחלקים אותו ב־1?","חשבי: איזה מספר צריך להיות בריבוע כדי שהתוצאה תהיה אותו מספר?"];gd=["כפל או חילוק ב־1 לא משנים את המספר.","מציבות את המספר שמצאת ובודקות."];}
 else if(L==="C"||L==="D"){var b=orig?4:R(2,9),c=orig?3:R(2,9),a=orig?5:R(2,9);
  if(L==="C"){ans=b*c+a;e="(□ − "+(orig?5:a)+") : "+b+" = "+c;}else{if(orig){b=7;c=2;a=6;}if(b*c<=a)return null;ans=b*c-a;e="(□ + "+a+") : "+b+" = "+c;}
  if(L==="C"&&orig){}key=L+a+"|"+b+"|"+c;
  hs=["עבדי מהסוף להתחלה בפעולות ההפוכות: ההפכית של חילוק היא כפל.","קודם מצאי מה המספר בתוך הסוגריים, ואז השתמשי בפעולה ההפוכה של החיבור או החיסור."];
  gd=["מה שבתוך הסוגריים חולק במספר ויצא המנה – לכן הוא שווה למנה כפול המחלק.","עכשיו הפעולה ההפוכה: אם הפחיתו – מחברים, אם הוסיפו – מחסירים.","מציבות את המספר במקום הריבוע ובודקות שהתוצאה נכונה."];}
 else if(L==="E"){var x=orig?15:R(12,25),y=orig?30:10*R(2,5),z=orig?22:R(11,28);if(!orig&&z===y)return null;ans=y+z;e=x+" × □ − "+x+" × "+y+" = "+x+" × "+z;key="E"+x+"|"+y+"|"+z;
  hs=["בכל החלקים מכפילים באותו מספר (חוק הפילוג). חשבי רק על המספרים שמוכפלים בו.","אם a × □ − a × b = a × c, אז □ − b = c."];gd=["אפשר \"להוציא\" את הגורם המשותף: ההפרש בין המספרים שמוכפלים בו שווה למספר שבצד ימין.","מחפשות מספר שאם נחסיר ממנו את המספר הנתון, נקבל את המספר שבצד ימין."];}
 else if(L==="G"){var a0=orig?715:R(200,850),b0=orig?105:R(40,180),d0=orig?15:P([10,15,20,25,-10,-15,-20]),c0=b0+d0;if(a0-d0<=0||c0<=0)return null;ans=a0-d0;e=a0+" + "+b0+" = □ + "+c0;key="G"+a0+"|"+b0+"|"+c0;
  hs=["השווי בין שני הצדדים: בכמה גדל (או קטן) המספר השני בצד ימין?","כדי שהסכום יישאר שווה, אם מחובר אחד גדל – המחובר השני צריך לקטון באותו סכום."];
  gd=["אפשר למצוא את הסכום בצד שמאל, ואז לחסר ממנו את המספר שמופיע בצד ימין.","דרך קצרה: רואים בכמה השתנה המחובר השני, ומשנים את המחובר הראשון בכיוון ההפוך.","מציבות את המספר במקום הריבוע ובודקות ששני הצדדים שווים."];}
 else if(L==="H"){var m0=orig?2:P([2,3,4]),x0=orig?8:R(3,12),unk=orig?2:R(2,9),res=orig?30:10*R(2,6),tot=res+m0*(x0+unk);if(!orig&&tot===50&&m0===2&&x0===8)return null;ans=unk;e=tot+" − "+m0+" × ("+x0+" + □) = "+res;key="H"+tot+"|"+m0+"|"+x0+"|"+unk;
  hs=["עבדי לפי סדר פעולות מהחוץ פנימה: כמה צריך להחסיר מהמספר הראשון כדי לקבל את התוצאה?","עכשיו חלקי במספר שלפני הסוגריים כדי למצוא מה שווה הביטוי שבתוך הסוגריים."];
  gd=["מוצאים כמה שווה כל החלק של הכפל: ההפרש בין המספר הראשון לתוצאה.","מחלקים במספר שלפני הסוגריים כדי למצוא את סכום הסוגריים.","מחסירים את המספר הידוע שבסוגריים ובודקות בהצבה."];}
 else{var u=orig?9:R(3,9),v=orig?12:R(10,15),w=orig?20:v+R(3,9);ans=w-v;e=u+" × "+v+" + "+u+" × □ = "+u+" × "+w;key="F"+u+"|"+v+"|"+w;
  hs=["בכל החלקים מכפילים באותו מספר (חוק הפילוג). חשבי רק על המספרים שמוכפלים בו.","אם a × b + a × □ = a × c, אז b + □ = c."];gd=["אפשר \"להוציא\" את הגורם המשותף: סכום המספרים שמוכפלים בו שווה למספר שבצד ימין.","כמה צריך להוסיף למספר הנתון כדי להגיע למספר שבצד ימין?"];}
 return mrIt("miss","a",{prompt:"השלימי את המספר החסר:",expr:e,ans:ans,stages:[numStage(ans)],key:key,orig:orig,hints:hs,guide:gd,letter:L});}
// --- א: explain without solving (sheet q3)
function mrDist(orig){var a,b,N;if(orig){a=6;b=5;N=437;}else{a=R(4,9);b=Math.random()<.7?a-1:a-2;N=R(120,989);if(N%10===0||N===437)return null;}
 var ans=(a-b)*N;return mrIt("dist","a",{prompt:"תרגיל א': "+a+" × "+N+" · תרגיל ב': "+b+" × "+N+". בכמה גדולה התוצאה של תרגיל א' מהתוצאה של תרגיל ב'? הסבירי בלי לפתור את התרגילים – וכתבי רק את התשובה:",ans:ans,stages:[numStage(ans)],key:a+"|"+b+"|"+N,orig:orig,
  hints:["אין צורך לחשב! בכמה \"קבוצות\" שונים שני התרגילים?","כל קבוצה כזו שווה למספר שמוכפל בשני התרגילים."],
  guide:["בתרגיל א' יש יותר קבוצות מבתרגיל ב' – ההפרש הוא מספר הקבוצות העודפות.","כל קבוצה עודפת שווה למספר השני שבכפל.","מכפילים את מספר הקבוצות העודפות במספר זה."]});}
// --- א: estimation (sheet q4)
var ESTN=[["בקופסה אחת","עפרונות","קופסאות"],["בארגז אחד","בקבוקים","ארגזים"],["בשקית אחת","סוכריות","שקיות"],["במדף אחד","ספרים","מדפים"],["בחבילה אחת","מדבקות","חבילות"]];
function mrEst(orig){if((orig&&Math.random()<.5)||(!orig&&Math.random()<.5)){var a0,b0,est0,vals0,opts0;
  if(orig){a0=624;b0=21;est0=30;vals0=[3,30,312,300];}
  else{var q0=10*R(2,8),d0=10*R(2,6)+P([-1,1,2]);a0=q0*Math.round(d0/10)*10+R(-18,24);if(a0<200||(a0===624&&d0===21))return null;b0=d0;est0=q0;vals0=[Math.round(q0/10),q0,q0*10,Math.round(a0/2)];if(new Set(vals0).size<4||vals0.some(function(v){return v<=0;}))return null;}
  opts0=vals0.map(fmtN);
  return mrIt("est","a",{prompt:"בלי לחשב במדויק, בחרי את המספר הקרוב ביותר לתוצאת התרגיל:",expr:fmtN(a0)+" : "+b0+" =",ans:fmtN(est0),stages:[{t:"choice",q:"אומדן:",opts:opts0,ans:vals0.indexOf(est0)}],key:"div"+a0+":"+b0,orig:orig,
   hints:["עגלי את שני המספרים למספרים עגולים שקל לחלק בראש.","בדקי בכפל: התשובה שבחרת כפול המחלק צריכה להיות קרובה למחולק!"],
   guide:["מעגלים את המחלק לעשרות הקרובות ואת המחולק למאות הקרובות.","מחלקים את המספרים העגולים בראש.","בודקים בכפל הפוך: המנה האומדנית × המחלק ≈ המחולק."]});}
 var a,b,nn;if(orig){a=60;b=39;nn=ESTN[0];}else{a=10*R(2,8);b=10*R(1,8)+P([1,2,8,9]);nn=P(ESTN);if(a===60&&b===39)return null;}
 var rb=Math.round(b/10)*10,est=a*rb,alt=a*(rb>b?rb-10:rb+10),vals=[est,est/10,est*10,alt];if(new Set(vals).size<4||alt<=0)return null;vals.sort(function(x,y){return x-y;});
 var opts=vals.map(function(v){return "כ־"+fmtN(v)+" "+nn[1];});
 return mrIt("est","a",{prompt:nn[0]+" יש כ־"+a+" "+nn[1]+". כמה "+nn[1]+" בערך יש ב־"+b+" "+nn[2]+"?",ans:"כ־"+fmtN(est)+" "+nn[1],stages:[{t:"choice",q:"אומדן:",opts:opts,ans:vals.indexOf(est)}],key:a+"x"+b+nn[1],orig:orig,
  hints:["לאיזה מספר עגול קרוב "+b+"?","עגלי, כפלי, ובדקי שמספר האפסים הגיוני."],
  guide:["מעגלים את "+b+" לעשרות הקרובות.","כופלים את "+a+" במספר העגול – קודם בלי האפסים, ואז מוסיפים את האפסים.","בודקות: התשובה צריכה להיות קרובה לכפל המקורי, לא פי 10 ולא פי 10 פחות."]});}
// --- ב: multi-step word problem (sheet q5)
var WPT=[["בספרייה העירונית יש A ספרים. בספריית בית הספר יש B ספרים. בשתי הספריות יחד יש C ספרי קריאה, וכל השאר ספרי לימוד.","כמה ספרים יש בשתי הספריות יחד?","כמה ספרי לימוד יש בשתי הספריות יחד?","ספרי לימוד"],
 ["בחנות הראשונה יש A חולצות. בחנות השנייה יש B חולצות. בשתי החנויות יחד יש C חולצות קצרות, וכל השאר חולצות ארוכות.","כמה חולצות יש בשתי החנויות יחד?","כמה חולצות ארוכות יש בשתי החנויות יחד?","חולצות ארוכות"],
 ["במחסן הצפוני יש A קרטונים ובמחסן הדרומי יש B קרטונים. בשני המחסנים יחד יש C קרטונים של מים, וכל השאר קרטונים של מיץ.","כמה קרטונים יש בשני המחסנים יחד?","כמה קרטונים של מיץ יש בשני המחסנים יחד?","קרטונים של מיץ"],
 ["בגן הראשון יש A ילדים ובגן השני יש B ילדים. בשני הגנים יחד C ילדים הם בנים, וכל השאר בנות.","כמה ילדים יש בשני הגנים יחד?","כמה בנות יש בשני הגנים יחד?","בנות"]];
function mrWp(orig){var kind=P(["lib","chg","mul2","subdiv"]);
 if(kind==="chg"){var price=orig?3850:R(120,450)*10,chg=orig?150:R(5,45)*10,ans0=price+chg,who=orig?"חנה":P(["חנה","נועה","דנה","רון"]),item=orig?"מחשב":P(["אופניים","טאבלט","שולחן","מצלמה"]);
  return mrIt("wp","b",{prompt:who+" קנתה "+item+". כמה כסף היא נתנה למוכר אם ה"+item+" עלה "+fmtN(price)+" שקלים, והמוכר החזיר לה "+fmtN(chg)+" שקלים עודף?",ans:ans0,stages:[numStage(ans0)],key:"chg"+price+"|"+chg,orig:orig,
   hints:["אם המוכר החזיר עודף – היא נתנה יותר ממחיר המוצר או פחות?","הכסף שנתנה למוכר = מחיר המוצר ועוד העודף שקיבלה בחזרה."],
   guide:["כשמקבלים עודף, הסכום שניתן למוכר גדול ממחיר המוצר.","מחברים את מחיר המוצר ואת העודף.","בודקים בחיסור: הסכום שניתן פחות המחיר = העודף."]});}
 if(kind==="mul2"){var d1=orig?1250:R(12,65)*50,k0=orig?2:P([2,3]),d2=d1*k0,tot0=d1+d2,ev=orig?"התערוכה":P(["הפסטיבל","המוזיאון","היריד"]);
  return mrIt("wp","b",{prompt:"ביום הראשון של "+ev+" הגיעו "+fmtN(d1)+" מבקרים. ביום השני הגיעו פי "+k0+" יותר מבקרים מאשר ביום הראשון. כמה מבקרים הגיעו בסך הכול ביומיים הראשונים של "+ev+"?",ans:tot0,key:"m2|"+d1+"|"+k0,orig:orig,
   stages:[{t:"fields",q:"שלב א׳: כמה מבקרים הגיעו ביום השני?",fields:[{lab:"",want:d2}]},{t:"fields",q:"שלב ב׳: כמה מבקרים הגיעו בסך הכול ביומיים הראשונים?",fields:[{lab:"",want:tot0}]}],
   hints:["«פי "+k0+" יותר» פירושו כפל! קודם מצאי כמה הגיעו ביום השני.","שימי לב למה שואלים: בסך הכול בשני הימים יחד – לא לשכוח לחבר את היום הראשון!"],
   guide:["שלב א׳: «פי "+k0+"» אומר שכופלים את מספר המבקרים ביום הראשון ב־"+k0+".","שלב ב׳: מחברים את מבקרי היום הראשון ומבקרי היום השני.","בודקים שהתשובה גדולה ממספר המבקרים ביום השני."]}) ;}
 if(kind==="subdiv"){var shops=orig?10:P([4,5,6,8,10]),per=orig?52:R(18,75),don=orig?120:R(4,20)*10,rem=shops*per,tot1=rem+don,obj=orig?"כדורים":P(["ספרים","משחקים","בקבוקים"]);
  return mrIt("wp","b",{prompt:"במפעל ייצרו "+fmtN(tot1)+" "+obj+". "+fmtN(don)+" "+obj+" נתרמו לגני ילדים. שאר ה"+obj+" נמכרו ל־"+shops+" חנויות, מספר שווה של "+obj+" לכל חנות. כמה "+obj+" נמכרו לכל חנות?",ans:per,key:"sd|"+tot1+"|"+don+"|"+shops,orig:orig,
   stages:[{t:"fields",q:"שלב א׳: כמה "+obj+" נשארו אחרי התרומה?",fields:[{lab:"",want:rem}]},{t:"fields",q:"שלב ב׳: כמה "+obj+" נמכרו לכל חנות?",fields:[{lab:"",want:per}]}],
   hints:["קודם מוצאים כמה נשארו אחרי התרומה (חיסור).","את מה שנשאר מחלקים שווה בשווה בין כל החנויות (חילוק)."],
   guide:["שלב א׳: מחסירים את הכמות שנתרמה מהכמות שיוצרה.","שלב ב׳: מחלקים את הכמות שנשארה במספר החנויות.","בודקים בכפל וחיבור: חנויות × כמות לחנות + תרומה = הכמות ההתחלתית."]});}
 var t,A,B,C;if(orig){t=WPT[0];A=438;B=276;C=389;}else{t=P(WPT);A=R(210,700);B=R(130,500);C=R(150,A+B-120);if(A===438&&B===276)return null;}
 var s=A+B,ans=s-C,txt=t[0].replace("A",fmtN(A)).replace("B",fmtN(B)).replace("C",fmtN(C));
 return mrIt("wp","b",{prompt:txt+" "+t[2]+" הציגי את דרך הפתרון – שלב אחר שלב.",ans:ans,key:A+"|"+B+"|"+C,orig:orig,
  stages:[{t:"fields",q:"שלב א׳: "+t[1],fields:[{lab:"",want:s}]},{t:"fields",q:"שלב ב׳: "+t[2]+" (התשובה: "+t[3]+")",fields:[{lab:"",want:ans}]}],
  hints:["קודם מחברים את שני המקומות יחד, ורק אחר כך מחסרים את מה שכבר ידוע.","שלב א׳ – חיבור. שלב ב׳ – חיסור."],
  guide:["שלב א׳: מחברים את הכמויות בשני המקומות.","שלב ב׳: מחסרים מהסכום את הכמות שנתונה בסיפור (ספרי הקריאה / הקצרות / המים / הבנים).","בודקות: התשובה צריכה להיות קטנה מהסכום שיצא בשלב א׳."]});}
// --- ב: paint a fraction of a rectangle (sheet q6) – new «paint» stage
var PAINTG=[[4,6],[4,5],[3,6],[2,6],[4,4],[5,4],[3,4],[2,5]];
function mrPaint(orig){var g,d,n;if(orig){var po=P([[4,6,3,8],[2,6,2,3]]);g=[po[0],po[1]];n=po[2];d=po[3];}else{g=P(PAINTG);var tot=g[0]*g[1];d=P([2,3,4,5,6,8,10]);if(tot%d!==0||d>tot)return null;n=R(1,d-1);if(gcd(n,d)!==1)return null;if(g[0]===4&&g[1]===6&&d===8&&n===3)return null;}
 var tot2=g[0]*g[1],cnt=n*tot2/d;
 return mrIt("paint","b",{txt:"צביעת {"+n+"/"+d+"} ממלבן של "+g[0]+"×"+g[1]+" משבצות",prompt:"צבעי חלק מהמלבן:",ans:cnt+" משבצות",key:g[0]+"x"+g[1]+"|"+n+"/"+d,orig:orig,
  stages:[{t:"paint",q:"צבעי {"+n+"/"+d+"} מהשטח של המלבן. (לחצי על משבצות כדי לצבוע, ואז על «בדיקה»)",rows:g[0],cols:g[1],want:cnt}],
  hints:["כמה משבצות יש במלבן? כמה משבצות הן {1/"+d+"}?","קודם מוצאות כמה משבצות שוות חלק אחד, ואז כמה חלקים צריך לצבוע."],
  guide:["סופרות כמה משבצות יש בכל המלבן (שורות × עמודות).","מחלקות במכנה כדי לדעת כמה משבצות הן חלק אחד.","כופלות במונה וצובעות בדיוק כמה משבצות שיצא."]});}
// --- ב: fraction of a quantity (sheet q7) and from the part to the whole (sheet q8)
var FQT=[["בגן","ילדים","{F} מהילדים אוהבים לצייר.","כמה ילדים אוהבים לצייר?"],["בכיתה","תלמידים","{F} מהתלמידים הולכים לחוג כדורגל.","כמה תלמידים הולכים לחוג כדורגל?"],["בקופסה","צבעים","{F} מהצבעים הם כחולים.","כמה צבעים כחולים יש בקופסה?"],["בחנות","עוגיות","{F} מהעוגיות נמכרו.","כמה עוגיות נמכרו?"]];
function mrFq(orig){var T,n,d,t;if(orig){T=32;n=3;d=4;t=FQT[0];}else{d=P([3,4,5,6,8,10]);n=R(1,d-1);if(gcd(n,d)!==1)return null;T=d*R(2,12);if(T>72||(T===32&&n===3&&d===4))return null;t=P(FQT);}
 var ans=T/d*n,F="{"+n+"/"+d+"}";
 return mrIt("fq","b",{prompt:t[0]+" יש "+T+" "+t[1]+". "+t[2].replace("{F}",F)+" "+t[3],ans:ans,stages:[numStage(ans)],key:T+"|"+n+"/"+d+t[1],orig:orig,
  hints:["קודם מחלקות את הכמות במכנה – כך יודעות כמה שווה חלק אחד.","ואז כופלות במונה: כמה חלקים לוקחים?"],
  guide:["מחלקות את "+T+" ב־"+d+" כדי למצוא כמה שווה חלק אחד.","כופלות את התוצאה ב־"+n+" – כמה חלקים לוקחים.","בודקות: התשובה קטנה מהכמות כולה."]});}
var WHN=["דנה","נועם","מאיה","עידו","יובל","תמר","אורי","שירה"];
function mrWhole(orig){var nm,P0,n,d,W,txt;if(orig){nm="עמית";n=1;d=4;P0=6;W=24;txt="בכיתה של עמית 6 תלמידים מרכיבים משקפיים. הם {1/4} מכל תלמידי הכיתה. כמה תלמידים יש בכיתה?";}
 else{d=P([3,4,5,6,8,10]);n=P([1,1,1,2,3]);if(n>=d||gcd(n,d)!==1)return null;var m=R(2,10);P0=n*m;W=d*m;if(W>64)return null;nm=P(WHN);if(P0===6&&n===1&&d===4)return null;
  txt=Math.random()<.5?"בכיתה של "+nm+" "+P0+" תלמידים מרכיבים משקפיים. הם {"+n+"/"+d+"} מכל תלמידי הכיתה. כמה תלמידים יש בכיתה?":"בשקית של "+nm+" יש "+P0+" סוכריות אדומות. הן {"+n+"/"+d+"} מכל הסוכריות בשקית. כמה סוכריות יש בשקית?";}
 return mrIt("whole","b",{prompt:txt,ans:W,stages:[numStage(W)],key:P0+"|"+n+"/"+d+nm,orig:orig,
  hints:["אם הכמות הידועה היא כמה חלקים מהשלם – כמה שווה חלק אחד?","כשיודעות חלק אחד – כמה חלקים יש בשלם כולו (המכנה)?"],
  guide:["הכמות הידועה שווה למונה פעמים חלק אחד – לכן מחלקים אותה במונה כדי למצוא חלק אחד.","בשלם יש כמספר החלקים שבמכנה – כופלים את חלק אחד במכנה.","בודקות: התשובה גדולה מהכמות הידועה."]});}
// --- ב: who is wrong? (sheet q9) – explained by choosing the reason
function mrWrong(orig){var T,d,nm,say,fruit,f;if(orig){T=12;d=5;nm="נועה";say="אמרה";}else{T=P([9,10,11,14,15,16,18,20,22,25]);d=P([3,4,5,6,7,8]);if(T%d===0||T<d)return null;var who=P([["נועה","אמרה"],["דנה","אמרה"],["עמית","אמר"],["אורי","אמר"]]);nm=who[0];say=who[1];if(T===12&&d===5&&nm==="נועה")return null;}
 var tmpl=orig||Math.random()<.5,F="{1/"+d+"}",txt=tmpl?"בסל יש "+T+" פירות: תפוחים, בננות ואגסים. "+nm+" "+say+" ש־"+F+" מהפירות בסל הם בננות. הסבירי איך אפשר לדעת ש"+nm+" טעתה.":"בקופסה יש "+T+" עפרונות: אדומים, כחולים וירוקים. "+nm+" "+say+" ש־"+F+" מהעפרונות בקופסה הם כחולים. הסבירי איך אפשר לדעת ש"+nm+" טעתה.";
 var good="אי אפשר לחלק "+T+" ל־"+d+" חלקים שווים – "+T+" לא מתחלק ב־"+d,bad=[T+" גדול מ־"+d+", ולכן זה לא יכול להיות נכון","{1/"+d+"} קטן מדי – בטח שאין כאלה בכלל","יש 3 סוגים, ולכן כל סוג חייב להיות {1/3} מהכמות"],opts=shuf([good].concat(bad));
 return mrIt("wrong","b",{prompt:txt,ans:good,stages:[{t:"choice",q:"איך אפשר לדעת ש"+nm+" טעתה?",opts:opts,ans:opts.indexOf(good)}],key:T+"|"+d+nm+tmpl,orig:orig,
  hints:["חלק מכמות פירושו לחלק את הכמות לחלקים שווים. אפשר לעשות זאת כאן?","נסי לחלק את מספר הפריטים במכנה – האם יוצא מספר שלם?"],
  guide:["{1/"+d+"} מהכמות פירושו לחלק את הכמות ל־"+d+" חלקים שווים ולקחת חלק אחד.","כדי שזה יתאפשר, הכמות צריכה להתחלק במכנה בלי שארית.","בודקות בחילוק: האם הכמות מתחלקת במכנה?"]});}
// --- ב: which part is coloured (sheet q10) – triangle on a rectangle page
function mrTri(orig){var k,mode,L,nm,ans,pool,opts,want;if(orig){k=2;mode="tri";L=30;ans=[1,4];}
 else{k=P([2,3,4]);mode=P(["tri","tri","sq"]);L=P([10,12,15,20,25,30]);if(mode==="tri")ans=[1,2*k];else{var s=R(1,k-1);ans=redF(s,k);if(k===2&&mode==="sq")return null;}
  if(mode==="tri"&&k===2&&L===30)return null;}
 var ok={"1/2":1,"1/3":1,"1/4":1,"1/6":1,"1/8":1,"2/3":1,"3/4":1,"1/5":1},as=fr(ans[0],ans[1]);
 if(orig)opts=["1/2","1/3","1/4","1/6"];else{var oth=Object.keys(ok).filter(function(x){return x!==as;});opts=shuf(oth).slice(0,3).concat([as]);opts.sort(function(x,y){var a=x.split("/"),b=y.split("/");return b[0]/b[1]-a[0]/a[1];});}
 var nme=orig?"גיל":P(["גיל","דנה","רון","מיה"]),txt=mode==="tri"?nme+" צבע משולש על דף מלבני. איזה חלק מהשטח של הדף צבע "+nme+"?":nme+" צבע חלק מדף מלבני שמחולק לחלקים שווים. איזה חלק מהשטח של הדף צבע "+nme+"?";
 return mrIt("tri","b",{txt:txt+" (איור)",prompt:txt,ans:as,stages:[{t:"choice",q:"איזה חלק צבוע?",opts:opts.map(function(x){return "{"+x+"}";}),ans:opts.indexOf(as),vis:{type:"rect",k:k,mode:mode,s:mode==="sq"?ans[0]*k/ans[1]:0,L:L}}],key:k+mode+L+as,orig:orig,
  hints:["כמה חלקים שווים יש בכל הדף? כמה מהם צבועים?","אם הצבע הוא חצי משבצת – כמה חצאים כאלה היו ממלאים את כל הדף?"],
  guide:["בודקות לכמה חלקים שווים מחולק כל הדף (אפשר להשלים את המשולש לריבוע שלם).","מחשבות איזה חלק מהחלק השלם צבוע, ואיזה חלק הוא מכל הדף.","כותבות כשבר מצומצם: חלקים צבועים ÷ כל החלקים."]});}
// --- ג: fill the missing numbers on a number line (sheet q11) – 3 sequential fraction boxes
function mrNlf(orig){var d,lab,bx,lf;if(orig){d=6;lab=2;bx=[1,4,6];}else{d=P([4,5,6,8,10]);lab=P([1,2,2,3]);if(lab>=d)return null;var pool=[];for(var i=1;i<=d;i++)if(i!==lab)pool.push(i);bx=shuf(pool).slice(0,3).sort(function(a,b){return a-b;});if(Math.random()<.5&&bx.indexOf(d)<0){bx[2]=d;bx.sort(function(a,b){return a-b;});}if(d===6&&lab===2&&bx.join()==="1,4,6")return null;if(new Set(bx).size<3)return null;}
 lf=redF(lab,d);var ls=fr(lf[0],lf[1]);var stages=bx.map(function(ix,j){var w=redF(ix,d);return {t:"frac",want:w,whole:true,red:true,q:"מה המספר שצריך לכתוב בריבוע "+["א׳","ב׳","ג׳"][j]+"? (השבר מצומצם; אם זה שלם – כתבי רק למעלה)",vis:{type:"nlf",d:d,lab:lab,ls:ls,bx:bx,ask:j}};});
 return mrIt("nlf","c",{txt:"ציר מספרים מ־0 עד 1 מחולק ל־"+d+" חלקים – השלמת שלושה שברים",prompt:"השלימי את המספרים החסרים על ציר המספרים:",ans:bx.map(function(i){return frR(redF(i,d));}).join(", "),stages:stages,key:d+"|"+lab+"|"+bx.join("-"),orig:orig,
  hints:["כמה קפיצות קטנות ושוות יש על הציר מ־0 ועד 1? מה גודל קפיצה אחת?","השבר הכתוב על הציר עוזר: כמה קפיצות הוא רחוק מ־0?"],
  guide:["סופרות את הקפיצות הקטנות בין 0 ל־1 – זה המכנה של כל הסימונים.","כל סימון הוא שבר עם המכנה הזה, והמונה הוא מספר הקפיצות מ־0.","מצמצמות את השבר. אם הגעת ל־1 – זה מספר שלם."]});}
// --- ג: add / subtract fractions and mixed numbers, same denominators (sheet q12 א–ד)
function mrFadd(orig,only){var L=only||P(["a","b","c","d","e","f","g","h"]),e,w,fin,raw,hs,gd,key;
 if(L==="a"){var d=orig?7:R(3,12),n1=orig?2:R(1,d-2),n2=orig?3:R(1,d-1-n1);if(n2<1||n1+n2>d)return null;if(!orig&&n1===2&&n2===3&&d===7)return null;e=fr(n1,d)+" + "+fr(n2,d)+" =";raw=[n1+n2,d];w=redF(raw[0],raw[1]);key="a"+n1+"+"+n2+"/"+d;
  hs=["אותו מכנה – מחברים רק את המונים.","המכנה נשאר כמו שהוא. ובסוף – בודקות אם אפשר לצמצם."];gd=["אותו מכנה – מחברים רק את המונים.","המכנה נשאר אותו מכנה."];}
 else if(L==="c"){var d2=orig?9:R(3,12),m1=orig?7:R(2,d2-1),m2=orig?4:R(1,m1-1);if(m2<1||m1>=d2||m1<=m2)return null;if(!orig&&m1===7&&m2===4&&d2===9)return null;e=fr(m1,d2)+" − "+fr(m2,d2)+" =";raw=[m1-m2,d2];w=redF(raw[0],raw[1]);key="c"+m1+"-"+m2+"/"+d2;
  hs=["אותו מכנה – מחסרים רק את המונים.","המכנה נשאר כמו שהוא. ובסוף – בודקות אם אפשר לצמצם."];gd=["אותו מכנה – מחסרים רק את המונים.","המכנה נשאר אותו מכנה."];}
 else if(L==="d"){var d3=orig?5:R(3,12),n3=orig?3:R(1,d3-1);if(!orig&&n3===3&&d3===5)return null;e="1 − "+fr(n3,d3)+" =";raw=[d3-n3,d3];w=redF(raw[0],raw[1]);key="d"+n3+"/"+d3;
  hs=["כתבי את 1 כשבר עם אותו מכנה: שלם = שבר שהמונה שלו שווה למכנה.","עכשיו מחסירות את המונים. ובסוף – בודקות אם אפשר לצמצם."];gd=["שלם אחד הוא שבר שהמונה שלו שווה למכנה.","מחסירות את המונים – המכנה נשאר.","בודקות אם אפשר לצמצם."];}
 else if(L==="e"){var d5=orig?8:P([4,6,8,10,12]),W1=orig?1:R(1,5),W2=orig?2:R(1,5),n1a=orig?3:R(1,d5-2),n2a=orig?1:R(1,d5-1-n1a);if(n1a+n2a>=d5)return null;var r5=redF(n1a+n2a,d5),W5=W1+W2;e=W1+" "+fr(n1a,d5)+" + "+W2+" "+fr(n2a,d5)+" =";key="e"+W1+"|"+n1a+"+"+W2+"|"+n2a+"/"+d5;raw=[n1a+n2a,d5];
  hs=["חברי שלמים עם שלמים ושברים עם שברים (המכנה זהה).","אל תשכחי לצמצם את השבר בסוף!"];gd=["מחברים את השלמים בנפרד ואת המונים בנפרד (המכנה נשאר).","מצמצמים את השבר אם אפשר."];
  fin={t:"fields",mixed:true,red:true,q:"כתבי את התשובה כמספר מעורב מצומצם:",fields:[{lab:"שלמים",want:W5,hints:["חברי את השלמים.","בדקי את סכום השלמים."]},{lab:"מונה",want:r5[0],hints:["חברי את המונים – ואם אפשר, צמצמי!","בדקי את המונה אחרי הצמצום."]},{lab:"מכנה",want:r5[1],hints:["המכנה נשאר (אלא אם צמצמת).","בדקי שצמצמת עד הסוף."]}]};
  return mrIt("fadd","c",{prompt:"פתרי:",expr:e,ans:W5+" "+fr(r5[0],r5[1]),stages:[fin],key:key,orig:orig,hints:hs,guide:gd.concat(redGuide(raw)),letter:L});}
 else if(L==="f"){var pr=orig?[2,5,1,2,2]:P([[2,5,1,1,1],[2,5,1,2,3],[2,3,1,1,2],[3,4,1,1,1],[2,6,1,1,2],[3,5,1,1,2],[2,4,1,1,3]]),d1f=pr[0],d2f=pr[1],n1f=pr[2],n2f=pr[3],Wf=orig?2:R(1,5);var Df=lcm(d1f,d2f),sf=n1f*(Df/d1f)+n2f*(Df/d2f);if(sf>=Df)return null;var rf=redF(sf,Df);e=Wf+" "+fr(n1f,d1f)+" + "+fr(n2f,d2f)+" =";key="f"+Wf+"|"+n1f+"/"+d1f+"+"+n2f+"/"+d2f;raw=[sf,Df];
  hs=["המכנים שונים – קודם מצאי מכנה משותף והרחיבי את שני השברים.","אחרי שמחברים את השברים – אל תשכחי את השלמים, ובסוף צמצמי אם אפשר."];gd=["מוצאים מכנה משותף ומרחיבים את שני השברים.","מחברים את המונים (השלמים נשארים, ואם השבר גדול משלם מוסיפים שלם).","מצמצמים את השבר בסוף אם אפשר."];
  fin={t:"fields",mixed:true,red:true,q:"כתבי את התשובה כמספר מעורב מצומצם:",fields:[{lab:"שלמים",want:Wf,hints:["בדקי כמה שלמים יש.","השברים לא עוברים שלם – מספר השלמים נשאר."]},{lab:"מונה",want:rf[0],hints:["הרחיבי למכנה משותף וחברי את המונים.","בדקי את המונה ואם אפשר לצמצם."]},{lab:"מכנה",want:rf[1],hints:["מה המכנה המשותף?","בדקי שצמצמת עד הסוף."]}]};
  return mrIt("fadd","c",{prompt:"פתרי:",expr:e,ans:Wf+" "+fr(rf[0],rf[1]),stages:[fin],key:key,orig:orig,hints:hs,guide:gd.concat(redGuide(raw)),letter:L});}
 else if(L==="g"){var g1,g2,dg1,dg2;if(orig){g1=5;dg1=6;g2=2;dg2=3;}else{var gp=P([[6,3],[8,4],[8,2],[10,5],[12,4],[12,3],[9,3],[6,2]]);dg1=gp[0];dg2=gp[1];g2=R(1,dg2-1);g1=R(g2*(dg1/dg2)+1,dg1-1);if(g1>=dg1)return null;if(g1===5&&dg1===6&&g2===2&&dg2===3)return null;}
  var Dg=lcm(dg1,dg2),ng=g1*(Dg/dg1)-g2*(Dg/dg2),rg=redF(ng,Dg);e=fr(g1,dg1)+" − "+fr(g2,dg2)+" =";key="g"+g1+"/"+dg1+"-"+g2+"/"+dg2;raw=[ng,Dg];w=rg;
  hs=["המכנים שונים – הרחיבי את השבר השני למכנה משותף, ואז חסרי את המונים.","זכרי לצמצם את התוצאה עד הסוף."];gd=["מוצאים מכנה משותף ומרחיבים.","מחסירים רק את המונים – המכנה המשותף נשאר.","מצמצמים את התוצאה אם אפשר."];}
 else if(L==="h"){var Wh=orig?2:R(2,6),Wsub=orig?1:R(1,Wh-1),dh=orig?5:R(3,10),nh=orig?2:R(1,dh-1);if(!orig&&Wh===2&&Wsub===1&&nh===2&&dh===5)return null;var Wres=Wh-1-Wsub,rh=redF(dh-nh,dh);e=Wh+" − "+Wsub+" "+fr(nh,dh)+" =";key="h"+Wh+"-"+Wsub+"|"+nh+"/"+dh;raw=[dh-nh,dh];
  hs=["פרטי שלם אחד לשבר עם אותו מכנה, ואז חסרי שלמים משלמים ושברים משברים.","זכרי: אחרי שפרטנו שלם אחד, מספר השלמים הראשוני קטן ב־1."];gd=["פורטים שלם אחד לשבר שהמונה שלו שווה למכנה.","מחסירים את השלמים (אחרי הפריטה) ואת המונים.","מצמצמים את השבר אם אפשר."];
  if(Wres===0){w=rh;}else{fin={t:"fields",mixed:true,red:true,q:"כתבי את התשובה כמספר מעורב מצומצם:",fields:[{lab:"שלמים",want:Wres,hints:["פרטת שלם אחד – כמה שלמים נשארו אחרי החיסור?","בדקי את הפרש השלמים."]},{lab:"מונה",want:rh[0],hints:["כמה נשאר משלם אחד אחרי שמורידים את השבר?","בדקי את המונה ואם אפשר לצמצם."]},{lab:"מכנה",want:rh[1],hints:["המכנה נשאר (אלא אם צמצמת).","בדקי שצמצמת עד הסוף."]}]};
   return mrIt("fadd","c",{prompt:"פתרי:",expr:e,ans:Wres+" "+fr(rh[0],rh[1]),stages:[fin],key:key,orig:orig,hints:hs,guide:gd.concat(redGuide(raw)),letter:L});}}
 else{var d4=orig?4:R(3,12),W=orig?3:R(1,9),a1=orig?1:R(1,d4-1),a2;if(orig)a2=3;else a2=Math.random()<.5?d4-a1:R(1,d4-1-a1);if(a2<1||a1+a2>d4)return null;if(!orig&&W===3&&a1===1&&d4===4&&a2===3)return null;
  e=W+" "+fr(a1,d4)+" + "+fr(a2,d4)+" =";key="b"+W+"|"+a1+"+"+a2+"/"+d4;hs=["מחברים את השברים (אותו מכנה). אם יוצא שלם – מוסיפים אותו לשלמים.","המכנה נשאר כמו שהוא. ובסוף – בודקות אם אפשר לצמצם."];gd=["מחברים את המונים של השברים – המכנה נשאר.","אם סכום המונים שווה למכנה – יצא שלם אחד, ומוסיפים אותו למספר השלם.","בודקות אם אפשר לצמצם."];
  if(a1+a2===d4){w=[W+1,1];raw=[W+1,1];}else{var rr=redF(a1+a2,d4);fin={t:"fields",mixed:true,red:true,q:"",fields:[{lab:"שלמים",want:W,hints:["השברים לא ממלאים שלם – לכן מספר השלמים לא משתנה.","בדקי את מספר השלמים."]},{lab:"מונה",want:rr[0],hints:["מחברים את המונים. ובסוף – מצמצמים.","בדקי את המונה – ואם אפשר לצמצם."]},{lab:"מכנה",want:rr[1],hints:["המכנה נשאר, אלא אם צמצמת.","בדקי שצמצמת עד הסוף."]}]};raw=[a1+a2,d4];}}
 var it=mrIt("fadd","c",{prompt:"פתרי:",expr:e,ans:fin?(W+" "+fr(redF(a1+a2,d4)[0],redF(a1+a2,d4)[1])):frR(w),stages:[fin||{t:"frac",want:w,whole:true,red:true}],key:key,orig:orig,hints:hs,guide:gd.concat(redGuide(raw)),letter:L});return it;}
// --- ג: equivalent fractions (sheet q13)
function mrEqf(orig){var a,b,D1,nn,g,q2,p;if(orig){a=8;b=12;D1=24;nn=4;g=2;p=2;q2=3;}else{q2=P([2,3,4,5]);p=R(1,q2-1);if(gcd(p,q2)!==1)return null;var k=P([4,6]);a=p*k;b=q2*k;var m=P([2,2,3]);D1=b*m;if(D1>40)return null;g=P(k===6?[2,3]:[2]);nn=a/g;if(a===8&&b===12)return null;}
 var items=[{lab:"□/"+D1,want:a*D1/b,h:["כופלים (או מחלקים) את המונה והמכנה באותו מספר.","בכמה הוכפל המכנה? אותו מספר – על המונה."]},{lab:nn+"/□",want:b/g,h:["כופלים (או מחלקים) את המונה והמכנה באותו מספר.","בכמה חולק המונה? באותו מספר מחלקים גם את המכנה."]},{lab:"□/"+q2,want:p,h:["כופלים (או מחלקים) את המונה והמכנה באותו מספר.","בכמה חולק המכנה? באותו מספר מחלקים גם את המונה."]}],it3=orig?items:shuf(items);
 var e=a+"/"+b+" = "+it3.map(function(x){return x.lab;}).join(" = ");
 return mrIt("eqf","c",{prompt:"השלימי מונה או מכנה כך שהשברים יהיו שווים:",expr:e,ans:it3.map(function(x){return x.want;}).join(", "),stages:[{t:"fields",fields:it3.map(function(x){return {lab:x.lab,want:x.want,hints:x.h};})}],key:a+"/"+b+"|"+D1+"|"+nn+"|"+q2,orig:orig,
  hints:["שברים שווים: כופלים (או מחלקים) את המונה ואת המכנה באותו מספר.","בדקי כל שורה לחוד: מה קרה למספר שנתון, ובאיזה מספר פעלת עליו?"],
  guide:["כדי לקבל שבר שווה – כופלים או מחלקים גם את המונה וגם את המכנה באותו מספר.","בכל שורה מוצאות מה קרה למספר הנתון (המכנה או המונה), ועושות אותו דבר למספר השני.","בודקות: אפשר גם לבדוק עם כפל במאונך (מכפלה בהצלבה)."]});}
// --- ג: who ate more (sheet q14) – reuses the comparison rules
var EATN=[["יעל","תמר"],["נועה","דנה"],["מיה","רותם"],["שירה","ליאור"]],EATF=[["מאותה פיצה","מהפיצה"],["מאותה עוגה","מהעוגה"],["מאותה פשטידה","מהפשטידה"],["מאותה חפיסת שוקולד","מחפיסת השוקולד"]];
function mrCmp(orig){var mode=P(["eat","sign","imp","read"]);
 if(mode==="sign"){var p1,q1,r1,s1;if(orig){p1=2;q1=3;r1=3;s1=8;}else{var z1=cmpPair(P(["half","common","num","den"]),false);if(!z1)return null;p1=z1[0];q1=z1[1];r1=z1[2];s1=z1[3];}
  var sg1=p1*s1<r1*q1?"<":p1*s1>r1*q1?">":"=";
  return mrIt("cmp","c",{prompt:"כתבי סימן מתאים (< , > או =):",expr:fr(p1,q1)+" □ "+fr(r1,s1),ans:sg1,stages:[{t:"choice",opts:["<",">","="],ans:["<",">","="].indexOf(sg1),ltr:true}],key:"sg|"+fr(p1,q1)+"|"+fr(r1,s1),orig:orig,
   hints:["בדקי קודם אם אפשר להשוות לחצי או לשלם, ואם לא – מצאי מכנה משותף.",CMPRULE],
   guide:["אפשר להשוות כל שבר לחצי (או לשלם) – לעיתים אחד גדול מחצי והשני קטן מחצי.","אם שניהם באותו צד של החצי – מוצאים מכנה משותף ומרחיבים.","משווים את המונים אחרי ההרחבה."]});}
 if(mode==="imp"){var di,Wi,ri,ni,sg2;if(orig){di=3;Wi=1;ri=1;ni=4;sg2="=";}else{di=P([3,4,5,6]);Wi=R(1,3);ri=R(1,di-1);var off=P([0,0,1,-1]);ni=Wi*di+ri+off;if(ni<=di)return null;sg2=off<0?"<":off>0?">":"=";}
  return mrIt("cmp","c",{prompt:"כתבי סימן מתאים (< , > או =):",expr:fr(ni,di)+" □ "+Wi+" "+fr(ri,di),ans:sg2,stages:[{t:"choice",opts:["<",">","="],ans:["<",">","="].indexOf(sg2),ltr:true}],key:"im|"+ni+"/"+di+"|"+Wi+"|"+ri,orig:orig,
   hints:["הפכי את השבר המדומה למספר מעורב (או את המספר המעורב לשבר מדומה) ואז השווי.","בדקי כמה שלמים יש בשבר המדומה ומה השארית."],
   guide:["ממירים את השבר המדומה למספר מעורב (מחלקים מונה במכנה).","או ממירים את המספר המעורב לשבר מדומה (שלמים × מכנה + מונה).","עכשיו שני הצדדים באותה צורה וקל להשוות."]});}
 if(mode==="read"){var p2,q2,r2,s2,nmr;if(orig){p2=1;q2=2;r2=3;s2=8;nmr="רחל";}else{var z2=cmpPair(P(["common","half","num"]),false);if(!z2)return null;p2=z2[0];q2=z2[1];r2=z2[2];s2=z2[3];nmr=P(["רחל","מאיה","תמר","נועה"]);}
  var a2=p2*s2>r2*q2?0:1;if(p2*s2===r2*q2)return null;
  return mrIt("cmp","c",{prompt:nmr+" קראה ביום הראשון {"+fr(p2,q2)+"} מהספר. ביום השני קראה "+nmr+" {"+fr(r2,s2)+"} מהספר. באיזה יום קראה "+nmr+" חלק גדול יותר?",ans:a2===0?"ביום הראשון":"ביום השני",stages:[{t:"choice",q:"באיזה יום קראה יותר?",opts:["ביום הראשון","ביום השני"],ans:a2}],key:"rd|"+fr(p2,q2)+"|"+fr(r2,s2)+nmr,orig:orig,
   hints:["השווי בין שני השברים – נסי להרחיב למכנה משותף או להשוות לחצי.",CMPRULE],
   guide:["מוצאים מכנה משותף לשני השברים ומרחיבים.","משווים את המונים – השבר עם המונה הגדול יותר הוא החלק הגדול יותר.","בודקים לאיזה יום שייך השבר הגדול יותר."]});}
 var z,m,nn,f;if(orig){z=[1,3,1,5];m="num";nn=EATN[0];f=EATF[0];}else{m=P(["num","num","den","half","common"]);z=cmpPair(m,false);if(!z)return null;if(z[0]===1&&z[1]===3&&z[2]===1&&z[3]===5)return null;nn=P(EATN);f=P(EATF);}
 var p=z[0],q=z[1],r=z[2],s=z[3],an=cmpAns(p,q,r,s);if(an===2)return null;
 return mrIt("cmp","c",{prompt:nn[0]+" ו"+nn[1]+" אכלו "+f[0]+". "+nn[0]+" אכלה {"+fr(p,q)+"} "+f[1]+", ו"+nn[1]+" אכלה {"+fr(r,s)+"} "+f[1]+".",ans:nn[an],stages:[{t:"choice",q:"מי אכלה יותר?",opts:nn.slice(),ans:an}],key:fr(p,q)+"|"+fr(r,s)+nn[0]+f[0],orig:orig,cmp:{m:m,a:[p,q],b:[r,s]},
  hints:[CMPH1[m],CMPRULE],guide:cmpGuide(m,p,q,r,s)});}
// --- ג: improper fraction and mixed number (sheet q15)
function mrImp(orig){var d,W,r,n,ops,good;if(orig){d=5;W=4;r=3;ops=["3 4/5","4 3/5","5 3/5","4 2/5"];}else{d=R(3,9);W=R(2,8);r=R(1,d-1);if(d===5&&W===4&&r===3)return null;var c=[W+" "+r+"/"+d,W+1+" "+r+"/"+d],ca=[];if(W<d&&r!==W)ca.push(r+" "+W+"/"+d);if(r>=2)ca.push(W+" "+(r-1)+"/"+d);else if(r+1<d)ca.push(W+" "+(r+1)+"/"+d);ca.push(W-1+" "+r+"/"+d);ca.push(W+" "+(r+1<d?r+1:r-1)+"/"+d);ca.push(r+" "+(d-r)+"/"+d);
  var set=[W+" "+r+"/"+d];ca.concat(c.slice(1)).forEach(function(x){if(set.indexOf(x)<0&&set.length<4)set.push(x);});if(set.length<4)return null;ops=shuf(set);}
 n=W*d+r;good=W+" "+r+"/"+d;
 return mrIt("imp","c",{prompt:"שבר מדומה ומספר מעורב: איזה מספר שווה ל־{"+n+"/"+d+"}?",ans:good,stages:[{t:"choice",q:"בחרי את המספר המעורב:",opts:ops.map(function(x){return "{"+x+"}";}),ans:ops.indexOf(good)}],key:n+"/"+d,orig:orig,
  hints:["חלקי את המונה במכנה: כמה שלמים יוצאים? מה נשאר?","השארית היא המונה של החלק, והמכנה נשאר אותו מכנה."],
  guide:["המכנה אומר כמה חלקים יש בשלם, ולכן מחלקים את המונה במכנה.","המנה היא מספר השלמים, והשארית היא המונה החדש – המכנה לא משתנה.","בודקות: שלמים × מכנה + שארית = המונה המקורי."]});}
// --- ג: more or less than a whole? (sheet q16)
function mrLiter(orig){var p,q,r,s,cat;if(orig){p=5;q=8;r=1;s=2;}else{var ds=[2,3,4,5,6,8,10,12];q=P(ds);s=P(ds);if(q===s||lcm(q,s)>12)return null;p=R(1,q-1);r=R(1,s-1);if(gcd(p,q)!==1||gcd(r,s)!==1)return null;if(p===5&&q===8&&r===1&&s===2)return null;}
 var c=p*s+r*q-q*s;cat=c<0?0:c===0?1:2;if(!orig&&Math.random()<.5&&cat===2)return null;
 var txt=orig?"בבקבוק אחד יש {"+fr(p,q)+"} ליטר מיץ, ובבקבוק שני יש {"+fr(r,s)+"} ליטר מיץ. מוזגים את כל המיץ לכד שמחזיק בדיוק ליטר אחד. כמה מיץ מזגו לכד?":"בבקבוק אחד יש {"+fr(p,q)+"} ליטר מיץ, ובבקבוק שני יש {"+fr(r,s)+"} ליטר מיץ. מוזגים את כל המיץ לכלי גדול. כמה מיץ יש בכלי בסך הכול, בהשוואה לליטר אחד?";
 var opts=["פחות מליטר אחד","בדיוק ליטר אחד","יותר מליטר אחד"];
 return mrIt("liter","c",{prompt:"יותר או פחות משלם? "+txt,ans:opts[cat],stages:[{t:"choice",q:"בחרי תשובה (אפשר להסביר על דף – במילים או בתרגיל):",opts:opts,ans:cat}],key:fr(p,q)+"+"+fr(r,s),orig:orig,
  hints:["כמה מיץ יש בשני הבקבוקים יחד? חברי – ואז השווי לליטר אחד (שלם).","אם המכנים שונים – קודם מכנה משותף. שלם הוא שבר שהמונה שלו שווה למכנה."],
  guide:["מחברים את שני השברים: קודם מכנה משותף ומרחיבות.","משווים את הסכום לשלם: מונה קטן מהמכנה – פחות משלם; מונה שווה למכנה – בדיוק שלם; מונה גדול מהמכנה – יותר משלם."]});}
// ======== 20.12: 14.12 sample exam additions to midrev + standalone ?section=bignum ========
var HE_U=["","אחד","שניים","שלושה","ארבעה","חמישה","שישה","שבעה","שמונה","תשעה","עשרה","אחד עשר","שנים עשר","שלושה עשר","ארבעה עשר","חמישה עשר","שישה עשר","שבעה עשר","שמונה עשר","תשעה עשר"];
var HE_T=["","","עשרים","שלושים","ארבעים","חמישים","שישים","שבעים","שמונים","תשעים"];
var HE_H=["","מאה","מאתיים","שלוש מאות","ארבע מאות","חמש מאות","שש מאות","שבע מאות","שמונה מאות","תשע מאות"];
var HE_TH=["","אלף","אלפיים","שלושת אלפים","ארבעת אלפים","חמשת אלפים","ששת אלפים","שבעת אלפים","שמונת אלפים","תשעת אלפים","עשרת אלפים"];
function he999(n){var h=Math.floor(n/100),r=n%100,parts=[];
 if(h)parts.push(HE_H[h]);
 if(r>0){if(r<20)parts.push(HE_U[r]);else{var t=Math.floor(r/10),u=r%10;parts.push(u?HE_T[t]+" ו"+HE_U[u]:HE_T[t]);}}
 return parts.length===2?parts[0]+" ו"+parts[1]:parts[0]||"";}
function heNum(n){var m=Math.floor(n/1000000),th=Math.floor((n%1000000)/1000),u=n%1000,p=[];
 if(m)p.push(m===1?"מיליון":m===2?"שני מיליון":HE_U[m]+" מיליון");
 if(th)p.push(th<=10?HE_TH[th]:he999(th)+" אלף");
 if(u)p.push(he999(u));
 if(p.length===1)return p[0];if(p.length===2)return p[0]+" ו"+p[1];return p[0]+", "+p[1]+" ו"+p[2];}
function randBigNum(){var k=R(0,3);
 if(k===0)return R(1,9)*100000+R(1,9)*10000+R(1,99);
 if(k===1)return R(1,9)*100000+R(1,9)*1000+R(1,9)*100+R(1,9);
 if(k===2)return R(1,6)*1000000+R(1,9)*100000+R(1,99);
 return R(1,9)*100000+R(1,9)*10000+R(1,9)*1000+R(1,99);}
// --- 14.12 Part א additions
function mrBign(orig){var n=orig?420018:randBigNum();if(!orig&&n===420018)return null;var w=heNum(n);
 return mrIt("bign","a",{prompt:"כתבי בספרות את המספר: "+w,ans:n,stages:[numStage(n)],key:String(n),orig:orig,
  hints:["חלקי את המספר למשפחות: מיליונים, אלפים, ויחידות – בכל משפחה יש 3 ספרות.","בדקי שלא שכחת אפסים במקומות הריקים (למשל במאות או בעשרות)."],
  guide:["מחלקים את המספר לשלשות מימין לשמאל: יחידות, אלפים, מיליונים.","רושמים כל שלשה בנפרד – ובמקום ריק (כמו מאות שאין) כותבים 0.","קוראים שוב את המספר שכתבת ובודקים שהוא תואם למילים."]});}
function mrAdd3(orig){var a,b,c;if(orig){a=687;b=5234;c=56;}else{a=R(120,980);b=R(1200,8900);c=R(25,99);if(Math.random()<.5){var t=a;a=b;b=t;}}
 var ans=a+b+c;
 return mrIt("add3","a",{prompt:"פתרי בדרך הנוחה לך (אפשר לחבר במאונך על דף):",expr:fmtN(a)+" + "+fmtN(b)+" + "+fmtN(c)+" =",ans:ans,stages:[numStage(ans)],key:a+"+"+b+"+"+c,orig:orig,
  hints:["כשמחברים שלושה מספרים במאונך – מיישרים את כל האחדות זו מתחת לזו.","אפשר גם לחבר קודם שניים, ולהוסיף לתוצאה את המספר השלישי."],
  guide:["מיישרים את שלושת המספרים לפי ספרת האחדות (הכי ימינה).","מחברים עמודה עמודה מימין לשמאל וזוכרים להמיר עשרות/מאות.","בודקות באומדן שהסכום הגיוני."]});}
function mrDivRem(orig){var d=orig?P([4,6,7,8]):R(3,9),q=R(14,89),r=R(1,d-1),a=d*q+r;
 return mrIt("divrem","a",{prompt:"פתרי תרגיל חילוק עם שארית (אפשר לכתוב את הדרך על דף):",expr:fmtN(a)+" : "+d+" =",ans:q+" שארית "+r,key:a+":"+d,orig:false,
  stages:[{t:"fields",fields:[{lab:"מנה",want:q,hints:["כמה פעמים המחלק נכנס שלמות במספר?","חלקי ספרה אחרי ספרה מהשמאל – מה יוצא במנה?"]},{lab:"שארית",want:r,hints:["מה נשאר אחרי שכפלת את המנה במחלק?","זכרי: השארית תמיד קטנה מהמחלק."]}]}],
  hints:["חלקי ספרה אחרי ספרה מהספרה השמאלית – מה שנשאר בסוף הוא השארית.","בדקי בכפל: מנה × מחלק + שארית = המחולק, והשארית קטנה מהמחלק."],
  guide:["מחלקים מהספרה השמאלית כמו בחילוק ארוך.","המספר שנשאר בסוף וקטן מהמחלק הוא השארית.","בודקות: מנה × מחלק + שארית צריך להחזיר את המספר המקורי."]});}
function mrCmpDiv(orig){var N,a,b;if(orig){N=553;a=23;b=24;}else{N=R(210,980);a=R(12,45);b=a+P([1,2,-1,-2]);if(b<11||(N===553&&a===23&&b===24))return null;}
 var sign=a<b?">":"<",good=a<b?"כשמחלקים אותו מספר במספר קטן יותר, התוצאה גדולה יותר":"כשמחלקים אותו מספר במספר גדול יותר, התוצאה קטנה יותר";
 var bad=["בכל חילוק התוצאה גדולה יותר כשהמחלק גדול יותר","המספר הראשון זהה ולכן שני הצדדים שווים","אי אפשר לדעת בלי לחשב את שני התרגילים"];
 var opts=shuf([good].concat(bad));
 return mrIt("cmpdiv","a",{prompt:"כתבי סימן מתאים (< , > או =) בלי לחשב את התרגילים:",expr:fmtN(N)+" : "+a+" □ "+fmtN(N)+" : "+b,ans:sign,key:N+"|"+a+"|"+b,orig:orig,
  stages:[{t:"choice",q:"איזה סימן מתאים בריבוע?",opts:["<",">","="],ans:["<",">","="].indexOf(sign),ltr:true},{t:"choice",q:"איך אפשר לדעת בלי לפתור את התרגילים?",opts:opts,ans:opts.indexOf(good)}],
  hints:["בשני הצדדים מחלקים את אותו המספר – חשבי על עוגיות שמחלקים ליותר או לפחות ילדים.","כשמחלקים בין פחות ילדים, כל ילד מקבל יותר או פחות?"],
  guide:["בשני הצדדים המחולק זהה – רק המחלק שונה.","כשמחלקים אותה כמות למספר קטן יותר של חלקים, כל חלק גדול יותר.","לכן המחלק הקטן יותר נותן את המנה הגדולה יותר."]});}
// --- 14.12 Part ב additions
var REMWP_T=[["רבקה קנתה הפתעות ליום הולדתה. כל הפתעה עלתה P שקלים. אחרי קניית ההפתעות נשארו לרבקה R שקלים. מה יכול היה להיות מספר השקלים שהיה לרבקה לפני הקנייה?","שקלים"],
 ["דני קנה מדבקות לאלבום. כל חבילת מדבקות עלתה P שקלים. אחרי הקנייה נשארו לדני R שקלים. מה יכול היה להיות מספר השקלים שהיה לדני לפני הקנייה?","שקלים"],
 ["מיכל קנתה ספרים קטנים לחברות. כל ספר עלה P שקלים. אחרי הקנייה נשארו למיכל R שקלים. מה יכול היה להיות מספר השקלים שהיה למיכל לפני הקנייה?","שקלים"]];
function mrRemWp(orig){var P0,R0,good,bads,txt;
 if(orig){P0=5;R0=13;good=168;bads=[635,255,170];txt=REMWP_T[0][0].replace("P",P0).replace("R",R0);}
 else{P0=P([4,5,5,10]);R0=P0===5?P([3,7,8,12,13,14]):P0===10?P([3,6,7,14,17]):P([3,5,7,9,11]);if(R0%P0===0)return null;
  var q=R(15,60);good=q*P0+R0;if(P0===5&&R0===13&&good===168)return null;
  bads=[];for(var t=0;t<40&&bads.length<3;t++){var v=R(12,65)*P0+P([0,0,1,2]);if((v-R0)%P0!==0&&v!==good&&bads.indexOf(v)<0)bads.push(v);}if(bads.length<3)return null;
  txt=P(REMWP_T)[0].replace("P",P0).replace("R",R0);}
 var ops=shuf([good].concat(bads)).map(function(v){return v+" שקלים";}),gs=good+" שקלים";
 return mrIt("remwp","b",{prompt:txt,ans:gs,stages:[{t:"choice",q:"בחרי את התשובה האפשרית:",opts:ops,ans:ops.indexOf(gs)}],key:P0+"|"+R0+"|"+good,orig:orig,
  hints:["אם נחסר את הכסף שנשאר – הסכום ששולם על הפריטים חייב להתחלק בדיוק במחיר של פריט אחד.","בדקי כל אפשרות: חסרי את העודף שנשאר ובדקי אם התוצאה מתחלקת במחיר הפריט."],
  guide:["מחסירים מכל אפשרות את הכסף שנשאר אחרי הקנייה – זה הסכום ששולם.","הסכום ששולם הוא כפולה של מחיר פריט אחד, ולכן הוא חייב להתחלק בו בלי שארית.","בודקים איזו אפשרות אחת בלבד מתחלקת בלי שארית."]});}
var DIVF_T=[["למסיבת יום ההולדת הזמינו W פיצות. לכמה ילדים יספיקו הפיצות אם רוצים לחלק לכל ילד {1/D} פיצה?","ילדים"],
 ["לטיול הכינו W עוגות. לכמה תלמידים יספיקו העוגות אם נותנים לכל תלמיד {1/D} עוגה?","תלמידים"],
 ["בסדנת בישול יש W ליטרים של מיץ. לכמה כוסות יספיק המיץ אם מוזגים לכל כוס {1/D} ליטר?","כוסות"]];
function mrDivFWp(orig){var W,D,t;if(orig){W=8;D=4;t=DIVF_T[0];}else{D=P([2,3,4,5,6,8]);W=R(3,12);if(W===8&&D===4)return null;t=P(DIVF_T);}
 var ans=W*D,txt=t[0].replace("W",W).replace("D",D);
 return mrIt("divfwp","b",{prompt:txt,ans:ans,stages:[numStage(ans)],key:W+"|"+D+t[1],orig:orig,
  hints:["כמה חלקים של {1/"+D+"} יש בשלם אחד?","עכשיו הכפילי במספר השלמים שיש."],
  guide:["בשלם אחד יש "+D+" חלקים של {1/"+D+"}.","כדי לדעת לכמה יספיקו "+W+" שלמים, כופלים את מספר השלמים במספר החלקים בשלם.","בודקות: התשובה גדולה ממספר השלמים."]});}
// --- 14.12 Part ג additions
function mrEqPair(orig){var ops,good;
 if(orig){good="{6/16} , {12/32}";ops=["{6/8} , {12/14}",good,"{5/7} , {9/15}","{1/2} , {10/15}"];}
 else{var d0=P([2,3,4,5,6,8]),n0=R(1,d0-1);if(gcd(n0,d0)!==1)return null;var k1=P([2,3]),k2=k1*P([2,3]);if(d0*k2>48)return null;
  good="{"+fr(n0*k1,d0*k1)+"} , {"+fr(n0*k2,d0*k2)+"}";var bad=[];
  for(var g=0;g<60&&bad.length<3;g++){var b1=P([2,3,4,5,6,7,8]),a1=R(1,b1-1),b2=P([6,8,10,12,14,15,16,18]),a2=R(1,b2-1);if(a1*b2===a2*b1)continue;var s="{"+fr(a1,b1)+"} , {"+fr(a2,b2)+"}";if(bad.indexOf(s)<0)bad.push(s);}
  if(bad.length<3)return null;ops=shuf([good].concat(bad));}
 return mrIt("eqpair","c",{prompt:"בחרי את השורה בה שני השברים שווים זה לזה:",ans:good.replace(/[{}]/g,""),stages:[{t:"choice",q:"",opts:ops,ans:ops.indexOf(good)}],key:good,orig:orig,
  hints:["שני שברים שווים אם אפשר להרחיב או לצמצם אחד מהם ולקבל את השני.","בדקי בכל שורה: האם המונה והמכנה הוכפלו (או חולקו) באותו מספר?"],
  guide:["מצמצמים כל שבר עד הסוף (או בודקים הרחבה באותו מספר).","אם שני השברים מגיעים לאותו שבר מצומצם – הם שווים.","אפשר גם לבדוק: אם כופלים מונה של אחד במכנה של השני – יוצא אותו מספר."]});}
var PIE_POOL=[[1,2],[1,3],[2,3],[1,4],[3,4],[1,6],[5,6],[3,8],[5,8]];
function mrPieEq(orig){var n,d,rn,rd,fracs,ans;
 if(orig){n=9;d=12;rn=3;rd=4;fracs=[[5,6],[2,3],[3,4],[1,2]];ans=2;}
 else{var base=P([[1,2],[1,3],[2,3],[1,4],[3,4]]);var k=P([2,3,4]);rn=base[0];rd=base[1];n=rn*k;d=rd*k;if(n===9&&d===12)return null;
  var oth=shuf(PIE_POOL.filter(function(f){return f[0]*rd!==rn*f[1];})).slice(0,3);fracs=shuf([base].concat(oth));ans=fracs.indexOf(base);}
 var L=["א","ב","ג","ד"];
 return mrIt("pieeq","c",{prompt:"בחרי את העיגול ש־{"+fr(n,d)+"} ממנו צבוע:",ans:L[ans],stages:[{t:"choice",q:"איזה עיגול מתאים?",opts:L,ans:ans,vis:{type:"pies",fracs:fracs,labels:L}}],key:n+"/"+d+"|"+ans,orig:orig,
  hints:["קודם צמצמי את השבר {"+fr(n,d)+"} לשבר פשוט יותר.","אחרי הצמצום קל לראות איזה חלק מהעיגול צבוע (חצי, רבע, שליש, שלושה רבעים...)."],
  guide:["מצמצמים את השבר: מחלקים מונה ומכנה באותו מספר.","משווים את השבר המצומצם לחלק הצבוע בכל עיגול.","בודקות אם יותר מחצי, בדיוק חצי, או פחות מחצי."]});}
function mrNlPlace(orig){var d,U,items;
 if(orig){d=4;U=3;items=[{lbl:"{2 1/4}",k:9},{lbl:"{1 1/2}",k:6},{lbl:"{12/4}",k:12}];}
 else{d=P([2,3,4]);U=3;var cand=[];
  for(var k=1;k<=U*d;k++){if(k%d===0&&k===U*d)cand.push({lbl:"{"+k+"/"+d+"}",k:k});else if(k%d!==0){var w=Math.floor(k/d),r=k%d,rr=redF(r,d);cand.push({lbl:w?("{"+w+" "+rr[0]+"/"+rr[1]+"}"):("{"+rr[0]+"/"+rr[1]+"}"),k:k});}}
  items=shuf(cand).slice(0,3);if(items.length<3)return null;}
 var stages=items.map(function(it,j){return {t:"tick",ans:it.k,q:"לחצי על השנתה המתאימה למספר "+it.lbl+" על הציר:",vis:{type:"nlplace",d:d,U:U,items:items,ask:j}};});
 return mrIt("nlplace","c",{prompt:"סמני על הציר את המספרים הבאים: "+items.map(function(x){return x.lbl;}).join(" , "),ans:items.map(function(x){return x.lbl.replace(/[{}]/g,"");}).join(", "),stages:stages,key:d+"|"+items.map(function(x){return x.k;}).join("-"),orig:orig,
  txt:"סימון מספרים על ציר 0–"+U+": "+items.map(function(x){return x.lbl.replace(/[{}]/g,"");}).join(", "),
  hints:["בדקי לכמה חלקים שווים מחולק כל קטע בין שני שלמים (למשל בין 0 ל־1).","המירי שבר מדומה למספר מעורב, או הרחיבי למכנה של הקפיצות שעל הציר."],
  guide:["סופרים כמה קפיצות שוות יש בין 0 ל־1 – זה המכנה של הציר.","אם השבר מדומה – מוציאים שלמים; אם המכנה אחר – מרחיבים למכנה של הציר.","סופרים את השלמים ואז את הקפיצות הנוספות."]});}
function mrFmiss(orig){var W1,W2,a,b,d1,d2,D,n1,n2,dw,dn,rr;
 if(orig){W1=1;a=1;d1=8;W2=2;b=3;d2=4;}
 else{var pr=P([[2,4],[2,6],[2,8],[3,6],[4,8],[5,10],[3,9],[4,12]]);if(Math.random()<.5)pr=[pr[1],pr[0]];d1=pr[0];d2=pr[1];D=lcm(d1,d2);
  W1=R(1,4);W2=W1+R(1,3);a=R(1,d1-1);b=R(1,d2-1);if(gcd(a,d1)!==1||gcd(b,d2)!==1)return null;if(W1===1&&a===1&&d1===8&&W2===2&&b===3&&d2===4)return null;}
 D=lcm(d1,d2);n1=a*(D/d1);n2=b*(D/d2);if(n2<=n1)return null;dw=W2-W1;dn=n2-n1;rr=redF(dn,D);
 var e=W1+" "+fr(a,d1)+" + □ = "+W2+" "+fr(b,d2),ans=dw+" "+fr(rr[0],rr[1]);
 return mrIt("fmiss","c",{prompt:"השלימי את המספר המעורב החסר (מצומצם):",expr:e,ans:ans,key:W1+"|"+a+"/"+d1+"|"+W2+"|"+b+"/"+d2,orig:orig,
  stages:[{t:"fields",mixed:true,red:true,q:"כתבי את המספר המעורב החסר:",fields:[{lab:"שלמים",want:dw,hints:["כמה שלמים צריך להוסיף כדי להגיע ממספר השלמים בצד שמאל לצד ימין?","בדקי את הפרש השלמים."]},{lab:"מונה",want:rr[0],hints:["מצאי מכנה משותף לשברים, וראי כמה חסר במונה. ואל תשכחי לצמצם!","בדקי את המונה אחרי החיסור והצמצום."]},{lab:"מכנה",want:rr[1],hints:["המכנה הוא המכנה המשותף (אלא אם צמצמת).","בדקי שצמצמת עד הסוף."]}]}],
  hints:["כדי למצוא מחובר חסר – מחסרים מהסכום את המחובר הידוע.","קודם מרחיבים למכנה משותף, מחסרים שלמים משלמים ושברים משברים, ומצמצמים בסוף."],
  guide:["מחובר חסר מוצאים בחיסור: הסכום פחות המחובר הידוע.","מוצאים מכנה משותף ומרחיבים את השברים.","מחסירים את השלמים ואת המונים, ומצמצמים את השבר אם אפשר."]});}
function mrFineq(orig){var d0,n0,d1,n1,good,bads,gt;
 if(orig){n0=3;d0=5;n1=4;d1=9;gt=true;good="{3/9}";bads=["{4/9}","{5/9}","{1/2}"];}
 else{d0=P([3,4,5,6,7,8]);n0=R(1,d0-1);d1=P([5,6,7,8,9,10]);if(d1===d0)return null;n1=R(2,d1-2);gt=Math.random()<.6;
  good=gt?("{"+fr(n1-1,d1)+"}"):("{"+fr(n1+1,d1)+"}");
  bads=[("{"+fr(n1,d1)+"}"),gt?("{"+fr(n1+1,d1)+"}"):("{"+fr(n1-1,d1)+"}"),gt?"{1/1}":"{0/1}"];
  if(gt){bads[2]=n1+2<d1?("{"+fr(n1+2,d1)+"}"):("{"+fr(d1-1,d1)+"}");}else{bads[2]=n1-2>=1?("{"+fr(n1-2,d1)+"}"):("{"+fr(1,d1)+"}");}
  if(new Set([good].concat(bads)).size<4)return null;}
 var ops=shuf([good].concat(bads)),e=fr(n0,d0)+" + "+fr(n1,d1)+(gt?" > ":" < ")+fr(n0,d0)+" + □";
 return mrIt("fineq","c",{prompt:"איזה שבר מתאים בריבוע – בלי לחשב את התרגיל?",expr:e,ans:good.replace(/[{}]/g,""),stages:[{t:"choice",q:"בחרי שבר מתאים:",opts:ops,ans:ops.indexOf(good)}],key:e+good,orig:orig,
  hints:["שימי לב: בשני הצדדים מוסיפים בדיוק את אותו השבר!","אפשר להתעלם מהשבר הזהה ולהשוות רק בין השבר השני לריבוע."],
  guide:["שני הצדדים כוללים את אותו מחובר, לכן הוא לא משנה מי גדול יותר.","משווים רק את המחובר השני לריבוע.",gt?"כדי שצד שמאל יהיה גדול יותר, בריבוע צריך שבר קטן יותר.":"כדי שצד שמאל יהיה קטן יותר, בריבוע צריך שבר גדול יותר."]});}
// ======== standalone section: ?section=bignum (מספרים גדולים ומבנה עשרוני) ========
var PL_NAMES=["אחדות","עשרות","מאות","אלפים","עשרות אלפים","מאות אלפים","מיליונים"];
function mkBignWords(fixed){var n=fixed||randBigNum(),w=heNum(n);
 return {topic:"bignum",sub:"words",prompt:"כתבי בספרות את המספר: "+w,expr:"",ans:n,stages:[numStage(n)],key:"bnw:"+n,board:!!fixed,
  hints:["חלקי את המספר לשלשות: מיליונים, אלפים, יחידות.","בדקי שלא שכחת אפס במקום ריק (למשל במאות או בעשרות)."],
  guide:["כותבים כל משפחה (מיליונים, אלפים, יחידות) כ־3 ספרות.","במקום שבו לא נאמרה ספרה כותבים 0.","קוראים שוב את המספר שכתבת ובודקים שהוא זהה למילים."]};}
function mkBignVal(){var n=R(102000,2989999),s=String(n),len=s.length,pos=R(0,len-1),dg=+s[pos];if(dg===0)return null;
 // ensure unique digit so question is unambiguous
 if(s.split(String(dg)).length!==2)return null;
 var place=len-1-pos,val=dg*Math.pow(10,place);
 var wrong=[dg,dg*Math.pow(10,Math.max(0,place-1)),dg*Math.pow(10,place+1),dg*Math.pow(10,place===0?1:0)].filter(function(v){return v!==val;});
 var set=[val];wrong.forEach(function(v){if(set.indexOf(v)<0&&set.length<4)set.push(v);});if(set.length<4)return null;
 var ops=shuf(set).map(fmtN),gs=fmtN(val);
 return {topic:"bignum",sub:"val",prompt:"מהו ערך הספרה "+dg+" במספר "+fmtN(n)+"?",expr:"",ans:gs,stages:[{t:"choice",q:"בחרי את הערך של הספרה:",opts:ops,ans:ops.indexOf(gs)}],key:"bnv:"+n+":"+dg,
  hints:["בדקי באיזה מקום נמצאת הספרה מימין לשמאל: אחדות, עשרות, מאות, אלפים...","ספרי כמה ספרות יש מימין לספרה – זה מספר האפסים בערך שלה."],
  guide:["סופרים את המיקום מימין לשמאל: אחדות, עשרות, מאות, אלפים, עשרות אלפים, מאות אלפים, מיליונים.","מחליפים את כל הספרות מימין באפסים כדי לקבל את ערך הספרה.","בודקות שמספר האפסים מתאים למיקום."]};}
function mkBignExp(){var a=R(1,9)*100000,b=R(1,9)*10000,c=R(1,9)*100,d=R(1,9);if(Math.random()<.5){b=R(1,9)*1000;c=R(1,9)*10;}
 var n=a+b+c+d,e=fmtN(a)+" + "+fmtN(b)+" + "+fmtN(c)+" + "+d+" =";
 return {topic:"bignum",sub:"exp",prompt:"איזה מספר מתקבל מההרכב העשרוני?",expr:e,ans:n,stages:[numStage(n)],key:"bne:"+n,
  hints:["מקמי כל מספר בעמודה שלו (מאות אלפים, עשרות אלפים, אלפים, מאות, עשרות, אחדות).","שימי לב לעמודות שחסרות – בהן כותבים 0!"],
  guide:["רושמים טבלת עמודות: מאות אלפים, עשרות אלפים, אלפים, מאות, עשרות, אחדות.","מכניסים כל ספרה למקום שלה, ובעמודה ריקה כותבים 0.","קוראים את המספר שנוצר ובודקים את הפסיק אחרי שלוש ספרות מימין."]};}
function mkBignCmp(){var a,b,k=R(0,2);
 if(k===0){a=R(100000,999999);var s=String(a).split("");var i=R(1,4);s[i]=String((+s[i]+P([1,2,9]))%10);b=+s.join("");}
 else if(k===1){a=R(1,5)*1000000+R(1,9)*10000;b=R(8,9)*100000+R(1000,99999);if(Math.random()<.5){var t=a;a=b;b=t;}}
 else{a=R(100000,999999);b=a;}
 var sg=a<b?"<":a>b?">":"=",e=fmtN(a)+" □ "+fmtN(b);
 return {topic:"bignum",sub:"cmp",prompt:"השווי בין המספרים: < , > או = ?",expr:e,ans:sg,stages:[{t:"choice",opts:["<",">","="],ans:["<",">","="].indexOf(sg),ltr:true}],key:"bnc:"+a+":"+b,
  hints:["קודם ספרי כמה ספרות יש בכל מספר – מספר עם יותר ספרות גדול יותר.","אם יש אותו מספר ספרות – משווים משמאל לימין, מהספרה הגדולה ביותר."],
  guide:["בודקים תחילה למי יש יותר ספרות.","אם מספר הספרות זהה, משווים ספרה אחרי ספרה משמאל לימין.","ברגע שמוצאים ספרה שונה – הגדולה יותר קובעת איזה מספר גדול יותר."]};}
function mkBignStep(){var k=R(0,2),a,d,op,ans,pr;
 if(k===0){a=R(1,8)*100000+99999;ans=a+1;pr="מהו המספר העוקב ל־"+fmtN(a)+"?";return {topic:"bignum",sub:"step",prompt:pr,expr:"",ans:ans,stages:[numStage(ans)],key:"bns:"+a+"+1",
  hints:["מספר עוקב הוא גדול ב־1.","שימי לב מה קורה כשמוסיפים 1 למספר שמסתיים בתשעיות!"],guide:["מספר עוקב = המספר ועוד 1.","כל 9 הופך ל־0 ומעבירים 1 לעמודה הבאה משמאל.","בודקים שמספר הספרות הגיוני."]};}
 if(k===1){a=R(2,9)*100000;ans=a-1;pr="מהו המספר הקודם ל־"+fmtN(a)+"?";return {topic:"bignum",sub:"step",prompt:pr,expr:"",ans:ans,stages:[numStage(ans)],key:"bns:"+a+"-1",
  hints:["מספר קודם הוא קטן ב־1.","שימי לב מה קורה כשמורידים 1 ממספר שמסתיים באפסים!"],guide:["מספר קודם = המספר פחות 1.","מורידים 1 מהספרה השמאלית והאפסים הופכים ל־9.","בודקים בחיבור: התשובה + 1 צריכה להחזיר את המספר המקורי."]};}
 d=P([1000,10000,100000]);a=R(120000,850000);op=Math.random()<.5?"+":"−";ans=op==="+"?a+d:a-d;
 return {topic:"bignum",sub:"step",prompt:"פתרי בראש (שני רק את העמודה המתאימה):",expr:fmtN(a)+" "+op+" "+fmtN(d)+" =",ans:ans,stages:[numStage(ans)],key:"bns:"+a+op+d,
  hints:["רק עמודה אחת משתנה – בדקי איזו עמודה זו (אלפים / עשרות אלפים / מאות אלפים).","העתיקי את שאר הספרות בדיוק כמו שהן."],
  guide:["מזהים איזו עמודה משתנה לפי מספר האפסים.","מוסיפים או מורידים 1 רק בספרה שבעמודה הזו (ואם צריך – ממירים).","בודקים ששאר הספרות נשארו זהות."]};}
function mkBignAny(){var fn=P([mkBignWords,mkBignVal,mkBignExp,mkBignCmp,mkBignStep]);return fn();}
function bignumSession(o){var n=o.n||10,seen={},out=[];(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 (o.review||[]).filter(function(it){return it.topic==="bignum";}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var plan=["words0","words","val","exp","cmp","step","words","val","cmp","exp"].slice(out.length?Math.min(out.length,2):0);
 plan.forEach(function(k){if(out.length>=n)return;for(var g=0;g<400;g++){var x=k==="words0"?mkBignWords(g<10?420018:0):k==="words"?mkBignWords():k==="val"?mkBignVal():k==="exp"?mkBignExp():k==="cmp"?mkBignCmp():mkBignStep();if(x&&!seen[x.key]){seen[x.key]=1;x.ex="bignum";out.push(x);return;}}});
 return out.slice(0,n);}

var MIDF={a:{col:mrCol,div:mrDiv,mul:mrMul,miss:mrMiss,dist:mrDist,est:mrEst,bign:mrBign,add3:mrAdd3,divrem:mrDivRem,cmpdiv:mrCmpDiv},b:{wp:mrWp,paint:mrPaint,fq:mrFq,whole:mrWhole,wrong:mrWrong,tri:mrTri,remwp:mrRemWp,divfwp:mrDivFWp},c:{nlf:mrNlf,nlplace:mrNlPlace,fadd:mrFadd,fmiss:mrFmiss,eqf:mrEqf,eqpair:mrEqPair,pieeq:mrPieEq,cmp:mrCmp,fineq:mrFineq,imp:mrImp,liter:mrLiter}};
function midKindOf(k){var m=String(k).match(/^mr:([a-z0-9]+):/);return m?m[1]:null;}
function mkMidOne(kind,seen,orig){var part=MIDF.a[kind]?"a":MIDF.b[kind]?"b":"c",fn=MIDF[part][kind];
 for(var g=0;g<400;g++){var o=orig&&g<40,x=fn(o);if(x&&!seen[x.key])return x;}
 for(g=0;g<400;g++){var y=fn(false);if(y&&!seen[y.key])return y;}return null;}
function midKindScore(k,ss,prevK){var s=ss&&ss[k];
 if(s&&(s.help>0||s.retry>0||s.lastBad))return 100+s.help*40+s.retry*15+(s.lastBad?30:0)-Math.min(s.first||0,5)*4+Math.random()*12;
 if(!s||!s.n)return (prevK[k]?38:52)+Math.random()*14;
 return (prevK[k]?4:12)-Math.min(s.first||0,6)+Math.random()*8;}
function midSession(o){var n=o.n||12,seen={},out=[],prevK={},ss=o.subStats||{},hasHist=Object.keys(ss).length>0;(o.prevKeys||[]).forEach(function(k){seen[k]=1;var f=midKindOf(k);if(f)prevK[f]=1;});
 (o.review||[]).filter(function(it){return it.topic==="midrev";}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var plan=[];["a","b","c"].forEach(function(pt){
  var ks=Object.keys(MIDF[pt]),sc={};ks.forEach(function(k){sc[k]=midKindScore(k,ss,prevK);});
  ks.sort(function(a,b){return sc[b]-sc[a];});
  var pick=ks.slice(0,4);
  if(ks[0]&&sc[ks[0]]>=100&&ks[3]&&sc[ks[3]]<50)pick[3]=ks[0];
  pick.forEach(function(k){plan.push(k);});
 });
 plan=plan.slice(out.length);
 plan.forEach(function(k){if(out.length>=n)return;var s=ss[k],useOrig=(!hasHist&&!prevK[k])?Math.random()<.45:(!s||!s.n)&&!prevK[k]?Math.random()<.2:false;
  var x=mkMidOne(k,seen,useOrig);if(x){seen[x.key]=1;x.ex="midrev";out.push(x);}});
 return out.slice(0,n);}
function mkMidAny(){var pt=P(["a","b","c"]),ks=Object.keys(MIDF[pt]);return mkMidOne(P(ks),{},Math.random()<.4);}
// ======== fraction as division (?section=fdiv, Hanukkah workbook p.7) ========
var FDA=[[2,7],[9,14],[4,9],[9,9],[1,8],[3,11],[1,6],[3,1]],FDB=[[2,5],[6,6],[4,9],[10,3],[1,3],[4,2],[10,10],[1,24]];
var FDS=[["אמא חילקה 6 סופגניות בצורה שווה בין ארבעה ילדיה. איזה חלק מהסופגניה קיבל כל ילד?",6,4],["אמא חילקה 8 לביבות בצורה שווה בין ארבעה ילדיה. איזה חלק מהלביבות קיבל כל ילד?",8,4],["אבא חילק 5 כפות שמן בצורה שווה בין 10 כוסות. איזה חלק מהשמן יש בכל כוס?",5,10],["אבא חילק 12 סביבונים בצורה שווה בין שלושה ילדים. איזה חלק מהסביבונים קיבל כל ילד?",12,3]];
var FDX=[["אמא חילקה","עוגיות","בין","ילדיה","קיבל כל ילד"],["אבא חילק","ליטרים של מיץ","בין","כוסות","יש בכל כוס"],["המורה חילקה","דפי עבודה","בין","קבוצות","קיבלה כל קבוצה"],["סבתא חילקה","פרוסות עוגה","בין","נכדים","קיבל כל נכד"]];
function fdHints(){return ["חילוק אפשר לכתוב כשבר: המספר שמחלקים הוא המונה, והמספר שמחלקים בו הוא המכנה.","קו השבר הוא סימן חילוק. ובסוף – בודקות אם אפשר לצמצם."];}
function mkFdivA(kind,fixed){var a,b;if(fixed){a=fixed[0];b=fixed[1];}else{b=R(2,14);a=R(1,16);if(Math.random()<.12){a=b;}if(Math.random()<.1){b=1;a=R(2,9);}if(kind==="warm"||kind==="own"&&Math.random()<.5){if(a>=b&&b>1)return null;}if(kind==="ar"){if(gcd(a,b)===1||a===b||b===1)return null;}}
 var w=redF(a,b),raw=[a,b],G=["המספר הראשון (המחולק) הוא המונה, והשני (המחלק) הוא המכנה.","בודקות אם אפשר לצמצם: מחלקות את המונה והמכנה באותו מספר.","אם אחרי הצמצום המכנה הוא 1 – התשובה היא מספר שלם."];
 var it={topic:"fdiv",sub:kind==="ar"?"st-red":kind,prompt:kind==="warm"?"חימום – כתבי את תרגיל החילוק כשבר:":kind==="ar"?"נכתוב כשבר, ואחר כך נצמצם:":"כתבי את תרגיל החילוק כשבר:",expr:a+" : "+b+" =",ans:frR(w),stages:[{t:"frac",want:w,whole:true,red:true}],key:"fda"+a+":"+b,guide:G,hints:fdHints(),raw:raw,fd:{k:"a",a:a,b:b},board:!!fixed};
 if(kind==="ar"){it.stages=[{t:"frac",want:[a,b],exact:true,q:"שלב 1: כתבי את החילוק כשבר – עוד בלי לצמצם."},{t:"frac",want:w,whole:true,red:true,q:"שלב 2: צמצמי את השבר עד הסוף:"}];}
 return it;}
function mkFdivB(kind,fixed){var n,d;if(fixed){n=fixed[0];d=fixed[1];}else{d=R(2,24);n=R(1,16);if(Math.random()<.1)n=d;if(d>14&&Math.random()<.5)return null;}
 return {topic:"fdiv",sub:kind==="warm"?"warm":"b",prompt:kind==="warm"?"חימום – כתבי את השבר כתרגיל חילוק:":"כתבי כל שבר כתרגיל חילוק:",expr:fr(n,d)+" = □ : □",ans:n+" : "+d,key:"fdb"+n+"/"+d,fd:{k:"b",n:n,d:d},board:!!fixed,
  stages:[{t:"fields",fields:[{lab:"המספר־הראשון",want:n,hints:["קו השבר הוא סימן חילוק: המונה הוא המספר שמחלקים.","מי למעלה בשבר – הוא הראשון בתרגיל החילוק."]},{lab:"המספר־השני",want:d,hints:["המכנה הוא המספר שמחלקים בו.","מי למטה בשבר – הוא השני בתרגיל החילוק."]}]}],
  guide:["קו השבר הוא סימן חילוק.","המונה (למעלה) הוא המספר שמחלקים – הראשון בתרגיל.","המכנה (למטה) הוא המספר שמחלקים בו – השני בתרגיל. כותבות אותם בלי לצמצם."],hints:["קו השבר הוא סימן חילוק: המונה – המספר הראשון, המכנה – השני.","קראי את השבר מלמעלה למטה: מונה : מכנה."]};}
function mkFdivC(kind,fixed){var txt,T,k,W;if(fixed){txt=fixed[0];T=fixed[1];k=fixed[2];}else{var x=P(FDX);T=R(1,14);k=R(2,10);if(T===k)return null;if(Math.random()<.35&&T<k===false)return null;txt=x[0]+" "+T+" "+x[1]+" בצורה שווה "+x[2]+" "+k+" "+x[3]+". כמה "+x[4]+"? כתבי כשבר.";}
 var w=redF(T,k),G=["חלוקה שווה היא חילוק: מחלקים את הכמות בין כל המקבלים.","כותבים את החילוק כשבר: מה שמחלקים – המונה, בין כמה – המכנה.","בודקות אם אפשר לצמצם. אם אחרי הצמצום המכנה הוא 1 – זה מספר שלם."];
 var it={topic:"fdiv",sub:kind==="step"?"st-c":"c",prompt:kind==="step"?"נפתור צעד אחר צעד: "+txt:txt,expr:"",ans:frR(w),stages:[{t:"frac",want:w,whole:true,red:true}],key:"fdc"+T+":"+k+(fixed?"o":""),guide:G,hints:["חלוקה שווה היא חילוק: כמה יש לחלק, ובין כמה.","כתבי את החילוק כשבר: מה שמחלקים – למעלה, בין כמה – למטה. ואל תשכחי לצמצם."],raw:[T,k],fd:{k:"c",T:T,n:k},board:!!fixed};
 if(kind==="step"){var ops=["{T} : {k}","{k} : {T}","{T} − {k}"].map(function(s){return s.replace(/\{T\}/g,T).replace(/\{k\}/g,k);}),sh=shuf(ops);
  it.stages=[{t:"choice",q:"שלב 1: איזה תרגיל חילוק מתאים לסיפור?",opts:sh,ans:sh.indexOf(T+" : "+k),ltr:true},{t:"frac",want:[T,k],exact:true,q:"שלב 2: כתבי את המנה כשבר – עוד בלי לצמצם."}];
  if(gcd(T,k)>1)it.stages.push({t:"frac",want:w,whole:true,red:true,q:"שלב 3: צמצמי את השבר עד הסוף:"});else it.stages[1]={t:"frac",want:w,whole:true,red:true,q:"שלב 2: כתבי את המנה כשבר (אם אפשר לצמצם – צמצמי):"};}
 return it;}
function mkFdivAny(){var k=P(["a","b","c"]);return k==="a"?mkFdivA("own"):k==="b"?mkFdivB("own"):mkFdivC("own");}
function fdivSession(o){var n=o.n||10,seen={},out=[],g;(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 (o.review||[]).filter(function(it){return it.topic==="fdiv";}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var plan=[["a","warm"],["b","warm"],["c","step"],["c","step"],["a","ar"],["c","step"],["a","own"],["b","own"],["c","own"],["c","own"]].slice(out.length?Math.min(out.length,2):0),O={a:FDA,b:FDB,c:FDS},F={a:mkFdivA,b:mkFdivB,c:mkFdivC};
 plan.forEach(function(k){if(out.length>=n)return;for(g=0;g<800;g++){var fx=k[1]!=="ar"&&g<30&&Math.random()<.5?P(O[k[0]]):null,x=F[k[0]](k[1],fx);if(x&&!seen[x.key]){seen[x.key]=1;x.ex="fdiv";out.push(x);return;}}});
 return out.slice(0,n);}
// ======== subtracting mixed numbers (?section=mixsub, 2.12) – «חיסור שברים לפי פריטה» (Orly's board)
var MIXSUB_BOARD=[[7,2,3,4,3,4],[9,1,5,3,1,3],[10,1,2,3,3,4],[19,0,3,4,2,3],[15,1,2,4,2,3],[6,1,6,2,2,6]];
function mx(W,n,d){return n?W+" "+fr(n,d):String(W);}
function mixSubCalc(W1,n1,d1,W2,n2,d2){var L=lcm(d1,d2),a=n1*L/d1,b=n2*L/d2,br=a<b,x=(br?a+L:a)-b,W=W1-W2-(br?1:0),r=redF(x,L);return {L:L,a:a,b:b,borrow:br,x:x,W:W,r:r[0],d:r[1]};}
function mixSubTyp(W1,n1,d1,W2,n2,d2){return n1===0?"whole":d1===d2?"same":"diff";}
function mixSubKey(W1,n1,d1,W2,n2,d2){return "ms"+mx(W1,n1,d1)+" − "+mx(W2,n2,d2)+" =";}
function mixSubNums(typ,borrow){var d1,d2,n1,n2,W1,W2,L,c,ds=[2,3,4,5,6,8,10,12];
 if(typ==="whole"){var d=P(ds);n2=R(1,d-1);W1=R(6,20);W2=R(1,W1-2);c=mixSubCalc(W1,0,d,W2,n2,d);if(c.x===0||c.x===c.L||!c.borrow||c.W<1||borrow===false)return null;return [W1,0,d,W2,n2,d,c];}
 d1=P(ds);d2=typ==="same"?d1:P(ds);if(typ!=="same"&&d1===d2)return null;L=lcm(d1,d2);if(L>24)return null;
 n1=R(1,d1-1);n2=R(1,d2-1);if(typ!=="same"&&(gcd(n1,d1)!==1||gcd(n2,d2)!==1)&&Math.random()<.7)return null;
 W1=R(3,20);W2=R(1,W1-2);c=mixSubCalc(W1,n1,d1,W2,n2,d2);if(c.x===0||c.x===L||c.borrow!==borrow||c.W<1)return null;return [W1,n1,d1,W2,n2,d2,c];}
function mkMixSub(kind,typ,borrow,fixed){if(typeof typ==="boolean"){fixed=borrow;borrow=typ;typ=null;}
 var W1,n1,d1,W2,n2,d2,c,z;
 if(fixed){W1=fixed[0];n1=fixed[1];d1=fixed[2];W2=fixed[3];n2=fixed[4];d2=fixed[5];c=mixSubCalc(W1,n1,d1,W2,n2,d2);}
 else{if(!typ)typ=kind==="warm"?"same":P(["diff","diff","same","whole"]);if(borrow==null)borrow=typ==="whole"||Math.random()<.85;z=mixSubNums(typ,borrow);if(!z)return null;W1=z[0];n1=z[1];d1=z[2];W2=z[3];n2=z[4];d2=z[5];c=z[6];}
 typ=mixSubTyp(W1,n1,d1,W2,n2,d2);var L=c.L,e=mx(W1,n1,d1)+" − "+mx(W2,n2,d2)+" =",XH=["בכמה כופלים את המכנה כדי לקבל את המכנה המשותף? באותו מספר כופלים את המונה.","הרחבה: כופלים מונה ומכנה באותו מספר."];
 var fin={t:"fields",mixed:true,red:true,q:"",fields:[{lab:"שלמים",want:c.W,hints:["מחסירות שלמים משלמים – ואם פרטת שלם אחד, יש שלם אחד פחות.","בדקי את מספר השלמים."]},{lab:"מונה",want:c.r,hints:["מחסירות את המונים אחרי שהמכנים שווים (ואם צריך – קודם פריטה).","בדקי את המונה – ואם אפשר לצמצם."]},{lab:"מכנה",want:c.d,hints:["המכנה: המכנה המשותף – ואחרי צמצום, אם אפשר.","בדקי שצמצמת עד הסוף."]}]};
 var G=[];if(typ==="diff")G.push("קודם מוצאות מכנה משותף ומרחיבות את שני השברים.");
 if(typ==="whole")G.push("למספר השלם אין שבר – אי אפשר להחסיר ממנו שבר בלי לפרוט שלם אחד.");
 G.push("בודקות: האם השבר של המספר הראשון מספיק כדי להחסיר? אם לא – פריטה.");
 if(c.borrow)G.push("פריטה: שלם אחד הופך לשבר שהמונה שלו שווה למכנה. מוסיפים אותו לשבר הקיים, והשלמים קטנים באחד.");
 else G.push("השבר הראשון מספיק – אפשר להחסיר בלי לפרוט.");
 G.push("מחסירות שלמים משלמים, ומונה ממונה. המכנה נשאר כמו שהוא.");G=G.concat(redGuide([c.x,L]));
 var sub=kind==="step"?"st-"+typ:kind==="warm"?(typ==="same"?"same":typ):"own";
 var it={topic:"mixsub",sub:sub,prompt:kind==="warm"?"חימום – לפי פריטה. כמה יוצא? כתבי כמספר מעורב:":kind==="step"?"נחסיר צעד אחר צעד – לפי פריטה:":"כמה יוצא? כתבי כמספר מעורב (זכרי לפרוט אם צריך, ובסוף לצמצם):",
  expr:e,ans:c.W+" "+fr(c.r,c.d),stages:[fin],guide:G,key:"ms"+e,ma:[W1,n1,d1,W2,n2,d2],borrow:c.borrow,raw:[c.x,L],msTyp:typ,board:!!fixed,
  hints:["בודקות אם השבר הראשון מספיק. אם לא – פורטים שלם אחד (שלם = שבר שהמונה שווה למכנה) ומוסיפים למונה. אם המכנים שונים – קודם מכנה משותף.","לפי הלוח: מכנה משותף והרחבה (אם צריך), פריטה אם צריך, מחסירות שלמים ומונים, ובסוף מצמצמות."]};
 if(kind==="step"){var st=[],si=1;
  if(typ==="diff"){st.push({t:"fields",q:"שלב "+si+": מה המכנה המשותף הקטן ביותר?",fields:[{lab:"מכנה־משותף",want:L,hints:["כתבי את הכפולות של המכנה הגדול: איזו מהן מתחלקת גם במכנה הקטן?","המכנה המשותף הקטן ביותר מתחלק בשני המכנים."]}]});si++;
   st.push({t:"fields",q:"שלב "+si+": מרחיבות את שני השברים למכנה "+L+":",fields:[{lab:fr(n1,d1)+" = □/"+L,want:c.a,hints:XH},{lab:fr(n2,d2)+" = □/"+L,want:c.b,hints:XH}]});si++;}
  st.push({t:"choice",q:typ==="whole"?"שלב "+si+": ל־"+W1+" אין שבר. האם אפשר להחסיר {"+fr(c.b,L)+"} בלי לפרוט?":"שלב "+si+": האם {"+fr(c.a,L)+"} מספיק כדי להחסיר {"+fr(c.b,L)+"}?",opts:["לא – צריך לפרוט שלם אחד","כן – אפשר להחסיר בלי לפרוט"],ans:c.borrow?0:1});si++;
  if(c.borrow){st.push({t:"fields",q:"שלב "+si+": פריטה – פורטים שלם אחד מ־"+W1+". כמה שלמים נשארו, ומה המונה החדש? (שלם אחד = {"+fr(L,L)+"})",fields:[{lab:"שלמים",want:W1-1,hints:["לקחנו שלם אחד – כמה שלמים נשארו?","שלם אחד פחות מהמספר השלם שהיה."]},{lab:"□/"+L,want:c.a+L,hints:["שלם אחד = שבר שהמונה שלו שווה למכנה. מוסיפים את החלקים האלה למונה שיש.","חיבור: המונה הקיים ועוד חלקי השלם שנפרט."]}]});si++;}
  var wNow=c.borrow?W1-1:W1,nNow=c.borrow?c.a+L:c.a;
  fin.q="שלב "+si+": מחסירות {"+wNow+" "+fr(nNow,L)+"} − {"+W2+" "+fr(c.b,L)+"}. בסוף מצמצמים. כתבי את התשובה:";
  st.push(fin);it.stages=st;}
 return it;}
function mkMixSubAny(){return mkMixSub("own");}
function mixSubBoardPick(prev){var unused=[],used=[];(prev||[]).length;
 MIXSUB_BOARD.forEach(function(b){((prev||[]).indexOf(mixSubKey.apply(null,b))>=0?used:unused).push(b);});return unused.concat(used).slice(0,3);}
function mixSubSession(o){var n=o.n||10,seen={},out=[],i,g;(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 (o.review||[]).filter(function(it){return it.topic==="mixsub";}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
 var boards=mixSubBoardPick(o.prevKeys||[]),warms=[],steps=[],owns=[];
 boards.forEach(function(b){var typ=mixSubTyp.apply(null,b);if(steps.length<5)steps.push(["step",typ,true,b]);else if(typ==="same"&&warms.length<2)warms.push(["warm",typ,true,b]);else owns.push(["own",typ,true,b]);});
 while(warms.length<2)warms.push(["warm","same",true]);
 if(!steps.some(function(k){return k[1]==="whole";}))steps.push(["step","whole",true]);
 if(!steps.some(function(k){return k[1]==="same";})&&steps.length<5)steps.push(["step","same",true]);
 while(steps.length<4)steps.push(["step","diff",true]);
 owns=owns.concat(shuf([["own","diff",true],["own","same",true],["own","whole",true],["own","diff",false]]));
 var plan=warms.concat(steps,owns).slice(0,n-out.length);
 boards.forEach(function(b){var k=mixSubKey.apply(null,b);if(plan.some(function(p){return p[3]&&mixSubKey.apply(null,p[3])===k;}))return;
  for(var j=plan.length-1;j>=0;j--)if(!plan[j][3]){plan[j]=[j<2?"warm":j<6?"step":"own",mixSubTyp.apply(null,b),true,b];break;}});
 plan.forEach(function(k){if(out.length>=n)return;for(g=0;g<800;g++){var x=mkMixSub(k[0],k[1],k[2],k[3]);if(x&&!seen[x.key]){seen[x.key]=1;x.hints=x.hints||HINTS.mixsub;x.ex="mixsub";out.push(x);return;}if(k[3])break;}});
 return out.slice(0,n);}
// math mix: reinforce adding fractions with different denominators (2–3 per session)
function isAddDiff(x){return x.topic==="fops"&&/^(addst|diff\+|unrel\+)$/.test(x.sub||"");}
function boostAdd(out,seen){var target=R(2,3),have=out.filter(isAddDiff).length,idx=[],i;
 for(i=0;i<out.length;i++)if(!out[i].review&&out[i].topic!=="fops")idx.push(i);idx=shuf(idx);
 while(have<target&&idx.length){for(var g=0;g<300;g++){var x=mkAdd(false);if(x&&!seen[x.key]){seen[x.key]=1;x.hints=x.hints||HINTS.fops;x.ex="fops:diff";var j=idx.pop();out[j]=x;have++;break;}}if(g>=300)break;}
 var tm=Math.random()<.3?2:1,hm=out.filter(function(x){return x.topic==="mixadd";}).length,id2=[];for(i=0;i<out.length;i++)if(!out[i].review&&out[i].topic!=="fops"&&out[i].topic!=="mixadd")id2.push(i);id2=shuf(id2);
 while(hm<tm&&id2.length){var y=null;for(var g2=0;g2<300&&!y;g2++){var c2=mkMixAdd("own");if(c2&&!seen[c2.key])y=c2;}if(!y)break;seen[y.key]=1;y.hints=HINTS.mixadd;y.ex="mixadd";out[id2.pop()]=y;hm++;}
 var adds=out.filter(isAddDiff),oth=out.filter(function(x){return !isAddDiff(x);}),res=[],step=out.length/Math.max(1,adds.length),pos=adds.map(function(_,k){return Math.min(out.length-1,Math.floor(step*k+step/2));});
 for(i=0;i<out.length;i++)res.push(pos.indexOf(i)>=0&&adds.length?adds.shift():oth.shift()||adds.shift());out=res;
 return out;}
function exEntry(id){for(var i=0;i<EXAM.length;i++)if(EXAM[i][0]===id&&id.indexOf(":")>0)return EXAM[i];return null;}
function label(id){var e=exEntry(id);return e?e[3]:LABELS[id];}
function subOk(it,re){return !re||new RegExp(re).test(it.sub);}
function make(topic,seen,re){if(!MK[topic]){var e=exEntry(topic);if(!e)return null;topic=e[1];re=e[2];}
 for(var g=0;g<400;g++){var it=MK[topic]();if(it&&subOk(it,re)&&!seen[it.key]){seen[it.key]=1;it.hints=it.hints||HINTS[topic];if(!it.stages)it.stages=[topic==="nl"&&it.sub==="place"?{t:"tick",ans:it.ans}:numStage(it.ans)];return it;}}return null;}
function weights(stats){var w={};TOPICS.forEach(function(t){var s=stats&&stats[t];var sc=1.2;
 if(s&&s.n>=3)sc=0.5+(s.tries/s.n-1)*1.5+s.help/s.n*3+(1-s.first/s.n)*1.5;w[t]=Math.max(.4,Math.min(4,sc));});return w;}
function pickW(w){var tot=0,k;for(k in w)tot+=w[k];var r=Math.random()*tot;for(k in w){r-=w[k];if(r<=0)return k;}return TOPICS[0];}
// opts: {n, stats, counts (items ever per topic), review:[items], prevKeys, test}
function session(o){o=o||{};var n=o.n||10,seen={},out=[],i;
 if(o.only&&exEntry(o.only)){var E=exEntry(o.only);(o.prevKeys||[]).forEach(function(k){seen[k]=1;});(o.review||[]).filter(function(it){return it.topic===E[1]&&subOk(it,E[2]);}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
  for(i=0;out.length<n&&i<n*3;i++){var y=make(E[1],seen,E[2]);if(y)out.push(y);else seen={};}return out.slice(0,n);}
 if(o.sec==="fops")return addSession(o);
 if(o.sec==="mixf")return mixSession(o);
 if(o.sec==="mixadd")return mixAddSession(o);
 if(o.sec==="mixsub")return mixSubSession(o);
 if(o.sec==="fcmp")return fcmpSession(o);
 if(o.sec==="midrev")return midSession(o);
 if(o.sec==="fdiv")return fdivSession(o);
 if(o.sec==="bignum")return bignumSession(o);
 if(o.sec==="fracqty")return fracQtySession(o);
 if(o.sec==="fracword")return fracWordSession(o);
 if(o.sec==="fracsub")return fracSubSession(o);
 if(o.exam){var EL=o.sec?secList(o.sec):EXAM;var w0=weights(o.stats),last=null;(o.prevKeys||[]).forEach(function(k){seen[k]=1;});
  if(!o.test)(o.review||[]).filter(function(it){return EL.some(function(e){return e[1]===it.topic&&subOk(it,e[2]);});}).slice(0,3).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
  var pool=shuf(EL.slice());for(i=0;out.length<n&&i<200;i++){var ww={};EL.forEach(function(e,j){if(e[0]!==last)ww[j]=(w0[e[1]]||1)*(e[2]?0.6:1)*(o.sec==="quiz"&&QUIZ.w&&QUIZ.w[e[0]]||1)*(0.5+Math.random());});
   var j=+pickW(ww),e=EL[j];if(out.length<Math.min(n,EL.length)&&out.some(function(q){return q.ex===e[0];})){var un=pool.filter(function(p){return !out.some(function(q){return q.ex===p[0];})&&p[0]!==last;});if(un.length)e=un[0];}
   var z=make(e[1],seen,e[2]);if(z){z.ex=e[0];out.push(z);last=e[0];}}
  if(o.sec==="math"){out=out.slice(0,n);return boostAdd(out,seen);}
  return out.slice(0,n);}
 if(o.only){(o.prevKeys||[]).forEach(function(k){seen[k]=1;});(o.review||[]).filter(function(it){return it.topic===o.only;}).slice(0,2).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;seen[c.key]=1;out.push(c);});
  for(i=0;out.length<n&&i<n*3;i++){var x=make(o.only,seen);if(x)out.push(x);else seen={};}return out.slice(0,n);}
 (o.prevKeys||[]).forEach(function(k){seen[k]=1;});
 if(!o.test)(o.review||[]).slice(0,3).forEach(function(it){var c=JSON.parse(JSON.stringify(it));c.review=true;delete seen[c.key];if(!seen[c.key]){seen[c.key]=1;out.push(c);}});
 var w=weights(o.stats);
 var fresh=TOPICS.filter(function(t){return !o.test&&(o.counts||{})[t]===undefined||(!o.test&&(o.counts||{})[t]<4);});
 if(fresh.length&&out.length<n){var nt=fresh[0];for(i=0;i<4&&out.length<n-2;i++){var it=make(nt,seen);if(it){it.block=true;out.push(it);}}}
 var rest=[],tries=0;
 TOPICS.map(function(t){return [t,(w[t]||1)*(0.5+Math.random())];}).sort(function(a,b){return b[1]-a[1];}).map(function(x){return x[0];}).forEach(function(t){if(o.test||!out.some(function(q){return q.topic===t;})){if(out.length+rest.length<(o.test?n:n-3)){var it=make(t,seen);if(it)rest.push(it);}}});
 while(out.length+rest.length<n&&tries++<500){var t=pickW(w);var it2=make(t,seen);if(it2)rest.push(it2);}
 for(i=rest.length-1;i>0;i--){var r0=Math.floor(Math.random()*(i+1));var t0=rest[i];rest[i]=rest[r0];rest[r0]=t0;}
 // interleave: avoid same topic twice in a row
 for(i=1;i<rest.length;i++){if(rest[i].topic===rest[i-1].topic){for(var j=i+1;j<rest.length;j++)if(rest[j].topic!==rest[i-1].topic){var tmp=rest[i];rest[i]=rest[j];rest[j]=tmp;break;}}}
 if(o.test){for(i=rest.length-1;i>0;i--){var r=Math.floor(Math.random()*(i+1));var t2=rest[i];rest[i]=rest[r];rest[r]=t2;}}
 return out.concat(rest).slice(0,n);}
var api={bignumSession:bignumSession,heNum:heNum,midSession:midSession,mkMidOne:mkMidOne,MIDF:MIDF,midKindOf:midKindOf,fdivSession:fdivSession,mkFdivA:mkFdivA,mkFdivB:mkFdivB,mkFdivC:mkFdivC,FDA:FDA,FDB:FDB,FDS:FDS,MIDT:MIDT,MIXSUB_BOARD:MIXSUB_BOARD,mixSubKey:mixSubKey,mixSubBoardPick:mixSubBoardPick,fcmpSession:fcmpSession,mkFcmpSt:mkFcmpSt,cmpPair:cmpPair,fracQtySession:fracQtySession,fracWordSession:fracWordSession,fracSubSession:fracSubSession,mkFracQty:mkFracQty,mkFracWord:mkFracWord,mkFracSub:mkFracSub,mixSubCalc:mixSubCalc,mixSubSession:mixSubSession,mkMixSub:mkMixSub,mixAddCalc:mixAddCalc,mixAddSession:mixAddSession,mkMixAdd:mkMixAdd,mixSession:mixSession,mkMixStep:mkMixStep,mkMixOwn:mkMixOwn,isAddDiff:isAddDiff,addSession:addSession,mkAdd:mkAdd,QUIZ:QUIZ,GROUPS:GROUPS,SECN:SECN,secList:secList,secIds:secIds,secOf:secOf,entry:entry,judgeRed:judgeRed,redF:redF,lcm:lcm,EXAM:EXAM,label:label,isPrime:isPrime,pairOk:pairOk,words:words,REASONS:REASONS,gcd:gcd,session:session,make:make,TOPICS:TOPICS,LABELS:LABELS,HINTS:HINTS,fmt:fmt,S:S,weights:weights};
if(typeof module!=="undefined")module.exports=api;else root.Mivhan=api;
})(this);
