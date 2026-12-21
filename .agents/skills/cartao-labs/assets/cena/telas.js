import {T,PI,tau,soft,ease,mix,clamp,lin,gauss,rng} from './base.js'
export function salto(t,a,b,k=.086){
 const p=lin(t,a,b),z=1-p,c=1.56*(k/.086)**.5
 return 1+z*z*(c-z*(1+c))
}
const dir='#2484ff',gelo='#f5f9ff',gray='#a7b2c9',night='#081027',mint='#5FFDD1'
function util(c,labs){
 const box=(x,y,w,h,r,fill)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}}
 const circ=(x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}}
 const path=(items,cl='#fff',w=2)=>{c.lineCap=c.lineJoin='round';c.strokeStyle=cl;c.lineWidth=w;c.stroke(new Path2D(items))}
 const type=(s,x,y,size,col='#fff',align='center',track=-.038)=>{
   c.font=size+'px Inter';c.textAlign=align;c.letterSpacing=(size*track)+'px';c.fillStyle=col;c.fillText(s,x,y);c.letterSpacing='0px'
 }
 const grad=(x,y,a,b,...cs)=>{let g=c.createLinearGradient(x,y,a,b);cs.forEach((col,i)=>g.addColorStop(i/(cs.length-1),col));return g}
 const glow=(x,y,size,col,alpha=1)=>{let g=c.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha*=alpha;box(x-size,y-size,2*size,2*size,0,g);c.restore()}
 const start=(x,y,s=1,v=s,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,v)}
 const end=()=>c.restore()
 const clip=(x,y,w,h,r)=>{box(x,y,w,h,r);c.clip()}
 const tap=(t,t0,x,y,col='#fff')=>{
   let q=lin(t,t0-.13,t0+.21)
   if(q>0&&q<1){
    c.save();c.globalAlpha=Math.sin(q*PI)**1.2;glow(x,y,47,col,.41)
    circ(x,y,7+32*q);c.strokeStyle=col;c.lineWidth=2.5*(1.-q)+.62;c.stroke();circ(x,y,8*(1-q),col+'94');end()
   }
 }
 function avatar(x,y,r,letter='L'){
  if(letter==='L'&&labs){
    c.save()
    circ(x,y,r+1.4,grad(x-r,y-r,x+r,y+r,'#a7f6ff','#73aef6','#37587e'))
    circ(x,y,r);c.clip();c.drawImage(labs,x-r,y-r,2*r,2*r)
    end();return
  }
  circ(x,y,r,grad(x-r,y-r,x+r,y+r,'#5dacff','#1844da','#24347a'));type(letter,x,y+r*.29,r*.79)
 }
 function header(dark=false){
   const col=dark?'#111628':'white'
   type('5G',279,38,11,col)
   for(let j=0;j<4;j++)box(299+j*4.6,35-j*2.7,3.3,4+j*2.7,1.2,col)
   path('M321 31q7 -6 14 0 M323 34q5 -4 10 0 M326 37q2 -2 4 0',col,2.2)
   box(342,27,24,12,3);c.lineWidth=1;c.strokeStyle=col;c.stroke();box(344,29,19,8,2,col);box(367,30,1.9,6,1,col)
   box(139,13,124,36,22,'#000');circ(244,31,6.7,'#0a0e18');circ(244,31,4,'#131f35');circ(246,30,1.6,'#222e49')
   box(134,860,134,5,4,col)
 }
 return {box,circ,type,path,avatar,glow,grad,start,end,clip,header,tap}
}
const symbols=[
 'M-12 11L11 -12M-9 -12H11V8',
 'M12 -11L-11 12M9 12H-11V-8',
 'M-14 12h3v-14q0 -7 9 -7h16M6 -15l7 6 -7 6 M-11 0q1 9 9 9h16M6 3l7 6 -7 6',
 'M-13 -13h10v10h-10z M3 -13h10v10H3z M-13 3h10v10h-10z M3 3h4v5h6 M3 10v3h4 M13 3v2 M13 11v2'
]
export function novoPainel(){let canvas=document.createElement('canvas');canvas.width=1206;canvas.height=2622
 const c=canvas.getContext('2d',{alpha:false});const texture=new T.CanvasTexture(canvas);texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 return {canvas,c,texture}
}

