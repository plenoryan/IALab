import { spline, clamp } from './curvas.js';

// Direção de câmera contínua em B-spline cúbica (continuidade C²),
// espelhando o padrão eixo[] + derivada tangente de cartao-labs/assets/cena/voo.js.
// [tempo, posX, posY, posZ, lookX, lookY, lookZ, fov]
export const eixoCamera = [
  [0.0,   0.0,  2.2, 13.0,   0.0,  0.4,  0.0, 44],
  [2.2,   1.4,  1.6, 10.6,   0.0,  0.3,  0.0, 42],
  [4.5,   3.0,  2.0,  9.5,   0.0,  0.2,  0.0, 45],
  // Cena 2: Monólitos comparativos (1960 vs 2025)
  [5.4,  -1.8,  2.4,  9.8,  -0.3,  0.8,  0.0, 43],
  [8.6,   2.2,  2.0,  9.2,   0.4,  0.9,  0.0, 42],
  [10.0,  3.2,  2.8,  9.8,   0.0,  0.6,  0.0, 46],
  // Cena 3: Fita 3D da hiperinflação → Plano Real
  [10.8, -4.6,  2.8, 10.2,  -1.2,  0.9,  0.0, 45],
  [13.0,  0.4,  3.2,  9.6,   0.2,  1.4,  0.0, 42],
  [15.4,  4.4,  2.3, 10.0,   1.2,  0.6,  0.0, 45],
  // Cena 4: Placas de vidro estruturais (OCDE & FMI)
  [16.2, -1.6,  1.8, 10.6,   0.0,  0.5,  0.0, 43],
  [20.4,  1.8,  2.0, 10.2,   0.0,  0.5,  0.0, 43],
  // Cena 5: Duas trajetórias (V-Dem 2026)
  [21.4, -2.8,  3.0, 10.4,   0.0,  0.6,  0.0, 44],
  [25.4,  2.4,  2.5,  9.8,   0.0,  0.5,  0.0, 42],
  // Cena 6: Retorno ao globo editorial
  [26.6,  0.0,  2.2, 11.4,   0.0,  0.4,  0.0, 43],
  [30.0, -0.8,  2.6, 12.6,   0.0,  0.4,  0.0, 44],
];

const curvaCamera = spline(eixoCamera);

export function estadoCamera(t) {
  const dt = 0.008;
  const [px, py, pz, lx, ly, lz, fov] = curvaCamera(t);
  const [pxA] = curvaCamera(clamp(t - dt, 0, 30));
  const [pxB] = curvaCamera(clamp(t + dt, 0, 30));

  // Derivada lateral para inclinação orgânica sutil (roll/bank) nas curvas
  const velX = (pxB - pxA) / (2 * dt);
  const roll = clamp(-velX * 0.0085, -0.045, 0.045);

  // Micro flutuação orgânica de lente de cinema
  const driftX = Math.sin(t * 0.72) * 0.12;
  const driftY = Math.cos(t * 0.58) * 0.07;
  return {
    pos: [px + driftX, py + driftY, pz],
    look: [lx, ly, lz],
    fov,
    roll,
  };
}
