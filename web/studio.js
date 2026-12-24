'use strict'
let pet=null,savedPet=null,selection=[],orderBusy=false,packing=false
const entryKey=date=>pet?pet.key+"-"+date:date
const windowDay=()=>day
const petWords={
 palm:t(['好舒服呀！','再摸一下嘛','最喜欢你了！'],['So cozy!','One more pat!','My favorite human!']),
 flick:t(['呀！','接住啦！','再来！'],['Boop!','Gotcha!','Again!']),
 scratch:t(['就是这儿！','有点痒～','再往左一点'],['Just there!','Tickles!','A little left!'])}
function petMotion(kind){
 cancelAnimationFrame(anim)
 const end=performance.now()+800
 function frame(time){if(time>=end){anim=0;showPicture();return}
  showPicture()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const p=1-(end-time)/800
   base.save();base.strokeStyle=kind==='palm'?'#e59289':kind==='scratch'?'#467963':'#d1843a'
   base.lineWidth=11;base.lineCap='round';base.globalAlpha=Math.sin(p*Math.PI)
   for(let j=0;j<3;j++){base.beginPath();base.arc(480,480,386+j*27,4+p*2+j*.19,4.4+p*2+j*.19);base.stroke()}
   base.restore()
  }
  anim=requestAnimationFrame(frame)
 }
 anim=requestAnimationFrame(frame)
}
function chime(k){
 if(!prefs.effects||voiceBusy||!soundCtx)return
 const o=soundCtx.createOscillator(),g=soundCtx.createGain(),now=soundCtx.currentTime
 o.frequency.value=({palm:440,scratch:554,flick:659})[k];g.gain.value=.13;g.gain.exponentialRampToValueAtTime(.0001,now+.35)
 o.connect(g).connect(volume.effects);o.start();o.stop(now+.36)
}
// Each day gets a constellation of leaves, stars or petals. Same input gives reproducible artwork.
function decorate(c,n){
 c.save()
 const color=['#c6623e','#d78a50','#65896a','#789eb3','#ac7298','#e5ac3e']
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9+n*.019,r=400+35*Math.sin(n*3.3+i)
  c.save();c.translate(480+Math.cos(a)*r,480+Math.sin(a)*r)
  c.rotate(a+n*.3);c.fillStyle=color[(n+i)%6]
  let m=3+(i+n)%5
  for(let j=0;j<m;j++){
   c.rotate(Math.PI*2/m);c.beginPath()
   c.ellipse(0,-16,4+(n%6),8+((n+i)%11),0,0,2*Math.PI);c.fill()
  }
  c.fillStyle='#ffd599';c.beginPath();c.arc(0,0,7,0,Math.PI*2);c.fill();c.restore()
 }
 c.restore()
}
async function storePet(key,value){
 const database=await db()
 return new Promise((resolve,reject)=>{
  const tx=database.transaction('voice',value===undefined?'readonly':'readwrite'),s=tx.objectStore('voice')
  const r=value===undefined?s.get(key):value===null?s.delete(key):s.put(value,key)
  tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error)
 })
}
async function usePet(profile){
 if(packing||orderBusy)return
 if(profile&&!profile.key)profile.key=crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
 if(profile&&profile!==savedPet){
  try{await storePet('profile',profile);savedPet=profile}catch{return toast(t('存储空间不足','Storage full'))}
 }
 pet=profile;write('customActive',!!pet)
 $('brand').textContent=pet?.name||t('小栗日历','Pip')
 $('dog').setAttribute('aria-label',$('brand').textContent)
 $('ink').setAttribute('aria-label',t('轻点、滑动或长按','Tap, slide or hold'))
 if(sheet.open)dismiss()
 blank=true;await go(index<0?today:index)
}
async function boot(){
 try{savedPet=await storePet('profile')}catch{}
 const last=sessionStorage.getItem('lastDay');sessionStorage.removeItem('lastDay')
 if(last!==null&&+last>=0&&+last<365)index=+last
 await usePet(read('customActive',false)?savedPet:null)
 canvas.onpointerleave=()=>{if(!press)$('hand').hidden=true}
 if(matchMedia('(hover:hover) and (min-width:880px)').matches){
  let leave
  $('edge').onmouseenter=()=>{
   if(sheet.open)return
   sheet.classList.add('hoverPanel');panel('audio')
  }
  sheet.addEventListener('close',()=>sheet.classList.remove('hoverPanel'))
  document.addEventListener('pointermove',e=>{
   if(!sheet.classList.contains('hoverPanel')||!sheet.open||e.buttons)return
   const r=sheet.getBoundingClientRect()
   if(e.clientX>=r.left-18&&e.clientY>r.top-45&&e.clientY<r.bottom+45){clearTimeout(leave);leave=null}
   else if(!leave)leave=setTimeout(()=>{leave=null;if(sheet.classList.contains('hoverPanel'))dismiss()},550)
  })
 }
}
function openTodayFromWidget(){if(sheet.open)dismiss();go(today)}
async function previewWidget(){
 await tile(day)
 return native?.postMessage({action:'previewWidget',page:JSON.stringify(day),image:art[day.tile].split(',')[1]})
}
async function resize(src,size=768){
 const img=new Image()
 img.src=src;await img.decode()
 if(!img.width||img.width*img.height>60000000)throw Error()
 const c=document.createElement('canvas');c.width=c.height=size
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size)
 const r=size/Math.max(img.width,img.height)
 ctx.drawImage(img,(size-img.width*r)/2,(size-img.height*r)/2,img.width*r,img.height*r)
 return c.toDataURL('image/jpeg',.86)
}
async function loadSelection(files){
 if(files.length<2||files.length>3)throw Error()
 const output=[]
 for(const f of files){
  if(!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type)||f.size>20000000)throw Error()
  const src=URL.createObjectURL(f)
  try{output.push(await resize(src))}finally{URL.revokeObjectURL(src)}
 }
 return output
}
const localServer=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&location.port!=='45237'
// Static hosting has no price or payment API. Only use a service explicitly set by the reader.
const projectPages=!!document.querySelector('meta[name="calendar-static"]')||location.hostname.endsWith('.github.io')||location.pathname.split('/').filter(Boolean).some(part=>part!=='index.html')
const siteBase=!window.CalendarHarmony&&!projectPages&&(location.protocol==='https:'&&!window.Droid||localServer)?location.origin:''
let serviceBase=read('endpoint','')||siteBase
function studio(){
 $('sheetTitle').textContent=t('我的宠物','My pet')
 inside.innerHTML='<div class="intro"><small>2027  /  365</small><h2>'+t('把这一年，送给它','A year with your pet')+'</h2><p>'+t('选同一只宠物的 2 至 3 张清晰照片，建议正面和侧面各一张。','Choose 2–3 clear photos of one pet. Include a front and side view.')+'</p></div>'+
 '<div class="btns">'+action('original',t('使用小栗','Use Pip'))+(savedPet?action('mine',esc(savedPet.name))+action('forget',t('移除宠物','Remove pet')):'')+'</div>'+
 '<input id="petName" maxlength="18" placeholder="'+t('爱宠昵称','Pet name')+'" value="'+esc(savedPet?.name||'')+'">'+
 '<div class="thumbs" id="thumbs"></div><label class="pick">'+t('选择照片','Choose photos')+'<input id="photos" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple></label>'+
 '<div class="btns">'+action('localPet',t('免费制作照片版','Use photos for free'),true)+'</div><small>'+t('照片版只保存在本机，整年导出会包含所选照片。新宠物将替换本机上一只。','Photo mode stays on this device. Year exports include these photos. A new pet replaces the previous one.')+'</small>'+
 '<div class="box"><b>'+t('AI 卡通版','AI portraits')+'</b><p class="detail">'+t('一次购买，10 幅卡通画配合每日花饰排成全年 365 页。下载与分享免费。','One purchase covers 10 portraits arranged into 365 pages with daily floral designs. Downloads and sharing are free.')+'</p>'+
 '<label class="consent"><input type="checkbox" id="agree">'+t('我有权使用照片，同意付款后将压缩图发送到以下服务和阿里云百炼（北京）生成插画。服务保留结果 24 小时。','I have permission to use these photos. After payment, send resized images to the service below and Alibaba Cloud Model Studio in Beijing. The service keeps results for 24 hours.')+'</label>'+
 '<p class="detail" id="price"></p><div id="orderUI"></div></div>'+
 '<details><summary>'+t('生成服务设置','Generation service')+'</summary><p class="detail">'+t('仅连接信任的运营方。请核对服务地址和付款方。','Only use a trusted operator. Check the address and payee.')+'</p><input type="url" id="endpoint" placeholder="https://" value="'+esc(serviceBase)+'"><div class="btns">'+action('setService',t('连接','Connect'))+'</div></details>'+languageItem()
 $('original').onclick=()=>usePet(null)
 if(savedPet){
  $('mine').onclick=()=>usePet(savedPet)
  $('forget').onclick=async()=>{if($('forget').dataset.confirm){await storePet('profile',null);savedPet=null;selection=[];usePet(null)}else{$('forget').dataset.confirm=1;$('forget').textContent=t('确认删除','Confirm removal')}}
 }
 $('setService').onclick=()=>{
  try{
   const raw=$('endpoint').value.trim()
   if(raw&&new URL(raw).protocol!=='https:'&&raw!==siteBase)throw Error()
   serviceBase=raw?new URL(raw).origin:siteBase;write('endpoint',serviceBase);studio()
  }catch{toast(t('请填写 HTTPS 网址','Enter an HTTPS address'))}
 }
 function thumbs(){
  $('thumbs').innerHTML=selection.map(img=>'<img src="'+img+'" alt="">').join('')
  $('localPet').disabled=selection.length<2||orderBusy
 }
 thumbs()
 $('photos').onchange=async e=>{
  selection=[];thumbs()
  try{selection=await loadSelection([...e.target.files])}catch{toast(t('请选择 2 至 3 张可读取的照片，每张不超过 20 MB','Choose 2–3 readable images up to 20 MB each'))}
  if(current==='pet')thumbs()
 }
 $('localPet').onclick=()=>usePet({name:petName(),images:selection,ai:false})
 showPrice()
}
function petName(){return $('petName').value.trim()||t('小可爱','Buddy')}
async function api(path,body,token){
 const r=await fetch(serviceBase+'/api/'+path,{redirect:'error',signal:AbortSignal.timeout(path==='render'?220000:28000),method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{}),'Accept-Language':en?'en':'zh'},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit'})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Error')
 return data
}
const orderKey=()=>'ticket-'+serviceBase
async function showPrice(){
 const price=$('price'),ui=$('orderUI')
 price.textContent=serviceBase||t('尚未连接收费服务，可使用免费照片版。','Service disconnected. Free photo mode is available.')
 if(!serviceBase)return
 try{
  const q=await api('price')
  if(!price.isConnected)return
  if(!q.ready||!Number.isInteger(q.fen)||q.fen<1||q.fen>500||q.count!==10)throw Error()
  const ticket=read(orderKey(),null)
  if(ticket){
   price.textContent=serviceBase+' · '+t('原订单 ','Existing order ')+ticket.reference+' · CNY '+(ticket.fen/100).toFixed(2)
  }
  if(!ticket)price.textContent=serviceBase+' · '+(q.demo?t('仅模拟，无扣款、无 AI','Simulation only, no payment or AI'):'CNY '+(q.fen/100).toFixed(2))
  ui.innerHTML='<div class="btns">'+action('pay',ticket?t('继续订单','Resume order'):q.demo?t('模拟订单','Simulate'):t('前往支付','Checkout'),true)+'</div><p id="progress" class="detail"></p>'
  if(ticket&&!q.demo&&ticket.url)checkoutLink(ticket)
  if(ticket){
   ui.insertAdjacentHTML('beforeend','<p class="detail">'+t('继续订单将使用下单时的照片，请在创建订单 24 小时内完成。','Resume uses your original photos. Finish within 24 hours of ordering.')+'</p>'+action('discard',t('清除本机待办订单','Clear local order')))
   $('discard').onclick=async()=>{
    if(!$('discard').dataset.yes){$('discard').dataset.yes=1;$('discard').textContent=t('将失去恢复权限，确认清除','Lose access and clear');return}
    await storePet('pending-'+ticket.id,null);write(orderKey(),null);studio()
   }
  }
  $('pay').onclick=()=>purchase(q,ticket)
 }catch{price.textContent+=' · '+t('收费服务未启用','Purchases unavailable')}
}
function checkoutLink(r){
 const url=new URL(r.url)
 if(url.origin!=='https://checkout.stripe.com')throw Error()
 const a=document.createElement('a');a.href=url.href;a.target='_blank';a.rel='noopener';a.textContent=t('打开支付页，付款后返回继续订单','Open checkout, then return to resume')
 $('orderUI').prepend(a)
}
async function purchase(q,ticket){
 if(orderBusy||packing)return
 if(!$('agree').checked)return toast(t('请先阅读并勾选授权','Review consent before proceeding'))
 const key=orderKey()
 orderBusy=true
 for(const x of inside.querySelectorAll('button,input'))x.disabled=true
 try{
  if(!ticket){
   if(selection.length<2)throw Error(t('请先选照片','Choose photos first'))
   const id=crypto.randomUUID()
   await storePet('pending-'+id,{name:petName(),images:selection})
   try{ticket=await api('order',{fen:q.fen,consent:true})}catch(e){await storePet('pending-'+id,null);throw e}
   ticket.id=id;ticket.fen=q.fen
   if(!write(key,ticket)){await storePet('pending-'+id,null);throw Error(t('存储失败','Storage failed'))}
   if(!q.demo){orderBusy=false;studio();return}
  }
  const pending=await storePet('pending-'+ticket.id)
  if(!pending)throw Error(t('本机未找到原订单照片','Order photos missing on this device'))
  const state=await api('status',{},ticket.token)
  if(!state.paid)throw Error(t('尚未确认收款，请稍后再试','Payment pending. Try again later.'))
  const images=[]
  for(let i=0;i<10;i++){
   if($('progress'))$('progress').textContent=t('正在处理 ','Rendering ')+(i+1)+' / 10'
   const {image}=await api('render',{i,images:pending.images,consent:true},ticket.token)
   images.push(await resize(image,832))
  }
  const profile={key:ticket.id,name:pending.name,images,ai:!q.demo}
  await storePet('profile',profile);savedPet=profile
  await storePet('pending-'+ticket.id,null);write(key,null);selection=[]
  orderBusy=false;await usePet(profile)
 }catch(e){
  if($('progress'))$('progress').textContent=(ticket?.reference?ticket.reference+' · ':'')+e.message
  else toast(e.message)
 }finally{
  orderBusy=false
  if(current==='pet')for(const x of inside.querySelectorAll('button,input'))x.disabled=x.id==='localPet'&&!selection.length
 }
}

