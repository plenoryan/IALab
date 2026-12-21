import {onda,formar} from './impacto.js'
import {T,V,lib,shader,uniform,objeto,rng,clamp} from './base.js'

export function enxame(pai,alvos,{inicio,duracao=1,passos=90,taxa=30,tipo=0,seed=1451,raio=.015}){
 const random=rng(seed),n=alvos.length/9
 const xyz=new Float32Array(3*n),speed=new Float32Array(3*n)
 const pigment=new Float32Array(3*n),attr=new Float32Array(4*n)
 const param=new Float32Array(4*n)
 const orb=tipo===1
 for(let i=0;i<n;i++){
  let k=i*9,j=i*3,o=i*4
  const px=alvos[k],py=alvos[k+1],pz=alvos[k+2],s=alvos[k+6],time=alvos[k+7],release=alvos[k+8]
  let h=random(),a=random()*Math.PI*2,delta=random(),w=random(),r=.47+1.38*random()
  pigment[j]=alvos[k+3];pigment[j+1]=alvos[k+4];pigment[j+2]=alvos[k+5]
  attr[o]=s;attr[o+1]=time;attr[o+2]=release;attr[o+3]=h
  param[o]=.78+.52*w;param[o+1]=Math.cos(a);param[o+2]=Math.sin(a);param[o+3]=delta
  if(orb){

   xyz[j]=px*.69+r*(px<0?-1:1)+.21*param[o+1]
   xyz[j+1]=py*.93+param[o+2]*.55+(px<0?-.49:.49)
   xyz[j+2]=pz*.62+(delta-.4)*1.98
   speed[j]=(px<0?1:-1)*(1.45+w)
   speed[j+1]=param[o+2];speed[j+2]=.42*param[o+1]
  }else{
   xyz[j]=px+param[o+1]*r*1.15;xyz[j+1]=py+param[o+2]*r*1.61;xyz[j+2]=pz+1.5+3.2*delta
   speed[j]=-(px+2)*.54;speed[j+1]=2.1*h;speed[j+2]=-5
  }
 }
 const snaps=[],dt=1/passos,step=Math.round(passos/taxa)
 for(let it=0;it<=Math.ceil(duracao*taxa+1)*step;it++){
  if(it%step===0)snaps.push(new Float32Array(xyz))
  const now=it*dt
  for(let i=0;i<n;i++){
   const j=3*i,k=i*9,o=i*4,age=now-attr[o+1],loose=now-attr[o+2]
   if(age<0||loose>.88)continue
   const tx=alvos[k],ty=alvos[k+1],tz=alvos[k+2]
   let x=xyz[j],y=xyz[j+1],z=xyz[j+2],vx=speed[j],vy=speed[j+1],vz=speed[j+2]
   const invM=param[o],a=param[o+1],b=param[o+2],q=param[o+3]
   if(loose>=0){
    if(loose<dt){
     const impulse=invM*(1.47+2.52*q)
     vx+=impulse*(tx+.286*a+.11)
     vy+=impulse*(ty+.341*b-.19*tx-.233)
     vz+=impulse*(.323*tz+attr[o+3]*.61)
    }

    const drag=.73+.16*(vx*vx+vy*vy+vz*vz)**.5
    vx+=(1.34*y+.79*a-drag*vx)*dt
    vy+=(-1.2*x+.81*b-1.71-drag*vy)*dt
    vz+=(-drag*vz+.36*a)*dt
   }else{
    if(age>(orb?.82:.54)){xyz[j]=tx;xyz[j+1]=ty;xyz[j+2]=tz;speed[j]=speed[j+1]=speed[j+2]=0;continue}
    const stiff=(orb?174:456)*invM
    const drag=1.598*Math.sqrt(stiff)
    const curl=(orb?26:40)*Math.max(0,1.-age*(orb?2.46:3.41))
    vx+=((tx-x)*stiff-vx*drag+curl*(z-tz))*dt
    vy+=((ty-y)*stiff-vy*drag-curl*.51*(x-tx))*dt
    vz+=((tz-z)*stiff-vz*drag-curl*(x-tx))*dt
    if(!orb&&z+vz*dt<tz){z=tz;vz=Math.abs(vz)*.29}
   }
   xyz[j]=x+vx*dt;xyz[j+1]=y+vy*dt;xyz[j+2]=z+vz*dt
   speed[j]=vx;speed[j+1]=vy;speed[j+2]=vz
  }
 }
 const chip=new T.InstancedBufferGeometry().copy(orb?new T.OctahedronGeometry(.78,0):new T.BoxGeometry())
 const attribute=(name,array,size)=>chip.setAttribute(name,new T.InstancedBufferAttribute(array,size))
 attribute('cor',pigment,3);attribute('prop',attr,4)
 attribute('p1',snaps[0],3);attribute('p2',snaps[1],3)
 chip.instanceCount=n
 const seek=new Float32Array(n*3)
 if(orb){

  const xs=Array.from({length:n},(_,i)=>i).sort((i,j)=>alvos[9*i]+.49*alvos[9*i+2]-alvos[9*j]-.49*alvos[9*j+2])
  const groups=[3,1,0,2,4]
  xs.forEach((i,j)=>{
    let id=groups[Math.min(4,Math.floor(5*j/n))],k=(j*3253)%8925
    seek[3*i]=k%75;seek[3*i+1]=Math.floor(k/75);seek[3*i+2]=id
  })
 }
 attribute('goal',seek,3)
 const solids=Array.from({length:5},()=>new T.Matrix4())
 const un=uniform({q:0,clock:0,shape:tipo,size:raio,sec:0,hit:V(),solids,projY:3.27})
 const m=objeto(pai,chip,shader(lib+onda+formar.split('vec3 chegada')[0]+`
 attribute vec3 goal;
 uniform mat4 solids[5];uniform float projY,sec;uniform vec3 hit;
 attribute vec3 p1,p2,cor;attribute vec4 prop;
 uniform float q,clock,shape,size;
 varying vec3 lum,normalV,ray;
 varying float energia;
 void main(){
   float age=clock-prop.y;
   float loose=clock-prop.z;
   float h=prop.w;
   float esc=sm(.0,.106,age);
   float born=pouso(goal.xy,goal.z);
   float capture=sm(.012,max(.19,born-sec+loose),loose);
   if(shape>.5)esc*=sm(.044,.0,sec-born);
   else esc*=sm(.481,.314,age);
   if(esc<.017){gl_Position=vec4(-2.,-2.,2.,1.);return;}
   vec3 P=mix(p1,p2,q);
   vec3 axis=normalize(vec3(.7-h,sin(h*83.),cos(h*267.)));
   float phi=h*5.51+13.*min(.52,age)+loose*sm(.0,.119,loose)*(8.+h*37.);
   float cs=cos(phi),sn=sin(phi);
   vec3 n=normal*cs+cross(axis,normal)*sn+axis*dot(axis,normal)*(1.-cs);
   vec3 off=position*cs+cross(axis,position)*sn+axis*dot(axis,position)*(1.-cs);
   vec3 v=30.*(p2-p1);
   vec3 vs=normalize(v+vec3(.0001));
   float speed=length(v);
   float r=prop.x*size*esc;
   float wave=0.;
   if(shape>.5&&sec>23.51&&loose<.078){
     wave=colisao(P,hit,sec);
     P*=1.+wave*sm(.078,.0,loose);
   }
   vec3 w=P+r*(off+vs*dot(vs,off)*min(1.82,speed*.152));
   vec4 eye=modelViewMatrix*vec4(w,1.);
   if(shape>.5&&loose>.001){
     vec2 alvoLocal=((goal.xy+.5)/vec2(75.,119.)-.5)*vec2(2.16,3.422);
     vec3 vGoal=(solids[int(goal.z)]*vec4(vec3(alvoLocal,.031)+off*.024,1.)).xyz;
     float scale=projY/projectionMatrix[1][1];
     vGoal*=vec3(scale,scale,1.)*7.37;
     float spin=sin(3.14159*capture);
     eye.xyz=mix(eye.xyz,vGoal,capture)+spin*vec3(3.*sin(h*9.+capture*4.),3.3*cos(h*3.+capture*5.),3.+h*7.);
   }
   gl_Position=projectionMatrix*eye;
   normalV=normalize(normalMatrix*n);ray=-eye.xyz;
   energia=ga(age-.317,.087)+ga(loose-.036,.091);
   lum=cor*(.91+.31*h+.27*energia);
   if(shape>.5){
     vec3 rel=normalize(mat3(modelViewMatrix)*P);
     float facing=dot(rel,normalize(-eye.xyz));
     lum*=.31+.69*sm(-.11,.18,facing);
     lum*=1.-.54*sm(.092,.421,loose);
     lum+=vec3(.034,.156,.237)*ga(facing,.23);
     lum+=vec3(.141,.541,.859)*sm(-.037,.087,loose)+vec3(8.,12.,11.)*max(0.,wave);
     vec3 bank=goal.z<.5?vec3(.113,.427,1.):goal.z<1.5?vec3(.183,.282,.45):goal.z<2.5?vec3(.783,.874,.985):goal.z<3.5?vec3(.763,1.,.104):vec3(1.,.046,.47);
     lum=mix(lum,bank*(.77+.417*h)+vec3(.191,.196,.239)*ga(capture-.85,.137),sm(.24,.869,capture));
     energia+=.545*ga(capture-.932,.058);
   }
 }`,lib+`
 varying vec3 lum,normalV,ray;
 varying float energia;
 void main(){
   vec3 n=normalize(normalV),v=normalize(ray),r=reflect(-v,n);
   float source=clamp(.62+.435*dot(n,normalize(vec3(-.31,.65,.68))),.0,1.);
   float shine=pow(max(0.,dot(r,normalize(vec3(-.54,.726,.32)))),14.);
   vec3 col=lum*(.42+.65*source)+(.15+.57*energia)*lum*shine;
   col+=(.05+.26*energia)*vec3(.35,.86,1.)*(.31+source+shine);
   gl_FragColor=vec4(col,1.);
 }`,un))
 m.frustumCulled=false
 let last=-1
 function set(t,prod,hit){
  if(orb&&prod){
    un.sec.value=t;un.hit.value.copy(hit);un.projY.value=prod.cam.projectionMatrix.elements[5]
    for(let i=0;i<5;i++)solids[i].multiplyMatrices(prod.cam.matrixWorldInverse,prod.cards[i].matrixWorld)
  }
  const v=t-inicio
  m.visible=v>0&&v<duracao
  if(!m.visible)return
  let idx=Math.floor(v*taxa)
  if(last!==idx){
    chip.attributes.p1.array=snaps[idx];chip.attributes.p1.needsUpdate=true
    chip.attributes.p2.array=snaps[idx+1];chip.attributes.p2.needsUpdate=true
    last=idx
  }
  un.q.value=v*taxa-idx;un.clock.value=v
 }
 set(0);return {m,set,n}
}
