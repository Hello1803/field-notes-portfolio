import * as T from 'three'

export async function study({scene,mesh,box,standard,lighter,brass,bright,black}){
 // A projected moonbeam with broad soft-edged window bars.
 const pane=document.createElement('canvas');pane.width=pane.height=1024
 const mask=pane.getContext('2d')
 mask.fillStyle='black';mask.fillRect(0,0,1024,1024)
 mask.translate(512,512);mask.rotate(-.44);mask.filter='blur(4px)'
 mask.fillStyle='white'
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)mask.fillRect(i*165+12,j*235+8,146,212)
 const moon=new T.SpotLight(0x82bfff,560,48,.59,.32,2)
 moon.map=new T.CanvasTexture(pane);moon.position.set(-8,10,14)
 moon.target.position.set(.4,0,-.4);scene.add(moon,moon.target)
 const lamp=new T.Group()
 lamp.position.set(7.41,2.99,-.43);lamp.scale.setScalar(.76);scene.add(lamp)
 const bronze=standard(0x805127,{metalness:.66,roughness:.32})
 function turned(rt,rb,h,z,m){
  const o=mesh(new T.CylinderGeometry(rt,rb,h,64),m,0,0,z,lamp)
  o.rotation.x=Math.PI/2;return o
 }
 turned(.83,1,.15,.08,bronze)
 turned(.76,.86,.1,.19,brass)
 turned(.25,.67,.25,.36,bronze)
 turned(.071,.11,3,1.89,brass)
 for(const z of [.5,.63,2.9,3.18,4.67])turned(.17,.17,.1,z,bright)
 const shade=standard(0x12382d,{side:T.DoubleSide,roughness:.45})
 const geo=new T.CylinderGeometry(.73,1.41,1.32,96,1,true)
 for(let i=0;i<geo.attributes.position.count;i++){
  const v=geo.attributes.position,r=i%2?1:.97
  v.setXYZ(i,v.getX(i)*r,v.getY(i),v.getZ(i)*r)
 }
 geo.computeVertexNormals()
 mesh(geo,shade,0,0,3.93,lamp).rotation.x=Math.PI/2
 for(const [radius,z] of [[1.41,3.27],[.73,4.59]])mesh(new T.TorusGeometry(radius,.036,10,64),bright,0,0,z,lamp)
 const bulb=standard(0xffefd1)
 mesh(new T.SphereGeometry(.35,24,18),bulb,0,0,3.4,lamp)
 const light=new T.PointLight(0xffd598,0,26,1.65)
 light.position.set(6.88,2.4,3.18);scene.add(light)
 const pull=new T.Group();lamp.add(pull)
 const anchor=new T.Vector3(-.12,-1.39,3.29)
 mesh(new T.SphereGeometry(.108,12,8),bright,...anchor,pull)
 const wire=mesh(new T.CylinderGeometry(.022,.022,1,8),brass,0,0,0,pull)
 const axis=new T.Vector3(0,1,0),end=new T.Vector3(),delta=new T.Vector3()
 const knobWorld=new T.Vector3()
 const beads=new T.InstancedMesh(new T.SphereGeometry(.045,8,6),bright,27)
 const matrix=new T.Matrix4()
 for(let i=0;i<27;i++)beads.setMatrixAt(i,matrix.makeTranslation(-.12,-1.4-i*.027,3.29-i*.076))
 pull.add(beads)
 const knob=mesh(new T.SphereGeometry(.274,24,16),bright,-.12,-2.12,1.25,pull)
 knob.scale.z=1
 const pad=new T.Group();scene.add(pad);const note=window.deskLayout.notebook
 pad.position.set(note.x,note.y,-.47+.075*(note.scale??1));pad.rotation.z=T.MathUtils.degToRad(note.angle??0);pad.scale.setScalar(note.scale??1);pad.visible=!note.hidden
 box(2.16,3.24,.15,.07,black,0,0,0,pad)
 box(2.05,3.12,.13,.06,standard(0xe7c9a2),0,0,.092,pad)
 const paper=document.createElement('canvas');paper.width=410;paper.height=624
 const ctx=paper.getContext('2d');ctx.fillStyle='#efe4cd';ctx.fillRect(0,0,410,624)
 ctx.fillStyle='#a1a09c';for(let i=0;i<17;i++)ctx.fillRect(13,72+i*32,386,1)
 ctx.fillStyle='#231814';ctx.textAlign='center';ctx.font='84px hand';ctx.fillText('Pocket',205,235);ctx.fillText('notes',205,318)
 ctx.fillStyle='#842b17';ctx.font='34px type';ctx.fillText('OPEN NOTES',205,458)
 const ink=new T.CanvasTexture(paper);ink.colorSpace=T.SRGBColorSpace
 mesh(new T.PlaneGeometry(2.04,3.11),standard(0xffffff,{map:ink}),0,0,.163,pad)
 for(let i=0;i<9;i++)mesh(new T.TorusGeometry(.149,.023,8,20),black,-.88+i*.22,1.47,.13,pad).rotation.y=Math.PI/2
 return {lamp,pad,knobWorld,update(power,look,tug,lightning){
  // The top link always stays on the rim. The cord pivots around that point.
  const angle=.35+tug*.29
  delta.set(0,-2.17*Math.sin(angle),-2.17*Math.cos(angle))
  end.copy(anchor).add(delta)
  wire.position.lerpVectors(anchor,end,.5)
  wire.scale.y=delta.length()
  wire.quaternion.setFromUnitVectors(axis,delta.clone().normalize())
  for(let i=0;i<27;i++)beads.setMatrixAt(i,matrix.makeTranslation(...knob.position.lerpVectors(anchor,end,i/27)))
  beads.instanceMatrix.needsUpdate=true
  knob.position.copy(end)
  knob.getWorldPosition(knobWorld)
  light.intensity=power*24
  shade.emissive.setHex(0x72b476);shade.emissiveIntensity=power*.39
  bulb.emissive.setHex(0xffe5a1);bulb.emissiveIntensity=power*2
  moon.intensity=(190+look*345)*(1-power*.77)+lightning*1700
 }}
}




