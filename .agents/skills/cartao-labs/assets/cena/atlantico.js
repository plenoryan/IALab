import {toque,onda} from './impacto.js'
import {T,V,d,tau,PI,soft,clamp,gauss,mix,ease,textura,shader,objeto,screen,lib,geoVS,front,uniform,rng} from './base.js'
import {enxame} from './fisica.js'
const esfera=(lat,lon)=>V(Math.sin(lon*d)*Math.cos(lat*d),Math.sin(lat*d),Math.cos(lon*d)*Math.cos(lat*d))
const a=esfera(-23.55,-46.633),b=esfera(38.7223,-9.1393),omega=a.angleTo(b)
const rota=k=>a.clone().multiplyScalar(Math.sin((1-k)*omega)).addScaledVector(b,Math.sin(k*omega)).normalize().addScaledVector(V(-.124,.036,0),Math.sin(PI*k)).normalize().multiplyScalar(1.018+.152*Math.sin(PI*k))
const rippleVS=onda+'uniform float sec;uniform vec3 destino;'+geoVS.replace('W=(modelMatrix*vec4(position,1.)).xyz;',`
  float z=colisao(position,destino,sec);
  W=(modelMatrix*vec4(position*(1.+z),1.)).xyz;
`)
const ocean=front+onda+`
uniform sampler2D geo;
uniform vec3 destino;
uniform float sec;
void main(){
 vec3 p=normalize(local),v=normalize(V),n=normalize(N);
 vec2 st=vec2(atan(p.x,p.z)/6.2831853+.5,asin(p.y)/3.14159265+.5);
 float lon=st.x*360.-180.;
 float light=dot(n,normalize(vec3(-.39,.64,.46)));
 float dn=clamp(dot(n,v),0.,1.);
 float rim=1.-dn;
 vec3 g=texture2D(geo,st).rgb;
 float land=sm(.274,.82,g.r);
 vec2 cell=floor(st*vec2(634.,317.));
 float seed=hash(cell);
 float rank=.49*(1.-abs(p.y))+.17*abs(p.x)+.17*noise(p.xy*9.);
 float dist=distance(p,destino);
 float present=sec-(21.195+rank+.079*seed);
 float when=23.715+.185*dist+.049*seed;
 float dt=when-sec;
 if(min(present,dt)<0.)discard;
 vec2 f=vec2(.00062,.0);
 float height=texture2D(geo,st+f).g-texture2D(geo,st-f).g;
 height+=texture2D(geo,st+f.yx).g-texture2D(geo,st-f.yx).g;
 float coast=abs(texture2D(geo,st+.0013).r-texture2D(geo,st-.0013).r);
 vec3 sea=mix(vec3(.004,.025,.096),vec3(.046,.173,.511),sm(-.13,1.1,light));
 vec3 continent=mix(vec3(.007,.085,.279),vec3(.089,.419,.824),sm(-.52,1.07,light));
 continent+=.327*height+vec3(.13,.19,.22)*coast;
 float lat=abs(fract(st.y*18.)-.5);
 float par=abs(fract(st.x*36.)-.5);
 float grid=sm(.013,.0,min(lat,par));
 vec3 col=mix(sea,continent,land)+vec3(.038,.074,.142)*grid;
 col*=1.-.264*rim;
 col+=vec3(.034,.286,1.)*pow(rim,2.1);
 col+=vec3(.58,.827,1.)*pow(rim,6.4);
 col+=vec3(.11,.647,1.)*(ga(dt,.055)+ga(present,.088))*(seed*.67+.13);
 col*=.78+.22*sm(0.,.27,dt);
 float age=sec-23.6166667;
 float r=dist-age*4.97;
 float crest=ga(r,.053)+.57*ga(r+.216,.048)+.24*ga(r+.341,.036);
 float k=sm(-.016,.014,age)*sm(.45,.256,age);
 float q=colisao(p,destino,sec);
 vec3 glint=vec3(.37,.744,.94)*crest+vec3(.69,.83,1.)*max(0.,q)*8.;
 col+=glint*k+vec3(.81,.93,1.)*ga(dist,.41)*ga(age-.034,.074);
 gl_FragColor=vec4(col,1.);
}`
export async function atlantico(w,h){
 const group=new T.Group(),root=new T.Group()
 group.add(root)
 root.position.set(0,0,-184);root.scale.setScalar(20.47)
 const geo=await new T.TextureLoader().loadAsync(window.planetTex||'planeta.png')
 const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 const W=c.canvas.width=2048,H=c.canvas.height=1024
 c.drawImage(geo.image,0,0,W,H)
 const data=c.getImageData(0,0,W,H).data
 const rand=rng(1427),seeds=[]
 const count=96000
 for(let i=0;i<count;i++){
  const y=1.-2.*(i+.5)/count,lat=Math.asin(y),lon=(i*2.399963229728653)%tau-PI
  const x=Math.cos(lat)*Math.sin(lon),z=Math.cos(lat)*Math.cos(lon)
  const ix=Math.floor(W*(lon/tau+.5)),iy=Math.floor(H*(.5-lat/PI))
  const k=4*(ix+iy*W),land=data[k]>.5*255
  if(!land&&rand()>.253)continue
  const alt=land?1.002+clamp((data[k+1]-188)/55)*.016:1.0006
  const r=rand(),k2=Math.pow(r,4.),twinkle=rand()
  const dist=Math.hypot(x-b.x,y-b.y,z-b.z)
  const start=.49*(1.-Math.abs(y))+.17*Math.abs(x)+.136*rand()
  const drop=toque+.098+.185*dist+.049*twinkle
  const hue=land?[.064+.522*k2,.31+.511*r,.72+.264*r]:[.017,.055+.071*r,.235+.201*r]
  seeds.push(x*alt,y*alt,z*alt,hue[0],hue[1],hue[2],(land?.369:.164)+.432*r+.461*k2+.09*rand(),start,drop-20.704)
 }
 const core=objeto(root,new T.SphereGeometry(.9986,231,132),shader(rippleVS,ocean,uniform({geo,destino:b,sec:0})))
 const flash=enxame(root,seeds,{inicio:20.704,duracao:4.25,passos:90,taxa:30,raio:.0147,tipo:1,seed:318})
 group.userData.quantidade=flash.n
 const levantar=k=>{
   const pulse=Math.sin(k*PI)
   return rota(k).addScaledVector(V(-3.55,2.68,6.89),pulse/20.47)
 }
 const track=new T.CatmullRomCurve3(Array.from({length:129},(_,i)=>levantar(i/128)),false,'centripetal')
 const geom=new T.TubeGeometry(track,248,.00416,10,false)
 const glow=shader(geoVS,front+`
  uniform float progress,strength;
  void main(){
   float delta=progress-vUv.x;
   if(delta<0.||strength<.001)discard;
   float f=abs(dot(normalize(N),normalize(V)));
   vec3 rgb=mix(vec3(.012,.415,1.),vec3(.88,1.,1.),.8*f+.2*ga(delta,.167));
   gl_FragColor=vec4(rgb,strength);
  }`,uniform({progress:0,strength:1}),{transparent:true})
 const tract=objeto(root,geom,glow);tract.renderOrder=4
 const names=textura((ctx,x,y)=>{
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='78px Inter'
    ctx.fillText('São Paulo',x*.5,y*.25+3)
    ctx.fillText('Lisboa',x*.5,y*.75+3)
 },640,310)
 const lens=uniform({origin:V(),target:V(),names,sec:0,travel:0})
 const mark=screen(group,lib+`
 uniform vec3 origin,target;uniform float sec,travel;uniform sampler2D names;
 vec4 label(vec3 point,float phase,float side){
   vec2 u=(coord-.5-.5*point.xy)*vec2(1.77778,1.);
   float radius=length(u);
   vec2 p=u-vec2(side*(side<0.?.149:.102),.004+.014*(1.-phase));
   float s=rect(p,vec2(side<0.?.094:.070,.030),.029);
   vec2 tex=p/vec2(.241,.062)+.5;
   vec3 hue=side<0.?vec3(.298,.847,1.):vec3(.703,.99,.218);
   float text=texture2D(names,vec2(tex.x,tex.y*.5+.5*step(side,0.))).a;
   vec3 col=mix(vec3(.006,.021,.071),vec3(.917,.975,1.),text);
   col+=vec3(.163,.374,.615)*ga(s+.001,.00151);
   float pulse=fract(sec*1.64);
   float spot=ga(radius,.026);
   float signal=ga(radius-.006-.034*pulse,.0012)*(1.-pulse);
   if(s>.0)col=hue*(.48+spot*.41+signal*.64)+sm(.008,.003,radius);
   float a=sm(.0013,-.0013,s)*.97+.43*signal+sm(.009,.007,radius)+.34*spot;
   return vec4(col,clamp(a*phase,0.,1.));
 }
 void main(){
  vec4 A=label(origin,sm(22.531,22.735,sec)*sm(23.844,23.585,sec),-1.);
  vec4 B=label(target,sm(22.782,23.033,sec)*sm(23.685,23.524,sec),1.);
  gl_FragColor=B.a>A.a?B:A;
 }`,lens,19)
 mark.material.transparent=true
 function giro(t){
   return new T.Euler((5.39+4.41*soft(t,21.525,24.44))*d,(39.6-19.55*soft(t,21.08,24.66))*d,(-11.2+2.48*(t-22.679))*d,'ZXY')
 }
 function ponta(t){
   const k=clamp((t-22.684)/(toque-22.684))
   const progress=k*(.83+.17*k*k)
   const pulse=Math.sin(PI*k)
   const shot=levantar(progress).multiplyScalar(20.47)
   return shot.applyEuler(giro(t)).add(root.position)
 }
 return {group,ponta,setup(t,cam,prod){
   group.visible=t>=20.704&&t<24.969
   if(!group.visible)return null
   const phase=clamp((t-22.684)/(toque-22.684))
   const progress=phase*(.83+.17*phase*phase)
   root.rotation.set((5.39+4.41*soft(t,21.525,24.44))*d,(39.6-19.55*soft(t,21.08,24.66))*d,(-11.2+2.48*(t-22.679))*d,'ZXY')
   group.updateMatrixWorld(true)
   core.material.uniforms.sec.value=t
   flash.set(t,prod,b)
   glow.uniforms.progress.value=(track.getLengths(256)[Math.min(256,Math.floor(progress*256))]/track.getLength())
   glow.uniforms.strength.value=soft(t,22.684,22.769)*(1.-soft(t,toque,toque+.189))
   tract.visible=t>22.684&&t<23.825
   lens.sec.value=t;lens.travel.value=progress
   const project=q=>q.applyMatrix4(root.matrixWorld).project(cam)
   lens.origin.value.copy(project(rota(0)));lens.target.value.copy(project(rota(1)))
   mark.visible=t>22.351&&t<23.88
   const q=project(rota(progress))
   q.touch=project(rota(1));q.start=project(rota(0))
   return q
 }}
}
