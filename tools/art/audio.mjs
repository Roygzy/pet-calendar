// Original melody and gesture cues. No recordings or third-party instruments.
import {writeFileSync} from 'node:fs'
const hz=16000
const sounds={}
function render(name,seconds,notes){
 const size=Math.round(hz*seconds), mix=new Float32Array(size)
 for(const [start,key,level,duration] of notes){
  const rate=2*Math.PI*440*Math.pow(2,(key-69)/12)
  for(let i=0;i<duration*hz;i++){
   const t=i/hz,env=Math.min(1,t*100)*Math.exp(-5*t/duration)*Math.min(1,(duration-t)*14)
   const sound=Math.sin(rate*t)+.19*Math.sin(2.003*rate*t)+.08*Math.sin(3.001*rate*t)
   mix[(Math.round(start*hz)+i)%size]+=env*level*sound
  }
 }
 const wav=Buffer.alloc(44+2*size)
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
 wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22)
 wav.writeUInt32LE(hz,24); wav.writeUInt32LE(hz*2,28); wav.writeUInt16LE(2,32)
 wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(2*size,40)
 mix.forEach((v,i)=>wav.writeInt16LE(Math.round(Math.tanh(v)*31000),44+2*i))
 sounds[name+'.wav']=wav.toString('base64')
}
const chords=[[48,55,64],[45,52,60],[41,48,57],[43,50,59],[48,55,64],[40,47,55],[41,48,57],[43,50,59]]
const tune=[[76,79,81],[79,76,72],[74,76,72],[71,67,69],[72,76,79],[83,79,76],[81,76,74],[72,71,67]]
const notes=[]
for(let bar=0;bar<8;bar++){
 const s=bar*3
 chords[bar].forEach((key,i)=>notes.push([s+.30*i,key,.14,2.9]))
 tune[bar].forEach((key,i)=>notes.push([s+[0,1.13,1.5][i],key,.22,2.1]))
 notes.push([s+2.25,chords[bar][1]+12,.098,1.8])
}
render('garden',24,notes)
for(let i=0;i<3;i++){
 const a=69+[0,3,5][i]
 render('palm'+i,.8,[[0,a,.4,.65],[.115,a+7,.28,.65]])
 render('flick'+i,.54,[[0,a+7,.5,.24],[.115,a+12,.45,.39]])
 render('scratch'+i,.72,[[0,a+3,.25,.35],[.13,a,.28,.37],[.22,a+7,.2,.47]])
}
writeFileSync('web/media/audio.js','const sounds='+JSON.stringify(sounds)+'\n')