// Store JPEG entries as-is. Recompressing them wastes CPU on a phone.
const crcTable=Array.from({length:256},(_,x)=>{
 for(let i=0;i<8;i++)x=x&1?0xedb88320^(x>>>1):x>>>1
 return x>>>0
})
function zipYear(wide=false){
 const parts=[],toc=[]
 let offset=0
 return {
  add(name,data){
   let crc=0xffffffff
   for(const x of data)crc=crcTable[(crc^x)&255]^(crc>>>8)
   const bytes=new TextEncoder().encode(name)
   for(const central of [false,true]){
    const b=new Uint8Array((central?46:30)+bytes.length),v=new DataView(b.buffer)
    let pos=0
    function field(n,width=2){v['setUint'+width*8](pos,n,true);pos+=width}
    field(central?0x02014b50:0x04034b50,4)
    if(central)field(20)
    field(20);field(0);field(0);field(0);field(0x5e21)
    field(~crc,4);field(data.length,4);field(data.length,4);field(bytes.length);field(0)
    if(central){field(0);field(0);field(0);field(0,4);field(offset,4)}
    b.set(bytes,pos)
    if(central)toc.push(b);else parts.push(b,data)
   }
   offset+=parts.at(-2).length+data.length
  },
  file(){
   const b=new DataView(new ArrayBuffer(22))
   b.setUint32(0,0x06054b50,true);b.setUint16(8,toc.length,true);b.setUint16(10,toc.length,true)
   b.setUint32(12,toc.reduce((a,x)=>a+x.length,0),true);b.setUint32(16,offset,true)
   return new File([...parts,...toc,b],'PetCalendar-2027-'+(wide?'desktop-':'')+(en?'EN':'ZH')+'.zip',{type:'application/zip'})
  }
 }
}
async function renderYear(progress,scale=2,wide=false){
 const zip=zipYear(wide),layer=document.createElement('canvas')
 layer.width=layer.height=960
 const c=layer.getContext('2d'),loaded=[]
 try{
  for(const d of days){
   if(!progress(d.seq))return
   if(!pet)await tile(d)
   const id=pet?(d.seq-1)%pet.images.length:0
   let img=loaded[id]
   if(!img||!pet){img=loaded[id]=new Image();img.src=pet?pet.images[id]:art[d.tile];await img.decode()}
   const s=758/Math.max(img.width,img.height)
   c.clearRect(0,0,960,960)
   c.drawImage(img,(960-img.width*s)/2,(960-img.height*s)/2+10,img.width*s,img.height*s)
   if(pet)decorate(c,d.seq)
   const p=wide?landscape(d,layer):makePoster(d,layer,null,scale)
   const blob=await new Promise(r=>p.toBlob(r,'image/jpeg',.84));p.width=p.height=1
   zip.add(d.date+'.jpg',new Uint8Array(await blob.arrayBuffer()))
  }
  return zip.file()
 }finally{layer.width=layer.height=1}
}
function yearButton(){
 const box=document.createElement('div')
 box.innerHTML='<h3>'+t('给亲友的 365 天','A year to give')+'</h3><p class="detail">'+(pet&&!pet.ai?t('含宠物昵称和照片。','Includes your pet’s name and photos. '):t('含全年插画与名句。','Includes artwork and quotes. '))+t('不含手记、录音或涂写。','No journals, audio or drawings.')+'</p><select id="aspect"><option value="phone">'+t('手机竖屏','Phone')+' · 860 × 1864</option><option value="desktop">'+t('电脑横屏','Desktop')+' · 1920 × 1080</option></select><div class="btns">'+action('pack',t('生成全年壁纸 ZIP','Create 365 wallpapers • ZIP'),true)+'</div>'
 inside.prepend(box)
 const b=$('pack')
 b.onclick=async()=>{
  if(packing)return
  packing=true;b.disabled=true;const aspect=$('aspect');aspect.disabled=true
  try{
   const file=await renderYear(n=>{b.textContent=n+' / 365';return current==='export'&&b.isConnected&&sheet.open},2,aspect.value==='desktop')
   if(!file)return
   b.textContent=t('保存或分享 ZIP','Save or share ZIP')+' · '+(file.size/1048576).toFixed(1)+' MB'
   b.onclick=()=>shareFiles([file]);aspect.onchange=()=>{box.remove();yearButton();$('aspect').value=aspect.value}
  }catch{b.textContent=t('重试','Retry')}
  finally{packing=false;b.disabled=false;aspect.disabled=false}
 }
}
async function deviceSave(files,text){
 if(!files.length)files=[new File([text],'Calendar.txt',{type:'text/plain'})]
 for(const f of files){
  if(window.Droid){
   Droid.begin(f.name)
   for(let i=0;i<f.size;i+=393216)Droid.append(await file64(f.slice(i,i+393216)))
   Droid.finish()
  }else await webkit.messageHandlers.macSave.postMessage({name:f.name,data:await file64(f)})
 }
}

