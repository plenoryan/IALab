import {perfil} from './telas.js'
import {T,V,d,spline,soft,ease,gauss,mix,uniform,geoVS,front,studio,shader,objeto,plano3d,textura} from './base.js'

const eventos=[[7.748,248.5,412],[13.69,153.5,412],[14.624,77.5,456],[15.495,164.3,422.8],[16.57,81,438],[17,201,645],[17.41,201,645],[18.273,241,748]]
const mapa=spline([
 [7.012,714,1290,53,-27,1.48],[7.254,486,620,39,-17,1.34],[7.407,342,469,34,-13,1.16],
 [7.562,268,446,26,-1,1.05],[7.733,248,412,21,6,1.02],[7.847,275,433,26,-2,.99],
 [7.978,359,543,35,-18,.86],[8.163,662,804,52,-24,.68]
])


const gesto=spline([
 [12.95,2090,1440,172, -4,182, -8],
 [13.10,1968,1197,162, -8,194,-21],
 [13.21,1756,1002,144, -6,195,-33],
 [13.33,1566, 770,109,  6,190,-12],
 [13.43,1335, 605, 79, 17,179, 34],
 [13.53,1047, 533, 57, 19,143, 12],
 [13.61, 868, 531, 33, 13,127, -2],
 [13.69, 820, 537, 14,  9,125,  0],
 [13.75, 841, 552, 22,  3,119,  7],
 [13.89, 935, 594, 31, -4,111, 13],
 [14.02, 974, 575, 30, -6, 93,  4],
 [14.24, 967, 550, 27,  1, 93, -4],
 [14.41, 893, 567, 23,  8, 95,-10],
 [14.54, 876, 626, 17,  6,105, -4],
 [14.624,906, 644, 15,  3,110,  0],
 [14.70, 962, 685, 22,  0,100,  7],
 [14.76,1048, 709, 26, -3, 99, 10],
 [14.83,1061, 728, 29, -5,103, 12],
 [15.01,1111, 779, 33, -3,103,  2],
 [15.23,1045, 805, 29,  5,107, -9],
 [15.41,1034, 724, 20,  6,117, -3],
 [15.495,1025,710, 16,  5,120,  0],
 [15.61,1010, 730, 21,  4,109,  3],
 [15.85, 973, 752, 29, 10, 93,  5],
 [16.04, 892, 725, 28, 15, 88, 10],
 [16.29, 776, 673, 22, 11, 96,  6],
 [16.49, 725, 629, 17,  2,105,  1],
 [16.57, 717, 614, 16, -4,105, -4],
 [16.66, 738, 657, 21,-11, 99,-16],
 [16.80, 849, 867, 23,-15, 95, -7],
 [16.94, 967, 931, 16, -2,102,  4],
 [17.00, 974, 925, 15,  3,102,  1],
 [17.18, 973, 915, 20,  5, 99, -4],
 [17.32, 962, 909, 16,  4,100, -1],
 [17.41, 954, 897, 15,  2,100,  1],
 [17.55, 981, 895, 19, -2, 93,  5],
 [17.73,1029, 901, 21, -4, 88, -2],
 [17.93,1033, 924, 20,  2, 85, -8],
 [18.12,1015, 949, 15,  6, 84, -4],
 [18.273,1005,958, 18,  7, 83,  0],
 [18.36,1004, 960, 23,  6, 81,  0]
])

