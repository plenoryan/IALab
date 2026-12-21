import {vertice,cobertura,lapidar,reflexos} from './casco.js'
import {impulso} from './velocidade.js'
import {T,V,d,PI,lib,front,studio,geoVS,shader,screen,spline,soft,mix,gauss,ease,uniform,objeto} from './base.js'
import {modelo} from './cursor.js'
import {dupla} from './dupla.js'

export function transito(w,h){
 const cam=new T.PerspectiveCamera(30,w/h,.02,20);cam.position.z=.5/Math.tan(15*d);cam.updateMatrixWorld()
 const grupo=new T.Scene()
 const reflexo=reflexos()
 const U=uniform({sec:0,energia:0,distrito:reflexo.mapa})
 const hand=new T.Group()
 const pointer=objeto(hand,lapidar(modelo().g),shader(vertice,front+studio+`uniform float sec;`+cobertura+`
 void main(){
  vec3 n=normalize(N),v=normalize(V);
  vec3 light=reflection(reflect(-v,n),.069);
  float edge=ga(local.z-.144,.014);
  float fres=1.-abs(dot(n,v));
  float upper=sm(-.91,-.11,local.y-.37*local.x);
  vec3 body=mix(vec3(.013,.224,.839),vec3(.191,.916,1.),upper);
  vec3 inner=mix(vec3(.014,.041,.154),vec3(.055,.25,.568),upper);
  body=mix(inner+.21*light,body+.108*light,sm(.112,.167,local.z));
  body+=.44*ga(local.y-.4*local.x+.537+.083*sin(sec*5.),.12)*vec3(.45,.74,1.);
  body+=vec3(.84,.974,1.)*(edge+.46*ga(local.z+.024,.014))+.28*light*fres;
  float atlas=sm(22.23,22.59,sec)*sm(23.813,23.63,sec);
  body=mix(body,vec3(.01,.094,.46)+body*.52,atlas*(.92-.68*edge));
  body+=atlas*vec3(.61,.79,.825)*edge;
  if(energia>0.)body=mix(body,esmalte(n,v),energia);
  gl_FragColor=vec4(body,1.);
 }`,U))
 const duo=dupla();grupo.add(duo.grupo)
 const posicao=[
  spline([[29.04,-.29,.06,.099],[29.345,-.008,.316,.29],[29.64,.231,.423,.302],[29.88,.179,.351,.306],[30.19,.202,.316,.28],[30.405,.116,.288,.254],[30.635,.087,.229,.182],[30.878,.104,.227,.166],[31.093,.094,.224,.172],[31.301,.1,.244,.167],[32.18,.105,.25,.176],[34.11,.098,.233,.168]]),
  spline([[29.04,1.27,.032,.16],[29.404,1.038,.15,.331],[29.79,.745,.49,.391],[30.03,.787,.451,.338],[30.34,.803,.404,.301],[30.57,.839,.278,.304],[30.979,.694,.342,.216],[31.16,.491,.296,.179],[31.217,.416,.263,.161],[31.399,.323,.253,.18],[31.634,.353,.237,.168],[32.48,.353,.252,.161],[34.1,.355,.248,.177]]),
  spline([[29.04,.31,1.44,.517],[29.419,.42,1.293,.327],[29.691,.291,.696,.307],[29.939,.218,.701,.266],[30.169,.21,.694,.23],[30.396,.171,.68,.221],[30.588,.229,.459,.184],[30.738,.248,.241,.177],[30.818,.241,.201,.169],[31.24,.226,.245,.176],[32.35,.23,.246,.169],[34.1,.228,.239,.174]])
 ]
 function personagens(t){
   U.sec.value=t
  duo.grupo.visible=t>29.043
  if(duo.grupo.visible){
   duo.animar(t-29.34)
   duo.grupo.children.forEach((m,i)=>{
     const side=i===1?1:-1
     const dt=.116
     const z0=posicao[i](t),za=posicao[i](t-dt),zb=posicao[i](t+dt)
     const [x,y,z]=z0.map((a,j)=>.544*a+.228*(za[j]+zb[j]))
     const settle=gauss(t,31.072+.152*i,.155)
     const l=soft(t,30.4,31.49)
     const entry=(1.-ease(t,29.222,29.821))
     const swing=gauss(t,30.728+i*.1,.225)
     const salto=impulso(t,31.018+.108*i,.47)
     const height=y+.007*Math.cos(t*4.07+i*2.1)+settle*.011+.018*salto
     m.position.set((x-.5)*1.77778,height-.5,-.028+.029*Math.sin(3.8*t+i*1.77))
     m.rotation.set((entry*22+3.6*Math.sin(t*2.52+i))*d,-side*(entry*41-11*swing)*d,side*(entry*34-4*(1.-l)+12*swing+3.1*Math.cos(3.71*t+i))*d)
     m.scale.set(z*(1+.036*salto),z*(1-.061*salto),z*(1+.029*salto))
   })
  }
 }
 return {hand,grupo,cam,personagens,time:U.sec,reflexo}
}
