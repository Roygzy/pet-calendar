'use strict';
let current='',voiceBusy=false,record=null,timer,sourceURL='',dayMonth,remap,clipPlayer,links=[],audioDB
const sheet=$('sheet'),inside=$('inside')
function item(name,i,title){return '<button class="item" data-go="'+name+'">'+icon(i)+esc(title)+icon('next')+'</button>'}
function action(id,title,primary=false){return '<button id="'+id+'" class="'+(primary?'act':'choice')+'">'+title+'</button>'}
function channels(){return ['music','effects'].map((k,i)=>'<div class="channel"><div class="row"><label for="'+k+'Level">'+icon(i?'volume':'music')+(i?(en?'Sound effects':'互动音效'):(en?'Music':'背景音乐'))+'</label><output id="'+k+'Percent"></output><button aria-label="'+(i?(en?'Sound':'音效'):(en?'Music':'音乐'))+(en?' switch" data-toggle="':'开关" data-toggle="')+k+'"></button></div><input type="range" id="'+k+'Level" min="0" max="100"></div>').join('')}
function refreshChannels(){
 for(const b of $$('[data-toggle]')){
  const key=b.dataset.toggle,active=prefs[key];b.textContent=active?(en?'On':'开'):(en?'Off':'关')
  b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))
  const value=prefs[key+'Level'];$(key+'Percent').textContent=value+'%';$(key+'Level').value=value
  $(key+'Level').oninput=e=>{prefs[key+'Level']=+e.target.value;$(key+'Percent').textContent=e.target.value+'%';keep();level(key)}
 }
}
const subtitle=()=>en?months[day.mo-1]+' '+day.day+' · '+weekNames[day.dow]:day.mo+(en?'  ':' 月 ')+day.day+(en?'  · ':' 日 · 星期')+weekNames[day.dow]
function grid(m){
 dayMonth=m
 $('pocket').innerHTML=Array.from({length:12},(_,i)=>'<button data-month="'+(i+1)+'" class="'+(i+1===m?'on':'')+'">'+(en?months[i].slice(0,3):i+1+(en?'':'月'))+'</button>').join('')
 const list=days.filter(d=>d.mo===m)
 $('grid').innerHTML=Array.from(weekNames,x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(list[0].dow)+list.map(monthCell).join('')
}
function hasEntry(d){const p=read(entryKey(d.date),{});return p.text?.trim()||p.voice?.length||p.line||p.ink?.length&&p.ink.at(-1).tool!=='clear'}
function search(filter,history=false){
 const t=filter.trim().toLowerCase(),entries=days.filter(d=>(!history||hasEntry(d))&&(d.q.replaceAll('\n',' ')+d.source+d.detail+d.date+(read(entryKey(d.date),{}).text||'')).toLowerCase().includes(t))
 $('results').innerHTML=entries.map(d=>'<button class="item" data-'+(history?'journal':'day')+'="'+(d.seq-1)+'"><small>'+d.date.slice(5)+'</small><span>'+esc((history&&read(entryKey(d.date),{}).text?.slice(0,25))||d.q)+'</span></button>').join('')||'<p class="detail">'+(history?(en?'No matching entries.':'还没有匹配的记录。'):(en?'No matching quotes.':'没有找到这句名言。'))+'</p>'
}
function closeResources(){
 remap=null
 clipPlayer?.pause();clipPlayer=null;if(voiceBusy&&!record)setVoice(false)
 links.forEach(url=>URL.revokeObjectURL(url));links=[]
 clearInterval(timer);$('toast').hidden=true
}
function dismiss(){
 if(orderBusy){toast(t('请等待订单处理完成','Please wait for this order'));return}
 if(isRecording()){stopRecording();return}
 closeResources();sheet.close();current='';midnight()
}
sheet.oncancel=e=>{e.preventDefault();dismiss()}
$('done').onclick=dismiss
sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)dismiss()}
const commands={today:(en?'Today':'返回今天'),draw:(en?'Draw or finish':'涂写或完成'),note:(en?'Journal':'写手记'),audio:(en?'Audio panel':'声音面板'),music:(en?'Music':'背景音乐'),effects:(en?'Sound effects':'互动音效'),focus:(en?'Focus mode':'专注显示')}
function panel(key){
 if(orderBusy)return
 if(isRecording()){toast((en?'Save your recording first':'请先保存录音'));return}
 finish();cancelPlay();closeResources();current=key
 const titles={audio:(en?'Gestures & sound':'互动与声音'),month:(en?'2027  ':'2027 年'),source:(en?'Daily reading':'每日一句'),note:subtitle(),more:(en?'More':'更多'),find:(en?'All quotes':'全年名句'),history:(en?'My entries':'我的记录'),export:(en?'Save & share':'保存与分享'),keys:(en?'Keyboard':'外接键盘'),help:(en?'Guide':'使用指南'),about:(en?'About Pip':'关于小栗日历')}
 $('sheetTitle').textContent=titles[key]||(en?'Pip':'小栗日历')
 $('done').textContent=key==='styles'?t('取消','Cancel'):t('完成','Done')
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 if(key==='month'){
  inside.innerHTML=(en?'<div id="pocket"></div><div id="grid"></div><p class="detail">Dots mark days with notes or drawings.</p>':'<div id="pocket"></div><div id="grid"></div><p class="detail">有圆点的日期保存了涂写或手记。</p>')+item('find','book',(en?'Search all quotes':'查找全年名句'))
  $('grid').classList.toggle('lunarGrid',showLunar)
  $('pocket').before(Object.assign(document.createElement('button'),{type:'button',className:'choice',textContent:t('农历、节气与节日','Lunar dates & festivals'),onclick:()=>panel('lunar')}))
  grid(day.mo)
 }
 if(key==='find'||key==='history'){
  inside.innerHTML=(en?'<input type="search" id="find" placeholder="Quote, author, date or note"><div id="results"></div>':'<input type="search" id="find" placeholder="搜索名句、作者、日期或心得"><div id="results"></div>')
  $('find').oninput=()=>search($('find').value,key==='history');search('',key==='history')
 }
 if(key==='audio'){
  inside.innerHTML='<div class="hands">'+handButtons()+(en?'</div><p class="detail">In Auto, tap to flick, slide to pet or hold to scratch.</p>':'</div><p class="detail">自动模式下，点一下轻弹，滑动抚摸，长按抓挠。</p>')+channels()+(en?'<p class="detail">Chestnut Garden and sound effects pause while you record or listen.</p>':'<p class="detail">背景音乐为《栗子花园》。录音或回放时，两路声音会暂时停下。</p>')
  setHands();refreshChannels()
 }
 if(key==='source')sourcePanel()
 if(key==='lunar')lunarPanel()
 if(key==='social')socialPanel()
 if(key==='styles')stylesPanel()
 if(key==='note'){
   inside.innerHTML='<p class="detail">'+esc(day.q)+(en?'</p><textarea id="note" placeholder="What small thing made you happy today?" aria-label="Reflection"></textarea><div class="row spread"><small id="saveState">Stored on this device</small><button id="record">':'</p><textarea id="note" placeholder="今天，哪件小事让你开心？" aria-label="今日心得"></textarea><div class="row spread"><small id="saveState">保存在本机</small><button id="record">')+icon('mic')+(en?'Record</button></div><div id="clips"></div><div class="btns">':'录音</button></div><div id="clips"></div><div class="btns">')+action('hist',(en?'All entries':'全部记录'))+action('shareNote',(en?'Share entry':'分享手记'),true)+'</div>'
   $('note').value=data.text;$('note').oninput=e=>{data.text=e.target.value;$('saveState').textContent=persist()?(en?'Saved on device':'已保存到本机'):(en?'Save failed. Copy your text.':'保存失败，请复制内容')}
   $('record').onclick=()=>isRecording()?stopRecording():startRecording()
   $('hist').onclick=()=>panel('history');$('shareNote').onclick=()=>panel('export');listClips()
 }
 if(key==='more'){
   inside.innerHTML=item('styles','book',t('每日一句 · 选风格','Daily reading styles'))+item('pet','paw',(en?'My pet':'我的宠物'))+item('lunar','calendar',t('农历、节气与节日','Lunar dates & festivals'))+languageItem()+item('month','calendar',(en?'Year calendar':'全年日历'))+item('find','book',(en?'Quotes & reflections':'名句与解读'))+item('history','clock',(en?'My entries':'我的记录'))+item('audio','tune',(en?'Gestures & sound':'互动与声音'))+item('export','share',(en?'Save & share':'保存与分享'))+item('keys','grid',(en?'Keyboard shortcuts':'自定义外接键盘'))+item('help','install',(en?'How to use':'安装与使用指南'))+item('about','paw',(en?'About & credits':'关于与素材来源'))+'<p class="detail" id="offline"></p>'
   if(native)inside.insertAdjacentHTML('afterbegin','<button class="item" id="widgetDemo">'+icon('grid')+t('小栗小组件','Pip widget')+'</button>')
   if(native)$('widgetDemo').onclick=previewWidget
   $('offline').textContent=(new Date().getFullYear()!==2027?(en?'Previewing this month and day in 2027. ':'当前按同月同日预览 2027 年。'):'')+offlineState
 }
 if(key==='keys'){
   inside.innerHTML=(en?'<p class="detail">Select an action and press a letter or number. Esc cancels.</p>':'<p class="detail">在日历页使用。轻点一项后，在外接键盘上按一个字母或数字。Esc 取消。</p>')+Object.entries(commands).map(([k,v])=>'<button class="item spread" data-key="'+k+'">'+v+'<b>'+esc(prefs.keys[k].toUpperCase())+'</b></button>').join('')+'<div class="btns">'+action('defaultKeys',(en?'Reset shortcuts':'恢复默认按键'))+'</div>'
   $('defaultKeys').onclick=()=>{prefs.keys={today:'t',draw:'b',note:'n',audio:'a',music:'m',effects:'s',focus:'f'};keep();panel('keys')}
 }
 if(key==='help')guide()
 if(key==='about'){credits();inside.insertAdjacentHTML('afterbegin',item('community','book',t('获取源码与许可','Source & license')))}
 if(key==='community')communityPanel()
 if(key==='pet')studio()
 if(key==='export')exportPanel()
}
sheet.addEventListener('close',()=>{if(!sheet.open)closeResources()})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const a=b.dataset
 if(a.go)panel(a.go);if(a.lang)changeLang()
 if(a.hand){choose(a.hand);if(sheet.open&&!sheet.classList.contains('hoverPanel'))dismiss()}
 if(a.day!=null){if(sheet.open)dismiss();go(+a.day)}
 if(a.journal!=null){dismiss();go(+a.journal);panel('note')}
 if(a.month)grid(+a.month)
 if(a.toggle)toggle(a.toggle)
 if(a.key){remap=a.key;b.lastElementChild.textContent=(en?'Key…':'按键…')}
})
function focusMode(){if(!drawing)$('app').classList.toggle('quiet')}
let lastTap=0
$('app').querySelector('header b').onclick=()=>{const t=Date.now();if(t-lastTap<380)focusMode();lastTap=t}
document.onkeydown=e=>{
 if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.matches('input,textarea,select'))return
 const k=e.key.toLowerCase()
 if(remap){
  if(k==='escape'){e.preventDefault();panel('keys');return}
  if(!/^[a-z0-9]$/.test(k)||Object.keys(commands).some(x=>x!==remap&&prefs.keys[x]===k)){toast((en?'Choose an unused letter or number':'请换一个未使用的字母或数字'));return}
  prefs.keys[remap]=k;keep();panel('keys');return
 }
 if(sheet.open)return
 const hit=Object.keys(commands).find(c=>prefs.keys[c]===k)
 if(hit){e.preventDefault();({today:()=>$('home').click(),draw:()=>$('draw').click(),note:()=>panel('note'),audio:()=>panel('audio'),music:()=>toggle('music'),effects:()=>toggle('effects'),focus:focusMode})[hit]()}
 else if(k==='arrowleft'||k==='arrowright')go(index+(k==='arrowleft'?-1:1))
 else if(k==='escape'){painting(false);$('app').classList.remove('quiet')}
}

