import {impulso,emergir} from './velocidade.js'
import {tirarLacre} from './estilhacos.js'
import {criarAviso,pressionar,avisoPos} from './vidro.js'
import {plano3d,T,V,d,PI,tau,spline,gauss,lin,soft,ease,mix,clamp,uniform,geoVS,front,lib,studio,shader,objeto,rng} from './base.js'
import {caminho} from './iphone.js'
import {letras} from './formas.js'
import {SVGLoader} from './lib/SVGLoader.js'
import {novoPainel,telas,salto} from './telas.js'

const moveA=spline([
 [11.70,1.54,0,0,0,0,0,201,437],
 [11.91,1.54,0,0,0,0,0,201,437],
 [12.15,1.85,.01,.01,2,1,-2,201,437],
 [12.49,4.93,.17,0,12,-2,-6,201,437],
 [12.81,8.31,.13,.01,18,4,-7,201,437],
 [13.03,8.08,.02,.019,11,3,-4,201,435],
 [13.32,6.58,-.1,0,0,1,1.8,208,419],
 [13.56,3.45,-.07,0,-9,2,3,199,419],
 [13.79,3.13,0,.012,-6,3,1,189,412],
 [14.16,4.29,.048,-.035,7,1,-2,198,343],
 [14.39,4.26,.08,.01,9,-5,-2,168,375],
 [14.62,2.98,.066,.01,9,-3,-3,105,432],
 [14.83,3.71,.08,0,8,3,-1,139,358],
 [15.16,3.84,.025,.009,3,3,.9,196,345],
 [15.5,3.4,.04,.012,-6,4,2,144,364],
 [15.77,4.64,.026,.02,-4,3,1,181,332],
 [16.12,5.48,.017,0,5,1,-.8,204,425],
 [16.55,4.38,.036,.014,6,2,-1.52,204,384],
 [16.88,4.49,.023,.023,4,-2,-.42,201,428],
 [17.17,4.73,-.018,-.005,-2,-2,.97,201,456],
 [17.45,4.94,-.036,-.018,-5,-3,1.61,202,469],
 [17.91,5.28,-.035,.006,-5,2,1.12,201,461],
 [18.27,5.88,-.033,.078,-3,3,-.62,199,472],
 [18.48,6.13,.062,.14,2,2,-2.5,195,491],
 [18.80,7.28,-1.50,.01,18,1,-5,201,435],
 [19.14,7.81,-1.085,0,23,-2,-6,201,434],
 [19.55,8.10,-1.89,.02,14,2,-6.5,201,445],
 [20.06,8.23,-3.86,.24,-8,12,-8,201,466],
 [20.54,9.53,-7.2,.76,-23,14,-14,201,464],
 [21.45,10.7,-10.5,.85,-32,10,-18,201,431]
])
const moveB=spline([
 [17.57,10.,8.96,-.646,-63,19,21,201,437],
 [18.21,8.64,7.6,-.42,-46,4,14,201,437],
 [18.62,8.03,3.56,-.15,-33,-3,10,201,428],
 [18.97,7.97,1.31,-.04,-19,-3,6,201,442],
 [19.12,7.73,1.047,-.016,-16,-1,6,201,448],
 [19.52,8.23,1.91,.017,-18,-4,6,201,458],
 [19.95,6.18,.53,.051,-10,3,2.8,201,472],
 [20.20,4.15,.023,.028,-3,7,1.2,201,521],
 [20.61,3.11,-.04,.013,6,3,-1.5,201,616],
 [21.03,2.61,-.006,.0,4,-2,-1,201,643],
 [21.47,2.56,.028,.012,-3,-3,.3,201,646],
 [21.99,3.29,.058,.02,-10,3,3,201,637],
 [22.62,5.77,.28,.08,5,13,14,201,561]
])

const chegadaDoAparelho=spline([
 [20.566,10.56, 5.47,-5.81,-62,16,22,201,437],
 [20.780,10.04, 2.68,-2.55,-53,15,21,201,437],
 [20.972, 9.34, .82,-.722,-37, 7,14,201,437],
 [21.110, 8.97, -.12, .084,-24,-4, 6,201,428],
 [21.262, 8.63, -.228,.036,-17,-4, 4,201,422],
 [21.411, 8.17, -.12,-.019,-11,-3, 2,201,410],
 [21.523, 7.72, .003, .015, -8,-1, 1,201,388],
 [21.677, 6.70, .057, .043, -3, 2,-3,201,385],
 [21.809, 5.52, .087, .027,  4, 5,-5,201,446],
 [21.975, 4.08, .045,-.016, 10, 4,-4,201,580],
 [22.112, 3.35,-.029, .028,  8, 1,-2,201,657],
 [22.239, 3.16,-.009, .011,  5, 1,-1,201,633],
 [22.515, 2.72,-.001, .013,  2, 1,-1,201,643],
 [22.961, 2.57, .015, .014, -2,-2, 0,201,649],
 [23.32,  2.75, .016, .006, -4,-3, 1,201,648]
])
const percursoDaLamina=spline([

 [21.401, 31, 10, 1.7, .002,   0, 0],
 [21.461, 32, 64, 19,  .014,   1, 0],
 [21.540, 68, 63, 21,  .046,   9,-1],
 [21.626,187, 71, 29,  .151,  16,-3],
 [21.752,395,138, 42,  .248,   6,-1],
 [21.877,563,182, 44,  .144, -12, 3],
 [21.987,654,189, 37,  .037,  -2, 1],
 [22.045,677,186, 39,  .016,   0, 0],
 [22.122,648,188, 41,  .024,   1, 0],
 [22.211,658,188, 40,  .014,   0, 0],
 [22.304,656,188, 40,  .014,   0, 0],
 [22.432,656,188, 40,  .014,   0, 0]
])
function pose(group,path,t,cam,impact=0) {
 const [D,x,y,Y,X,Z,cx,cy]=path(t)
 group.rotation.set(d*(X-4*impact),d*(Y+6.2*impact),d*(Z-.69*impact),'YXZ')
 group.position.copy(V((cx-201)/201,(437-cy)*4.348/874,.001).applyQuaternion(group.quaternion)).multiplyScalar(-1).add(V(x,y,cam.position.z-D-.31*impact))
 group.updateMatrixWorld(true)
}
const ponto=(p,x,y,z=.015)=>V((x-201)/201,(437-y)*4.348/874,z).applyMatrix4(p.matrixWorld)
const curva=(a,b,k)=>{
  let h=Math.sin(k*PI)
  const p=a.clone().lerp(b,k)
  p.y+=.234*h-.095*Math.sin(k*tau);p.z+=1.68*h;return p
}

