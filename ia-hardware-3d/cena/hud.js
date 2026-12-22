import { DADOS } from './dados.js';
import { DURACAO, clamp, lerp, prog, fadeCena, easeOutExpo, easeOutCubic, easeInOutCubic } from './curvas.js';

const FONT = `'InterLocal', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`;

export function desenharHUD(ctx, W, H, t, paleta, logoImg, vel = 1.0) {
  const speedBoost = Math.max(0, vel - 1.0);
  const hudScale = 1 + speedBoost * 0.018;
  const C = {
    text: '#f8fafc',
    muted: '#cbd5e1',
    dim: '#94a3b8',
    card: 'rgba(6, 10, 20, 0.72)',
    border: 'rgba(148, 163, 184, 0.22)',
    primaria: paleta.primaria || '#10b981',
    secundaria: paleta.secundaria || '#38bdf8',
    destaque: paleta.destaque || '#f59e0b',
    alerta: paleta.alerta || '#f43f5e',
  };

  const setFont = (size, weight = 500) => { ctx.font = `${weight} ${size}px ${FONT}`; };
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

  const hexA = (hex, a) => {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  };

  const wrap = (text, x, y, maxW, lh) => {
    const words = text.split(' ');
    let line = '', cy = y;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = w;
        cy += lh;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, cy);
  };

  const pill = (x, y, txt, color) => {
    setFont(12, 700);
    const w = ctx.measureText(txt).width + 24;
    rr(x, y, w, 28, 14);
    ctx.fillStyle = hexA(color, 0.16);
    ctx.fill();
    ctx.strokeStyle = hexA(color, 0.75);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, x + 12, y + 14.5);
    ctx.textBaseline = 'alphabetic';
    return w;
  };

  ctx.clearRect(0, 0, W, H);

  // Subtle vignette so typography pops over 3D scene
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,5,12,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(hudScale, hudScale);
  ctx.translate(-W / 2, -H / 2);

  // --- Scene 1: Abertura sobre o Globo 3D ---
  {
    const a = fadeCena(t, 0, 4.7, 0.35, 0.55);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;

      if (logoImg) {
        const lp = easeOutExpo(prog(t, 0.08, 0.9));
        ctx.save();
        ctx.globalAlpha = a * lp;
        const sz = 68;
        ctx.drawImage(logoImg, W / 2 - sz / 2, 102 + lerp(16, 0, lp), sz, sz);
        ctx.restore();
      }

      const p1 = easeOutExpo(prog(t, 0.22, 1.0));
      ctx.save();
      ctx.globalAlpha = a * p1;
      ctx.translate(0, lerp(16, 0, p1));
      pill((W - 236) / 2, 192, DADOS.periodo, C.primaria);
      ctx.restore();

      const p2 = easeOutExpo(prog(t, 0.42, 1.35));
      ctx.save();
      ctx.globalAlpha = a * p2;
      ctx.translate(0, lerp(34, 0, p2));
      ctx.textAlign = 'center';
      setFont(76, 800);
      ctx.fillStyle = C.text;
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 24;
      ctx.fillText(DADOS.titulo, W / 2, 314);
      ctx.shadowBlur = 0;
      ctx.restore();

      const p3 = easeOutExpo(prog(t, 0.72, 1.65));
      ctx.save();
      ctx.globalAlpha = a * p3;
      ctx.translate(0, lerp(22, 0, p3));
      ctx.textAlign = 'center';
      setFont(26, 500);
      ctx.fillStyle = C.muted;
      ctx.fillText(DADOS.subtitulo, W / 2, 370);
      ctx.restore();

      const p4 = easeOutCubic(prog(t, 1.25, 2.1));
      ctx.save();
      ctx.globalAlpha = a * p4;
      ctx.textAlign = 'center';
      setFont(12, 600);
      ctx.fillStyle = C.dim;
      ctx.fillText(DADOS.fontes, W / 2, H - 56);
      ctx.restore();

      ctx.restore();
    }
  }

  // --- Scene 2: Monólitos 3D (1960 vs 2025) ---
  {
    const a = fadeCena(t, 4.4, 10.1, 0.5, 0.5);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const d = DADOS.cena2;
      pill(72, 56, d.badge, C.secundaria);
      setFont(42, 800);
      ctx.fillStyle = C.text;
      ctx.fillText(d.titulo, 72, 138);
      setFont(18, 400);
      ctx.fillStyle = C.muted;
      ctx.fillText(d.sub, 72, 174);

      const drawCard = (x, title, br, kr, max, startT, note) => {
        const cp = easeOutExpo(prog(t, startT, startT + 1.0));
        const fillP = easeOutExpo(prog(t, startT + 0.25, startT + 1.55));
        ctx.save();
        ctx.globalAlpha = a * cp;
        ctx.translate(0, lerp(24, 0, cp));
        rr(x, 224, 540, 290, 20);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.border;
        ctx.stroke();

        setFont(15, 700);
        ctx.fillStyle = C.dim;
        ctx.fillText(title, x + 30, 266);

        const fmt = n => `US$ ${Math.round(n).toLocaleString('pt-BR')}`;
        const bw = 480;

        // Brasil
        setFont(15, 600); ctx.fillStyle = C.text; ctx.fillText('Brasil', x + 30, 324);
        ctx.textAlign = 'right'; setFont(22, 800); ctx.fillStyle = C.primaria; ctx.fillText(fmt(br * fillP), x + 510, 324); ctx.textAlign = 'left';
        rr(x + 30, 338, bw, 22, 8); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
        rr(x + 30, 338, Math.max(10, (br / max) * bw * fillP), 22, 8); ctx.fillStyle = C.primaria; ctx.fill();

        // Coreia do Sul
        setFont(15, 600); ctx.fillStyle = C.text; ctx.fillText('Coreia do Sul', x + 30, 410);
        ctx.textAlign = 'right'; setFont(22, 800); ctx.fillStyle = C.secundaria; ctx.fillText(fmt(kr * fillP), x + 510, 410); ctx.textAlign = 'left';
        rr(x + 30, 424, bw, 22, 8); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
        rr(x + 30, 424, Math.max(10, (kr / max) * bw * fillP), 22, 8); ctx.fillStyle = C.secundaria; ctx.fill();

        setFont(13, 500); ctx.fillStyle = C.dim;
        ctx.fillText(note, x + 30, 486);
        ctx.restore();
      };

      drawCard(72, '1960  ·  PONTO DE PARTIDA', d.p1960.brasil, d.p1960.coreia, 300, 4.9, 'Brasil ~48% acima da Coreia do Sul (US$ correntes)');
      drawCard(668, '2025  ·  RESULTADO HISTÓRICO', d.p2025.brasil, d.p2025.coreia, 40000, 5.7, 'Coreia do Sul avançou com educação, exportação e tecnologia');

      const np = easeOutCubic(prog(t, 7.2, 8.1));
      ctx.save();
      ctx.globalAlpha = a * np;
      rr(72, 550, W - 144, 68, 16);
      ctx.fillStyle = hexA(C.destaque, 0.12);
      ctx.fill();
      ctx.strokeStyle = hexA(C.destaque, 0.45);
      ctx.stroke();
      setFont(15, 500);
      ctx.fillStyle = '#f1f5f9';
      wrap(d.nota, 98, 590, W - 196, 20);
      ctx.restore();

      ctx.restore();
    }
  }

  // --- Scene 3: Inflação → Plano Real ---
  {
    const a = fadeCena(t, 9.9, 15.6, 0.5, 0.5);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const d = DADOS.cena3;
      pill(72, 56, d.badge, C.primaria);
      setFont(42, 800);
      ctx.fillStyle = C.text;
      ctx.fillText(d.titulo, 72, 138);
      setFont(18, 400);
      ctx.fillStyle = C.muted;
      ctx.fillText(d.sub, 72, 174);

      const cx = 72, cy = 220, cw = W - 144, ch = 304;
      rr(cx, cy, cw, ch, 20);
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.stroke();

      const plotX = cx + 64, plotW = cw - 128, plotY = cy + 64, plotH = ch - 134;
      const maxV = 5300;
      const lineP = easeInOutCubic(prog(t, 10.6, 13.4));
      const coords = d.pontos.map(p => ({
        ...p,
        px: plotX + p.x * plotW,
        py: plotY + plotH - (p.valor / maxV) * plotH,
      }));

      ctx.save();
      ctx.beginPath();
      ctx.rect(plotX - 20, plotY - 40, (plotW + 40) * lineP, plotH + 90);
      ctx.clip();

      const sGrad = ctx.createLinearGradient(plotX, 0, plotX + plotW, 0);
      sGrad.addColorStop(0, C.alerta);
      sGrad.addColorStop(0.62, C.destaque);
      sGrad.addColorStop(1, C.primaria);
      ctx.strokeStyle = sGrad;
      ctx.lineWidth = 4.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.px, c.py) : ctx.lineTo(c.px, c.py)));
      ctx.stroke();
      ctx.restore();

      coords.forEach(c => {
        if (lineP < c.x - 0.03) return;
        const dp = easeOutExpo(clamp((lineP - (c.x - 0.05)) / 0.12));
        const col = C[c.cor] || C.destaque;
        ctx.save();
        ctx.globalAlpha = a * dp;
        ctx.beginPath();
        ctx.arc(c.px, c.py, c.destaque ? 8 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = '#060911';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.textAlign = 'center';
        setFont(c.destaque ? 19 : 14, c.destaque ? 800 : 700);
        ctx.fillStyle = col;
        ctx.fillText(`${c.valor.toLocaleString('pt-BR')}%`, c.px, c.py - 16);
        setFont(12, 600); ctx.fillStyle = C.muted; ctx.fillText(c.label, c.px, plotY + plotH + 24);
        ctx.fillStyle = C.dim; ctx.fillText(c.sub, c.px, plotY + plotH + 42);
        ctx.restore();
      });

      d.ancoras.forEach((item, i) => {
        const ip = easeOutExpo(prog(t, 12.6 + i * 0.22, 13.4 + i * 0.22));
        const bx = 72 + i * 388;
        ctx.save();
        ctx.globalAlpha = a * ip;
        ctx.translate(0, lerp(16, 0, ip));
        rr(bx, 550, 360, 88, 14);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = i === 2 ? hexA(C.primaria, 0.5) : C.border;
        ctx.stroke();
        setFont(15, 700); ctx.fillStyle = i === 2 ? C.primaria : C.text;
        ctx.fillText(item.t, bx + 20, 582);
        setFont(13, 400); ctx.fillStyle = C.muted;
        wrap(item.d, bx + 20, 606, 320, 18);
        ctx.restore();
      });

      ctx.restore();
    }
  }

  // --- Scene 4: OCDE & FMI ---
  {
    const a = fadeCena(t, 15.4, 21.1, 0.5, 0.5);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const d = DADOS.cena4;
      pill(72, 56, d.badge, C.destaque);
      setFont(42, 800); ctx.fillStyle = C.text; ctx.fillText(d.titulo, 72, 138);
      setFont(18, 400); ctx.fillStyle = C.muted; ctx.fillText(d.sub, 72, 174);

      const drawList = (x, title, badge, color, items, st) => {
        const cp = easeOutExpo(prog(t, st, st + 0.8));
        ctx.save();
        ctx.globalAlpha = a * cp;
        ctx.translate(0, lerp(24, 0, cp));
        rr(x, 224, 540, 406, 20);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = hexA(color, 0.48);
        ctx.stroke();
        pill(x + 28, 254, badge, color);
        setFont(26, 800); ctx.fillStyle = C.text; ctx.fillText(title, x + 28, 322);
        items.forEach((it, idx) => {
          const ip = easeOutCubic(prog(t, st + 0.35 + idx * 0.28, st + 0.95 + idx * 0.28));
          const iy = 376 + idx * 80;
          ctx.save();
          ctx.globalAlpha = a * cp * ip;
          ctx.beginPath(); ctx.arc(x + 36, iy - 5, 5.5, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
          setFont(17, 700); ctx.fillStyle = C.text; ctx.fillText(it.h, x + 54, iy);
          setFont(14, 400); ctx.fillStyle = C.muted; wrap(it.d, x + 54, iy + 24, 452, 20);
          ctx.restore();
        });
        ctx.restore();
      };

      drawList(72, 'Sinais de avanço', 'FATORES POSITIVOS', C.primaria, d.positivos, 15.8);
      drawList(668, 'Desafios estruturais', 'PONTOS DE ATENÇÃO', C.destaque, d.atencao, 16.3);
      ctx.restore();
    }
  }

  // --- Scene 5: V-Dem 2026 ---
  {
    const a = fadeCena(t, 20.9, 26.1, 0.5, 0.5);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const d = DADOS.cena5;
      pill(72, 56, d.badge, C.secundaria);
      setFont(42, 800); ctx.fillStyle = C.text; ctx.fillText(d.titulo, 72, 138);
      setFont(18, 400); ctx.fillStyle = C.muted; ctx.fillText(d.sub, 72, 174);

      d.fases.forEach((ph, i) => {
        const pp = easeOutExpo(prog(t, 21.3 + i * 0.4, 22.1 + i * 0.4));
        const bx = 72 + i * 388;
        ctx.save();
        ctx.globalAlpha = a * pp;
        ctx.translate(0, lerp(20, 0, pp));
        rr(bx, 234, 360, 220, 18);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = hexA(C[ph.cor], 0.42);
        ctx.stroke();
        setFont(12, 700); ctx.fillStyle = C[ph.cor]; ctx.fillText(ph.tag, bx + 24, 272);
        setFont(22, 800); ctx.fillStyle = C.text; ctx.fillText(ph.t, bx + 24, 310);
        setFont(14, 400); ctx.fillStyle = C.muted; wrap(ph.d, bx + 24, 344, 312, 22);
        ctx.restore();
      });

      // Legend for the 3D ribbons visible beneath the cards
      rr(72, 558, W - 144, 58, 14);
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.stroke();
      setFont(14, 600);
      ctx.fillStyle = C.alerta;
      ctx.fillText('● Tendência global média (última década, V-Dem)', 106, 592);
      ctx.fillStyle = C.secundaria;
      ctx.fillText('● Trajetória qualitativa de recomposição (Brasil, "U-turn")', 560, 592);

      ctx.restore();
    }
  }

  // --- Scene 6: Fechamento ---
  {
    const a = fadeCena(t, 25.9, 30.0, 0.55, 0.2);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha = a;
      const d = DADOS.fechamento;
      const p1 = easeOutExpo(prog(t, 26.05, 27.0));
      ctx.save();
      ctx.globalAlpha = a * p1;
      ctx.translate(0, lerp(24, 0, p1));
      ctx.textAlign = 'center';
      setFont(13, 700); ctx.fillStyle = C.primaria; ctx.fillText(d.eyebrow, W / 2, 224);
      setFont(48, 800); ctx.fillStyle = C.text;
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 20;
      ctx.fillText(d.l1, W / 2, 296);
      ctx.fillText(d.l2, W / 2, 358);
      ctx.shadowBlur = 0;
      ctx.restore();

      const p2 = easeOutCubic(prog(t, 26.75, 27.75));
      ctx.save();
      ctx.globalAlpha = a * p2;
      ctx.textAlign = 'center';
      setFont(20, 400); ctx.fillStyle = C.muted;
      ctx.fillText(d.sub1, W / 2, 422);
      ctx.fillText(d.sub2, W / 2, 452);
      ctx.restore();

      const lp = easeOutExpo(prog(t, 27.2, 28.4));
      ctx.strokeStyle = hexA(C.primaria, 0.65);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 140 * lp, 504);
      ctx.lineTo(W / 2 + 140 * lp, 504);
      ctx.stroke();

      ctx.textAlign = 'center';
      setFont(12, 500); ctx.fillStyle = C.dim;
      ctx.fillText(DADOS.fontes, W / 2, 550);
      ctx.fillText('IALab Editorial 3D  ·  Three.js WebGL 2 + Canvas HUD + Playwright + FFmpeg (60 fps)', W / 2, 578);
      ctx.restore();
    }
  }

  ctx.restore();

  // --- Chrome: barra superior e contador preciso de capítulos ---
  ctx.save();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.fillRect(0, 0, W, 3);
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, C.primaria);
  grad.addColorStop(0.5, C.secundaria);
  grad.addColorStop(1, C.destaque);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W * clamp(t / DURACAO), 3);

  if (t > 4.4 && t < 26.0) {
    setFont(12, 600);
    ctx.fillStyle = C.dim;
    ctx.fillText('ANÁLISE HISTÓRICA E COMPARATIVA  ·  DADOS DE REFERÊNCIA', 72, H - 28);
    const num = t < 10.0 ? '01' : t < 15.5 ? '02' : t < 21.0 ? '03' : '04';
    ctx.textAlign = 'right';
    ctx.fillStyle = C.muted;
    ctx.fillText(`${num} / 04`, W - 72, H - 28);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}
