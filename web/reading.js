'use strict'
const topics={
 d:[t('励志与行动','Motivation'),t('勇气、目标、坚持','Courage, goals and persistence'),'☀'],
 s:[t('格言与警句','Maxims'),t('为人处事，生活经验','Proverbs and practical wisdom'),'◆'],
 t:[t('人生哲思','Philosophy'),t('思考人生、时间与选择','Time, identity and choices'),'◎'],
 k:[t('温情与陪伴','Kindness'),t('亲情、友情与善意','Care, love and friendship'),'♡'],
 p:[t('诗意与自然','Poetry'),t('四时风景，诗句与想象','Verse, nature and imagination'),'❀']
}
const readingKey='readers-v1-'+(en?'en':'zh')
const collection=Readings.library(en,days)
const calendarDates=days.map(d=>d.date)
let readers=Readings.normalize(read(readingKey,null))
const readerNow=()=>readers.profiles[readers.active]
const topicName=styles=>styles.length===5?t('每日精选','Daily mix'):styles.map(s=>topics[s][0]).join(' · ')
const scheduleFor=profile=>Readings.schedule(collection,calendarDates,profile)
function shareReadings(){
 if(!native)return
 const pages=Object.fromEntries(days.map(d=>[d.date.slice(5),{mo:d.mo,day:d.day,dow:d.dow,q:d.q,source:d.source}]))
 native.postMessage({action:'readings',language:en?'en':'zh',pages:JSON.stringify(pages)}).catch(()=>{})
}
function useReadings(){
 const series=scheduleFor(readerNow())
 days.forEach((d,i)=>Object.assign(d,series[i]))
 if(day)refreshWeek()
 shareReadings()
}
function commitReaders(){
 if(!write(readingKey,readers)){
  readers=Readings.normalize(read(readingKey,null));useReadings();return false
 }
 useReadings();return true
}
function renderReadingLabel(){
 const [label,,glyph]=topics[day.style]
 $('styleButton').textContent=glyph+'  '+label+'  ⌄'
 $('styleButton').setAttribute('aria-label',t('选择每日一句风格，当前为','Choose quote styles. Current style is ')+label)
 $('replaceDay').textContent=t('↻  换一句','↻  New quote')
 $('saying').classList.toggle('lengthy',day.q.length>(en?70:22))
}
function replaceDay(reset=false){
 if(!day||packing||orderBusy)return
 if(reset)delete readerNow().custom[day.date]
 else Readings.next(collection,calendarDates,readerNow(),index)
 if(!commitReaders())return
 if(current==='source'&&sheet.open)panel('source')
}
$('replaceDay').onclick=()=>replaceDay()
$('styleButton').onclick=()=>panel('styles')
function sourcePanel(){
 const profile=readerNow()
 inside.innerHTML='<small>'+subtitle()+' · '+day.seq+' / 365 · '+topics[day.style][0]+'</small>'+
 '<p class="quote">'+esc(day.q)+'</p><b>'+esc(day.source)+'</b>'+
 (day.detail?'<p class="detail">'+esc(day.detail)+'</p>':'')+
 '<div class="btns">'+action('again',t('换一句','New quote'),true)+action('chooseTone',t('选风格','Styles'))+
 (profile.custom[day.date]?action('undoReading',t('恢复当天原句','Reset day')):'')+'</div>'+
 '<p>'+esc(day.n)+'</p>'+
 (day.context?'<details class="box"><summary>'+t('原文节选','Excerpt')+'</summary><p>'+esc(day.context)+'</p></details>':'')+
 (day.url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(referenceURL(day))+'">'+t('查阅出处 ↗','Read the source ↗')+'</a>':'')+
 item('note','pen',t('写下心得','Write a reflection'))+item('find','book',t('查找全年名句','Search this calendar'))
 $('again').onclick=()=>replaceDay()
 $('chooseTone').onclick=()=>panel('styles')
 if($('undoReading'))$('undoReading').onclick=()=>replaceDay(true)
}
function referenceURL(r){
 if(!en)return r.url
 // A text fragment is an optional jump hint. The plain edition opens even without support.
 const first=r.q.replaceAll('’',"'").match(/[a-zA-Z]+(?: [a-zA-Z]+){2,6}/)
 return r.url+(first?'#:~:text='+encodeURIComponent(first[0]):'')
}
const randomOrder=()=>crypto.getRandomValues(new Uint32Array(1))[0]||2027
function stylesPanel(){
 $('sheetTitle').textContent=t('每日一句 · 风格','Daily reading styles')
 const draft=JSON.parse(JSON.stringify(readers))
 let active=()=>draft.profiles[draft.active]
 function draw(){
  const p=active()
  inside.innerHTML='<section class="readerBlock"><div class="row">'+
   '<select id="readerList" aria-label="'+t('读者','Reader')+'">'+draft.profiles.map((r,i)=>'<option value="'+i+'" '+(i===draft.active?'selected':'')+'>'+esc(r.name||t('我的偏好','My preferences'))+'</option>').join('')+'</select>'+
   action('addReader',t('＋ 添加读者','+ Reader'))+'</div>'+
   '<div id="readerEdit" hidden><input id="readerName" maxlength="22" placeholder="'+t('读者昵称','Reader name')+'"><div class="btns">'+action('createReader',t('添加','Add'))+'</div></div>'+
   '<p class="detail">'+t('可多选。中英文偏好分开保存，读者共用本机手记和画作。','Pick one or more. Preferences are separate for each language. Readers share this device’s journal.')+'</p>'+
   '<button id="mixAll" class="styleRow"><span>✦</span><b>'+t('全部风格','All styles')+'</b><i></i></button>'+
   Object.entries(topics).map(([key,[title,notes,glyph]])=>'<button class="styleRow" data-pick="'+key+'"><span>'+glyph+'</span><div><b>'+title+'</b><small>'+notes+'</small></div><i></i></button>').join('')+
   '<div class="stylePreview"><small id="sampleDate"></small><p id="sampleQuote"></p><small id="sampleBy"></small></div><small id="poolInfo"></small>'+
   '<div class="btns">'+action('shuffleAll',t('重排全年','Shuffle year'))+action('resetAll',t('恢复默认','Reset'))+(draft.active?action('removeReader',t('删除读者','Remove reader')):'')+'</div>'+
   '<button class="act" id="applyStyles">'+t('应用到全年','Apply to calendar')+'</button></section>'
  function preview(){
   for(const b of inside.querySelectorAll('.styleRow')){
    const yes=b.id==='mixAll'?p.styles.length===5:p.styles.length!==5&&p.styles.includes(b.dataset.pick)
    b.setAttribute('aria-pressed',yes)
    b.querySelector('i').textContent=yes?'✓':''
   }
   const size=collection.filter(r=>p.styles.includes(r.style)).length
   const sample=scheduleFor(p)[index]
   $('sampleDate').textContent=t('预览 · ','Preview · ')+day.date+' · '+topics[sample.style][0]
   $('sampleQuote').textContent=sample.q;$('sampleBy').textContent=sample.source
   $('poolInfo').textContent=t('共 '+size+' 条。'+(size<365?'全部读完后循环。':'全年编排不重复。')+'更换风格或重排将重置单日换句。','Pool of '+size+'. '+(size<365?'Repeats after all entries. ':'No repeats in the annual mix. ')+'Changing styles or shuffling resets daily swaps.')
  }
  $('readerList').onchange=e=>{draft.active=+e.target.value;draw()}
  $('addReader').onclick=()=>{$('readerEdit').hidden=!$('readerEdit').hidden;if(!$('readerEdit').hidden)$('readerName').focus()}
  $('createReader').onclick=()=>{
   const name=$('readerName').value.trim()
   if(!name||draft.profiles.some(x=>x.name===name))return toast(t('请输入不同的昵称','Choose a unique name'))
   draft.active=draft.profiles.push(Readings.reader(name,randomOrder()))-1;draw()
  }
  if($('removeReader'))$('removeReader').onclick=e=>{
   if(!e.currentTarget.dataset.confirm){e.currentTarget.dataset.confirm='yes';e.currentTarget.textContent=t('确认移除偏好','Confirm removal');return}
   draft.profiles.splice(draft.active,1);draft.active=0;draw()
  }
  $('mixAll').onclick=()=>{if(p.styles.length!==5){p.styles=[...Readings.categories];p.custom={};preview()}}
  for(const b of inside.querySelectorAll('[data-pick]'))b.onclick=()=>{
   const key=b.dataset.pick
   if(p.styles.length===5)p.styles=[key]
   else if(p.styles.includes(key)){
    if(p.styles.length===1)return toast(t('至少保留一种风格','Choose at least one style'))
    p.styles=p.styles.filter(x=>x!==key)
   }else p.styles.push(key)
   p.custom={};preview()
  }
  $('shuffleAll').onclick=()=>{
   const before=scheduleFor(p)[index].id
   p.custom={}
   p.seed=randomOrder()
   for(let i=0;i<12&&scheduleFor(p)[index].id===before;i++)p.seed=(p.seed+1)>>>0
   preview()
  }
  $('resetAll').onclick=()=>{draft.profiles[draft.active]=Readings.reader(p.name);draw()}
  $('applyStyles').onclick=()=>{
   if(packing||orderBusy)return
   readers=draft
   if(commitReaders()){dismiss();toast(t('已更新全年，手记与画作保持不变','Calendar updated. Your journal and drawings are unchanged.'))}
  }
  preview()
 }
 draw()
}
useReadings()
