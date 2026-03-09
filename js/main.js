// ══════════════════════════════════
// MAIN.JS — Bright AI/ML Portfolio
// ══════════════════════════════════

// ── CUSTOM CURSOR ──
const cur = document.getElementById('cur');
const curRing = document.getElementById('cur-ring');
let rx = 0, ry = 0, mx = 0, my = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cur.style.left = mx + 'px'; cur.style.top = my + 'px';
});
(function animRing() {
  rx += (mx - rx) * 0.13; ry += (my - ry) * 0.13;
  curRing.style.left = rx + 'px'; curRing.style.top = ry + 'px';
  requestAnimationFrame(animRing);
})();

document.querySelectorAll('a, button, .card-glow, .stab, .tt, .soc-btn, .al-chips span').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
});

// ── NAVBAR ──
const nav = document.getElementById('nav');
const ham = document.getElementById('ham');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
  highlightNav();
});

ham?.addEventListener('click', () => navLinks.classList.toggle('open'));
document.querySelectorAll('.nlink').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));

function highlightNav() {
  const y = window.scrollY + 200;
  document.querySelectorAll('section[id]').forEach(sec => {
    const link = document.querySelector(`.nlink[href="#${sec.id}"]`);
    if (!link) return;
    if (y >= sec.offsetTop && y < sec.offsetTop + sec.offsetHeight) {
      document.querySelectorAll('.nlink').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }
  });
}

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const t = document.querySelector(a.getAttribute('href'));
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ── NEURAL NET CANVAS ──
(function() {
  const canvas = document.getElementById('neuralCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 400, H = 400;
  canvas.width = W; canvas.height = H;

  const LAYERS = [3, 5, 6, 5, 3];
  const nodes = [];
  const connections = [];
  const COLORS = { node: '#6366f1', glow: 'rgba(99,102,241,', conn: 'rgba(99,102,241,0.15)', active: '#06b6d4' };

  // Build nodes
  LAYERS.forEach((count, li) => {
    const x = 60 + li * (W - 120) / (LAYERS.length - 1);
    for (let ni = 0; ni < count; ni++) {
      const y = H / 2 - (count - 1) * 35 / 2 + ni * 35;
      nodes.push({ x, y, layer: li, idx: ni, r: 7, activation: Math.random(), pulse: Math.random() * Math.PI * 2 });
    }
  });

  // Build connections
  for (let li = 0; li < LAYERS.length - 1; li++) {
    const layerA = nodes.filter(n => n.layer === li);
    const layerB = nodes.filter(n => n.layer === li + 1);
    layerA.forEach(a => {
      layerB.forEach(b => {
        connections.push({ from: a, to: b, weight: Math.random(), flow: 0, flowPos: Math.random() });
      });
    });
  }

  // Animated particles flowing through connections
  const particles = connections.filter(() => Math.random() > 0.5).map(c => ({
    conn: c, pos: Math.random(), speed: 0.005 + Math.random() * 0.008
  }));

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connections
    connections.forEach(c => {
      ctx.beginPath();
      ctx.moveTo(c.from.x, c.from.y);
      ctx.lineTo(c.to.x, c.to.y);
      ctx.strokeStyle = COLORS.conn;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw particles on connections
    particles.forEach(p => {
      p.pos += p.speed;
      if (p.pos > 1) p.pos = 0;
      const x = p.conn.from.x + (p.conn.to.x - p.conn.from.x) * p.pos;
      const y = p.conn.from.y + (p.conn.to.y - p.conn.from.y) * p.pos;

      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.active;
      ctx.shadowBlur = 8;
      ctx.shadowColor = COLORS.active;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Draw nodes
    nodes.forEach(n => {
      n.activation = 0.4 + 0.5 * Math.sin(t * 0.8 + n.pulse);

      // Outer glow ring
      const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 18);
      grd.addColorStop(0, `rgba(99,102,241,${n.activation * 0.4})`);
      grd.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(n.x, n.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      // Node
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      const fill = ctx.createRadialGradient(n.x - 2, n.y - 2, 0, n.x, n.y, n.r);
      fill.addColorStop(0, '#818cf8');
      fill.addColorStop(1, '#6366f1');
      ctx.fillStyle = fill;
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#6366f1';
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Labels
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.fillStyle = 'rgba(99,102,241,0.7)';
    ctx.textAlign = 'center';
    const layerLabels = ['Input', 'Hidden 1', 'Hidden 2', 'Hidden 3', 'Output'];
    LAYERS.forEach((_, li) => {
      const x = 60 + li * (W - 120) / (LAYERS.length - 1);
      ctx.fillText(layerLabels[li], x, H - 14);
    });

    t += 0.04;
    requestAnimationFrame(draw);
  }
  draw();
})();

// ── SIMILARITY MATRIX ──
(function() {
  const grid = document.getElementById('simGrid');
  if (!grid) return;
  const size = 8;
  const cells = [];

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      const cell = document.createElement('div');
      cell.className = 'pv-cell';
      const val = i === j ? 1 : Math.max(0, 1 - Math.abs(i - j) * 0.15 + Math.random() * 0.15);
      const alpha = val;
      cell.style.background = `rgba(99,102,241,${alpha})`;
      grid.appendChild(cell);
      cells.push({ el: cell, base: val });
    }
  }

  setInterval(() => {
    cells.forEach(c => {
      const v = Math.min(1, Math.max(0.02, c.base + (Math.random() - 0.5) * 0.1));
      c.el.style.background = `rgba(99,102,241,${v})`;
    });
  }, 1200);
})();

// ── FAKE CHARTS (canvas-based, no library) ──
function drawLineChart() {
  const canvas = document.getElementById('lineChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth * 2;
  const H = canvas.height = 240;
  ctx.scale(2, 2);
  const w = canvas.offsetWidth, h = 120;

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const data = [42, 58, 52, 71, 66, 84, 78, 91, 87, 103, 98, 121];
  const max = 130, min = 30;

  const padL = 40, padR = 16, padT = 16, padB = 28;
  const cW = w - padL - padR;
  const cH = h - padT - padB;

  // Grid lines
  ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 1;
  [0, 0.25, 0.5, 0.75, 1].forEach(frac => {
    const y = padT + cH * (1 - frac);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + cW, y); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.font = '9px JetBrains Mono';
    ctx.textAlign = 'right';
    ctx.fillText('$' + Math.round(min + (max - min) * frac) + 'K', padL - 5, y + 3);
  });

  const pts = data.map((v, i) => ({
    x: padL + i * cW / (data.length - 1),
    y: padT + cH * (1 - (v - min) / (max - min))
  }));

  // Area fill
  const grad = ctx.createLinearGradient(0, padT, 0, padT + cH);
  grad.addColorStop(0, 'rgba(99,102,241,0.2)');
  grad.addColorStop(1, 'rgba(99,102,241,0)');
  ctx.beginPath();
  ctx.moveTo(pts[0].x, padT + cH);
  pts.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length-1].x, padT + cH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.forEach((p, i) => {
    if (i > 0) {
      const prev = pts[i-1];
      const cpX = (prev.x + p.x) / 2;
      ctx.bezierCurveTo(cpX, prev.y, cpX, p.y, p.x, p.y);
    }
  });
  ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 2.5;
  ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(99,102,241,0.4)';
  ctx.stroke(); ctx.shadowBlur = 0;

  // Dots
  pts.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#6366f1'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = 'white'; ctx.fill();
  });

  // X labels
  ctx.fillStyle = '#94a3b8'; ctx.font = '9px JetBrains Mono'; ctx.textAlign = 'center';
  pts.forEach((p, i) => {
    if (i % 2 === 0) ctx.fillText(months[i], p.x, h - 4);
  });
}

function drawBarChart() {
  const canvas = document.getElementById('barChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth * 2;
  const H = canvas.height = 240;
  ctx.scale(2, 2);
  const w = canvas.offsetWidth, h = 120;

  const cats = ['Technology', 'Furniture', 'Office Sup.', 'Clothing'];
  const vals = [84, 62, 48, 71];
  const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b'];

  const padL = 48, padR = 16, padT = 16, padB = 28;
  const cW = w - padL - padR;
  const cH = h - padT - padB;
  const bW = cW / (cats.length * 1.6);
  const max = 100;

  [0, 25, 50, 75, 100].forEach(v => {
    const y = padT + cH * (1 - v / max);
    ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + cW, y); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.font = '9px JetBrains Mono'; ctx.textAlign = 'right';
    ctx.fillText('$' + v + 'K', padL - 5, y + 3);
  });

  vals.forEach((v, i) => {
    const x = padL + i * (cW / cats.length) + (cW / cats.length - bW) / 2;
    const bH = cH * (v / max);
    const y = padT + cH - bH;

    // Shadow
    const grd = ctx.createLinearGradient(x, y, x, y + bH);
    grd.addColorStop(0, colors[i]);
    grd.addColorStop(1, colors[i] + '88');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.roundRect(x, y, bW, bH, [4, 4, 0, 0]);
    ctx.fill();

    // Label
    ctx.fillStyle = '#94a3b8'; ctx.font = '9px JetBrains Mono'; ctx.textAlign = 'center';
    ctx.fillText(cats[i].substring(0, 8), x + bW / 2, h - 4);
    ctx.fillStyle = colors[i]; ctx.font = 'bold 9px JetBrains Mono';
    ctx.fillText('$' + v + 'K', x + bW / 2, y - 5);
  });
}

function buildRegionList() {
  const el = document.getElementById('regionList');
  if (!el) return;
  const regions = [
    { name: 'West', val: '$148K', pct: 86, color: '#6366f1' },
    { name: 'East', val: '$112K', pct: 65, color: '#06b6d4' },
    { name: 'Central', val: '$89K', pct: 52, color: '#10b981' },
    { name: 'South', val: '$67K', pct: 39, color: '#f59e0b' },
  ];
  el.innerHTML = regions.map(r => `
    <div class="region-row">
      <div class="rr-top">
        <span class="rr-name">${r.name}</span>
        <span class="rr-val">${r.val}</span>
      </div>
      <div class="rr-bar">
        <div class="rr-fill" style="width:0%;background:${r.color}" data-w="${r.pct}"></div>
      </div>
    </div>
  `).join('');
}

// ── KPI COUNTERS ──
function kpiCounter(id, target, prefix, suffix, duration) {
  const el = document.getElementById(id);
  if (!el) return;
  let v = 0;
  const step = target / (duration / 30);
  const iv = setInterval(() => {
    v = Math.min(v + step, target);
    if (prefix === '$') el.textContent = prefix + Math.round(v) + 'K';
    else if (suffix === '%') el.textContent = Math.round(v) + suffix;
    else el.textContent = prefix + Math.round(v).toLocaleString() + suffix;
    if (v >= target) clearInterval(iv);
  }, 30);
}

// ── SCROLL REVEAL ──
const revObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.card-glow, .sh-item, .edu-item, .cgr-item, .or-item, .ah-card, .proj-card, .kpi-card').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = (i % 8) * 0.06 + 's';
  revObs.observe(el);
});

