// SPDX-License-Identifier: AGPL-3.0-only
'use strict'
$('sourceTitle').textContent=t('源码','Source')
$('sourceNav').setAttribute('aria-label',t('下载源码与查看许可','Download source and read the license'))

function communityFile(){
 const bytes=Uint8Array.from(atob(communitySource.zip),c=>c.charCodeAt(0))
 return new File([bytes],'pet-calendar-'+communitySource.version+'-source.zip',{type:'application/zip'})
}
function communityPanel(){
 $('sheetTitle').textContent=t('源码与许可','Source & license')
 const version=communitySource.version
 inside.innerHTML='<div class="community"><small>Pet Calendar Community · '+esc(version)+'</small>'+
  '<p>'+t('免费下载此版本的客户端、服务端和素材生成工具。无需登录，不含个人照片、手记或订单。','Get the app, server and asset generators for this version. No sign-in required. No personal photos, journal entries or orders are included.')+'</p>'+
  action('getCommunity',t('下载对应源码 ZIP','Download source ZIP'),true)+
  '<div id="remoteSource"></div>'+
  '<p class="detail">© 2026 Pet Calendar contributors · AGPL-3.0-only</p>'+
  '<p>'+t('可按 GNU AGPL 第 3 版使用、修改和分发，包括商业使用。软件按现状提供，在法律允许的范围内不提供担保。','Use, modify and redistribute under GNU AGPL version 3, including commercially. Provided without warranty to the extent permitted by law.')+'</p>'+
  '<p class="detail">'+t('如需其他权利，可另行洽谈商业许可。源码包附商业授权范本、品牌说明和第三方声明。','Separate commercial terms are available by agreement. The ZIP includes a licensing template, brand guidelines and credits.')+'</p>'+
  '<details><summary>'+t('查看 AGPL 第 3 版全文','Read GNU AGPL v3')+'</summary><pre></pre></details></div>'
 inside.querySelector('pre').textContent=communitySource.license
 $('getCommunity').onclick=()=>shareFiles([communityFile()])
 if(serviceBase){
  try{
   const u=new URL('/source.zip',serviceBase)
   if(u.protocol!=='https:'&&!(localServer&&u.origin===location.origin))return
   const a=document.createElement('a')
   a.href=u.href;a.target='_blank';a.rel='noopener noreferrer'
   a.textContent=t('服务端源码','Service source')+' · '+u.host+' ↗'
   $('remoteSource').append(a)
  }catch{}
 }
}
