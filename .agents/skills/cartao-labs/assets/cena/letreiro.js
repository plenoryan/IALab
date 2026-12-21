import {T,V,d,mix,gauss,ease,soft,uniform,shader,geoVS,front} from './base.js'
import {SVGLoader} from './lib/SVGLoader.js'
import {frase} from './frase.js'
import {impulso,freio} from './velocidade.js'

export function letreiro(prod,phone){
 const root=new T.Group();prod.scene.add(root);root.visible=false
 const linhas=frase.map(({largura,paths},lado)=>{
   const linha=new T.Group();root.add(linha)
   const objetos=paths.map((path,i)=>{
    const svg='<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="'+path+'"/></svg>'
    const formas=new SVGLoader().parse(svg).paths.flatMap(p=>SVGLoader.createShapes(p))
    const geo=new T.ExtrudeGeometry(formas,{depth:.019,curveSegments:20,bevelEnabled:true,bevelSize:.0026,bevelThickness:.003,bevelSegments:3})
    geo.computeBoundingBox()
    const mid=geo.boundingBox.getCenter(V()).x
    geo.translate(-mid,0,-.01)
    const u=uniform({leve:i===0?1:0,t:0,offset:mid-largura*.5})
    const mat=shader(geoVS,front+`
    uniform float leve,t,offset;
    void main(){
      vec3 n=normalize(N);
      vec3 v=normalize(V);
      float f=clamp(.42+local.y+.103*(local.x+offset),0.,1.);
      float esc=exp(-pow(abs(local.x+offset+2.6-(t-12.65)*2.21),2.)*1.9);
      vec3 cor=mix(vec3(.012,.023,.102),vec3(.07,.165,.50),f);
      cor+=esc*vec3(.017,.055,.174);
      cor=mix(cor,vec3(.104,.19,.339),leve*.68);
      cor+=pow(1.-abs(dot(n,v)),3.)*vec3(.20,.23,.31);
      cor+=vec3(.032,.044,.075)*(1.-abs(n.z));
      gl_FragColor=vec4(cor,1.);
    }`,u)
    const m=new T.Mesh(geo,mat);linha.add(m)
    return {m,u,i,x:mid-largura*.5}
   })
   return {linha,objetos,lado}
 })
 return sec=>{
   root.visible=sec>=12.04&&sec<15.91
   if(!root.visible)return
   const cam=prod.cam,dist=cam.position.z-phone.phone.position.z+.064
   const px=dist*2*Math.tan(cam.fov*d*.5)/1080
   for(const {linha,objetos,lado} of linhas){
    const side=lado?1:-1,dt=sec-(lado?12.93:12.13)
    const borda=V(side*1.045,0,.005).applyMatrix4(phone.phone.matrixWorld).project(cam)
    const limite=borda.x*960,livre=960-Math.abs(limite)
    const alvo=(limite+side*960)*.5
    const tam=Math.min(lado?83:77,(livre-136)/(+frase[lado].largura.toFixed(3)))
    const inicio=V(0,0,-.1).applyMatrix4(phone.phone.matrixWorld).project(cam)
    const vai=ease(sec,14.694+.057*lado,15.271+.052*lado)
    const atraso=freio((dt-.016)/1.41)
    const emerge=ease(dt,.001,.546)
    const progresso=emerge*(1.-vai),vx=mix(inicio.x*960,alvo-side*4*atraso,progresso)
    const vy=10+side*5.4*(sec-13.79)+23*atraso-366*vai
    const Z=dist+.36*(1.-progresso)
    linha.position.set(vx*px*Z/dist,vy*px*Z/dist,-Z).applyMatrix4(cam.matrixWorld)
    linha.rotation.set(d*(1.4+5.2*atraso),d*(-side*(3.25+29*atraso)+2.1*(sec-14)),d*(side*.93*(1-emerge)),'YXZ')
    linha.quaternion.premultiply(cam.quaternion)
    linha.scale.setScalar(tam*px*(1+.015*(sec-13.8))*progresso**.56)
    linha.visible=progresso>.008
    for(const {m,u,x,i} of objetos){
      const j=lado?i:objetos.length-1-i
      const tt=dt-j*.062
      const abrir=ease(tt,0,.423)
      const rebote=impulso(tt,.39,.353)
      m.visible=tt>0
      m.position.set(x+side*(.084*rebote-.55*(1-abrir)),.038*rebote-.44*(1-abrir),-.7*(1-abrir)+.079*rebote)
      m.rotation.set((1-abrir)*-1.37+.057*rebote+vai*.94,(1-abrir)*side*.44,0,'YXZ')
      u.t.value=sec
    }
   }
 }
}
