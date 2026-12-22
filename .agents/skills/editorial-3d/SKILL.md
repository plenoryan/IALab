---
name: editorial-3d
description: Cria animações editoriais 3D (Three.js WebGL 2 + Canvas HUD) em 60 fps com logo SVG, paleta editável em cores.json, curvas B-spline C², speed ramps (relogio), câmera com roll tangente, motion blur temporal, estúdio HTML offline e exportação MP4 com Playwright e FFmpeg.
---

# Editorial 3D (IALab)

Skill reutilizável consolidada após o estudo técnico da referência [`LABS-Rasante.mp4`](../../../referencias/ESTUDO-MOTION-RASANTE.md) (`99phx/cartao-labs`) e o processo completo em [`PROCESSO-IMPLANTACAO.md`](../../../PROCESSO-IMPLANTACAO.md).

## 1. Estrutura de pastas e arquivos

- `referencias/` — anúncios de referência, *brand kits* (Pinterest: `brand kit`, `graphic design`, marca admirada), gráficos de velocidade e notas técnicas.
- `prompts/` — briefing, prompt de contexto e histórico de iterações.
- `entregas/` — rascunhos, comparações e MP4 finais.
- Dentro de cada projeto (ex.: `politica-brasil-3d/`):
  - `cena/marca.svg` — emblema vetorial (`viewBox` limpo) exibido na abertura.
  - `cores.json` — paleta editável (`primaria`, `secundaria`, `destaque`, `alerta`, `fundo`, `intensidade`).
  - `cena/dados.js` — textos, números e fontes factuais exibidos na animação.
  - `cena/curvas.js` — `spline(input)` (B-spline cúbica C² com busca binária), `smoother(x)` (quíntico), `gauss(t, c, w)` e easings auxiliares.
  - `cena/velocidade.js` — `relogio(q)` / `tempoRemapeado(t)` (Hermite de 5º grau para *speed ramps*) e `impulso(t, t0, d)` (resposta secundária amortecida).
  - `cena/camera.js` — tabela `eixoCamera` interpolada por `spline()` + inclinação lateral (`roll/bank`) por derivada tangente.
  - `cena/cenas3d.js` — palco Three.js WebGL 2 (globo, monólitos, fitas/tubos, placas translúcidas, partículas e iluminação de estúdio).
  - `cena/hud.js` — tipografia nítida e cards em Canvas 2D sincronizados ao mesmo relógio `t`.
  - `modelo.html` — estúdio interativo offline (seletor de temas, controle de luz e exportação `cores.json`).
  - `compilar.mjs` — gera `estudio.html` 100% offline.
  - `audio.py` — trilha ambiente e SFX de transição (`audio.wav`).
  - `render.mjs` — renderização 60 fps com suporte a múltiplas amostras temporais (*motion blur*).

## 2. Regras técnicas de movimento (padrão Rasante)

1. **Continuidade C² na câmera:** sempre interpolar `[tempo, posX, posY, posZ, lookX, lookY, lookZ, fov]` com `spline()` em `curvas.js`, nunca com trechos lineares ou cortes secos.
2. **Inclinação orgânica (*roll/bank*):** calcular a derivada lateral `velX = (pxB - pxA) / (2 * dt)` e aplicar `roll` sutil limitado (ex.: `±0.045 rad`) para a câmera "entrar" naturalmente nas curvas.
3. **Speed ramps (`velocidade.js`):** mapear quadros de saída para tempo remapeado usando `relogio(q)` com nós `[quadro, desvio, velocidadeRelativa]`:
   - Acelerar suavemente nas passagens entre cenas (`velocidadeRelativa ≈ 1.18–1.28`).
   - Desacelerar nos momentos de leitura/destaque (`velocidadeRelativa ≈ 0.88–0.95`).
   - Garantir monotonicidade estrita (`qr[i] >= qr[i-1]`).
4. **Impulso secundário:** usar `impulso(t, t0, d)` para *follow-through* sutil em entradas de marcos, cliques e impactos.
5. **Motion blur temporal (`exposicao(q)`):** variar amostras e ângulo de obturador (`0.405–0.62`) nas passagens rápidas, *pans* laterais e detalhes — evitar render final inteiro com `amostras = 1` quando houver movimentos rápidos.

## 3. Regras de composição, profundidade e acabamento

- **Hierarquia de profundidade:** manter 3 planos claros (fundo discreto com névoa/grade → objetos 3D iluminados → primeiro plano/HUD limpo).
- **Fundo contido:** o fundo nunca deve competir em contraste com o objeto principal ou com a leitura dos textos.
- **Acabamento de UI e materiais:**
  - Bordas arredondadas consistentes em cards, botões, pílulas e cursores.
  - Efeitos de material sutis (*liquid glass* / transparência física, reflexos metálicos e *rim lights* coloridos).
  - Ícones coesos com o tema (evitar mistura de estilos).
- **Áreas seguras de texto:** todo texto dentro de cards deve usar `wrapText`, sem vazar bordas nem cruzar esferas/objetos 3D em destaque.
- **Sincronismo de áudio/SFX:** alinhar *chimes*, *whooshes* e batidas aos mesmos instantes de transição definidos no mapa de cenas.

## 4. Como criar e validar um novo vídeo

1. Gere uma nova pasta em 1 comando a partir do template (com cor primária opcional):
   ```bash
   node .agents/skills/editorial-3d/scripts/novo-projeto.mjs meu-tema-3d "#ff613d"
   ```
2. Edite `cena/dados.js`, `cena/marca.svg` e `cores.json`.
3. Ajuste os nós de `eixoCamera` em `cena/camera.js` e `nos` em `cena/velocidade.js` se a duração ou o ritmo mudarem.
4. Compile o estúdio offline e gere o áudio:
   ```bash
   node compilar.mjs
   python3 audio.py
   ```
5. Faça um rascunho rápido de verificação e extraia quadros-chave das cenas e transições:
   ```bash
   node render.mjs rascunho.mp4 0 180 60 1
   ffmpeg -y -v error -ss 1.5 -i rascunho.mp4 -frames:v 1 check.png
   ```
6. Após revisar visualmente e corrigir sobreposições/enquadramento, exporte o vídeo final em 60 fps (`libx264`, `yuv420p`, `aac` 48 kHz, `+faststart`):
   ```bash
   node render.mjs final.mp4 0 1800 60 1
   ```
   *(Aumente o último argumento ou use `exposicao(q)` dinâmico para motion blur temporal nas passagens rápidas.)*
7. Valide o arquivo final com `ffprobe`:
   ```bash
   ffprobe -v error -show_entries format=duration,size \
     -show_entries stream=codec_name,codec_type,width,height,r_frame_rate \
     -of default=noprint_wrappers=1 final.mp4
   ```

## 5. Evolução contínua da Skill

A cada novo projeto em cenário diferente (IA, hardware/fones, design de interiores, visualização de dados), salve as novas curvas, paletas e soluções de transição de volta nesta Skill e em `referencias/`.
