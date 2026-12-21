import {T,V} from './base.js'

const along=V(.41,-.563,0).normalize(),side=V(-along.y,along.x,0)

function malha(g){
 const pos=g.getAttribute('position'),n=g.getAttribute('normal')
 const pontos=[],normais=[]
 const get=i=>[V().fromBufferAttribute(pos,i),V().fromBufferAttribute(n,i)]
 const mid=(a,b)=>[a[0].clone().lerp(b[0],.5),a[1].clone().lerp(b[1],.5).normalize()]
 function split(a,b,c,iter){
  const ab=a[0].distanceToSquared(b[0]),ac=a[0].distanceToSquared(c[0]),bc=b[0].distanceToSquared(c[0])
  if(iter<12&&Math.max(ab,bc,ac)>.0031){
   if(ab>=ac&&ab>=bc){
    const q=mid(a,b);split(a,q,c,iter+1);split(q,b,c,iter+1)
   }else if(bc>ac){
    const q=mid(b,c);split(b,q,a,iter+1);split(q,c,a,iter+1)
   }else{
    const q=mid(c,a);split(c,q,b,iter+1);split(q,a,b,iter+1)
   }
  }else for(const [p,m] of [a,b,c]){pontos.push(p.x,p.y,p.z);normais.push(m.x,m.y,m.z)}
 }
 for(let j=0;j<pos.count;j+=3)split(get(j),get(j+1),get(j+2),0)
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.Float32BufferAttribute(pontos,3))
 out.setAttribute('normal',new T.Float32BufferAttribute(normais,3))
 return out
}
export function lapidar(forma){
 const g=malha(forma)
 forma.dispose()
 const pos=g.getAttribute('position'),norm=g.getAttribute('normal')
 g.setAttribute('inicial',pos.clone());g.setAttribute('originalN',norm.clone())
 const a=V(),b=V()
 for(let i=0;i<pos.count;i++){
  a.fromBufferAttribute(pos,i);b.fromBufferAttribute(norm,i)
  const u=a.dot(side),s=a.dot(along),h=a.z-.052
  const r=Math.exp(-((u/.27)**2)),c=1.19+.634*r+.18*s
  const dx=-1.268*r*u/.0729
  const nx=(b.dot(side)-h*dx*b.z/c)/.988
  const ny=(b.dot(along)-h*.18*b.z/c)/1.518
  const v=side.clone().multiplyScalar(.988*u).addScaledVector(along,s*1.518)
  const m=side.clone().multiplyScalar(nx).addScaledVector(along,ny)
  m.z=b.z/c;m.normalize()
  pos.setXYZ(i,v.x,v.y,h*c)
  norm.setXYZ(i,m.x,m.y,m.z)
 }
 g.computeBoundingSphere()
 return g
}
export const vertice=`
 attribute vec3 inicial,originalN;uniform float energia;
 varying vec2 vUv;varying vec3 local,N,V,W,axis;
 void main(){
  vec3 p=mix(inicial,position,energia);
  local=inicial;vUv=uv;
  N=normalize(mat3(modelMatrix)*mix(originalN,normal,energia));
  W=(modelMatrix*vec4(p,1.)).xyz;V=cameraPosition-W;
  axis=normalize(modelMatrix[0].xyz);
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`
export const cobertura=`
uniform float energia;
uniform samplerCube distrito;
vec3 esmalte(vec3 n,vec3 v){
 vec2 dir=normalize(vec2(.41,-.563));
 float x=dot(local.xy,vec2(-dir.y,dir.x)),s=dot(local.xy,dir);
 float z=local.z-.052,h=abs(z),a=abs(x);

 vec3 r=reflect(-v,n);
 vec3 mapa=textureCube(distrito,r,.76).rgb;
 vec3 nd=refract(-v,n,1./1.492);
 vec3 fundo=textureCube(distrito,nd,1.7).rgb;
 vec3 key=reflection(r,.037);
 float fres=pow(1.-abs(dot(n,v)),3.1);
 float top=sm(.071,.115,h);
 float lado=1.-sm(.043,.109,h);
 float faixa=ga(h-.083,.009);
 float micro=.92+.08*sin(121.*s+22.*x);
 float pico=ga(x,.136)*sm(.042,.411,s);
 float coroa=ga(h-.109,.0034);

 vec3 blue=vec3(.014,.055,.51),ice=vec3(.00,.439,.919);
 vec3 edge=vec3(.38,.919,1.);
 vec3 silver=vec3(.029,.051,.119)+key*.235+mapa*.63;
 float luz=sm(.04,.84,s+.71*x+.19*sin(6.8*s));
 vec3 tinta=mix(ice,blue,.365+.63*luz);
 float Fresnel=.04+.96*pow(1.-abs(dot(n,v)),5.);

 vec3 camada=tinta*(.741-.53*lado)+.114*key+.292*fundo+vec3(.016,.151,.245)*pico;
 camada+=mapa*(.51+.48*fres)+.023*micro*vec3(.19,.42,.72);
 camada=mix(camada,vec3(.018,.072,.158)+.362*key+.635*mapa,.43*Fresnel);
 float stripe=ga(s-.82*x-.44-.36*sin(sec*3.66),.089);
 float spin=ga(r.y+.156*r.x-.08,.053);
 camada+=vec3(.43,.77,1.)*(.19*stripe+.191*spin);
 camada+=vec3(.71,.91,1.)*(.063*ga(s-.81*x-.39-.36*sin(sec*3.66),.022)+.12*ga(x,.038));
 vec3 liga=vec3(.004,.013,.037)+.071*key+.308*mapa;
 vec3 c=mix(liga,camada,top);
 c=mix(c,silver,ga(h-.058,.011)*.99);
 c+=vec3(.09,.817,1.)*(.902*ga(z,.0095)+.103*ga(z,.036));
 c+=vec3(.75,.962,1.)*(.711*faixa+.309*coroa+.246*fres);

 c+=edge*(ga(s-.702,.087)*ga(x,.112)*.69+ga(a-.463,.101)*ga(s-.957,.16)*.61);
 c+=vec3(.28,.73,.95)*ga(s-.003,.124)*(.21+fres);

 vec3 alta=max(vec3(0.),c-vec3(.685,.785,.87));
 c=c-alta+vec3(.255,.195,.12)*(1.-exp(-5.*alta));
 return c;
}`
export function reflexos(){
 const mapa=new T.WebGLCubeRenderTarget(192,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})
 const probe=new T.CubeCamera(.065,59,mapa)
 function capturar(renderer,scene,p){
    probe.position.copy(p)
    probe.update(renderer,scene)
 }
 return {mapa:mapa.texture,capturar}
}
