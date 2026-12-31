const $ = s => document.querySelector(s)
const desk = $('#desk'), spread = $('#spread'), dialog = $('dialog')
const mobile = matchMedia('(max-aspect-ratio: 11/10), (max-width: 760px), (pointer: coarse) and (max-height: 550px)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const num = n => String(n).padStart(2,'0')
const link = (label,url) => url ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : ''
const jump = (label,i) => `<button data-page="${i}">${label}</button>`
const block = (label,body) => `<div><b>${label}</b><p>${body}</p></div>`
const photo=(key,label)=>key?`<button class="print" data-photo="${key}" aria-label="Enlarge ${label}"><img src="${key}.webp" alt="${label}"></button><small>${label}</small>`:''
const extra=(label,value)=>value?block(label,value):''
const listing=(p,i)=>jump(num(i+1)+'  '+p.title+' →',i+4)+'<p class="tools">'+p.tools+'</p>'
const pages=journalPages()
for(const page of pages){
 const notes=pageNotes[page[0]]
 if(!notes)continue
 page[1]+=(notes.left||[]).map(pair=>block(...pair)).join('')
 page[2]+=(notes.right||[]).map(pair=>block(...pair)).join('')
}
pages[pages.length-1][2]+=`<small class="model-credit">Gloves and sleeves adapted from <a href="https://sketchfab.com/3d-models/ak-74m-animations-blender-effd52406532433eaac9454740572c57" target="_blank" rel="noopener">AK-74M Animations (BLENDER)</a> by LokitoBlu · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></small>`
let current=0, turning=false, start
$('#chapters').innerHTML = pages.map(([name],i)=>jump(num(i+1)+'   '+name,i)).join('')
function render(){
  const [title,left,right,foot='',label] = pages[current]
  spread.className = current===0?'home':current===3?'list':''
  spread.innerHTML = `<section><header>${label||'Field notes / '+num(current+1)}</header>${left}<footer>${foot}</footer></section><section>${right}</section>`
  spread.scrollTop=0
  $('#prev').hidden = !current
  $('#next').textContent = current===pages.length-1?'Home ↺':mobile.matches?'Swipe up ↑':'Next →'
  if(parent!==window&&location.hash.startsWith('#page-'))parent.postMessage({atPage:current},'*')
  document.title = profile.name+' — '+title
}
function go(n){
  if(turning||n<0||n>=pages.length||n===current)return
  const forward=n>current, phone=mobile.matches
  if(!phone && window.journal3D && desk.classList.contains('world')){
    const update=()=>{current=n;render()}
    if(reduced.matches){update();window.journal3D.refresh();return}
    turning=true
    window.journal3D.flip(forward?1:-1,update,()=>{turning=false})
    return
  }
  if(phone && !reduced.matches){
    notebookTurn(n).finish(true)
    return
  }
  const old = spread.cloneNode(true)
  old.removeAttribute('id')
  old.classList.add('copy')
  old.inert=true
  current=n
  render()
  if(reduced.matches)return
  turning=true
  const leaf=document.createElement('div')
  leaf.className='leaf '+(forward?'forward':'reverse')
  leaf.append(old)
  desk.insertBefore(leaf,$('#shade'))
  const rotation='rotateY'
  const end=forward?-166:166
  const frames=[0,.4,1].map(t=>({transform:`perspective(1700px) ${rotation}(${end*t}deg)`,filter:`brightness(${1-t*.5})`,opacity:t===1?0:1}))
  leaf.animate(frames,{duration:570,easing:'ease-in-out'}).onfinish=()=>{
    leaf.remove()
    turning=false
  }
}
const advance=()=>go((current+1)%pages.length)
$('#next').onclick=advance
$('#prev').onclick=()=>go(current-1)
$('#index').onclick=()=>dialog.showModal()
$('#close').onclick=()=>dialog.close()
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-page]')
  if(target){dialog.close();go(+target.dataset.page)}
  if(e.target===dialog)dialog.close()
})
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(e.key==='ArrowRight')advance()
  if(e.key==='ArrowLeft')go(current-1)
  if(e.key==='Home')go(0)
})
desk.addEventListener('touchstart',e=>{
  if(e.target.closest('nav')||e.target.id==='lighter'||e.target.classList.contains('corner')){start=null;return}
  start={y:e.touches[0].clientY,x:e.touches[0].clientX,top:spread.scrollTop,bottom:spread.scrollHeight-spread.clientHeight-spread.scrollTop}
},{passive:true})
desk.addEventListener('touchend',e=>{
  if(!start)return
  const t=e.changedTouches[0],dy=start.y-t.clientY,dx=start.x-t.clientX
  if(mobile.matches && Math.abs(dy)>Math.max(55,Math.abs(dx))){
    if(dy>0&&start.bottom<2)advance()
    if(dy<0&&start.top<2)go(current-1)
  }else if(Math.abs(dx)>Math.max(60,Math.abs(dy)))dx>0?advance():go(current-1)
  start=null
},{passive:true})
function light(on){
  window.foley?.('click');desk.classList.toggle('lit',on)
  $('#lamp').setAttribute('aria-pressed',on)
  window.journal3D?.wake(); try{localStorage.roomLight=on?'yes':'no'}catch{}
}
try{light(localStorage.roomLight==='yes')}catch{}
$('#lamp').onclick=$('#lighter').onclick=()=>light(!desk.classList.contains('lit'))
desk.onpointermove=e=>{
  if(mobile.matches||reduced.matches||window.journal3D)return
  const r=desk.getBoundingClientRect()
  desk.style.setProperty('--x',100*(e.clientX-r.left)/r.width+'%')
  desk.style.setProperty('--y',100*(e.clientY-r.top)/r.height+'%')
  desk.classList.add('reading')
}
desk.onpointerleave=()=>desk.classList.remove('reading')
mobile.onchange=render
render()

