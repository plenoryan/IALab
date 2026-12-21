import {impulso} from './velocidade.js'
import {formar,palco,disposicao} from './impacto.js'
import {iluminar} from './cor.js'
import {T,V,Q,d,PI,tau,ease,soft,spline,gauss,mix,lin,screen,shader,uniform,plano3d,objeto,geoVS,front,lib,studio,textura} from './base.js'
import {SVGLoader} from './lib/SVGLoader.js'

export const beat=`
float exitAt(vec2 cell){
  vec2 uv=(cell+.5)/vec2(72.,45.);
  return 6.065+.755*(1.-uv.x)+.16*hash(cell+41.1)+.061*sin(uv.y*7.+uv.x*5.);
}
float joinAt(vec2 cell){
  vec2 uv=(cell+.5)/vec2(72.,45.);
  return 7.26+.48*uv.x+.112*hash(cell+1.89)+.036*sin(uv.y*9.);
}`
const destroy=beat+formar+`
vec3 revelar(vec3 c,vec3 pos,vec3 n,float t,float pack){
 if(pack<.1)return c;
 float time=t+18.89;
 float u=sm(22.367,22.782,time);
 float r=pos.x-.524*pos.y+2.61-5.38*u;
 float hit=sm(.4,-.391,r);
 vec3 reflection=vec3(.34,.671,1.)*(.31+.69*abs(n.x))*(.048+.33*(1.-abs(n.z)));
 float edge=ga(r,.209);
 vec3 rim=vec3(.124,.421,.982)*pow(1.-abs(n.z),1.48);
 float on=sm(22.357,22.523,time);
 vec3 shade=mix(c*.036+rim*.89+reflection*.27,c,max(hit,sm(22.643,22.89,time)))+on*(c*.31+vec3(.275,.481,.619))*edge;
 vec3 perfil=mix(vec3(.061,.131,.27),vec3(.345,.693,.97),ga(pos.x+.11*pos.y,.066));
 perfil+=vec3(.227,.375,.454)*ga(pos.y-.7,.633);
 return mix(perfil,shade,sm(22.375,22.567,time));
}

uniform mat4 inv,voltaInv;uniform float volta;
vec3 fragmentos(vec3 rgb,float tm,vec3 pos){
 vec2 p=(inv*vec4(pos,1.)).xy;
 vec2 cell=floor(vec2(.5-p.y/3.422,.5+p.x/2.16)*vec2(72.,45.));
 float age=tm-exitAt(cell);
 if(age>=0.)discard;
 return rgb+(.5+1.*hash(cell))*vec3(.42,.75,1.)*sm(-.075,-.008,age);
}`
const pale=`
 uniform float t,kind,closeup,hot,abertura,pack;
 uniform vec3 pigmento;
 uniform float mistura;
 uniform vec2 res;

 uniform mat4 blocks[5];

 vec3 film(float x){
  vec3 c0=vec3(.008,.042,.225),c1=vec3(.09,.206,.911),c2=vec3(.127,.411,.97),c3=vec3(.316,.669,1.),c4=vec3(.463,.839,.998),c5=vec3(.787,.917,1.);
  float h=1.-abs(mod(x,2.)-1.);
  vec3 a=mix(c0,c1,sm(-.07,.34,h));a=mix(a,c2,sm(.22,.49,h));a=mix(a,c3,sm(.365,.659,h));
  return mix(mix(a,c4,sm(.61,.91,h)),c5,sm(.79,1.03,h));
 }
 float shadowMask(vec3 p,vec3 L){
  float v=1.;
  for(int i=0;i<5;++i){
    if(float(i)==kind)continue;
    vec3 d=(blocks[i]*vec4(p,1.)).xyz,dir=mat3(blocks[i])*L;
    float h=-d.z/(dir.z+.0001);
    if(h>.006 && h<3.8){
     float dist=rect(d.xy+h*dir.xy,vec2(1.08,1.711),.123);
     float sh=sm(.04+.49*h,-.01-.40*h,dist);
     v*=1.-.78*sh*exp(-.85*h);
    }
  }
  return v;
 }
 void main(){
  vec3 n=normalize(N),v=normalize(V);
  vec3 r=reflect(-v,n);
  vec2 p=local.xy;
  vec2 s=p/vec2(2.16,3.422);
  float fringe=sm(.995,.56,abs(dot(n,normalize(cross(dFdx(W),dFdy(W))))));
  float rim=1.-abs(dot(n,v));
  float f=fract(t*.093);
  vec3 rr=normalize(r+vec3(.10*sin(t*1.46)+.31*hot,.045*cos(t*2.1),0));
  vec3 light=reflection(rr,.12);
  float lx=rr.x-.46*rr.y;
  float phase=.46+.407*s.x-.683*s.y+.414*rr.x+.335*rr.y+.152*sin(s.y*5.2+s.x*2.1+.8*rr.y)+.056*sin(1.34*t);
  float shine=ga(lx+.39,.29)+.24*ga(lx+.13,.062);
  float coat=dot(light,vec3(.27,.58,.15));
  float spec=sm(.55,1.55,coat);
  float t1=hash(floor(s*vec2(2400.,3800.)))-.5;
  float t2=noise(s*vec2(4.,2700.))-.5;
  float area=max(fwidth(s.x),fwidth(s.y));
  float grain=noise(vec2(s.x*6.4,s.y*1046.))-.5;
  float micro=(.045*t1+.052*t2)*sm(.0025,.00008,area)+.035*grain*sm(.0031,.00028,area);
  float tangent=ga(lx-.13*s.y+.325,.21);
  micro+=grain*sm(.0017,.00009,area)*tangent*.055;
  vec3 c;
  if(kind<.5){
    c=film(phase)*(.76+.12*coat+.056*shine)+light*(.029+.066*spec);
    c+=vec3(.95,.99,1.)*(.087*ga(lx+.265,.12)+.115*ga(lx+.43,.18));
    c+=.021*film(phase+.1)*sin((phase+rr.y)*38.)*sm(.3,.65,coat);
    vec3 dark=vec3(.019,.028,.066)+.14*light;
    c=mix(c,dark,closeup*.96);
    c+=micro*.68; c=mix(vec3(dot(c,vec3(.28,.60,.12))),c,1.17);
  }else{
    vec3 tint=kind<1.5?vec3(.065,.114,.17):kind<2.5?vec3(.714,.854,.945):kind<3.5?vec3(.64,.894,.064):vec3(.843,.085,.421);
    float stripes=.5+.5*cos(450.*s.y);
    float ridge=sm(.006,.002,area)*(.036*stripes+.03*pow(stripes,12.));
    c=tint*(.414+.42*light+.14*shine)+.074*light+micro+ridge*.72;
    c+=.044*spec; c=mix(c,1.-.22*exp(-(c-.78)*3.6),smoothstep(vec3(.69),vec3(.83),c));
  }
  if(abertura>.0) {

    float axis3=.204*s.x-.71*s.y+.124*(s.x+.2)*(s.x+.2)+.028*rr.x;
    float flash=axis3-.43*(t-.565);
    float inlay=sm(.067,-.088,flash)*sm(.01,.31,t);
    float field=p.x+.166*sin(p.y*1.87+.33)+.032*cos(p.y*2.78-1.3);
    float radial=length((p-vec2(.421,1.63))*vec2(1.56,.68));
    float rib=field*.386-.68*radial+.031*sin(10.35*field+6.81*radial);
    float engraving=sm(.071,.006,abs(fract(rib*38.)-.5));
    float lines=.5+.5*cos(rib*164.);
    float fine=(lines*.037+engraving*.033)*sm(.63,.10,fwidth(rib)*40.);
    float neck=ga(radial-.72,.39);
    float hotline=ga(flash,.031)+.69*ga(flash-.04,.0091)+.21*ga(flash+.035,.003);
    vec3 lightwave=vec3(ga(flash-.042,.046),ga(flash-.016,.04),ga(flash+.012,.049));
    if(kind<.5) {
      vec3 metal=vec3(.009,.017,.058)+vec3(.086,.142,.218)*coat+micro*.66;
      metal+=vec3(.033,.104,.22)*ga(flash,.127);
      metal+=fine*neck*(.61+.55*coat);
      float release=sm(1.03,2.014,t);
      float sweep=ga(rr.x-.44*rr.y+.24,.15);
      float ink=phase*.88+.076+.128*ga(t-3.4,.52)+.067*cos(4.*s.y+1.24*t)+.035*sin(11.*s.y+6.*s.x);
      vec3 holo=film(ink)*(.607+.119*coat+.119*shine)+.043*light;
      holo=mix(vec3(dot(holo,vec3(.27,.60,.13))),holo,1.41);
      holo+=.193*vec3(.91,.98,1.)*sweep+vec3(.07,.086,.11)*pow(1.-rim,2.);
      holo+=.048*film(ink+.127)*sin(39.*ink+2.5*rr.x)*neck;
      holo+=micro+(fine-.02)*(.27+.63*neck);
      float lacquer=mix(inlay*.18,1.,release);

      float iridescence=mix(.74*lacquer+.26*sm(1.26,1.98,t+.28*s.y-.09*s.x),lacquer,sm(1.91,2.17,t));
      vec3 op=sqrt(mix(metal*metal,holo*holo,iridescence));
      op+=vec3(.061,.102,.195)*ga(t-1.44,.296)*ga(s.y+.48*s.x-.51+.25*t,.38);
      op+=vec3(.084,.087,.163)*ga(t-1.70,.355)*ga(s.x-.43*s.y-.286+.086*t,.19);
      op+=(.336*lightwave+.187*hotline)*ga(t-.53,.41);
      c=mix(c,op,abertura);
    } else {
      vec3 tint=kind<1.5?vec3(.032,.058,.112):kind<2.5?vec3(.721,.793,.886):kind<3.5?vec3(.74,.968,.085):vec3(.987,.056,.479);
      float petal=ga(rr.x-.17*rr.y+.041,.39);
      vec3 vSat=tint*(.501+.365*light+.113*shine)+.068*light+micro;
      float softbox=ga(.91*s.x+.29*s.y+.25*rr.x-.42*rr.y,.26);
      vSat+=.14*softbox+.056*ga(.91*s.x+.29*s.y+.25*rr.x-.42*rr.y+.186,.035);
      vSat+=mix(.059,.175,step(kind,2.5))*petal;
      vSat+=fine*(.26+.55*neck);
      c=mix(c,vSat,abertura);
    }
    float slit=W.x+.66*W.y-(t-3.41)*5.1;
    c+=vec3(.79,.89,1.)*(.154*ga(slit,.59)+.049*ga(slit-.71,.085))*abertura;
    float depth=sm(1.,2.4,t)*(1.-sm(4.29,5.33,t));
    float brightness=mix(.136,.073,sm(.25,.75,s.y));
    float brushed=ga(s.x+.33*s.y+rr.x-.33*rr.y-.07,.31);
    c+=vec3(.82,.95,1.)*pow(brushed,1.4)*brightness*depth;
    c*=1.-.077*sm(.1,.63,length(s))*depth;
  }

  float skyWeight=max(abertura,pack);
  if(skyWeight>.0){
    float slope=dot(v,normalize(axis));
    float rake=.286*s.x+.772*s.y+.39*rr.y-.189*rr.x+.128*sin(1.671*t+kind*.427);
    float panelA=ga(rake+.21,.226)+.166*ga(rake+.038,.043);
    float panelB=ga(rake-.243,.144)+.32*ga(rake-.093,.033);
    float grazing=ga(.90*rr.x+.48*rr.y+.45*s.x-.3*s.y+.149*cos(2.03*t),.323);
    float groove=(noise(vec2(s.y*10.2+kind,s.x*1427.))-.5)*sm(.001011,.00016,area);
    groove+=(noise(vec2(s.y*6.2,s.x*470.))-.5)*sm(.004,.00062,area);
    groove+=(noise(vec2(s.y*4.1+kind,s.x*194.))-.5)*.77*sm(.009,.00174,area);
    float tooth=(noise(vec2(39.*s.x,563.*s.y))-.5)*sm(.00378,.00066,area);
    float twill=.595*groove+.045*tooth;
    float glint=ga(s.y+.416*s.x-.297*rr.x-.127*cos(3.*t)-.08,.074);
    float abrasion=(.131*twill+.044*micro)*(.52+.67*panelA+.53*grazing+.92*glint);
    vec3 brushed=vec3(.875,.942,1.)*(.174*panelA+.108*panelB+.179*grazing+.107*glint);
    if(pack>.5&&kind>.5){
       vec3 aluminium=vec3(.623,.717,.859);
       vec3 copper=vec3(.124,.167,.248);
       vec3 raw=kind==1.?copper:kind==2.?aluminium:kind==3.?vec3(.715,.975,.041):vec3(.987,.041,.436);
       c=raw*(.496+.193*coat+.192*panelA+.115*panelB+.068*spec)+.067*light;
       c+=vec3(.077,.096,.127)*grazing+.514*brushed;
       c+=vec3(.131,.158,.177)*ga(s.x*.714+s.y*.157+.17+rr.x*.403,.093);
    }else{
       float macro=closeup*(1.-pack);
       float falloff=sm(.093,.512,abs(s.x-.804*s.y+.033));
       float topMark=ga(s.x-.377,.146)*ga(s.y-.312,.284);
       float seam=ga(s.y+.613*s.x+.323*rr.y-.502*rr.x+cos(t)*.157,.126);
       float luma=dot(c,vec3(.253,.689,.058));
       vec3 satin=mix(c,vec3(luma),-.057);
       satin*=.749-.222*falloff+.20*panelB+.189*panelA;
       satin+=.694*brushed+.045*panelA*panelA+.159*seam*vec3(.762,.855,1.);
       satin+=.076*vec3(.76,.95,1.)*ga(rake+.437,.013);
       if(kind<.5){
          satin=mix(satin,vec3(.863,.941,.986),topMark*.247);
          satin*=.986;
       }
       vec3 grip=.136*panelA*vec3(.657,.856,1.)+.047*vec3(.709,.85,1.)*glint;
       vec3 pattern=c*(.846+.147*panelA)+grip;
       c=mix(c,mix(satin,pattern,macro),skyWeight*(.77+.19*pack));
    }
    if(pack>.5){
      float rakeFinal=dot(s,vec2(1.,.272+.096*sin(t*2.)))+.072*kind+.28*rr.x-(t-4.823)*1.283;
      float mirror=ga(rakeFinal,.093)+.249*ga(rakeFinal-.112,.016);
      float shadow=ga(rakeFinal+.107,.112);
      c*=1.-.171*shadow;
      c+=vec3(.714,.864,1.)*mirror*.178;
    }

    float intensity=max(c.r,max(c.g,c.b));
    if(intensity>.78)c*=mix(1.,(.78+.212*(1.-exp(-4.717*(intensity-.78))))/intensity,skyWeight);
    c+=abrasion*skyWeight;
  }

  vec2 q0=p-vec2(-1.61,.16);
  float rad=length(q0*vec2(.975,1.07));
  float curve=rad+.116*sin(2.15*q0.y+.091*rr.x);
  float line=.5+.5*cos(curve*139.);
  float aa=1.-sm(.008,.037,fwidth(curve));
  float zona=ga(curve-1.22,.415)+.6*ga(curve-1.754,.194);
  float fan=ga(rad-.882-.38*rr.x-.121*rr.y,.291);
  c+=vec3(.66,.856,1.)*zona*(aa*(line-.41)*(.084+.16*fan)+.111*fan);
  c+=vec3(.83,.96,1.)*ga(curve-1.535,.0042)*.174;
  c*=1.-.54*ga(s.y-.301,.233)*sm(.156,.439,s.x)*(kind==0.?1.:.1);
  float q=rect(p,vec2(1.08,1.711),.128);
  float bevel=sm(-.016,-.003,q);
  vec3 edge=reflection(rr,.012);
  c=mix(c,edge*.61+vec3(.072,.077,.09),bevel*.83);
  c+=vec3(.96,.99,1.)*pow(rim,5.)*.27;
  c+=vec3(.28,.36,.54)*ga(q+.014,.0034);
  if(skyWeight>.0){
    float lap=ga(q+.020,.006);
    c-=vec3(.213,.197,.175)*lap*skyWeight;
    float facet=ga(q+.008,.005)*ga(s.y-.383*s.x+.365*rr.x-.127*sin(t*3.16),.231);
    c+=vec3(.52,.74,.825)*facet*skyWeight;
  }
  c*=.03+.85*shadowMask(W,normalize(vec3(-.39,.64,1.)))+.12*shadowMask(W,normalize(vec3(.51,.4,1.)));
  if(pack>.5 && kind>.5){
    vec3 pos=(blocks[0]*vec4(W,1.)).xyz;
    if(kind==2.)pos=(blocks[4]*vec4(W,1.)).xyz;
    if(kind==3.)pos=(blocks[2]*vec4(W,1.)).xyz;
    if(kind==1.)pos=(blocks[3]*vec4(W,1.)).xyz;
    float edgeDist=rect(pos.xy,vec2(1.08,1.711),.13);
    c*=1.-.42*sm(.54,-.1,edgeDist);
  }
  if(abertura>.01 && kind>.5) {
    vec3 pos=(blocks[0]*vec4(W,1.)).xyz;
    float pen=rect(pos.xy,vec2(1.08,1.711),.13);
    c*=1.-abertura*.45*sm(.58,.015,pen)*sm(2.26,.16,-pos.z);
  }
  c+=.043*vec3(.27,.65,1.)*pow(1.-sat(abs(dot(n,v))),2.6);
  if(pack>.5&&kind<.5)c*=1.-.33*sm(.32,.91,p.x)*sm(.15,.83,p.y);
  // O acabamento conserva a microgravação, as sombras e os reflexos brancos.
  if(kind < .5 && mistura > .0001){
    float energia = dot(max(c,vec3(0.)),vec3(.28,.57,.15));
    float branco = smoothstep(.56,1.03,min(c.r,min(c.g,c.b)));
    vec3 base = pigmento * (energia / max(.12,dot(pigmento,vec3(.28,.57,.15))));
    float brilho = smoothstep(.52,1.13,energia);
    vec3 esmalte = mix(base,vec3(energia),.08+.62*brilho);
    c=mix(c,esmalte,mistura*(1.-branco));
  }
  c=revelar(c,W,n,t,pack);
  if(kind<.5 && t>6.)c=fragmentos(c,t,W);
  if(volta>.1)c=chegada(c,(voltaInv*vec4(W,1.)).xyz,volta,kind);
  gl_FragColor=vec4(c,1.);
 }`

