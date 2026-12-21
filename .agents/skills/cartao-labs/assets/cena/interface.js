import {T,spline,mix,lin,soft,ease,gauss,PI,tau,rng} from './base.js'
const ler=async url=>{let im=new Image();im.src=window.icons?.[url]||'icones/'+url+'.jpg';await im.decode();return im}
const paint=(w,h,fn)=>{let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'));return a}
function formas(c){
 function rect(x,y,w,h,r,F){c.beginPath();c.roundRect(x,y,w,h,r);if(F){c.fillStyle=F;c.fill()}}
 function dot(x,y,r,F){c.beginPath();c.arc(x,y,r,0,tau);if(F){c.fillStyle=F;c.fill()}}
 function line(d,F,l=1.8){c.lineJoin=c.lineCap='round';c.strokeStyle=F;c.lineWidth=l;c.stroke(new Path2D(d))}
 function txt(t,x,y,s,color='#fff',align='left',wt='normal'){c.font=wt+' '+s+'px Inter, sans-serif';c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y)}
 function ramp(x,y,a,b,...pal){let g=c.createLinearGradient(x,y,a,b);pal.forEach((k,i)=>g.addColorStop(i/(pal.length-1),k));return g}
 return {rect,dot,line,txt,ramp}
}
export async function ui(svg){
 const ic={}
 await Promise.all('maps mail tempo books podcast atalhos store imovie music sports'.split(' ').map(async n=>ic[n]=await ler(n)))
 const marca=svg.replaceAll('#111218','#f4faff').replace('<svg ','<svg width="1444" height="416" ')
 let brand=new Image();brand.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(marca);await brand.decode()
 ic.iconeCartao=paint(768,768,c=>{
   c.scale(12,12);const {rect,ramp}=formas(c)
   rect(0,0,64,64,14.9,ramp(0,0,52,66,'#62bfff','#2546fc','#142cba','#061866'))
   const h=c.createRadialGradient(0,2,0,0,2,50);h.addColorStop(0,'#f4ffffb3');h.addColorStop(1,'#97ffff00')
   rect(0,0,64,64,15,h)
   rect(.59,.59,62.82,62.82,14.6);c.strokeStyle=ramp(12,0,46,64,'#fff9','#eef3ff28','#729dff85');c.lineWidth=1.15;c.stroke()
   c.translate(18.55,12.05);c.scale(.40,.40)
   const L=new Path2D('M0 0H19V82H72L65 100H0Z')
   c.shadowBlur=15;c.shadowOffsetY=11;c.shadowColor='#021058a1'
   c.fillStyle=ramp(0,0,68,100,'#ffffff','#f4faff','#a7d5ff');c.fill(L)
 })
 ic.glifo=paint(768,768,c=>{
  c.scale(12,12);c.translate(18.55,12.05);c.scale(.40,.40)
  c.shadowBlur=15;c.shadowOffsetY=11;c.shadowColor='#021058a1'
  c.fillStyle=formas(c).ramp(0,0,68,100,'#fff','#f4faff','#a7d5ff')
  c.fill(new Path2D('M0 0H19V82H72L65 100H0Z'))
 })
 ic.labs=paint(384,384,c=>{
   let {rect,txt,ramp}=formas(c);rect(0,0,384,384,0,ramp(24,8,315,375,'#669cff','#213ffc','#0c155a'))
   c.font='163px Inter';c.fillStyle='white';c.textAlign='center';c.fillText('AM',192,252)
 })
 function plastico(tipo){
  return paint(1360,864,c=>{
   const {dot,line,rect,ramp}=formas(c);c.scale(4,4)
   let pal=tipo===0?['#2358f3','#458ef6','#152fc1','#1332bd','#3d5df0']:tipo===1?['#161c2c','#384457','#141824','#333c50']:['#e2ebff','#91a5c3','#4c6890']
   rect(0,0,340,216,14,ramp(38,255,270,-31,...pal));c.clip()
   let g=c.createRadialGradient(68,194,4,68,194,199);g.addColorStop(0,tipo===0?'#06ffd943':'#ceefff1f');g.addColorStop(1,'#99c9ff00');rect(0,0,340,216,0,g)
   for(let j=0;j<862;j+=2){rect(0,j*.25,340,.21,0,'#ffffff0c')}
   rect(.5,.5,339,215,14);c.strokeStyle='#ffffff4a';c.lineWidth=1;c.stroke()
   c.drawImage(brand,17,15,91,26.25)
   rect(260,99,45,36,6,ramp(260,107,298,124,'#c5cbd8','#f4f6ff','#abb6c4','#f9f8ff'))
   line('M275 99v8q0 4 -4 4h-11 M291 99v8q0 4 4 4h10 M275 135v-8q0 -4 -4 -4h-11 M291 135v-8q0 -4 4 -4h10 M260 117h45 M275 111h16v12h-16z','#72768a',.59)
   for(let j=0;j<4;j++){c.beginPath();c.arc(271,181,6+6*j,-.63,.63);c.strokeStyle='#fffd';c.lineWidth=1.94;c.stroke()}
  })
 }
 const faces=[plastico(0),plastico(1),plastico(2)]
 const wallet=paint(1206,2622,c=>{
  c.scale(3,3)
  const {dot,line,rect,txt,ramp}=formas(c)
  rect(0,0,402,874,0,ramp(0,0,0,580,'#172031','#0d1017','#0e1117'))
  dot(37,89,20,'#f5faff14');line('M40 82l-7 7 7 7','#fafafa',2)
  dot(365,89,20,'#f5faff14');line('M358 89h14 M365 82v14','#fafafa',2)
  txt('Escolha sua cor',22,162,33)
  for(let i=0;i<3;i++){
   let x=77+i*124;dot(x,524,25,'#262e3c')
   let icon=['M-10 -9h20v18h-20z M-10 -3h20 M-6 4h5','M0 -12v24 M-10 -6l20 12 M-10 6l20 -12 M-4 -9l4 4 4 -4 M-4 9l4 -4 4 4','M-10 -6h20 M-10 6h20 M-4 -10v8 M5 2v8'][i]
   c.save();c.translate(x,524);line(icon,'#f3f6ff');c.restore()
   txt(['Dados','Congelar','Ajustes'][i],x,573,13,'#e5eef9','center')
  }
  rect(16,620,370,136,23,'#1c222f')
  for(let j=0;j<2;j++){
   const y=655+65*j;line('M353 '+(y-6)+'l6 6 -6 6','#8796ab',2)
   txt(['Segurança','Limites'][j],73,y+5,15.5)
   c.save();c.translate(45,y)
   line(['M0 -10l9 4v6q-2 7 -9 10q-7 -3 -9 -10v-6zM-4 0l3 3 6 -6','M-10 7v-7M-4 7v-11M2 7v-7M8 7v-16'][j],'#edf4ff')
   c.restore()
  }
  rect(73,687,289,.6,0,'#ffffff17')
 })
 const back=paint(1206,2622,c=>{
  c.scale(3,3);const {dot,rect,ramp}=formas(c)
  rect(0,0,402,874,0,ramp(30,0,320,873,'#072856','#338ee5','#7789de','#0c1032','#131638'))
  for(let i=0;i<5;i++){
   c.save();c.translate(80+i*110,401+i*86);c.rotate(.53+i*.04);c.scale(.56,1)
   let g=c.createRadialGradient(0,0,40,0,0,473);g.addColorStop(0,'#0d2a5e00');g.addColorStop(.66,'#adfdff0f');g.addColorStop(.92,i===0?'#61caefaf':'#dbefff59');g.addColorStop(.98,'#b9eaffb0');g.addColorStop(1,'#96dfff08');dot(0,0,474,g);c.restore()
  }
 })
 const icones=[
 ['tempo','Tempo'],['calendar','Calendário'],['photos','Fotos'],['camera','Câmera'],
 ['mail','Mail'],['clock','Relógio'],['books','Livros'],['notes','Notas'],
 ['store','Apple Store'],['podcast','Podcasts'],['atalhos','Atalhos'],['sports','Esportes'],
 ['imovie','iMovie'],['iconeCartao','LABS'],['maps','Google Maps'],['settings','Ajustes']]
 function icon(c,id,x,y,r=1,label=null){
  let {dot,rect,ramp,txt,line}=formas(c)
  c.save();c.translate(x,y);c.scale(r,r)
  if(label){c.shadowColor='#021023a6';c.shadowBlur=6;c.shadowOffsetY=2;txt(label,0,48,11.8,'#fff','center');c.shadowColor='transparent'}
  rect(-32,-32,64,64,15.55,'white');c.clip()
  if(ic[id])c.drawImage(ic[id],-32,-32,64,64)
  else if(id==='calendar'){txt('SEX',0,-12,12,'#f2322b','center');txt('18',0,21,34,'#12121e','center')}
  else if(id==='clock'){
   rect(-32,-32,64,64,0,'#030408');dot(0,0,27,'white')
   for(let j=0;j<12;j++)txt(String(j+1),Math.sin((j+1)*PI/6)*20,-Math.cos((j+1)*PI/6)*20+2,7,'#000','center')
   line('M-9 -4L0 0 9 -16','black',2);line('M-3 -3l16 16','#ff6c11',1)
  }else if(id==='photos'){
   for(let j=0;j<8;j++){c.rotate(PI/4);rect(-6.7,-27,13.4,24,7,'hsla('+(j*45)+',90%,56%,.76)')}
  }else if(id==='notes'){
   rect(-32,-32,64,20,0,'#ffce15');for(let j=0;j<3;j++)rect(-32,-4+j*11,64,.85,0,'#c8ccd3')
  }else if(id==='camera'||id==='settings'){
    rect(-32,-32,64,64,0,ramp(0,-32,0,32,'#f1f3f7','#9fa2ac'))
    if(id==='camera'){rect(-24,-14,48,34,7,'#14151a');rect(-12,-20,24,12,6,'#14151a');dot(0,2,13,'#676a70');dot(0,2,11,'#020411');dot(-2,0,5,'#235389');dot(14,-8,2,'white')}
    else{dot(0,0,25,'#4b4c54');for(let i=0;i<19;i++){c.rotate(tau/19);rect(-1.5,-23,3,16,1,'#dddfe6')}dot(0,0,14,'#6b6e78');dot(0,0,11,'#d2d7e1');dot(0,0,8,'#52545a')}
  }else if(id==='phone'||id==='chat'){
   rect(-32,-32,64,64,0,ramp(0,-32,0,32,'#79ed72','#00c33f'))
   if(id==='chat'){dot(0,-1,21,'#fff');line('M-10 14l-7 6 13 -5','white',3)}
   else line('M-13 -15Q-21 -10 -4 6Q12 21 16 12 M-15 -15l5 8 M10 10l6 3','white',8)
  }else{
   dot(0,0,28,'#13a8ff');for(let j=0;j<36;j++){c.rotate(PI/18);rect(-.5,-26,1,4,0,'white')}
   c.fillStyle='#f53134';c.fill(new Path2D('M-5 -4L18 -18 4 5Z'));c.fillStyle='#fff';c.fill(new Path2D('M-5 -4L-18 18 4 5Z'))
  }
  end(c)
 }
 function end(c){c.restore()}
 const canvas=document.createElement('canvas');canvas.width=1206;canvas.height=2622
 const c=canvas.getContext('2d',{alpha:false}),{rect,line,dot,ramp,txt}=formas(c)
 const texture=new T.CanvasTexture(canvas);texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 function status(){
  txt('9:41',57,39,15,'white','center');rect(139,13,124,36,24,'#000')
  dot(244,31,7.1,'#0a0c16');dot(244.6,31.2,4,'#131f35');dot(246,29,1.6,'#233650')
  for(let j=0;j<4;j++)rect(299+4.6*j,39-4-j*2.7,3.2,4+j*2.7,1.3,'white')
  line('M321 31q7 -6 14 0 M323 34q5 -4 10 0 M326 37q2 -2 4 0','#fff',2.3)
  rect(342,27,24,12,3);c.strokeStyle='#ffffff8e';c.lineWidth=1;c.stroke();rect(344,29,20,8,2,'#fff');rect(367.5,30,1.8,6,1,'#ddd')
  rect(134,860,134,5,4,'white')
 }

 const escolha=spline([[8.05,0],[8.24,0],[8.423,0],[8.559,.007],[8.769,.301],[9.041,.814],[9.267,1.043],[9.461,.989],[9.713,.805],[10.045,.383],[10.361,.052],[10.507,-.023],[10.659,0],[10.717,0],[10.91,0]])
 function draw(t){
  c.setTransform(3,0,0,3,0,0)
  let home=ease(t,10.581,11.295),tap=gauss(t,12.265,.094),sz=1+ease(t,12.315,13.39)*17.5
  let select=escolha(t)[0]
  if(home>0){
   c.drawImage(back,0,0,402,874)
   c.save();c.translate(248.8,407);c.scale(sz,sz);c.translate(-248.8,-407)
   icones.forEach(([id,label],i)=>{
    if(id==='maps'&&t>12.3)return
    let x=58.5+(i%4)*95,y=109+101*Math.floor(i/4)
    icon(c,id,x,y,1-(id==='maps'?.191*tap:0),label)
   })
   rect(12,756,378,97,42,'#ddeeff42')
   ;['phone','safari','chat','music'].forEach((k,i)=>icon(c,k,65+91*i,804))
   rect(156,684,90,30,20,'#dae7ff40');txt('Buscar',207,704,12,'white','center');dot(173,698,4);c.strokeStyle='white';c.stroke();line('M176 701l3 3','#fff',1.3)
   if(t>12.3)icon(c,'maps',248.5,412,1-.191*tap)
   if(t>12.08&&t<12.48){
    let a=lin(t,12.08,12.48)
    dot(248.5,407,7+32*a,'rgba(18,59,181,'+(.28*Math.sin(PI*a))+')');c.strokeStyle='rgba(17,79,243,'+(.87*Math.sin(PI*a))+')';c.lineWidth=2.7;c.stroke()
   }
   c.restore()
  }
  if(home<1){
   c.save();c.translate(201-47.5*home,437-25*home)
   let sx=mix(1,64/402,home),sy=mix(1,64/874,home)
   c.scale(sx,sy);c.translate(-201,-437)
   c.beginPath()
   const radius=54*(1-home)+15.55*home
   c.roundRect(0,0,402,874,[{x:radius/sx,y:radius/sy}]);c.clip()
   c.drawImage(wallet,0,0,402,874)
   for(let j=-1;j<=1;j++){
    let disp=j-select,k=1-.065*(Math.hypot(disp,.062)-.062),x=201+disp*358
    c.save();c.translate(x,322);c.scale(k,k)
    if(!j&&t<7.96){
      rect(-170,-108,340,216,14,ramp(-150,-128,161,87,'#1a2a46','#2d3144'));c.strokeStyle='#8dacd24c';c.lineWidth=1.3;c.stroke()
    }else {
     c.drawImage(faces[j<0?2:j],-170,-108,340,216)
     if(j===1){
      const s=262*(t-9.32)
      rect(-170,-108,340,216,14);c.clip()
      rect(-170,-108,340,216,0,ramp(s-132,-50,s+132,55,'#70a6ff00','#76b2ff0a','#cdf3ff20','#9dcaff06','#70a6ff00'))
     }
    }
    c.restore()
   }
   for(let j=-1;j<=1;j++)dot(201+14*j,458,3,mixColor(1-Math.min(1,Math.abs(j-select))))
   if(home>.025){

    const r=soft(home,.025,.693),unfold=soft(home,.164,.879)
    const rw=mix(340,420,r),rh=mix(216,915,r),Y=mix(322,437,r)
    c.save()
    c.translate(201,Y)
    const g=ramp(-rw*.46,rh*.51,rw*.25,-rh*.51,'#1946ed','#234acf','#2543f7','#448ff9')
    c.shadowBlur=26;c.shadowColor='#051a5d9c';c.shadowOffsetY=11
    rect(-rw*.5,-rh*.5,rw,rh,mix(14,75,r),g)
    c.shadowColor='transparent';c.clip()
    c.globalAlpha=1-soft(r,.13,.51);c.drawImage(faces[0],-rw/2,-rh/2,rw,rh)
    c.globalAlpha=1
    let light=c.createLinearGradient(-rw*.42,-rh*.5,rw*.34,rh*.5)
    light.addColorStop(0,'#b7e9ff80');light.addColorStop(.56,'#a2f1ff00');light.addColorStop(1,'#0208408e')
    c.globalAlpha=r
    rect(-rw/2,-rh/2,rw,rh,0,light)
    const w=22+380*unfold
    const h=w*sx/sy
    c.globalAlpha=soft(r,.25,.594)
    c.drawImage(ic.glifo,-.5*w-143*(1-unfold),-.5*h-79*(1-unfold),w,h)
    c.restore()
   }
   c.restore()
  }
  status();texture.needsUpdate=true
 }
 function iconCenter(t){let sz=1+ease(t,12.315,13.39)*17.5,p=1-.191*gauss(t,12.265,.094);return {x:248.8+sz*(-.3+.294*p),y:407+sz*(5.-5.069*p),r:9.90*sz*p}}
 function homeFrame(progress){
  c.setTransform(3,0,0,3,0,0)
  c.drawImage(back,0,0,402,874)
  for(let [i,[name,cap]] of icones.entries()){
    let x=58.5+i%4*95,y=109+101*Math.floor(i/4)
    icon(c,name,x,y,name==='iconeCartao'?1-.18*progress:1,cap)
  }
  rect(12,756,378,97,42,'#ddeeff42')
  ;['phone','safari','chat','music'].forEach((k,i)=>icon(c,k,65+91*i,804))
  rect(156,684,90,30,20,'#dae7ff40');txt('Buscar',207,704,12,'white','center');dot(173,698,4);c.strokeStyle='white';c.lineWidth=1;c.stroke();line('M176 701l3 3','#fff',1.3)
 }
 return {draw,texture,icon:iconCenter,front:new T.CanvasTexture(faces[0]),ic,homeFrame,status,c,canvas,back}
}
function mixColor(a){const x=Math.round(89+a*160);return 'rgb('+x+','+x+','+x+')'}