export function perfil(t){
 const push=gauss(t,14.626,.047),release=gauss(t,14.715,.059)
 const lift=ease(t,14.64,15.018)
 const bend=gauss(t,14.835,.103)
 const tap=gauss(t,15.498,.054),up=gauss(t,15.598,.064)
 const pay=ease(t,15.515,15.978)
 const show=ease(t,13.943,14.288)
 const open=ease(t,14.788,15.077)
 const action=gauss(t,15.048,.054)
 const x=mix(62,201,lift)-19*bend+3.6*gauss(t,15.015,.059)
 const y=mix(449,218,lift)-24*bend+34*(1-show)-97*pay-7.2*gauss(t,14.965,.063)+2.7*gauss(t,15.099,.05)
 const r=(30+22*lift-28*pay)*(1-.128*push+.091*release+.077*bend+.036*gauss(t,14.995,.056))
 const h=1.2+7.3*ease(t,14.255,14.529)*(1-ease(t,14.73,15.094))-6.3*push+18.5*bend+4.9*release+7.8*ease(t,15.458,15.61)*(1-ease(t,15.86,16.036))
 const ring=ease(t,14.626,14.804)
 const bx=62+54*open+4.7*action+85*pay+13*gauss(t,15.735,.086)
 const by=449-39*open-4.1*action+338*pay+5.6*gauss(t,15.976,.048)
 const bw=(29+51*open+3.6*action+93*pay)*(1-.084*tap+.046*up)
 const bh=(29+3*open+2*pay)*(1-.134*tap+.083*up)
 const bz=5.4+4.*ring-2.96*tap+8*up+11.4*gauss(t,15.767,.101)
 return {x,y,r,h,bx,by,bw,bh,bz,tap,push,pay,open,show,lift,bend,ring}
}
export function telas(view,guest){
 const c=view.c,z=util(c,view.ic.labs),g=guest.c,p=util(g)
 const art=view.ic
 const ui=document.createElement('canvas');ui.width=804;ui.height=1748
 let ui2=ui.getContext('2d');ui2.scale(2,2)
 let v=util(ui2)
 v.box(19,74,364,56,29,'#f8fbff')
 ui2.save();v.clip(29,80,42,42,12);ui2.drawImage(view.ic.maps,29,80,42,42);ui2.restore()
 v.type('Lisboa',81,109,19,night,'left');v.path('M344 96l12 12M344 108l12 -12',night,2.2)
 v.box(0,700,402,192,32,'#f5faff')
 v.box(174,712,54,5,4,'#92a1bb')
 v.type('São Paulo',33,773,23,night,'left')
 v.path('M153 765h47l-8 -8M200 765l-8 8','#1677ed',3)
 v.type('Lisboa',220,773,23,night,'left')
 v.circ(343,762,25,'#175ffb')
 v.path('M334 770v-10q0 -3 3 -3h15l-6 -6m6 6l-6 7','white',2.5)
 v.box(134,860,134,5,4,night);v.box(139,13,124,36,24,'#000');v.type('9:41',57,39,15)
 for(let j=0;j<4;j++)v.box(299+4.6*j,35-j*2.7,3.2,4+j*2.7,1.2,'#fff')
 v.path('M321 31q7 -6 14 0 M323 34q5 -4 10 0 M326 37q2 -2 4 0','#fff',2.2)
 v.box(343,28,22,10,3,'#fff')
 const mapaUI=new T.CanvasTexture(ui)
 function menu(t,state){
  const {grad,box,circ,type,avatar,glow,path,start,end,clip}=z
  const {x,y,r,show}=state
  const away=ease(t,14.631,14.983)
  const speed=soft(t,13.72,14.18)
  box(0,0,402,874,0,grad(0,0,403,670,'#1e409a','#0c1d47','#090f20','#070b18'))
  glow(362-310*away,4+72*speed,431,'#087df3',.56-.26*away)
  glow(375,449,247,'#2a52ea',.12+.06*away)
  if(t>15.052)return
  start(0,-402*away)
  if(t>=14.082)c.drawImage(art.iconeCartao,22,74,38,38)
  box(72,74,249,39,22,'#ecfaff1e')
  circ(93,92,6.4);c.strokeStyle=gray;c.lineWidth=1.6;c.stroke();path('M98 97l5 5',gray,1.7)
  type('Buscar',113,99,15,'#c1d1e9','left')
  circ(359,93,20,'#ffffff23')
  path('M352 93h14M359 86v14',gelo,2)
  const title=ease(t,13.991,14.138)
  start(0,0);c.globalAlpha=soft(title,.15,.85)
  type('Pagamentos',24,185+25*(1-title),36,'#fff','left',-.047);end()
  for(let i=0;i<4;i++){
    const k=ease(t,13.903+i*.024,14.131+i*.024)
    const settle=gauss(t,14.137+.027*i,.043)
    start(59+i*94,261+44*(1-k)-2.9*settle,.63+.37*k+.036*settle);c.globalAlpha=soft(k,.016,.542)
    circ(0,0,31,grad(0,-31,0,31,'#d8e8ff3e','#a9c8ff20'))
    c.lineWidth=.7;c.strokeStyle=grad(0,-31,0,31,'#e4f6ff7a','#c7eaff10');c.stroke()
    path(symbols[i],'#f3f7ff',2.55)
    start(0,0);c.globalAlpha=soft(k,.11,.81)
    type(['Enviar','Solicitar','Dividir','QR Code'][i],0,60+28*(1-k),15,'#fff','center',-.026)
    end();end()
  }
  end()

  start(0,0);c.globalAlpha=speed*soft(t,13.939,14.028)*(1.-ease(t,14.637,14.732))
  type('Recentes',24,393+28*(1-speed)-77*ease(t,14.636,14.845),20,gelo,'left');end()
  const labels=['Ana','Bia','Caio','Dani'],colors=['#2948ff','#62799d','#214ca0','#49597d']
  for(let j=1;j<4;j++){
    let k=ease(t,13.943+.037*j,14.288+.036*j)
    let slide=ease(t,14.627+.018*(4-j),14.914+.026*(4-j))
    start(62+j*92+319*slide,449+34*(1-k)+13*slide,(.74+.26*k)*(1.-.138*slide));c.globalAlpha=soft(k,.01,.65)
    circ(0,0,28.5,grad(-16,-32,21,30,colors[j],'#5c8dd029'))
    c.lineWidth=.85;c.strokeStyle='#bee5ff37';c.stroke()
    type(labels[j][0],0,8,22)
    type(labels[j],0,52,14.4,'#d4dcf3');end()
  }
  const aparecer=soft(t,13.988,14.105)
  start(0,381*ease(t,14.644,14.987)+56*(1-show)+28*(1-aparecer))
  c.globalAlpha=aparecer
  box(20,550,362,128,22,'#ffffff0e')
  for(let i=0;i<2;i++){
   let y=582+64*i
   path(i?'M40 641h19v14H40z M40 645h19':'M39 578l11 -6 11 6z M41 582v8 M47 582v8 M53 582v8 M59 582v8 M38 595h23',gelo,1.7)
   type(i?'Link de pagamento':'Transferência bancária',79,y+5,16,'#fff','left')
   path('M350 '+(y-5)+'l5 5 -5 5',gray,1.8)
  }
  box(77,615,271,.5,0,'#ffffff29')
  box(23,753,356,74,40,'#192641')
  for(let i=0;i<4;i++){
    let col=i===2?'#fff':'#96abc8',x=68+i*89
    start(x,779,.86)
    path(['M-11 -2L0 -12 11 -2V11H3V1h-6v10h-8z','M-12 9l8 -13 6 4 10 -11 M5 -11h7v7','M-13 -4h24l-6 -6 M13 4h-24l6 6','M-12 -8h24v17h-24z M-12 -2h24'][i],col,2.4)
    end();type(['Início','Investir','Pagamentos','Cartões'][i],x,811,10.65,col)
  }
  end()
 }
 function conversa(t){
   const {grad,box,circ,path,type,avatar,start,end,glow,tap,clip}=z
   const state=perfil(t)
   const {x,y,r,h,bx,by,bw,bh,bz,pay,lift,bend,open,show,ring}=state
   menu(t,state)
   const surface=t<14.177||t>=16.088
   const top=ease(t,14.868,15.164)
   if(top>0){
    start(35-64*(1-top),94,1)
    circ(0,0,21,'#e5efff18');path('M4 -8l-8 8 8 8','#fff',2.2);end()
   }
   const entrar=soft(t,13.916,14.033)
   start(0,19*(1-entrar))
   c.globalAlpha=entrar
   const halo=soft(t,14.245,14.51)*(1-ease(t,14.717,15.142))
   glow(x,y,r*2.91,'#356fff',.18+.27*halo)
   glow(x+1.6,y+3+h,r*1.62,'#010921',.45+.3*halo)
   if(surface)avatar(x,y,r)

   const arc=ease(t,14.623,14.825)
   const shift=ease(t,14.711,15.022)
   const name=ease(t,14.827,15.075)
   const anchor=62+74*arc+65*shift
   const baseline=y+r+22+21*lift-16*pay+11*gauss(t,14.727,.051)
   const size=14.4+16.6*shift-10*pay
   c.save();c.font=size+'px Inter';c.letterSpacing=(-.038*size)+'px'
   const startName=anchor-.5*mix(c.measureText('Ana').width,c.measureText('Ana Martins').width,name)
   const offset=c.measureText('Ana ').width
   type('Ana',startName,baseline,size,'#f4f8ff','left')
   if(name>.001){
    start(startName+offset,baseline+9*(1.-name),.96+.04*name)
    c.globalAlpha=soft(name,.0,.76)
    type('Martins',0,0,size,'#f4f8ff','left');end()
   }
   end()
   end()
   if(t>14.624&&t<16.088){
    glow(bx,by,bw+64,'#236bff',.23*ring+.27*state.tap)
    glow(bx,by+bz*.92,bw+15,'#030519',.57*ring)

    const pull=ease(t,14.875,15.182)
    const snap=gauss(t,15.188,.069)
    const back=ease(t,15.488,15.703)
    const expose=pull*(1-back)
    if(expose>.0001){
     const gap=170*expose+6*snap
     start(bx+gap,by,.41+.59*expose,.93+.07*expose)
     box(-79,-32,158,64,32,grad(0,-32,0,32,'#263b61','#1c2b43'))
     c.lineWidth=.78;c.strokeStyle=grad(0,-32,0,32,'#e1efff61','#e2f3ff10');c.stroke()
     c.globalAlpha=soft(expose,.817,.952)
     path('M-44 -6l-13 13M-45 7h-12v-12','#eef8ff',2.35)
     type('Solicitar',12,6.3,19);end()
    }
   }
   if(t<15.575)return
   const fields=['1','2','3','4','5','6','7','8','9',',','0','']
   const keys=ease(t,15.626,15.943),swipe=ease(t,15.712,16.011)
   const first=soft(t,16.5,16.73),ready=soft(t,17.39,17.635)
   if(t<16.563){
    const move=ease(t,16.495,16.563)
    const spring=gauss(t,15.945,.063)
    start(201,274+33*(1.-keys)-3*move,.77+.23*keys+.042*spring-.138*move)
    c.globalAlpha=soft(keys,.103,.737)
    type('€0',0,28,87,'#abc4f0');end()
   }
   if(swipe>.0001){
    start(201,354+16*(1-swipe),.79+.21*swipe);c.globalAlpha=soft(swipe,.0,.733)
    box(-49,-17,98,34,18,'#a8caff20');type('EUR',-7,5.8,16,'#e3efff')
    path('M18 -2l5 5 5 -5','#c9e3ff',1.9)
    end()
   }
   for(let i=0;i<12;i++){
     const row=Math.floor(i/3),col=i%3
     const phase=15.691+.074*row+.021*col
     const k=ease(t,phase,phase+.274)
     if(!k)continue
     const press=i===0?16.57:i===10?(t<17.22?17.00:17.41):0
     const heat=press?gauss(t,press+.013,.071):0
     const spring=gauss(t,phase+.279,.056)
     const scale=1-.119*heat+.04*gauss(t,press+.114,.052)
     const target=438+row*69
     const dx=201+(col-1)*(120-23*(1-k))
     const dy=target+41*(1-k)-3.6*spring
     start(dx,dy,(.81+.19*k+.025*spring)*scale,(.79+.21*k+.06*spring)*scale)
     c.globalAlpha=soft(k,.003,.84)
     box(-53,-29,106,58,21,grad(0,-30,0,30,'#ffffff12','#ffffff0a'))
     c.lineWidth=.71;c.strokeStyle='#e1ebff1d';c.stroke()
     if(heat>.0004){
      glow(0,0,87,'#329cff',heat*.54)
      c.save();c.globalAlpha=heat;box(-53,-29,106,58,21,'#cee8ff');end()
     }
     if(i<11)type(fields[i],0,10,29,heat>.59?'#08285f':'#fff')
     else path('M-14 0l8 -9h16q3 0 3 3v12q0 3 -3 3h-16Z M-1 -4l8 8 M-1 4l8 -8','#fff',2.12)
     end()
     if(press)tap(t,press,dx,dy,'#70d4ff')
   }
   const click=gauss(t,18.273,.090)
   const scale=1-.079*click+.017*gauss(t,18.392,.07)
   if(t>=16.088&&t<18.296){
     start(201,748,scale)
     glow(0,0,149,'#3578ff',.12+.119*ready+.23*click)
     box(-173,-34,346,68,34,'#24334d')
     const content=active=>{
      type('Enviar',-16,7,22,active?'#071636':'#aec1e0')
      if(t<18.278)path('M27 0L49 -10L43 10L38 4L49 -10L34 2L27 0',active?'#0e419c':'#aec1e0',1.85)
     }
     content(false)
     c.save();clip(-173,-35,346*first,70,0)
     box(-173,-34,346,68,34,grad(-130,-29,91,38,'#c3e2ff','#ffffff','#f1f8ff'));content(true);end()
     end()
     tap(t,18.273,241,748,'#117aff')
   }
 }
 function abrir(t){
   const {clip,start,end,box,glow,tap}=z
   const shrink=ease(t,12.79,13.486),pop=gauss(t,13.695,.072)
   const abriu=t>13.737
   const a=soft(t,13.737,14.104)
   const largura=mix(64*(1-.18*pop),402,a)
   if(abriu){

    c.setTransform(3,0,0,3,0,0)
    conversa(t)
    if(t<14.082){
      const turn=ease(t,13.785,14.082)
      const rise=ease(t,13.813,14.073)
      const ww=mix(402,38,Math.pow(turn,.638))
      const hh=mix(ww,874,1.-soft(turn,0.,.278))
      const cx=mix(201,41,turn),cy=mix(437,93,rise)
      const side=Math.min(ww,mix(mix(64,125,soft(a,0,.48))*402/largura,38,turn))
      start(cx,cy)
      clip(-ww*.5,-hh*.5,ww,hh,Math.min(ww*.42,hh*.42,mix(63,9.25,turn)))
      box(-ww*.5,-hh*.5,ww,hh,0,z.grad(-ww*.46,-hh*.5,ww*.32,hh*.5,'#60b4ff','#2648f9','#112faa','#091b71'))
      glow(-ww*.45,-hh*.44,ww*.75,'#e2ffff',.32)
      c.drawImage(art.glifo,-side*.5,-side*.5,side,side)
      end()
    }
    view.status()
   }
   const suspensa=view.relevo(t,a,largura)
   if(!abriu||suspensa){
     view.homeFrame(pop)
     if(t<13.84)tap(t,13.69,153.5,410,'#c3faff')
     view.status()
   }
   view.texture.needsUpdate=true
   return shrink
 }
 function recebe(t){
  let {box,grad,glow,circ,type,path,start,end,header,avatar,clip}=p
  g.setTransform(3,0,0,3,0,0)

  box(0,0,402,874,0,grad(40,15,380,853,'#051337','#0643b4','#102092','#060726'))
  glow(371,305,369,'#0981ff',.68)
  glow(0,499,294,'#0b47e6',.67)
  const film=soft(t,18.84,21.70)
  function slab(x,y,w,h,angle,a,b,c,trim){
    start(x,y,w/h,1,angle)
    const k=g.createRadialGradient(0,0,h*.145,0,0,h)
    k.addColorStop(0,a);k.addColorStop(.727,b);k.addColorStop(.939,c);k.addColorStop(.982,trim);k.addColorStop(.994,c);k.addColorStop(1,b)
    circ(0,0,h,k);end()
  }
  slab(-205+14*film,112,391,615,-.64,'#031248','#092f90','#1577d9','#78dbff')
  slab(568-film*42,477,427,683,.656,'#051140','#052b87','#0a72f0','#73e6ff')
  slab(403-9*film,1009+13*film,647,421,-.442,'#031038','#082462','#189db9','#73ffe5')
  slab(-75-5*film,1088,576,420,.845,'#020926','#041a5f','#0c56b6','#66cbef')
  glow(413,690,205,'#08d1ec',.28)
  const dark=soft(t,18.40,19.43)*(1-soft(t,20.34,20.71))
  glow(162,470,239,'#03123a',.64*dark)
  let ff='-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif'
  g.textAlign='center'
  g.font='520 20px '+ff
  g.letterSpacing='-.52px';g.fillStyle='#f7fbffe8';g.fillText('Lisboa, Portugal',201,103)
  start(201,217,.99,1.13)
  g.font='670 120px '+ff;g.letterSpacing='-7px'
  g.fillStyle=grad(-42,-105,114,12,'#ecf9ffc7','#b6e3ffb9','#ffffffd6')
  g.fillText('12:41',-3,0);g.strokeStyle='#fff9';g.lineWidth=.67;g.strokeText('12:41',-3,0);end()
  g.letterSpacing='0px'
  for(let side of [1,-1]){
    const x=201+side*131
    start(x,785,1)
    circ(0,0,26,grad(0,-26,5,26,'#eef7ff42','#07184475'));g.lineWidth=.76;g.strokeStyle='#e9fbff6b';g.stroke()
    if(side<0){
     path('M-6 -9H6 M-6 -6H6L3 -1V10H-3V-1Z M0 1V3','#fff',1.9)
    }else{
     g.fillStyle='white';g.fill(new Path2D('M-11 -6H-5L-3 -9H3L5 -6H11Q12 -6 12 -4V7Q12 9 10 9H-10Q-12 9 -12 7V-5Z'))
     circ(0,1,5.8,'#376299');circ(0,1,4.37,'white');circ(0,1,3.14,'#29559c')
    }
    end()
  }

  header()
  guest.texture.needsUpdate=true
 }
 return {abrir,recebe,mapaUI}
}
