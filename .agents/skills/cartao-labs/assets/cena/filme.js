import {relogio,conduzir} from './velocidade.js'
import {letreiro} from './letreiro.js'
import {mergulhar,cruzar} from './ponte.js'
import {meteoro} from './rastro.js'
import {transito} from './travessia.js'
import {distrito} from './noturna.js'
import {guia} from './cursor.js'
import {optica,foco} from './lente.js'
import {T,V,logoData,mix,uniform,screen,lib,soft,ease,gauss,spline} from './base.js'
import {fazerTelefone} from './iphone.js'
import {pagar} from './pagamento.js'
import {atlantico} from './atlantico.js'
import {produto} from './produto.js'
const el=s=>document.getElementById(s),canvas=el('frame')
const w=window.labs.largura,h=w*9/16,N=1980,F=60
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true,alpha:false})
renderer.setSize(w,h,false);renderer.autoClear=false
const gl=renderer.getContext()
const target=(s=1,samples=0)=>new T.WebGLRenderTarget(w*s,h*s,{samples,minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat})
const base=target(1,window.labs.msaa),world=target(1,window.labs.msaa),accum=target(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
gl.disable(gl.DITHER)
if(renderer.extensions.has('EXT_color_buffer_float'))accum.texture.type=T.HalfFloatType
for(const r of [base,world]){
 r.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 r.depthTexture.format=T.DepthFormat
 r.resolveDepthBuffer=true
}
const extra=target(1,window.labs.msaa),overlay=target(1,window.labs.msaa)
 extra.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);extra.resolveDepthBuffer=true
 const processar=optica(w,h,target,draw,ortho,world)
const center=V()
const modo=0
const copy=new T.Scene();screen(copy,'uniform sampler2D image;void main(){gl_FragColor=texture2D(image,coord);}',uniform({image:accum.texture}))

