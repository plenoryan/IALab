import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raizRepo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const templateDir = path.join(raizRepo, 'politica-brasil-3d');
const [nome, corPrimaria] = process.argv.slice(2);

if (!nome) {
  console.error('Uso: node .agents/skills/editorial-3d/scripts/novo-projeto.mjs <nome-da-pasta> ["#RRGGBB"]');
  process.exit(1);
}
if (corPrimaria && !/^#[0-9a-f]{6}$/i.test(corPrimaria)) {
  console.error('Use uma cor hexadecimal com 6 dígitos, ex.: "#ff613d".');
  process.exit(1);
}

const destino = path.resolve(raizRepo, nome);
if (fs.existsSync(destino)) {
  console.error(`A pasta já existe: ${destino}`);
  process.exit(1);
}

fs.cpSync(templateDir, destino, {
  recursive: true,
  filter: src => {
    const base = path.basename(src);
    return !base.endsWith('.mp4') && !base.endsWith('.wav') && base !== 'estudio.html' && !base.startsWith('.');
  },
});

if (corPrimaria) {
  const coresPath = path.join(destino, 'cores.json');
  const cores = JSON.parse(fs.readFileSync(coresPath, 'utf8'));
  cores.tema = `Custom ${nome}`;
  cores.primaria = corPrimaria;
  fs.writeFileSync(coresPath, JSON.stringify(cores, null, 2) + '\n');
}

console.log(`Projeto criado em: ${destino}`);
console.log(`Próximos passos:\n  cd ${nome}\n  node compilar.mjs\n  python3 audio.py\n  node render.mjs preview.mp4 0 300 60 1`);
