import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export function compilar(pasta) {
  const texto=nome=>readFileSync(join(pasta,nome),'utf8')
  const cena=nome=>texto('cena/'+nome)
  const base64=(nome,tipo)=>'data:'+tipo+';base64,'+readFileSync(join(pasta,'cena',nome)).toString('base64')
  const cores=JSON.parse(texto('cores.json'))
  if(!/^#[0-9a-f]{6}$/i.test(cores.cor)||!Number.isFinite(cores.intensidade)||cores.intensidade<0||cores.intensidade>1)
    throw Error('Em cores.json use cor #RRGGBB e intensidade de 0 a 1.')
  const ordem=['lib/three.core.min','lib/three.module.min','lib/SVGLoader','curva','base','velocidade',
    'frase','letreiro','impacto','voo','casco','esteira','rastro','formas','telas','interface','cor',
    'produto','vidro','iphone','fisica','atlantico','estilhacos','pagamento','lente','cursor','bancos',
    'noturna','dupla','ponte','travessia','filme']
  const dados={
    cores,
    licencas:[cena('lib/LICENSE'),cena('inter-LICENSE.txt'),texto('CREDITOS.md')],
    logo:cena('LABS.svg'),mapa:base64('planeta.png','image/png'),
    icones:Object.fromEntries('maps mail tempo books podcast atalhos store imovie music sports'.split(' ')
      .map(id=>[id,base64('icones/'+id+'.jpg','image/jpeg')])),
    modulos:ordem.map(chave=>[chave+'.js',cena(chave+'.js')])
  }
  const html=texto('modelo.html')
    .replace('INTER_LOCAL',()=>base64('inter640.ttf','font/ttf'))
    .replace('DADOS_LOCAIS',()=>JSON.stringify(dados).replaceAll('<','\\u003c'))
  const saida=join(pasta,'estudio.html')
  writeFileSync(saida,html)
  return saida
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log(compilar(dirname(fileURLToPath(import.meta.url))))
}