// Optional short sound effects only. No background audio loop.
let audioContext, effectBuffer
const storm=$('#storm')
storm.onclick=()=>{
 if(audioContext){
  audioContext.close();audioContext=null;effectBuffer=null
 }else{
  const ctx=audioContext=new AudioContext()
  effectBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const samples=effectBuffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 storm.textContent=audioContext?'Effects on':'Effects off'
 storm.setAttribute('aria-pressed',!!audioContext)
}
mobile.addEventListener('change',()=>{if(mobile.matches&&audioContext)storm.click()})
function loadDesktop(){
  if(mobile.matches || document.querySelector('#engine'))return
  const script=document.createElement('script')
  script.id='engine'
  script.src='desktop.min.js'
  script.onerror=()=>desk.classList.remove('starting')
  document.head.append(script)
}
if(mobile.matches)desk.classList.remove('starting')
mobile.addEventListener('change',loadDesktop)
loadDesktop()



if(window.parent!==window && !location.hash.startsWith("#page-")){
 const report=()=>window.parent.postMessage(desk.classList.contains('world'),'*')
 new MutationObserver(report).observe(desk,{attributes:true,attributeFilter:['class']})
 setTimeout(report,4500)
}
const phoneDialog=$('#phone')
const embedded=window.parent!==window && location.hash.startsWith('#page-')
const alternate=phoneDialog.querySelector('iframe')
const backButton=$('#return')
function sizeStudy(){
  if(!phoneDialog.classList.contains('study-preview'))return
  const scale=Math.min(innerWidth/1200,(innerHeight-54)/740)
  alternate.style.transform='scale('+scale+')'
  phoneDialog.style.height=740*scale+50+'px'
}
function switchView(){
  if(embedded){parent.postMessage({returnPage:current},'*');return}
  const study=mobile.matches
  phoneDialog.classList.toggle('study-preview',study)
  alternate.removeAttribute('style')
  phoneDialog.style.height=''
  alternate.title=study?'3D study':'Pocket notebook'
  backButton.textContent=study?'← Return to notebook':'← Return to study'
  sizeStudy()
  alternate.src='index.html'+(study?'?quality=mobile':'')+'#page-'+current
  phoneDialog.showModal()
}
const deskWarning=$('#deskWarning')
$('#pocket').onclick=switchView
$('#studyView').onclick=()=>{
  if(mobile.matches && /Android/i.test(navigator.userAgent))deskWarning.showModal()
  else switchView()
}
$('#stayInNotes').onclick=()=>deskWarning.close()
$('#openDesk').onclick=()=>{
  deskWarning.close()
  if(mobile.matches)switchView()
}
backButton.onclick=()=>phoneDialog.close()
window.addEventListener('resize',sizeStudy)
let returnPage
window.addEventListener('message',e=>{
 if(e.source!==alternate.contentWindow||!phoneDialog.open)return
 const n=e.data?.returnPage??e.data?.atPage
 if(!Number.isInteger(n)||!pages[n])return
 returnPage=n
 if(e.data.returnPage!==undefined)phoneDialog.close()
})
phoneDialog.onclose=()=>{
 alternate.removeAttribute('src')
 if(returnPage!==undefined){
  current=returnPage;returnPage=undefined
  render();window.journal3D?.refresh()
 }
}
if(embedded){
 const page=Number(location.hash.slice(6))
 if(pages[page]){current=page;render()}
 $('#studyView').hidden=true
}

const viewer=document.querySelector('#viewer')
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-photo]')
 if(!btn)return
 const img=btn.querySelector('img')
 viewer.querySelector('img').src=img.src
 viewer.querySelector('img').alt=img.alt
 viewer.querySelector('p').textContent=img.alt
 viewer.showModal()
})
viewer.onclick=e=>{if(!viewerMoved||e.target.tagName!=="IMG")viewer.close();viewerMoved=false}