function landscape(day,image,ink=null){
 const page=document.createElement('canvas')
 page.width=1920;page.height=1080
 const c=page.getContext('2d'),accent='#af4527',coffee='#492e23'
 const g=c.createLinearGradient(0,0,1650,1100)
 g.addColorStop(0,tones[day.mo-1]);g.addColorStop(.51,'#fffaf2');g.addColorStop(1,'#fff3df')
 c.fillStyle=g;c.fillRect(0,0,page.width,page.height)
 c.beginPath();c.arc(573,528,395,0,Math.PI*2);c.fillStyle='#fffdfa';c.fill()
 c.globalCompositeOperation='multiply';c.drawImage(image,93,48,960,960)
 c.globalCompositeOperation='source-over';if(ink)c.drawImage(ink,93,48,960,960)
 const x=1390
 function line(text,y,font,color,width=775){
  c.textAlign='center';c.fillStyle=color;c.font=font;c.fillText(text,x,y,width)
 }
 line((pet?.name||t('小栗','Pip'))+'   /   2027',218,'600 38px system-ui',accent)
 line(two(day.mo)+' . '+two(day.day),407,'700 152px Georgia,serif',coffee)
 line(en?['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][day.dow]:'星期'+weekNames[day.dow],486,'500 44px system-ui',accent)
 if(showLunar)line(lunarLabel(day),546,'500 31px system-ui','#895239')
 else{c.fillStyle='#deac8c';c.fillRect(x-56,547,112,3)}
 c.font='600 47px Georgia,serif'
 const lines=posterLines(c,day.q,712)
 const step=Math.min(61,225/lines.length)
 lines.forEach((s,i)=>line(s,681+(i-(lines.length-1)/2)*step,'600 '+Math.min(47,step-6)+'px Georgia,serif',coffee))
 c.font='400 31px system-ui'
 posterLines(c,day.source,762).forEach((s,i)=>line(s,858+i*40,'400 31px system-ui','#795846'))
 return page
}
