import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function compilar(pasta) {
  const texto = nome => readFileSync(join(pasta, nome), 'utf8');
  const cena = nome => texto('cena/' + nome);
  const dataUrl = (nome, tipo) =>
    'data:' + tipo + ';base64,' + readFileSync(join(pasta, 'cena', nome)).toString('base64');

  const cores = JSON.parse(texto('cores.json'));
  const ordem = [
    'lib/three.core.min',
    'lib/three.module.min',
    'curvas',
    'velocidade',
    'dados',
    'camera',
    'cenas3d',
    'hud',
  ];

  const dados = {
    cores,
    logoDataUrl: dataUrl('marca.svg', 'image/svg+xml'),
    modulos: ordem.map(k => [k + '.js', cena(k + '.js')]),
  };

  const html = texto('modelo.html')
    .replace('INTER_LOCAL', () => dataUrl('inter640.ttf', 'font/ttf'))
    .replace('__DADOS_LOCAIS__', () => JSON.stringify(dados).replaceAll('<', '\\u003c'));

  const saida = join(pasta, 'estudio.html');
  writeFileSync(saida, html);
  return saida;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(compilar(dirname(fileURLToPath(import.meta.url))));
}
