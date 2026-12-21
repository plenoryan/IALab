import {T,V,d,ease,mix,gauss,uniform,lib,shader,objeto,rng} from './base.js'
import {pontaRua,atitudeRua} from './voo.js'
const somar={depthWrite:false,depthTest:true,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,side:T.DoubleSide}
const vertex=`
 varying vec2 faixa;varying float dist;
 void main(){
  vec4 e=viewMatrix*vec4(position,1.);
  faixa=uv;dist=-e.z;
  gl_Position=projectionMatrix*e;
 }`
const fragment=lib+`
 varying vec2 faixa;varying float dist;
 uniform float t,lado,nivel;
 void main(){
  float u=faixa.x,x=faixa.y,off=abs(lado);
  float a=sm(.54,2.65,dist);
  float calor=sm(1.,.0,u);
  float ondula=noise(vec2(15.*u-t*8.3,x*2.+t*2.9));
  float core=ga(x,.162+.04*ondula);
  float halo=ga(x,.498);
  float flanco=ga(abs(x)-.394+.041*sin(u*17.-t*6.),.05);
  float ar=ga(x,.62)*(.37+.63*ondula);
  float cell=.57+.43*cos(22.*u-13.*t);
  vec3 luz=mix(vec3(.027,.146,.964),vec3(.13,.829,1.),calor);
  vec3 c=luz*(.47*halo+.186*flanco+.29*ar*cell)+vec3(.85,1.,1.)*core*(.45+.77*calor);
  c+=vec3(.43,.83,.996)*ga(u,.128)*ga(x,.57);
  c*=nivel*calor*calor*a*(.92-.44*off)*sm(-.001,.032,u);
  float vapor=ga(x+.093*sin(7.*u+1.21*t),.402);
  c*=.64+.31*ondula+.23*ga(u,.061);
  c*=1.-off*sm(.36,.87,u);
  c+=nivel*a*(1.-off)*vapor*vec3(.051,.262,1.)*.336*ga(u-.083,.157)*(.81+.42*cell);
  gl_FragColor=vec4(c,0.);
 }`

export function esteira(grupo){
 const n=56,fitas=[]
 for(const lado of [-1,0,1]){
   const par=uniform({t:0,lado,nivel:0})
   const g=new T.BufferGeometry(),arr=new Float32Array((n+1)*6),idx=[],uv=[]
   for(let i=0;i<=n;i++){
     uv.push(i/n,-1,i/n,1)
     const j=i*2
     if(i<n)idx.push(j,j+1,j+2,j+2,j+1,j+3)
   }
   g.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
   const m=objeto(grupo,g,shader(vertex,fragment,par,somar))
   m.frustumCulled=false;m.renderOrder=3
   fitas.push({lado,par,arr,m})
 }
 const seed=rng(170809)

 const pontos=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),nuvem=[]
 for(let i=0;i<1830;i++){
    let phi=seed()*6.283185,r=1.57+seed()*6.24
    nuvem.push(Math.cos(phi)*r,Math.sin(phi)*r,-seed()*146.+3.,seed())
 }
 pontos.setAttribute('localAr',new T.InstancedBufferAttribute(new Float32Array(nuvem),4))
 pontos.instanceCount=nuvem.length/4
 const gas=uniform({forca:0})
 const po=objeto(grupo,pontos,shader(`
   attribute vec4 localAr;varying float intensidade;varying vec2 tex;
   void main(){
    vec4 e=viewMatrix*vec4(localAr.xyz,1.);
    vec3 eixo=mat3(viewMatrix)*vec3(0.,0.,1.);
    float tam=.092+.226*localAr.w;
    vec3 normal=normalize(cross(e.xyz,eixo));
    e.xyz+=position.x*normal*(.009+.009*localAr.w)+position.y*tam*eixo;
    float dist=-e.z;
    intensidade=smoothstep(1.2,3.4,dist)*(1.-smoothstep(6.,25.,dist))*(.24+.62*localAr.w);
    gl_Position=projectionMatrix*e;tex=position.xy;
   }`,lib+`
   varying float intensidade;varying vec2 tex;uniform float forca;
   void main(){
    gl_FragColor=vec4(vec3(.246,.659,1.)*forca*intensidade*ga(tex.x,.327)*ga(tex.y,.283),0.);
   }`,gas,somar))
 po.frustumCulled=false;po.renderOrder=2
 function mover(t,cam,hand){
   const nivel=ease(t,16.8,17.373)*(1.-ease(t,22.667,22.899))
   po.visible=nivel>0;gas.forca.value=nivel*ease(t,17.075,17.47)*.94*(1.-ease(t,22.07,22.36))
   for(let {m} of fitas)m.visible=nivel>0
   if(!nivel)return
   const dist=.318
   const curva=ease(t,22.018,22.381)+1.-ease(t,17.37,17.664)
   const viagem=hand.scale.x*(1.+.518*hand.children[0].material.uniforms.energia.value)
   const ganho=viagem/(1.63*1.518)
   const hist=Array.from({length:n+1},(_,i)=>{
    const ti=t-i/n*dist
    return {p:pontaRua(ti),...atitudeRua(ti)}
   })
   for(let {lado,arr,m,par} of fitas){
    par.t.value=t;par.nivel.value=nivel*(lado?ease(t,17.397,17.711)*(1.-ease(t,21.916,22.246)):1.)
    const traseira=V(.41,-.563,0).normalize().applyQuaternion(hand.quaternion)
    const desloc=hand.position.clone().addScaledVector(traseira,hand.scale.x*(lado?1.341:.974))
    desloc.sub(hist[0].p).addScaledVector(hist[0].F,lado?2.183:1.592)
    const pts=hist.map(({p,F,R,D},i)=>{
      const u=i/n
      const pt=p.clone().addScaledVector(F,-(lado?2.183:1.592)-u*1.041)
      pt.addScaledVector(R,lado*(.79+.23*u))
      pt.addScaledVector(D,lado*.098*Math.sin(7*u)*u)
      pt.addScaledVector(desloc,1.-u*.132)
      if(!lado&&curva>0){

       const rumo=hand.position.clone().addScaledVector(traseira,(.723+u*3.17)*viagem)
       rumo.y-=u*u*viagem*(1.17+.92*ease(t,22.37,22.62))
       rumo.x+=u*u*viagem*.79*ease(t,21.55,22.109)
       pt.lerp(rumo,curva)
      }
      return pt
    })
    for(let i=0;i<=n;i++){
      const u=i/n
      const tangent=pts[Math.min(n,i+1)].clone().sub(pts[Math.max(0,i-1)])
      const normal=tangent.cross(cam.position.clone().sub(pts[i])).normalize()
      const w=(lado?.108:.454)*(.28+.72*ease(u,0,.126))*(1-.77*u)*(1+.085*Math.sin(24*u-12*t))*(1.+curva*(ganho-1.))
      pts[i].clone().addScaledVector(normal,w).toArray(arr,6*i)
      pts[i].clone().addScaledVector(normal,-w).toArray(arr,6*i+3)
    }
    m.geometry.attributes.position.needsUpdate=true
   }
 }
 return mover
}