window.beginLeaf=side=>{
 if(turning||mobile.matches||!window.journal3D||current+side<0)return false
 const old=current,next=(old+side)%pages.length
 turning=true
 window.journal3D.flip(side,()=>{current=next;render()},commit=>{
  if(!commit){current=old;render()}
  turning=false
 })
 return true
}

$('#letterLink').href=profile.resume
let viewerMoved=false
const printImage=viewer.querySelector('img')
printImage.draggable=false
let photoGrip
printImage.onpointerdown=e=>{
 if(e.button!==0)return
 photoGrip={x:e.clientX,y:e.clientY}
 viewerMoved=false
 printImage.setPointerCapture(e.pointerId)
}
printImage.onpointermove=e=>{
 if(!photoGrip)return
 const dx=e.clientX-photoGrip.x,dy=e.clientY-photoGrip.y
 if(Math.hypot(dx,dy)<4)return
 viewerMoved=true
 viewer.style.transform='translate('+Math.min(100,Math.max(-100,dx))+'px,'+Math.min(80,Math.max(-80,dy))+'px) rotate('+dx*.016+'deg)'
}
printImage.onlostpointercapture=()=>{photoGrip=null;viewer.style.transform=''}
viewer.onclose=()=>{viewerMoved=false;photoGrip=null}
window.foley=kind=>{
 if(!audioContext||!effectBuffer)return
 const c=audioContext,t=c.currentTime,paper=kind==='paper'
 const f=c.createBiquadFilter(),vol=c.createGain(),s=c.createBufferSource()
 s.buffer=effectBuffer
 f.type='bandpass'
 f.frequency.setValueAtTime(paper?1700:4800,t)
 f.frequency.exponentialRampToValueAtTime(paper?700:1300,t+(paper?.52:.05))
 f.Q.value=paper?.85:3
 vol.gain.setValueAtTime(.001,t)
 vol.gain.exponentialRampToValueAtTime(paper?.14:.38,t+(paper?.11:.003))
 vol.gain.exponentialRampToValueAtTime(.001,t+(paper?.6:.085))
 s.connect(f).connect(vol).connect(c.destination)
 s.start(t,Math.random()*.25,paper?.64:.1)
}