const copiaFundo=new T.Scene()
screen(copiaFundo,'uniform sampler2D plate;void main(){gl_FragColor=texture2D(plate,coord);}',uniform({plate:base.texture}))
function draw(dest,scene,cam,clear=true){
 renderer.setRenderTarget(dest);if(clear)renderer.clear();renderer.render(scene,cam)
}
async function prepare(){
 await document.fonts.load('24px Inter')
 const svg=await logoData()
 const prod=produto(svg,w,h),phone=await fazerTelefone(svg,prod,w,h),orb=await atlantico(w,h),pag=pagar(prod,phone,w,h)
 const copyLinha=letreiro(prod,phone)
 const mouse=guia(prod.scene,phone,prod.cam),city=distrito(w,h,orb),flight=transito(w,h)
 const nave=meteoro(flight.hand,orb,city.cameraAt)

 let ultimoReflexo=-1
 function fotografar(master,cf,k){
  flight.time.value=master
  const cam=city.cam
  const voo=nave.run(master,cam)
  if(master<1047/60){
   voo.alvo=orb.ponta(1417/60)
   cruzar(master*60,pag.porta,prod.cam,nave,flight.hand,cam,voo)
  }
  nave.soltar(master,cam)
  const chave=soft(master,17.044,17.31)*(1.-soft(master,22.18,22.504))
  city.farol.value.copy(voo.p)
  city.farol.value.z+=1.83
  city.farol.value.y+=120*(1.-chave)
  const q=Math.round(master*60)
  if(k===0||ultimoReflexo!==q){
    const claro=renderer.getClearColor(new T.Color())
    const antes=renderer.autoClear
    renderer.autoClear=true
    renderer.setClearColor(0x07152d,1)
    city.bg.visible=false
    flight.reflexo.capturar(renderer,city.scene,voo.p)
    city.bg.visible=true
    renderer.autoClear=antes
    renderer.setClearColor(claro,1)
    ultimoReflexo=q
  }
  const z=voo.depth
  const prof=z-.84
  const macro=gauss(z,3.65,1.93)

  const faixa=1.-soft(master,22.368,22.58),abre=soft(master,17.038,17.489)
  cf.D=mix(cf.D,mix(7.29,Math.max(prof,1.4),abre),faixa)
  cf.gain=mix(cf.gain,mix(15.21,10.2+7.76*macro,abre),faixa)
  cf.protecao=mix(cf.protecao,mix(.542,.293,abre),faixa)
  cf.cap=mix(cf.cap,13.8,faixa)
  cf.brilho=mix(cf.brilho,mix(1.02,.811,abre),faixa)
  return voo
 }
 window.impulso={globo:orb.group.userData.quantidade,corredor:city.dados}

 const camera=prod.cam
 camera.filmGauge=36
 const f0=camera.getFocalLength()
 function detalhe(sec){
   const pulse=(a,b,c,d)=>ease(sec,a,b)*(1-ease(sec,c,d))
   const strength=pulse(5.162,5.698,5.871,6.822)+pulse(13.072,13.61,13.73,14.215)+pulse(14.182,14.568,14.655,15.18)+pulse(15.849,16.48,16.63,17.703)
   if(strength<.0001)return
   const f=f0+(20-f0)*Math.min(strength,1)
   const pos=sec<6.9?[201,322]:sec<8?[249,412]:sec<14?[154,412]:sec<15.5?[62,449]:[201-120*gauss(sec,16.57,.19),438+207*soft(sec,16.655,16.99)]
   const spot=V((pos[0]-201)/201,(437-pos[1])*4.348/874,.001).applyMatrix4(phone.phone.matrixWorld)
   const dz=camera.position.z-spot.z
   camera.position.z-=dz*(1-f/f0)
   camera.setFocalLength(f);camera.updateMatrixWorld()
 }
 const tempo=spline([[0,0],[.69,1.09],[1.41,2.29],[2.13,3.24],[2.81,4.47],[3.47,5.535],[3.865,6.10],[5.064,7.98],[6.644,10.48],[7.225,11.475],[7.81,12.306],[8.51,13.47],[9.42,15.36],[10.5,16.68],[11.74,18.32],[12.824,19.06],[13.59,19.6],[15,20.]])

 const appClock=spline([[6.983,12.523],[7.72,13.021],[8.39,13.397],[8.88,13.689],[9.367,13.992],[10.357,14.624],[11.064,15.048],[11.763,15.494],[12.513,16.024],[13.201,16.57],[13.743,17.00],[14.245,17.41],[14.821,17.929],[15.30,18.273],[15.86,18.614],[16.34,18.756],[17.11,18.866]])
 const rota=spline([[15.709,12.40],[16.172,12.823],[16.78,13.238],[17.46,13.953],[18.197,15.19],[18.727,15.813],[19.59,16.79],[20.48,18.107],[20.945,18.457],[21.713,18.61]])
 const chegada=spline([[20.32,19.1],[21.03,19.74],[21.53,20.02],[22.22,20.546],[22.999,21.165],[23.654,21.791],[24.01,22.136],[24.355,22.465],[24.843,22.824],[25.52,23.306],[26.94,24.13],[27.38,24.39]])
 const volta=spline([[25.67,20.566],[26.61,21.506],[27.61,22.506],[27.917,22.813],[28.096,22.996],[28.414,23.502],[28.797,24.332],[28.981,24.464],[29.77,24.884],[30.207,25.126],[31.712,26.12],[33.32,27.196]])
 function fase(time){
  const opening=tempo(time/1.091)[0]
  if(time<7.80)return [time/1.091,opening]
  if(time<17.039)return [appClock(time)[0],19.941]
  if(time<20.566)return [10.9,rota(time)[0]]
  return [chegada(time)[0],19.942]
 }
 function render(t,sub=1,shutter=.54,mode=modo){
  if(mode)sub=1
  for(let k=0;k<sub;k++){
   const saida=Math.max(0,t+((k+.5)/sub-.5)*shutter/F)
   const [qFonte,velocidade]=relogio(saida*F),master=qFonte/F
   const final=master+1
   let real=master<17.039?master:17.039
   if(master>=25.67)real=volta(master)[0]
   let tip=null
   const [a,z]=fase(real)
   const rua=master>=15.711&&master<25.67
   let cf,voando=null
   const noDistrito=master>=17.039&&master<22.906
   let src,portal=0,focus
   pag.clean();mouse.clean();camera.setFocalLength(f0);copyLinha(-1)
   if(rua){
     if(master>=23.45){
       phone.phone.visible=false;phone.flakes.visible=false
       prod.cinco(master,world.texture,false)
     }
     cf=city.setup(master,prod)
     city.farol.value.set(0,0,2000)
     if(noDistrito){
       voando=fotografar(master,cf,k)
       city.scene.add(nave.grupo)
     }
     draw(world,city.scene,city.cam)
     if(noDistrito)city.scene.remove(nave.grupo)
     tip=cf.p
   }

   if(real<7.80){
    const shot=prod.setup(z);prod.fundoVivo(a);phone.setup(z);detalhe(a)
    conduzir(shot.cam,master,shot.cam.position.z)
    draw(base,shot.scene,shot.cam);src=base
   }else if(master>=23.465&&master<25.67){
     conduzir(prod.cam,master,7.65)
     draw(base,prod.scene,prod.cam);src=base
   }else if(rua&&master>=17.039)src=world
   else{
    if(a<22.375){
      pag.run(a,world.texture,real,world.depthTexture,cf?.D||14.)
      if(master>=25.67&&master<27.5)prod.cinco(master,world.texture,true)
      if(real<15.28)detalhe(a)
      if(master<964.5/60&&real<16.15){
        mouse.update(a,z)
        if(master>920/60)mergulhar(60*master,pag.porta,prod.cam,mouse)
      }
      const dl=master>25.67?prod.cam.position.z-pag.segundo.position.z:prod.cam.position.z-phone.phone.position.z
      conduzir(prod.cam,master,Math.max(.4,Math.min(9.,dl)))
      copyLinha(master)
      draw(base,prod.scene,prod.cam)
      if(a>16.55){
       if(a>19.9)draw(world,copiaFundo,ortho)
       draw(base,pag.overlay,prod.cam,false)
      }
    }
    if(a>=22.375){
      mouse.clean()
      const shot=prod.pack(a);prod.fundoVivo(a);phone.phone.visible=false;phone.flakes.visible=false;pag.clean()
      conduzir(shot.cam,master,shot.cam.position.z)
      renderer.setRenderTarget(base)
      draw(base,shot.scene,shot.cam,a>=22.375)
    }
    src=base
   }
   let cam=src===base?prod.cam:city.cam
   focus=rua&&master>=17.039?cf:foco(a,z,prod,phone,orb,pag)
   if(real>15.36&&real<17.039){
      focus.D=window.distPorta||4;focus.gain=20*(1-soft(real,15.531,16.32));focus.alvo='Envio confirmado · São Paulo'
   }
   if(real>=20.566&&a<20.61){
      focus.D=window.distAviso||4;focus.gain=16*soft(real,21.23,22.19);focus.alvo='Chegada em Lisboa'
   }
   if(master>28.13&&master<29.26){
      focus.gain*=1.-.91*ease(master,28.13,28.60)*(1.-ease(master,28.932,29.26))
   }
   if(rua&&src===world)focus=cf
   if(real>15.66&&real<16.74)focus.brilho=1.05
   if(master>=23.465&&master<25.67){
      focus.D=8;focus.cap=9;focus.gain=10*soft(master,24.6,25.55);focus.protecao=.183
      focus.brilho=.624+.64*gauss(master,23.665,.154)
      focus.alvo='Do impacto às cinco lâminas'
   }
   if(master>=25.28&&master<26.397){
      const pull=ease(master,25.488,25.977)
      focus.D=mix(7.,9.2,pull);focus.gain=6.+13.*pull
      focus.cap=7.+16.*pull;focus.protecao=.155
      focus.brilho=.63+.54*gauss(master,25.874,.113)
   }
   const passage=master>=964.5/60&&master<23.885
   const actores=(passage&&!noDistrito)||final>=29.04
   if(actores){
     flight.time.value=master
     renderer.setClearColor(0x000000,0)
     if(passage){
       voando=nave.run(master,city.cam)
       if(master<1047/60){
         voando.alvo=orb.ponta(1417/60)
         cruzar(master*60,pag.porta,prod.cam,nave,flight.hand,city.cam,voando)
       }
       if(master>16.379&&master<17.039&&k===0){
         const cor=renderer.getClearColor(new T.Color())
         const alfa=renderer.getClearAlpha()
         renderer.autoClear=true
         renderer.setClearColor(0x07152d,1)
         city.bg.visible=false
         flight.reflexo.capturar(renderer,city.scene,voando.p)
         city.bg.visible=true
         renderer.autoClear=false
         renderer.setClearColor(cor,alfa)
       }
       nave.soltar(master,city.cam)
       draw(overlay,nave.grupo,city.cam)
     }else{
       flight.personagens(final)
       draw(overlay,flight.grupo,flight.cam)
     }
     renderer.setClearColor(0x000000,1)
   }
   const etapa=src===world?'cidade':master<7.8?'cartoes':master<17.039?'pagamento':master<25.67?'leque':a<22.375?'aviso':'marca'
   if(k===Math.floor(sub/2)){
     window.centroDaCamera={etapa,parametros:[qFonte,velocidade,cam.position.x,cam.position.y,cam.position.z,cam.rotation.x,cam.rotation.y,cam.rotation.z,cam.getFocalLength(),focus.D]}
   }
   window.focusInfo={...window.centroDaCamera,saida,qFonte,velocidade,time:master,nav:voando,camZ:city.cam.position.z,mm:city.cam.getFocalLength(),retime:real>=15.71&&real<=21.74?rota(real)[0]:real<7.8?z:a,focal:cam.getFocalLength(),...focus}
   processar({master:final,fig:actores?overlay.texture:null,src,cam,t:a,z,portal,centro:center,focus,mode},sub>1?accum:null,1/sub,k===0)
  }
  if(sub>1)draw(null,copy,ortho)
 }
 window.render=render
 return true
}
window.preparar=prepare()
