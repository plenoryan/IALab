// Curvas de animação e utilitários de tempo (60 fps, 0–30 s)
export const DURACAO = 30.0;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, inicio, fim) => clamp((t - inicio) / Math.max(0.0001, fim - inicio));
export const easeOutExpo = x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
export const easeInOutCubic = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeInOutQuart = x => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);
export const easeOutQuint = x => 1 - Math.pow(1 - x, 5);

export function fadeCena(t, inicio, fim, fi = 0.45, fo = 0.45) {
  if (t < inicio || t > fim) return 0;
  const a = easeOutCubic(prog(t, inicio, inicio + fi));
  const b = easeOutCubic(1 - prog(t, fim - fo, fim));
  return Math.min(a, b);
}

// Interpola uma tabela de keyframes [[tempo, ...valores], ...]
export function amostrarTabela(tabela, t) {
  if (t <= tabela[0][0]) return tabela[0].slice(1);
  const last = tabela[tabela.length - 1];
  if (t >= last[0]) return last.slice(1);
  for (let i = 0; i < tabela.length - 1; i++) {
    const a = tabela[i], b = tabela[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const k = easeInOutCubic((t - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, idx) => lerp(v, b[idx + 1], k));
    }
  }
  return last.slice(1);
}
