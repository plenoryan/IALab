import {seguir} from './voo.js'
import {impulso} from './velocidade.js'
import {palco,toque} from './impacto.js'
import {T,V,d,PI,tau,mix,ease,gauss,spline,soft,screen,shader,objeto,geoVS,front,lib,studio,uniform,plano3d,rng} from './base.js'
import {SVGLoader} from './lib/SVGLoader.js'
import {bancos} from './bancos.js'
import {enxame} from './fisica.js'
const RGB=s=>V(...s.slice(1).match(/../g).map(k=>parseInt(k,16)/255))
const comum=`
uniform float sec;
uniform vec3 farol;
vec3 haze(vec3 c,vec3 v){
 float d=length(v);
 float darkness=sm(22.58,23.391,sec);
 vec3 fog=mix(vec3(.009,.026,.094),vec3(.036,.103,.214),sm(-.81,.52,-normalize(v).y));
 fog*=.7+.3*ga(normalize(v).x,.4);

 float prox=distance(W,farol);
 c+=vec3(.032,.302,.639)*ga(prox,4.91)*(.36+.5*ga(W.z-farol.z,1.7));
 return mix(mix(c,fog,1.-exp(-.0081*max(.0,d-19.))),vec3(.007,.017,.052),darkness);
}
vec3 keys(vec3 r){
 float h=atan(r.z,r.x);
 vec3 a=vec3(.288,.667,1.)*ga(sin(3.*h+.21*r.y),.17);
 a+=vec3(.514,.743,.93)*ga(r.y-.698,.086);
 a+=vec3(.235,.724,.983)*ga(sin(7.*h-.047),.024);
 return a;
}
`
const torre=front+comum+`
uniform float style,seed,limit,pass;
uniform vec3 hit,tint;
void main(){
  vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
  float height=W.y;float dist=distance(W,hit);
  vec2 wall=vec2(dot(W,vec3(n.z,0.,-n.x)),W.y);
  if(abs(n.y)>.5)wall.y=W.z;
  vec2 window=wall*vec2(.781+.094*sin(style*4.7),.642)-seed;
  vec2 tile=fract(window);vec2 a=fwidth(window);
  vec2 frame=abs(tile-.5);
  float h=hash(floor(window)+seed*52.);
  float floorH=hash(vec2(floor(window.y),seed));
  float offices=hash(floor(window/vec2(3.,1.)));
  float fres=pow(1.-abs(dot(v,n)),3.);
  float lit=sm(.56,.71,offices*.62+h*.22+floorH*.16);
  float metal=sm(.442-.4*a.x,.471+.3*a.x,frame.x);
  metal=max(metal,sm(.372-.35*a.y,.391+.4*a.y,frame.y));
  float transom=sm(.459,.488,frame.y);
  float lamp=sm(.034,-.013,abs(tile.y-.772)-.016)*sm(.446,.289,frame.x);
  float ceiling=sm(.57,.816,tile.y);
  float blinds=ga(fract(tile.y*9.5)-.5,.234)*sm(.076,.03,a.y);
  vec3 reflections=keys(r)*(.174+.143*fres);
  float horizon=atan(r.x,r.z);
  vec2 mirror=vec2(horizon*13.,r.y*14.);
  float lights=hash(floor(mirror)+21.);
  vec3 block=vec3(.09,.207,.461)*sm(.76,.91,lights)*sm(.48,.371,abs(fract(mirror.y)-.5));
  float crown=ga(height-limit+.161,.132);
  float border=fres*.32+abs(n.z)*.34;
  vec3 titanium=vec3(.047,.077,.137)+.43*reflections+vec3(.115,.14,.19)*border;
  vec3 glass=vec3(.008,.017,.041)+vec3(.044,.084,.157)*(.18+.7*border+.32*h)+reflections+block;
  vec3 kelvin=mix(vec3(.41,.65,1.),vec3(1.,.714,.411),step(.86,floorH));
  glass+=kelvin*(.21+.278*h+.37*lamp+.14*ceiling-.081*blinds)*lit*(.68+.17*n.z);
  vec3 c=mix(glass,titanium,metal);
  c+=vec3(.072,.144,.231)*ga(frame.x-.452,.017);
  float az=atan(W.x-hit.x,W.z-hit.z);
  float atten=ga(dist,11.)*sm(pass-.91,pass-.312,sec);
  if(style>2.5){
   float panel=sm(.43,.458,abs(fract(.25*window.x)-.5));
   float strip=ga(fract(window.y*.25)-.153,.023);
   if(style<4.||style>5.)c=mix(c,titanium*.57+.047,sm(.22,.46,frame.x)*.56);
   c+=tint*(.33*panel+.34*strip+.277*metal+.099)*atten;
   c+=tint*(.11*panel+.07*transom)*(.6+.4*sin(sec*3.7+22.*az));
   c+=tint*ga(dist,6.)*.393;
   c*=.535+.465*sm(5.6,11.5,dist);
  }
  if(abs(n.y)>.66)c=titanium*.68;
  c*=.668;
  c+=vec3(.132,.47,1.)*crown;
  gl_FragColor=vec4(haze(c,V),1.);
}`
const placar=front+studio+comum+`
uniform vec3 paint,lightColor;uniform float brand;uniform sampler2D oclusao;
uniform float mode,pass,wave,delay;
void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 float t=sec-pass;
 float f=pow(1.-abs(dot(n,v)),3.);
 float facing=abs(dot(n,vec3(sin(wave),0.,cos(wave))));
 float bevel=ga(facing-.72,.287);
 vec3 strip=keys(r);
 vec3 sky=.53*reflection(r,.041)+strip;
 float dim=sm(-.7,-.26,t);
 vec3 color=vec3(0.);
 vec2 sampleUV=local.xy/13.+.5;
 vec4 aura=texture2D(oclusao,sampleUV);
 float cc=ga(r.x-.48*r.y+.031+sin(pass)*.65,.28);
 float broad=ga(local.x-.52*local.y-21.*(t+.078),2.8);
 float trace=ga(W.y+.24*W.x-12.5*(t+.28),.97);
 if(mode<.5){

   float groove=abs(fract(local.x*1.78)-.5);
   color=vec3(.017,.029,.057)+sky*(.084+.45*bevel)+.08*f;
   color*=.51+.49*sm(.04,.112,groove);
   color+=lightColor*(.63*aura.r+.318*aura.g)*dim;
   color*=1.-.88*aura.b;
   color+=lightColor*(dim*ga(length(local.xy),5.62)*(.073+.116*sm(.44,.471,groove))+.079*bevel);
   if(abs(local.y)>5.1)color+=lightColor*ga(abs(local.y)-5.31,.04);
 }else if(mode<1.5){
   float glint=ga(local.z-.177,.014);
   color=mix(.051+.39*sky,paint*(.804+.164*sm(-5.,4.,local.y-.411*local.x))+.047*sky,sm(.67,.993,facing));
   color+=lightColor*.231*bevel+.092*trace+.076*f+.281*glint;
   color*=.27+.73*dim;
   if(brand==14.0)color*=.771;
   color*=.95-.53*aura.b-.119*aura.g;
   color+=.125*broad*sm(.81,.97,facing);
 }else if(mode<2.5){
   color=vec3(.079,.093,.118)+sky*.46+lightColor*(.061+.151*dim);
   color+=.193*bevel;
 }else if(mode<3.5){
   color=lightColor*(1.03+trace*.28)+.12+.28*bevel;
   color*=.13+.87*dim;
 }else{

   vec2 cells=floor((local.xy+12.)*2.9);
   float born=.082*hash(cells)+.122*noise(cells/6.)+.12*(local.x/24.+.5)+.046*(.5+local.y/24.);
   float age=t+.712-born-delay;
   float on=sm(-.018,.056,age),flare=ga(age,.077);
   float c=dot(paint,vec3(.21,.71,.08));
   vec3 metal=paint*.21+.49*sky+vec3(.043,.06,.09);
   vec3 bright=paint*(.814+.144*max(n.y,.0)+.158*sm(-9.,8.,local.y)+.069*cc)+.052*sky;
   bright+=.089*trace+.105*f+.245*ga(local.x-.41*local.y-35.*(t+.074),3.6);
   bright+=vec3(.032,.11,.23)*ga(r.y-.53,.17);
   bright*=.95+.049*cos(.27*local.x+.07*local.y);
   if(brand==5.)bright=vec3(.027,.108,.512)+.043*sky+.042*trace;
   if(brand==2.||brand==10.)bright*=.813;
   color=mix(metal,bright,sm(.81,.997,facing));
   color+=(brand==5.?.27:1.)*bevel*(lightColor*.385+.374*sky+.209);
   color+=lightColor*ga(local.z-.192,.146)*.31;
   color=mix(.042*sky+.016,color,on);
   color+=(lightColor+.43)*flare*(.29+.46*hash(cells));
 }
 gl_FragColor=vec4(haze(color,V),1.);
}`
const curva=[
 [4,0],[5,1],[6,2],[8,9],[12,7],[13,10]
]
const niveis=[0,2,-2,1.5,3,-1.74]
const t0=16.617,periodo=.988
const proximo=t=>t0+t*periodo
const espaco=22
export function distrito(w,h,orb){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,w/h,.09,512)
 cam.filmGauge=36
 const farol={value:V(0,0,2000)},tick={value:0},rand=rng(51),cube=new T.BoxGeometry(),bursts=[],blocos=[],marcas=[]
 const bg=screen(scene,lib+palco+`
 uniform float sec,field;uniform mat3 rot;
 void main(){
  vec3 ray=normalize(rot*vec3((coord-.5)*2.*vec2(1.77778,1.)*field,-1.));
  float m=sm(21.34,22.95,sec);
  vec3 c=mix(vec3(.039,.114,.236),vec3(.006,.012,.039),sm(.013,.704,ray.y));
  c+=vec3(.028,.064,.115)*ga(ray.y-.13,.145);
  vec2 p=(coord-.5)*vec2(1.77778,1.);
  vec3 stage=vec3(.006,.011,.031)+vec3(.007,.04,.126)*ga(length(p),.682);
  stage+=vec3(.034,.095,.19)*ga(length(p*vec2(1.02,1.))-.397,.27);
  c=mix(c,stage,m);
  gl_FragColor=vec4(mix(c,clarear(coord,sec),sm(23.557,23.809,sec)),1.);
 }`,{rot:{value:new T.Matrix3()},field:{value:.5},sec:tick,farol})
 function predio(x,y,z,width,height,depth,style,pass,tint=V(.12,.44,1.),hit=V(0,7,0)){
   const mat=shader(geoVS,torre,{...uniform({style,seed:rand()*96,limit:y+height*.5,pass,tint,hit}),sec:tick,farol})
   let m=objeto(scene,cube,mat,x,y,z);m.scale.set(width,height,depth);blocos.push([m,z,depth]);return m
 }
 const floor=objeto(scene,new T.PlaneGeometry(210,301),shader(geoVS,front+comum+`
 void main(){
  vec2 uv=W.xz;
  vec3 c=vec3(.019,.032,.045);
  float dx=abs(uv.x);
  c+=vec3(.211,.57,.83)*ga(dx-6.,.061);
  c+=vec3(.11,.22,.35)*ga(dx-6.,.423);
  c+=vec3(.71,.817,.96)*ga(fract(dx*.27)-.5,.018);
  float t=uv.y*.051+sec*.48;
  c+=vec3(1.,.318,.088)*ga(dx-2.64,.093)*sm(.892,.968,fract(t));
  c+=vec3(.65,.83,1.)*ga(dx-2.32,.11)*sm(.845,.902,fract(t));
  gl_FragColor=vec4(haze(c,V),1.);
 }`,{sec:tick,farol}),0,-38,0)
 floor.rotation.x=-PI/2
 for(let i=0;i<22;i++)for(let j=0;j<3;j++)for(let s of [-1,1]){
  const x=s*(26+17*j+9*rand()),height=36+rand()*58
  predio(x,height*.5-38,43-i*10,9+7*rand(),height,8+rand()*6,Math.floor(rand()*3),15)
 }
 const glows=[]
 function letreiro(id,side,idx){
  const b=bancos[id]||bancos[id%4]
  const tint=RGB(b.cor),ink=RGB(b.tinta),angle=-side*(.475+.146*Math.cos(idx*4.))
  const x=side*8.52,y=niveis[idx]+side*.713,z=-idx*espaco+(side===1?-.82:.78)
  const hit=V(x,y,z),pass=proximo(idx)+side*.125+.127
  const neon=([2,11].includes(id)?V(.38,.671,1.):id===14?V(.35,1.,.114):tint)
  const group=new T.Group();scene.add(group);group.position.copy(hit);group.rotation.y=angle
  marcas.push([group,z])
  const mask=document.createElement('canvas')
  mask.width=mask.height=512
  const cc=mask.getContext('2d');cc.fillStyle='#000';cc.fillRect(0,0,512,512)
  cc.globalCompositeOperation='lighter'
  const oclusao=new T.CanvasTexture(mask)
  const mat=(paint,mode,delay=0)=>shader(geoVS,placar,{...uniform({brand:id,paint,lightColor:neon,mode,pass,wave:angle,delay,oclusao}),sec:tick,farol})
  const plate=[4,5,9,11,14,15].includes(id)
  const span=id===4?9.45:9.66
  const skin=id===4?2.56:id===5?1.26:id===9?1.21:1.83

  objeto(group,plano3d(11.28,11.62,.57,.44,.116),mat(tint,0),0,0,-1.)
  if(plate){
   objeto(group,plano3d(span+.118,span+.118,skin,.47,.14),mat(tint,2),0,0,-.307)
   objeto(group,plano3d(span+.047,span+.047,skin,.117,.042),mat(tint,3),0,0,-.067)
   objeto(group,plano3d(span,span,skin,.394,.119),mat(tint,1),0,0,.16)
  }
  const size=(id===4?7.47:id===5?7.8:plate?8.252:9.31)/24
  const dy=id===4?-.81:0
  const tones=b.camadas||[b]
  const bodyTint=plate?ink:[1,3,8,12,13,6,7,0].includes(id)?tint:ink
  const scaleT=side===1?1:1
  const points=[]
  for(let [dx,dy1,blur,color] of [[0,0,13,'#ff0000'],[0,0,44,'#00ff00'],[.11,-.21,5,'#0000ff']]){
   cc.save();cc.translate(256+dx*512/13,256-(dy+dy1)*512/13);cc.scale(size*512/13,size*512/13);cc.translate(-12,-12)
   cc.filter='blur('+blur+'px)';cc.fillStyle=color;cc.fill(new Path2D(b.path));cc.restore()
  }
  oclusao.needsUpdate=true
  for(const layer of tones){
   let doc=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path fill="#000" d="'+layer.path+'"/></svg>')
   let shapes=doc.paths.flatMap(p=>SVGLoader.createShapes(p))
   if(!shapes.length)continue
   function letters(depth,bev,base,paint,mode){
    let g=new T.ExtrudeGeometry(shapes,{curveSegments:12,depth,bevelSize:bev,bevelThickness:bev*1.02,bevelEnabled:true,bevelSegments:4})
    g.translate(-12,-12,0)
    const o=objeto(group,g,mat(paint,mode),0,dy,base);o.scale.set(size,-size,size)
   }
   const front=tones.length>1?RGB(layer.tinta):bodyTint
   const zz=plate?.369:-.741
   letters(2.00,.08,zz,front,2)
   letters(.46,.05,zz+size*2.04,neon,3)
   letters(.93,.136,zz+size*2.55,front,4)
   let path=new Path2D(layer.path),c=document.createElement('canvas').getContext('2d')
   c.canvas.width=192;c.canvas.height=192;c.scale(8,8);c.fill(path)
   const data=c.getImageData(0,0,192,192).data
   for(let i=0;i<5300;i++){
    let a=rand(),q=rand()
    if(data[4*(Math.floor(q*192)*192+Math.floor(a*192))+3]<90)continue
    const col=front.clone().lerp(neon,.48).addScalar(.17)
    points.push((a-.5)*24*size,dy-(q-.5)*24*size,zz+3.58*size,col.x,col.y,col.z,.29+.89*rand(),.156*a+.059*q+.121*rand(),1.83)
   }
  }
  if(points.length)bursts.push(enxame(group,points,{inicio:pass-.99,duracao:.91,raio:.171,seed:id*941+35}))
  return {tint,neon,pass,hit,x,y,z}
 }
 for(let i=0;i<curva.length;i++)for(let side of [-1,1]){
   const id=curva[i][side===-1?0:1]
   const {pass,hit,neon,x,y,z}=letreiro(id,side,i)
   const height=49+rand()*15
   predio(side*22.64,height/2-38,z-6.1,15,height,14,3+i%3,pass,neon,hit)
   predio(side*16.88,-16.5,z-6.96,9.7,34,8.5,3+i%3,pass,neon,hit)
   predio(side*16.28,12.9,z-7.38,8,24+rand()*21,7.4,4,pass,neon,hit)
   predio(side*21.69,-6,z+8,9.5,64+rand()*24,7.85,1,pass,neon,hit)
   for(let j=0;j<4;j++)predio(side*(7.21+j*.277),-1.77,z-6.15+.027*j,.16,64,.274,4,pass,neon,hit)
 }
 const rib=shader(geoVS,front+comum+`
 void main(){
   vec2 p=local.xy;
   float stripe=ga(abs(local.z)-.423,.067);
   vec3 glare=keys(reflect(-normalize(V),normalize(N)));
   vec3 c=vec3(.024,.051,.108)+.156*glare;
   c+=vec3(.141,.68,.957)*(.13+stripe*.86);
   gl_FragColor=vec4(haze(c,V),1.);
 }`,{sec:tick,farol})
 for(let k of [1,4,5]){
   const z=-k*espaco-8
   const y=1+.5*(niveis[k]+(niveis[k+1]||0))
   const wt=k===5?7.8:6.09,ht=k===5?8:6.52
   for(let side of [-1,1]){
    predio(side*(wt+4),y,z,8,51,5,2,15);predio(0,y+side*(ht+1.37),z,2*wt,2.74,5,2,15)
   }
   for(let t=-3;t<=3;t+=2)for(let side of [-1,1]){
     let m=objeto(scene,cube,rib,side*(wt-.21),y,z+t);m.scale.set(.279,ht*2,.265)
     m=objeto(scene,cube,rib,0,y+side*(ht-.21),z+t);m.scale.set(2*wt,.29,.265)
   }
 }
 const cx=[0,.21,-.98,.82,-1.03,.71,-.55,.17,0]
 const focusPath=spline([[15.4,-.14,0,0,0,0],[16.13,-.61,-.44,.03,.053,4],
    ...niveis.flatMap((y,i)=>[[proximo(i)-.15,cx[i],y-.74,-.073*(i%2?-1:1),.05,(i%2?-7:7)],[proximo(i)+.261,cx[i+1],y+.4,.066*(i%2?-1:1),-.041,(i%2?2.2:-2.2)]]),
    [22.133,.13,-.71,-.018,.027,-4],[22.517,.42,.36,.012,-.007,1],[23.18,0,0,0,0,0],[24.61,-.16,.06,0,0,0]])
 function cameraAt(t,cam){
  const n=(t-t0)/periodo

  const dz=t-22.52,vel=espaco/periodo
  const z=dz<0?13.84-espaco*n:13.84-(22.52-t0)*vel-(vel-1.84)*.471*(1-Math.exp(-dz/.471))-1.84*dz
  let [x,y,yaw,pitch,roll]=focusPath(t)
  const kick=t-toque,buzz=impulso(t,toque,.34)
  const suave=soft(t,16.7,17.55)*(1.-ease(t,21.45,22.45))
  const antes=focusPath(t-.187),depois=focusPath(t+.187)
  const filtrar=(v,i)=>v+suave*.245*(antes[i]+depois[i]-2*v)
  x=filtrar(x,0);y=filtrar(y,1);yaw=filtrar(yaw,2);pitch=filtrar(pitch,3)
  roll=filtrar(roll,4)*(1.-.17*suave)
  cam.position.set(x+.19*buzz,y-.148*buzz,z)
  cam.rotation.set(pitch,-yaw,d*(roll+.42*buzz),'YXZ')
  const mm=11.+10.48*ease(t,22.339,23.122)+2.376*soft(t,22.978,23.643)-1.51*soft(t,23.603,24.533)+.633*buzz
  cam.setFocalLength(mm);seguir(t,cam);cam.updateMatrixWorld()
 }
 if(orb)scene.add(orb.group)
 return {scene,cam,farol,bg,cameraAt,dados:{simbolos:marcas.length,total:bursts.reduce((n,f)=>n+f.n,0)},setup(t,prod){
  tick.value=t
  cameraAt(t,cam)
  const n=(t-t0)/periodo,z=cam.position.z
  bg.material.uniforms.rot.value.setFromMatrix4(cam.matrixWorld)
  bg.material.uniforms.field.value=Math.tan(.5*d*cam.fov)
  for(const [m,p,depth] of blocos)m.visible=(z-p>-depth-12&&z-p<85&&t<23.44)
  for(const [m,p] of marcas)m.visible=(z-p>-12&&z-p<75&&t<23.44)
  for(const f of bursts)f.set(t)
  floor.visible=t<23.43
  let distance=12.96-1.88*Math.sin((n+.027)*tau)
  let tip=null
  if(orb){tip=orb.setup(t,cam,prod);distance=mix(distance,cam.position.z+167.,ease(t,21.674,22.451))}
  const hi=ease(t,21.916,22.545)
  return {p:tip,D:distance,gain:mix(26.4,0.,hi),protecao:.267,cap:mix(16.3,8.,hi),brilho:1.32-.763*hi,alvo:'Galerias · 11 mm'}
 }}
}
