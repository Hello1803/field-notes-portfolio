import * as T from 'three'
import data from './hands.json'

// Adapted from LokitoBlu, AK-74M Animations (BLENDER), CC BY 4.0.
// Only the arms, sleeves and watch are used. See CREDITS.md.
function decode(value,Type,scale=1024){
 const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0))
 return Type?new Type(bytes.buffer):Float32Array.from(new Int16Array(bytes.buffer),v=>v/scale)
}
export async function arms(scene,lighter){
 const loader=new T.TextureLoader()
 const [diff,normal,cloth]=await Promise.all([data.diff,data.normal,data.cloth].map(url=>loader.loadAsync(url)))
 for(const tex of [diff,normal,cloth]){tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4}
 diff.colorSpace=cloth.colorSpace=T.SRGBColorSpace
 const fabric=new T.MeshStandardMaterial({map:cloth,roughness:.86,side:T.DoubleSide})
 const hand=new T.MeshStandardMaterial({map:diff,normalMap:normal,roughness:.62,side:T.DoubleSide})
 const left=new T.Group(),right=new T.Group(),fingers=[]
 let sleeve,source
 for(const p of data.parts){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(decode(p.position),3))
  g.setAttribute('uv',new T.BufferAttribute(decode(p.uv,null,32000),2))
  g.setIndex(new T.BufferAttribute(decode(p.index,Uint16Array),1))
  g.computeVertexNormals()
  if(p.cloth&&p.side==='right'){
   sleeve=g
   source=g.attributes.position.clone()
  }
  if(p.page){
   g.morphAttributes.position=[];g.morphAttributes.normal=[]
   for(const key of ['page','pinch']){
    const attr=new T.BufferAttribute(decode(p[key]),3)
    const alt=new T.BufferGeometry()
    alt.setAttribute('position',attr);alt.setIndex(g.index);alt.computeVertexNormals()
    g.morphAttributes.position.push(attr)
    g.morphAttributes.normal.push(alt.attributes.normal)
   }
  }
  const part=new T.Mesh(g,p.cloth?fabric:hand)
  part.castShadow=part.receiveShadow=true
  if(p.page)fingers.push(part)
  ;(p.side==='left'?left:right).add(part)
 }
 lighter.add(left)
 scene.add(right)
 right.scale.setScalar(.417)
 const rest=new T.Vector3(8.38,-5.69,1.07)
 right.position.copy(rest)
 const tip=new T.Vector3(-4.56,5.42,-1.78)
 const clasp=new T.Vector3(-4.57,5.35,-2.03)
 const goal=new T.Vector3(),offset=new T.Vector3()
 // Keep the elbow end below the frame as the wrist rotates toward the lamp.
 let lastAngle=Infinity
 function fitSleeve(angle){
  if(Math.abs(lastAngle-angle)<.001)return
  lastAngle=angle
  const v=sleeve.attributes.position
  const a=-angle+.12
  for(let i=0;i<v.count;i++){
   const d=Math.max(0,-source.getY(i)-10.8)
   if(!d)continue
   const run=d*2.1
   v.setXYZ(i,source.getX(i)+run*Math.sin(a)+.34*d,
    source.getY(i)-run*Math.cos(a),source.getZ(i)+.64*d)
  }
  v.needsUpdate=true
  sleeve.computeVertexNormals()
  sleeve.computeBoundingSphere()
 }
 let amount=0
 return (turn,dt,still,now,pull,knob,close)=>{
  const ease=still?1:1-Math.exp(-dt/(turn?40:135))
  const grip=turn?turn.hold:0
  amount=turn?grip:amount*(1-ease)
  for(const part of fingers){
   part.morphTargetInfluences[0]=amount*(1-close)
   part.morphTargetInfluences[1]=close
  }
  if(turn){
   const attr=turn.g.attributes.position
   const i=attr.count-1-(turn.side<0?turn.g.parameters.widthSegments-2:2)
   goal.fromBufferAttribute(attr,i)
   goal.z+=0
  }
  const cross=turn?T.MathUtils.clamp((6.6-goal.x)/13.2,0,1):0
  right.rotation.z=T.MathUtils.lerp(right.rotation.z,turn?-.24+cross*.94:.09,ease)
  right.rotation.x=T.MathUtils.lerp(right.rotation.x,turn?0:.025,ease)
  if(turn){
   right.rotation.x=0
   offset.copy(tip).multiplyScalar(right.scale.x).applyQuaternion(right.quaternion)
   right.position.lerpVectors(rest,goal.clone().sub(offset),turn.reach)
   right.position.z+=.9*Math.sin(Math.PI*turn.reach)
  }else if(pull>0){
   right.rotation.z=.09-.73*pull
   right.rotation.x=-.045*pull
   offset.copy(clasp).multiplyScalar(right.scale.x).applyQuaternion(right.quaternion)
   right.position.lerpVectors(rest,goal.copy(knob).sub(offset),pull)
   right.position.z+=Math.sin(pull*Math.PI)*1.1
  }else right.position.lerp(rest,ease)
  fitSleeve(right.rotation.z)
  if(!still&&!turn&&!pull){right.rotation.x+=Math.sin(now*.0016)*.0015}
  return Math.abs(amount-grip)>.002||(!turn&&right.position.distanceTo(rest)>.005)
 }
}








