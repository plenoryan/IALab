import {T,V,Q,d,spline,ease,gauss,mix} from './base.js'

export const longitudinal=t=>13.84-22*(t-16.617)/.988
// Tempo em segundos, x, altura, avanço e rotação axial em graus.
const eixo=spline([

 [16.55,  .84,-1.22, 6.12,  -8],
 [17.06,  .69, -.84, 6.31,  -3],
 [17.39,  .09,  .41, 6.82,  12],
 [17.82, -.98, 1.16, 7.27,  27],
 [18.16,-1.17,  .24, 7.84,  48],
 [18.54, -.34,-2.05, 7.68,  94],
 [18.87,  .54,-2.77, 7.48, 148],
 [19.24, 1.07,-1.13, 6.82, 171],
 [19.63,  .74,  .29, 6.46, 185],
 [20.06,  .14,  .63, 6.77, 224],
 [20.44, -.65, 1.56, 7.46, 267],
 [20.79, -.86, 2.48, 7.76, 313],
 [21.08, -.34, 1.13, 7.81, 345],
 [21.42,  .43,-1.59, 7.84, 366],
 [21.89,  .88,-2.76, 8.33, 385],
 [22.22,  .14,-2.62, 9.69, 373],
 [22.62, -.27,-1.83,10.53, 349]
])
export function pontaRua(t){
 const [x,y,dz]=eixo(t)
 return V(x,y,longitudinal(t)-dz)
}

const alinhar=Q().setFromAxisAngle(V(0,0,1),-Math.atan2(.41,.563))
export function atitudeRua(t){
 const F=pontaRua(t+.003).sub(pontaRua(t-.003)).normalize()
 const ang=eixo(t)[3]*d
 const R=F.clone().cross(V(0,1,0)).normalize().applyAxisAngle(F,ang)
 const D=R.clone().cross(F).normalize()
 const quat=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(R,F,D)).multiply(alinhar)
 return {F,R,D,quat,ang}
}

const braco=spline([

 [16.94, -.43,  .95,6.45, 7.2,  2],
 [17.29, -.45, 2.53,6.76, 6.4, -4],
 [17.58,  .78, 3.61,7.43, 5.5, -5],
 [17.82, 2.94, 3.06,4.08, 2.5,  2],
 [18.07, 4.14, 1.48,1.24, 2.1,  8],
 [18.30, 3.52, 1.12,2.54, 2.7,  5],
 [18.54, 1.47, 1.07,6.83, 6.6, -4],
 [18.78,  .34, 1.87,8.85, 9.4, -9],
 [19.08,-1.37, 3.93,6.01, 5.6, -7],
 [19.43,-1.67, 3.29,5.76, 5.3,  1],
 [19.73, -.41, 3.73,7.04, 5.9,  7],
 [19.98,-2.89, 2.66,4.26, 3.1,  5],
 [20.18,-3.74, 1.26,1.58, 2.2, -3],
 [20.42,-2.51,  .85,4.32, 3.4, -9],
 [20.74, -.81, 2.13,8.17, 6.2, -5],
 [21.05, -.27, 3.08,9.26,10.2,  2],
 [21.38, 1.48, 2.87,6.23, 7.7,  6],
 [21.68, 1.33, 3.93,4.54, 4.2,  4],
 [21.98, -.95, 4.14,6.82, 6.8, -5],
 [22.24,-1.07, 3.59,9.81, 8.2, -2],
 [22.63, -.8, 2.85,12.1, 9.4,  3]
])
export function seguir(t,cam){
 const k=ease(t,17.05,17.631)*(1.-ease(t,21.97,22.54))
 if(k<=0)return
 const p=pontaRua(t),[x,y,z,lead,graus]=braco(t)
 const subir=gauss(t,21.092,.35)
 const eye=p.clone().add(V(x-1.53*subir,y+2.24*subir,z))

 const alvo=pontaRua(t+lead*.0435);alvo.y+=.34-.98*gauss(t,19.23,.38)
 const lado=.974*gauss(t,18.166,.335)+.951*gauss(t,20.23,.337)
 alvo.lerp(p.clone().add(V(0,.469,.86)),lado)
 const e=Q().setFromRotationMatrix(new T.Matrix4().lookAt(eye,alvo,V(0,1,0)))
 e.multiply(Q().setFromAxisAngle(V(0,0,1),graus*d))
 cam.position.lerp(eye,k)
 cam.quaternion.slerp(e,k)
}
export const entra=t=>ease(t,16.572,17.377)
export const sai=t=>ease(t,22.089,22.666)
export const materialAtivo=t=>ease(t,16.379,17.093)*(1-ease(t,22.545,22.90))