function makeChip(){
 return textura((c,w,h)=>{
  c.scale(w/960,h/780)
  c.fillStyle='#ddd';c.fillRect(0,0,960,780)
  c.strokeStyle='#4b4b4b';c.lineJoin='round';c.lineCap='round'
  const strokes=[
  'M0 248H265 Q316 248 316 198V0 M642 0 V195 Q642 248 704 248 H960',
  'M0 520H264 Q316 520 316 579V780 M642 780 V575 Q642 520 704 520 H960',
  'M0 389 H267 Q314 389 314 441 V471 Q314 501 364 501 H596 Q644 501 644 471 V443 Q644 389 696 389 H960',
  'M267 389 Q314 389 314 337 V304 Q314 269 357 269 H598 Q644 269 644 305 V336 Q644 389 696 389',
  'M480 0V211 Q480 234 511 234H565 M480 780V561 Q480 534 450 534H402']
  for(const p of strokes){
    c.save();c.translate(0,-3);c.lineWidth=20;c.strokeStyle='#fff';c.stroke(new Path2D(p));c.restore()
    c.lineWidth=14;c.stroke(new Path2D(p))
  }
 },1536,1248)
}
const label=`
 uniform float kind,part,t,closeup,abertura,pack;
 uniform sampler2D chip;
 void main(){
  vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
  vec3 refl=reflection(r,.04);
  vec3 c=vec3(.92,.945,.993)*(.61+.28*refl);
  float m=hash(gl_FragCoord.xy)*.012;
  if(part<.5){
   float spec=ga((W.x-.41*W.y)*.65+.79-t*.84,.24);
   float band=ga((W.x-.09*W.y)*.75+.98-t*.84,.054);
   float edge=sm(.96,.45,abs(dot(n,v)));
   float s=sm(.12,.94,dot(refl,vec3(.28,.54,.18)));
   c=mix(vec3(.899,.932,.96),vec3(1.),s);
   c+=.46*spec+.37*band;
   c=mix(c,vec3(.16,.21,.30)+.30*refl,edge*.92);
   if(kind==4.||kind==1.)c*=.245;
   if(kind==0.){
    c=mix(c,vec3(.012,.027,.074)+.025*refl,(1.-closeup)*.98*sm(.145,.22,r.x-.18*r.y+.298));
    c=mix(c,vec3(.60,.69,.81)+.31*refl+.35*spec,closeup*.53);
   }
  }
  if(part<.5&&abertura>.0){
    vec3 silver=vec3(.82,.88,.973)+.134*refl+.071*ga(r.x*.6+r.y+.068,.26);
    vec3 graphite=vec3(.006,.014,.039)+.029*refl;
    float metal=sm(.76,.24,abs(dot(n,v)));
    float beam=ga(W.x-.329*W.y-.036-(t-.49)*1.58,.11);
    vec3 ink=mix(silver,graphite,kind<.5?sm(1.485,1.62,t-.16*W.x):(kind==3.||kind==2.?1.:0.));
    ink+=beam*vec3(.51,.58,.64);
    ink-=closeup*vec3(.098,.083,.056)*ga(.76*W.x+.162*W.y+.16-r.y*.43,.122);
    ink=mix(ink,.065+.286*refl,metal);
    c=mix(c,ink,abertura);
  }
  if(part<.5&&pack>.5){
    float side=sm(.77,.21,abs(dot(n,v)));
    c=vec3(.009,.017,.053)+refl*(.029+.21*side);
  }
  if(part>0.5&&part<1.5){
    vec2 co=local.xy/vec2(.437,.353)+.5;
    float mask=texture2D(chip,co).r;
    float ref=ga(co.x-.52*co.y-.24-r.x*.43,.31);
    c=(vec3(.42,.46,.54)+.36*refl+.30*ref)*sm(.0,.84,mask);
    c+=.013*sin(690.*co.y);
    float anis=ga(co.x-.533*co.y-.537*r.x+.44*sin(3.*t)+.24,.101);
    c=mix(c,vec3(.131,.14,.157)+c*.735+.141*anis+.025*hash(floor(co*vec2(174.,91.))),.7*max(pack,abertura));
    c*=1.-.54*sm(-.012,-.004,rect(local.xy,vec2(.2185,.1765),.057));
  }else if(part>1.5&&part<2.5){
    c=vec3(.043,.054,.08)+refl*.19;
  }else if(part>2.5){
    vec2 p=local.xy;

    p=vec2(-p.y,p.x)+vec2(.204,0.);
    float l=length(p),bands=abs(fract(l/.065)-.5);
    if(abs(atan(p.y,p.x))>.592||l<.065||l>.323)discard;
    if(bands>.142)discard;
    c=mix(vec3(.875,.941,1.),vec3(.035,.054,.091),kind==2.||kind==3.?1.:0.);
    c+=.077*refl;
  }
  if(part<.5 && kind<.5){
    float face=sm(.56,.93,abs(dot(n,v)));
    c=mix(vec3(.053,.103,.27)+.39*refl,vec3(.86,.932,1.)+.175*refl,face);
   }
  c=revelar(c,W,n,t,pack);
  if(kind<.5 && t>6.)c=fragmentos(c,t,W);
  if(volta>.1)c=chegada(c,(voltaInv*vec4(W,1.)).xyz,volta,kind);
  gl_FragColor=vec4(c+m,1.);
 }`
