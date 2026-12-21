import {impulso} from './velocidade.js'
import {T,V,PI,d,soft,ease,mix,spline,gauss,uniform,geoVS,shader,objeto,front,lib} from './base.js'

export const toque=1417/60
export const onda=`
float colisao(vec3 p,vec3 destino,float sec){
 float r=length(normalize(p)-destino);
 float t=sec-23.61666667;
 float x=r-4.97*t;
 float k=smoothstep(-.012,.027,t)*(1.-smoothstep(.19,.528,t));
 float v=x/(.071+.029*r);
 return k*(.083*exp(-v*v)-.044*exp(-pow(abs((x+.10)/.126),2.))+.038*exp(-pow(abs((x+.258)/.087),2.))-.173*exp(-r*r/.103-t*t/.0074));
}
`
export const formar=`
float pouso(vec2 cell,float id){
 vec2 uv=(cell+.5)/vec2(75.,119.);
 return 24.211+.041*id+.267*(.81*(1.-uv.y)+.19*uv.x)+.051*hash(cell+id*71.)+.017*sin(uv.x*9.+uv.y*4.);
}
vec3 chegada(vec3 c,vec3 pt,float seg,float id){
 if(seg<=0.)return c;
 vec2 cell=floor((pt.xy/vec2(2.16,3.422)+.5)*vec2(75.,119.));
 float dt=seg-pouso(cell,id);
 if(dt<0.)discard;
 float rim=rect(pt.xy,vec2(1.08,1.711),.147);
 float edge=ga(rim+.023,.015);
 float scan=ga(pt.y+3.82*(seg-24.69)-.164*pt.x,.67);
 vec3 hue=mix(vec3(.093,.466,1.),vec3(.62,1.,.504),sm(-.473,.749,-pt.x));
 return c+vec3(.29,.61,1.)*ga(dt,.049)*(.5+.5*hash(cell))+edge*hue*scan*.78;
}
`
export const palco=`
vec3 clarear(vec2 uv,float t){
 vec2 q=(uv-.5)*vec2(1.77778,1.);
 float a=t-24.38;
 float hi=ga(length((q-vec2(.2*cos(a*1.77),.27+.12*sin(a*1.4)))*vec2(.77,1.4)),.68);
 float r=length((q-vec2(.184,.246))*vec2(.98,1.07));
 float ring=r-(t-23.64)*3.34;
 vec3 noite=vec3(.006,.013,.043)+vec3(.046,.26,.69)*ga(ring,.197)+vec3(.054,.11,.41)*ga(r,.612);
 vec3 sky=mix(vec3(.256,.444,.901),vec3(.731,.873,.998),sm(-.617,.522,q.y+q.x*.25));
 vec3 cold=sky+.24*hi+vec3(.186,.155,.046)*ga(q.x+.52+.094*a,.373);
 cold+=vec3(.231,.108,.019)*ga(q.y-.3*q.x-.472+.16*a,.22);
 cold-=vec3(.176,.106,.037)*ga(q.y+.576,.224);
 float shear=q.x+.37*q.y-.22*a;
 vec3 royal=mix(vec3(.013,.056,.201),vec3(.234,.383,.954),hi);
 royal+=vec3(.242,.084,.273)*ga(shear+.537,.484);
 vec3 s=mix(noite,cold,sm(23.904,24.855,t-.171*r));
 s=mix(s,royal,sm(25.367,26.942,t+.233*shear));
 return s;
}
`


export function disposicao(i,t){
 const j=[0,-1,1,-2,2][i],s=Math.sign(j),off=Math.abs(j)
 const dt=t-24.79,local=t-.036*off-.015*s
 const levantar=ease(local,24.259,24.91)
 const vento=.65*gauss(local,24.893,.172)+.85*impulso(local,24.81,.528)
 const recuo=1.-levantar
 const peca=i===0
 const sair=ease(t+.075*off-.025*s,25.304,26.187)
 const passar=ease(t,25.281,26.062)
 const sweep=ease(t,25.758,26.226)
 const step=1.152+.437*levantar+.038*vento+.039*dt
 let xx=j*step+.04*Math.sin(2.24*dt+.42*j)
 let yy=.104+.082*Math.sin(dt*2.53+.87*j)-.109*off-.557*recuo+.032*vento
 let zz=.465-off*.401-1.309*recuo+.124*Math.sin(2.3*dt+.31*j)
 let rx=-6+1.94*j+5.2*Math.cos(dt*3.17+j)-57.2*recuo+4.6*vento
 let ry=-s*(11+3.93*off)+7.8*Math.sin(2.19*dt+.58*j)+13*recuo-3*vento
 let rz=-2.34*dt-j*3.94+recuo*(4.+3.21*j)+2.14*Math.cos(2.77*dt+j)
 if(peca){
   xx-=.395*passar+3.55*sweep
   yy+=.29*passar+.85*sweep
   zz+=6.442*passar
   ry+=22*passar+45*sweep
   rx+=13*passar
   rz+=10*passar+10*sweep
 }else{
   xx+=s*(3.87+.44*off)*sair
   yy+=(-.42+.32*s)*sair
   zz+=(4.95-.29*off)*sair
   rx-=27*sair
   ry+=s*68*sair
   rz+=s*18*sair
 }
 const scl=.648+.026*levantar+.011*vento+.009*dt
 return {xx,yy,zz,rx:rx*d,ry:ry*d,rz:rz*d,scl}
}
