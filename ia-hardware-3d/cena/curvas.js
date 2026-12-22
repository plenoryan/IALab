// Curvas de animação e utilitários de tempo (60 fps, 0–30 s)
// Inclui B-spline cúbica uniforme (adaptada de cartao-labs/assets/cena/curva.js).
export const DURACAO = 30.0;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, inicio, fim) => clamp((t - inicio) / Math.max(0.0001, fim - inicio));

// Smootherstep quíntico (derivadas 1ª e 2ª nulas nas pontas, padrão cartao-labs/base.js)
export const smoother = x => {
  const u = clamp(x);
  return u * u * u * (10 - 15 * u + 6 * u * u);
};
export const gauss = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));

export const easeOutExpo = x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
export const easeInOutCubic = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeInOutQuart = x => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);
export const easeOutQuint = x => 1 - Math.pow(1 - x, 5);

export function fadeCena(t, inicio, fim, fi = 0.45, fo = 0.45) {
  if (t < inicio || t > fim) return 0;
  const a = smoother(prog(t, inicio, inicio + fi));
  const b = smoother(1 - prog(t, fim - fo, fim));
  return Math.min(a, b);
}

// B-spline cúbica uniforme com inversão por busca binária (continuidade C²)
export function spline(input) {
  const at = (a, b) => a.map((x, i) => 2 * x - b[i]);
  const rows = [at(input[0], input[1]), ...input, at(input.at(-1), input.at(-2))];
  function evalAt(k, u, width) {
    const q = 1 - u;
    const w = [
      (q * q * q) / 6,
      (4 - 6 * u * u + 3 * u * u * u) / 6,
      (1 + 3 * u + 3 * u * u - 3 * u * u * u) / 6,
      (u * u * u) / 6,
    ];
    const out = Array(width).fill(0);
    for (let i = 0; i < 4; i++) {
      for (let a = 0; a < width; a++) out[a] += w[i] * rows[k + i][a];
    }
    return out;
  }
  const n = input.length - 1;
  return x => {
    if (x <= input[0][0]) return input[0].slice(1);
    if (x >= input[n][0]) return input[n].slice(1);
    let l = 0, h = n;
    for (let i = 0; i < 26; i++) {
      const mid = (l + h) * 0.5;
      const j = Math.min(n - 1, Math.floor(mid));
      if (evalAt(j, mid - j, 1)[0] < x) l = mid;
      else h = mid;
    }
    const v = (l + h) * 0.5;
    const k = Math.min(n - 1, Math.floor(v));
    return evalAt(k, v - k, rows[0].length).slice(1);
  };
}

// Interpola uma tabela de keyframes [[tempo, ...valores], ...] usando smootherstep
export function amostrarTabela(tabela, t) {
  if (t <= tabela[0][0]) return tabela[0].slice(1);
  const last = tabela[tabela.length - 1];
  if (t >= last[0]) return last.slice(1);
  for (let i = 0; i < tabela.length - 1; i++) {
    const a = tabela[i], b = tabela[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const k = smoother((t - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, idx) => lerp(v, b[idx + 1], k));
    }
  }
  return last.slice(1);
}
