// SPDX-License-Identifier: AGPL-3.0-only
'use strict'
const lunarKey='lunar-'+(en?'en':'zh')
let showLunar=read(lunarKey,!en)
const lunarLabel=d=>showLunar?Almanac.info(d,en).label:''
function updateLunar(){
 const line=$('lunarToday')
 line.hidden=!showLunar
 line.textContent=lunarLabel(day)
 line.classList.toggle('celebrate',!!Almanac.info(day,en).event)
}
function monthCell(d){
 const a=Almanac.info(d,en)
 const sub=showLunar?'<span class="lunarSmall'+(a.event?' celebrate':'')+'">'+a.short+'</span>':''
 return '<button data-day="'+(d.seq-1)+'" aria-label="'+d.date+(showLunar?' '+esc(a.label):'')+'" class="'+(d===day?'on ':'')+(hasEntry(d)?'mark':'')+'">'+d.day+sub+'</button>'
}
function lunarPanel(){
 $('sheetTitle').textContent=t('农历、节气与节日','Lunar dates & festivals')
 const dates=days.map(d=>({d,a:Almanac.info(d,en)})).filter(x=>x.a.event)
 inside.innerHTML='<div class="lunarHead"><b>'+esc(Almanac.info(day,en).label)+'</b><span>'+day.date+'</span></div>'+
  '<label class="lunarSwitch">'+t('日历和壁纸显示农历','Lunar dates on the calendar and wallpapers')+'<input type="checkbox" id="lunarOn" role="switch"></label>'+
  '<div class="btns">'+action('exportICS',t('导出节日和节气到系统日历','Export events to your calendar'),true)+'</div>'+
  '<small>'+t('用支持 iCalendar 的日历打开 .ics 文件。仅含节日和节气，不含个人手记，也不标注放假调休。重复导入可能产生重复事件。','Open the .ics file with a compatible calendar. It contains festivals and solar terms only, with no private notes or official days off. Import once to avoid duplicates.')+'</small>'+
  dates.map(({d,a})=>'<button class="item" data-day="'+(d.seq-1)+'"><small>'+d.date.slice(5)+'</small><b>'+esc(a.event)+'</b><span class="liDate">'+a.name+'</span></button>').join('')+
  '<p class="detail"><a target="_blank" rel="noopener noreferrer" href="https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2027.pdf">'+t('查阅香港天文台 2027 年对照表','Hong Kong Observatory 2027 conversion table')+' ↗</a></p>'
 $('lunarOn').checked=showLunar
 $('lunarOn').onchange=e=>{showLunar=e.target.checked;write(lunarKey,showLunar);updateLunar()}
 $('exportICS').onclick=()=>{
  const file=new File([Almanac.calendar(days,en)],'PetCalendar-2027-'+(en?'en':'zh')+'.ics',{type:'text/calendar'})
  if(window.CalendarHarmony||window.Droid||native||window.webkit?.messageHandlers?.macSave)return shareFiles([file])
  const a=document.createElement('a');a.href=link(file);a.download=file.name;a.click()
 }
}

let sendingHarmony=false
function calendarResult(ok){
 sendingHarmony=false
 if(!ok)toast(t('操作已取消或未完成，可重试。','Cancelled or unavailable. Please try again.'))
}
async function harmonyFile(file,share=false){
 if(sendingHarmony){toast(t('请先完成上一次操作','Finish the previous export first'));return}
 sendingHarmony=true
 const h=window.CalendarHarmony
 try{
  if(!h.begin(file.name))throw Error('begin')
  for(let n=0;n<file.size;n+=98304){
   if(!h.append(await file64(file.slice(n,n+98304))))throw Error('write')
  }
  if(!h.finish(share))throw Error('finish')
 }catch{
  try{h.discard()}catch{}
  calendarResult(false)
 }
}
if(window.CalendarHarmony){
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]')
  if(a&&a.protocol==='https:'&&e.isTrusted){e.preventDefault();window.CalendarHarmony.link(a.href)}
 },true)
}

