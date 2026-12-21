import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {compilar} from './compilar.mjs'

const raiz = path.dirname(fileURLToPath(import.meta.url))
const arquivos = path.join(raiz, '..', 'assets')
const [acao='video', destino, cor, ...extra] = process.argv.slice(2)
function criar() {
  if (acao === 'video' && !destino) {
    const mp4 = path.join(arquivos, 'LABS-Rasante.mp4')
    if (!fs.statSync(mp4).isFile()) throw Error('Vídeo não encontrado')
    console.log(mp4)
    return
  }
  if (acao !== 'criar' || !destino || extra.length) throw Error('Use criar "pasta-nova" e, se quiser, uma cor "#RRGGBB".')
  if (cor !== undefined && !/^#[0-9a-f]{6}$/i.test(cor)) throw Error('Use uma cor hexadecimal com seis dígitos.')
  const copia = path.resolve(destino)
  const base = fs.realpathSync(path.join(raiz, '..'))
  const pai = fs.realpathSync(path.dirname(copia))
  if (pai === base || pai.startsWith(base+path.sep)) throw Error('Escolha uma pasta do seu projeto fora da skill.')
  if (fs.existsSync(copia)) throw Error('A pasta já existe. Escolha um nome novo.')
  fs.mkdirSync(copia)
  const levar=(arquivo, alvo=arquivo)=>fs.copyFileSync(path.join(arquivos,arquivo),path.join(copia,alvo),fs.constants.COPYFILE_EXCL)
  for (const nome of ['compilar.mjs','render.mjs']) fs.copyFileSync(path.join(raiz,nome),path.join(copia,nome),fs.constants.COPYFILE_EXCL)
  fs.cpSync(path.join(arquivos,'cena'),path.join(copia,'cena'),{recursive:true,errorOnExist:true,force:false,
    filter:origem=>!path.basename(origem).startsWith('.')&&!fs.lstatSync(origem).isSymbolicLink()})
  for(const nome of ['EDICAO.md','CREDITOS.md','modelo.html','LABS-Rasante.mp4']) levar(nome)
  fs.writeFileSync(path.join(copia,'cores.json'),JSON.stringify({cor:cor||'#2462ff',intensidade:cor?0.88:0},null,2)+'\n')
  console.log(compilar(copia))
}
try {criar()} catch(e){console.error(e.message);process.exitCode=1}
