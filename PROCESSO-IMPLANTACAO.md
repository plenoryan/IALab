# Processo de Implantação — Motion Design com IA (Baseado no Vídeo LABS)

Guia operacional atualizado com a transcrição do vídeo *"Learn MOTION DESIGN 100% With AI (Without Knowing How to Edit)"* (`@canal-labs` · `https://youtu.be/pS4MKPPiaUI`) e a engenharia real do repositório de referência [`99phx/cartao-labs`](https://github.com/99phx/cartao-labs).

> **Objetivo:** sair do zero até uma linha de produção reutilizável que gera vídeos animados 3D/2D em 60 fps com *brand kit* próprio, câmera fluida, gráfico de velocidade, *motion blur* temporal e Skill versionada no GitHub.

---

## Estrutura de pastas recomendada (`0:39–1:38`)

Organize o projeto com subpastas dedicadas antes de gerar a primeira cena:

```text
IALab/
├── referencias/         # Anúncios, frames de estudo, brand kits e gráficos de velocidade
├── prompts/             # Prompts usados em cada etapa (briefing, cenas, correções, polimento)
├── entregas/            # Versões exportadas, previews e comparações antes/depois
├── .agents/
│   ├── environment.json # Instalação automática de FFmpeg e Playwright
│   └── skills/          # Skills reutilizáveis com estilos e regras técnicas
└── <projeto-3d>/        # Código modular da animação (cena/, cores.json, compilar.mjs, render.mjs)
```

---

## Visão geral das etapas

| Fase | Etapa | Trecho do vídeo | Entrega principal | Critério de aceite |
|---|---|---|---|---|
| 1 | Ambiente e estrutura de pastas | `0:16–1:38` | Repo + `referencias/`, `prompts/`, `entregas/` + ferramentas | `node`, `chrome`, `ffmpeg` e `playwright` operacionais |
| 2 | Marca, mensagem e público | `0:39–1:38` | Briefing curto do anúncio/vídeo | Produto, mensagem central, público e tom definidos |
| 3 | Logo, paleta e *brand kit* | `1:39–2:35` | `cena/marca.svg` + `cores.json` + *brand kit* | Referências visuais reunidas, vetor limpo e contraste legível |
| 4 | História e storyboard | `2:35–3:24` | Mapa começo/meio/fim (`EDICAO.md`) | Cada cena com tempo, ação, transição e módulo |
| 5 | Estudo quadro a quadro de referências | `3:25–4:13` | Análise de movimento, velocidade, cores e transições | Padrões de câmera, *speed ramps* e transições documentados |
| 6 | Skill reutilizável | `4:14–4:32` | `.agents/skills/<nome>/SKILL.md` | Regras técnicas + comandos + estilo prontos para reuso |
| 7 | Primeira versão do comercial | `4:33–5:14` | `cena/*.js` + `compilar.mjs` + `estudio.html` | Prévia abre offline sem erros no console WebGL 2 |
| 8 | Revisão visual e micro-polimentos | `5:15–6:17` | Lista de ajustes + correções de acabamento | Ícones, bordas, materiais (*glass*/holográfico) e texto revisados |
| 9 | Fluidez, gráfico de velocidade, *depth map* e áudio | `6:18–7:58` | Curvas refinadas + `exposicao(q)` + SFX sincronizados | Fundo/transições contínuos, 60 fps, *motion blur* e áudio AAC |
| 10 | Reutilização e evolução da Skill | `7:59–9:50` | MP4 final + novos testes em temas variados | Skill testada e enriquecida com novos estilos |

---

## Detalhamento passo a passo

### Etapa 1 — Preparar ambiente e organizar pastas (`0:16–1:38`)
**Exige:**
- Repositório Git vinculado à pasta local (aqui: `plenoryan/IALab`).
- Subpastas `referencias/`, `prompts/` e `entregas/` criadas logo no início.
- Node.js 20+, Google Chrome com WebGL 2, FFmpeg com `libx264`/`aac` e pacote `playwright`.
- Automação de ambiente em `.agents/environment.json`.

**Validação:**
```bash
node -v
google-chrome --version
ffmpeg -version | head -n 1
```

**Critério de aceite:** render de teste de 2 quadros (`h264` + `aac`) concluído sem erros de WebGL 2.

---

### Etapa 2 — Definir marca, produto e mensagem (`0:39–1:38`)
**Exige:**
- Definição clara do produto/tema, público-alvo e tom de comunicação.
- Mensagem principal que o espectador precisa entender em 15–35 s.
- Fontes factuais definidas quando o vídeo apresentar dados ou comparações.
- Prompt inicial de contexto (base do vídeo):
  > *"Você será um profissional de motion design para criar anúncios para redes sociais. O nome da marca é `<MARCA>`. Organize o projeto inteiro criando subpastas para separar referências, prompts e entregas."*

**Saída:** briefing salvo em `prompts/` com título, subtítulo, duração e objetivo de fechamento.

---

### Etapa 3 — Logo, identidade visual e *brand kit* (`1:39–2:35`)
**Exige:**
- Inspirações visuais salvas em `referencias/` buscando no Pinterest pelas **3 palavras-chave**: `brand kit`, `graphic design` e o nome de uma marca admirada (ex.: *Revolut*).
- Logo/emblema em **SVG** (`cena/marca.svg`) com `viewBox` limpo.
- Paleta editável em **`cores.json`** com hexadecimais de 6 dígitos (`primaria`, `secundaria`, `destaque`, `alerta`, `fundo`, `intensidade`).
- *Brand kit* consistente (tipografia, pesos, bordas arredondadas, estilo de ícones e materiais).

**Critério de aceite:** logo nítido em qualquer escala e contraste confortável em todos os temas.

---

### Etapa 4 — Planejar história e storyboard (`2:35–3:24`)
**Exige:**
- Estrutura clara de **começo, meio e fim**, definindo **o que se transforma no quê** em cada transição (ex.: baralho de cartões → celular enviando dinheiro → globo → logo).
- Tabela temporal exata (`0` até `DURACAO * 60 - 1` quadros) no formato de `EDICAO.md`:

| Tempo | Quadros (60 fps) | Ato / Cena | O que acontece | Transição para a próxima | Módulo |
|---|---|---|---|---|---|
| `0,0–X,X s` | `0–...` | Começo | Abertura / gancho visual | Ex.: aproximação no objeto central | `cena/...` |

**Critério de aceite:** todas as cenas conectadas por continuidade visual, sem cortes aleatórios.

---

### Etapa 5 — Estudar referências quadro a quadro (`3:25–4:13`)
**Exige:**
- Reunir anúncios de concorrentes/nicho no Pinterest (ex.: *Coinbase*, *Polymarket*, `LABS-Rasante.mp4`) em `referencias/`.
- Analisar **quadro a quadro**: velocidade, cores, transições e como uma cena se conecta à próxima.
- **Registrar tudo e tentar recriar as referências** antes de transformar em Skill.
- Padrões técnicos reais identificados no código de `99phx/cartao-labs`:
  - **Splines cúbicas uniformes (`cena/curva.js`)**: função `spline(input)` com inversão por busca binária (26 iterações) para interpolar posições, alturas e rotações sem quinas.
  - **Remapeamento de tempo quíntico (`cena/velocidade.js`)**: função `relogio(q)` com tabela `nos = [quadro, desvio, velocidadeRelativa]` (Hermite de 5º grau) para criar *speed ramps* orgânicos.
  - **Impulso secundário (`impulso(t, t0, d)`)**: senoide amortecida exponencialmente para dar peso/elástica sutil em impactos e cliques.
  - **Orientação contínua por tangente (`cena/voo.js`)**: vetor frontal `F = pontaRua(t+0.003) - pontaRua(t-0.003)`, gerando base ortonormal (`Matrix4.makeBasis`) com inclinação (*roll/bank*) automática nas curvas.
  - **Exposição adaptativa (`scripts/render.mjs`)**: função `exposicao(q)` ajustando amostras e ângulo de obturador (`0.405`–`0.62`) nos trechos rápidos.

**Saída:** notas técnicas e trechos de referência salvos em `referencias/`.

---

### Etapa 6 — Salvar o estilo em uma Skill (`4:14–4:32`)
**Exige:**
- Criar `.agents/skills/<nome-da-skill>/SKILL.md` **após** replicar e ajustar as referências da Etapa 5, contendo:
  - Frontmatter YAML (`name`, `description`).
  - Regras técnicas de movimento, curvas, profundidade, cores e acabamento (a IA pode pesquisar e descrever estilos técnicos para preencher a Skill).
  - Estrutura de arquivos e comandos exatos de compilação e render.

**Critério de aceite:** acionar a Skill (`$nome` no Codex / `/nome` no Claude) gera uma animação coerente sem reexplicar o estilo.

---

### Etapa 7 — Gerar a primeira versão (`4:33–5:14`)
**Exige:**
- Acionar a Skill com as cenas/frames principais definidos e pedir para a IA **criar a transformação entre as cenas** coerente com o propósito da marca.
- `compilar.mjs` gerando um **`estudio.html` 100% offline** (embutindo Three.js, fonte local, SVG e módulos).
- Render de rascunho de um trecho curto salvo em `entregas/`.

**Comandos típicos:**
```bash
node compilar.mjs
python3 audio.py
node render.mjs rascunho.mp4 0 120 60 1
```

---

### Etapa 8 — Revisão visual e micro-polimentos (`5:15–6:17`)
**Exige:**
- Extrair quadros-chave em todas as cenas e nas transições rápidas com `ffmpeg`:
  ```bash
  ffmpeg -y -v error -ss <tempo> -i rascunho.mp4 -frames:v 1 check.png
  ```
- Checklist de acabamento (baseado nas rodadas reais do vídeo):
  - [ ] Ícones consistentes (ex.: estilo Apple quando o contexto for UI mobile)?
  - [ ] Cursor, cards e botões com bordas arredondadas e proporções limpas?
  - [ ] Efeitos de material realistas (ex.: *liquid glass* na notificação, reflexo holográfico/arco-íris)?
  - [ ] Fundo discreto (sem brigar visualmente com o objeto principal)?
  - [ ] Algum texto vaza do card, encosta na borda ou cruza um objeto 3D?
  - [ ] Contraste, ritmo (não ficar lento demais) e contador de capítulos corretos?

**Critério de aceite:** todos os defeitos listados corrigidos e verificados em novos quadros extraídos.

---

### Etapa 9 — Refinar fluidez, gráfico de velocidade, *depth map* e áudio (`6:18–7:58`)
**Exige:**
- **Gráfico de velocidade como referência**: enviar link/screenshot de curva de velocidade para ajustar aceleração/desaceleração (`spline()` / `relogio(q)`) e manter fundo e transições **contínuos** (sem "troca de slides").
- **Depth map e desfoque realista (*blur*)**: diferenciar claramente o que está na frente e no fundo para melhorar profundidade e *blur* durante o movimento.
- **Iteração real (~12 rodadas nos vídeos de referência)**: apontar cada movimento ou ícone fora do lugar e adaptar com referências pontuais até atingir o nível desejado.
- **Motion blur temporal (`exposicao(q)`)**: aumentar o número de amostras por quadro e o ângulo de obturador nos trechos rápidos, *pans* laterais e cortes.
- **Áudio e SFX sincronizados**: alinhar trilha, batidas, *whooshes* e impactos ao relógio da animação e aos cortes de cena (no `cartao-labs`, o áudio de referência é cortado com `-ss`/`-t` no FFmpeg).

**Exportação e validação:**
```bash
ffprobe -v error -show_entries format=duration,size \
  -show_entries stream=codec_name,codec_type,width,height,r_frame_rate \
  -of default=noprint_wrappers=1 video-final.mp4
```
- Vídeo: `libx264`, `-pix_fmt yuv420p`, `60 fps`, `-movflags +faststart`.
- Áudio: `aac`, `48000 Hz`, `192k–256k`.

---

### Etapa 10 — Reutilizar e enriquecer a Skill (`7:59–9:50`)
**Exige:**
- Recriar vídeos em cenários variados (ex.: IA, fones, design de interiores, dados) para expandir a Skill além das poucas referências iniciais.
- Salvar todos os novos padrões técnicos e estilos descobertos de volta na Skill.
- Manter código-fonte, `SKILL.md`, `cores.json`, `referencias/`, `prompts/` e `.agents/environment.json` versionados no GitHub.

---

## Status atual no repositório `IALab`

- **Concluído:**
  - Estrutura de pastas `referencias/`, `prompts/` e `entregas/` criada.
  - Etapa 1 (`0:16–1:38`): ambiente + `.agents/environment.json` + FFmpeg + Playwright + Chrome.
  - Etapa 2 (`0:39–1:38`): briefing e fontes verificadas de `politica-brasil`.
  - Etapa 3 (`1:39–2:35`): `marca.svg` + `cores.json` + seletor de temas no `estudio.html`.
  - Etapa 4 (`2:35–3:24`): estrutura modular em 6 cenas (`0–30 s`).
  - Etapa 5 (`3:25–4:13`): estudo técnico salvo em `referencias/ESTUDO-MOTION-RASANTE.md` e módulos reais implementados e validados (`curvas.js` com `spline()`/`smoother()`/`gauss()`, `velocidade.js` com `relogio(q)`/`impulso()` e `camera.js` com B-spline C² e `roll` tangente).
  - Etapa 6 (`4:14–4:32`): `.agents/skills/editorial-3d/SKILL.md` atualizado com todas as regras técnicas de movimento, *speed ramps*, profundidade, acabamento, *motion blur* e fluxo completo de validação.
  - Etapa 7 (`4:33–5:14`): `politica-brasil-3d/` compilável offline (`estudio.html`).
  - Etapa 8 (`5:15–6:17`): inspeção visual dos 6 quadros e correção de texto/enquadramento/contador.
  - Etapa 9 (`6:18–7:58`): `velocidade.js` integrado ao compilador/estúdio (`tempoRemapeado`), `roll` tangente da câmera, névoa/FOV/escala reativos à velocidade e `exposicao(q)` adaptativo (`n=4, obt=0.58` nas transições) renderizando `politica-brasil-3d-v2.mp4` em 60 fps.
  - Etapa 10 (`7:59–9:50`): gerador de 1 comando (`.agents/skills/editorial-3d/scripts/novo-projeto.mjs`), template de prompt (`prompts/TEMPLATE-NOVO-VIDEO.md`) e segundo projeto de reuso (`ia-hardware-3d/` — *AURA Audio*, paleta *Coral Studio*) validados com render de teste em 60 fps.

> **Status geral:** Etapas **1 a 10 concluídas**. O repositório está pronto para criar novos vídeos 3D apenas trocando `dados.js`, `marca.svg` e `cores.json` (e evoluindo a Skill a cada novo cenário).