// A square card for chat apps. Only the visible pet, date and reading are drawn.
function squareCard(d,image){
 const card=document.createElement('canvas');card.width=card.height=1080
 const c=card.getContext('2d')
 const gradient=c.createLinearGradient(0,0,800,1080)
 gradient.addColorStop(0,tones[d.mo-1]);gradient.addColorStop(1,'#fff0d9')
 c.fillStyle=gradient;c.fillRect(0,0,1080,1080)
 c.fillStyle='#fffdf8';c.beginPath();if(c.roundRect)c.roundRect(45,45,990,990,62);else c.rect(45,45,990,990);c.fill()
 const text=(s,x,y,font,color,align='center',w=890)=>{
  c.fillStyle=color;c.font=font;c.textAlign=align;c.fillText(s,x,y,w)
 }
 text('2027  /  '+two(d.mo)+'  /  '+two(d.day),104,142,'bold 47px Georgia,serif','#983b20','left',400)
 text(lunarLabel(d)||t('星期','')+weekNames[d.dow],975,140,'500 35px system-ui','#91543c','right',485)
 c.fillStyle=tones[d.mo-1];c.beginPath();c.ellipse(540,438,316,256,-.16,0,Math.PI*2);c.fill()
 c.fillStyle='#fffdf8';c.beginPath();c.ellipse(540,438,290,238,.11,0,Math.PI*2);c.fill()
 c.globalCompositeOperation='multiply';c.drawImage(image,202,99,676,676);c.globalCompositeOperation='source-over'
 c.font='600 48px Georgia,serif'
 const lines=posterLines(c,d.q,884),spacing=Math.min(62,187/lines.length)
 lines.forEach((s,i)=>text(s,540,823+(i-(lines.length-1)/2)*spacing,'600 '+Math.min(48,spacing*.83)+'px Georgia,serif','#442d21'))
 text(d.source,540,963,'34px system-ui','#855a40')
 return card
}
async function socialPanel(){
 const d=day
 $('sheetTitle').textContent=t('微信分享图','Share a square card')
 inside.innerHTML='<div id="squarePreview"></div><p class="detail">'+t('仅含当天宠物、日期和名句。可以发给微信好友或分享到朋友圈，不含手记、录音和涂写。','Includes the pet, date and quote. Send it to a friend or post it on WeChat Moments. No notes, recordings or sketches are included.')+'</p>'+
  '<div class="btns" id="cardButtons"></div><small>'+t('若分享列表里没有微信，请先保存图片，再从微信里选图。微信内置浏览器可以长按上图保存。','If WeChat is unavailable, save the image first and attach it in your chat. In the WeChat browser, press and hold the picture to save it.')+'</small>'
 if(blank)return
 const card=squareCard(d,$('dog'))
 const url=card.toDataURL('image/jpeg',.94)
 const img=new Image();img.src=url;img.alt=t('当日宠物日签','Daily pet card')
 $('squarePreview').append(img)
 const blob=await new Promise(r=>card.toBlob(r,'image/jpeg',.94))
 if(!blob||current!=='social'||day!==d)return
 const file=new File([blob],d.date+'-card.jpg',{type:'image/jpeg'})
 const buttons=$('cardButtons')
 const canShare=window.CalendarHarmony||window.Droid?.shareCard||native||navigator.canShare?.({files:[file]})
 if(canShare){
  buttons.innerHTML=action('sendCard',t('打开系统分享','Share image'),true)
  $('sendCard').onclick=async()=>{
   if(window.CalendarHarmony)return harmonyFile(file,true)
   if(window.Droid?.shareCard){
    try{Droid.shareCard(await file64(file))}catch{toast(t('请先保存图片','Please save the image first'))}
    return
   }
   return shareFiles([file])
  }
 }
 if(!native){
  buttons.insertAdjacentHTML('beforeend',action('saveCard',t('保存图片','Save image'),!canShare))
  $('saveCard').onclick=()=>{
   if(window.CalendarHarmony||window.Droid||window.webkit?.messageHandlers?.macSave)return shareFiles([file])
   const a=document.createElement('a');a.download=file.name;a.href=link(file);a.click()
  }
 }
}
