const cats=['شخصی','پروژه','کاری','خانواده','یادگیری','سلامتی','ایده‌ها'],names=['همه','امروز','عقب‌افتاده','پیگیری','انجام‌شده'],pad=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>key(new Date()),fa=s=>String(s).replace(/\d/g,n=>'۰۱۲۳۴۵۶۷۸۹'[n]),jal=s=>s?new Date(s+'T12:00').toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'بدون تاریخ'
function parse(s){
let t=s.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/‌/g,'').replace(/(پنج|چهار|سه|دو|یک) شنبه/g,'$1شنبه'),d=new Date(),w=t.match(/پس فردا|پسفردا|فردا|امروز|امشب|یکشنبه|دوشنبه|سهشنبه|چهارشنبه|پنجشنبه|جمعه|شنبه/),date='',time='',lead=/نیم ساعت قبل|30 دقیقه قبل/.test(t)?30:/15 دقیقه قبل/.test(t)?15:0
if(w){let i='یکشنبه دوشنبه سهشنبه چهارشنبه پنجشنبه جمعه شنبه'.split(' ').indexOf(w[0]);d.setDate(d.getDate()+(i>=0?(i-d.getDay()+7)%7:w[0].startsWith('پس')?2:w[0]=='فردا'?1:0));date=key(d)}
let m=t.match(/ساعت\s*(\d{1,2}|یازده|دوازده|ده|نه|هشت|هفت|شش|پنج|چهار|سه|دو|یک)(?::(\d\d)| و (نیم|ربع))?/)
if(m){let h=Number(m[1])||'صفر یک دو سه چهار پنج شش هفت هشت نه ده یازده دوازده'.split(' ').indexOf(m[1]),min=+(m[2]||0)||(m[3]=='نیم'?30:m[3]?15:0);if(h<12&&/عصر|شب|بعد از ظهر/.test(t))h+=12;if(h>=0&&h<24&&min<60){time=pad(h)+':'+pad(min);date=date||today()}}
return {id:crypto.randomUUID(),title:s,cat:cats[[null,/تیم|پروژه|پروژه|توسعه/,/شرکت|مدیر|کاری|گزارش|جلسه/,/مدرسه|گربه|خانواده/,/فرانسه|انگلیسی|درس/,/ورزش|دکتر|پزشک/,/ایده/].findIndex(x=>x?.test(t))]||cats[0],date,time,lead,wait:/پیگیر|سپردم|گفتم|منتظر/.test(t),high:/فوری|مهم/.test(t)}
}
const parts=s=>s.split(/\n|؛|،?\s*(?:راستی|بعدش|همچنین)|،(?!\s*(?:نیم ساعت قبل|یادم بنداز|\d+ دقیقه قبل))| و (?=فردا|امروز|امشب|پس فردا|برای )/).map(x=>x.trim()).filter(x=>x&&x!='کوپل')
let tasks=JSON.parse(localStorage.kopol||'[]'),tab=0,current,rec
const el=id=>document.getElementById(id)
for(let id of ['cat','filter'])cats.forEach(c=>el(id).add(new Option(c,c)))
function save(next){try{localStorage.kopol=JSON.stringify(next)}catch{alert('فضای ذخیره در دسترس نیست');return false}tasks=next;render();return true}
function btn(parent,title,fn,cls=''){let b=document.createElement('button');b.textContent=title;b.onclick=fn;b.className=cls;parent.append(b);return b}
function render(){
let now=today(),due=tasks.filter(x=>x.date===now),done=due.filter(x=>x.done).length
day.textContent=jal(now);score.textContent=fa(done+' از '+due.length);bar.value=done;bar.max=due.length||1
tabs.replaceChildren();names.forEach((n,i)=>btn(tabs,n,()=>{tab=i;render()},tab===i?'active':''))
let late=x=>x.date&&x.date<now,rows=tasks.filter(x=>(!filter.value||filter.value===x.cat)&&(tab===4?x.done:!x.done&&[true,x.date===now,late(x),x.wait][tab])).sort((a,b)=>(a.date||'z').localeCompare(b.date||'z')||Number(b.high)-Number(a.high)||(a.time||'z').localeCompare(b.time||'z'))
heading.textContent=names[tab]+' · '+fa(rows.length);list.replaceChildren()
if(!rows.length)list.innerHTML='<div id="empty"><svg width="100" height="82" viewBox="0 0 100 82"><circle cx="50" cy="42" r="39" fill="#80edd2" opacity=".3"/><g transform="rotate(-10 50 42)"><rect x="28" y="12" width="46" height="59" rx="8" fill="#fff" stroke="#39678b" stroke-width="2"/><path d="M37 29h27M37 38h18" stroke="#95b4cc" stroke-width="4" stroke-linecap="round"/></g><circle cx="68" cy="58" r="17" fill="#138872"/><path d="m60 58 6 6 10-12" fill="none" stroke="white" stroke-width="3"/></svg>'+(tasks.length?'اینجا کاری نیست':'اولین کارت رو با صدا یا متن ثبت کن')+'</div>'
rows.forEach(x=>{let r=document.createElement('section');list.append(r);btn(r,x.done?'✓':'',()=>save(tasks.map(y=>y===x?{...x,done:!x.done}:y)),'check').ariaLabel=x.done?'بازگردانی':'انجام شد';let b=btn(r,(x.high?'★ ':'')+x.title,()=>openTask(x),'grow'),l=document.createElement('small');l.textContent=[x.cat,x.wait?'پیگیری':'',x.date===now?'امروز':jal(x.date),fa(x.time)].filter(Boolean).join(' · ');if(late(x)&&!x.done)l.className='late';b.append(l)})
}
function openTask(x){current=x;titleBox.value=x.title;cat.value=x.cat;dateBox.value=x.date;clock.value=x.time;lead.value=x.lead;waitBox.checked=x.wait;urgent.checked=x.high;del.hidden=!tasks.includes(x);dateBox.onchange();edit.showModal()}
dateBox.onchange=()=>persian.textContent=jal(dateBox.value)
plus.onclick=()=>openTask(parse(''));filter.onchange=render
form.onsubmit=e=>{e.preventDefault();if(!titleBox.value.trim())return;if(clock.value&&!dateBox.value)return alert('تاریخ رو انتخاب کن');let x={...current,title:titleBox.value.trim(),cat:cat.value,date:dateBox.value,time:clock.value,lead:+lead.value,wait:waitBox.checked,high:urgent.checked,alerted:false};if(save([x,...tasks.filter(y=>y!==current)]))edit.close()}
del.onclick=()=>{if(confirm('حذف شود؟')&&save(tasks.filter(y=>y!==current)))edit.close()}
example.onclick=()=>{draft.value+=(draft.value?'\n':'')+'فردا ساعت ده جلسه با تیم، نیم ساعت قبل یادم بنداز، بعدش خرید غذای گربه';draft.oninput()}
draft.oninput=()=>count.textContent=fa(parts(draft.value).length)+' کار'
add.onclick=()=>{let a=parts(draft.value).map(parse);if(!a.length)return draft.focus();tab=0;filter.value='';if(save([...a,...tasks])){draft.value='';draft.oninput()}}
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
discard.onclick=()=>{cancelClip();status('برای ضبط بزن')}
let alternate=false, previous='', base=''
async function convert(){
 if(!clip||busy)return
 lock(true)
 status('دارم صدا رو برای تبدیل آماده می‌کنم…')
 try{
  const ctx=new OfflineAudioContext(1,1,16000)
  const audio=await ctx.decodeAudioData(await clip.arrayBuffer())
  const samples=audio.getChannelData(0).slice(0,400000)
  let power=0
  for(const x of samples)power+=x*x
  if(samples.length<4000||power/samples.length<1e-7){lock(false);return status('صدا ضعیف یا خیلی کوتاهه. پخش کن یا دوباره ضبط کن.')}
  function run(){
    status('در حال تبدیل گفتار فارسی به متن…')
    clearTimeout(watch)
    watch=setTimeout(()=>fail('تبدیل طول کشید'),120000)
    worker.postMessage({samples,alternate},[samples.buffer])
  }
  if(ready)return run()
  status('آماده‌سازی مدل فارسی • بار اول حدود ۵۵ مگابایت')
  worker=new Worker('./voice.js?v=5',{type:'module'})
  worker.onerror=()=>fail('مدل روی این مرورگر اجرا نشد')
  watch=setTimeout(()=>fail('دریافت مدل طول کشید'),240000)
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
    status(data.uncertain?'خروجی نامطمئنه. با صدا مقایسه کن.':'متن پیشنهادی رو بررسی کن و ثبت سریع رو بزن.')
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
pick.onchange=()=>{let file=pick.files[0];pick.value='';if(!file)return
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
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return pick.click()
 lock(true);status('منتظر دسترسی میکروفون…')
 let stream
 function release(){
  clearInterval(clockId);clearTimeout(timer)
  stream?.getTracks().forEach(t=>t.stop())
  recording=null;mic.classList.remove('live');mic.setAttribute('aria-label','ضبط فارسی')
 }
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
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
status('برای ضبط بزن • حداکثر ۲۵ ثانیه')
}
ics.onclick=()=>{if(!dateBox.value||!clock.value||!titleBox.value.trim())return alert('عنوان، تاریخ و ساعت لازم است');let stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',start=new Date(dateBox.value+'T'+clock.value),a=document.createElement('a');a.download='Kopol.ics';a.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kopol//FA','BEGIN:VEVENT','UID:'+current.id+'@kopol','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+1800000)),'SUMMARY:'+titleBox.value.replace(/[;,\\]/g,'\\$&'),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Kopol','TRIGGER:-PT'+lead.value+'M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
notice.onclick=()=>notice.hidden=true
function tick(){if(document.hidden)return;let due=tasks.filter(x=>!x.done&&!x.alerted&&x.date&&x.time&&Date.now()>=+new Date(x.date+'T'+x.time)-x.lead*60000);if(due.length){notice.textContent='یادآوری • '+due.map(x=>x.title).join('، ')+' ×';notice.hidden=false;save(tasks.map(x=>due.includes(x)?{...x,alerted:true}:x))}else render()}
tick();setInterval(tick,15000);document.addEventListener('visibilitychange',tick)

if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
 document.getElementById('offline').textContent='✓ فهرست برای استفادهٔ آفلاین آماده است'
 }).catch(()=>{document.getElementById('offline').textContent='ذخیرهٔ آفلاین فعال نشد'})
}

