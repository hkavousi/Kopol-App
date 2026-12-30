const cats=['شخصی','پروژه','کاری','خانواده','یادگیری','سلامتی','ایده‌ها'],names=['همه','امروز','عقب‌افتاده','پیگیری','انجام‌شده','مهم','آمادهٔ واگذاری'],pad=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>key(new Date()),fa=s=>String(s).replace(/\d/g,n=>'۰۱۲۳۴۵۶۷۸۹'[n]),jal=s=>s?new Date(s+'T12:00').toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'بدون تاریخ'
function parse(s){
let t=s.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/‌/g,'').replace(/(پنج|چهار|سه|دو|یک) شنبه/g,'$1شنبه'),d=new Date(),w=t.match(/پس فردا|پسفردا|فردا|امروز|امشب|یکشنبه|دوشنبه|سهشنبه|چهارشنبه|پنجشنبه|جمعه|شنبه/),date='',time='',lead=/نیم ساعت قبل|30 دقیقه قبل/.test(t)?30:/15 دقیقه قبل|ربع ساعت قبل/.test(t)?15:/یک ساعت قبل|60 دقیقه قبل/.test(t)?60:0
if(/هفته (?:آینده|بعد)/.test(t)&&!w){d.setDate(d.getDate()+7);date=key(d)}
if(w){let i='یکشنبه دوشنبه سهشنبه چهارشنبه پنجشنبه جمعه شنبه'.split(' ').indexOf(w[0]);d.setDate(d.getDate()+(i>=0?(i-d.getDay()+7)%7:w[0].startsWith('پس')?2:w[0]=='فردا'?1:0));date=key(d)}
let m=t.match(/ساعت\s*(\d{1,2}|یازده|دوازده|ده|نه|هشت|هفت|شش|پنج|چهار|سه|دو|یک)(?::(\d\d)| و (نیم|ربع))?/)
if(m){let h=( /^\d+$/.test(m[1])?Number(m[1]):'صفر یک دو سه چهار پنج شش هفت هشت نه ده یازده دوازده'.split(' ').indexOf(m[1])),min=+(m[2]||0)||(m[3]=='نیم'?30:m[3]?15:0);if(h<12&&/عصر|شب|بعد از ظهر/.test(t)&&!/(نیمه شب|بامداد)/.test(t))h+=12;if(h===12&&/نیمه شب|بامداد/.test(t))h=0;if(h>=0&&h<24&&min<60){time=pad(h)+':'+pad(min);date=date||today()}}
let rel=t.match(/(?:تا\s+)?(نیم|یک|یه|دو|سه|\d{1,3})\s+ساعت\s+(?:دیگه|دیگر|بعد)|(?:تا\s+)?(یک|یه|پنج|ده|پانزده|بیست|سی|\d{1,3})\s+دقیقه\s+(?:دیگه|دیگر|بعد)/);
if(!w&&!time&&rel){const words={نیم:.5,یک:1,یه:1,دو:2,سه:3,پنج:5,ده:10,پانزده:15,بیست:20,سی:30};const n=words[rel[1]||rel[2]]??Number(rel[1]||rel[2]);const mins=rel[1]?60*n:n;if(mins>0&&mins<=1440){const when=new Date(Date.now()+mins*60000);when.setSeconds(0,0);date=key(when);time=pad(when.getHours())+':'+pad(when.getMinutes())}}
if(!date&&/هر روز|روزانه|هر هفته|هفتگی/.test(t))date=today();
return {id:crypto.randomUUID(),title:shortTitle(s,date,time),cat:cats[[null,/تیم|پروژه|پروژه|توسعه/,/شرکت|مدیر|کاری|گزارش|جلسه|بانک|مشتری|ایمیل/,/مدرسه|گربه|خانواده|بچه|خرید خانه/,/فرانسه|انگلیسی|درس/,/ورزش|دکتر|پزشک/,/ایده/].findIndex(x=>x?.test(t))]||cats[0],date,time,lead,repeat:/هر روز|روزانه/.test(t)?'daily':/هر هفته|هفتگی|هر (?:شنبه|یکشنبه|دوشنبه|سهشنبه|چهارشنبه|پنجشنبه|جمعه)/.test(t)?'weekly':'',wait:/پیگیر|سپردم|گفتم|منتظر/.test(t),high:/فوری|مهم/.test(t),delegated:/^(?:به (?:کوپل|چت جی پی تی|ChatGPT) بسپار|برای (?:کوپل|ChatGPT|چت جی پی تی) آماده کن)\s+/i.test(t)}
}
function shortTitle(s,date,time){
 let title=s.trim().replace(/^(?:به (?:کوپل|چت جی پی تی|ChatGPT) بسپار|برای (?:کوپل|ChatGPT|چت جی پی تی) آماده کن)\s*[:،]?\s+/i,'').replace(/^یادم بنداز(?: که)?\s+/,'');
 if(date)title=title.replace(/^(?:پس فردا|پس‌فردا|فردا|امروز|امشب|هر روز|هر هفته|روزانه|هفتگی|(?:یک|دو|سه|چهار|پنج)‌?شنبه|جمعه|شنبه)\s+/,'');
 if(time)title=title.replace(/^(?:ساعت\s*(?:[0-9۰-۹٠-٩]{1,2}|یازده|دوازده|ده|نه|هشت|هفت|شش|پنج|چهار|سه|دو|یک)(?::[0-9۰-۹٠-٩]{2}| و (?:نیم|ربع))?(?:\s+(?:صبح|عصر|شب|بامداد|ظهر|بعد از ظهر))?)\s+/,'').replace(/^(?:نیم|یک|یه|دو|سه|پنج|ده|پانزده|بیست|سی|[0-9۰-۹٠-٩]{1,3})\s+(?:ساعت|دقیقه)\s+(?:دیگه|دیگر|بعد)\s+/,'');
 title=title.replace(/،?\s*(?:نیم ساعت|یک ساعت|ربع ساعت|[0-9۰-۹٠-٩]+ دقیقه)\s+قبل\s+یادم بنداز[.!؟?]*$/,'').trim();
 return title||s.trim();
}
const parts=s=>s.split(/\n|؛|،?\s*(?:راستی|بعدش|همچنین)|،(?!\s*(?:نیم ساعت قبل|یک ساعت قبل|ربع ساعت قبل|یادم بنداز|[\d۰-۹٠-٩]+ دقیقه قبل))| و (?=فردا|امروز|امشب|پس فردا|برای )/).map(x=>x.trim()).filter(x=>x&&x!='کوپل')
let tasks=JSON.parse(localStorage.kopol||'[]'),tab=0,current,rec
const el=id=>document.getElementById(id)
for(let id of ['cat','filter'])cats.forEach(c=>el(id).add(new Option(c,c)))
function save(next){try{localStorage.kopol=JSON.stringify(next)}catch{alert('فضای ذخیره در دسترس نیست');return false}tasks=next;render();return true}
function btn(parent,title,fn,cls=''){let b=document.createElement('button');b.textContent=title;b.onclick=fn;b.className=cls;parent.append(b);return b}
function nextTask(rows,now=today(),clock=pad(new Date().getHours())+':'+pad(new Date().getMinutes())){
 const pending=rows.filter(x=>!x.done&&!x.wait&&!x.delegated);
 const available=pending.filter(x=>!x.date||x.date<=now);
 const rank=x=>x.date===now&&x.time&&x.time<=clock?0:x.date&&x.date<now&&x.high?1:x.date&&x.date<now?2:x.date===now&&x.high?3:x.date===now&&x.time?4:x.date===now?5:x.high?6:7;
 return available.slice().sort((a,b)=>rank(a)-rank(b)||(a.date||'z').localeCompare(b.date||'z')||(a.time||'z').localeCompare(b.time||'z'))[0]||null;
}
function focusLabel(x,now=today()){
 return x.date&&x.date<now?'پیشنهاد بعدی · عقب‌افتاده':x.high?'پیشنهاد بعدی · مهم':x.date===now?'پیشنهاد بعدی · امروز':'پیشنهاد بعدی · بدون تاریخ';
}
function render(){
let now=today(),due=tasks.filter(x=>x.date===now),done=due.filter(x=>x.done).length
day.textContent=jal(now);score.textContent=fa(done+' از '+due.length);bar.value=done;bar.max=due.length||1
const focus=nextTask(tasks);const f=el('focusTask');f.hidden=!focus;if(focus){el('focusReason').textContent=focusLabel(focus);el('focusTitle').textContent=focus.title;f.onclick=()=>openTask(focus)}
tabs.replaceChildren();names.forEach((n,i)=>{if(i<5||tab===i)btn(tabs,n,()=>{tab=i;render()},tab===i?'active':'')})
let late=x=>x.date&&x.date<now,rows=tasks.filter(x=>(!filter.value||filter.value===x.cat)&&(tab===4?x.done:!x.done&&[true,x.date===now,late(x),x.wait,false,x.high,x.delegated][tab])).sort((a,b)=>(a.date||'z').localeCompare(b.date||'z')||Number(b.high)-Number(a.high)||(a.time||'z').localeCompare(b.time||'z'))
heading.textContent=names[tab]+' · '+fa(rows.length);list.replaceChildren()
if(!rows.length)list.innerHTML='<div id="empty"><svg width="100" height="82" viewBox="0 0 100 82"><circle cx="50" cy="42" r="39" fill="#80edd2" opacity=".3"/><g transform="rotate(-10 50 42)"><rect x="28" y="12" width="46" height="59" rx="8" fill="#fff" stroke="#39678b" stroke-width="2"/><path d="M37 29h27M37 38h18" stroke="#95b4cc" stroke-width="4" stroke-linecap="round"/></g><circle cx="68" cy="58" r="17" fill="#138872"/><path d="m60 58 6 6 10-12" fill="none" stroke="white" stroke-width="3"/></svg>'+(tasks.length?'اینجا کاری نیست':'اولین کارت رو با صدا یا متن ثبت کن')+'</div>'
rows.forEach(x=>{let r=document.createElement('section');list.append(r);btn(r,x.done?'✓':'',()=>toggleTask(x),'check').ariaLabel=x.done?'بازگردانی':'انجام شد';let b=btn(r,(x.high?'★ ':'')+x.title,()=>openTask(x),'grow'),l=document.createElement('small');l.textContent=[x.cat,x.wait?'پیگیری':'',x.delegated?'آمادهٔ واگذاری':'',x.repeat==='daily'?'روزانه':x.repeat==='weekly'?'هفتگی':'',x.date===now?'امروز':jal(x.date),fa(x.time)].filter(Boolean).join(' · ');if(late(x)&&!x.done)l.className='late';b.append(l)})
}
function toggleTask(x){
 let next=tasks.map(y=>y===x?{...x,done:!x.done}:y);
 if(!x.done&&x.date&&['daily','weekly'].includes(x.repeat)){
  const d=new Date(x.date+'T12:00');const step=x.repeat==='daily'?1:7;
  do{d.setDate(d.getDate()+step)}while(key(d)<=today());
  const date=key(d);if(!next.some(y=>!y.done&&y.title===x.title&&y.date===date&&y.repeat===x.repeat))next.push({...x,id:crypto.randomUUID(),date,done:false,alerted:false});
 }
 return save(next);
}
function command(s){
 const t=s.trim().replace(/[‌\u200f]/g,' ').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[؟?!.]+$/,'').replace(/\s+/g,' ');
 if(/[\n؛]/.test(s)||/بعدش|همچنین/.test(t))return null;
 if(/^(?:اول چی کار کنم|اول چیکار کنم|از کجا شروع کنم|کار بعدیم چیه|کار بعدی من چیه)$/.test(t))return {type:'next'};
 if(/^(?:کارهای مهم|کارای مهم|چه کارایی مهمه|کارهای مهم رو نشون بده|کارهای مهممو نشون بده)$/.test(t))return {type:'view',tab:5};
 if(/^(?:کارهای آماده واگذاری|کارهای قابل واگذاری|کارهایی که به تو سپردم)$/.test(t))return {type:'view',tab:6};
 let mark=t.match(/^(?:کار |تسک )?(.+?)\s+(?:رو |را )?(مهم کن|برای پیگیری علامت بزن|برای (?:ChatGPT|چت جی پی تی|کوپل) آماده کن)$/i);
 if(mark)return {type:'flag',query:mark[1].trim(),flag:mark[2]==='مهم کن'?'high':mark[2]==='برای پیگیری علامت بزن'?'wait':'delegated'};
 let m=t.match(/^(?:کار |تسک )?(.+?)\s+(?:انجام شد|انجام دادم|انجامش دادم|تمام شد|تموم شد|رو انجام دادم)$/);
 if(m&&!/یادم بنداز|ثبت کن|اضافه کن/.test(t))return {type:'complete',query:m[1].replace(/\s+(?:رو|را)$/,'').trim()};
 m=t.match(/^(?:کار |تسک )?(.+?)\s+(?:رو |را )?(?:بنداز|منتقل کن|موکول کن)\s+(.+)$/);
 if(m){const date=parse(m[2]);if(date.date)return {type:'move',query:m[1].trim(),date:date.date,time:date.time};}
 if(/^(?:امروز چی دارم|امروز چیکار دارم|برای امروز چی دارم|کارای امروز|کارهای امروز)$/.test(t))return {type:'view',tab:1};
 if(/^(?:چه کارایی عقب افتاده|چی عقب افتاده)$/.test(t))return {type:'view',tab:2};
 if(/(?:نشون|نشان|لیست|فهرست|چه کار|چی دارم)/.test(t)&&/(کار|تسک|برنامه)/.test(t)&&!/(یادم بنداز|ثبت کن|اضافه کن)/.test(t))return {type:'view',tab:/عقب افتاده|عقب مونده/.test(t)?2:/پیگیری|منتظر/.test(t)?3:/انجام شده|تمام شده/.test(t)?4:/امروز/.test(t)?1:0};
 if(/^(?:با کوپل صحبت کنم|به کوپل وصلم کن|به چت جی پی تی وصلم کن|با کوپل شیر کن|لیست رو برای کوپل بفرست)$/.test(t))return {type:'share'};
 return null;
}
function normalizeTitle(s){return String(s).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[‌\u200f]/g,' ').replace(/[؟?!.،؛]/g,' ').replace(/\s+/g,' ').trim()}
function candidates(query,rows){const q=normalizeTitle(query);if(q.length<3)return [];const pending=rows.filter(x=>!x.done);const exact=pending.filter(x=>normalizeTitle(x.title)===q);return exact.length?exact:pending.filter(x=>normalizeTitle(x.title).includes(q));}
function describeCommand(cmd){
 if(cmd.type==='view')return 'نمایش '+names[cmd.tab]+' کارها';
 if(cmd.type==='share')return 'انتقال دستی فهرست به گفتگوی ChatGPT';
 if(cmd.type==='next'){const x=nextTask(tasks);return x?'پیشنهاد بعدی: '+x.title:'فعلاً کار قابل انجامی برای امروز یا بدون تاریخ نیست.'}
 const matches=candidates(cmd.query,tasks);
 if(!matches.length)return 'کار منطبق پیدا نشد؛ نام دقیق‌تر بگو.';
 if(matches.length>1)return 'چند کار منطبق پیدا شد؛ نام دقیق‌تر بگو یا از فهرست انتخاب کن.';
 const x=matches[0];
 if(cmd.type==='flag')return (cmd.flag==='high'?'مهم: ':cmd.flag==='wait'?'منتظر پیگیری: ':'آمادهٔ واگذاری (ارسال نشده): ')+x.title;
 return cmd.type==='complete'?'انجام‌شده: '+x.title:'انتقال «'+x.title+'» به '+jal(cmd.date)+(cmd.time?' ساعت '+fa(cmd.time):'');
}
function openTask(x){current=x;titleBox.value=x.title;cat.value=x.cat;dateBox.value=x.date;clock.value=x.time;lead.value=x.lead;el('repeatBox').value=x.repeat||'';waitBox.checked=x.wait;urgent.checked=x.high;el('delegated').checked=x.delegated===true;del.hidden=!tasks.includes(x);dateBox.onchange();edit.showModal()}
dateBox.onchange=()=>persian.textContent=jal(dateBox.value)
plus.onclick=()=>openTask(parse(''));filter.onchange=render
form.onsubmit=e=>{e.preventDefault();if(!titleBox.value.trim())return;if((clock.value||el('repeatBox').value)&&!dateBox.value)return alert('تاریخ رو انتخاب کن');let x={...current,title:titleBox.value.trim(),cat:cat.value,date:dateBox.value,time:clock.value,repeat:el('repeatBox').value,lead:+lead.value,wait:waitBox.checked,high:urgent.checked,delegated:el('delegated').checked,alerted:false};if(save([x,...tasks.filter(y=>y!==current)]))edit.close()}
del.onclick=()=>{if(confirm('حذف شود؟')&&save(tasks.filter(y=>y!==current)))edit.close()}
example.onclick=()=>{el('settings').close();draft.value+=(draft.value?'\n':'')+'فردا ساعت ده جلسه با تیم، نیم ساعت قبل یادم بنداز، بعدش خرید غذای گربه';draft.oninput();draft.focus()}
function refreshPreview(){
 const cmd=command(draft.value),planned=cmd?[]:parts(draft.value).map(parse),p=el('preview');p.replaceChildren();
 count.textContent=planned.length?fa(planned.length)+' کار':'';
 add.textContent=cmd?'اجرا':'ثبت کار';
 if(cmd){const li=document.createElement('div');li.className='preview-item';li.textContent=describeCommand(cmd);p.append(li);return;}
 planned.forEach(x=>{const li=document.createElement('div');li.className='preview-item';const title=document.createElement('strong');title.textContent=x.title;const meta=document.createElement('small');meta.textContent=[x.cat,x.date?jal(x.date):'بدون تاریخ',fa(x.time),x.lead?fa(x.lead)+' دقیقه قبل':'',x.delegated?'آمادهٔ واگذاری':'',x.repeat==='daily'?'روزانه':x.repeat==='weekly'?'هفتگی':''].filter(Boolean).join(' · ');li.append(title,meta);p.append(li);});
}
draft.oninput=refreshPreview;
function clearDraft(){draft.value='';draft.oninput()}
add.onclick=()=>{
 const cmd=command(draft.value);
 if(cmd){
  if(cmd.type==='view'){tab=cmd.tab;filter.value='';render();clearDraft();return}
  if(cmd.type==='share'){el('settings').showModal();clearDraft();return}
  if(cmd.type==='next'){const x=nextTask(tasks);if(x){clearDraft();openTask(x)}return}
  const matches=candidates(cmd.query,tasks);
  if(matches.length!==1){refreshPreview();return}
  const x=matches[0];
  if(!confirm(describeCommand(cmd)+'؟'))return;
  if(cmd.type==='complete'){if(toggleTask(x)){tab=4;filter.value='';render();clearDraft()}}
  else if(cmd.type==='flag'){if(save(tasks.map(y=>y===x?{...y,[cmd.flag]:true}:y))){tab=cmd.flag==='high'?5:cmd.flag==='wait'?3:6;filter.value='';render();clearDraft()}}
  else if(cmd.type==='move'){if(save(tasks.map(y=>y===x?{...y,date:cmd.date,time:cmd.time||y.time,alerted:false}:y))){tab=0;filter.value='';render();clearDraft()}}
  return;
 }
 let planned=parts(draft.value).map(parse);if(!planned.length)return draft.focus();tab=0;filter.value='';if(save([...planned,...tasks]))clearDraft()
}
theme.onclick=()=>localStorage.mode=document.body.classList.toggle('dark')?'dark':'light'
document.body.classList.toggle('dark',localStorage.mode==='dark')
{
const mic=document.getElementById('mic'),hint=document.getElementById('hint'),panel=el('voicePanel'),player=el('playVoice'),retry=el('retryVoice'),discard=el('clearVoice'),pick=el('pickVoice')
let recording=null,clip=null,worker=null,ready=false,busy=false,timer,watch,clockId
function status(s){hint.textContent=s}
function lock(flag){
 busy=flag
 mic.disabled=flag||!!clip
 retry.disabled=discard.disabled=flag
 pick.disabled=flag||!!recording||!!clip
}
function fail(msg){
 clearTimeout(watch)
 worker?.terminate();worker=null;ready=false
 lock(false);status(msg+' • صدا تا بستن صفحه می‌مونه. «تبدیل دوباره» رو بزن.')
}
function cancelClip(){
 player.pause()
 if(player.src)URL.revokeObjectURL(player.src)
 player.removeAttribute('src')
 panel.hidden=true;clip=null;lock(false)
}
discard.onclick=()=>{cancelClip();status('برای صحبت بزن')}
let alternate=false, previous='', base=''
async function convert(){
 if(!clip||busy)return
 lock(true)
 status('دارم صدا رو برای تبدیل آماده می‌کنم…')
 try{
  const ctx=new OfflineAudioContext(1,1,16000)
  const audio=await ctx.decodeAudioData(await clip.arrayBuffer())
  if(audio.sampleRate!==16000)throw Error("Unexpected sample rate");
  const samples=audio.getChannelData(0).slice(0,400000)
  let power=0
  for(const x of samples)power+=x*x
  if(samples.length<4000||power/samples.length<1e-7){lock(false);return status('صدا ضعیف یا خیلی کوتاهه. پخش کن یا دوباره ضبط کن.')}
  function run(){
    status('در حال تبدیل گفتار فارسی به متن…')
    clearTimeout(watch)
    watch=setTimeout(()=>fail('تبدیل طول کشید'),180000)
    worker.postMessage({samples,alternate},[samples.buffer])
  }
  if(ready)return run()
  status('آماده‌سازی مدل فارسی • بار اول حدود ۱۲۰ مگابایت')
  worker=new Worker('./voice.js?v=7',{type:'module'})
  worker.onerror=()=>fail('مدل روی این مرورگر اجرا نشد')
  watch=setTimeout(()=>fail('دریافت مدل طول کشید'),300000)
  worker.onmessage=({data})=>{
    if(data.retrying)return status('تلاش دوم برای تشخیص فارسی…')
    if(data.file)return status('دریافت '+data.file+'…')
    if(data.count)return status('آماده‌سازی فایل '+fa(data.count)+' از '+fa(data.total)+'…')
    if(data.error)return fail((ready?'خطای تبدیل ':'خطای مدل ')+data.error.slice(0,85))
    if(data.ready){ready=true;return run()}
    clearTimeout(watch)
    lock(false)
    if(!data.text)return status('مدل متن قابل استفاده نداد. صدا رو پخش کن یا با یک جملهٔ کامل دوباره ضبط کن.')
    if(!previous||draft.value!==previous)base=draft.value
    draft.value=base+(base?'\n':'')+data.text
    previous=draft.value
    draft.oninput()
    mic.disabled=false
    status(data.uncertain?'خروجی نامطمئنه. با صدا مقایسه کن.':'متن پیشنهادی رو بررسی کن و ثبت کار رو بزن.')
  }
  worker.postMessage('init')
 }catch(e){fail('خطای پردازش صدا '+e.name)}
}
retry.onclick=()=>{alternate=!alternate;return convert()}
el('add').addEventListener('click',()=>{if(!busy&&clip&&previous&&!draft.value)cancelClip()})
function receive(blob){
 if(!blob?.size){lock(false);return status('صدا ضبط نشد. ضبط با گوشی رو امتحان کن.')}
 alternate=false;previous=base="";clip=blob;player.src=URL.createObjectURL(blob);panel.hidden=false;lock(false);convert()
}
pick.onchange=()=>{let file=pick.files[0];pick.value='';if(!file)return;el('settings').close();
 if(file.size>6000000)return status('فایل کوتاه‌تر از ۶ مگابایت انتخاب کن.')
 receive(file)
}
function stop(){
 if(recording?.state==='recording'){status('پایان ضبط…');clearInterval(clockId);mic.disabled=true;recording.stop()}
}
mic.onclick=async()=>{
 if(recording)return stop()
 if(busy)return
 if(clip){if(!previous)return;cancelClip()}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){el('settings').showModal();return status('ضبط مستقیم در دسترس نیست؛ فایل صوتی انتخاب کن.')}
 lock(true);status('منتظر دسترسی میکروفون…')
 let stream
 function release(){
  clearInterval(clockId);clearTimeout(timer)
  stream?.getTracks().forEach(t=>t.stop())
  recording=null;mic.classList.remove('live');mic.setAttribute('aria-label','ضبط فارسی')
 }
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:{ideal:1},echoCancellation:{ideal:true},noiseSuppression:{ideal:true},autoGainControl:{ideal:true}}})
  const r=new MediaRecorder(stream),chunks=[]
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  r.onerror=()=>{release();lock(false);status('ضبط قطع شد. فایل صوتی انتخاب کن.')}
  r.onstop=()=>{if(recording!==r)return;release();receive(new Blob(chunks,{type:r.mimeType||chunks[0]?.type}))}
  r.start();recording=r
  mic.classList.add('live');mic.setAttribute('aria-label','توقف و تبدیل به متن')
  lock(false)
  let n=0
  const display=()=>status('در حال ضبط '+fa(n++)+' ثانیه • برای تبدیل دوباره بزن')
  display();clockId=setInterval(display,1000);timer=setTimeout(stop,25000)
 }catch(e){release();lock(false);status('ضبط شروع نشد ('+e.name+'). مجوز رو بررسی کن یا فایل صوتی انتخاب کن.')}
}
window.addEventListener('pagehide',stop)
status('برای صحبت بزن • حداکثر ۲۵ ثانیه')
}
function calendarText(rows,now=new Date()){
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 const escape=s=>String(s).replace(/[;,\\]/g,'\\$&').replace(/\r?\n/g,'\\n');
 const result=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kopol//FA'];
 rows.forEach(x=>{const start=new Date(x.date+'T'+x.time);if(!Number.isFinite(+start))return;
 result.push('BEGIN:VEVENT','UID:'+String(x.id).replace(/[^a-zA-Z0-9_-]/g,'')+'@kopol','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+1800000)),'SUMMARY:'+escape(x.title));
 if(['daily','weekly'].includes(x.repeat))result.push('RRULE:FREQ='+x.repeat.toUpperCase());
 result.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Kopol','TRIGGER:-PT'+([0,15,30,60].includes(+x.lead)?+x.lead:0)+'M','END:VALARM','END:VEVENT');
 });
 return [...result,'END:VCALENDAR',''].join('\r\n');
}
function downloadCalendar(rows){
 const link=document.createElement('a');link.download='Kopol.ics';link.href=URL.createObjectURL(new Blob([calendarText(rows)],{type:'text/calendar;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
ics.onclick=()=>{if(!dateBox.value||!clock.value||!titleBox.value.trim())return alert('عنوان، تاریخ و ساعت لازم است');downloadCalendar([{...current,title:titleBox.value,date:dateBox.value,time:clock.value,lead:+lead.value,repeat:el('repeatBox').value}])}
el('allCalendar').onclick=()=>{const rows=tasks.filter(x=>!x.done&&x.date&&x.time);if(!rows.length)return alert('کار زمان‌دار ثبت نشده.');downloadCalendar(rows)};
notice.onclick=()=>notice.hidden=true
let lastRenderedDay=today();
function tick(){if(document.hidden)return;let due=tasks.filter(x=>!x.done&&!x.alerted&&x.date&&x.time&&Date.now()>=+new Date(x.date+'T'+x.time)-x.lead*60000);if(due.length){notice.textContent='یادآوری • '+due.map(x=>x.title).join('، ')+' ×';notice.hidden=false;save(tasks.map(x=>due.includes(x)?{...x,alerted:true}:x))}else if(lastRenderedDay!==today()){lastRenderedDay=today();render()}}
render();tick();setInterval(tick,15000);document.addEventListener('visibilitychange',tick)

if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
 document.getElementById('offline').textContent='✓ فهرست برای استفادهٔ آفلاین آماده است'
 }).catch(()=>{document.getElementById('offline').textContent='ذخیرهٔ آفلاین فعال نشد'})
}


function downloadTasks(){
 const data=JSON.stringify({format:'kopol-tasks',version:1,tasks},null,2);
 const link=document.createElement('a');link.download='Kopol-tasks.json';link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function validateTask(x){
 if(!x||typeof x.id!=='string'||!x.id||x.id.length>100||typeof x.title!=='string'||!x.title.trim()||x.title.length>2000||!cats.includes(x.cat))throw Error('invalid task');
 const date=x.date||'',time=x.time||'';
 if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(+new Date(date+'T12:00'))||key(new Date(date+'T12:00'))!==date))throw Error('invalid date');
 if(time&&(!date||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))throw Error('invalid time');
 return {id:x.id,title:x.title,cat:x.cat,date,time,repeat:['daily','weekly'].includes(x.repeat)?x.repeat:'',lead:[0,15,30,60].includes(x.lead)?x.lead:0,wait:x.wait===true,high:x.high===true,delegated:x.delegated===true,done:x.done===true,alerted:x.alerted===true};
}
el('exportTasks').onclick=downloadTasks;
el('importTasks').onclick=()=>el('taskFile').click();
el('taskFile').onchange=async()=>{const input=el('taskFile'),file=input.files[0];input.value='';if(!file)return;
 try{if(file.size>5000000)throw Error('too big');const obj=JSON.parse(await file.text());if(obj.format!=='kopol-tasks'||obj.version!==1||!Array.isArray(obj.tasks)||obj.tasks.length>3000)throw Error('invalid format');const incoming=obj.tasks.map(validateTask);const ids=new Set(tasks.map(x=>x.id));const fresh=incoming.filter(x=>{if(ids.has(x.id))return false;ids.add(x.id);return true});if(confirm(fa(fresh.length)+' کار جدید اضافه شود؟ کارهای قبلی تغییر نمی‌کنند.'))save([...fresh,...tasks]);}catch{alert('فایل معتبر پشتیبان کوپل نیست. هیچ کاری تغییر نکرد.')}
};
el('copyTasks').onclick=async()=>{if(!tasks.length)return alert('هنوز کاری ثبت نشده.');const msg='فهرست کارهای کوپل برای بررسی و برنامه‌ریزی:\n'+tasks.map(x=>[x.done?'✓':'○',x.title,x.cat,x.date?jal(x.date):'بدون تاریخ',x.time,x.high?'مهم':'',x.wait?'پیگیری':'',x.delegated?'آمادهٔ واگذاری':''].filter(Boolean).join(' | ')).join('\n');
 try{await navigator.clipboard.writeText(msg);alert('فهرست کپی شد. در گفتگوی کوپل جای‌گذاری کن.')}catch{alert('کپی در این مرورگر مجاز نیست. از پشتیبان JSON استفاده کن.')}
};

el('settingsBtn').onclick=()=>el('settings').showModal();
el('closeSettings').onclick=()=>el('settings').close();

function showToday(){tab=1;filter.value='';render()}
el('todaySummary').onclick=showToday;
el('todaySummary').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showToday()}};
el('copyDelegated').onclick=async()=>{
 const rows=tasks.filter(x=>!x.done&&x.delegated);if(!rows.length)return alert('هنوز کاری برای واگذاری آماده نشده.');
 const message='این کارها را برای بررسی و انجام به دستیار می‌سپارم. ابتدا هر مورد قابل انجام را مشخص کن و اگر اطلاعات یا تأیید لازم است از من بپرس:\n'+rows.map(x=>'○ '+x.title+' | '+x.cat+(x.date?' | '+jal(x.date):'')+(x.time?' | '+x.time:'')).join('\n');
 try{await navigator.clipboard.writeText(message);alert('فهرست آمادهٔ واگذاری کپی شد. برای ارسال، آن را در گفتگوی ChatGPT جای‌گذاری کن.')}catch{alert('کپی در این مرورگر مجاز نیست. از پشتیبان JSON استفاده کن.')}
};
