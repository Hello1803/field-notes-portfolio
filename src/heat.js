import * as T from 'three'
// Copy only a small square around the flame. No full-frame effect buffer.
export function heatHaze(renderer){
 const sample=new T.FramebufferTexture(128,128)
 sample.minFilter=sample.magFilter=T.LinearFilter
 const overlay=new T.Scene(),camera=new T.Camera()
 const uniforms={paper:{value:sample},time:{value:0},offset:{value:new T.Vector2()},screen:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 tex;uniform vec2 offset,screen;
   void main(){tex=uv;gl_Position=vec4((offset+128.*uv)/screen*2.-1.,0.,1.);}`,
  fragmentShader:`varying vec2 tex;uniform sampler2D paper;uniform float time;
   void main(){
    float q=tex.y-time;
    float a=1.-smoothstep(.06,.47,length((tex-.5)*vec2(1.9,1.)));
    float warp=(sin(q*16.)+.52*sin(29.*q+tex.x*6.))*a*.009;
    gl_FragColor=texture2D(paper,tex+vec2(warp,warp*.3));
   }`
 })
 const patch=new T.Mesh(new T.PlaneGeometry(2,2),material)
 patch.frustumCulled=false;overlay.add(patch)
 const point=new T.Vector3()
 return (cam,flame,now)=>{
  const dim=renderer.getDrawingBufferSize(uniforms.screen.value)
  flame.localToWorld(point.set(0,.84,0)).project(cam)
  const pos=uniforms.offset.value.set(Math.round((point.x+1)*dim.x/2-64),Math.round((point.y+1)*dim.y/2-64))
  if(pos.x<0||pos.y<0||pos.x+128>dim.x||pos.y+128>dim.y)return
  uniforms.time.value=now*.00039
  renderer.copyFramebufferToTexture(sample,pos)
  renderer.autoClear=false;renderer.render(overlay,camera);renderer.autoClear=true
 }
}
