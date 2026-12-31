const KEY='sadis-planner';
const fresh={subs:['التربية الإسلامية','اللغة العربية','اللغة الإنكليزية','الرياضيات','التاريخ','الجغرافية','الاقتصاد'].map(n=>({n,done:0,all:0})),ex:[],rev:[]};
let S=fresh,tab='home',files=[],db;
try{S=JSON.parse(localStorage.getItem(KEY))||fresh}catch(e){}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icon=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const I={exam:'M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4',cal:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',home:'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',subs:'M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',ex:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01',rev:'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5',more:'M4 8h16M4 16h16',file:'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v6h6',del:'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const left=d=>Math.round((new Date(d)-new Date(iso(new Date())))/864e5);
const when=d=>{const n=left(d);return n==0?'اليوم':n==1?'غداً':n<0?'فات موعده':'باقي '+n+' يوم'};
const opts=()=>S.subs.map(s=>`<option>${esc(s.n)}</option>`).join('');
const COL=['#b4532f','#e0a082','#8a5a44','#c9793f','#a8485a','#b08d57','#6f7f6a','#66666b'];
let sub=null,undoFn=null,timer,shown=0,pages={};
try{pages=JSON.parse(localStorage.getItem('sixth-pages'))||{}}catch(e){}
S.subs.forEach((s,i)=>s.c??=i%8);
const color=n=>COL[S.subs.find(s=>s.n==n)?.c??0];
const tone=d=>{const n=left(d);return n<0?'':n<=2?'red':n<=7?'yellow':''};
function toast(msg,undo){const t=$('toast');undoFn=undo;t.innerHTML=msg+(undo?' <button onclick="undoFn();$(\'toast\').hidden=true">تراجع</button>':'');t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,5000)}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('تعذر الحفظ')}};
function save(){store();draw()}
function rm(k,i){const [x]=S[k].splice(i,1);if(k=='subs')sub=null;save();toast('تم الحذف',()=>{S[k].splice(i,0,x);save()})}
const del=(k,i)=>`<button class="ghost" aria-label="حذف" onclick="rm('${k}',${i})">${icon(I.del)}</button>`;
function step(i,v){const s=S.subs[i],now=iso(new Date()),old=s.done;if(s.day!=now){s.day=now;s.td=0}if(v>0){const c=chs(s),k=s.next??c.findIndex(x=>!x);if(k>=0)c[k]=true;delete s.next}s.done=Math.max(0,Math.min(s.all,s.done+v));s.td=Math.max(0,s.td+s.done-old);save()}
const ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون'];
const chs=s=>{s.ch??=Array.from({length:s.all},(_,k)=>k<s.done);return s.ch};
function toggle(i,n){const s=S.subs[i],c=chs(s);if(c[n]){c[n]=false;step(i,-1)}else{s.next=n;step(i,1)}}
const chapters=(s,i)=>card(s.n,`<div><b>${sicon(s.n)} ${esc(s.n)}</b><small>أنجزت ${s.done} من <input type="number" inputmode="numeric" min="0" max="100" style="width:80px" aria-label="عدد فصول ${esc(s.n)}" value="${s.all}" onchange="total(${i},this.value)"> فصل</small><progress value="${s.done}" max="${s.all||1}"></progress><span class="chips">${chs(s).map((d,n)=>`<button aria-pressed="${!!d}" onclick="toggle(${i},${n})">${d?'✓ ':''}الفصل ${ORD[n]||n+1}</button>`).join('')}</span></div>`);
function total(i,v){const s=S.subs[i],c=chs(s);s.all=Math.min(100,Math.max(0,Math.floor(+v)||0));s.ch=Array.from({length:s.all},(_,k)=>!!c[k]);s.done=s.ch.filter(Boolean).length;save()}
function closeSheet(){$('sheet').hidden=true}
function sheet(h){$('sheet').innerHTML=`<div>${h}<button type="button" onclick="closeSheet()">إلغاء</button></div>`;$('sheet').hidden=false}
const pick=()=>sub===null?opts():S.subs.map((s,i)=>`<option ${i==sub?'selected':''}>${esc(s.n)}</option>`).join('');
function openForm(k){
if(k=='subs')sheet(`<form onsubmit="add(event,'subs')"><input name="n" required placeholder="اسم المادة"><button class="go">أضف المادة</button></form>`);
if(k=='ex')sheet(`<form onsubmit="add(event,'ex')"><select name="s">${pick()}</select><input type="date" name="d" required value="${tab=='cal'?day:''}"><button class="go">أضف الامتحان</button></form>`);
if(k=='rev')sheet(`<form onsubmit="add(event,'rev')"><select name="s">${pick()}</select><input name="t" required placeholder="الفصل أو الموضوع"><input type="date" name="d" required value="${tab=='cal'?day:iso(new Date())}"><label class="btn"><input type="checkbox" name="auto" checked>كررها بعد يومين و6 أيام</label><button class="go">أضف المراجعة</button></form>`);
if(k=='file')sheet(`<form><select id="fs" aria-label="مادة الملف">${pick()}</select><label class="btn go">اختر من الهاتف<input type="file" accept="application/pdf,image/*" multiple hidden onchange="upload(this)"></label></form>`)}
function fab(){const k={subs:'subs',ex:'ex',rev:'rev',more:'file'}[tab];if(sub===null&&k)return openForm(k);
sheet([['ex','امتحان'],['rev','مراجعة'],['file','ملف']].map(([k,n])=>`<button class="go" onclick="openForm('${k}')">${n}</button>`).join(''))}
function add(e,k){e.preventDefault();const o=Object.fromEntries(new FormData(e.target));
if(k=='subs')S.subs.push({n:o.n,done:0,all:0,c:S.subs.length%8});else if(k=='ex'){S.ex.push({...o,from:iso(new Date())});if(tab=='cal'){day=o.d;const d=new Date(o.d+'T12:00');month=new Date(d.getFullYear(),d.getMonth(),1)}}
else (o.auto?[0,2,6]:[0]).forEach(x=>{const d=new Date(o.d+'T12:00');d.setDate(d.getDate()+x);S.rev.push({s:o.s,t:o.t,d:iso(d),ok:false})});closeSheet();save();toast('تمت الإضافة')}
const tx=(m,f)=>new Promise((ok,no)=>{const t=db.transaction('f',m),r=f(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)});
async function load(){files=await tx('readonly',s=>s.getAll());draw()}
async function upload(input){const s=$('fs').value;try{for(const f of input.files)await tx('readwrite',o=>o.add({name:f.name,s,blob:f}));closeSheet();await load();toast('تمت إضافة الملف')}catch(e){toast('تعذر الحفظ، تأكد من مساحة الهاتف')}}
async function rmFile(id){const f=files.find(x=>x.id==id);await tx('readwrite',o=>o.delete(id));await load();toast('تم حذف الملف',async()=>{await tx('readwrite',o=>o.put(f));load()})}
const card=(n,body,end='',cls='')=>`<div class="card ${cls}" style="border-inline-start:5px solid ${color(n)}">${body}${end}</div>`;
const exRow=x=>card(x.s,`<div>${esc(x.s)}<small class="${tone(x.d)}">${x.d}، ${when(x.d)}</small></div>`,del('ex',S.ex.indexOf(x)));
const revRow=r=>{const i=S.rev.indexOf(r);return card(r.s,`<input type="checkbox" aria-label="تمت" ${r.ok?'checked':''} onchange="S.rev[${i}].ok=this.checked;save()"><div>${esc(r.s)}: ${esc(r.t)}<small class="${r.ok?'':tone(r.d)}">${r.d}</small></div>`,del('rev',i),r.ok?'done':'')};
const fileRow=f=>card(f.s,`${icon(I.file)}<div>${esc(f.name)}<small>${esc(f.s)}${pages[f.id]>1?'، صفحة '+pages[f.id]:''}</small></div>`,`<button onclick="openFile(${f.id})">فتح</button><button class="ghost" aria-label="حذف" onclick="rmFile(${f.id})">${icon(I.del)}</button>`,'file');
const none=t=>`<small>${t}</small>`;
const list=(a,f,t)=>a.map(f).join('')||`<div class="empty">${icon(I.subs)}<small>${t}</small></div>`;
function find(q){document.querySelectorAll('.file').forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(q.toLowerCase()))}
function closeView(){shown++;$('view').hidden=true;$('view').innerHTML='';$('view').onscroll=null;draw()}
async function openFile(id){const f=files.find(x=>x.id==id),v=$('view'),me=++shown;v.hidden=false;v.innerHTML='<button class="go close" onclick="closeView()">إغلاق</button>';
try{if(f.blob.type.startsWith('image/')){const im=new Image();im.src=URL.createObjectURL(f.blob);im.style.width='100%';v.append(im);return}
const pdf=await pdfjsLib.getDocument({data:await f.blob.arrayBuffer()}).promise;
const first=(await pdf.getPage(1)).getViewport({scale:1});if(me!=shown)return;
const seen=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;const c=e.target;seen.unobserve(c);const p=await pdf.getPage(+c.dataset.p),vp=p.getViewport({scale:Math.min(2,devicePixelRatio)*v.clientWidth/p.getViewport({scale:1}).width});c.width=vp.width;c.height=vp.height;c.style.aspectRatio='auto';p.render({canvasContext:c.getContext('2d'),viewport:vp})}),{root:v,rootMargin:'600px'});
const all=[];for(let n=1;n<=pdf.numPages;n++){const c=document.createElement('canvas');c.dataset.p=n;c.width=c.height=1;c.style.aspectRatio=first.width+'/'+first.height;v.append(c);all.push(c);seen.observe(c)}
const last=all[(pages[id]||1)-1];if(last&&pages[id]>1)last.scrollIntoView();
v.onscroll=()=>{const c=all.find(c=>c.getBoundingClientRect().bottom>innerHeight/3);if(c){pages[id]=+c.dataset.p;try{localStorage.setItem('sixth-pages',JSON.stringify(pages))}catch(e){}}}
}catch(e){v.insertAdjacentHTML('beforeend','<p>تعذر فتح الملف. يدعم التطبيق PDF والصور.</p>')}}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove()}
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
async function backup(){try{toast('جارٍ تجهيز النسخة…');const parts=['{"data":',JSON.stringify(S),',"files":['];
for(const [i,f] of files.entries())parts.push((i?',':'')+JSON.stringify({id:f.id,name:f.name,s:f.s,type:f.blob.type,b:await b64(f.blob)}));
parts.push(']}');download(new Blob(parts,{type:'application/json'}),'sadisi-'+iso(new Date())+'.json');toast('جُهزت النسخة، تأكد من وجودها في التنزيلات')}catch(e){toast('تعذر إنشاء النسخة')}}
async function restore(input){try{const j=JSON.parse(await input.files[0].text()),d=j.data||j;if(!d.subs||!d.ex||!d.rev)throw 0;
if(j.files){const list=j.files.map(f=>({id:f.id,name:f.name,s:f.s,blob:new Blob([Uint8Array.from(atob(f.b),c=>c.charCodeAt(0))],{type:f.type})}));
await tx('readwrite',o=>{const r=o.clear();list.forEach(f=>o.put(f));return r});files=list}
S=d;sub=null;S.subs.forEach((s,i)=>s.c??=i%8);save();toast('تم الاسترجاع')}catch(e){toast('تعذر الاسترجاع، تأكد من الملف ومساحة الهاتف')}}
function toCalendar(){const now=iso(new Date()),ev=S.ex.filter(x=>x.d>=now);if(!ev.length)return toast('لا توجد امتحانات قادمة');
const day=d=>d.replaceAll('-',''),stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
const body=ev.map(x=>{const n=new Date(x.d+'T12:00');n.setDate(n.getDate()+1);const t='امتحان '+x.s.replace(/([\\;,])/g,'\\$1');
return ['BEGIN:VEVENT','UID:'+day(x.d)+'-'+encodeURIComponent(x.s)+'@sadisi','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+day(x.d),'DTEND;VALUE=DATE:'+day(iso(n)),'SUMMARY:'+t,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+t,'TRIGGER:-PT4H','END:VALARM','END:VEVENT'].join('\r\n')});
download(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//sadisi//AR',...body,'END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}),'sadisi-exams.ics')}
function plan(){const now=iso(new Date());return S.subs.map((s,i)=>{const x=S.ex.find(e=>e.s==s.n&&e.d>now),td=s.day==now?s.td:0,rem=s.all-s.done;if(!x||rem+td<=0)return '';const q=Math.ceil((rem+td)/left(x.d));
return card(s.n,`<div>${esc(s.n)}<small>أنجزت اليوم ${td} من ${q} فصل، ${when(x.d)}</small></div>`,td>=q?'<span>✓</span>':`<button onclick="step(${i},1)">أنجزت فصلاً</button>`)}).join('')}
const TABS=['home','subs','ex','rev','more','cal'];
function go(t,s=null){const d=TABS.indexOf(t)-TABS.indexOf(tab)||(s===null?-1:1);tab=t;sub=s;draw();scrollTo(0,0);const a=$('app');a.classList.remove('from-l','from-r');a.offsetWidth;a.classList.add(d>0?'from-l':'from-r')}
let sx=null,sy=0;
addEventListener('touchstart',e=>{const skip=e.touches.length>1||!$('view').hidden||!$('sheet').hidden||e.target.closest('input,select,nav');sx=skip?null:e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5)return;
if(sub!==null){if(dx<0)go('subs');return}const t=TABS[TABS.indexOf(tab)+(dx>0?1:-1)];if(t)go(t)},{passive:true});
const subRow=(s,i)=>card(s.n,`<div onclick="go('subs',${i})" role="button" tabindex="0">${sicon(s.n)} ${esc(s.n)}<progress value="${s.done}" max="${s.all||1}" style="accent-color:${COL[s.c]}"></progress><small>${s.done} من ${s.all} فصل</small></div>`,`<button onclick="go('subs',${i})">فتح</button>`);
const MONTHS=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
let day=iso(new Date()),month=new Date(new Date().getFullYear(),new Date().getMonth(),1);
function move(n){month.setMonth(month.getMonth()+n);day=iso(month);draw()}
function bar(x){if(!x)return '<div class="card">اضغط على يوم الامتحان ثم حدده.</div>';
const n=left(x.d),all=x.from?n-left(x.from):n,p=all>0?Math.round((all-n)/all*100):100;
return `<div class="card hero" role="status">امتحان ${esc(x.s)}<b>${when(x.d)}</b><progress value="${p}" max="100"></progress><small>${x.d}</small></div>`}
function calendar(){const y=month.getFullYear(),m=month.getMonth();
const now=iso(new Date()),goal=S.ex.find(x=>x.d==day&&x.d>=now)||S.ex.find(x=>x.d>=now);
let g=['أحد','إثن','ثلا','أرب','خمي','جمع','سبت'].map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(month.getDay());
for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=iso(new Date(y,m,n)),e=S.ex.some(x=>x.d==d),r=S.rev.some(x=>x.d==d&&!x.ok);
g+=`<button class="${goal&&d>=now&&d<goal.d?'range':''} ${goal&&d==goal.d?'goal':''} ${d==day?'sel':''} ${d==iso(new Date())?'today':''}" aria-label="${d}${e?' امتحان':''}${r?' مراجعة':''}" onclick="day='${d}';draw()">${n}<i>${e?'<u class="e"></u>':''}${r?'<u></u>':''}</i></button>`}
return `<h1>التقويم</h1><div class="card"><button onclick="move(-1)" aria-label="الشهر السابق">›</button><div style="text-align:center">${MONTHS[m]} ${y}</div><button onclick="move(1)" aria-label="الشهر التالي">‹</button></div><div class="cal">${g}</div>${bar(goal)}<small>النقطة البرتقالية امتحان، والرمادية مراجعة</small>${day>=now?`<p><button class="go" onclick="openForm('ex')">حدد هذا اليوم موعد امتحان</button></p>`:''}<h2>${day}</h2>${list([...S.ex.filter(x=>x.d==day).map(exRow),...S.rev.filter(x=>x.d==day).map(revRow)],x=>x,'لا شيء في هذا اليوم. أضف بزر +')}`}
function draw(){S.ex.sort((a,b)=>a.d.localeCompare(b.d));S.rev.sort((a,b)=>a.d.localeCompare(b.d));let h='';
if(sub!==null){const s=S.subs[sub],mine=x=>x.s==s.n;
h=`<button onclick="go('subs')">رجوع</button><h1 style="color:${COL[s.c]}">${sicon(s.n)} ${esc(s.n)}</h1>`+chapters(s,sub)+`<h2>الامتحانات</h2>${list(S.ex.filter(mine),exRow,'لا امتحان بعد.')}<h2>المراجعات</h2>${list(S.rev.filter(mine),revRow,'لا مراجعات بعد.')}<h2>الملفات</h2>${list(files.filter(mine),fileRow,'لا ملفات بعد.')}<p><button onclick="rm('subs',${sub})">حذف المادة</button></p>`}
else if(tab=='home'){const n=S.ex.find(x=>left(x.d)>=0),all=S.subs.reduce((a,s)=>a+s.all,0),done=S.subs.reduce((a,s)=>a+s.done,0),pc=all?Math.round(done/all*100):0;
h=`<h1>سادسي</h1><div class="card hero">${n?`الامتحان القادم: ${esc(n.s)}<b class="${tone(n.d)}">${when(n.d)}</b>`:'<b>لا امتحان قادم</b>أضفه بزر +'}</div><h2>خطة اليوم</h2>${plan()||none('لظهور الخطة، أدخل عدد فصول المادة وموعد امتحانها.')}<h2>مراجعات اليوم</h2>${list(S.rev.filter(r=>!r.ok&&left(r.d)<=0),revRow,'لا مراجعات مستحقة.')}<h2>التقدم</h2><div class="card"><span class="ring" style="--p:${pc}%"><span>${pc}%</span></span><div>${done} من ${all} فصل</div></div>`}
else if(tab=='subs')h='<h1>المواد</h1>'+S.subs.map(subRow).join('');
else if(tab=='ex')h='<h1>الامتحانات</h1><p><button onclick="toCalendar()">أضف إلى تقويم الهاتف</button></p>'+list(S.ex,exRow,'أضف أول امتحان بزر +');
else if(tab=='rev')h='<h1>المراجعة</h1><h2>فصول المواد</h2>'+S.subs.map(chapters).join('')+'<h2>مواعيد المراجعة</h2>'+list(S.rev,revRow,'أضف أول مراجعة بزر +');
else if(tab=='cal')h=calendar();
else if(tab=='lib')h=library();
else h=`<h1>الملفات والمزيد</h1><p><button class="go" style="width:100%" onclick="openLib()">المكتبة: كتب وملازم وأسئلة</button></p><input type="search" placeholder="ابحث في الملفات" oninput="find(this.value)" style="width:100%;margin-bottom:10px">${list(files,fileRow,'أضف ملفك بزر +')}<h2>نسخة احتياطية (مع الملفات)</h2><button onclick="backup()">تنزيل النسخة</button> <label class="btn">استرجاع<input type="file" accept=".json" hidden onchange="restore(this)"></label><h2>التثبيت</h2>${none('Android: قائمة Chrome ثم «تثبيت التطبيق». iPhone: زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».')}`;
$('app').innerHTML=h;
$('nav').innerHTML=[['home','الرئيسية'],['subs','المواد'],['ex','الامتحانات'],['rev','المراجعة'],['more','المزيد'],['cal','التقويم']].map(([k,n])=>`<button aria-current="${tab==k||(tab=='lib'&&k=='more')}" onclick="go('${k}')">${icon(I[k=='ex'?'exam':k])}<span>${n}</span></button>`).join('')}
draw();
try{const q=indexedDB.open('sixth-os',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'id',autoIncrement:true});q.onsuccess=()=>{db=q.result;load()}}catch(e){}
navigator.storage?.persist?.();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

const SI={'التربية الإسلامية':'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z','اللغة العربية':'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z','اللغة الإنكليزية':'M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6','الرياضيات':'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4','التاريخ':'M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z','الجغرافية':'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20','الاقتصاد':'M22 7l-8.5 8.5-5-5L2 17M16 7h6v6'};
function sicon(n){return `<span style="color:${color(n)};vertical-align:middle;display:inline-block">${icon(SI[n]||I.subs)}</span>`}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,seenVal={};
function streak(){const set=new Set(S.days||[]),d=new Date();if(!set.has(iso(d)))d.setDate(d.getDate()-1);let n=0;while(set.has(iso(d))){n++;d.setDate(d.getDate()-1)}return n}
function mark(){S.days??=[];const t=iso(new Date());if(!S.days.includes(t))S.days.push(t)}
function confetti(){if(calm)return;for(let i=0;i<60;i++){const c=document.createElement('i');c.className='bit';c.style.cssText=`left:${Math.random()*100}%;background:${COL[i%8]};animation-delay:${Math.random()*.4}s`;document.body.append(c);setTimeout(()=>c.remove(),2600)}}
const baseStep=step;step=function(i,v){const before=S.subs[i].done;if(v>0&&before<S.subs[i].all)mark();baseStep(i,v);const p=plan(),t=iso(new Date());if(v>0&&S.subs[i].done>before&&p.includes('✓')&&!p.includes('<button')&&S.party!=t){S.party=t;store();confetti();toast('أحسنت! أكملت خطة اليوم')}};
addEventListener('change',e=>{if(e.target.getAttribute('aria-label')=='تمت'&&e.target.checked){mark();save()}},true);
addEventListener('click',e=>{if(e.target.closest('button,.btn'))navigator.vibrate?.(10)});
function skin(t){document.documentElement.dataset.skin=t;document.querySelector('meta[name=theme-color]')?.setAttribute('content',t=='light'?'#f8f4f0':'#232325');try{localStorage.setItem('sadisi-skin2',t)}catch(e){}}
try{skin(localStorage.getItem('sadisi-skin2')||'light')}catch(e){}
const baseDraw=draw;draw=function(){baseDraw();const a=$('app');
a.querySelectorAll('progress').forEach((p,i)=>{const k=tab+sub+i,to=p.value,from=seenVal[k]??0;seenVal[k]=to;if(calm||from==to)return;let t0;const run=t=>{t0??=t;const x=Math.min(1,(t-t0)/500);p.value=from+(to-from)*x;if(x<1)requestAnimationFrame(run)};p.value=from;requestAnimationFrame(run)});
if(sub===null&&tab=='home'){const h=new Date().getHours(),n=S.ex.find(x=>left(x.d)>=0);
a.querySelector('h1').insertAdjacentHTML('afterend',`<p class="greet">${h<12?'صباح الخير':'مساء الخير'}<span>${streak()?'🔥 أيام متتالية: '+streak():'ابدأ سلسلتك اليوم'}</span></p>`);
if(n)a.querySelector('.hero').classList.add('g-'+(tone(n.d)||'calm'));
const r=a.querySelector('.ring'),to=parseInt(r.textContent),from=seenVal.ring??0;seenVal.ring=to;if(!calm&&from!=to){let t0;const run=t=>{t0??=t;const x=Math.min(1,(t-t0)/700),v=Math.round(from+(to-from)*x);r.style.setProperty('--p',v+'%');r.firstChild.textContent=v+'%';if(x<1)requestAnimationFrame(run)};r.style.setProperty('--p',from+'%');r.firstChild.textContent=from+'%';requestAnimationFrame(run)}}};
draw();

function hillMove(){const b=$('nav').querySelector('[aria-current=true]');if(b)$('nav').style.setProperty('--x',(b.offsetLeft+b.offsetWidth/2-44)+'px')}
const flatDraw=draw;draw=function(){flatDraw();hillMove()};
addEventListener('resize',hillMove);
draw();

let lib=[],libGrade='';
async function openLib(){go('lib');try{const r=await fetch('library.json');if(r.ok)lib=(await r.json()).items||[];if(tab=='lib')draw()}catch(e){}}
function library(){const grades=[...new Set(lib.map(x=>x.g))];if(!grades.includes(libGrade))libGrade=grades[0]||'';let last='';
return `<button onclick="go('more')">رجوع</button><h1>المكتبة</h1>`+(grades.length?`<select aria-label="الصف" style="width:100%" onchange="libGrade=this.value;draw()">${grades.map(g=>`<option ${g==libGrade?'selected':''}>${esc(g)}</option>`).join('')}</select>`:'')+
(lib.map((x,i)=>{if(x.g!=libGrade)return '';const head=x.t==last?'':`<h2>${esc(last=x.t)}</h2>`;return head+`<div class="card">${icon(I.file)}<div>${esc(x.title)}<small>${esc(x.s)}</small></div><button onclick="readLib(${i})">فتح</button></div>`}).join('')||'<div class="empty"><small>لا توجد مواد في المكتبة بعد.</small></div>')}
async function readLib(i){const x=lib[i];if(/^https:/i.test(x.url))return window.open(x.url,'_blank','noopener');
try{const r=await fetch(encodeURIComponent(x.url));if(!r.ok)throw 0;const id='lib:'+x.url;files.push({id,name:x.title,blob:await r.blob()});openFile(id);files.pop()}catch(e){toast('تعذر فتح الملف، تأكد من رفعه بالاسم نفسه')}}
