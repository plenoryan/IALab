---
name: editorial-3d
description: Cria animações editoriais 3D (Three.js WebGL 2 + Canvas HUD) em 60 fps com logo SVG, paleta editável em cores.json, estúdio HTML interativo e exportação MP4 com Playwright e FFmpeg.
---

# Editorial 3D (IALab)

Skill reutilizável criada seguindo o fluxo completo de motion design com IA: identidade vetorial (`SVG`), paleta editável (`cores.json`), palco 3D modular (`cena/`), estúdio offline (`estudio.html`) e renderização 60 fps com suporte a *motion blur* temporal.

## Estrutura do projeto

- `cena/marca.svg` — Emblema vetorial exibido na abertura.
- `cores.json` — Paleta (`primaria`, `secundaria`, `destaque`, `alerta`, `fundo`, `intensidade`).
- `cena/dados.js` — Conteúdo, textos, números e fontes exibidos no vídeo.
- `cena/curvas.js` — Funções de easing e interpolação de keyframes.
- `cena/camera.js` — Tabela `eixoCamera` ligando instante, posição, alvo e FOV.
- `cena/cenas3d.js` — Objetos Three.js WebGL 2 (globo, monólitos 3D, fitas/curvas, placas de vidro, partículas e iluminação de estúdio).
- `cena/hud.js` — Tipografia nítida e cards em Canvas 2D sincronizados ao mesmo relógio `t`.
- `modelo.html` — Estúdio interativo com seletor de temas, controle de luz e exportação `cores.json`.
- `compilar.mjs` — Gera `estudio.html` 100% offline (embutindo Three.js, fonte Inter, SVG e módulos).
- `audio.py` — Sintetiza trilha ambiente e marcações de transição (`audio.wav`).
- `render.mjs` — Exporta MP4 H.264 + AAC em 60 fps via Playwright + Chrome + FFmpeg.

## Como gerar um novo vídeo

1. Copie `politica-brasil-3d/` para uma nova pasta (ex.: `meu-tema-3d/`).
2. Edite `cena/dados.js`, `cena/marca.svg` e `cores.json`.
3. Se quiser mudar a direção de câmera, ajuste os keyframes de `eixoCamera` em `cena/camera.js`.
4. Compile o estúdio interativo:
   ```bash
   node compilar.mjs
   ```
5. Gere o áudio e renderize um teste rápido antes do render completo:
   ```bash
   python3 audio.py
   node render.mjs teste.mp4 0 120 60 1
   ```
6. Renderize o vídeo final (30 s a 60 fps = 1800 quadros; use `2` ou mais no último argumento para *motion blur* temporal):
   ```bash
   node render.mjs final.mp4 0 1800 60 1
   ```