const choreography=spline([

 [0.,1.384,-25.,10.,105.,1.,.01,.006],
 [.455,1.47,-16.,9.,97.,1.,.01,-.005],
 [.89,1.61,-5.,6.,93.,1.,-.029,-.014],
 [1.176,1.81,1.,2.,91.,1.,-.013,.008],
 [1.48,2.92,31.,-11.,76.,.80,-.009,.058],
 [1.868,6.73,73.,-10.,35.,.145,.231,.318],
 [2.25,8.13,32.,-5.,13.,0,.48,.151],
 [2.75,9.23,-1.,5.,-3.,0,.328,-.056],
 [3.31,10.21,-18.,10.,-13.,0,-1.016,.016],
 [3.93,10.04,-9.,2.,-6.,0,-.412,.032],
 [4.30,8.93,13.,-4.,4.,0,.666,.195],
 [4.72,7.66,36.,-9.,11.,0,.321,.105],
 [5.17,7.31,48.,-13.,25.,0,.122,.041],
 [5.59,7.11,13,-8,43,0,-.44,.08],
 [5.99,7.47,-13,6,78,0,-1.31,.15],
 [6.45,7.43,-24,4,84,0,-1.58,.12],
 [6.91,7.23,-17,1,89,0,-1.48,.00],
 [7.56,7.08,-9,-7,93,0,-1.19,-.03],
 [8.16,7.08,0.,-4,96,0,-.9,0],
 [14.,7.08,0,0,98,0,-.9,0]
])
export function produto(svg,w,h){
 let scene=new T.Scene(),cam=new T.PerspectiveCamera(34,w/h,.045,70)
 const spaced=svg.replace('translate(73 0)','translate(78 0)').replace('translate(183 0)','translate(192 0)').replace('translate(277 0)','translate(290 0)')
 const normalized=spaced.replace(/<svg[^>]*>/,'<svg xmlns="http://www.w3.org/2000/svg"><g transform="translate(3 -13.063) scale(1.4991)">').replace('</svg>','</g></svg>')
 let result=new SVGLoader().parse(normalized),shapes=result.paths.flatMap(p=>SVGLoader.createShapes(p))
 const body=plano3d(2.16,3.422,.128,.041,.008),chip=plano3d(.437,.353,.057,.009,.0036),cut=plano3d(.447,.362,.061,.006,.002)
 const branding=new T.ExtrudeGeometry(shapes,{depth:4.5,bevelEnabled:true,bevelSize:1.7,bevelThickness:1.6,bevelSegments:7,curveSegments:15})
 branding.translate(-282.9315,-62.5,0)
 const matrices=Array.from({length:5},()=>new T.Matrix4())
 const u=uniform({pigmento:V(1,1,1),mistura:0,volta:0,pack:0,abertura:1,res:new T.Vector2(w,h),t:0,closeup:1,hot:0,blocks:matrices,inv:matrices[0],chip:makeChip()})
 window.definirPigmento=(hex,valor)=>{
  if(!/^#[a-f0-9]{6}$/i.test(hex))throw Error('Cor inválida')
  u.pigmento.value.set(...hex.slice(1).match(/../g).map(k=>parseInt(k,16)/255))
  u.mistura.value=Math.max(0,Math.min(1,Number(valor)))
 }
 const bg=uniform({cover:0,retorno:0,mundo:null,wall:0,deep:V(),mid:V(),high:V(),accent:V()})
 const fundo=screen(scene,lib+palco+`
uniform float cover,retorno,wall;uniform sampler2D mundo;
uniform vec3 deep,mid,high,accent;
void main(){
 float t=wall;
 vec2 p=(coord-.5)*vec2(1.777778,1.);
 vec2 v=vec2(.57*cos(t*.742),.34*sin(t*1.534));
 float end=sm(21.53,22.441,t);
 float low=sm(.72,.15,mid.r);
 float swing=.317*sin(t*.762);
 float axis=.42*p.y+p.x+swing;
 float arc=p.y+.147*sin(p.x*3.4+t*.861)+.41*p.x+.117*cos(t*1.507);
 float silk=ga(arc-.186,.29)+.26*ga(arc+.27,.11);
 float dome=ga(length((p-v)*vec2(.87,1.69)),.683);
 vec3 c=mix(deep,mid,.473+.418*sin(axis*1.86+t*.64));
 c=mix(c,high,(.46*dome+.16*silk)*mix(1.,.62,end));
 float fringe=ga(length((p+vec2(.833*cos(t*.896),.534*sin(t*.741)))*vec2(1.42,1.13)),.462);
 c=mix(c,accent,fringe*(.392+.172*low)*mix(1.,.38,end));
 float band=ga(arc+.133,.15)*.034+ga(axis-.18,.089)*.02;
 c+=high*(.076*silk+band);
 c-=vec3(.104,.061,.008)*ga(axis+.19,.33)*(.04+.91*(1.-low));

 float spot=ga(length((p-vec2(.027,-.414))*vec2(.85,4.813)),.548);
 c*=1.-.274*spot*sm(1.03,2.038,t)*sm(4.18,2.938,t);
 float ramp=sm(3.46,4.26,t)*sm(5.62,4.87,t);
 c=mix(c,vec3(.011,.024,.087)+vec3(.046,.071,.173)*ga(p.x-.48,.391),ramp*.548);
 if(end>.01){
   float diff=length((p-vec2(.34,.019))*vec2(.938,1.071));
   vec3 ray=vec3(.079,.326,.783)*ga(diff,.476)*(.4+.3*cos(4.77*t));
   vec3 sweep=vec3(.14,.191,.638)*ga(arc-.132,.27)*sm(22.383,22.731,t);
   c=mix(c,.544*c+ray+sweep,end);
   c*=1.-.628*end*sm(22.57,23.23,t)*ga(length((p-vec2(-.47,-.143))*vec2(.83,1.)),.44);
   c+=end*vec3(.01,.082,.192)*ga(length((p-vec2(-.537,.091))*vec2(.73,3.4)),.336)*ga(t-23.128,.49);
   c*=1.-.585*end*ga(p.y+.514,.14);
 }
 if(retorno>.1){
   vec3 stage=clarear(coord,retorno);
   if(cover>.5)stage=texture2D(mundo,coord).rgb;
   c=mix(stage,c,sm(26.333,27.426,retorno));
 }
 gl_FragColor=vec4(c,1.);
}
`,bg)
 let cards=[]
 for(let i=0;i<5;i++){
  const group=new T.Group();scene.add(group);cards.push(group)
  const uu={...u,kind:{value:i},voltaInv:{value:matrices[i]}}
  objeto(group,body,shader(geoVS,front+studio+destroy+pale,uu))
  const mat=p=>shader(geoVS,front+studio+destroy+label,{...uu,part:{value:p}})
  const word=objeto(group,branding,mat(0),.805,1.012,.0218)
  let scale=1.035/565.863;word.scale.set(scale,-scale,scale);word.rotation.z=-PI*.5
  const code=new T.Group();group.add(code);code.position.set(-.146,-1.118,.0223);code.rotation.z=-PI*.5
  objeto(code,cut,mat(2));objeto(code,chip,mat(1),0,0,.0044)
  objeto(group,new T.PlaneGeometry(.41,.36),mat(3),-.781,-1.254,.0218)
 }
 function setup(t){
  u.volta.value=0;bg.retorno.value=0;bg.cover.value=0;bg.mundo.value=null
  for(const card of cards)card.scale.setScalar(1)
  const [dist,ry,rx,rz,focus,x,y]=choreography(t)
  fundo.visible=true;marca.visible=false;cam.position.set(0,0,dist);cam.lookAt(0,0,0)
  u.pack.value=0;u.abertura.value=1-ease(t,4.42,5.88)
  u.t.value=t;u.closeup.value=1-soft(t,.91,2.08);u.hot.value=gauss(t,1.043,.277)

  let stackLimit=.032
  cards.forEach((group,i)=>{
   const side=i%2===1?-1:1,idx=i>2?2:1
   if(!i){
    group.visible=t<7.14;group.rotation.set(rx*d,ry*d,rz*d,'YXZ')
    group.position.copy(V(.805,1.012,.023).applyQuaternion(group.quaternion)).multiplyScalar(-focus).add(V(x,y,0))
   }else{

    const main=cards[0]
    const lag=(idx-1)*.224+(side>0?.175:0)
    const expand=ease(t,1.49+lag,2.91+lag)
    const retract=ease(t,3.80+(2-idx)*.205+(side<0?.175:0),5.077+(2-idx)*.133+(side<0?.123:0))
    const g=expand*(1-retract)

    const settle=.53*gauss(t,2.795+lag,.305)-.107*gauss(t,3.254+lag,.37)
    const echo=.46*gauss(t,2.90+lag,.484)+.49*settle+.77*gauss(t,3.24+lag,.372)
    const swing=gauss(t,2.33+lag,.45)-.83*gauss(t,4.43-lag,.393)
    const x0=(idx===1?(side<0?2.24:2.012):4.008)+.13*echo
    const y0=side*(idx*.081-.56*Math.cos(t*2.1-1.96*idx+side*.54))+.45*swing+.043*settle
    const yaw=side*(6.51*idx+11.58*swing+2.31*settle)*d*g*g
    const pitch=(1.94*side+4.1*swing)*d*g*g
    const roll=-side*(2.4*idx+10.6*swing)*d*g
    const tilt=Q().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))

    const thickness=1.08*Math.hypot(V(1,0,0).applyQuaternion(tilt).z,.019*g+.001)+
                    1.711*Math.hypot(V(0,1,0).applyQuaternion(tilt).z,.019*g+.001)+.028
    const z0=stackLimit+thickness+.008+.066*g
    stackLimit=z0+thickness
    const eye=main.position.clone().sub(cam.position).applyQuaternion(main.quaternion.clone().invert())
    const perspective=(1.-g)*z0/Math.max(.023,-eye.z)
    const above=V(side*x0*g*g+eye.x*perspective,y0*g*g+eye.y*perspective,-z0).applyQuaternion(main.quaternion)
    group.position.copy(main.position).add(above)
    group.quaternion.copy(main.quaternion).multiply(tilt)
    group.visible=t<5.55
   }
   group.updateMatrixWorld();matrices[i].copy(group.matrixWorld).invert()
  })
  cam.updateMatrixWorld()
  return {cam,scene}
 }

 const marca=new T.Group();scene.add(marca)
 const mask=document.createElement('canvas');mask.width=177;mask.height=56
 const ctx=mask.getContext('2d',{willReadFrequently:true})
 ctx.scale(1/3.2,1/3.2); ctx.translate(0,23)
 for(const shape of shapes){
   const paths=shape.extractPoints(24)
   ctx.beginPath()
   for(let contour of [paths.shape,...paths.holes]){
    ctx.moveTo(contour[0].x,contour[0].y)
    for(let j=1;j<contour.length;j++)ctx.lineTo(contour[j].x,contour[j].y)
    ctx.closePath()
   }
   ctx.fill('evenodd')
 }
 const opacity=ctx.getImageData(0,0,177,56).data,targets=[]
 for(let j=0;j<56;j++)for(let i=0;i<177;i++)if(opacity[4*(j*177+i)+3]>101)targets.push((i+.5)*3.2-282.9315,(j+.5)*3.2-85.5,4.)
 const guides=new T.InstancedBufferGeometry().copy(new T.BoxGeometry(.99,.99,.91))
 guides.setAttribute('goal',new T.InstancedBufferAttribute(new Float32Array(targets),3));guides.instanceCount=targets.length/3
 const lens=uniform({time:0,height:h})
 const ribbon=lib+`
 uniform float time,height;
 vec2 cell(vec3 p){return floor((p.xy+vec2(282.9315,62.5))/3.2);}
 float onset(vec3 p){
   vec2 a=cell(p);
   return 22.855+.329*(a.x+.5)/177.+.00071*a.y+.043*hash(a);
 }
 vec3 arch(vec3 p){
   float x=p.x/565.863+.5;
   if(time>=23.654)return p;
   float age=time-22.84-.324*x;
   float attack=ga(age+.039,.053),spring=ga(age-.065,.065),tail=ga(age-.166,.084);
   p.x+=28.*attack-10.*spring+2.4*tail;
   p.y=p.y*(1.-.38*attack+.105*spring-.029*tail)-21.*attack+4.8*spring-1.4*tail;
   p.z+=24.*attack-7.*spring;
   return p;
 }
 `
 const sculpt=ribbon+`
 varying vec3 start,normalW,W;
 void main(){
  start=position;
  normalW=mat3(modelMatrix)*normal;
  vec4 w=modelMatrix*vec4(arch(position),1.);
  W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`
 const shell=ribbon+studio+`
 varying vec3 start,normalW,W;
 void main(){
  float age=time-onset(start);
  if(age<0.) discard;
  vec3 n=normalize(normalW),v=normalize(cameraPosition-W),r=reflect(-v,n);
  float side=sm(.76,.22,abs(dot(n,v)));
  float spec=ga(W.x-.58*W.y-6.27*(time-23.397)+1.816,.369);
  float grad=sm(-58.,87.,start.y+.097*start.x);
  vec3 clear=mix(vec3(.927,.978,1.),vec3(.225,.468,.978),grad);
  clear=mix(clear,vec3(.518,.85,1.),.79*ga(start.y-56.+start.x*.13,25.));
  float beam=ga(start.x-.47*start.y+281.-598.*(time-23.11),62.);
  vec3 c=mix(clear+.12*spec+.29*beam+.055*reflection(r,.08),vec3(.018,.094,.371)+.37*reflection(r,.045),side);
  c+=.128*ga(start.z-23.,1.77);
  c=mix(vec3(.229,.899,1.),c,sm(.01,.064,age));
  gl_FragColor=vec4(c,1.);
 }`
 const logoFinal=new T.ExtrudeGeometry(shapes,{depth:24,bevelEnabled:true,bevelSize:2.8,bevelThickness:3.65,bevelSegments:8,curveSegments:32})
 logoFinal.translate(-282.9315,-62.5,0)
 const real=objeto(marca,logoFinal,shader(sculpt,shell,lens))
 real.frustumCulled=false
 const shards=new T.Mesh(guides,shader(ribbon+`
 attribute vec3 goal;
 varying vec3 tone,n;varying vec2 tex;
 void main(){
   vec2 g=cell(goal);
   float t=onset(goal),age=time-t,x=(g.x+.5)/177.;
   float a=hash(g+311.),b=hash(g+716.),c=hash(g+991.);
   float dt=sat(-age/(.194+.077*b));
   if(dt>=1.||age>.012){gl_Position=vec4(-2.,-2.,2.,1.);return;}
   float dist=dt*dt*(3.-2.*dt);
   float flow=sm(1.,.671,dt)*sm(.012,-.016,age);
   vec3 p=arch(goal);
   float arc=sin(3.14159*dist);
   p.x+=dist*(193.-96.*x+85.*c);
   p.y+=arc*((a-.5)*126.-35.+41.*x)+dist*(22.-goal.y*.61);
   p.z+=38.*arc*(.55+c)-dist*12.;
   vec3 axis=normalize(vec3(a,b,c)-.5);
   float phase=(a+.68)*12.*dt;
   float cs=cos(phase),sn=sin(phase);
   vec3 off=position*cs+cross(axis,position)*sn+axis*dot(axis,position)*(1.-cs);
   n=normal*cs+cross(axis,normal)*sn+axis*dot(axis,normal)*(1.-cs);
   tex=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p+off*flow*(1.09+2.74*c),1.);
   float pulse=ga(age+.047,.048);
   vec3 hue=mix(vec3(.037,.374,1.),vec3(.076,.947,1.),a);
   tone=mix(hue,vec3(1.),.47*pulse+.21*c);
 }`,lib+`
 varying vec3 tone,n;varying vec2 tex;
 void main(){
  float q=dot(normalize(n),normalize(vec3(-.54,.46,.68)));
  float rim=sm(.369,.477,max(abs(tex.x-.5),abs(tex.y-.5)));
  gl_FragColor=vec4(tone*(.77+.43*q)+vec3(.158,.326,.45)*rim+.23*pow(max(.0,q),7.),1.);
 }`,lens))
 shards.frustumCulled=false;shards.renderOrder=9
 marca.add(shards);marca.visible=false
 let stop=spline([
  [21.82,-4.7,-2.95,2.03,-24,7,-43],
  [22.07,-2.49,-1.34,1.72,-17,9,-41],
  [22.36,-.19,-.39,10.31,-66,13,-32],
  [22.51,-.09,.06,8.21,-38,13,-17],
  [22.707,.05,.11,6.1,-6,-12,-7],
  [22.86,.46,.067,6.65,12,-4,-3],
  [23.119,2.39,-.044,8.32,-21,5,-13],
  [23.46,2.146,.041,7.59,-4,-3,-15],
  [23.836,2.214,-.024,7.63,-13,4,-9],
  [24.3,2.14,.026,7.56,-1,-3,-7],
  [24.75,2.03,.024,7.81,5,-5,-6],
  [25.19,1.985,.006,7.97,9,-4,-7.3],
  [25.916,2.067,-.026,7.87,6,-2,-10.1],
  [26.581,2.193,-.008,7.74,-2,1,-11.26],
  [27.33,2.206,.044,7.614,-6,1.87,-11.84]
 ])
 function pack(t){
  setup(3.3)
  u.abertura.value=0;u.t.value=t-18.89;u.closeup.value=0;u.hot.value=0
  let [x,y,L,ry,rx,rz]=stop(t)
  fundo.visible=t>=22.375
  const edgeOn=ease(t,22.375,22.561)
  x=mix(.001-1.365*(t-22.375),x,edgeOn);y=mix(.038-.52*(t-22.375),y,edgeOn)
  const virar=t-22.375
  ry=mix(-83.45+virar*186,ry,edgeOn);rz=mix(virar*(-33.),rz,edgeOn);rx=mix(-41*virar,rx,edgeOn)
  L=mix(11.31,L,edgeOn)
  cam.position.z=L;cam.updateMatrixWorld()
  let k=ease(t,22.663,22.997)
  lens.time.value=t
  marca.visible=t>22.66;shards.visible=t<23.335
  const flexao=impulso(t,23.07,.468)
  marca.scale.set(1+.028*gauss(t,22.91,.16)+.035*flexao,-1-.009*flexao,1).multiplyScalar((2.466+.061*(t-23.28))/565.863)
  marca.position.set(mix(-1.437,-2.037,k)+.316*gauss(t,22.87,.098)-.022*gauss(t,23.157,.106)+.013*gauss(t,23.283,.113),
    .265+.12*k+.018*gauss(t,23.211,.141),.467-.847*(1.-k))
  marca.rotation.set(d*(-6+4*k),d*(-24+9*k+19*soft(t,23.08,24.63)-6.3*soft(t,24.33,27.38)),d*(1-k)*-2.3)
  u.pack.value=1.
  cards.forEach((card,i)=>{
    let back=i>0
    card.visible=!i||back&&t>22.44
    if(!i){card.position.set(x,y,0);card.rotation.set(rx*d,ry*d,rz*d,'YXZ')}
    else {
      let j=[0,4,2,3,1][i],arrival=t-j*.034,L=ease(arrival,22.486,23.133)+.042*gauss(arrival,23.045,.163)+.044*impulso(arrival,23.093,.46)
      card.position.set(x-L*(j*.362),y-j*.054+L*j*.071+.05*Math.sin(4.51*arrival+j*.8)*L,-j*.501)
      card.rotation.set((rx+1.3*j+1.9*L*Math.cos(5.017*arrival+1.145*j))*d,(ry+j*3.08+2.92*L*Math.sin(6.14*arrival+1.38*j))*d,(rz+j*6.86*L+1.12*L*Math.sin(7.78*arrival+j))*d,'YXZ')
    }
    card.updateMatrixWorld(true)
    matrices[i].copy(card.matrixWorld).invert()
  })
  return {scene,cam}
 }
 function fundoVivo(t){iluminar(bg,t)}
 function espera(t){
  setup(12.15)
  for(const card of cards)card.visible=false
  cam.position.z=8.;cam.updateMatrixWorld();fundoVivo(t)
 }
 function cinco(t,world,retorno){
  if(!retorno)espera(20.4)
  bg.retorno.value=t;bg.cover.value=retorno?0:1;bg.mundo.value=retorno?null:world
  if(t>26.526)return
  u.pack.value=0;u.abertura.value=1;u.t.value=2.08+(t-23.833)*.66;u.closeup.value=0;u.hot.value=0
  u.volta.value=t
  for(let i=0;i<5;i++){
   const card=cards[i]
   const {xx,yy,zz,rx,ry,rz,scl}=disposicao(i,t)
   card.visible=xx>-9.8
   card.position.set(xx,yy,zz)
   card.rotation.set(rx,ry,rz,'YXZ');card.scale.setScalar(scl)
   card.updateMatrixWorld(true)
   matrices[i].copy(card.matrixWorld).invert()
  }
 }
 return {setup,cards,branding,scene,cam,pack,fundoVivo,espera,cinco}
}
