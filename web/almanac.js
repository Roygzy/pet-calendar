// SPDX-License-Identifier: AGPL-3.0-only
// Gregorian dates in UTC+8. Month starts and solar terms cross-checked against
// https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2027.pdf
const Almanac=(()=>{
 const starts=[108,206,308,407,506,605,704,802,901,930,1029,1128,1228]
 const termDates=[105,120,204,219,306,321,405,420,506,521,606,621,707,723,808,823,908,923,1008,1023,1107,1122,1207,1222]
 const terms='小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至'.split(' ')
 const english='Minor Cold|Major Cold|Start of Spring|Rain Water|Awakening of Insects|Spring Equinox|Qingming|Grain Rain|Start of Summer|Grain Buds|Grain in Ear|Summer Solstice|Minor Heat|Major Heat|Start of Autumn|End of Heat|White Dew|Autumn Equinox|Cold Dew|Frost Descent|Start of Winter|Minor Snow|Major Snow|Winter Solstice'.split('|')
 const lunar={
  1208:['腊八','Laba Festival'],101:['春节','Lunar New Year'],115:['元宵','Lantern Festival'],202:['龙抬头','Dragon Heads-raising Day'],
  505:['端午','Dragon Boat Festival'],707:['七夕','Qixi Festival'],715:['中元','Zhongyuan Festival'],
  815:['中秋','Mid-Autumn Festival'],909:['重阳','Double Ninth Festival']
 }
 const solar={101:['元旦','New Year’s Day'],205:['除夕','Lunar New Year’s Eve'],501:['劳动节','Labour Day'],601:['儿童节','Children’s Day'],910:['教师节','Teachers’ Day'],1001:['国庆节','National Day']}
 const months='正 二 三 四 五 六 七 八 九 十 冬 腊'.split(' ')
 const nums='一二三四五六七八九十'
 const dayName=d=>d===20?'二十':d===30?'三十':'初十廿'[Math.floor((d-1)/10)]+nums[(d-1)%10]
 const ms=86400000
 const monthStart=[Date.UTC(2026,11,9),...starts.map(n=>Date.UTC(2027,Math.trunc(n/100)-1,n%100))]
 function info(d,en=false){
  const stamp=Date.UTC(2027,d.mo-1,d.day),key=d.mo*100+d.day
  let m=monthStart.length-1
  while(m>0&&monthStart[m]>stamp)m--
  const month=(m+10)%12+1,date=1+(stamp-monthStart[m])/ms,idx=termDates.indexOf(key)
  const term=idx<0?'':(en?english:terms)[idx]
  const festival=(lunar[month*100+date]||solar[key]||[])[+en]||''
  const name=en?'Lunar '+month+'/'+date:months[month-1]+'月'+dayName(date)
  const event=[festival,term].filter(Boolean).join(' · ')
  const short=en?(event?'•':month+'/'+date):(festival||term||(date===1?months[month-1]+'月':dayName(date)))
  return {month,date,name,short,term,festival,event,label:[name,event].filter(Boolean).join(' · ')}
 }
 function calendar(list,en=false){
  const compact=n=>new Date(n).toISOString().slice(0,10).replaceAll('-','')
  const rows=['BEGIN:VCALENDAR','PRODID:-//Pet Calendar//Almanac 2027//'+(en?'EN':'ZH'),'VERSION:2.0','CALSCALE:GREGORIAN']
  for(const d of list){
   const a=info(d,en)
   if(!a.event)continue
   const stamp=Date.UTC(2027,d.mo-1,d.day),date=compact(stamp)
   rows.push('BEGIN:VEVENT','UID:almanac-'+date+'@petcalendar.invalid','DTSTAMP:20261224T000000Z',
    'DTSTART;VALUE=DATE:'+date,'DTEND;VALUE=DATE:'+compact(stamp+ms),'SUMMARY:'+a.event,'DESCRIPTION:'+a.name,'END:VEVENT')
  }
  rows.push('END:VCALENDAR','')
  return rows.join('\r\n')
 }
 return {info,calendar}
})()