// ── SKILL BAR ANIMATION ──
const skillObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.sbar-fill').forEach(b => {
        setTimeout(() => b.style.width = b.dataset.w + '%', 200);
      });
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.skill-group').forEach(g => skillObs.observe(g));

// ── ANALYTICS / CHART OBSERVER ──
const analyticsObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      drawLineChart(); drawBarChart(); buildRegionList();
      // Animate region bars
      setTimeout(() => {
        document.querySelectorAll('.rr-fill').forEach(b => b.style.width = b.dataset.w + '%');
      }, 300);
      // KPI counters
      kpiCounter('kpi1', 485, '$', 'K', 1500);
      kpiCounter('kpi2', 9824, '', '', 1500);
      kpiCounter('kpi3', 2341, '', '', 1500);
      kpiCounter('kpi4', 18, '', '%', 1500);
      analyticsObs.disconnect();
    }
  });
}, { threshold: 0.2 });

const analyticsSection = document.getElementById('analytics');
if (analyticsSection) analyticsObs.observe(analyticsSection);

// ── HERO COUNTERS ──
const heroObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      document.querySelectorAll('.hc-val').forEach(el => {
        const t = parseInt(el.dataset.target);
        let v = 0; const step = t / 50;
        const iv = setInterval(() => {
          v = Math.min(v + step, t);
          el.textContent = Math.floor(v);
          if (v >= t) clearInterval(iv);
        }, 28);
      });
      heroObs.disconnect();
    }
  });
}, { threshold: 0.5 });
const heroSec = document.getElementById('hero');
if (heroSec) heroObs.observe(heroSec);

