import {createRequire} from 'node:module'
import {spawn,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {existsSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {compilar} from './compilar.mjs'

const pasta=dirname(fileURLToPath(import.meta.url))
const [nome='meu-cartao.mp4',a='0',b='1980',w='1280',m='1',...extra]=process.argv.slice(2)
const [inicio,fim,largura,amostras]=[a,b,w,m].map(Number)
const filme=join(pasta,'LABS-Rasante.mp4')

function exposicao(q){
  const rapido=(q>52&&q<223)||(q>246&&q<354)||(q>415&&q<485)||(q>509&&q<586)||(q>614&&q<685)||(q>927&&q<1116)||(q>=1234&&q<1326)
  const voo=q>=920&&q<=1438, final=(q>=1440&&q<=1635)||(q>=1680&&q<1872)
  const detalhe=(q>=446&&q<464||q>=491&&q<527||q>=1403&&q<1439)||(q>=1694&&q<1720)
  const lateral=(q>=1064&&q<=1119)||(q>=1185&&q<=1242)
  const angulo=(q>=542&&q<=565||q>=950&&q<=971)?.405:q>=1697&&q<=1730?.47:voo?.57:final?.60:rapido?.62:.51
  const n=amostras===1?1:amostras+(lateral?10:0)+(q>=542&&q<=565?14:q>=1697&&q<=1730?19:q>=1520&&q<=1569?10:detalhe?5:rapido||final||voo?2:0)
  return [q,n,angulo]
}
async function main(){
  if(extra.length||!/^.+\.mp4$/i.test(nome)||![inicio,fim,largura,amostras].every(Number.isInteger)||inicio<0||fim>1980||fim<=inicio||![640,960,1280,1920].includes(largura)||amostras<1||amostras>8)
    throw Error('Use nome.mp4, início e fim em 0–1980, largura 640, 960, 1280 ou 1920 e 1 a 8 amostras.')
  const alvo=resolve(nome)
  if(existsSync(alvo))throw Error('Esse nome já está em uso.')
  if(!existsSync(filme))throw Error('Faltou o filme de referência para os efeitos.')
  if(spawnSync('ffmpeg',['-version'],{stdio:'ignore'}).status!==0)throw Error('FFmpeg não encontrado.')
  const {chromium}=createRequire(import.meta.url)('playwright')
  const html=pathToFileURL(compilar(pasta))
  html.searchParams.set('w',String(largura))
  html.searchParams.set('ms',amostras>1?'4':'2')
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-background-networking','--no-first-run','--mute-audio']})
  let proc
  try{
    const page=await browser.newPage()
    let erro
    page.on('pageerror',e=>erro=e)
    page.on('console',m=>{if(m.type()==='error')erro=Error(m.text().slice(0,650))})
    await page.route(/^https?:/,r=>r.abort())
    await page.goto(html.href)
    if(!(await page.evaluate(()=>window.inicio))||erro)throw erro||Error('WebGL 2 indisponível.')
    const args=['-v','error','-n','-f','image2pipe','-framerate','60','-vcodec','png','-i','pipe:0',
      '-ss',String(inicio/60),'-t',String((fim-inicio)/60),'-i',filme,'-map','0:v:0','-map','1:a:0',
      '-map_metadata','-1','-map_chapters','-1','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p',
      '-c:v','libx264','-threads','4','-crf','15','-preset','fast','-g','60','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
      '-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',alvo]
    proc=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']})
    const saida=once(proc,'close')
    proc.stdin.on('error',e=>{erro=e})
    for(let q=inicio;q<fim;q++){
      const png=await page.evaluate(([q,n,t])=>{
        window.render(q/60,n,t)
        return document.querySelector('canvas').toDataURL('image/png').split(',')[1]
      },exposicao(q))
      if(erro||!png||proc.exitCode!=null)throw erro||Error('Falha no quadro '+q)
      await new Promise((ok,falhou)=>proc.stdin.write(Buffer.from(png,'base64'),e=>e?falhou(e):ok()))
      if((q-inicio)%60===0)console.log((q-inicio+1)+' / '+(fim-inicio))
    }
    proc.stdin.end()
    if((await saida)[0]!==0)throw Error('Falha ao finalizar o MP4.')
    console.log(alvo)
  }finally{if(proc&&proc.exitCode==null)proc.kill();await browser.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
