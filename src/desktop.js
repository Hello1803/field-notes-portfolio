import {deskObjects} from './objects.js'
import {heatHaze} from './heat.js'
import {stationery,details} from './details.js'
import {arms} from './arms.js'
import {study} from './study.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import bookURL from '../book.webp'
import landscape from '../landscape.webp'
import match from '../match.webp'
import detection from '../detection.webp'
import kolam from '../kolam.webp'
import scores from '../scores.webp'

const root=document.querySelector('#desk'), content=document.querySelector('#spread')
const handle=document.querySelector('#lighter')
const pi=Math.PI, clamp=T.MathUtils.clamp
const small=matchMedia('(max-aspect-ratio: 11/10), (max-width: 760px), (pointer: coarse) and (max-height: 550px)')
// The scaled study iframe has a desktop viewport even on phones.
const compact=new URLSearchParams(location.search).get('quality')==='mobile'||matchMedia('(pointer: coarse)').matches
const pageScale=compact?.625:1
const still=matchMedia('(prefers-reduced-motion: reduce)')
const image=async url=>{const i=new Image();i.src=url;await i.decode();return i}
const ctx=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function texture(c){
 const t=new T.CanvasTexture(c.canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?1:4
 return t
}
async function build(){
 const [paper]=await Promise.all([image(bookURL),document.fonts.ready])
 const photos={}
 await Promise.all(Object.entries({landscape,match,detection,kolam,scores}).map(async ([k,v])=>photos[k]=await image(v)))
 const renderer=new T.WebGLRenderer({antialias:!compact,alpha:false})
 renderer.shadowMap.enabled=!compact
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1.65,.1,90)
 cam.position.set(0,-4,26);cam.lookAt(0,0,0)
 const standard=(color,props)=>new T.MeshStandardMaterial({color,envMapIntensity:props?.metalness?1:0,...props})
 function mesh(g,m,x,y,z,parent=scene){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a)
  a.receiveShadow=true
  return a
 }
 function box(w,h,d,r,m,x,y,z,parent){
  return mesh(new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z,parent)
 }
 // Sample the clear walnut above the journal, reflecting each strip at its seam.
 const wood=ctx(1671,30)
 wood.drawImage(paper,0,0,1671,30,0,0,1671,30)
 const grain=texture(wood)
 grain.wrapT=T.MirroredRepeatWrapping
 grain.repeat.y=32
 const walnut=standard(0x856958,{map:grain,roughness:.58})
 box(42,28,.85,.11,walnut,0,0,-.905)
 box(41.7,27.7,.18,.07,standard(0x3c2112),0,0,-1.39)
 const leather=standard(0x54220f,{roughness:.6}),gold=standard(0xb97938,{metalness:.4})
 box(14.1,9.44,.22,.105,leather,0,0,-.35).castShadow=true
 box(13.96,9.29,.055,.026,gold,0,0,-.228)
 box(13.91,9.24,.06,.029,leather,0,0,-.2)
 const layers=[0xdbb180,0xb88a57,0xf2d7ae,0xe6c69c].map(c=>standard(c))
 for(const side of [-1,1]){
  for(let i=0;i<12;i++){
   if(compact&&i!==0&&i!==11)continue
   const slab=box(6.67+Math.sin(i)*.027,8.86+.036*Math.cos(i*7),compact?.14:.027,.012,layers[i%4],side*3.36,0,compact?(i===0?-.108:.042):-.165+i*.024)
   slab.rotation.z=.002*Math.sin(i*4);slab.castShadow=i===11
  }
 }
 const W=6.67,H=8.8,N=72,M=32
 function sheet(side,context){
  const c=context||ctx(1200*pageScale,1584*pageScale)
  c.setTransform(pageScale,0,0,pageScale,0,0)
  c.save()
  if(side>0){c.translate(1200,0);c.scale(-1,1)}
  c.drawImage(paper,193,86,639,770,0,0,1200,1584)
  if(side>0)c.drawImage(paper,193,281,632,255,0,1060,1187,524)
  c.restore()
  const edge=c.createLinearGradient(side>0?0:1200,0,side>0?165:1035,0)
  edge.addColorStop(0,'#35140077');edge.addColorStop(.35,'#5f330f18');edge.addColorStop(1,'#7a410000')
  c.fillStyle=edge;c.fillRect(0,0,1200,1584)
  return c
 }
 // Arc-length integration keeps each strip the same width as the bend travels.
 function bend(g,side,t,lift=0){
  const {widthSegments:N,heightSegments:M}=g.parameters
  const v=g.attributes.position, pulse=Math.sin(pi*t)
  for(let j=0;j<=M;j++){
   let x=0,z=.17+lift
   const row=j/M
   for(let i=0;i<=N;i++){
    const u=i/N, angle=pi*t + pulse*(1.46*(.5-u)+.34*(row-.5)) + (.58*Math.exp(-u*10)-.053)*Math.cos(pi*t)
    if(i){x+=W/N*Math.cos(angle);z+=W/N*Math.sin(angle)}
    const corner=Math.max(0,(u+row-1.82)/.18)
    const round=Math.max(0,Math.abs(row-.5)-.464)/.036
    v.setXYZ(j*(N+1)+(side>0?i:N-i),side*(x-.15*round*round*u**18),H*(.5-row)+pulse*u*u*.16,z+.115*corner**2+.018*Math.sin(row*10+u*4)*u)
   }
  }
  v.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 const flatSheets=[-1,1].map(side=>{
  const g=new T.PlaneGeometry(W,H,N,M);bend(g,side,0)
  return g
 })
 const sheets=flatSheets.map((base,i)=>{
  const g=new T.PlaneGeometry(W,H,compact?72:116,compact?72:124)
  bend(g,i?1:-1,0)
  const page=mesh(g,standard(0xffffff,{map:texture(sheet(i?1:-1)),side:T.DoubleSide}),0,0,0)
  page.castShadow=true
  return page
 })
 // Lacquer fountain pen and turned gold bands.
 const pen=new T.Group();scene.add(pen);const nib=window.deskLayout.pen
 pen.position.set(nib.x,nib.y,-.47+.16*(nib.scale??1));pen.rotation.z=T.MathUtils.degToRad(nib.angle??0);pen.scale.setScalar(nib.scale??1);pen.visible=!nib.hidden
 const barrel=standard(0x121015,{roughness:.23,metalness:.45})
 function lathe(top,bottom,h,y,m){
   const part=mesh(new T.CylinderGeometry(top,bottom,h,40),m,0,y,0,pen);part.castShadow=true
 }
 lathe(.14,.12,3.46,-.53,barrel)
 lathe(.097,.133,.65,1.52,barrel)
 for(const y of [-2.25,.99,1.05,1.2,1.82])lathe(.145,.145,.036,y,gold)
 lathe(.014,.102,.5,2.09,gold)
 const key=new T.DirectionalLight(0xfff4e6,1.65)
 key.position.set(-4,6,12);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:1,far:35})
 key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00035;key.shadow.normalBias=.014
 scene.add(key)
 const fill=new T.HemisphereLight(0xfff6ec,0xcfa885,.7)
  const rim=new T.PointLight(0xabbfdc,5.4,4.3,2)
 rim.position.set(8.65,-4.85,2.45);scene.add(rim)
 const skylight=new T.DirectionalLight(0xbcdcff,0);skylight.position.set(-6,8,9);scene.add(skylight)
 let strikeAt=performance.now()+5200
 const fire=new T.PointLight(0xffc785,20,20,2)
 scene.add(fill,fire)
 // Polished metal with a studio reflection strip.
 const env=ctx(512,256),gradient=env.createLinearGradient(0,0,0,256)
 ;['#34241a','#fff4ca','#3e2115','#c58b49','#fff','#4e3422','#100906'].forEach((c,i)=>gradient.addColorStop(i/6,c))
 env.fillStyle=gradient;env.fillRect(0,0,512,256)
 const reflection=texture(env);reflection.mapping=T.EquirectangularReflectionMapping
 scene.environment=reflection;scene.environmentIntensity=.15
 const brass=standard(0xe19b48,{metalness:.92,roughness:.22})
 const bright=standard(0xffca72,{metalness:.83,roughness:.23})
 const steel=standard(0x8e8173,{metalness:.86,roughness:.32})
 const enamel=standard(0x311a10,{metalness:.54,roughness:.4})
 const black=standard(0x130e0a)
 const lighter=new T.Group();scene.add(lighter)
 lighter.rotation.set(-.10,-.14,.11);lighter.scale.setScalar(.86);const poseArms=await arms(scene,lighter)
 const part=(w,h,d,r,m,x,y,z)=>box(w,h,d,r,m,x,y,z,lighter)
 part(.83,1.26,.34,.075,brass,0,-.18,0).castShadow=true
 part(.745,1.13,.025,.012,bright,0,-.18,.17)
 part(.7,1.085,.025,.012,enamel,0,-.18,.185)
 const ring=(r,t,x,y,z,m=bright)=>mesh(new T.TorusGeometry(r,t,8,48),m,x,y,z,lighter)
 for(let i=0;i<3;i++)ring(.22+i*.021,.006,0,-.18,.204)
 for(let i=0;i<16;i++){
  const a=i*pi/8
  const ray=part(.014,i%2?.11:.19,.015,.006,bright,.114*Math.sin(a),-.18+.114*Math.cos(a),.21)
  ray.rotation.z=-a
 }
 for(const s of [-1,1])for(const k of [-1,1]){
  ring(.038,.009,s*.278,-.18+k*.449,.205)
  part(.32,.009,.012,.004,bright,s*.12,-.18+k*.45,.205)
 }
 const lid=new T.Group();lighter.add(lid);lid.position.set(-.421,.45,0)
 box(.83,.53,.34,.069,brass,.421,.279,0,lid)
 box(.72,.405,.022,.01,enamel,.421,.28,.171,lid)
 box(.65,.34,.023,.011,brass,.421,.28,.183,lid)
 part(.415,.44,.226,.036,steel,.105,.65,0)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const x=-.02+i*.126,y=.53+j*.126
  mesh(new T.CircleGeometry(.039,20),black,x,y,.116,lighter)
  ring(.039,.004,x,y,.118,brass)
 }
 mesh(new T.CylinderGeometry(.117,.117,.155,28),steel,-.227,.685,0,lighter).rotation.x=pi/2
 for(let i=0;i<18;i++){
  const a=i*pi/9
  part(.014,.022,.17,.004,black,-.227+.116*Math.cos(a),.685+.116*Math.sin(a),0).rotation.z=a
 }
 part(.049,.13,.055,.02,black,.096,.9,0)
 const wickLight=new T.PointLight(0xffbe69,1.65,2.8,1.8)
 lighter.add(wickLight);wickLight.position.set(.1,1.1,.59)
 const haze=compact?null:heatHaze(renderer)
 const flame=new T.Group();lighter.add(flame);flame.position.set(.095,.93,0)
 const flameGeo=new T.LatheGeometry([[0,0],[.075,.06],[.097,.15],[.086,.26],[.048,.43],[0,.63]].map(v=>new T.Vector2(...v)),32)
 const tint=[]
 for(let i=0;i<flameGeo.attributes.position.count;i++){
  const y=flameGeo.attributes.position.getY(i)
  tint.push(...new T.Color(y<.05?0x7594ff:y<.18?0xffcf58:y<.45?0xfff4bf:0xff972c).toArray())
 }
 flameGeo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 mesh(flameGeo,new T.MeshBasicMaterial({vertexColors:true}),0,0,0,flame)
 const glow=ctx(256,256),rad=glow.createRadialGradient(128,128,0,128,128,128)
 rad.addColorStop(0,'#fffde3');rad.addColorStop(.17,'#ff9a29bb');rad.addColorStop(.5,'#ff650032');rad.addColorStop(1,'#ff620000')
 glow.fillStyle=rad;glow.fillRect(0,0,256,256)
 const halo=new T.Sprite(new T.SpriteMaterial({map:texture(glow),blending:T.AdditiveBlending,depthWrite:false}))
 halo.scale.set(1.5,2,1);halo.position.set(0,.27,.14);flame.add(halo)

 // Project live text onto both sides of the turning sheet. Keep real DOM
 // controls and selectable text above the resting surfaces.
 function print(side){
  const c=sheet(side),frame=root.getBoundingClientRect()
  const node=content.children[side>0?1:0]
  const sx=1200/(frame.width*W/16),sy=1584/(frame.height*.88)
  c.scale(sx,sy);c.translate(-frame.left-frame.width*(side>0?.5:.5-W/16),-frame.top-frame.height*.06)
  const bounds=node.getBoundingClientRect(),long=node.scrollHeight>node.clientHeight+2
  c.save()
  if(long){
   c.beginPath();c.rect(bounds.left-12,bounds.top,bounds.width+24,bounds.height);c.clip()
  }
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
  let text
  while(text=walker.nextNode()){
   const style=getComputedStyle(text.parentElement)
   c.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
   c.fillStyle=style.color;c.textBaseline='middle'
   const r=document.createRange()
   for(const word of text.data.matchAll(/[^\s-]+-?|-+/g)){
    r.setStart(text,word.index);r.setEnd(text,word.index+word[0].length)
    const p=r.getBoundingClientRect();if(!p.height)continue
    if(text.parentElement.matches('h1,a,button,em')){
     c.save();c.strokeStyle='#952e21';c.lineWidth=Math.max(1,p.height*.032)
     c.beginPath();c.moveTo(p.left,p.bottom);c.lineTo(p.right+2,p.bottom-1);c.stroke();c.restore()
    }
    c.fillText(style.textTransform==='uppercase'?word[0].toUpperCase():word[0],p.left,p.top+p.height*.5)
   }
  }
  const printNode=node.querySelector('.print')
  if(printNode){
    const img=photos[printNode.dataset.photo]
    if(img){
     const p=printNode.getBoundingClientRect()
     const h=p.height,w=Math.min(h*img.width/img.height,p.width)
     c.save();c.translate(p.x+p.width/2,p.y+h/2);c.rotate(-.033)
     c.shadowColor='#31150470';c.shadowBlur=14;c.shadowOffsetY=8
     c.fillStyle='#fffaf1';c.fillRect(-w/2-7,-h/2-7,w+14,h+17)
     c.shadowColor='transparent'
     c.drawImage(img,-w/2,-h/2,w,h)
     for(const side of [-1,1]){
      c.save();c.translate(side*(w*.43),-h*.48);c.rotate(side*.53)
      c.fillStyle='rgba(199,182,146,.88)';c.fillRect(-w*.14,-h*.054,w*.28,h*.108)
      for(let i=0;i<20;i++){
       c.fillStyle=i%2?'#ffffff20':'#5a492811'
       c.fillRect(-w*.14,-h*.054+i*h*.0054,w*.28,h*.004)
      }
      c.restore()
     }
     c.restore()
    }
  }
  c.restore()
  if(long){
   c.setTransform(pageScale,0,0,pageScale,0,0);c.font='bold 32px Georgia';c.textAlign='center';c.fillStyle='#532713'
   c.fillText(node.scrollTop+node.clientHeight<node.scrollHeight-2?'Scroll for more ↓':'Scroll up ↑',600,1530)
  }
  return texture(c)
 }
 let flight=null,room=root.classList.contains('lit')?1:0
 function refresh(){
  if(flight||small.matches)return
  sheets.forEach((sheet,i)=>{
    const old=sheet.material.map
    sheet.material.map=print(i?1:-1)
    old.dispose()
  })
  wake()
 }
 // Roll the free edge over a tilted cylindrical crease. Distance along
 // the paper is preserved through the flat, curved and folded portions.
 function curl(g,side,t,rise,hold){
  const v=g.attributes.position, pulse=Math.sin(Math.PI*t)
  const slope=(.125+rise*.31)*pulse
  const norm=Math.hypot(1,slope)
  const radius=Math.min(.63*pulse,W*t*.43,W*(1-t)*.55)
  const line=W*(1-t)-radius*Math.PI*.5
  const base=flatSheets[side>0?1:0].attributes.position
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const idx=j*(N+1)+(side>0?i:N-i)
   const x=side*base.getX(idx),y=base.getY(idx),z=base.getZ(idx)
   const d=(x-line-slope*(y+H/2))/norm
   let delta=0,up=0
   if(d>0){
    const angle=Math.min(Math.PI,d/Math.max(.00001,radius))
    const tail=Math.max(0,d-Math.PI*radius)
    delta=radius*Math.sin(angle)-tail-d
    up=radius*(1-Math.cos(angle))+tail*.085*pulse
   }
   v.setXYZ(idx,side*(x+delta/norm),y-slope*delta/norm,z+.041+up)
  }
  // Lift enough paper for the lower index pad and flatten the contact patch.
  const at=v.count-1-(side>0?2:N-2)
  const height=v.getZ(at)+.49*hold
  for(let j=M-6;j<=M;j++)for(let i=0;i<=16;i++){
   const id=j*(N+1)+(side>0?N-i:i)
   const radius=Math.hypot((i-2)*W/N,(M-j)*H/M)
   const w=1-T.MathUtils.smoothstep(radius,.28,1.42)
   v.setZ(id,T.MathUtils.lerp(v.getZ(id),height,w*hold))
  }
  v.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 const grips=[-1,1].map(side=>{
  const el=document.createElement('button')
  el.className='corner'
  el.setAttribute('aria-label',side>0?'Drag left to turn to next page':'Drag right to go back')
  el.title=el.getAttribute('aria-label')
  el.style.setProperty('--side',side)
  root.append(el)
  // Roll the printed sheet itself around a diagonal axis, preserving arc length.
  const geometry=sheets[side>0?1:0].geometry
  const v=geometry.attributes.position,original=v.clone()
  let hover=false,last=-1
  function fold(active){
   const curl=active?(hover?1.25:1):0
   if(curl===last)return
   last=curl
   const radius=.118
   for(let i=v.count-18*(geometry.parameters.widthSegments+1);i<v.count;i++){
    const x=side*original.getX(i),y=original.getY(i),z=original.getZ(i)
    const d=Math.max(0,(x-W-y-H/2+.84*curl)*Math.SQRT1_2)
    const angle=Math.min(d/radius,2.72)
    const tail=d-angle*radius
    const inset=(d-radius*Math.sin(angle)-tail*Math.cos(angle))*Math.SQRT1_2
    v.setXYZ(i,side*(x-inset),y+inset,z+radius*(1-Math.cos(angle))+tail*Math.sin(angle)-.11*Math.min(1,d/.5))
   }
   v.needsUpdate=true
   geometry.computeVertexNormals()
  }
  function lift(on){hover=on;wake()}
  el.onpointerenter=()=>lift(true)
  el.onpointerleave=()=>lift(false)
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0||pullStart!==null||flight||drag||!window.beginLeaf(side))return
   e.preventDefault()
   el.setPointerCapture(e.pointerId)
   const r=root.getBoundingClientRect()
   const edge=new T.Vector3(W,-H/2,.3).project(cam)
   flight.grab={id:e.pointerId,x:e.clientX,y:e.clientY,width:r.width*(edge.x-new T.Vector3(-W,-H/2,.3).project(cam).x)/2,height:r.height}
   flight.t=.023
   targetX=panX;targetY=panY
   root.classList.add('pulling')
   wake()
  })
  el.addEventListener('pointermove',e=>{
   const grab=flight?.grab
   if(!grab||grab.id!==e.pointerId)return
   const distance=(grab.x-e.clientX)*side
   flight.t=clamp(distance/grab.width+.023,0,1)
   flight.rise=clamp((grab.y-e.clientY)/grab.height*2,-.25,.85)
   wake()
  })
  function release(e){
   if(!flight?.grab||flight.grab.id!==e.pointerId)return
   const commit=e.type==='pointerup'&&flight.t>=.4
   flight.from=flight.t;flight.to=commit?1:0
   flight.duration=still.matches?1:220+Math.abs(flight.to-flight.from)*550
   flight.start=0;flight.grab=null
   root.classList.remove('pulling')
   wake()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,release)
  el.onclick=e=>{if(!e.detail)document.querySelector(side>0?'#next':'#prev').click()}
  return {side,el,fold}
 })
 function locateGrips(){
  for(const {side,el,fold} of grips){
   el.hidden=!flight&&side<0&&document.querySelector('#prev').hidden
   fold(!flight&&!el.hidden)
   const pos=new T.Vector3(side*(W-.48),-H/2+.49,.27).project(cam)
   el.style.left=(pos.x+1)*50+'%';el.style.top=(1-pos.y)*50+'%'
  }
 }

 function flip(side,update,finish){
  root.classList.add("turning")
  window.foley?.("paper")
  const target=sheets[side>0?1:0]
  const front=target.material.map
  update()
  const back=print(-side)
  back.repeat.x=-1;back.offset.x=1
  target.material.map=print(side)
  
  const g=new T.PlaneGeometry(W,H,N,M)
  const a=mesh(g,standard(0xffffff,{map:front}),0,0,0)
  const b=mesh(g,standard(0xffffff,{map:back,side:T.BackSide}),0,0,0)
  a.castShadow=b.castShadow=true
  flight={side,g,created:performance.now(),start:0,t:0,from:0,to:1,duration:975,rise:0,done(){
   
   for(const s of content.children)s.style.visibility=''
   scene.remove(a,b);g.dispose();a.material.dispose();b.material.dispose()
   front.dispose();back.dispose();const commit=flight.to===1&&!flight.grab;flight=null;root.classList.remove("pulling","turning");finish(commit);refresh()
  }}
  wake()
 }
  const studyRoom=await study({scene,mesh,box,standard,lighter,brass,bright,black})
 deskObjects(scene,mesh,box,standard,photos)
 const physical=stationery(scene,root,mesh,standard)
 const atmosphere=details(scene,mesh,standard)
 const focus=document.querySelector('#focusBook')
 const pocket=document.querySelector('#pocket')
 const lampButton=document.querySelector('#lamp')
 let pullStart=null,switched=false
 const pullButton={click(){
  if(flight||pullStart!==null)return
  if(still.matches){lampButton.click();return}
  pullStart=performance.now();switched=false;wake()
 }}
 const ray=new T.Raycaster(),pointer=new T.Vector2()
 const table=new T.Plane(new T.Vector3(0,0,1),-.28)
 const vec=new T.Vector3()
 let targetX=0,targetY=0,panX=0,panY=0,zoom=0,reading=false,previous=0,transition=0
 function aim(e){
  const r=root.getBoundingClientRect()
  pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)
  ray.setFromCamera(pointer,cam)
 }
 function hit(e){
  aim(e)
  const action=physical(ray);if(action)return {click:action}
  if(ray.ray.intersectsSphere(new T.Sphere(new T.Vector3(7.32,1.39,.55),.34)))return pullButton
  if(ray.intersectObject(studyRoom.lamp,true).length || ray.ray.intersectsSphere(new T.Sphere(new T.Vector3(7.41,2.99,2.52),1.04)))return pullButton
  if(studyRoom.pad.visible&&ray.intersectObject(studyRoom.pad,true).length)return pocket
  if(!ray.ray.intersectPlane(table,vec))return
  const x=(vec.x/16+.5)*root.clientWidth,y=(.5-vec.y/10)*root.clientHeight
  const r=root.getBoundingClientRect()
  for(const el of content.querySelectorAll('button,a')){
   const b=el.getBoundingClientRect()
   if(x>=b.left-r.left-6&&x<=b.right-r.left+6&&y>=b.top-r.top-10&&y<=b.bottom-r.top+10)return el
  }
 }
 // Relative mouse look. No hover steering and no reset on pointer leave.
 let lookId=null
 const reset=document.querySelector('#centerView')
 function recenter(){
  targetX=targetY=0;wake()
 }
 reset.onclick=recenter
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.querySelector('dialog[open]'))recenter()
 })
 root.addEventListener('contextmenu',e=>{
  if(root.classList.contains('world')&&!e.target.closest('a'))e.preventDefault()
 })
 root.addEventListener('pointerdown',e=>{
  if(e.button!==2||flight||drag||!root.classList.contains('world'))return
  e.preventDefault()
  lookId=e.pointerId;root.setPointerCapture(lookId)
  root.style.cursor='grabbing'
 })
 function releaseLook(e){
  if(e.pointerId!==lookId)return
  lookId=null;root.style.cursor='default'
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,releaseLook)
 root.addEventListener('pointermove',e=>{
  if(small.matches||drag||flight||!root.classList.contains('world'))return
  if(e.pointerId===lookId){
   targetX=clamp(targetX+e.movementX*2.8/root.clientWidth,-1,1)
   targetY=clamp(targetY-e.movementY*3/root.clientHeight,-1,1)
   wake();return
  }
  if(e.target===root||e.target===canvas)root.style.cursor=hit(e)?'pointer':'default'
 })
 root.addEventListener('click',e=>{
  if((e.target===root||e.target===canvas)&&!small.matches)hit(e)?.click()
 })
 focus.onclick=()=>{
  reading=!reading
  focus.textContent=reading?'Ambient light':'Reading light'
  focus.setAttribute('aria-pressed',reading)
  wake()
 }
 function camera(dt){
  const factor=still.matches||lookId!==null?1:(drag||flight?0:1-Math.exp(-dt/65))
  panX+=(targetX-panX)*factor;panY+=(targetY-panY)*factor;zoom+=(+reading-zoom)*factor
  const ax=panX,ay=panY
  const aspect=root.clientWidth/root.clientHeight
  cam.aspect=aspect
  // The eye never orbits. Aim with local yaw and pitch, then change lens angle.
  const look=Math.max(Math.abs(ax),Math.abs(ay))
  const wide=T.MathUtils.smoothstep(look,.19,.94)
  cam.fov=34.45+wide*5.05
  cam.position.set(0,-.48,19.45*Math.max(1,1.52/aspect))
  cam.rotation.set(ay*.155,-ax*.226,0,'YXZ')
  const label=look>.005?'Center view':'Right-drag to look';if(reset.textContent!==label)reset.textContent=label
  cam.updateProjectionMatrix();cam.updateMatrixWorld();locateGrips()
  return Math.abs(+reading-zoom)+Math.abs(targetX-panX)+Math.abs(targetY-panY)>.002
 }
 function positionLighter(){
  const withdraw=room*room*(3-2*room)
  const u=x*2-1
  const depth=8.55,halfHeight=depth*Math.tan(cam.fov*pi/360)
  // Keep the held object in the foreground even as the desk falls away.
  const edge=T.MathUtils.smoothstep(Math.abs(u),.73,1)
  const across=T.MathUtils.smoothstep(Math.max(0,-Math.sign(u)*panX),.02,.52)
  const ndcX=.81*u,ndcY=-.89+(.59-.17*Math.max(0,-u))*edge*(1-across)-.14*edge*across-1.5*withdraw
  lighter.position.set(ndcX*halfHeight*cam.aspect,ndcY*halfHeight,-depth)
  lighter.position.applyMatrix4(cam.matrixWorld)
  lighter.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(
   new T.Euler(-.11,-.12,.36-.035*u+.33*withdraw)))
  lighter.scale.setScalar(.86*cam.fov/33.8)
  const pos=lighter.position.clone().project(cam)
  handle.style.left=((pos.x+1)*50-5)+'%'
  handle.style.top=((1-pos.y)*50-16)+'%'
  handle.hidden=room>.92
 }

 let pending=0,last=0,x=.01,drag=null,moved=false
 function place(){wake()}
 function move(e){
  const r=root.getBoundingClientRect()
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>4)moved=true;else if(!moved)return
  // Horizontal motion only. Keep the grab offset so the flame never jumps.
  x=clamp(drag.u+dx/(r.width*.81),0,1)
  place()
 }
 handle.onpointerdown=e=>{
  if(e.button!==0||small.matches||flight)return
  moved=false;drag={x:e.clientX,y:e.clientY,u:x}
  targetX=panX;targetY=panY;handle.setPointerCapture(e.pointerId);place()
 }
 handle.onpointermove=e=>{if(drag)move(e)}
 handle.onlostpointercapture=()=>{drag=null;place()}
 handle.addEventListener('click',e=>{if(moved&&e.detail){e.stopImmediatePropagation();moved=false}},true)
 handle.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.stopPropagation();e.preventDefault()
  x=clamp(x+(['ArrowRight','ArrowUp'].includes(e.key)?.05:-.05),0,1);place()
 }
 handle.ondblclick=()=>{x=.01;place()}
 function wake(){if(!pending&&!small.matches)pending=requestAnimationFrame(draw)}
 function draw(now){
  pending=0
  if(small.matches)return
  const dt=Math.min(90,now-previous||16);previous=now
  const moving=camera(dt)
  const pullTime=pullStart===null?-1:(now-pullStart)/1660
  const smooth=T.MathUtils.smoothstep
  const reach=pullTime<0?0:smooth(pullTime,0,.29)*(1-smooth(pullTime,.76,1))
  const close=pullTime<0?0:smooth(pullTime,.24,.39)*(1-smooth(pullTime,.68,.78))
  const tug=pullTime<0?0:smooth(pullTime,.4,.56)*(1-smooth(pullTime,.57,.68))
  if(pullTime>=.55&&!switched){lampButton.click();switched=true}
  if(pullTime>=1)pullStart=null
  const elapsed=now-strikeAt
  const lightning=still.matches||elapsed<0?0:Math.exp(-elapsed/225)*.85+.48*Math.exp(-Math.abs(elapsed-280)/130)
  if(elapsed>1450)strikeAt=now+10500+Math.random()*15500
  skylight.intensity=lightning*1.42
  const on=+root.classList.contains('lit')
  room=still.matches?on:room+clamp(on-room,-dt/1250,dt/1250)
  const flash=room>.62&&room<.94&&Math.sin(room*75)<0?.09:1
  const power=clamp((room-.48)*2,0,1)*flash
  studyRoom.update(power,Math.min(1,Math.hypot(panX,panY))*(1-zoom),tug,lightning)
  positionLighter()
  if(Math.abs(room-on)<.005)room=on
  if(flight){
   let done=false
   if(!flight.grab){
    if(!flight.start)flight.start=Math.max(now,flight.created+(still.matches?0:240))
    const t=clamp((now-flight.start)/flight.duration,0,1)
    flight.t=T.MathUtils.lerp(flight.from,flight.to,t*t*(3-2*t))
    done=t===1
   }
   const age=now-flight.created
   const left=flight.grab?Infinity:flight.start+flight.duration-now
   flight.reach=still.matches?1:smooth(age,0,175)
   flight.hold=still.matches?1:smooth(age,90,240)*smooth(left,10,125)
   curl(flight.g,flight.side,flight.t,flight.rise,flight.hold)
   if(done){flight.done();locateGrips()}
  }
  atmosphere(now,power,Math.hypot(panX,panY),still.matches,flight)
  if(!still.matches&&!drag){lighter.position.y+=Math.sin(now*.0017)*.024;lighter.rotation.z+=.009*Math.sin(now*.0015)}
  const f=still.matches?0:Math.sin(now*.014)+.5*Math.sin(now*.027)
  lid.rotation.z=1.69*(1-room)
  flame.visible=room<.25;wickLight.visible=flame.visible
  flame.scale.y=1+.055*f;flame.rotation.z=.085*f-.36+.035*(x*2-1)
  flame.getWorldPosition(fire.position);fire.position.z-=5.3;fire.position.y+=.15
  fire.intensity=(69+f*1.1)*clamp(1-room*4,0,1)
  scene.environmentIntensity=.06+room*.56
  key.intensity=.055+power*.96
  fill.intensity=.55+zoom*1.08+power*.72
  const reaching=poseArms(flight,dt,still.matches,now,reach,studyRoom.knobWorld,close)
  renderer.render(scene,cam)
  root.classList.remove('starting')
  if(haze&&flame.visible&&!still.matches)haze(cam,flame,now)
  if(pullStart!==null||lightning>.015||reaching||moving||(flight&&!flight.grab)||room!==on||drag)wake()
  else if(!still.matches&&!document.hidden){clearTimeout(last);last=setTimeout(wake,compact?(room?350:140):(room?110:55))}
 }
 function resize(){
  canvas.hidden=small.matches;if(small.matches){root.classList.remove("starting");handle.hidden=false;flight?.done();root.classList.remove('world');return}
  renderer.setPixelRatio(compact?.8:Math.min(devicePixelRatio,1.6,Math.sqrt(3600000/Math.max(1,root.clientWidth*root.clientHeight))))
  renderer.setSize(root.clientWidth,root.clientHeight,false)
  root.classList.add('world');refresh();place()
 }
 root.addEventListener('wheel',e=>{
  if(small.matches||flight||e.ctrlKey||!root.classList.contains('world'))return
  aim(e)
  if(!ray.ray.intersectPlane(table,vec))return
  const page=content.children[vec.x>0?1:0]
  if(page.scrollHeight>page.clientHeight+2){
   e.preventDefault()
   page.scrollTop+=e.deltaY*(e.deltaMode===1?18:1)
  }
 },{passive:false})
 content.addEventListener('scroll',refresh,true)
 const canvas=renderer.domElement
 canvas.id='scene';canvas.setAttribute('aria-hidden','true')
 root.insertBefore(canvas,content)
 canvas.addEventListener('webglcontextlost',()=>{flight?.done();root.classList.remove('world');window.journal3D=null})
 canvas.addEventListener('webglcontextrestored',()=>{window.journal3D={flip,wake,refresh};resize()})
 handle.title='Drag along the bottom edge · Click to switch light · Double-click to reset'
 handle.setAttribute('aria-label','Drag lighter horizontally or use arrow keys to move it. Click to switch light.')
 window.journal3D={flip,wake,refresh}
 new ResizeObserver(resize).observe(root)
 document.addEventListener('visibilitychange',wake)
 small.addEventListener('change',resize)
 resize()
}
build().catch(e=>{root.classList.remove('starting');console.warn('Using flat notebook',e)})