// ── SKILLS TABS ──
document.querySelectorAll('.stab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.stab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.spanel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = document.getElementById('tab-' + btn.dataset.tab);
    if (panel) {
      panel.classList.add('active');
      // Re-trigger skill bars
      panel.querySelectorAll('.sbar-fill').forEach(b => {
        b.style.width = '0';
        setTimeout(() => b.style.width = b.dataset.w + '%', 100);
      });
    }
  });
});

// ── 3D CARD TILT ──
document.querySelectorAll('.proj-card, .ah-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${-py * 8}deg) rotateY(${px * 8}deg) translateY(-5px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// ── FORM ──
function sendMsg(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.submit-full');
  const orig = btn.textContent;
  btn.textContent = 'Sending...';
  btn.style.opacity = '.7';
  setTimeout(() => {
    e.target.reset();
    btn.textContent = orig;
    btn.style.opacity = '1';
    document.getElementById('cfSuccess').style.display = 'block';
    setTimeout(() => document.getElementById('cfSuccess').style.display = 'none', 5000);
  }, 1500);
}

// Canvas resize
window.addEventListener('resize', () => {
  setTimeout(() => { drawLineChart(); drawBarChart(); }, 100);
});

console.log('%c Hariom Soni | AI/ML Engineer Portfolio ✅', 'color:#6366f1;font-size:14px;font-weight:bold;');
