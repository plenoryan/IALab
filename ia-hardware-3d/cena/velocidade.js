// Remapeamento de tempo quíntico (speed ramps) e impulso secundário amortecido.
// Adaptado de cartao-labs/assets/cena/velocidade.js para 30 s @ 60 fps (1800 quadros).
export const TOTAL_QUADROS = 1800;

// [quadro de saída, desvio em quadros, velocidade relativa]
// Acelera suavemente nas passagens entre cenas e respira nos momentos de leitura.
export const nos = [
  [0,     0.0, 1.18],
  [90,    0.0, 0.94],
  [230,   0.0, 0.92],
  [270,   2.4, 1.26], // transição Cena 1 → Cena 2
  [330,   0.0, 0.92],
  [540,   0.0, 0.90],
  [600,   2.8, 1.28], // transição Cena 2 → Cena 3
  [660,   0.0, 0.95],
  [785,  -1.8, 0.88], // respiro no pico Jun/1994
  [880,   0.0, 0.94],
  [930,   2.6, 1.26], // transição Cena 3 → Cena 4
  [995,   0.0, 0.92],
  [1210,  0.0, 0.90],
  [1260,  2.5, 1.24], // transição Cena 4 → Cena 5
  [1325,  0.0, 0.94],
  [1515,  0.0, 0.92],
  [1560,  2.2, 1.20], // transição Cena 5 → Cena 6
  [1640,  0.0, 0.92],
  [1800,  0.0, 0.96],
];

// Retorna [quadroRemapeado, velocidadeInstantanea] via polinômio de Hermite de 5º grau.
export function relogio(q) {
  if (q <= 0) return [0, nos[0][2]];
  if (q >= TOTAL_QUADROS) return [TOTAL_QUADROS, nos.at(-1)[2]];
  let l = 0, r = nos.length - 1;
  while (r - l > 1) {
    const i = (l + r) >> 1;
    if (nos[i][0] <= q) l = i;
    else r = i;
  }
  const [a, ia, va] = nos[l];
  const [b, ib, vb] = nos[r];
  const h = b - a;
  const u = (q - a) / h;
  const p = (ib - ia) / h + 1;
  const c = 10 * p - 6 * va - 4 * vb;
  const d = -15 * p + 8 * va + 7 * vb;
  const e = 6 * p - 3 * (va + vb);
  return [
    a + ia + h * u * (va + u * u * (c + u * (d + u * e))),
    va + u * u * (3 * c + u * (4 * d + 5 * u * e)),
  ];
}

// Converte tempo em segundos para tempo remapeado com speed ramps.
export function tempoRemapeado(t, fps = 60) {
  const [qr, vel] = relogio(t * fps);
  return [Math.max(0, Math.min(TOTAL_QUADROS / fps, qr / fps)), vel];
}

// Impulso secundário amortecido exponencialmente (follow-through de impacto/entrada).
export function impulso(t, t0, d = 0.28) {
  const u = (t - t0) / d;
  if (u <= 0 || u > 2) return 0;
  const s = Math.sin(Math.PI * u * 2);
  const e = Math.exp(-4.05 * u);
  return s * e * 2.43 * (1 - Math.exp(-u * 27)) * (u < 1.5 ? 1 : (1 - (u - 1.5) * 2) ** 2);
}
