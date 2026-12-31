import * as T from 'three'

// Labels are printed on meshes. The matching HTML controls stay keyboard accessible.
export function stationery(scene,root,mesh,standard){
 const items=[]
 function tag(label,color,w,h,x,y,z,angle,action,kind='tab'){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w)
  const p=c.getContext('2d')
  p.fillStyle=color;p.fillRect(0,0,c.width,c.height)
  if(kind==='ribbon'){
   p.globalCompositeOperation='destination-out';p.beginPath();p.moveTo(0,c.height);p.lineTo(180,c.height*.5);p.lineTo(0,0);p.fill();p.globalCompositeOperation='source-over'
   p.strokeStyle='#f2d59090';p.setLineDash([12,6]);p.lineWidth=4;p.strokeRect(4,12,504,c.height-24)
  }
  if(kind==='letter'){
   p.fillStyle='#d4b68f';p.beginPath();p.moveTo(0,0);p.lineTo(258,105);p.lineTo(512,0);p.fill()
   p.fillStyle='#803323';p.beginPath();p.arc(258,80,34,0,Math.PI*2);p.fill()
  }
  p.textAlign='center';p.textBaseline='middle'
  p.fillStyle=kind==='letter'?'#542616':'#fff5d6'
  p.font='bold '+(kind==='ribbon'?91:82)+'px Georgia'
  p.fillText(label,kind==='ribbon'?305:256,c.height*(kind==='letter'?.69:.5),kind==='ribbon'?326:448)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const part=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.5}),x,y,z)
  part.rotation.z=angle;part.castShadow=true
  items.push({part,action,x,y,z})
 }
 const click=id=>()=>document.querySelector(id).click()
 tag('Index','#80252d',1.86,.61,-2.96,-5.04,.18,Math.PI/2,click('#index'),'ribbon')
 tag('Résumé','#f6e3ba',1.89,.92,-4.85,4.83,.39,.028,()=>document.querySelector('#letterLink').click(),'letter')
 const labels=['Home','About','Skills','Work','Research']
 const colors=['#73372c','#515b45','#446977','#983e27','#715068']
 for(let i=0;i<5;i++)tag(labels[i],colors[i],1.47,.55, -2.82+i*1.58,4.68,.24,.015*(i-1),()=>document.querySelectorAll('#chapters button')[[0,1,2,3,4+projects.length][i]].click())
 return ray=>items.find(o=>ray.intersectObject(o.part).length)?.action
}

export function details(scene,mesh,standard){
 const linen=standard(0xb48654)
 for(let i=0;i<10;i++){
  const stitch=mesh(new T.TorusGeometry(.088,.018,6,14,Math.PI),linen,0,-3.83+i*.85,.184)
  stitch.rotation.x=Math.PI/2
 }
 const specks=new Float32Array(3*96)
 for(let i=0;i<specks.length;i+=3){
  specks[i]=Math.random()*18-9;specks[i+1]=Math.random()*10-5;specks[i+2]=.7+Math.random()*3
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(specks,3))
 const dust=new T.Points(g,new T.PointsMaterial({color:0xe4efff,transparent:true,opacity:.24,size:.026,depthWrite:false}))
 scene.add(dust)
 const c=document.createElement('canvas');c.width=c.height=128
 const p=c.getContext('2d'),r=p.createRadialGradient(64,64,0,64,64,64)
 r.addColorStop(0,'#130802c2');r.addColorStop(1,'#13080200');p.fillStyle=r;p.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c)
 function shadow(x,y,w,h,z){
  return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
 }
 shadow(7.55,3.04,3.4,2.4,-.466)
 for(const [item,w,h] of [[window.deskLayout.notebook,3.6,4.7],[window.deskLayout.pen,.95,5.2]]){
  if(!item.hidden)shadow(item.x,item.y,w*(item.scale??1),h*(item.scale??1),-.465).rotation.z=T.MathUtils.degToRad(item.angle??0)
 }
 const palm=shadow(7.68,-4.65,3.8,4.7,-.45)
 return (time,power,look,reduced,turn)=>{
  dust.position.y=reduced?0:.24*Math.sin(time*.00052)
  dust.position.x=reduced?0:.31*Math.sin(time*.00026)
  dust.material.opacity=(.095+look*.29)*(1-power*.7)
  palm.material.opacity=turn?.18:.84
 }
}

