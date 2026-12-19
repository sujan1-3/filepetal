// Cache soft, irregular ice clusters at different focal distances. The diffuse
// foreground flakes are large because they're close to the viewer, not larger ice.
const random=(min:number,max:number)=>min+Math.random()*(max-min)
const tau=2*Math.PI

function sprite(focus:number,daylight:boolean){
 const tile=document.createElement('canvas')
 tile.width=tile.height=64
 const ctx=tile.getContext('2d')!
 const halo=ctx.createRadialGradient(32,32,1,32,32,31)
 const tint=daylight?'77,118,172':'242,249,255'
 halo.addColorStop(0,'rgba('+tint+',.96)')
 halo.addColorStop(.35,'rgba('+tint+','+(.83-focus*.14)+')')
 halo.addColorStop(.68,'rgba('+tint+','+(.12+focus*.32)+')')
 halo.addColorStop(1,'rgba('+tint+',0)')
 ctx.fillStyle=halo
 ctx.fillRect(0,0,64,64)
 if(focus>.15){
  ctx.fillStyle=daylight?'#eff8ff':'#fff'
  ctx.globalAlpha=focus
  ctx.beginPath()
  for(let i=0;i<14;i++){
   const angle=tau*i/14,r=random(10,21)
   ctx.lineTo(31+Math.cos(angle)*r,29+Math.sin(angle)*r*.86)
  }
  ctx.closePath()
  ctx.fill()
 }
 return tile
}

function flake(w:number,h:number){
 const z=Math.random()**1.8
 const plane=z<.22?0:z<.69?1:z<.90?2:3
 const speed=(23+z*111)*random(.72,1.24)
 return {
  x:random(0,w),y:random(0,h),z,plane,speed,
  diameter:(2.1+z*5.7+z**9*15)*random(.68,1.32),
  opacity:random(.55,1)*(plane===3 ? .44 : plane===0 ? .75 : 1),
  phase:random(0,tau),spin:random(1.2,3.1),drift:random(5,19)*(z+.45)
 }
}

export function animateSnow(canvas:HTMLCanvasElement,home:boolean){
 const context=canvas.getContext('2d')
 if(!context)return
 const ctx=context
 const hero=home?document.querySelector<HTMLElement>('.hero'):null
 const sprites=[.55,1,.39,.08].map(focus=>[sprite(focus,false),sprite(focus,true)])
 let width=0,height=0,heroBottom=0
 const flakes:ReturnType<typeof flake>[]=[]
 let frame=0,last=0,time=0,step=0
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  heroBottom=hero?hero.getBoundingClientRect().bottom+window.scrollY:0
  if(!w||!h||(w===width&&h===height))return
  const mobile=w<750
  const scale=Math.min(window.devicePixelRatio||1,mobile?1.6:1.5,Math.sqrt(2800000/(w*h)))
  canvas.width=Math.round(w*scale)
  canvas.height=Math.round(h*scale)
  ctx.setTransform(scale,0,0,scale,0,0)
  for(const p of flakes){p.x*=w/width;p.y*=h/height}
  width=w;height=h
  const areaPerFlake=home?(mobile?1020:1280):2900
  const count=Math.min(mobile?310:1020,Math.ceil(w*h/areaPerFlake))
  if(count<flakes.length){
   // Thin all depths evenly when a window shrinks or a phone rotates.
   const stride=flakes.length/count
   for(let i=0;i<count;i++)flakes[i]=flakes[Math.floor((i+.5)*stride)]
   flakes.length=count
  }
  while(flakes.length<count)flakes.push(flake(w,h))
  flakes.sort((a,b)=>a.z-b.z)
 }
 function draw(now:number){
  frame=requestAnimationFrame(draw)
  const horizon=heroBottom-window.scrollY
  const period=1000/(width<750||horizon<=0?30:60)
  if(last&&now-step+.6<period)return
  const dt=last?Math.min((now-last)/1000,.06):0
  step=now-((now-step+.6)%period)+.6
  time+=dt
  last=now
  ctx.clearRect(0,0,width,height)
  // A gust reaches one side of the window before the other. Individual flakes
  // settle, flutter and tumble independently within that shared air current.
  const wind=9+13*Math.sin(time*.48)+7*Math.sin(time*1.07)
  for(const p of flakes){
   const phase=p.phase+time*p.spin
   const gust=16*Math.sin(time*.92-p.x*.004+p.y*.003)
   p.x+=dt*((wind+gust)*(.4+p.z)+p.drift*Math.sin(phase))
   p.y+=dt*p.speed*(1+.12*Math.cos(phase*1.65))
   if(p.y>height+18){p.y=-18;p.x=Math.random()*width}
   if(p.x>width+18)p.x=-18
   if(p.x< -18)p.x=width+18
   const daylight=p.y>=horizon
   // On light pages keep the movement in the margins strongest and leave a
   // much quieter field behind the text. Opaque work panels sit above it.
   const edge=Math.max(0,1-Math.min(p.x,width-p.x)/Math.max(70,(width-1000)/2))
   const d=p.diameter*(.95+.09*Math.cos(phase))
   const alpha=daylight ? .24+.52*edge : 1
   ctx.globalAlpha=Math.min(1,p.opacity*alpha*(.9+.1*Math.sin(phase*1.7)))
   const sx=d*(.84+.14*Math.sin(phase*1.26))
   ctx.drawImage(sprites[p.plane][daylight?1:0],p.x-sx*.5,p.y-d*.5,sx,d)
  }
 }
 function visibility(){
  cancelAnimationFrame(frame)
  last=step=0
  if(!document.hidden)frame=requestAnimationFrame(draw)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 if(hero)observer.observe(hero)
 resize()
 visibility()
 document.addEventListener('visibilitychange',visibility)
 return ()=>{
  cancelAnimationFrame(frame)
  observer.disconnect()
  document.removeEventListener('visibilitychange',visibility)
 }
}
