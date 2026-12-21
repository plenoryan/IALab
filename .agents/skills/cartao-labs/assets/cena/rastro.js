import {entra,sai,pontaRua,atitudeRua,materialAtivo} from './voo.js'
import {esteira} from './esteira.js'
import {T,V,d,PI,mix,clamp,spline,gauss,soft,ease,lib,shader,uniform,objeto} from './base.js'
import {toque} from './impacto.js'

const guia=spline([
 [16.46,.344,-.492,.168,-29,24],[16.884,.554,.216,.103,-42,26],
 [17.283,.545,.465,.099,-26,-12],[17.892,.46,.394,.093,-62,-18],
 [18.479,.52,.455,.088,-56,11],[19.095,.575,.358,.094,-24,-7],
 [19.678,.428,.44,.098,-42,-18],[20.341,.493,.475,.085,-64,17],
 [21.12,.561,.407,.087,-43,5],[21.612,.458,.365,.091,-22,-17],
 [22.057,.376,.499,.124,-51,-32],[22.282,.493,.613,.143,-95,5],
 [22.492,.511,.454,.108,-112,23],[22.704,.407,.26,.087,-76,-2],
 [23.109,.487,.535,.086,-88,-11],[23.395,.575,.638,.078,-128,6],
 [23.626,.602,.691,.058,-182,38]
])

