import {T,V,d,mix,spline,gauss,ease,soft} from './base.js'

const entrar=spline([
 [919,40,0,71,7,-10],[924,49,-3,79,2,-13],
 [931,73,-5,74,-6,-16],[940,81,6,62,2,-7],
 [947,73,3,52,9,6],[954,51,7,43,7,11],
 [961,15,8,38,-11,3],[968,0,7,35,-26,-13],
 [979,-1,3,47,-39,-17],[990,2,2,55,-31,-12],
 [1006,3,3,73,-38,-2],[1024,0,1,98,-36,2],[1043,0,0,99,-34,4]
])
const entradaRua=spline([[960,1005,645],[967,967,552],[976,956,542],[989,981,557],[1008,1012,599],[1026,1048,630],[1044,1009,624]])
function pose(q,porta,camera){
 const [x,y,px,rz,ry]=entrar(q)
 porta.updateMatrixWorld()
 porta.userData.mira.set(x+4.2,y-10.7)
 const proj=V(x,y,1).applyMatrix4(porta.matrixWorld).project(camera)
 const pull=ease(q,964.5,979)
 const [sx,sy]=entradaRua(q)
 proj.x=mix(proj.x,sx/960-1.,pull)
 proj.y=mix(proj.y,1.-sy/540,pull)
 return [proj,px,rz,ry]
}
const orient=(q,cam,rz,ry)=>cam.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(d*(-12-18*ease(q,946,1005)),ry*d,rz*d,'ZXY')))
export function mergulhar(q,porta,camera,mouse){
 const obj=mouse.update.guia,shadow=mouse.update.sombra
 if(!obj||q<=920||!obj.parent.visible||!porta.visible)return
 const k=ease(q,920,929),grupo=obj.parent
 grupo.updateWorldMatrix(true,false)
 const [proj,px,rz,ry]=pose(q,porta,camera)
 const z=-porta.position.clone().applyMatrix4(camera.matrixWorldInverse).z
 const altura=.121+.075*gauss(q,932,7.4)
 const dst=z-altura
 const S=dst/(540*camera.projectionMatrix.elements[5])
 const pos=V(proj.x*960*S,proj.y*540*S,-dst).applyMatrix4(camera.matrixWorld)
 const loc=grupo.worldToLocal(pos)
 const rot=grupo.getWorldQuaternion(new T.Quaternion()).invert().multiply(orient(q,camera,rz,ry))
 obj.rotation.order="ZXY"
 obj.quaternion.slerp(rot,k)
 obj.scale.setScalar(mix(obj.scale.x,px*201*S,k))
 obj.position.lerp(loc,k)
 shadow.position.lerp(V(loc.x+.41*obj.scale.x+4,loc.y-.52*obj.scale.x-4,.21),k)
 shadow.rotation.z=mix(shadow.rotation.z,rz*d,k)
 shadow.scale.setScalar(mix(shadow.scale.x,1.07*obj.scale.x*(1.-ease(q,942,961)),k))
}
export function cruzar(q,porta,camera,nave,mao,cam,record){
 if(q>1047)return
 const [proj,px,rz,ry]=pose(q,porta,camera)
 const dest=mao.position.clone().project(cam)

 const z=-mao.position.clone().applyMatrix4(cam.matrixWorldInverse).z
 const S=z/(540*cam.projectionMatrix.elements[5])
 const k=ease(q,1028,1044)
 proj.lerp(dest,k)
 mao.position.copy(V(proj.x*960*S,proj.y*540*S,-z).applyMatrix4(cam.matrixWorld))
 mao.scale.setScalar(mix(px*S,mao.scale.x,k))
 mao.quaternion.copy(orient(q,cam,rz,ry).slerp(mao.quaternion,ease(q,995,1025)))
 mao.visible=true
 for(const o of nave.grupo.children){
   const a=o.material?.uniforms?.amp
   if(a)a.value*=soft(q,1030,1046)
 }
 record.z=mao.position.z
 record.p.copy(mao.position)
 record.hit=mao.position.distanceTo(record.alvo)
}
