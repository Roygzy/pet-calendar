// Pip, the chestnut puppy. Vector drawing in a 512-unit coordinate system.
// Render daily drawings, app icons and three 16-frame reactions from the same rig.
function portrait(day, pixels = 384, frame = -1, icon = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = pixels
  const c = canvas.getContext('2d', {alpha: false})
  c.scale(pixels / 512, pixels / 512)
  const pi = Math.PI, sin = Math.sin, cos = Math.cos
  const gold = '#ffb03d', ink = '#4e2a27', line = '#a64e27', white = '#fff9eb'
  const palette = ['#df4838','#298580','#5077aa','#dc6c85','#8664a3','#409a70','#d1682f','#b9435c']
  const accent = palette[day % palette.length]
  const phase = 2*pi*((frame+16)%16)/16
  const joint = Math.floor(frame/16)
  function group(x,y,angle,scale,body) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale); body(); c.restore()
  }
  function fill(p,color,border,width=5){
    c.fillStyle=color; c.fill(p)
    if(border){c.strokeStyle=border; c.lineWidth=width; c.stroke(p)}
  }
  function path(d,...colors){fill(new Path2D(d),...colors)}
  function curve(d,color=ink,width=6){
    c.strokeStyle=color; c.lineWidth=width; c.stroke(new Path2D(d))
  }
  function oval(x,y,w,h,col,border,rot=0,sw=4){
    const p=new Path2D(); p.ellipse(x,y,w,h,rot,0,2*pi); fill(p,col,border,sw)
  }
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function flower(x,y,size,color,turn) {
    group(x,y,turn,size,()=>{
      for(let n=0;n<5;n++)group(0,0,n*2*pi/5,1,()=>oval(0,-12,9,12,color))
      oval(0,0,7,7,gold)
    })
  }
  function sparkle(x,y,size,color){
    group(x,y,0,size,()=>path('M0 -24 Q3 -4 19 0 Q3 3 0 24 Q-3 3 -19 0 Q-3 -4 0 -24',color))
  }
  c.lineCap=c.lineJoin='round'
  c.fillStyle=icon?gradient(0,512,'#ffe8aa','#ffac62'):'#ffffff'
  c.fillRect(0,0,512,512)
  if(!icon) {
    oval(257,454,141,16,'#f6e4cf')
    const x = 440+16*sin(day*.62), y=80+28*cos(day*.96)
    if(day%3===0)flower(x,y,1.1,accent,day*.37)
    else sparkle(x,y,1.25,gold)
    sparkle(65,267+42*sin(day*.71),.79,accent)
    sparkle(90+11*cos(day),93+15*sin(day),.65,gold)
    oval(451,231+49*sin(day*.45),6,6,gold)
  }
  if(icon){ c.translate(256,272); c.scale(1.22,1.22); c.translate(-256,-205) }
  const bob=joint===1?-Math.sin(phase/2)*40:joint===0?9*sin(phase):5*sin(day*.71)
  group(256,0,0,1,()=>{
    if(day%2)c.scale(-1,1)
    c.translate(-256,bob)
    // Plumed tail, haunches and fluffy chest
    group(346,393,frame<0?.18*sin(day):.21*sin(phase*2),1,()=>{
      path('M-10 7 Q70 30 101 -38 Q123 -92 80 -109 L83 -123 Q62 -120 56 -111 Q8 -127 13 -87 Q9 -68 36 -59 Q62 -66 50 -42 L0 -34Z',gradient(-112,118,'#fff0ca','#f8a244','#cf692e'),line)
      curve('M49 -44 Q86 -85 44 -87','#fff6d9',10)
    })
    oval(256,355,118,86,'#e38a3d',line)
    for(const side of [-1,1]) {
      group(256,0,0,1,()=>{
        c.scale(side,1)
        oval(92,410,45,37,'#eea24e',line)
        oval(93,423,42,26,white,line)
        curve('M81 435 L82 445 M99 434 L100 446',line,3)
      })
    }
    path('M154 300 Q131 366 168 386 L165 402 L188 399 Q235 447 297 405 L325 411 L322 398 Q377 359 355 300Z',gradient(330,89,'#f6c386',white),line)
    // Seasonal neckerchief or bow
    path('M150 286 Q256 361 360 286 Q376 318 352 333 L257 386 L164 337 Q134 326 150 286',accent,line)
    curve('M172 326 L257 371 L343 323','#ffffff90',4)
    if(day%4===2) {
      path('M256 342 Q187 286 201 363 Q205 382 256 342 Q317 390 311 333 Q308 308 256 342',accent,ink,4)
      oval(256,346,13,13,gold,ink)
    } else flower(257,344,.68,white,.25)
    for(const side of [-1,1]){
      const lift=side===1?(frame<0?(day%5===0?2.20:.11+.18*sin(day*1.7)):joint===2?1.18+.37*sin(3*phase):.16):.05
      group(256+57*side,365,-lift,1,()=>{
        path('M-33 17 Q-38 81 -19 87 Q13 101 31 78 Q39 54 32 10',gradient(9,71,'#eba14a',white),line)
        oval(1,69,33,26,white,line)
        if(lift>1) {
          oval(0,62,12,8,'#f39183')
          for(const k of [-1,0,1])oval(k*15,75-3*k*k,5,5,'#f39183')
        }else curve('M-12 83 L-13 91 M6 83 L7 92',line,3)
      })
    }
    const tilt=frame<0?.19*sin(day*2.4):(joint===0?.23:joint===1?.12:.32)*sin(phase)
    group(256,202,tilt,1,()=>{
      const fur=gradient(-135,233,'#ffcc73','#f29940','#ffe1a3')
      for(const side of [-1,1])group(0,0,0,1,()=>{
        c.scale(side,1)
        group(97,-85,.08*cos(day*.28)+(frame<0?0:.15*sin(phase*2)),1,()=>{
          path('M-69 12 Q-3 -91 29 -76 Q51 -62 43 29 L8 68Z',fur,line,6)
          path('M-29 0 Q-2 -52 19 -53 Q32 -30 26 18Z','#d87150')
          path('M-14 -7 Q14 -35 17 -34 L14 15Z','#ffad8d')
        })
      })
      path('M-147 -21 Q-142 -85 -58 -109 L-77 -119 Q-50 -126 -25 -121 Q-28 -136 12 -142 L6 -131 Q34 -136 55 -124 L41 -114 Q131 -95 147 -24 L166 -33 L157 -3 Q191 25 181 49 L166 44 L174 67 Q161 85 130 85 L139 98 Q94 129 65 123 L71 132 Q35 142 8 136 L-3 144 Q-52 147 -85 123 L-105 127 L-107 114 Q-151 104 -157 77 L-170 81 L-168 57 L-185 62 Q-191 34 -161 1 L-172 -30Z',fur,line,6)
      path('M-141 18 Q-96 40 -59 25 Q-21 -10 -9 -74 Q11 -53 15 -33 Q38 13 74 26 Q110 38 148 12 Q143 39 127 44 L151 49 Q122 88 92 82 L104 94 Q79 120 51 113 L53 123 Q0 134 -26 122 L-44 128 Q-79 123 -91 102 L-114 105 L-110 89 Q-155 73 -153 41 L-127 47Z',gradient(0,110,'#fff4da',white))
      for(const side of [-1,1])group(0,0,0,1,()=>{
        c.scale(side,1)
        oval(104,36,23,12,'#fa9b79',null,-.18)
        oval(75,-48,17,7,'#ffedc3',null,.24)
        const shut=frame<0?(day%9===5 || day%11===7&&side===1):joint===2||joint===0&&sin(phase)>.05
        if(shut)curve('M41 12 Q63 -16 86 8',ink,9)
        else{
          oval(64,0,24,30,ink)
          oval(64,3,20,24,'#87523a')
          oval(61,-3,19,23,'#2f2121')
          oval(55,-12,8,9,'white')
          oval(71,9,4,4,'#ffecbf')
        }
      })
      oval(0,35,15,10,ink)
      oval(-4,32,6,2,'#a9786a')
      if(day%4!==2||frame>=0){
        path('M-29 58 Q-2 70 29 58 Q25 108 -1 108 Q-26 106 -29 58Z',ink)
        path('M-19 87 Q0 70 19 87 Q13 105 0 105 Q-15 105 -19 87','#fc897b')
      }
      curve('M-45 47 Q-32 76 0 50 Q34 76 45 47 M0 38 L0 50',ink,6)
      if(day%4===1)flower(109,-83,1.29,accent,.4)
      if(day%4===3)group(-88,-94,-.39,.95,()=>{
        path('M-41 10 L-20 -49 L-1 -18 L26 -51 L42 10Z','#ffce4b',line,4)
        for(const [x,y] of [[-20,-49],[26,-51],[-1,-18]])oval(x,y,6,6,accent)
      })
    })
  })
  return icon ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg',.89)
}
