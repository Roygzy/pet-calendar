// Credentials are read by the Node service only.
const poses=['端坐面向镜头','侧身回头','伸懒腰','闭眼小憩','歪头好奇','轻快前行','仰头看星星','开心迎接','探头观察','躺着休息']
export function providers(env){
 const {DASHSCOPE_API_KEY,WORKSPACE_ID,STRIPE_SECRET_KEY,PUBLIC_ORIGIN}=env
 if(!/^sk_live_/.test(STRIPE_SECRET_KEY)||!DASHSCOPE_API_KEY||!/^[a-zA-Z0-9-]+$/.test(WORKSPACE_ID||'')||
    !PUBLIC_ORIGIN?.startsWith('https://')||new URL(PUBLIC_ORIGIN).origin!==PUBLIC_ORIGIN)throw Error('Check production settings / 请检查生产配置')
 async function stripe(path,form){
  const res=await fetch('https://api.stripe.com/v1/checkout/sessions'+path,{
   method:form?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(20000),
   headers:{Authorization:'Bearer '+STRIPE_SECRET_KEY,...(form?{'Idempotency-Key':form.client_reference_id}:{})},
   body:form?new URLSearchParams(form):undefined
  })
  if(!res.ok)throw Error('checkout')
  return res.json()
 }
 return {
  create:(ref,fen,en)=>stripe('',{
   mode:'payment',client_reference_id:ref,locale:en?'en':'zh',
   'adaptive_pricing[enabled]':'false',
   'line_items[0][price_data][currency]':'cny',
   'line_items[0][price_data][unit_amount]':String(fen),
   'line_items[0][price_data][product_data][name]':en?'Pet Calendar 2027 · 10 AI portraits':'爱宠日历 2027 · 10 张 AI 插画',
   'line_items[0][quantity]':'1',
   success_url:PUBLIC_ORIGIN+'/return?paid=1',cancel_url:PUBLIC_ORIGIN+'/return'
  }),
  status:sid=>stripe('/'+encodeURIComponent(sid)),
  async render(images,i){
   // First pose uses all reference views. The rest use that portrait and one real view.
   const content=[...images.map(image=>({image})),{text:'画面中只出现一只参考图中的宠物。保持物种、花纹、颜色、眼睛及耳朵特征，动作适合该物种。写实可爱的水彩绘本插图，细节自然明亮，纯白背景，全身居中，四周留白，无文字或边框。动作：'+poses[i]}]
   const res=await fetch('https://'+WORKSPACE_ID+'.cn-beijing.maas.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(150000),
    headers:{Authorization:'Bearer '+DASHSCOPE_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({model:'qwen-image-2.0-2026-03-03',input:{messages:[{role:'user',content}]},parameters:{n:1,size:'1024*1024',prompt_extend:false,watermark:false}})
   })
   if(!res.ok)throw Error('model')
   const out=await res.json()
   const link=new URL(out.output.choices[0].message.content.find(x=>x.image).image)
   if(link.protocol!=='https:'||link.port||!link.hostname.endsWith('.aliyuncs.com'))throw Error('host')
   const r=await fetch(link,{redirect:'error',signal:AbortSignal.timeout(45000)})
   if(!r.ok)throw Error('download')
   const chunks=[];let length=0
   for await(const part of r.body){
    length+=part.length
    if(length>8*1024*1024)throw Error('size')
    chunks.push(part)
   }
   const b=Buffer.concat(chunks)
   const type=b[0]===137&&b.toString('ascii',1,4)==='PNG'?'png':b[0]===255&&b[1]===216?'jpeg':null
   if(!type)throw Error('format')
   return 'data:image/'+type+';base64,'+b.toString('base64')
  }
 }
}
