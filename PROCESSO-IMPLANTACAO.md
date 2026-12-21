# Processo de Implantação — Motion Design com IA (Baseado no Vídeo LABS)

Guia operacional derivado dos capítulos oficiais do vídeo *"Learn MOTION DESIGN 100% With AI (Without Knowing How to Edit)"* (`@canal-labs` · `https://youtu.be/pS4MKPPiaUI`) e da engenharia real do repositório de referência [`99phx/cartao-labs`](https://github.com/99phx/cartao-labs).

> **Objetivo:** sair do zero até uma linha de produção reutilizável que gera vídeos animados 3D/2D em 60 fps com identidade própria, câmera fluida, *motion blur* temporal e Skill versionada no GitHub.

---

## Visão geral das etapas

| Fase | Etapa | Capítulo do vídeo | Entrega principal | Critério de aceite |
|---|---|---|---|---|
| 1 | Ambiente e repositório | `00:16` | Repo + `.agents/environment.json` + ferramentas | `node`, `chrome`, `ffmpeg` e `playwright` operacionais |
| 2 | Marca e briefing | `00:39` | Briefing curto do anúncio/vídeo | Tema, público, duração e arco narrativo definidos |
| 3 | Identidade visual (SVG + cores) | `01:39` | `cena/marca.svg` + `cores.json` | Vetor limpo, paleta enxuta e contraste legível |
| 4 | Roteiro em cenas | `02:35` | `EDICAO.md` (mapa temporal) | Cada cena com início/fim em segundos, ação e módulo |
| 5 | Estudo técnico de motion | `03:25` | `MOTION.md` / notas de referência | Curvas, *speed ramps*, transições e câmera documentados |
| 6 | Skill reutilizável | `04:14` | `.agents/skills/<nome>/SKILL.md` | Regras técnicas + comandos + estrutura prontos para reuso |
| 7 | Primeira versão compilável | `04:33` | `cena/*.js` + `compilar.mjs` + `estudio.html` | Prévia abre offline sem erros no console WebGL 2 |
| 8 | Revisão crítica e correções | `05:15` | Relatório visual + ajustes no código | Zero texto cortado/sobreposto; enquadramento validado |
| 9 | Suavização e render 60 fps | `06:18` | `render.mjs` com `exposicao(q)` + MP4 final | 60 fps, *motion blur* dinâmico, H.264 `yuv420p` + áudio AAC |
| 10 | Entrega e reuso | `07:59` | MP4 + HTML editável + push no GitHub | `ffprobe` validado e nova variação reproduzível pela Skill |

---

## Detalhamento passo a passo

### Etapa 1 — Preparar ambiente e projeto (`00:16`)
**Exige:**
- Repositório Git configurado (aqui: `plenoryan/IALab`).
- Node.js 20+, Google Chrome com WebGL 2, FFmpeg com `libx264`/`aac` e pacote `playwright`.
- Automação de ambiente em `.agents/environment.json` para novas máquinas/sessões.

**Validação:**
```bash
node -v
google-chrome --version
ffmpeg -version | head -n 1
```

**Critério de aceite:** render de teste de 2 quadros (`h264` + `aac`) concluído sem erros de WebGL 2.

---

### Etapa 2 — Definir marca, produto e narrativa (`00:39`)
**Exige:**
- Objetivo claro do vídeo (o que o espectador precisa entender em 15–35 s).
- Tom editorial/comercial (ex.: institucional, tecnológico, comparativo).
- Fontes factuais definidas quando o vídeo exibir dados ou números.

**Saída:** resumo de 5 a 10 linhas com título, subtítulo, duração total e mensagem de fechamento.

---

### Etapa 3 — Criar logo vetorial e paleta (`01:39`)
**Exige:**
- Emblema/logo em **SVG** (`cena/marca.svg`) com `viewBox` limpo e traços legíveis em fundo escuro/claro.
- Arquivo **`cores.json`** com hexadecimais de 6 dígitos (`primaria`, `secundaria`, `destaque`, `alerta`, `fundo`, `intensidade`).
- Suporte a troca rápida de tema e exportação JSON dentro do `estudio.html`.

**Critério de aceite:** logo nítido em qualquer escala e contraste confortável em todas as combinações de tema.

---

### Etapa 4 — Transformar a ideia em cenas (`02:35`)
**Exige:**
- Tabela temporal exata (`0` até `DURACAO * 60 - 1` quadros) no formato de `EDICAO.md`:

| Tempo | Quadros (60 fps) | O que acontece | Transição | Módulo responsável |
|---|---|---|---|---|
| `0,0–X,X s` | `0–...` | Abertura / gancho visual | Ex.: aproximação no objeto central | `cena/...` |

- Cada cena deve ter **uma função visual clara** e ligar-se fisicamente à próxima.

---

### Etapa 5 — Estudar o motion de referências reais (`03:25`)
**Exige:**
- Dissecação de um filme de referência (ex.: `LABS-Rasante.mp4` ou outro comercial) antes de animar a versão definitiva.
- Padrões técnicos reais identificados no código de `99phx/cartao-labs`:
  - **Splines cúbicas uniformes (`cena/curva.js`)**: função `spline(input)` com inversão por busca binária (26 iterações) para interpolar posições, alturas e rotações sem quinas.
  - **Remapeamento de tempo quíntico (`cena/velocidade.js`)**: função `relogio(q)` com tabela `nos = [quadro, desvio, velocidadeRelativa]` usando polinômio de Hermite de 5º grau para criar *speed ramps* orgânicos (aceleração nas passagens, respiro nos destaques).
  - **Impulso secundário (`impulso(t, t0, d)`)**: senoide amortecida exponencialmente para dar peso/elástica sutil em impactos e cliques.
  - **Orientação contínua por tangente (`cena/voo.js`)**: vetor frontal `F = pontaRua(t+0.003) - pontaRua(t-0.003)`, gerando base ortonormal (`Matrix4.makeBasis`) com inclinação axial (*roll/bank*) automática nas curvas.
  - **Exposição adaptativa (`scripts/render.mjs`)**: função `exposicao(q)` que aumenta dinamicamente amostras e ângulo de obturador (`0.405`–`0.62`) em movimentos rápidos, *pans* laterais e detalhes.

**Saída:** documento técnico curto listando tempos de corte, curvas, *speed ramps* e regras de câmera que serão aplicadas.

---

### Etapa 6 — Salvar o estilo em uma Skill (`04:14`)
**Exige:**
- Pasta `.agents/skills/<nome-da-skill>/` contendo:
  - `SKILL.md` com frontmatter YAML (`name`, `description`), regras visuais/técnicas da Etapa 5, estrutura de arquivos e comandos exatos de compilação e render.
  - Scripts ou templates necessários para gerar uma nova cópia em 1 comando.

**Critério de aceite:** outra conversa ou agente consegue gerar uma variação coerente lendo apenas a Skill.

---

### Etapa 7 — Gerar a primeira versão (`04:33`)
**Exige:**
- Separação modular em `cena/` (curvas, câmera, palco 3D, dados, HUD).
- `compilar.mjs` gerando um **`estudio.html` 100% offline** (embutindo Three.js, fonte local, SVG e módulos).
- Render de rascunho de um trecho curto para testar tempo de quadro e ausência de erros.

**Comandos típicos:**
```bash
node compilar.mjs
python3 audio.py
node render.mjs rascunho.mp4 0 120 60 1
```

---

### Etapa 8 — Revisar e corrigir a primeira animação (`05:15`)
**Exige:**
- Extração de quadros-chave em todas as cenas e nas transições rápidas com `ffmpeg`:
  ```bash
  ffmpeg -y -v error -ss <tempo> -i rascunho.mp4 -frames:v 1 check.png
  ```
- Checklist de inspeção visual:
  - [ ] Algum texto vaza do card ou encosta na borda?
  - [ ] Algum objeto 3D atravessa título/subtítulo?
  - [ ] O contador de capítulos e legendas estão sincronizados?
  - [ ] Há contraste suficiente em todos os fundos e temas?
  - [ ] As transições entre cenas parecem contínuas ou parecem "slides"?

**Critério de aceite:** todos os defeitos encontrados corrigidos no código e re-inspecionados.

---

### Etapa 9 — Suavizar movimentos e exportar o vídeo final (`06:18`)
**Exige:**
- Aplicar `spline()`, `relogio(q)` (ou curvas equivalentes de *speed ramp*) e continuidade real de câmera entre cenas.
- Habilitar **múltiplas amostras temporais (*motion blur*)** nos trechos rápidos via `exposicao(q)` no `render.mjs`.
- Exportar com perfil compatível e rápido para web:
  - Codec vídeo: `libx264`, `-pix_fmt yuv420p`, `60 fps`, `-movflags +faststart`.
  - Codec áudio: `aac`, `48000 Hz`, `192k–256k`.

**Validação técnica:**
```bash
ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=codec_name,codec_type,width,height,r_frame_rate \
  -of default=noprint_wrappers=1 video-final.mp4
```

---

### Etapa 10 — Entregar e reutilizar (`07:59`)
**Exige:**
- Arquivo MP4 final conferido (duração exata, áudio sincronizado, primeiro e último quadros limpos).
- `estudio.html` interativo pronto para testar variações de cor/luz.
- Código-fonte, `SKILL.md`, `cores.json` e `.agents/environment.json` versionados no GitHub (com `*.mp4` de saída, `*.wav` e bundles gerados listados no `.gitignore`).

---

## Status atual no repositório `IALab`

- **Concluído:**
  - Etapa 1 (`00:16`): ambiente + `.agents/environment.json` + FFmpeg + Playwright + Chrome.
  - Etapa 2 (`00:39`): briefing e fontes verificadas de `politica-brasil`.
  - Etapa 3 (`01:39`): `marca.svg` + `cores.json` + seletor de temas no `estudio.html`.
  - Etapa 4 (`02:35`): estrutura modular em 6 cenas (`0–30 s`).
  - Etapa 7 (`04:33`): `politica-brasil-3d/` compilável offline (`estudio.html`).
  - Etapa 8 (`05:15`): inspeção visual dos 6 quadros e correção de texto/enquadramento/contador.
  - Etapa 10 (`07:59`): código, Skills e ambiente enviados para `plenoryan/IALab`.
- **Pendente para atingir 100% do padrão técnico de `LABS-Rasante.mp4`:**
  - Etapa 5 (`03:25`): incorporar `spline()` (`curva.js`), `relogio(q)` (`velocidade.js`) e orientação por tangente (`voo.js`) no template `editorial-3d`.
  - Etapa 6 (`04:14`): atualizar `.agents/skills/editorial-3d/SKILL.md` com essas regras técnicas de movimento e obturador.
  - Etapa 9 (`06:18`): substituir *fades* de HUD por transições espaciais contínuas de câmera 3D e renderizar com `exposicao(q)` (múltiplas amostras de *motion blur* nas passagens rápidas, não apenas `amostras = 1`).