function db(){
 return audioDB??=new Promise((resolve,reject)=>{
  const r=indexedDB.open('PipAudio',1);r.onupgradeneeded=()=>r.result.createObjectStore('voice')
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
}
async function clipStore(id,file){
 const database=await db(),raw=file?{bytes:await file.arrayBuffer(),type:file.type}:null
 return new Promise((resolve,reject)=>{
  const transaction=database.transaction('voice',file?'readwrite':'readonly'),store=transaction.objectStore('voice')
  const r=file?store.put(raw,id):store.get(id)
  transaction.oncomplete=()=>resolve(file||!r.result?.bytes?r.result:new Blob([r.result.bytes],{type:r.result.type}));transaction.onabort=()=>reject(transaction.error)
 })
}
function setVoice(on){voiceBusy=on;if(on)pauseSound();else playMusic()}
function isRecording(){return !!record}
function releaseMic(){
 clearInterval(timer);record?.stream?.getTracks().forEach(track=>track.stop())
 record=null;setVoice(false)
 if($('record')){$('record').innerHTML=icon('mic')+(en?'Record':'录音');$('record').disabled=false}
}
async function acceptVoice(blob){
 try{
  if(!blob.size)throw Error()
  const id=day.date+'-'+Date.now(),name=id+(blob.type.includes('webm')?'.webm':'.m4a')
  await clipStore(id,blob)
  data.voice.push({id,name});if(!persist())throw Error()
  toast((en?'Recording saved':'录音已保存'))
 }catch{toast((en?'Save failed. Export the audio now.':'未能保存，请立即导出这段录音'));const b=document.createElement('button');b.textContent=(en?'Export unsaved recording':'导出未保存的录音');b.onclick=()=>shareFiles([new File([blob],(en?'Pip-audio.m4a':'小栗录音.m4a'),{type:blob.type})]);inside.append(b)}
 finally{releaseMic();listClips()}
}
async function startRecording(){
 clipPlayer?.pause();record={pending:true};setVoice(true)
 const b=$('record');b.disabled=true
 try{
  if(native){await native.postMessage({action:'record'});record={native:true}}
  else{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error()
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});record.stream=stream
   const r=record.device=new MediaRecorder(stream,MediaRecorder.isTypeSupported('audio/mp4')?{mimeType:'audio/mp4'}:{})
   const chunks=[];r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   r.onstop=()=>acceptVoice(new Blob(chunks,{type:r.mimeType||'audio/mp4'}))
   r.onerror=()=>toast((en?'Recording interrupted':'录音中断'));r.start();record.pending=false
  }
  const start=Date.now();b.disabled=false
  function tick(){const seconds=Math.floor((Date.now()-start)/1000);b.textContent=(en?'■ Save ':'■ 保存 ')+Math.floor(seconds/60)+':'+two(seconds%60)}
  tick();timer=setInterval(tick,500)
  if(document.hidden)stopRecording()
 }catch{releaseMic();toast((en?'Check microphone permission or use dictation':'无法开启麦克风，请检查权限或使用键盘听写'))}
}
async function stopRecording(){
 if(!record||record.pending||record.stopping)return
 record.stopping=true;clearInterval(timer);$('record').disabled=true
 try{
  if(record.native){
    const b64=await native.postMessage({action:'stop'})
    await acceptVoice(new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:'audio/mp4'}))
  }else record.device.stop()
 }catch{releaseMic();toast((en?'Cannot save. Check free space.':'无法保存录音，请检查设备空间'))}
}
function link(blob){const url=URL.createObjectURL(blob);links.push(url);return url}
async function listClips(){
 const root=$('clips');if(!root)return;root.replaceChildren()
 for(const [i,entry] of data.voice.entries()){
   const box=document.createElement('div');box.className='player';root.append(box)
   try{
    const blob=await clipStore(entry.id);if(!root.isConnected)return
    const file=new File([blob],entry.name,{type:blob.type})
    box.innerHTML=(en?'<div class="row spread"><small>Record ':'<div class="row spread"><small>录音 ')+(i+1)+(en?'</small><button>Share recording</button></div><audio controls preload="metadata"></audio>':'</small><button>分享录音</button></div><audio controls preload="metadata"></audio>')
    const a=box.querySelector('audio');a.src=link(blob)
    a.onplay=()=>{if(record){a.pause();return}if(clipPlayer!==a)clipPlayer?.pause();clipPlayer=a;setVoice(true)}
    a.onpause=a.onended=()=>{if(clipPlayer===a&&!record)setVoice(false)}
    box.querySelector('button').onclick=()=>{a.pause();shareFiles([file])}
   }catch{box.textContent=(en?'Recording unavailable':'无法读取录音')}
 }
}
function posterLines(ctx,quote,width){
 return quote.split('\n').flatMap(verse=>{
   const lines=['']
   for(const word of (en?verse.split(' '):Array.from(verse))){
     const next=lines.at(-1)+(en&&lines.at(-1)?' ':'')+word
     if(lines.at(-1)&&ctx.measureText(next).width>width&&!/[，。！？；]/.test(word))lines.push(word)
     else lines[lines.length-1]=next
   }
   return lines
 })
}
function makePoster(day=windowDay(),image=$('dog'),ink=canvas,scale=3){
 const poster=document.createElement('canvas');poster.width=430*scale;poster.height=932*scale
 const c=poster.getContext('2d');c.scale(scale,scale)
 const g=c.createLinearGradient(0,0,0,932);g.addColorStop(0,tones[day.mo-1]);g.addColorStop(.6,'#fffbf3');g.addColorStop(1,'#fff4e3')
 c.fillStyle=g;c.fillRect(0,0,430,932);c.fillStyle='#fffdf7'
 c.beginPath();c.ellipse(215,430,175,178,-.17,0,2*Math.PI);c.fill()
 c.globalCompositeOperation='multiply';c.drawImage(image,27,239,376,376)
 c.globalCompositeOperation='source-over';if(ink)c.drawImage(ink,27,239,376,376)
 function print(line,y,size,style,color='#452d21',width=370){
   c.font=style.replace('SIZE',size);c.fillStyle=color;c.textAlign='center';c.fillText(line,215,y,width)
 }
 print('2027   /   '+two(day.mo)+'   /   '+two(day.day)+(en?'     ':'     星期')+weekNames[day.dow],662,19,'600 SIZEpx system-ui','#a04020')
 const chars=Array.from(day.q),n=chars.length
 let lines=[day.q]
 if(en){
  c.font='600 19px Georgia,serif'
  lines=posterLines(c,day.q,363)
 }else if(n>15){
  const stops=chars.map((s,i)=>'，。；！？'.includes(s)?i+1:0).filter(x=>x>2&&x<n-2).sort((a,b)=>Math.abs(a-n/2)-Math.abs(b-n/2))
  const cut=stops[0]||Math.floor(n/2);lines=[chars.slice(0,cut).join(''),chars.slice(cut).join('')]
 }
 if(en){
  const step=Math.min(26,105/lines.length)
  lines.forEach((line,i)=>print(line,733+(i-(lines.length-1)/2)*step,Math.min(19,step-2),'600 SIZEpx Georgia,serif'))
  c.font='15px system-ui'
  posterLines(c,day.source,364).forEach((line,i)=>print(line,814+21*i,15,'SIZEpx system-ui','#825c43'))
 }else{
  lines.forEach((line,i)=>print(line,(lines.length===2?711:727)+34*i,23,'600 SIZEpx "Songti SC",serif'))
  print(day.source,789,15,'SIZEpx system-ui','#825c43')
 }
 if(showLunar)print(lunarLabel(day),633,14,'500 SIZEpx system-ui','#8c5d41')
 if(pet)print(pet.name,204,22,'600 SIZEpx system-ui','#a04020')
 return poster
}
const file64=file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file)})
async function shareFiles(files,text){
 try{
  if(window.CalendarHarmony)return harmonyFile(files[0]||new File([text],'Calendar.txt',{type:'text/plain'}))
  if(window.Droid||window.webkit?.messageHandlers?.macSave){return await deviceSave(files,text)}
  if(native){
   const payload=await Promise.all(files.map(async f=>({name:f.name,data:await file64(f)})))
   await native.postMessage({action:'share',files:payload,text:text||''});return
  }
  if(files.length&&navigator.canShare?.({files})){await navigator.share({files});return}
  if(text&&navigator.share){await navigator.share({text});return}
  for(const file of files){const a=document.createElement('a');a.download=file.name;a.href=link(file);a.click()}
  if(!files.length&&text){await navigator.clipboard.writeText(text);toast((en?'Text copied':'文字已复制'))}
 }catch(e){if(e.name!=='AbortError')toast((en?'Sharing failed. Try saving a file.':'分享未完成，请尝试存入文件'))}
}
async function exportPanel(){
 const d=day,note='# '+(pet?.name||t('小栗日历','Pip'))+' '+d.date+'\n\n'+d.q+'\n\n'+d.source+(d.url?'\n'+referenceURL(d):'')+'\n\n'+d.n+(en?'\n\n## My reflection\n\n':'\n\n## 我的心得\n\n')+data.text+'\n'
 inside.innerHTML=(en?'<p class="detail">Save a wallpaper or share your journal with a notes app.</p><div id="preview"></div><div class="btns">':'<p class="detail">分享给备忘录或存入文件。图片可在系统分享菜单中保存到相册。</p><div id="preview"></div><div class="btns">')+action('poster',(en?'Save wallpaper':'保存或分享壁纸'),true)+action('copy',(en?'Copy text':'复制文字'))+action('plain',(en?'Share text':'分享文字'))+action('markdown',(en?'Export Markdown':'导出 Markdown'))+(en?'</div><small>Share recordings individually from your journal.</small>':'</div><small>录音可在当天手记里逐条分享。</small>')
 const square=document.createElement('button')
 square.className='choice';square.id='square';square.disabled=blank
 square.textContent=t('微信分享图','Square card for WeChat')
 square.onclick=()=>panel('social')
 $('poster').after(square)
 yearButton()
 const wide=document.createElement('button')
 wide.className='choice';wide.textContent=t('保存横屏壁纸','Save desktop wallpaper')
 wide.onclick=async()=>{
  const p=landscape(day,$('dog'),canvas)
  const blob=await new Promise(r=>p.toBlob(r,'image/jpeg',.93));p.width=p.height=1
  if(blob)await shareFiles([new File([blob],day.date+'-desktop.jpg',{type:'image/jpeg'})])
 }
 $('poster').after(wide);wide.disabled=blank
 $('poster').disabled=true;$('plain').onclick=()=>shareFiles([],note.replace(/^#+ /gm,''))
 $('markdown').onclick=()=>shareFiles([new File([note],(en?'Pip-':'小栗-')+day.date+'.md',{type:'text/markdown'})])
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(note.replace(/^#+ /gm,''));toast((en?'Copied':'已复制'))}catch{shareFiles([],note.replace(/^#+ /gm,''))}}
 if(blank){$('preview').textContent=(en?'Wait for the artwork to load':'请等待插画载入后再分享壁纸');return}
 const p=makePoster(),blob=await new Promise(r=>p.toBlob(r,'image/jpeg',.94));p.width=1;p.height=1
 if(current!=='export'||day!==d||!blob)return
 const file=new File([blob],d.date+'.jpg',{type:'image/jpeg'})
 $('preview').innerHTML=(en?'<img class="poster" alt="Phone wallpaper preview" src="':'<img class="poster" alt="手机壁纸预览" src="')+link(file)+'">'
 $('poster').disabled=false;$('poster').onclick=()=>shareFiles([file])
}
let offlineState=window.CalendarHarmony||native||location.protocol==='file:'||window.Droid||location.hostname==='127.0.0.1'?(en?'Art and sound are built in.':'全年的插画与声音已内置。'):(en?'Connect for the first load.':'首次使用请保持联网。')
boot()
if(!window.CalendarHarmony&&!window.Droid&&location.port!=='45237'&&'serviceWorker' in navigator&&location.protocol.startsWith('http')){
 const status=message=>{
   const label=$('offline')
   if(label)label.textContent=label.textContent.replace(offlineState,message)
   offlineState=message
 }
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready)
   .then(()=>status(t('离线资源已就绪。','Ready offline.')))
   .catch(()=>status(t('当前环境需要联网使用。','Internet required here.')))
}

