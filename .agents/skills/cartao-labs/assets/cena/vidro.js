import {T,soft,gauss,lin} from './base.js'

export function criarAviso(image){
 const a=document.createElement('canvas');a.width=1504;a.height=320
 const c=a.getContext('2d');c.scale(4,4)
 c.save();c.beginPath();c.roundRect(15,19,42,42,10.5);c.clip();c.drawImage(image,15,19,42,42);c.restore()
 const ff='-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif'
 function text(s,x,y,size,w,cl,align='left'){
  c.font=w+' '+size+'px '+ff;c.textAlign=align;c.fillStyle=cl;c.letterSpacing='-0.32px'
  c.shadowOffsetY=1.2;c.shadowBlur=6;c.shadowColor='#0b104042';c.fillText(s,x,y)
 }
 text('LABS',69,35,16.6,650,'#fff')
 text('agora',357,35,13,450,'#e1f0ffcb','right')
 text('Você recebeu',69,55.8,16.6,430,'#fff')
 const base=69+c.measureText('Você recebeu ').width+.55
 const width=c.measureText('€100').width
 text('de Lucas.',base+width+5,55.8,16.6,430,'#fff')
 const stamp=new T.CanvasTexture(a);stamp.anisotropy=8;stamp.userData.slot=[base+width/2-188,9.65,width-.3];return stamp
}
export function avisoPos(t){
  const k=easeR(t,20.04,20.72)
  const settle=gauss(t,20.697,.108)*(k-.35)
  return [201,546+110*k+5*settle,.97+.03*k+.009*settle,k]
}
function easeR(t,a,b){const p=lin(t,a,b);return p*p*p*(10-15*p+6*p*p)}
export function pressionar(u,t,origem=true){
 const w=u.onda.value
 w.set(0,0,-1,0)
 const moments=origem?[[13.69,154,412,.77],[14.624,77.5,456,.39],[15.495,164.3,422.8,.42],[16.57,81,438,.21],[17.00,201,645,.23],[17.41,201,645,.26],[18.273,241,748,.77]]:[[20.185,49,656,.56]]
 for(let [s,x,y,k] of moments)if(t>=s&&t<s+.78)w.set(x,y,(t-s)*(s===13.69?1.276:1),k)

}
export const liquido=`
uniform vec4 onda,lamina;
uniform sampler2D aviso;
const vec2 logical=vec2(402.,874.);
vec2 toScreen(vec2 a){return vec2(a.x,1.-a.y)*logical;}
vec2 onPanel(vec2 pos){return vec2(pos.x/402.,1.-pos.y/874.);}
vec3 surf(vec2 pts){
 return texture2D(panel,clamp(onPanel(pts),.00002,.99998)).rgb;
}

vec2 refractTouch(vec2 s,out vec3 l){
 l=vec3(0.);float time=onda.z;
 if(time<0.)return s;
 vec2 offset=s-onda.xy;
 float r=length(offset),strength=onda.w;
 if(onda.w>.99)strength*=sm(196.,306.,s.y);
 vec2 normal=offset/max(r,.001);
 float radius=mix(18.,582.,1.-pow(max(0.,1.-time/.735),1.45));
 float wave=(r-radius)/(11.5+radius*.057);
 float behind=(r-radius*.74-2.)/(10.+radius*.043);
 float envelope=sm(0.,.049,time)*(1.-sm(.14,.61,time))*strength/(1.+.0015*radius);
 float crest=wave*ga(wave,1.)*2.42-.44*behind*ga(behind,1.)*2.44;
 float impulse=ga(r,74.)*ga(time-.085,.081);
 float slope=crest*envelope;
 float drop=impulse*strength;
 float face=dot(normal,normalize(vec2(-.57,-.9)));
 l+=vec3(.21,.46,.55)*(ga(wave-.05,.74)+.28*ga(behind,.77))*envelope*(.52+.38*face);
 l+=vec3(.49,.81,1.)*pow(abs(slope),2.26)*(.045+.43*abs(face));
 l+=vec3(.31,.65,.96)*drop*.34;
 l-=vec3(.18,.24,.305)*ga(wave+.98,.51)*envelope;
 return s+normal*(slope*mix(6.9,8.7,sm(.43,1.,strength))+drop*r*.25);
}
`