// Lift the punched margin with the paper as the curl rolls over the wire.
function notebookTurn(target){
  turning=true
  const from=current, reverse=target<from, scroll=spread.scrollTop
  const sheet=document.createElement('div'), face=document.createElement('div')
  const fold=document.createElement('div')
  sheet.className='pad-turn'
  face.className='pad-face'
  fold.className='pad-back'
  current=target
  if(reverse)render()
  const copy=spread.cloneNode(true)
  copy.removeAttribute('id')
  copy.classList.add('copy')
  if(reverse){current=from;render();spread.scrollTop=scroll}
  else render()
  $('#prev').hidden=!from
  $('#next').textContent=from===pages.length-1?'Home ↺':'Swipe up ↑'
  face.append(copy)
  const binding=document.createElement('div')
  binding.className='pad-binding'
  sheet.append(face,binding,fold)
  sheet.inert=true
  desk.insertBefore(sheet,$('#shade'))
  if(!reverse)copy.scrollTop=scroll
  const aspect=desk.clientHeight/desk.clientWidth
  let progress=0
  function move(value){
    progress=Math.max(0,Math.min(1,value))
    const t=reverse?1-progress:progress
    const roll=Math.max(0,(t-.48)/.52)
    const lift=Math.sin(Math.PI*roll)
    const hinge=7.45-1.75*lift
    const tilt=11*Math.sin(t*Math.PI)*(1-roll), y=100-92.55*t
    // Shorten the visible front of each wire as its hole rides up the loop.
    binding.style.transform='scaleY('+(hinge/7.45)+')'
    face.style.transform='translateY('+(hinge-7.45)+'%)'
    const l=y+tilt,r=y-tilt
    face.style.clipPath='polygon(0 0,100% 0,100% '+r+'%,0 '+l+'%)'
    // Reflect the bottom edge across the crease. Once it reaches the
    // binding the underside slides out of sight behind the coils.
    // As the free edge passes overhead, reveal the punched margin
    // from the far side of the loops before releasing the sheet.
    const reveal=7.45*Math.pow(Math.max(0,(t-.78)/.22),2)
    fold.style.clipPath='polygon(0 '+l+'%,100% '+r+'%,100% '+Math.max(reveal,2*r-100)+'%,0 '+Math.max(reveal,2*l-100)+'%)'
    const angle=180-Math.atan(2*tilt*aspect/100)*180/Math.PI
    const crease=(y+tilt)*100/(100+2*tilt)
    fold.style.backgroundImage='linear-gradient('+angle+'deg,#d4b58d '+(crease-42)+'%,#fff8e8 '+(crease-13)+'%,#fffdf2 '+(crease-5)+'%,#bc9a72 '+crease+'%),repeating-linear-gradient(#fbefd8 0 9px,#efe0c8 9px 10px)'
    fold.style.transform='translateY(calc('+(hinge-7.45)+'% - .5px))'
    sheet.style.opacity=Math.min(1,(1-t)*24)
  }
  move(0)
  function finish(commit){
    const initial=progress, end=commit?1:0, began=performance.now()
    const duration=140+460*Math.abs(end-initial)
    function frame(now){
      const u=Math.min(1,(now-began)/duration)
      move(initial+(end-initial)*u*u*(3-2*u))
      if(u<1){requestAnimationFrame(frame);return}
      current=commit?target:from
      render()
      if(!commit)spread.scrollTop=scroll
      sheet.remove()
      turning=false
    }
    requestAnimationFrame(frame)
  }
  return {move,finish}
}
for(const button of [$('#prev'),$('#next')]){
  let drag
  button.addEventListener('pointerdown',e=>{
    if(!mobile.matches||reduced.matches||turning||e.button!==0||!e.isPrimary)return
    button.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,y:e.clientY,previous:button.id==='prev',amount:0}
  })
  button.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dy=drag.y-e.clientY
    if(!drag.turn && Math.abs(dy)>7){
      drag.turn=notebookTurn(drag.previous?current-1:(current+1)%pages.length)
      drag.sign=Math.sign(dy)
    }
    if(!drag.turn)return
    drag.amount=dy*drag.sign/(desk.clientHeight*.62)
    drag.turn.move(drag.amount)
  })
  button.addEventListener('lostpointercapture',e=>{
    if(drag?.id!==e.pointerId)return
    drag.turn?.finish(!drag.cancel && drag.amount>.22)
    drag=null
  })
  button.addEventListener('pointercancel',()=>{if(drag)drag.cancel=true})
}
