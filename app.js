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
let worker,ready=false,timeoutId,stopTimer
hint.setAttribute('role','status')
function statusMsg(s,disabled=false){
 hint.textContent=s
 mic.disabled=disabled
 mic.classList.toggle('live',!!rec)
 mic.setAttribute('aria-pressed',String(!!rec))
 mic.setAttribute('aria-label',rec?'توقف ضبط':ready?'ضبط فارسی':'آماده‌سازی مدل فارسی')
}
function resetVoice(s){
 clearTimeout(timeoutId)
 worker?.terminate()
 worker=null
 ready=false
 statusMsg(s)
}
function prepare(){
 statusMsg('آماده‌سازی مدل روی دستگاه…',true)
 worker=new Worker('./voice.js?v=3',{type:'module'})
 worker.onerror=()=>resetVoice('اجرای مدل ممکن نشد. دوباره امتحان کن.')
 worker.onmessage=({data})=>{
  if(data.count)return statusMsg('آماده‌سازی فایل '+fa(data.count)+' از '+fa(data.total)+'…',true)
  clearTimeout(timeoutId)
  if(data.error)return resetVoice((ready?'تبدیل صدا انجام نشد. ':'دریافت مدل ناموفق بود. اینترنت و فضای گوشی رو بررسی کن. ')+data.error.slice(0,55))
  if(data.ready){ready=true;localStorage.voiceTiny='3';return statusMsg('آماده‌ست. برای ضبط بزن، برای پایان دوباره بزن.')}
  if(data.text){
    draft.value+=(draft.value?'\n':'')+data.text
    draft.oninput()
    statusMsg('متن رو بررسی کن و ثبت سریع رو بزن')
  }else statusMsg('صدایی تشخیص داده نشد. دوباره ضبط کن.')
 }
 timeoutId=setTimeout(()=>resetVoice('آماده‌سازی طول کشید. دوباره بزن.'),240000)
 worker.postMessage('init')
}
mic.onclick=async()=>{
 if(rec){rec.stop();return}
 if(!ready){try{prepare()}catch{resetVoice('مرورگر امکان اجرای مدل رو نداره.')}return}
 let stream,ctx
 const release=()=>{clearTimeout(stopTimer);stream?.getTracks().forEach(t=>t.stop());ctx?.close().catch(()=>{});rec=null}
 try{
  statusMsg('در انتظار اجازهٔ میکروفون…',true)
  ctx=new AudioContext()
  await ctx.resume()
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  const recording=new MediaRecorder(stream),chunks=[]
  recording.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  recording.onerror=()=>{release();statusMsg('ضبط قطع شد. دوباره بزن.')}
  recording.onstop=async()=>{
    if(recording!==rec)return
    clearTimeout(stopTimer)
    stream.getTracks().forEach(t=>t.stop())
    rec=null
    statusMsg('تبدیل صدا روی دستگاه…',true)
    try{
      const audio=await ctx.decodeAudioData(await new Blob(chunks,{type:recording.mimeType}).arrayBuffer())
      const offlineCtx=new OfflineAudioContext(1,Math.ceil(audio.duration*16000),16000)
      const input=offlineCtx.createBufferSource()
      input.buffer=audio;input.connect(offlineCtx.destination);input.start()
      const samples=(await offlineCtx.startRendering()).getChannelData(0).slice()
      let power=0
      for(const v of samples)power+=v*v
      if(samples.length<4800||power/samples.length<0.000001)return statusMsg('صدا خیلی کوتاه یا ضعیف بود. دوباره بزن.')
      worker.postMessage(samples,[samples.buffer])
      timeoutId=setTimeout(()=>resetVoice('پردازش طول کشید. کوتاه‌تر ضبط کن.'),120000)
    }catch{statusMsg('خواندن صدا ممکن نشد. دوباره ضبط کن.')}
    finally{release()}
  }
  recording.start()
  rec=recording
  statusMsg('در حال ضبط • برای پایان دوباره بزن (حداکثر ۲۵ ثانیه)')
  stopTimer=setTimeout(()=>{if(recording.state==='recording')recording.stop()},25000)
 }catch(e){release();statusMsg(e.name==='NotAllowedError'?'دسترسی میکروفون رو در تنظیمات سایت مجاز کن.':'ضبط شروع نشد. '+e.name)}
}
window.addEventListener('pagehide',()=>{if(rec?.state==='recording'){rec.stop();rec.stream.getTracks().forEach(t=>t.stop())}})
if(localStorage.voiceTiny==='3'&&window.caches)caches.open('voice-kopol-tiny-v1').then(c=>c.keys()).then(keys=>{if(keys.length>=9&&!worker)prepare()}).catch(()=>{})
ics.onclick=()=>{if(!dateBox.value||!clock.value||!titleBox.value.trim())return alert('عنوان، تاریخ و ساعت لازم است');let stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',start=new Date(dateBox.value+'T'+clock.value),a=document.createElement('a');a.download='Kopol.ics';a.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kopol//FA','BEGIN:VEVENT','UID:'+current.id+'@kopol','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+1800000)),'SUMMARY:'+titleBox.value.replace(/[;,\\]/g,'\\$&'),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Kopol','TRIGGER:-PT'+lead.value+'M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
notice.onclick=()=>notice.hidden=true
function tick(){if(document.hidden)return;let due=tasks.filter(x=>!x.done&&!x.alerted&&x.date&&x.time&&Date.now()>=+new Date(x.date+'T'+x.time)-x.lead*60000);if(due.length){notice.textContent='یادآوری • '+due.map(x=>x.title).join('، ')+' ×';notice.hidden=false;save(tasks.map(x=>due.includes(x)?{...x,alerted:true}:x))}else render()}
tick();setInterval(tick,15000);document.addEventListener('visibilitychange',tick)

if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
 document.getElementById('offline').textContent='✓ فهرست برای استفادهٔ آفلاین آماده است'
 }).catch(()=>{document.getElementById('offline').textContent='ذخیرهٔ آفلاین فعال نشد'})
}

