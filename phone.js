'use strict';
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s))
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const two=n=>String(n).padStart(2,'0')
const native=window.webkit?.messageHandlers?.fubaoIOS
const tones=['#fbe0c9','#f9d9d3','#e0ecd2','#f8dce4','#d7ede8','#d5ede9','#dbeefa','#ffe9bc','#f7e2c4','#f8d7bb','#f4dcd9','#f7ddc4']
const weekNames=en?['Mo','Tu','We','Th','Fr','Sa','Su']:'一二三四五六日',kindNames={auto:(en?'Auto':'自动'),palm:(en?'Pet':'抚摸'),flick:(en?'Flick':'轻弹'),scratch:(en?'Scratch':'抓挠')}
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem('pc-community-27-'+k))??def}catch{return def}}
function write(k,v){try{localStorage.setItem('pc-community-27-'+k,JSON.stringify(v));return true}catch{toast((en?'Storage full. Export your notes first.':'设备空间不足，请先导出记录'));return false}}
const prefs=Object.assign({music:false,effects:true,musicLevel:25,effectsLevel:39,hand:'auto',color:'#bd4424',sizes:{pen:10,wash:59,erase:72},keys:{today:'t',draw:'b',note:'n',audio:'a',music:'m',effects:'s',focus:'f'}},read('prefs',{}))
const keep=()=>write('prefs',prefs)
let toastTimer
function toast(text){const el=$('toast');($('sheet').open?$('sheet'):document.body).append(el);el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2600)}
function nowIndex(date=new Date()){return days.findIndex(d=>d.mo===date.getMonth()+1&&d.day===(date.getMonth()===1?Math.min(28,date.getDate()):date.getDate()))}
let today=nowIndex(),index=-1,day,data,mode='auto',picture,blank=true,redo=[],draft=null,brush='pen',drawing=false,press=null,hold,expire,anim,sequence=0
const canvas=$('ink'),ctx=canvas.getContext('2d'),base=$('dog').getContext('2d',{willReadFrequently:true}),side=960
const monthLoads={}
function tile(d){
 if(art[d.tile])return Promise.resolve()
 if(!monthLoads[d.mo])monthLoads[d.mo]=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='art/m'+d.mo+'.js';s.onload=resolve;s.onerror=()=>{delete monthLoads[d.mo];reject()};document.head.append(s)
 })
 return monthLoads[d.mo]
}
function refreshWeek(){
 updateLunar()
 $('month').firstElementChild.textContent=en?months[day.mo-1]+' 2027':(en?'2027   ':'2027 年 ')+day.mo+(en?' ':' 月')
 $('prev').disabled=index===0;$('next').disabled=index===364
 const start=index-day.dow
 $('week').innerHTML=Array.from(weekNames,(w,n)=>{
   const d=days[start+n];return '<button data-day="'+(start+n)+'" '+(!d?'disabled':d===day?'class="on" aria-current="date"':'')+'><small>'+w+'</small>'+(d?.day??'·')+'</button>'
 }).join('')
 $('quote').textContent=day.q;$('source').textContent=day.source;renderReadingLabel()
 document.documentElement.style.setProperty('--halo',tones[day.mo-1])
}
async function go(n){
 if(n<0||n>364||!Number.isInteger(n))return
 if(typeof isRecording==='function'&&isRecording()){toast((en?'Save your recording first':'请先保存这段录音'));return}
 if(index===n&&!blank)return
 finish();cancelPlay();sequence++;const token=sequence
 index=n;day=days[n];redo=[];data=read(entryKey(day.date),{ink:[],line:false,text:'',voice:[]})
 refreshWeek();redraw();setHands();blank=true;picture=null
 base.clearRect(0,0,side,side);$('loading').hidden=false;$('loading').textContent=(en?'Loading artwork…':'小栗正在赶来…')
 try{
   const d=day;if(!pet)await tile(d);if(token!==sequence)return
   const img=new Image();img.src=pet?pet.images[n%pet.images.length]:art[d.tile];await img.decode()
   if(token!==sequence)return
   picture=img;blank=false;$('loading').hidden=true;showPicture()
 }catch{if(token===sequence){$('loading').textContent=(en?'Tap to retry':'联网后轻点重试');toast((en?'Could not load this picture':'这张插画还没有下载完成'))}}
}
function showPicture(){
 if(!picture)return
 base.clearRect(0,0,side,side)
 const scale=758/Math.max(picture.width,picture.height)
 const w=scale*picture.width,h=scale*picture.height
 base.drawImage(picture,(side-w)/2,(side-h)/2+10,w,h)
 if(pet)decorate(base,day.seq,pet.name)
 if(data.line){
  const im=base.getImageData(0,0,side,side),p=im.data,t=new Float32Array(side*side)
  for(let i=0;i<t.length;i++)t[i]=p[4*i]*.28+p[4*i+1]*.56+p[4*i+2]*.16
  for(let j=0;j<t.length;j++){
   if(!p[4*j+3])continue
   const c=t[j],k=Math.max(0,Math.min(230,(255-c)*.065+Math.max(0,100-c)*1.25+Math.max(0,(t[j-5]+t[j+5]+t[j-side*5]+t[j+side*5])/4-c)*4))
   p[4*j]=255-.85*k;p[4*j+1]=255-.98*k;p[4*j+2]=255-k
  }
  base.putImageData(im,0,0)
 }
}
function persist(){if(!data)return false;return write(entryKey(day.date),data)}
function stroke(s){
 if(s.tool==='clear'){ctx.clearRect(0,0,side,side);return}
 ctx.save();ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=s.color;ctx.lineWidth=s.size
 if(s.tool==='erase')ctx.globalCompositeOperation='destination-out'
 if(s.tool==='wash')ctx.globalAlpha=.35
 const a=s.xy;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+.01,a[1])
 for(let j=2;j<a.length;j+=2)ctx.lineTo(a[j],a[j+1])
 ctx.stroke();ctx.restore()
}
function redraw(){
 ctx.clearRect(0,0,side,side);data.ink.forEach(stroke);if(draft)stroke(draft)
 $('redo').disabled=!redo.length;$('undo').disabled=!data.ink.length;$('clear').disabled=!data.ink.length||data.ink.at(-1).tool==='clear'
 $('line').textContent=data.line?(en?'Color':'恢复彩绘'):(en?'Outline':'线稿描摹');$('line').classList.toggle('on',data.line)
}
function finish(){if(!draft)return;data.ink.push(draft);draft=null;redo=[];redraw();persist()}
function tool(k){
 finish();brush=k;$('size').value=prefs.sizes[k]
 $$('[data-brush]').forEach(b=>b.classList.toggle('on',b.dataset.brush===k))
}
function painting(show){
 finish();cancelPlay();drawing=show;$('tools').hidden=!show;$('app').classList.toggle('painting',show)
 $('draw').classList.toggle('on',show);$('home').classList.toggle('on',!show);$('draw').lastElementChild.textContent=show?(en?'Done':'完成'):(en?'Draw':'涂写')
 tool(brush);showPicture()
}
$('undo').onclick=()=>{finish();if(data.ink.length)redo.push(data.ink.pop());redraw();persist()}
$('redo').onclick=()=>{if(redo.length)data.ink.push(redo.pop());redraw();persist()}
$('clear').onclick=()=>{finish();data.ink.push({tool:'clear'});redo=[];redraw();persist();toast((en?'Cleared. Use Undo to restore.':'已擦除，点撤销可恢复'))}
$('line').onclick=()=>{data.line=!data.line;showPicture();redraw();persist();if(data.line)tool('wash')}
$('size').oninput=e=>{prefs.sizes[brush]=+e.target.value;keep()}
const colors=['#bd4424','#ef8847','#ffc338','#46946b','#3989c5','#a275bf','#432e24','#fffaf0']
$('palette').innerHTML=colors.map((c,i)=>'<button aria-label="'+[(en?'Red':'朱红'),(en?'Orange':'橙色'),(en?'Gold':'金黄'),(en?'Green':'松绿'),(en?'Blue':'蓝色'),(en?'Purple':'紫色'),(en?'Brown':'棕色'),(en?'Cream':'米白')][i]+'" style="background:'+c+'" data-paint="'+c+'"></button>').join('')+(en?'<label><input id="custom" type="color" aria-label="Custom color"></label>':'<label><input id="custom" type="color" aria-label="自定义颜色"></label>')
function color(c){prefs.color=c;keep();if(brush==='erase')tool('pen');for(const b of $('palette').children)b.classList.toggle('picked',b.dataset.paint===c||b.tagName==='LABEL'&&!colors.includes(c))}
$('custom').oninput=e=>color(e.target.value)
$$('[data-paint]').forEach(b=>b.onclick=()=>color(b.dataset.paint));color(prefs.color)
$$('[data-brush]').forEach(b=>b.onclick=()=>tool(b.dataset.brush))
function handButtons(){return Object.entries(kindNames).map(([k,v])=>'<button data-hand="'+k+'">'+(k==='auto'?icon('paw'):'<img alt="" src="media/'+k+'.svg">')+v+'</button>').join('')}
$('gesture').innerHTML=handButtons()
function setHands(){
 mode=prefs.hand
 $$('[data-hand]').forEach(b=>{b.classList.toggle('on',b.dataset.hand===mode);b.setAttribute('aria-pressed',String(b.dataset.hand===mode))})
}
function choose(k){if(drawing)painting(false);prefs.hand=k;keep();setHands()}
let soundCtx,musicNode,fxNode,lastAt=-2000,lastKind,volume={},musicRead,fxTicket=0
const buffers={},counters={palm:0,scratch:0,flick:0},frames={}
function unlock(){
 if(!window.AudioContext)return
 if(!soundCtx){
   soundCtx=new AudioContext()
   for(const name of ['music','effects']){
     volume[name]=soundCtx.createGain();volume[name].connect(soundCtx.destination);level(name)
   }
 }
 if(soundCtx.state!=='running')soundCtx.resume().catch(()=>{})
 if(prefs.music)playMusic()
}
function level(k){if(volume[k])volume[k].gain.value=prefs[k+'Level']/100*(prefs[k]?1:0)}
async function decode(name){
 if(typeof sounds==='undefined')throw Error('loading')
 if(!buffers[name])buffers[name]=soundCtx.decodeAudioData(Uint8Array.from(atob(sounds[name]),c=>c.charCodeAt(0)).buffer).catch(e=>{delete buffers[name];throw e})
 return buffers[name]
}
async function playMusic(){
 if(musicRead||musicNode||!soundCtx||!prefs.music||document.hidden||voiceBusy)return
 musicRead=true
 try{
  const buffer=await decode('garden.wav')
  if(prefs.music&&!document.hidden&&!voiceBusy){
   musicNode=soundCtx.createBufferSource();musicNode.buffer=buffer;musicNode.loop=true;musicNode.connect(volume.music);musicNode.start()
  }
 }catch{if(typeof sounds!=='undefined')toast((en?'Music unavailable':'音乐暂时无法播放'))}
 finally{musicRead=false}
}
function pauseSound(){musicNode?.stop();musicNode=null;fxTicket++;fxNode?.stop();fxNode=null}
async function bark(kind){
 const now=performance.now()
 if(!prefs.effects||voiceBusy||!soundCtx||document.hidden||kind===lastKind&&now-lastAt<650)return
 lastAt=now;lastKind=kind;const id=++fxTicket
 try{
  const clip=await decode(kind+((counters[kind]-1)%3)+'.wav')
  if(id!==fxTicket||!prefs.effects||voiceBusy)return
  fxNode?.stop();fxNode=soundCtx.createBufferSource();fxNode.buffer=clip
  const gain=soundCtx.createGain();gain.gain.value=kind==='flick'?.87:1;gain.connect(volume.effects);fxNode.connect(gain);fxNode.start()
 }catch{}
}
function toggle(k){
 prefs[k]=!prefs[k];keep();unlock();level(k)
 if(k==='music'&&!prefs.music){musicNode?.stop();musicNode=null}
 if(k==='effects'&&!prefs.effects){fxTicket++;fxNode?.stop();fxNode=null}
 refreshChannels()
}
function animate(kind){
 if(pet){petMotion(kind);return}
 if(typeof poses==='undefined')return
 const t0=performance.now(),scene=scenes[kind],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 cancelAnimationFrame(anim)
 for(const f of scene.frames)if(!frames[f.id]){const im=new Image();im.src=poses[f.id-1];frames[f.id]=im}
 let last=0
 function step(time){
  if(time-t0>=scene.duration){anim=0;showPicture();return}
  const f=reduce?scene.frames[scene.still]:scene.frames.find(f=>time-t0<f.end)
  const im=frames[f.id]
  if(im.naturalWidth&&last!==f.id){base.clearRect(0,0,side,side);base.drawImage(im,f.x+14,f.y+30,f.w,f.h);last=f.id}
  anim=requestAnimationFrame(step)
 }
 anim=requestAnimationFrame(step)
}
function react(kind,at){
 const list=pet?petWords[kind]:scenes[kind].phrases,c=counters[kind]++
 $('reply').textContent=list[(c+index)%list.length];$('reply').hidden=false
 clearTimeout(expire);expire=setTimeout(()=>$('reply').hidden=true,1780)
 animate(kind);if(pet)chime(kind);else bark(kind)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<4;i++){
   const dot=document.createElement('span')
   dot.textContent=kind==='palm'?'♥':kind==='flick'?'!':'♪'
   dot.style.cssText='color:'+['#e0604f','#da9339','#c45450','#489481'][i]+';left:'+at[0]/9.6+'%;top:'+at[1]/9.6+'%'
   $('bubbles').append(dot)
   const a=dot.animate([{transform:'scale(.3)'},{opacity:1,offset:.35},{transform:'translate('+(i-1.5)*39+'px,-'+(55+(i%2)*27)+'px)',opacity:0}],{duration:680+i*55})
   a.onfinish=()=>dot.remove()
  }
 }
}
function cancelPlay(){
 clearTimeout(hold);clearTimeout(expire);press=null;$('hand').hidden=true;$('reply').hidden=true;$('bubbles').replaceChildren()
 if(pet)$('dog').getAnimations().forEach(a=>a.cancel());if(anim){cancelAnimationFrame(anim);anim=0;showPicture()}
}
const point=e=>{const r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*side/r.width),Math.round((e.clientY-r.top)*side/r.height)]}
function hand(k,p){
 const el=$('hand');el.hidden=false;el.style.left=p[0]/9.6+'%';el.style.top=p[1]/9.6+'%'
 const url='media/'+k+'.svg';if(el.getAttribute('src')!==url)el.src=url
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(blank){go(index);return}
 if(press||draft)return
 if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
 const p=point(e)
 if(drawing){
   draft={tool:brush,size:prefs.sizes[brush],color:prefs.color,xy:p,id:e.pointerId};redraw();return
 }
 cancelPlay()
 press={id:e.pointerId,p,kind:mode};hand(mode==='auto'?'palm':mode,p)
 if(mode==='auto')hold=setTimeout(()=>{if(press){press.kind='scratch';react('scratch',p);hand('scratch',p)}},410)
 else{react(mode,p);if(mode==='flick')hand('release',p)}
}
canvas.onpointermove=e=>{
 const p=point(e)
 if(draft?.id===e.pointerId){draft.xy.push(...p);redraw();return}
 if(!press&&!drawing&&e.pointerType==='mouse')hand(mode==='auto'?'palm':mode,p)
 if(press?.id!==e.pointerId)return
 if(press.kind==='auto'&&Math.hypot(p[0]-press.p[0],p[1]-press.p[1])>19){clearTimeout(hold);press.kind='palm';react('palm',p)}
 hand(press.kind==='auto'?'palm':press.kind==='flick'?'release':press.kind,p)
 if(!anim&&press.kind!=='auto'&&press.kind!=='flick')react(press.kind,p)
}
canvas.onpointerup=e=>{
 if(draft?.id===e.pointerId){draft.xy.push(...point(e));finish();return}
 if(press?.id!==e.pointerId)return
 clearTimeout(hold)
 if(press.kind==='auto'){react('flick',press.p);hand('release',press.p)}
 press=null;hold=setTimeout(()=>$('hand').hidden=true,160)
}
canvas.onpointercancel=()=>{finish();cancelPlay()}
$('home').onclick=()=>{painting(false);go(today)}
$('today').onclick=()=>go(today)
$('draw').onclick=()=>painting(!drawing)
$('prev').onclick=()=>go(index-1);$('next').onclick=()=>go(index+1)
$('edge').onclick=()=>panel('audio')
let swipe
document.addEventListener('pointerdown',e=>{
 if(e.isTrusted)unlock()
 swipe=!drawing&&!$('sheet').open&&e.target!==canvas?[e.clientX,e.clientY]:null
},{capture:true})
document.addEventListener('pointerup',e=>{
 if(!swipe)return
 const [x,y]=swipe;swipe=null
 if(Math.abs(y-e.clientY)>50||Math.abs(e.clientX-x)<52)return
 if(x>$('app').getBoundingClientRect().right-42&&x>e.clientX)panel('audio')
 else go(index+(e.clientX<x?1:-1))
})
document.addEventListener('pointercancel',()=>swipe=null)
function midnight(){
 const n=nowIndex()
 if(today!==n){
  if(index===today&&($('sheet').open||drawing))return
  const old=today;today=n;if(index===old)go(n)
 }
}
setInterval(midnight,30000)
window.addEventListener('pageshow',midnight)
document.addEventListener('visibilitychange',()=>{if(document.hidden){finish();cancelPlay();pauseSound();stopRecording()}else{midnight();playMusic()}})
window.addEventListener('pagehide',()=>{finish();pauseSound();stopRecording()})
addEventListener('load',()=>{if(prefs.music&&soundCtx)playMusic()})

