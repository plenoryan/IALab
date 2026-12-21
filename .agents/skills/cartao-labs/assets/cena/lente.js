import {T,V,PI,mix,clamp,lin,soft,ease,gauss,uniform,screen,lib} from './base.js'

export function foco(t,z,prod,phone,orb,pag){
 const camera=prod.cam
 function at(mesh,x=0,y=0,v=0){
  return -V(x,y,v).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
 }
 const ui=(p,y,x=201)=>at(p,(x-201)/201,(437-y)*4.348/874,.001)+(t>21.84&&t<22.375?8-camera.position.z:0)
 let D=5.1,gain=43,protecao=.05,cap=17,alvo='Cartão'
 if(z<=13.45){
  if(z<7.94){
   let a=soft(z,1.06,2.15),b=soft(z,5.9,7.91)
   D=at(prod.cards[0],.805*(1-a),1.012*(1-a),.024)
   if(z>5.99)D=mix(D,ui(phone.phone,322),b)
   alvo=z<1.61?'Marca gravada':z<5.945?'Chromatic':z<7.67?'Fluxo do cartão':'Cartão na tela'
   gain=(1-soft(z,5.3,6.25))*mix(57,78,soft(z,1.4,2.37))+24*soft(z,5.3,6.25)
   protecao=.065+.075*gauss(z,3.37,1.5)
   cap=16
  }else{
   const rise=soft(z,10.44,11.70)
   D=ui(phone.phone,mix(322,407,rise),mix(201,248.8,rise));gain=36;protecao=.066;cap=12
   if(z>=12.35)gain*=1-soft(z,12.35,12.95)
   alvo=z<10.5?'Carrossel':'Ícone Maps'
  }
 }else if(t<11.912){
   D=orb.cam.position.z-1.;gain=0;protecao=.15;cap=5
   alvo='Rota e marcadores'
 }else if(t<22.375){
  const y=437-23*soft(t,12.73,13.52)+35*soft(t,14.34,14.61)-39*soft(t,14.73,15.47)+30*soft(t,15.82,16.36)+204*soft(t,16.67,16.975)+105*soft(t,17.43,18.19)
  const x=201-47.5*gauss(t,13.686,.19)-139*gauss(t,14.624,.304)-85*gauss(t,15.495,.31)+36*gauss(t,18.273,.27)
  D=ui(phone.phone,y,x);gain=34;cap=15;protecao=.084
  if(t<12.6)gain*=soft(t,11.985,12.58)
  if(t<13.54)alvo='Retorno do mapa'
  else if(t<14.21)alvo='Ícone LABS'
  else if(t<14.87)alvo='Ana em Recentes'
  else if(t<15.82)alvo='Enviar'
  else if(t<16.85)alvo='Teclado · 1'
  else if(t<17.48)alvo=t<17.22?'Teclado · 0':'Teclado · 0 novamente'
  else if(t<18.32)alvo='Conferir e enviar'
  if(t>=18.32&&t<20.68){
    const point=camera.position.z-pag.alvo.position.z
    D=mix(D,point,soft(t,18.32,18.633))
    gain=30+16*gauss(t,19.41,.389);protecao=.095;cap=11
    alvo=t<20.08?'€100 em trânsito':'Encaixe do valor no aviso'
  }
  if(t>=20.68){D=ui(pag.segundo,656);gain=33;protecao=.076;alvo='Notificação recebida'}
 }else{
   D=at(prod.cards[0],.445,.23,.022)
   gain=mix(52,26,soft(t,22.57,22.88))+17*soft(t,23.06,23.36)
   protecao=.047+.061*soft(t,22.58,23.17);cap=15-8*gauss(t,22.94,.202)
   alvo='Marca e cartão em primeiro plano'
 }
 if(t>=22.086&&t<22.375){D=mix(D,at(prod.cards[0],0.,0.,.024),soft(t,22.09,22.274));gain=30;cap=12;alvo='Passagem da lâmina'}
 const pulse=gauss(z,6.96,.56)+gauss(t,15.53,.13)*.35+gauss(t,17.41,.079)*.4+gauss(t,19.64,.52)*.07+gauss(t,20.063,.152)*.29
 const brilho=.58+.63*pulse+.17*gauss(t,.37,.22)+.22*gauss(t,10.97,1.03)
 return {D:Math.max(.004,D),gain,protecao,cap,brilho,alvo}
}
export function optica(w,h,target,draw,ortho,world){
 const plate=target(),spark=target(.25),fog=target(.125)
 const params=uniform({fig:null,fActive:0,segundo:0,raw:null,dist:null,mapZ:world.depthTexture,orb:world.texture,res:new T.Vector2(w,h),portal:0,centro:V(),foco:3,ganho:10,margem:.04,cap:19,time:0,range:new T.Vector2(.045,70),depthMode:0,inWorld:0})
 const prep=new T.Scene()
 screen(prep,lib+`
 uniform sampler2D fig,raw,dist,orb,mapZ; uniform float fActive,segundo;uniform vec2 res,range;
 uniform float time,portal,foco,ganho,margem,cap,depthMode,inWorld;
 uniform vec3 centro;
 void main(){
   vec2 uv=coord;
   vec3 c=texture2D(raw,uv).rgb;
   float d=texture2D(dist,uv).x;
   float z=(range.x*range.y)/(range.y-d*(range.y-range.x));
   float mapMix=0.;
   if(portal>.0){
    vec2 v=(uv-centro.xy)*vec2(res.x/res.y,1.);
    float k=length(v)/max(.001,centro.z);
    mapMix=sm(1.012,.96,k)*portal;
    c=mix(c,texture2D(orb,uv).rgb,mapMix);
    c+=vec3(.41,.82,1.)*ga(k-1.,.052)*.18*portal;
   }
   if(mapMix>0.){
    float zm=texture2D(mapZ,uv).x;
    float dMap=.004*24./(24.-zm*(24.-.004));
    if(mapMix>.50)z=dMap;
   }
   if(depthMode>.5){
     float val=clamp(1.-z/12.,0.,1.);
     float q=floor(val*65535.+.5);
     if(depthMode>1.5)gl_FragColor=vec4(floor(q/256.)/255.,mod(q,256.)/255.,0.,1.);
     else gl_FragColor=vec4(vec3(val),1.);
     return;
   }
   float d0=1.-foco/z;
   float coc=sign(d0)*min(cap,ganho*max(0.,abs(d0)-margem))*res.y/1080.;
   if(fActive>.5){
    vec4 layer=texture2D(fig,uv);

    if(segundo>30.73&&segundo<32.02&&uv.x>.327&&uv.y<.56&&d<.99999)layer=vec4(0.);
    c=c*(1.-layer.a)+layer.rgb;
    coc*=1.-layer.a;
   }
   gl_FragColor=vec4(c,.5+.5*coc/(cap*res.y/1080.));
 }`,params)
 const fin=new T.Scene(),bloom=new T.Scene(),blur=new T.Scene()
 const u=uniform({plate:plate.texture,halfLight:spark.texture,spread:fog.texture,res:new T.Vector2(w,h),strength:1,limit:16,weight:1,tempo:0})
 screen(bloom,lib+`
 uniform sampler2D plate;uniform vec2 res;
 void main(){
   vec3 light=vec3(0.);
   for(int i=0;i<9;i++){
     vec2 p=vec2(float(i%3)-1.,float(i/3)-1.)*1.37/res;
     vec4 a=texture2D(plate,coord+p);
     vec3 rgb=a.rgb;
     float high=max(rgb.r,max(rgb.g,rgb.b)),low=min(rgb.r,min(rgb.g,rgb.b));
     float luminance=dot(rgb,vec3(.245,.68,.075));
     float pass=sm(.638,1.,luminance+.241*(high-low));
     light+=pass*rgb*mix(.23,1.,sm(.075,.49,high-low))*.1111;
   }
   gl_FragColor=vec4(light,1.);
 }`,u)
 screen(blur,lib+`
 uniform sampler2D halfLight; uniform vec2 res;
 void main(){
   vec3 value=vec3(0.);
   for(int j=0;j<20;j++){
    float a=float(j)*2.39996;
    vec2 off=vec2(cos(a),sin(a))*(4.+float(j)*1.41)*res.y/1080./res;
    value+=texture2D(halfLight,coord+off).rgb;
   }
   gl_FragColor=vec4(value/20.,1.);
 }`,u)
 let finish=screen(fin,lib+`
 uniform float limit,weight,strength,tempo;
 uniform sampler2D plate,halfLight,spread;
 uniform vec2 res;
 void main(){
   vec2 p=coord-.5;
   vec4 raw=texture2D(plate,coord);
   float d=dot(p,p);
   float coc=(2.*raw.a-1.)*limit;
   float radius=abs(coc);
   vec3 rgb=raw.rgb;
   if(radius>.61){
     vec3 sum=raw.rgb;float w=1.;
     float turn=hash(floor(gl_FragCoord.xy))*.63;
     for(int i=0;i<32;i++){
       float j=float(i)+.5;
       float a=j*2.39996+turn;
       float len=radius*sqrt(j/32.);
       vec4 s=texture2D(plate,coord+len*vec2(cos(a),sin(a))/res);
       float other=(s.a*2.-1.)*limit;
       float gate=coc>0.?sm(-.05*radius,.24*radius,other):sm(.0,.25,-other);
       float wi=.9*gate*(.925+.51*sm(.68,1.,max(s.r,max(s.g,s.b))));
       sum+=wi*s.rgb;w+=wi;
     }
     rgb=mix(raw.rgb,sum/w,sm(.61,1.7,radius));
   }
   vec3 localLight=texture2D(halfLight,coord).rgb;
   vec3 broadLight=texture2D(spread,coord).rgb;
   vec3 halo=.26*broadLight;
   for(int j=0;j<8;j++){
     float a=6.283185*float(j)/8.;
     vec2 shift=vec2(cos(a),sin(a))*res.y/1080./res;
     halo+=texture2D(halfLight,coord+shift*6.).rgb*.043;
     halo+=texture2D(spread,coord+shift*32.).rgb*.024;
   }
   float l=dot(rgb,vec3(.2126,.7152,.0722));

   rgb+=halo*strength*(1.-sm(.45,.98,l))*(1.-rgb*.48);
   rgb=mix(vec3(dot(rgb,vec3(.24,.66,.10))),rgb,1.046);
   rgb*=(1.021-.218*d);
   rgb+=.011*(hash(gl_FragCoord.xy+fract(tempo*9.)*53.)-.5);
   gl_FragColor=vec4(clamp(rgb,0.,1.)*weight,weight);
 }`,u)
 finish.material.transparent=true;finish.material.blending=T.CustomBlending;finish.material.blendEquation=T.AddEquation;finish.material.blendSrc=T.OneFactor;finish.material.blendDst=T.OneFactor
 function process({master,fig,src,cam,t,z,portal,centro,focus,mode},dest,weight,clear){
  const m=params
  m.segundo.value=master;m.fig.value=fig;m.fActive.value=fig?1:0;m.raw.value=src.texture;m.dist.value=src.depthTexture;m.range.value.set(cam.near,cam.far)
  m.foco.value=focus.D;m.ganho.value=focus.gain;m.margem.value=focus.protecao;m.time.value=t;m.cap.value=focus.cap
  m.inWorld.value=src===world?1:0
  m.depthMode.value=mode;m.portal.value=portal;m.centro.value.copy(centro)
  if(mode){draw(null,prep,ortho,true);return}
  u.weight.value=weight;u.strength.value=focus.brilho;u.limit.value=focus.cap*h/1080;u.tempo.value=t
  draw(plate,prep,ortho,true)
  draw(spark,bloom,ortho,true)
  draw(fog,blur,ortho,true)
  draw(dest,fin,ortho,clear)
 }
 return process
}