const saida=spline([
 [17.846,314,723,31,-11,1.32],[18.07,269,762,23,6,1.26],[18.274,241,748,18,11,1.20],
 [18.422,331,816,39,-7,1.03],[18.556,783,1314,51,-15,.98],[18.92,1143,1492,77,-27,.75]
])
const eixoLongitudinal=V(.41,-.563,0).normalize()
export function modelo(){

  const pts=[[0,0,.176],[.982,-.485,.153],[.452,-.618,.102],[.097,-1.114,.156]]
  const s=new T.Shape()
  for(let i=0;i<pts.length;i++){
    const [x,y,r]=pts[i],a=pts[(i+3)%4],b=pts[(i+1)%4]
    const point=p=>{const k=r/Math.hypot(p[0]-x,p[1]-y);return [mix(x,p[0],k),mix(y,p[1],k)]}
    if(i===0)s.moveTo(...point(a));else s.lineTo(...point(a))
    s.quadraticCurveTo(x,y,...point(b))
  }
  s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.104,curveSegments:15,bevelEnabled:true,bevelSize:.078,bevelThickness:.065,bevelSegments:9})

  const attr=g.getAttribute('position'),norm=g.getAttribute('normal'),cluster=new Map(),keys=[]
  for(let i=0;i<attr.count;i++){
    const p=V().fromBufferAttribute(attr,i)
    const k=p.toArray().map(a=>Math.round(a*10000)).join('_')
    keys.push(k);if(!cluster.has(k))cluster.set(k,V())
    cluster.get(k).add(V().fromBufferAttribute(norm,i))
  }
  for(let i=0;i<attr.count;i++){let n=cluster.get(keys[i]).normalize();norm.setXYZ(i,n.x,n.y,n.z)}

  const shade=textura((c,w,h)=>{
    c.translate(.5*w,.5*h);c.scale(w*.49,-h*.49);c.translate(-.42,.58)
    c.beginPath();for(const p of s.getPoints(14))c.lineTo(p.x,p.y);c.closePath()
    c.strokeStyle='white';c.fillStyle='white';c.lineJoin='round';c.lineWidth=.113
    c.fill();c.stroke()
  },512,512)
  return {g,shade}
}
const dados=`
uniform mat4 visor;
uniform sampler2D tela;
uniform float toque,altura,tempo;
vec3 ler(vec2 ponto){return texture2D(tela,clamp(vec2(.5)+ponto/vec2(2.,4.348),.003,.997)).rgb;}
`
const cristal=front+studio+dados+`
void main(){
  vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
  vec3 screenPoint=(visor*vec4(W,1.)).xyz;
  vec3 nd=normalize(mat3(visor)*n),vd=normalize(mat3(visor)*v);
  vec2 a=screenPoint.xy-(screenPoint.z-.001)*vd.xy/max(.23,vd.z);
  float f=abs(dot(n,v)),g=pow(1.-f,2.);
  vec2 lens=vec2(local.x-.36,local.y+.54);
  vec2 uv=a-nd.xy*.045-lens*.039;
  vec3 refracted=ler(uv)*.56+.11*(ler(uv+vec2(.014,0.))+ler(uv-vec2(.014,0.))+ler(uv+vec2(0.,.014))+ler(uv-vec2(0.,.014)));
  float top=sm(-1.02,-.13,local.y+.2*local.x);
  vec3 shell=mix(vec3(.019,.087,.586),vec3(.032,.527,.96),top);
  vec3 color=mix(shell,refracted*.81+.033,.425);
  float diagonal=local.y-.39*local.x;
  float band=diagonal+.426+.105*sin(tempo*4.3)+.053*toque;
  color+=vec3(.222,.375,.482)*ga(band,.121);
  color+=vec3(.132,.245,.327)*ga(band-.082,.027);
  color+=vec3(.123,.279,.408)*ga(diagonal+1.15,.159);
  float side=sm(.163,.117,local.z),rim=ga(local.z-.144,.012);
  vec3 internal=mix(vec3(.002,.03,.135),vec3(.02,.282,.638),top);
  color=mix(color,internal,side);
  color+=vec3(.785,.978,1.)*rim;
  color+=reflection(r,.052)*(.061+.251*side);
  color+=vec3(.599,.898,1.)*ga(local.z-.159,.0102)*.49;
  color+=vec3(.24,.599,1.)*pow(.5+.5*dot(n,normalize(vec3(-.74,.32,.55))),4.)*(1.-f);
  color+=vec3(.103,.176,.226)*toque*ga(length(local.xy),.378);
  color+=vec3(.103,.306,.648)*ga(local.z+.017,.023);
  color=mix(color,vec3(.012,.031,.172),sm(.39,.94,g)*.89);
  color*=1.-.38*ga(local.z-.089,.031);
  color+=vec3(.102,.321,.433)*ga(local.z-.115,.012);

  float spinning=sm(13.,13.28,tempo)*sm(13.681,13.556,tempo);
  color=mix(color,color*vec3(.47,.73,.92)+vec3(.024,.093,.174)*rim,spinning);
  color+=spinning*(vec3(.306,.438,.491)*ga(local.z-.138,.018)-vec3(.049,.076,.104)*ga(local.z-.052,.027));
  gl_FragColor=vec4(color,1.);
}`
const sombra=front+dados+`
uniform sampler2D matte;
void main(){
  vec2 p=(visor*vec4(W,1.)).xy;
  if(rect(p,vec2(1.,2.174),.274)>.0)discard;
  float a=0.;
  for(int i=0;i<20;i++){
    float j=float(i)+.5;
    vec2 d=vec2(cos(j*2.4),sin(j*2.4))*sqrt(j/20.);
    a+=texture2D(matte,vUv+d*(.063+.12*altura)).a*.05;
  }
  gl_FragColor=vec4(.003,.026,.121,a*(.31+.16*toque));
}`
const relevo=front+studio+`
uniform sampler2D icon;uniform float lift;
void main(){
  vec3 n=normalize(N),r=reflect(-normalize(V),n);
  vec3 c=texture2D(icon,.5+local.xy/64.).rgb;
  vec3 prism=mix(vec3(.044,.079,.268),vec3(.465,.638,.82),sm(-5.,5.,local.z))+.23*reflection(r,.043);
  prism+=ga(local.z+.91,1.8)*vec3(.212,.376,.565);
  c=mix(c,prism,sm(4.999,4.36,local.z)*sm(.023,.51,lift));
  c+=vec3(.762,.882,1.)*ga(local.z-4.12,.288)*.62*lift;
  gl_FragColor=vec4(c,1.);
}`
const sobTecla=front+`
uniform float lift;
void main(){
  float k=rect(local.xy-vec2(1.5,-4.),vec2(32.),15.3);
  float e=sm(15.,-8.,k);
  gl_FragColor=vec4(.014,.052,.176,lift*e*.715);
}`

