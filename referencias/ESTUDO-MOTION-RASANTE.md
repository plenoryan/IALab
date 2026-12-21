# Estudo Técnico de Motion — Referência `LABS-Rasante.mp4` (`99phx/cartao-labs`)

Análise técnica dos arquivos reais de referência do projeto [`99phx/cartao-labs`](https://github.com/99phx/cartao-labs) para servir de base matemática e estética no template `editorial-3d` (Etapa 5 do `PROCESSO-IMPLANTACAO.md`).

## 1. Ficha técnica da referência
- **Arquivo:** `.agents/skills/cartao-labs/assets/LABS-Rasante.mp4`
- **Resolução:** `1920 × 1080` (16:9)
- **Taxa de quadros:** `60 fps` (`r_frame_rate=60/1`)
- **Duração / quadros:** `33,0 s` (`1980` quadros de vídeo, `0–1979`)
- **Áudio:** AAC sincronizado ao relógio da animação (`-ss`/`-t` no FFmpeg)

## 2. Mapa de transições e ritmo (extraído de `EDICAO.md` e `render.mjs`)
| Faixa | Tempo | Quadros | Ação principal | Regime de exposição (`exposicao(q)`) |
|---|---|---|---|---|
| 1 | `0,0–5,7 s` | `0–342` | Abertura no metal, leque de cartões, dissolução da frente | Rápido entre `52–223` e `246–354` (obturador `0.62`, `+2` amostras) |
| 2 | `5,7–9,1 s` | `342–546` | Entrada do cartão na tela do celular | Detalhe entre `446–464` e `491–527` (`+5` amostras) |
| 3 | `9,1–16,4 s` | `546–984` | Toques do cursor e pagamento simulado | Curto/agressivo entre `542–565` (`0.405`, `+14`) e `950–971` |
| 4 | `16,4–22,5 s` | `984–1350` | Voo contínuo da seta entre as fachadas | Voo (`0.57`, `+2`) e *pans* laterais `1064–1119` / `1185–1242` (`+10`) |
| 5 | `22,5–26,1 s` | `1350–1566` | Rota toca Lisboa e globo se desfaz | Final (`0.60`), pico `1520–1569` (`+10` amostras) |
| 6 | `26,1–33,0 s` | `1566–1979` | Notificação e assinatura da marca | Detalhe `1697–1730` (`0.47`, `+19` amostras) |

## 3. Mecânicas matemáticas replicadas em `editorial-3d`
1. **B-spline cúbica uniforme (`cena/curva.js` → `politica-brasil-3d/cena/curvas.js`)**
   - Função `spline(input)` com extrapolação de borda `2*a - b` e inversão por busca binária (26 iterações).
   - Garante continuidade **C²** (sem quinas de velocidade nem aceleração) em qualquer vetor multidimensional (`[tempo, posX, posY, posZ, lookX, lookY, lookZ, fov]`).
2. **Smootherstep quíntico e pulso gaussiano (`cena/base.js`)**
   - `ease(u) = u³(10 - 15u + 6u²)` (derivadas primeira e segunda zeradas nas pontas).
   - `gauss(t, c, w) = exp(-((t-c)/w)²)` para acentos sutis de luz e foco.
3. **Remapeamento de tempo quíntico / *speed ramps* (`cena/velocidade.js` → `politica-brasil-3d/cena/velocidade.js`)**
   - Função `relogio(q)` com tabela `nos = [quadro, desvio, velocidadeRelativa]` usando polinômio de Hermite de 5º grau:
     - Acelera levemente nas passagens entre cenas (`velocidadeRelativa > 1.0`).
     - Respira/desacelera nos momentos de leitura (`velocidadeRelativa < 1.0`).
4. **Impulso secundário amortecido (`impulso(t, t0, d)`)**
   - Senoide amortecida exponencialmente para dar *follow-through* orgânico em impactos, entradas de marcos e transições.
5. **Orientação contínua por tangente com inclinação (*roll/bank*, `cena/voo.js` → `politica-brasil-3d/cena/camera.js`)**
   - Derivada numérica da trajetória `pos(t + 0.003) - pos(t - 0.003)` para estimar curvatura lateral e inclinar sutilmente a câmera nas curvas.
6. **Exposição temporal adaptativa (`scripts/render.mjs` → Etapa 9)**
   - Será integrada ao `politica-brasil-3d/render.mjs` na Etapa 9, variando o ângulo de obturador e o número de amostras nas passagens rápidas.

## 4. Próximas aplicações
- **Etapa 6:** registrar estas regras em `.agents/skills/editorial-3d/SKILL.md`.
- **Etapa 9:** conectar `relogio(q)` e `exposicao(q)` no pipeline de render final e substituir *fades* secos por continuidade espacial com profundidade/*depth map*.
