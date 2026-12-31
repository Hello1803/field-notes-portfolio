import * as T from 'three'

// Desk coordinates are in book units. Keep the central spread and lamp pull clear.
export function deskObjects(scene,mesh,box,standard,photos){
 const brass=standard(0xbc8642,{metalness:.75,roughness:.31})
 const silver=standard(0xbdb4a1,{metalness:.84,roughness:.26})
 const ink=standard(0x172f31),paper=standard(0xdab786),red=standard(0x84291c)
 const wood=standard(0x85401e), lead=standard(0x282321), cream=standard(0xead3a9)
 const layout=window.deskLayout
 const items=name=>(layout[name]||[]).filter(o=>!o.hidden)
 function group({x,y,angle=0,scale=1}){

  const g=new T.Group()
  g.position.set(x,y,-.47);g.rotation.z=T.MathUtils.degToRad(angle);g.scale.setScalar(scale);scene.add(g)
  return g
 }
 function disc(g,m,r,h,x,y,z){
  const o=mesh(new T.CylinderGeometry(r,r,h,40),m,x,y,z,g)
  o.rotation.x=Math.PI/2;o.castShadow=true
  return o
 }
 function ring(g,m,r,t,x,y,z){
  const o=mesh(new T.TorusGeometry(r,t,8,40),m,x,y,z,g)
  o.castShadow=true
  return o
 }
 function wire(g,m,points,r){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const o=mesh(new T.TubeGeometry(curve,36,r,7,false),m,0,0,0,g)
  o.castShadow=true
 }
 for(const item of items('clips')){
  wire(group(item),item.color?standard(item.color,{metalness:.78}):silver,[[-.12,0,.03],[-.12,.35,.03],[0,.47,.03],[.12,.35,.03],[.12,-.25,.03],[0,-.38,.03],[-.09,-.26,.03],[-.07,.22,.04],[0,.31,.04],[.055,.21,.04],[.055,-.15,.04]],.019)
 }
 // Brass key with a double bow and stepped bit.
 for(const item of items('keys')){
 const key=group(item)
 ring(key,brass,.31,.047,0,0,.062)
 ring(key,brass,.21,.028,0,0,.062)
 box(1.57,.132,.115,.04,brass,1,0,.065,key)
 for(const [x,h] of [[1.4,.24],[1.55,.14],[1.71,.27]])box(.115,h,.085,.014,brass,x,-h/2,.062,key)
 for(const x of [.36,.48,1.23])box(.064,.2,.145,.022,brass,x,0,.08,key)
 }
 // A pair of drawing pencils.
 for(const item of items('pencils')){
  const m=item.color?standard(item.color):ink
  const g=group(item)
  function shaft(mat,r1,r2,w,x){
   const o=mesh(new T.CylinderGeometry(r1,r2,w,6),mat,x,0,.087,g)
   o.rotation.z=Math.PI/2;o.castShadow=true
  }
  shaft(m,.093,.093,4,0);shaft(paper,.025,.093,.36,-2.18);shaft(lead,0,.025,.12,-2.42)
  shaft(brass,.096,.096,.25,2.08);shaft(red,.086,.086,.19,2.29)
 }
 for(const item of items('cups')){
 const cup=group(item)
 disc(cup,wood,1.31,.085,0,0,.05)
 ring(cup,brass,1.19,.018,0,0,.102)
 disc(cup,ink,.92,1.16,0,0,.69)
 ring(cup,cream,.89,.046,0,0,1.27)
 disc(cup,standard(0x32160a,{roughness:.16}),.85,.02,0,0,1.275)
 ring(cup,standard(0x895328),.821,.016,0,0,1.29)
 wire(cup,ink,[[.84,.27,1],[1.36,.24,.91],[1.45,0,.72],[1.32,-.25,.49],[.84,-.27,.4]],.103)
 }
 // Photographic prints with a warm white border.

 for(const item of items('prints')){
  const z=.023
  const g=group(item)
  box(3.2,2.47,.04,.018,cream,0,0,z,g)
  const map=item.file?new T.TextureLoader().load(item.file):new T.Texture(photos[item.photo]||photos.landscape);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  mesh(new T.PlaneGeometry(2.98,1.94),standard(0xffffff,{map}),0,.135,z+.023,g)
 }
}