function fluxo(scene,width,height,stamp){
 const slot=stamp.userData.slot
 const s=new T.Group();scene.add(s)
 const u=uniform({t:0,run:0,st:V(),en:V(),head:V(),aspect:width/height,liquid:0,tint:0})
 const loader=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg">'+letras.map(l=>'<path d="'+l+'"/>').join('')+'</svg>')
 const model=new T.Group();s.add(model)
 const letters=[],bounds=new T.Box3(),two=new T.Box3(),three=new T.Box3()
 for(let i=0;i<4;i++){
   const g=new T.ExtrudeGeometry(SVGLoader.createShapes(loader.paths[i]),{depth:206,bevelSize:22,bevelThickness:23,bevelSegments:6,curveSegments:18})
   g.computeBoundingBox();bounds.union(g.boundingBox);if(i<2)two.union(g.boundingBox);if(i<3)three.union(g.boundingBox)
   const m=objeto(model,g,shader(geoVS,front+studio+`
   uniform float run,t,liquid,tint;
   void main(){
    vec3 v=normalize(V),n=normalize(N),r=reflect(-v,n);
    float facing=abs(dot(n,v));
    vec3 sky=reflection(r,.027);
    vec3 metal=mix(vec3(.008,.028,.096)+.43*sky,vec3(.72,.90,.96),pow(1.-facing,5.));
    float a=dot(W,vec3(-.78,.315,.5))+(run-.48)*7.;
    vec3 c=mix(vec3(1.),vec3(.021,.113,.45)+vec3(.025,.108,.418)*sm(-.8,.8,a)+.041*sky,tint);
    c+=ga(a,.125)*vec3(.099,.158,.192)*liquid;
    c+=ga(a+.178,.133)*vec3(.09,.04,.17)*liquid;
    c=mix(metal+.16*ga(a,.1),c,sm(.37,.87,facing));
    gl_FragColor=vec4(mix(vec3(1.),c,liquid),1.);
   }`,u))
   letters.push(m)
 }
 const center=bounds.getCenter(V()),full=bounds.getSize(V()),gap=center.x-two.getCenter(V()).x,gap3=center.x-three.getCenter(V()).x
 const each=letters.map(m=>m.geometry.boundingBox.getCenter(V()).sub(center))
 letters.forEach((m,i)=>m.geometry.translate(-center.x-each[i].x,-center.y-each[i].y,-center.z-each[i].z))
 const trace=new T.BufferGeometry(),arr=[],indices=[]
 for(let i=0;i<=200;i++){
   arr.push(i/200,-1,0,i/200,1,0)
   let j=i*2;if(i<200)indices.push(j,j+1,j+2,j+2,j+1,j+3)
 }
 trace.setAttribute('position',new T.Float32BufferAttribute(arr,3));trace.setIndex(indices)
 const mat=shader(`
  uniform vec3 st,en;uniform float run,aspect;
  varying vec2 track;
  vec3 path3(float k){
    vec3 p=mix(st,en,k);
    p.y+=.234*sin(k*3.141593)-.095*sin(k*6.283185);p.z+=1.68*sin(k*3.141593);
    return p;
  }
  void main(){
    float v=mix(max(.0,run-.61),run,position.x);
    vec4 a=projectionMatrix*viewMatrix*vec4(path3(v),1.),b=projectionMatrix*viewMatrix*vec4(path3(v+.002),1.);
    vec2 tangent=normalize((b.xy/b.w-a.xy/a.w)*vec2(aspect,1.));
    float side=position.y;
    a.xy+=side*vec2(-tangent.y/aspect,tangent.x)*.094*a.w;
    a.z+=.0005*a.w;
    gl_Position=a;track=vec2(position.x,side);
  }`,lib+`
  uniform float run;
  varying vec2 track;
  void main(){
    float p=track.x,b=track.y;
    float u=b+.22*sin((p-run)*6.+.24);
    vec3 hue=mix(vec3(.028,.244,.945),vec3(.304,.851,.994),p);
    float shine=ga(u,.041)+.37*ga(u,.129)+.59*ga(b-.21*sin((p-run)*6.),.034)+.145*ga(u,.47);
    gl_FragColor=vec4(mix(hue,vec3(.99),ga(u,.012)),shine*sm(.0,.26,p)*sm(.69,.41,p)*sm(.0,.24,run)*sm(.95,.71,run));
  }`,u,{depthWrite:false,side:T.DoubleSide,transparent:true})
 const ribbon=objeto(s,trace,mat);ribbon.frustumCulled=false

 const lensU=uniform({bg:null,stamp,ex:new T.Vector2(),res:new T.Vector2(width,height),radius:.2,reveal:0,air:0,reception:0,clock:0,recTime:0,altitude:0,messageScale:1})
 const carrier=objeto(s,new T.PlaneGeometry(2,2),shader(geoVS,front+studio+`
  uniform sampler2D bg,stamp;
  uniform vec2 ex,res;
  uniform float air,reveal,radius,reception,clock,recTime,altitude,messageScale;
  void main(){
   vec2 v=(2.*vUv-1.)*(ex+.114);

   float wave=ga(clock-18.692,.155)+.205*ga(recTime-21.828,.115);
   v.y+=.050*wave*sin(6.6*v.x-14.6*clock)*sm(.11,.22,abs(v.y));
   float sd=rect(v,ex,radius);
   float shadow=rect(v+vec2(.0,.039),ex,radius);
   float aa=max(fwidth(sd)*.80,.00073);
   if(sd>aa){
     float shade=(.31*ga(max(0.,shadow),.043+.061*altitude)+.071*ga(sd,.083))*(.96-.32*altitude);
     shade*=sm(.11,.077,sd);
     if(shade<.002)discard;
     gl_FragColor=vec4(.004,.011,.041,shade*reveal);
     return;
   }
   vec2 d=sign(v)*max(vec2(0.),abs(v)-ex+radius);
   vec2 edge=d/(length(d)+.000001);
   float thick=mix(.055,.088,air);
   float h=clamp(1.+sd/thick,0.,1.);
   float curve=1.-sqrt(max(0.,1.-h*h));
   vec3 norm=normalize(vec3(edge*h,sqrt(max(.001,1.-h*h))));
   vec3 normal=normalize(mat3(axis,cross(normalize(N),axis),normalize(N))*norm);
   vec3 ray=reflect(-normalize(V),normal);
   vec3 sky=reflection(ray,.051);
   vec2 uv=gl_FragCoord.xy/res;
   vec2 shift=(v*.032+edge*(.013+.126*curve+.013*h))/max(fwidth(v),vec2(.0001))/res;
   vec3 transmit=refract(vec3(0.,0.,-1.),norm,1./1.47);
   shift-=transmit.xy*(.052+.034*h)/max(.5,abs(transmit.z))/max(fwidth(v),vec2(.0001))/res;
   vec2 lens=uv-shift;
   vec3 blurred=vec3(0.);
   for(int i=0;i<36;i++){
      float r=float(i)+.5, a=r*2.39996;
      vec2 delta=sqrt(r/36.)*vec2(cos(a),sin(a))*mix(21.,25.,air)*(1.-.64*h)*res.y/1080.;
      blurred+=texture2D(bg,clamp(lens+delta/res,.0002,.9998)).rgb/36.;
   }
   vec3 pr=vec3(texture2D(bg,lens-.079*shift).r,texture2D(bg,lens).g,texture2D(bg,lens+.079*shift).b);
   vec3 film=mix(blurred,pr,.087+curve*.49);
   vec2 p=v/ex;
   vec3 onScreen=vec3(.084,.103,.137)+film*(.633-.31*sm(.31,.81,dot(film,vec3(.23,.62,.15))));
   vec3 inAir=vec3(.021,.132,.521)+film*vec3(.08,.206,.32);
   inAir+=vec3(.038,.188,.22)*sm(.14,1.,p.y*.66+p.x*.52);
   inAir-=vec3(.0,.067,.217)*sm(.25,-.83,p.y-.46*p.x);
   vec3 color=mix(onScreen,inAir,air);
   color+=air*vec3(.064,.087,.143)*ga(p.x-p.y*.39+1.6-3.7*sm(18.71,19.876,clock),.205);
   float spec=pow(abs(dot(edge,normalize(vec2(-.44+.105*sin(clock*5.),.81)))),5.);
   color+=vec3(.4,.64,.85)*(.059+.15*air)*ga(abs(p.y)-1.,.214);
   float strip=ga(sd+.005,max(aa,.0035));
   color+=strip*(.10+.335*spec+.11*air)+.089*ga(sd+.012,.008)*spec;
   color+=sky*(.24+.45*air)*curve+vec3(.06,.13,.25)*h*h;
   color+=vec3(.47,.53,.82)*air*ga(sd+.026,.012)*sm(-.15,.88,-edge.x*edge.y);
   color-=vec3(.061,.067,.073)*ga(sd+.031,.015)*spec;

   float f=pow(1.-abs(dot(normalize(V),normal)),3.);
   float caustic=ga(sd+.017+edge.y*.006,.006)*(.22+.75*f);
   color+=vec3(.57,.8,1.)*(.56*caustic+.25*f+.25*ga(sd+.004,.004)*spec);
   color+=vec3(.063,.075,.087)*ga(p.y-.67*p.x-.2+.66*cos(clock*4.),.43)*(.26+h);

   float roll=ga(recTime-21.727,.19);
   float kick=ga(recTime-22.045,.077);
   color+=vec3(.07,.235,.29)*ga(p.x-.39*p.y+1.32-2.82*sm(21.693,22.247,recTime),.188)*(.48+.46*curve);
   color+=vec3(.075,.206,.317)*ga(sd+.011,.012)*(roll+.5*kick);
   float crest=ga(sd+.0035,.0028)*(.23+.71*spec);
   color+=crest*vec3(.133,.176,.241);
   float badgeY=sm(21.494,21.645,recTime);
   float flow=sm(21.619,21.902,recTime);
   float badgeScale=max(.02,badgeY+.049*ga(recTime-21.698,.048));
   vec2 seal=vec2(.096,.5)+(v-vec2(mix(0.,-.7537,flow),0.))*vec2(201./376.,201./80.)/badgeScale;
   vec4 badge=texture2D(stamp,clamp(seal,.001,.999));
   float ok=sm(.014,.021,seal.x)*sm(.159,.151,seal.x)*sm(.02,.031,badgeY);
   color=mix(color,badge.rgb,badge.a*ok);
   vec2 textUV=vec2(.5+v.x*201./376.,.5+v.y*201./80.);
   float title=sm(21.803,21.932,recTime);
   vec2 titleUV=(textUV-vec2(.5,.64))/max(.05,title)+vec2(.5,.64);
   float value=max(.026,messageScale);
   vec2 plainUV=(textUV-vec2(69./376.,.5-9.65/80.))/value+vec2(69./376.,.5-9.65/80.);
   vec4 heading=texture2D(stamp,clamp(titleUV,.001,.999));
   vec4 plain=texture2D(stamp,clamp(plainUV,.001,.999));
   float titleMask=sm(.165,.178,titleUV.x)*sm(.51,.519,titleUV.y)*sm(.05,.061,title);
   float textMask=sm(.163,.178,plainUV.x)*sm(.514,.498,plainUV.y)*sm(.03,.054,messageScale);
   color=mix(color,heading.rgb,heading.a*titleMask);
   color=mix(color,plain.rgb,plain.a*textMask);
   gl_FragColor=vec4(color,reveal*sm(aa,-aa,sd));
  }`,lensU,{transparent:true,depthWrite:true,side:T.FrontSide}))
 carrier.renderOrder=2

 const north=new T.Quaternion()
 function update(t,pa,pb,real=0){
   s.visible=t>16.563&&t<22.375
   if(!s.visible)return
   lensU.recTime.value=real;lensU.altitude.value=0
   if(real>=20.566){
    const [y,rx,ry,rise,tilt,roll]=percursoDaLamina(real)
    const h=ry/201,w=rx/201
    const dock=soft(real,21.987,22.168)
    ribbon.visible=false
    carrier.visible=true
    carrier.position.copy(ponto(pb,201,y,rise))
    carrier.quaternion.copy(pb.quaternion)
    carrier.rotateX(tilt*d);carrier.rotateZ(roll*d)
    carrier.scale.set(w+.114,h+.114,1)
    lensU.ex.value.set(w,h)
    lensU.radius.value=Math.min(h*.992,w*.994,mix(.179,.15,dock))
    lensU.air.value=.37*gauss(real,21.732,.164)
    lensU.altitude.value=clamp(rise/.243)
    lensU.reception.value=1
    lensU.reveal.value=1
    lensU.clock.value=t
    const value=soft(real,21.888,22.024)+.032*gauss(real,22.048,.036)-.009*gauss(real,22.106,.039)
    lensU.messageScale.value=value
    model.visible=value>.041
    model.quaternion.copy(carrier.quaternion)
    model.position.copy(carrier.position).add(V((-119+(119+slot[0])*value)/201,-slot[1]/201,.004).applyQuaternion(model.quaternion))
    model.scale.setScalar(slot[2]/201/full.x*value)
    model.scale.y*=-1
    letters.forEach((m,i)=>{m.visible=true;m.position.copy(each[i]);m.scale.set(1,1,.012)})
    u.t.value=t;u.run.value=1;u.liquid.value=0;u.tint.value=0
    return
   }
   const lift=soft(t,18.32,18.93),relax=ease(t,19.68,20.212)
   const free=lift*(1-relax)
   const k=soft(t,18.48,20.08)
   const [cx,cy,scale,reveal]=avisoPos(t)

   const dock=ease(t,20.045,20.606)
   const a=ponto(pa,201,274+96*lift,.047)
   const b=ponto(pb,cx+slot[0]*scale*dock,cy+slot[1]*scale*dock,.014)
   const pos=curva(a,b,k)
   pos.z+=.421*free
   const typed=salto(t,16.568,16.824,.057),second=salto(t,17.00,17.24,.053),third=salto(t,17.41,17.648,.045)
   for(let i=0;i<4;i++){
     const m=letters[i],e=each[i]
     const q=i===3?third:i===2?second:.812+.188*typed
     m.visible=q>.045
     m.position.set(e.x+gap*(1-second)+gap3*(second-third),e.y+177*(1-q),e.z)
     m.scale.set(q,q,Math.max(.012,free))
   }
   const pinch=1-.036*gauss(t,18.295,.064)
   const w=mix((1.073+.267*lift-.305*relax)*pinch,slot[2]*scale/201,dock)
   model.scale.setScalar(w/full.x);model.scale.y*=-1
   model.position.copy(pos)
   model.quaternion.copy(pa.quaternion).slerp(north,lift).slerp(pb.quaternion,relax)
   model.rotateY(.36*Math.sin(k*tau));model.rotateZ(-.073*Math.sin(k*tau))
   model.rotateX(.18*Math.sin(2.*PI*k))
   u.t.value=t;u.run.value=k;u.liquid.value=free
   u.tint.value=.05*free
   const swell=ease(t,18.328,18.846)
   const onboard=soft(t,19.928,20.592)
   const ext=.18*swell+.742+.033*gauss(t,18.86,.093)
   const halfW=mix(ext,188*scale/201,reveal)
   const halfH=mix(.255+.123*swell+.029*gauss(t,18.62,.086),40*scale/201,reveal)
   carrier.visible=swell>.0001
   carrier.position.copy(pos).lerp(ponto(pb,cx,cy,.010),ease(t,20.11,20.32))
   carrier.quaternion.copy(model.quaternion)
   carrier.translateZ(-.071*free-.003*(1.-onboard))
   carrier.scale.set(halfW+.114,halfH+.114,1.)
   lensU.ex.value.set(halfW,halfH)
   lensU.radius.value=Math.min(halfH*.976,halfW*.965,mix(.384,.148,reveal))
   lensU.reveal.value=soft(swell,.0,.35)
   model.visible=true
   lensU.air.value=1-onboard
   lensU.reception.value=t>19.95?soft(t,20.134,20.468):reveal;lensU.clock.value=t
   u.st.value.copy(a);u.en.value.copy(b);u.head.value.copy(pos)
   ribbon.visible=k>.015&&k<.96
 }
 s.visible=false;return {update,group:s,model,lensU}
}
const Pulso=spline([[-0.16667,53.01091,1.0,-2.66146,0.0],[-0.15,53.13086,1.0,-2.60207,0.0],[-0.13333,53.2466,1.0,-2.53698,0.0],[-0.11667,53.35804,1.0,-2.46676,0.0],[-0.1,53.46518,1.0,-2.39193,0.0],[-0.08333,53.56798,1.0,-2.31298,0.0],[-0.06667,53.66645,1.0,-2.23041,0.0],[-0.05,53.76057,1.0,-2.14473,0.0],[-0.03333,53.85036,1.0,-2.05642,0.0],[-0.01667,53.93582,1.0,-1.96595,0.0],[0.0,54.01695,1.0,-1.8738,0.0],[0.01667,54.09377,1.0,-1.78041,0.0],[0.03333,54.16629,1.0,-1.68622,0.0],[0.05,54.23455,1.0,-1.59168,0.0],[0.06667,54.29856,1.0,-1.4972,0.0],[0.08333,54.35834,1.0,-1.40318,0.0],[0.1,54.41395,1.0,-1.30995,0.0],[0.11667,54.46544,1.0,-1.21764,0.0],[0.13333,54.51287,1.0,-1.12636,0.0],[0.15,54.55632,1.0,-1.03619,0.0],[0.16667,54.59586,1.0,-0.94723,0.0],[0.18333,54.63159,1.0,-0.85956,0.0],[0.2,54.66357,1.0,-0.77326,0.0],[0.21667,54.69191,1.0,-0.68839,0.0],[0.23333,54.71669,1.0,-0.60503,0.0],[0.25,54.738,1.0,-0.52324,0.0],[0.26667,54.75594,1.0,-0.44306,0.0],[0.28333,54.77061,1.0,-0.36454,0.0],[0.3,54.78209,1.0,-0.28774,0.0],[0.31667,54.79049,1.0,-0.21267,0.0],[0.33333,54.79591,1.0,-0.13939,0.0],[0.35,54.79842,1.0,-0.06809,0.0],[0.36667,54.79818,1.0,0.00072,0.0],[0.38333,54.79533,1.0,0.06708,0.0],[0.4,54.79006,1.0,0.13102,0.0],[0.41667,54.7825,1.0,0.19259,0.0],[0.43333,54.77282,1.0,0.25185,0.0],[0.45,54.76114,1.0,0.30886,0.0],[0.46667,54.74762,1.0,0.36379,0.0],[0.48333,54.7324,1.00001,0.41727,0.0],[0.5,54.71563,1.00005,0.4702,6e-05],[0.51667,54.69745,1.00016,0.52357,0.00803],[0.53333,54.67798,1.00044,0.57841,0.0282],[0.55,54.65734,1.00098,0.63571,0.05886],[0.56667,54.63566,1.00195,0.69646,0.0984],[0.58333,54.61302,1.0035,0.7616,0.14537],[0.6,54.5895,1.00585,0.83205,0.19843],[0.61667,54.56519,1.00922,0.90859,0.25626],[0.63333,54.54016,1.01388,0.99191,0.31764],[0.65,54.51451,1.0201,1.08263,0.38138],[0.66667,54.4883,1.02816,1.18126,0.44639],[0.68333,54.4616,1.03835,1.2882,0.51161],[0.7,54.43447,1.05096,1.40378,0.57606],[0.71667,54.40698,1.06631,1.52818,0.63879],[0.73333,54.37916,1.08468,1.66151,0.69892],[0.75,54.35108,1.10635,1.80371,0.75563],[0.76667,54.32278,1.1316,1.95463,0.80811],[0.78333,54.29429,1.16069,2.11397,0.85563],[0.8,54.26566,1.19387,2.2813,0.89748],[0.81667,54.23692,1.23136,2.45604,0.93301],[0.83333,54.2081,1.27337,2.63748,0.9616],[0.85,54.17923,1.3201,2.82473,0.98265],[0.86667,54.14337,1.37171,3.0168,0.99563],[0.88333,54.02246,1.42836,3.21254,1.0],[0.9,53.80086,1.49017,3.41065,1.0],[0.91667,53.48615,1.55727,3.60974,1.0],[0.93333,53.08554,1.62975,3.80829,1.0],[0.95,52.60592,1.70769,4.00469,1.0],[0.96667,52.05387,1.79118,4.19728,1.0],[0.98333,51.43566,1.88025,4.38433,1.0],[1.0,50.75726,1.97497,4.56409,1.0],[1.01667,50.02437,2.07537,4.73483,1.0],[1.03333,49.24245,2.18147,4.89486,1.0],[1.05,48.41666,2.29329,5.04253,1.0],[1.06667,47.55196,2.41085,5.17633,1.0],[1.08333,46.65306,2.53414,5.29484,1.0],[1.1,45.72444,2.66316,5.39683,1.0],[1.11667,44.77039,2.79789,5.48121,1.0],[1.13333,43.79499,2.9383,5.54711,1.0],[1.15,42.80215,3.08435,5.59387,1.0],[1.16667,41.79559,3.23597,5.62106,1.0],[1.18333,40.77884,3.39309,5.62848,1.0],[1.2,39.75531,3.55561,5.61615,1.0],[1.21667,38.72822,3.72339,5.58437,1.0],[1.23333,37.70067,3.89629,5.53363,1.0],[1.25,36.67562,4.07411,5.46464,1.0],[1.26667,35.65589,4.25663,5.37833,1.0],[1.28333,34.64418,4.44358,5.27581,1.0],[1.3,33.6431,4.63466,5.15833,1.0],[1.31667,32.65512,4.82951,5.02731,1.0],[1.33333,31.68262,5.02773,4.88425,1.0],[1.35,30.7279,5.22887,4.73075,1.0],[1.36667,29.79316,5.4324,4.56847,1.0],[1.38333,28.88052,5.63778,4.3991,1.0],[1.4,27.99203,5.84438,4.22432,1.0],[1.41667,27.12965,6.05153,4.04583,1.0],[1.43333,26.2953,6.25851,3.86525,1.0],[1.45,25.49084,6.46453,3.68419,1.0],[1.46667,24.71806,6.66877,3.50415,1.0],[1.48333,23.97872,6.87035,3.32658,1.0],[1.5,23.27452,7.06836,3.15281,1.0],[1.51667,22.60713,7.26185,2.98409,1.0],[1.53333,21.9782,7.44984,2.82156,1.0],[1.55,21.38932,7.63131,2.66625,1.0],[1.56667,20.8421,7.80525,2.51911,1.0],[1.58333,20.33809,7.97063,2.38097,1.0],[1.6,19.87885,8.12641,2.25258,1.0],[1.61667,19.46593,8.27159,2.13458,1.0],[1.63333,19.10086,8.40515,2.02756,1.0],[1.65,18.78519,8.52613,1.93202,1.0],[1.66667,18.52046,8.6336,1.84842,1.0],[1.68333,18.30822,8.72667,1.77716,1.0],[1.7,18.15004,8.80452,1.71859,1.0],[1.71667,18.0475,8.8664,1.67303,1.0],[1.73333,18.0022,8.91164,1.64079,1.0],[1.75,18.0,8.93965,1.62215,1.0],[1.76667,18.0,8.94995,1.61738,1.0],[1.78333,18.0,8.95,1.62058,1.0],[1.8,18.0,8.95,1.62377,1.0]])
function versaoBotao(scene,w,h){
 const g=new T.Group();scene.add(g)
 const la=uniform({mira:new T.Vector2(),zStreet:null,fd:14,image:null,open:0,k:0,res:new T.Vector2(w,h),stamp:null})
 g.userData.mira=la.mira.value
 const stamp=document.createElement('canvas')
 stamp.width=1720;stamp.height=340
 const c=stamp.getContext('2d')
 c.scale(5,5);c.font='23px Inter';c.fillStyle='#071941';c.textAlign='center'
 c.fillText('Enviado',182,42)
 c.lineJoin=c.lineCap='round';c.strokeStyle='#071941';c.lineWidth=3
 c.beginPath();c.moveTo(108,35);c.lineTo(115,42);c.lineTo(128,28);c.stroke()
 la.stamp.value=new T.CanvasTexture(stamp)
 const mat=shader(geoVS,front+studio+`
 uniform sampler2D image,stamp,zStreet;uniform float fd;
 uniform vec2 res;
 uniform float open,k;uniform vec2 mira;
 void main(){
  vec2 face=local.xy/vec2(346.,68.)+.5;
  vec2 uv=gl_FragCoord.xy/res;
  vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
  vec4 msg=texture2D(stamp,face);
  vec3 lime=mix(vec3(.96,.992,1.),vec3(.775,.997,.24),sm(.05,.32,k));
  vec3 plate=mix(lime,msg.rgb,msg.a*sm(.07,.31,k));
  vec2 lens=mix(.5+(face-.5)*vec2(.97,.33),uv,sm(.02,1.,open));
  vec3 live=texture2D(image,clamp(lens,0.,1.)).rgb;
  if(k>.47){
    float z=texture2D(zStreet,clamp(lens,.0,1.)).x;
    float distanceLens=.09*512./(512.-z*(512.-.09));
    float disk=clamp(abs(1.-fd/distanceLens)-.265,0.,.6667)*24.;

    float primeiraLente=min(13.8,15.21*max(0.,abs(1.-7.29/distanceLens)-.542));
    disk=mix(disk,primeiraLente,sm(1.294,1.724,k));
    vec3 blurred=vec3(.0);
    for(int j=0;j<24;j++){
     float i=float(j)+.5,a=2.39996*i;
     vec2 off=vec2(cos(a),sin(a))*sqrt(i/24.)*disk/vec2(1920.,1080.);
     blurred+=texture2D(image,clamp(lens+off,0.,1.)).rgb/24.;
    }
    live=mix(live,blurred,sm(.65,1.8,disk));
  }
  float edge=rect(local.xy,vec2(173.,34.),33.8);
  float reveal=sm(-.02,.21,open-.78*abs(face.y-.5)-.31*abs(face.x-.5));
  vec2 index=floor(local.xy/2.18);
  float seed=hash(index),grain=noise(index/3.8);
  float birth=.047+.37*length((face-.5)*vec2(1.,.71))+.218*grain+.134*seed;
  float age=open-birth;
  vec2 g=fract(local.xy/2.18);
  vec2 bevel=abs(g-.5);
  float rim=sm(.47,.38,max(bevel.x,bevel.y));
  float flash=ga(age,.087);
  vec3 emissive=mix(vec3(.13,.71,1.),vec3(.71,1.,.51),sm(.2,.73,seed));
  vec3 cell=texture2D(image,clamp(lens+(vec2(.5)-g)*.017,.001,.999)).rgb;
  float kk=sm(.015,.206,open);
  plate=mix(plate,mix(cell,live,sm(.06,.33,age)),sm(-.023,.034,age));
  plate=mix(plate,emissive*.91+vec3(.27,.51,.64)*rim,kk*flash*(.25+.59*seed));
  plate+=emissive*kk*(ga(age-.046,.13)*(.073+.157*rim)+.113*ga(age,.143));
  plate-=.147*(1.-rim)*ga(age,.107)*kk;

  vec2 aperture=(face-vec2(.5+.15*sm(.787,.545,k),.49))*vec2(3.3,.71);
  float mouth=ga(length(aperture),.23)*sm(.46,.717,k)*sm(1.055,.781,k);
  plate=mix(plate,live*.66,mouth*.77);
  float d=sm(1.47,-2.11,local.z);
  plate=mix(plate,vec3(.013,.039,.19)+.38*reflection(r,.076),d);
  plate+=.442*ga(edge+2.,.76)*(.28+reflection(r,.049))+.097*ga(edge+5.,3.46);

  float arrival=sm(.06,.27,k)*sm(1.255,.643,k);
  float pass=.45-1.41*sm(.108,1.096,k);
  float band=ga(face.x-.5+.16*(face.y-.5)-pass,.14);
  float frame=sm(-9.6,-.7,edge);
  vec3 sky=mix(vec3(.082,.431,1.),vec3(.391,1.,.817),sm(.05,.97,face.x+.31*face.y));
  float walk=sm(.24,.54,k)*sm(1.335,.95,k);
  float advance=sm(-.084,.067,1.05*sm(.273,.812,k)-abs(face.x-.695));
  plate+=sky*(frame*(.134+.73*band)*arrival+.563*advance*walk*ga(edge+2.47,1.63));
  float trail=ga(length((face-.5-vec2(.201*(1.-sm(.431,.788,k)),.078))*vec2(3.1,.74)),.273);
  plate+=vec3(.36,.72,1.)*ga(k-.719,.058)*trail*.39;

  float freePass=sm(.489,.592,k)*sm(.927,.772,k);
  vec2 toTip=(local.xy-mira)/vec2(46.,32.);
  float clearance=ga(length(toTip),.92);
  plate=mix(plate,vec3(.012,.045,.145)+live*.44,freePass*clearance*.977);

  float tinta=msg.a*sm(.028,.098,k)*(1.-sm(.014,.239,open))*sm(-1.,1.,local.z);
  plate=mix(plate,vec3(.008,.025,.073),tinta);
  gl_FragColor=vec4(plate,1.);
 }`,la)
 const tilhas=tirarLacre(g,la)
 const part=objeto(g,plano3d(346,68,33.84,13,4.05),mat)
 g.visible=false
 function run(real,t,cam,phone,image,zStreet,fd){
  la.zStreet.value=zStreet;la.fd.value=fd
  const dt=real-15.315
  la.mira.value.set(8.*(1.-soft(dt,.74,.803)),-4.)
  tilhas.visible=dt>.474&&dt<1.18
  g.visible=dt>.029&&real<17.039
  if(!g.visible)return
  let [mm,adv,roll,open]=Pulso(dt)
  const k=soft(dt,.028,.448),move=soft(dt,.193,.93)
  const f=cam.getFocalLength()
  const f2=mix(f,mm,move)
  const c=mix(1.,1.573,soft(dt,.403,1.542))
  const D=mix(5.694,5.487,k)*f2/f/(adv*c)
  const point=V(0,(437-748)*4.348/874,.001)
  const base=point.clone().applyMatrix4(phone.matrixWorld)
  const pos=V(.087*Math.sin(move*PI),-.067*Math.sin(move*PI),cam.position.z-D)
  const center=base.clone().lerp(pos,move)
  cam.setFocalLength(f2)
  window.distPorta=cam.position.z-center.z
  const target=new T.Quaternion().setFromEuler(new T.Euler(d*(3.8*Math.sin(PI*move)-11.8*gauss(dt,.718,.219)),-d*(8.7*Math.sin(move*PI)+5.2*gauss(dt,.774,.277)),d*(roll+3.64*gauss(dt,.858,.264))))
  phone.quaternion.slerp(target,move)
  phone.position.copy(center).sub(point.applyQuaternion(phone.quaternion));phone.updateMatrixWorld(true)
  g.quaternion.copy(phone.quaternion);g.position.copy(center)
  const elevate=soft(dt,.068,.60)*(1.-soft(dt,.72,1.68))
  g.translateZ(.002+.062*elevate)
  const s=(1-.079*gauss(t,18.273,.090)+.017*gauss(t,18.392,.07))/201
  g.scale.set(s,s,s*(.007+.992*elevate))
  part.position.z=-6.5
  la.image.value=image;la.k.value=dt;la.open.value=soft(dt,.412,.978)
 }
 return {g,run}
}
const tempoLuz=spline([[7.8,7.1494],[8.21,7.586],[8.844,9.742],[9.347,11.66],[9.96,12.826],[10.522,13.685],[11.408,14.935],[12.413,15.936],[14.063,17.322],[15.45,18.356],[16.6,18.809]])
export function pagar(prod,phone,w,h){
 const guest=novoPainel(),B=phone.phone.clone(),A=phone.phone
 prod.scene.add(B)
 let glass=B.children[A.children.indexOf(phone.panel)]
 glass.material=phone.panel.material.clone()
 glass.material.uniforms.panel.value=guest.texture
 glass.material.uniforms.reduceMap.value=0;glass.material.uniforms.aviso.value=criarAviso(phone.view.ic.iconeCartao)
 B.children[A.children.indexOf(phone.arrival)].visible=false
 B.visible=false
 const overlay=new T.Scene(),canvas=telas(phone.view,guest),cash=fluxo(overlay,w,h,glass.material.uniforms.aviso.value);phone.uniforms.mapaUI.value=canvas.mapaUI;
 const porta=versaoBotao(prod.scene,w,h);const clean=()=>{B.visible=false;cash.group.visible=false;porta.g.visible=false}
 const u=phone.uniforms
 function run(t,world,real,zStreet,fd){
   prod.espera(t);phone.setup.init=0;phone.arrival.visible=false;phone.flakes.visible=false
   A.visible=real<17.039;B.visible=real>=20.566
   u.t.value=16;u.live.value=world;pressionar(u,t,true);pressionar(glass.material.uniforms,t,false)
   u.reduceMap.value=0;glass.material.uniforms.t.value=17.
   if(A.visible){
     let minimize=canvas.abrir(Math.min(t,18.304))
     u.live.value=world
     const channel=0
     u.reduceMap.value=channel
     u.square.value.set(mix(.5,248.5/402,minimize),mix(.5,1-412/874,minimize),mix(2,64/201,minimize),mix(4.348,64/201,minimize))
     u.crop.value.x=(1.54*2*Math.tan(17*d)*w/h+1.393*ease(t,12.052,12.75))*(1-.83*minimize)
     let mixShot=soft(real,7.8,8.288)
     const shared=time=>{
      const p=moveA(time)
      if(real>=8.288)return p
      const head=caminho(11.327+1.47*(real-7.8))
      head[0]-=Math.max(0.,real-7.8)**2*19
      return p.map((x,j)=>mix(head[j],x,mixShot))
     }
     let press=.19*gauss(t,18.296,.106)-.069*gauss(t,18.47,.112)
     for(const [contacto,peso] of [[8.879,.156],[10.366,.114],[11.753,.127],[13.202,.062],[13.741,.053],[14.237,.062]]){
       press+=peso*impulso(real,contacto,.31)
     }
     pose(A,shared,Math.min(t,18.312),prod.cam,press)
     porta.run(real,t,prod.cam,A,world,zStreet,fd)
     prod.fundoVivo(tempoLuz(real)[0])
   }
   if(B.visible){
    const face=tt=>{
      const p=moveB(tt)
      if(real>=23.31)return p
      const approach=chegadaDoAparelho(real)
      approach[2]-=.32*emergir((real-20.56)/1.32)
      approach[2]+=.068*impulso(real,21.024,.545)
      const handover=ease(real,22.433,23.31)
      return approach.map((q,i)=>mix(q,p[i],handover))
    }
    const afastar=soft(real,23.312,24.273)
    const afasta=tt=>{
      let pos=face(tt)
      pos[0]+=afastar*5.48
      pos[2]+=afastar*.154-.34*ease(real,23.637,24.315)
      pos[3]+=afastar*13
      pos[4]+=afastar*24
      pos[5]-=afastar*16
      return pos
    }
    pose(B,afasta,t,prod.cam,.22*impulso(real,22.008,.349))

    if(t>21.623){
      const fil=ease(t,21.623,22.326),u=Math.max(0.,(t-21.623)/.752)
      const yaw=7.2+82.45*u*u
      const D=mix(6.18,14.371,soft(t,21.645,22.375))
      const alvo=V(.001+.42*Math.sin(Math.PI*u),.038+.159*Math.sin(Math.PI*u),prod.cam.position.z-D)
      B.position.lerp(alvo,fil)
      const rot=new T.Quaternion().setFromEuler(new T.Euler(d*9.24*Math.sin(Math.PI*u),d*yaw,d*8.4*Math.sin(Math.PI*u),'YXZ'))
      B.quaternion.slerp(rot,fil)
      B.updateMatrixWorld(true)
    }
    const mY=percursoDaLamina(real)
    window.distAviso=prod.cam.position.z-ponto(B,201,mY[0],mY[3]).z
    const m=glass.material.uniforms
    m.live.value=world
    if(real<23.31)m.onda.value.set(49,656,real-22.025,.42)
    const shrink=soft(real,20.871,21.946)
    m.reduceMap.value=0.
    const flatten=soft(real,20.663,21.29)
    const fold=soft(real,21.014,21.656)
    const carry=soft(real,21.057,21.717)
    m.square.value.set(.5-.408*carry,.5-.25*carry,mix(2.,.211,fold),mix(mix(4.348,1.69,flatten),.211,fold))
    m.AOV.value.set(w,h,soft(real,20.658,21.263),0)
    m.crop.value.set(mix(1.09,2.627,soft(real,20.566,21.063))*mix(1.,.1172,fold),0)

    canvas.recebe(t)
   }
   cash.lensU.bg.value=world
   if(A.visible)cash.update(Math.min(t,18.282),A,B)
   else if(real>=21.401)cash.update(t,A,B,real)
 }
 return {run,clean,overlay,porta:porta.g,alvo:cash.model,segundo:B}
}