function formasDePagamento(group,phone){
 const foto=new T.Texture(phone.view.ic.labs)
 foto.anisotropy=8;foto.needsUpdate=true
 const caixa=textura((c,w,h)=>{
   c.scale(5,5)
   c.letterSpacing='-.76px';c.font='20px Inter'
   c.fillStyle='#fff';c.textAlign='center';c.fillText('Enviar',55,26.3)
 },550,200)
 const u=uniform({foto,caixa,ts:0,press:0,roll:0,amt:0,opened:0,half:new T.Vector2(),down:0,cup:0})
 const disk=plano3d(60,60,29.999,9,2.35)
 const disc=objeto(group,disk,shader(geoVS,front+studio+`
  uniform sampler2D foto;
  uniform float press,roll,ts;
  void main(){
   vec3 v=normalize(V),n=normalize(N),r=reflect(-v,n);
   vec2 p=local.xy;
   float radius=length(p);
   vec3 c=texture2D(foto,.5+p/60.).rgb;
   vec3 glossy=reflection(r,.086);
   vec3 side=vec3(.017,.039,.226)+glossy*vec3(.27,.43,.53)+vec3(.12,.254,.665)*ga(local.z-2.72,.39);
   c=mix(side,c,sm(4.16,4.475,local.z));
   c+=vec3(.46,.81,.99)*ga(radius-28.735,.72)*(.93+.28*dot(n,v));
   c+=vec3(.21,.36,.98)*ga(local.z+2.,2.);
   c+=vec3(.051,.159,.25)*(roll+.47*press)*ga(p.x-.71*p.y+39.-169.*(ts-14.625),9.);
   c+=vec3(.044,.12,.216)*press*ga(length(p-vec2(19.,-9.)),12.);
   gl_FragColor=vec4(c,1.);
  }`,u))

 const vs='uniform vec2 halfExtent;\n'+geoVS.replace('local=position;',`
   vec3 point=position;
   point.xy*=halfExtent.y/32.;
   point.x+=sign(point.x)*(halfExtent.x-halfExtent.y-1.0*halfExtent.y/32.);
   local=point;`).replace('modelMatrix*vec4(position','modelMatrix*vec4(point')
 u.halfExtent=u.half
 const base=plano3d(66,64,31.9999,7.8,2.08)
 const button=objeto(group,base,shader(vs,front+studio+`
 uniform float ts,amt,opened,down,cup;
 uniform vec2 halfExtent;
 uniform sampler2D caixa;
 float edge(vec2 p,vec2 a,vec2 b){
   vec2 u=b-a;
   return length(p-a-u*clamp(dot(p-a,u)/dot(u,u),0.,1.));
 }
 void main(){
  vec3 v=normalize(V),n=normalize(N),r=reflect(-v,n);
  vec2 b=halfExtent;
  vec2 p=local.xy;
  float d=rect(p,b,b.y);
  float fy=sm(-b.y,b.y,p.y+.07*p.x);
  float contact=ga(length(p-vec2(42.,-9.)),29.);
  vec3 ink=vec3(.018,.07,.183);
  vec3 shallow=vec3(.094,.269,.733);
  vec3 paper=mix(vec3(.799,.898,1.),vec3(.996,.999,1.),fy);
  vec3 c=mix(shallow,paper,sm(.09,.92,cup));
  c+=vec3(.034,.053,.084)*ga(p.x-.54*p.y+100.-407.*(ts-14.85),26.);
  c-=vec3(.2,.08,.013)*down*contact;
  float key=sm(.65,.957,amt);
  c=mix(c,vec3(.141,.2,.302),key);
  ink=mix(ink,vec3(.682,.757,.878),key);
  vec2 px=p/vec2(1.-.08*down,1.-.134*down);
  vec3 sky=reflection(r,.049);
  vec3 wall=vec3(.041,.16,.436)+.437*sky;
  wall+=vec3(.156,.43,.518)*ga(local.z-2.3,.37);
  c=mix(wall,c,sm(3.39,3.886,local.z));
  c+=vec3(.177,.226,.286)*ga(d+1.9,.88)*(.36+sky)*(1.-amt);
  vec2 arrow=px-vec2(-42.*opened,-.31);
  arrow/=max(.003,(1.-sm(.018,.44,amt))*sm(.23,.8,cup));
  float shaft=edge(arrow,vec2(-7.,-7.),vec2(6.,6.));
  float head=min(edge(arrow,vec2(6.,-6.),vec2(6.,6.)),edge(arrow,vec2(6.,6.),vec2(-6.,6.)));
  float arrowMask=sm(1.69,.68,min(shaft,head))*sm(.23,.71,cup)*(1.-sm(.097,.47,amt));
  vec2 text=(px-vec2(16.-32.*amt,0.))/(vec2(110.,40.)*(1.+.1*amt))+.5;
  float signMask=texture2D(caixa,clamp(text,.001,.999)).a;
  signMask*=sm(.586,.825,opened)*sm(3.43,3.89,local.z);
  c=mix(c,ink,max(signMask,arrowMask));
  vec2 paperplane=px-vec2(37.,0.);
  float fold=min(min(edge(paperplane,vec2(-10.,0.),vec2(12.,10.)),edge(paperplane,vec2(12.,10.),vec2(6.,-10.))),min(edge(paperplane,vec2(6.,-10.),vec2(-3.,-2.)),min(edge(paperplane,vec2(-3.,-2.),vec2(12.,10.)),edge(paperplane,vec2(-3.,-2.),vec2(-10.,0.)))));
  c=mix(c,ink,sm(1.38,.46,fold)*sm(.779,.997,amt));
  gl_FragColor=vec4(c,1.);
 }`,u))
 button.frustumCulled=false
 return function update(t){
   disc.visible=t>=14.177&&t<16.088
   button.visible=t>14.682&&t<16.088
   if(!disc.visible)return 0
   const {x,y,r,h,bx,by,bw,bh,bz,tap,push,pay,open,bend,ring}=perfil(t)
   u.ts.value=t;u.press.value=push;u.roll.value=bend;u.down.value=tap;u.opened.value=open;u.amt.value=pay;u.cup.value=ring
   disc.position.set(x-201,437-y,.375+h)
   disc.rotation.set(-.114*bend+.038*push,-.239*bend-.031*push,.112*bend)
   disc.scale.set(r/30,r/30,Math.max(.012,Math.min(.993,h/10.3)))
   if(button.visible){
    const flat=1.-soft(t,15.911,16.079)
    const depth=flat*ease(t,14.647,14.72)
    button.position.set(bx-201,437-by,.291+flat*bz)
    button.rotation.set(-.071*gauss(t,15.698,.074),.073*gauss(t,14.84,.192)+.035*tap,-.011*gauss(t,15.82,.11))
    button.scale.set(1,1,Math.max(.012,depth))
    u.half.value.set(Math.max(bh,bw),bh)
   }
   return mix(1.36*h,(bz+4.16)*ring,ease(t,14.649,14.803))*(1.-soft(t,15.911,16.079))
 }
}
export function guia(scene,phone,camera){
  const grupo=new T.Group();scene.add(grupo)
  const cobrar=formasDePagamento(grupo,phone)
  const {g,shade}=modelo()
  const visor=new T.Matrix4()
  const U=uniform({visor,tela:phone.view.texture,matte:shade,altura:0,toque:0,tempo:0})
  const objetoGuia=objeto(grupo,g,shader(geoVS,cristal,U)),penumbra=objeto(grupo,new T.PlaneGeometry(2.04,2.04),shader(geoVS,sombra,U,{transparent:true,depthWrite:false}))
  const badges=['maps','iconeCartao'].map(id=>new T.Texture(phone.view.ic[id]))
  badges.forEach(k=>{k.anisotropy=8;k.needsUpdate=true})
  const K=uniform({lift:0,icon:badges[0]})
  const key=objeto(grupo,plano3d(64,64,15.55,10,3.58),shader(geoVS,relevo,K))
  const keyShade=objeto(grupo,new T.PlaneGeometry(108,108),shader(geoVS,sobTecla,K,{transparent:true,depthWrite:false}))
  const clean=()=>{grupo.visible=false}
  function update(t,z){
    const first=t<9
    grupo.visible=phone.phone.visible&&((t>7.012&&t<8.152)||(t>12.95&&t<18.92))
    if(!grupo.visible)return
    grupo.position.copy(phone.phone.position);grupo.quaternion.copy(phone.phone.quaternion)
    grupo.scale.setScalar(1/201)
    visor.copy(phone.phone.matrixWorld).invert()
    const encontro=!first&&t<18.273
    const [x,y,high,az,size,torcao=0]=(first?mapa:encontro?gesto:saida)(t)
    let pulse=0
    let nearest=10,indice=0
    for(let i=0;i<eventos.length;i++){
      const delta=t-eventos[i][0],s=Math.abs(delta)
      if(s<nearest){nearest=s;indice=i}
      if(s>.224)continue
      pulse+=gauss(delta,0.,i===1?(delta<0?.036:.047):(delta<0?.063:.078))
    }
    const [at,X,Y]=eventos[indice]
    const toque=1.-ease(nearest,.006,first?.144:encontro?(indice===1?.063:indice===4||indice===5?.076:.104):.198)
    const warm=first?soft(t,7.37,7.646):soft(t,13.31,13.571)
    const tap=first?gauss(z,12.265,.094):gauss(t,13.695,.072)
    const lift=warm*(first?1-soft(t,7.679,7.784):1-soft(t,13.619,13.738))
    key.visible=keyShade.visible=lift>.0001
    let extra=cobrar(t)
    if(key.visible){
      const k=first?0:1,sz=1-(first?.191:.18)*tap+.19*lift
      K.lift.value=lift;K.icon.value=badges[k]
      key.scale.set(sz,sz,Math.max(.014,lift))
      const center=first?248.5:153.5
      key.position.set(center-201,25+3.23*lift,.242+11.32*lift)
      key.rotation.set(-.147*lift,-.184*lift,.038*lift)
      keyShade.position.set(center-201,24,.207)
      keyShade.scale.set(sz,sz,1)
      extra=16.47*lift
    }
    const exit=first?1.:1.-ease(t,18.293,18.627)

    const painel=36*ease(t,13.729,13.846)*(1.-ease(t,13.976,14.145))
    const elevation=.816*high*(1.-.988*pulse)+extra+painel
    const pointer=objetoGuia
    const apoio=V(X-201,437-Y,.389+elevation)
    let sc
    if(encontro){

      camera.updateMatrixWorld()
      grupo.updateWorldMatrix(true,false)
      const inv=new T.Matrix4().copy(grupo.matrixWorld).invert()
      const olho=camera.position.clone().applyMatrix4(inv)
      const raio=V(x/960-1.,1.-y/540,.5).unproject(camera).applyMatrix4(inv).sub(olho)
      const pos=olho.addScaledVector(raio,(apoio.z-olho.z)/raio.z)
      const dz=-pos.clone().applyMatrix4(grupo.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
      const unidade=201*dz/(540*camera.projectionMatrix.elements[5])
      sc=unidade*size*(1.-.115*pulse+.028*gauss(nearest,.086,.056))
      pointer.rotation.set(d*(-13+6*pulse),d*(-8-4*pulse),az*d,'ZXY')
      pointer.rotateOnAxis(eixoLongitudinal,d*torcao*(1.-pulse))
      pointer.position.copy(pos).sub(V(0,0,.052).multiplyScalar(sc).applyQuaternion(pointer.quaternion))
    }else{
      sc=(.57+.43*exit)*size*44.6*(1.-.139*pulse+.074*gauss(nearest,.114,.046))
      pointer.rotation.set(d*(-14+7*pulse+20*Math.sin(4.17*t)*(1.-pulse)),d*(-6-6*pulse-29*(1.-warm)+14*Math.cos(3.83*t)*(1.-pulse)),az*d,'ZXY')
    }
    pointer.scale.setScalar(sc)

    const ler=soft(t,14.02,14.4)*(1.-soft(t,17.77,18.18))
    const tip=V(-.023-.099*ler,.009+.081*ler,-.061).multiplyScalar(sc).applyQuaternion(pointer.quaternion)
    if(encontro)pointer.position.lerp(apoio.sub(tip),toque)
    else pointer.position.set(x-201,437-y,.389+elevation).lerp(apoio,toque).sub(tip)
    penumbra.rotation.z=az*d
    penumbra.scale.setScalar(sc*1.07)
    const dark=V(.42,-.58,0).multiplyScalar(sc).applyQuaternion(penumbra.quaternion)
    penumbra.position.set(pointer.position.x+.26*elevation+dark.x,pointer.position.y-.42*elevation+dark.y,.31)
    U.altura.value=Math.min(1.,elevation/36);U.toque.value=pulse;U.tempo.value=t
  }
  clean()
  update.guia=objetoGuia;update.sombra=penumbra
  return {update,clean}
}
