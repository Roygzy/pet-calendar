'use strict'
// The art and dates are independent of the reader's text. Only copy reading fields.
const Readings=(()=>{
 const categories=['d','s','t','k','p']
 const fields=['id','style','q','n','a','b','source','context','url','detail']
 function library(englishMode,calendar){
  const list=englishMode?english:calendar.map((d,i)=>({...d,style:chineseStyles[i],id:'z'+(i+1)})).concat(chineseExtra)
  return list.map(r=>Object.fromEntries(fields.map(k=>[k,r[k]||''])))
 }
 function reader(name='',seed=0){
  return {name,seed,styles:[...categories],custom:{}}
 }
 function normalize(obj){
  const profiles=[]
  for(const x of (Array.isArray(obj?.profiles)?obj.profiles:[])){
   if(!Array.isArray(x?.styles))continue
   const styles=categories.filter(k=>x.styles.includes(k))
   if(!styles.length)continue
   const r=reader(String(x.name||'').slice(0,22),x.seed>>>0)
   r.styles=styles
   for(const [date,list] of Object.entries(x.custom||{})){
    if(/^2027-\d\d-\d\d$/.test(date)&&Array.isArray(list))r.custom[date]=list.filter(k=>typeof k==='string')
   }
   profiles.push(r)
  }
  if(!profiles.length)profiles.push(reader())
  return {active:Number.isInteger(obj?.active)&&profiles[obj.active]?obj.active:0,profiles}
 }
 function shuffle(pool,seed){
  const result=pool.slice()
  let n=seed||1
  for(let i=result.length-1;i>0;i--){
   n^=n<<13;n^=n>>>17;n^=n<<5
   const j=(n>>>0)%(i+1)
   ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
 }
 function schedule(library,dates,profile){
  const cards=library.filter(q=>profile.styles.includes(q.style))
  const mix=profile.seed||profile.styles.length<categories.length
  const order=mix?shuffle(cards,profile.seed||2027):cards
  const byId=new Map(cards.map(x=>[x.id,x]))
  return dates.map((date,i)=>{
   const list=profile.custom[date]||[]
   return byId.get(list.at(-1))||order[i%order.length]
  })
 }
 function next(library,dates,profile,idx){
  const date=dates[idx],series=schedule(library,dates,profile)
  const other=new Set(series.filter((_,i)=>i!==idx).map(q=>q.id))
  const eligible=library.filter(q=>profile.styles.includes(q.style))
  const spare=eligible.filter(q=>!other.has(q.id))
  const pool=spare.length>1?spare:eligible
  let history=profile.custom[date]||[]
  const here=series[idx].id
  const neighbors=[series[idx-1]?.id,series[idx+1]?.id]
  let choices=pool.filter(r=>r.id!==here&&!history.includes(r.id)&&!neighbors.includes(r.id))
  if(!choices.length){
   history=[]
   choices=pool.filter(r=>r.id!==here&&!neighbors.includes(r.id))
  }
  if(!choices.length)choices=eligible.filter(r=>r.id!==here)
  if(!choices.length)return
  const choice=choices[Math.floor(Math.random()*choices.length)]
  profile.custom[date]=[...history,here,choice.id].filter((id,i,a)=>a.lastIndexOf(id)===i)
 }
 return {categories,library,reader,normalize,shuffle,schedule,next}
})()