const saida=1025/60, partida=22.684
const avenida=spline([
 [17.05,.546,.343,.103,-32,1],[17.31,.533,.427,.097,-28,-10],
 [17.9,.486,.447,.089,-24,-12],[18.44,.448,.404,.086,-32,-4],
 [19.16,.484,.385,.093,-49,12],[19.92,.511,.468,.088,-44,9],
 [20.62,.526,.446,.085,-42,3],[21.13,.531,.394,.087,-39,-3],
 [21.66,.555,.345,.094,-45,8],[21.934,.572,.296,.102,-23,2],
 [22.146,.557,.286,.109,10,-7],[22.365,.511,.311,.107,31,-14],
 [22.51,.467,.344,.092,37,-9],[22.688,.433,.349,.081,37,-3],
 [22.82,.411,.368,.078,31,4],[22.963,.398,.423,.079,-24,6],
 [23.158,.481,.579,.083,-65,-7],[23.371,.558,.649,.078,-117,3]
])
function caminho(t){
 const antes=guia(t)
 antes[0]+=.066*gauss(t,18.076,.237)-.051*gauss(t,21.105,.192)+.024*gauss(t,20.174,.272)
 if(t<=saida||t>=23.3)return antes
 const s=ease(t,saida,17.557)*(1.-ease(t,23.022,23.3))
 const atual=avenida(t)
 return antes.map((v,i)=>mix(v,atual[i],s))
}
export function meteoro(hand,orb,cameraAt){
 const grupo=new T.Scene(),camAux=new T.PerspectiveCamera(42,16/9,.09,512)
 camAux.filmGauge=36
 grupo.add(hand)
 const emitir=esteira(grupo)

 cameraAt(partida,camAux)
 const sp=orb.ponta(partida).project(camAux).multiplyScalar(.5).addScalar(.5)
 function rumo(t){
   cameraAt(t,camAux)
   if(t>=partida){
     const p=orb.ponta(t)

     if(t<23.){
       const dt=t-partida
       const adiantamento=.188*dt*gauss(dt,0.,.145)*(1.-ease(t,22.893,23.))
       p.project(camAux);p.y+=2.*adiantamento;p.unproject(camAux)
     }
     return p
   }
   let [x,y]=caminho(t)
   const a=camAux.position
   let dz=5.4+1.52*(t-16.65)
   if(t>22.025){
     const dt=t-partida

     dz=mix(dz,a.z-orb.ponta(t).z,ease(t,22.025,partida))
     const join=ease(t,22.186,partida)
     x=mix(x,sp.x-.155*dt,join)
     y=mix(y,sp.y+.063*dt,join)
   }
   const dir=V(x*2-1,y*2-1,.0).unproject(camAux).sub(a).normalize()
   return a.clone().addScaledVector(dir,-dz/dir.z)
 }
 const n=87
 const verts=new Float32Array((n+1)*2*3),uvs=[],tri=[]
 for(let j=0;j<=n;j++){
   uvs.push(j/n,-1,j/n,1)
   const i=2*j
   if(j<n)tri.push(i,i+1,i+2,i+2,i+1,i+3)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(verts,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 geom.setIndex(tri)
 const un=uniform({t:0,amp:0})
 const band=objeto(grupo,geom,shader(`
    varying vec2 trace;
    void main(){
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      trace=uv;
    }`,lib+`
    varying vec2 trace;
    uniform float t,amp;
    void main(){
      float age=trace.x;
      float x=trace.y;
      float f=sm(.97,.018,age)*sm(.0,.15,amp);
      float heat=sm(22.393,23.52,t);
      float width=.072+.132*heat;
      float vapor=ga(x,.487);
      float core=ga(x,width);
      float strand=ga(abs(x)-.343-.066*sin(21.*age+5.*t),.033);
      vec3 blue=mix(vec3(.026,.217,.91),vec3(.151,.814,1.),1.-age);
      vec3 col=(blue*(.221*vapor+.24*strand)+(blue+.43)*core*.69)*f*amp;
      col+=vec3(.392,.946,1.)*ga(age,.16)*core*heat;
      gl_FragColor=vec4(col,0.);
    }`,un,{depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,side:T.DoubleSide}))
 band.frustumCulled=false
 band.renderOrder=-2
 const halo=objeto(grupo,new T.PlaneGeometry(1,1),shader(`
 varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,lib+`
 varying vec2 tex;uniform float t;
 void main(){
  vec2 p=tex-.5;
  float k=t-23.616667;
  float r=length(p);
  float intensity=ga(k,.042);
  vec3 color=vec3(.092,.62,1.)*(1.23*ga(r,.093)+.384*ga(r,.224));
  color+=vec3(.85,1.,1.)*ga(r,.03);
  color+=vec3(.43,.7,1.)*ga(p.y,.00587)*ga(p.x,.295)*intensity;
  color+=vec3(.019,.25,.65)*ga(r-.31,.051)*intensity;
  gl_FragColor=vec4(color*ga(k-.014,.089),0.);
 }`,un,{depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation}))
 function run(t,cam){
   const k=t-toque
   const acao=entra(t)*(1.-sai(t))
   const p=acao===1?pontaRua(t):rumo(Math.min(t,toque)).lerp(pontaRua(t),acao)

   p.y-=(cam.position.z-p.z)*.087*gauss(t,22.166,.184)*(1.-ease(t,22.39,22.51))
   let [x,y,len,yaw,roll]=caminho(t)
   const pre=ease(t,16.654,16.989)
   let distance=-p.clone().applyMatrix4(cam.matrixWorldInverse).z
   const scale=distance*2/cam.projectionMatrix.elements[5]
   const arrive=soft(t,22.42,22.69)
   if(t>22.948&&t<toque+.019){
    const a=rumo(Math.min(t,toque)-.014).project(cam)
    const b=p.clone().project(cam)
    const look=Math.atan2(b.y-a.y,(b.x-a.x)*1.77778)/d-129.
    const delta=((look-yaw+540)%360)-180
    yaw+=delta*ease(t,22.948,23.183)
   }
   hand.visible=t>16.56&&k<.082
   hand.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler((-31+14*arrive)*d,roll*d,yaw*d,'ZXY')))
   const pose=atitudeRua(t)
   hand.quaternion.slerp(pose.quat,acao)
   hand.position.copy(p)
   hand.scale.setScalar(scale*len*pre*(1.-ease(k,-.02,.077)))
   hand.scale.setScalar(mix(hand.scale.x,1.63,acao))
   hand.scale.multiplyScalar(1.-.242*gauss(t,22.56,.148)*(1.-ease(t,22.735,22.896)))
   hand.children[0].material.uniforms.energia.value=materialAtivo(t)
   halo.visible=k>-.22&&k<.265;halo.position.copy(p);halo.scale.setScalar(scale*(.26+.347*soft(k,-.063,.072)));halo.quaternion.copy(cam.quaternion)
   const drop=1.-soft(k,0,.21)
   const heat=soft(t,22.16,23.49)
   un.t.value=t;un.amp.value=(.529+.363*heat)*drop*pre
   un.amp.value*=1.-ease(t,17.18,17.43)*(1.-ease(t,22.726,22.90))
   band.visible=un.amp.value>.00001
   if(!band.visible)return {p,z:p.z,depth:distance,hit:orb.ponta(toque).distanceTo(p)}
   const length=.19+heat*.103

   const compensa=ease(t,21.918,22.416)*(1.-ease(t,22.964,23.31))
   const pts=Array.from({length:n+1},(_,i)=>{
     const v=rumo(Math.min(t,toque)-(i/n*length+.012))
     if(compensa>0.){
       const antiga=v.clone().project(camAux)
       v.project(cam)
       antiga.z=v.z
       v.lerp(antiga,compensa).unproject(cam)
     }
     return v
   })
   for(let i=0;i<=n;i++){
     const alpha=i/n
     const lag=Math.min(1.,alpha/.32)
     const slip=(.038*lag+.201*alpha)*scale*(1.-soft(t,21.81,22.705))
     pts[i].addScaledVector(V(.43,-.648,-.055).applyQuaternion(hand.quaternion),slip)
   }
   const forward=V()
   const right=V()
   for(let i=0;i<=n;i++){
     const v=pts[i],eye=cam.position.clone().sub(v)
     forward.copy(pts[Math.min(n,i+1)]).sub(pts[Math.max(0,i-1)])
     right.crossVectors(forward,eye).normalize()
     const wide=(.021+.047*heat)*(1.-.82*i/n)*scale
     for(let j=0;j<2;j++)v.clone().addScaledVector(right,(j*2-1)*wide).toArray(verts,i*6+j*3)
   }
   geom.attributes.position.needsUpdate=true
   return {p,z:p.z,depth:distance,hit:orb.ponta(toque).distanceTo(p)}
 }
 return {grupo,run,soltar:(t,cam)=>emitir(t,cam,hand)}
}
