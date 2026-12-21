import '../theme/terminal.css';
import { initTerminalShell } from '../theme/TerminalShell';
import { loadState, updateState } from '../theme/TerminalState';

const shell = initTerminalShell('vespera', 'vespera');
const container = document.getElementById('main-container')!;

const RADAR_NODES = [
  { id: 'earth', name: 'Milky Way // Earth Anchor', status: 'LOCKED', color: '#4af2a1', angle: -2.2, dist: 0.68, href: './anchor.html', desc: 'Ren holds Feather Beacon steady in Dorm 4B.' },
  { id: 'astraea', name: 'Andromeda // Astraea-9', status: 'PLAYABLE', color: '#d9a7ff', angle: -0.6, dist: 0.72, href: './play.html', desc: 'Hollow Stalker Boss & colliding moons.' },
  { id: 'vespera', name: 'Universe-02 // Neo-Vespera', status: 'NEXT PART', color: '#ff4f79', angle: 0.55, dist: 0.66, href: './dossiers.html', desc: 'Hero #2 Vex defending a dying crimson sun.' },
  { id: 'fantasy', name: 'Signal #07 // Eclipse Vale', status: 'BREAKING', color: '#ffd479', angle: 1.9, dist: 0.78, href: './dossiers.html', desc: 'Hero #3 Lyra shattering Masked Void beasts.' },
  { id: 'comet', name: 'Signal #12 // Cryo-Comet', status: 'BREAKING', color: '#8ee8ff', angle: 2.95, dist: 0.72, href: './dossiers.html', desc: 'Hero #4 Orion holding frozen ice spires.' }
];

let selectedId = 'vespera';
let radarRaf = 0;

function render(): void {
  if (radarRaf) cancelAnimationFrame(radarRaf);
  const s = loadState();
  const sel = RADAR_NODES.find((n) => n.id === selectedId) ?? RADAR_NODES[2];

  container.innerHTML = `
    <section class="term-panel">
      <div class="panel-header">
        <span class="panel-title">04 // ACTS IV–V — NEO-VESPERA &amp; WEB OF REALITIES</span>
        <span class="panel-meta">SHARDS: <b class="c-gold">${s.shards}</b></span>
      </div>

      <div class="split-grid">
        <div>
          <div class="tour-stage-frame" style="margin-bottom:10px;">
            <video id="vespera-stage-video" src="./story/rift_finale.mp4" autoplay loop muted playsinline style="object-fit:contain;background:#030208;"></video>
            <span class="tour-badge">MULTI-REALITY BREACH // VEX • LYRA • ORION</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <div class="speaker-badge sp-vex" style="margin-bottom:0;">HERO #2 // VEX</div>
            <button type="button" class="term-btn" id="btn-vespera-audio" style="padding:3px 9px;font-size:10px;">🔊 SOUND</button>
          </div>
          <div class="dialogue-box" style="min-height:auto;font-size:13px;">
            Twin cyan blades beneath a dying crimson sun. Kael leaps in: “Ready, Kary?”
          </div>
        </div>

        <div>
          <div class="mini-canvas-wrap">
            <canvas id="radar-canvas"></canvas>
          </div>
          <div style="margin-top:10px;padding:10px;border:1px solid var(--border);border-radius:6px;background:rgba(0,0,0,0.3);font-size:12px;">
            <b style="color:${sel.color}">${sel.name}</b> <span class="c-gold">[${sel.status}]</span><br/>
            <span class="c-dim">${sel.desc}</span>
            <div class="btn-row" style="margin-top:8px;">
              <a class="term-btn primary" href="${sel.href}">TRAVEL TO SELECTED →</a>
            </div>
          </div>
        </div>
      </div>

      <div style="margin-top:16px;padding-top:14px;border-top:1px dashed var(--border);">
        <div class="panel-meta" style="margin-bottom:8px;">REN’S ANCHOR UPGRADE TERMINAL // COST: 5 SHARDS EACH</div>
        <div class="btn-row" style="margin-top:0;">
          <button type="button" class="term-btn gold" id="upg-heart" ${s.shards < 5 ? 'disabled' : ''}>
            HEART LV.${s.upgrades.cosmicHeartLevel + 1} (+DMG) [5]
          </button>
          <button type="button" class="term-btn gold" id="upg-bond" ${s.shards < 5 ? 'disabled' : ''}>
            BOND LV.${s.upgrades.continuumBondLevel + 1} (+FREEZE) [5]
          </button>
          <button type="button" class="term-btn gold" id="upg-boots" ${s.shards < 5 ? 'disabled' : ''}>
            BOOTS LV.${s.upgrades.gravityBootsLevel + 1} (+SPEED/3xJUMP) [5]
          </button>
          <a class="term-btn primary" href="./play.html" style="margin-left:auto;">DEPLOY TO ASTRAEA-9 →</a>
        </div>
      </div>
    </section>
  `;

  const vesperaVid = document.getElementById('vespera-stage-video') as HTMLVideoElement | null;
  const audioBtn = document.getElementById('btn-vespera-audio') as HTMLButtonElement | null;
  audioBtn?.addEventListener('click', () => {
    if (!vesperaVid || !audioBtn) return;
    shell.sfx.unlock();
    vesperaVid.muted = !vesperaVid.muted;
    if (vesperaVid.paused) void vesperaVid.play().catch(() => {});
    audioBtn.textContent = vesperaVid.muted ? '🔊 SOUND' : '🔇 MUTE';
  });

  const buy = (kind: 'heart' | 'bond' | 'boots') => {
    shell.sfx.unlock();
    const cur = loadState();
    if (cur.shards < 5) return;
    updateState((st) => {
      st.shards -= 5;
      if (kind === 'heart') st.upgrades.cosmicHeartLevel++;
      if (kind === 'bond') st.upgrades.continuumBondLevel++;
      if (kind === 'boots') st.upgrades.gravityBootsLevel++;
    });
    shell.triggerGoldenFlash();
    render();
  };

  document.getElementById('upg-heart')?.addEventListener('click', () => buy('heart'));
  document.getElementById('upg-bond')?.addEventListener('click', () => buy('bond'));
  document.getElementById('upg-boots')?.addEventListener('click', () => buy('boots'));

  startRadar();
}

function startRadar(): void {
  const canvas = document.getElementById('radar-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d')!;
  let sweep = 0;
  let coords: { id: string; x: number; y: number }[] = [];

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    for (const c of coords) {
      if (Math.hypot(mx - c.x, my - c.y) < 26) {
        selectedId = c.id;
        shell.sfx.unlock();
        shell.sfx.playShardPickup();
        render();
        return;
      }
    }
  });

  const frame = () => {
    const w = (canvas.width = canvas.clientWidth || 360);
    const h = (canvas.height = canvas.clientHeight || 220);
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) * 0.42;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 79, 121, 0.16)';
    [0.35, 0.68, 1].forEach((m) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * m, 0, Math.PI * 2);
      ctx.stroke();
    });

    sweep += 0.02;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, maxR, sweep - 0.35, sweep);
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 242, 255, 0.12)';
    ctx.fill();

    // Central Multiverse Abyss
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#07020c';
    ctx.fill();
    ctx.strokeStyle = '#ff4f79';
    ctx.lineWidth = 2;
    ctx.stroke();

    coords = RADAR_NODES.map((n) => ({
      id: n.id,
      x: cx + Math.cos(n.angle) * maxR * n.dist,
      y: cy + Math.sin(n.angle) * maxR * n.dist
    }));

    RADAR_NODES.forEach((n, idx) => {
      const p = coords[idx];
      ctx.strokeStyle = n.color;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.globalAlpha = 1;

      const sel = n.id === selectedId;
      ctx.beginPath();
      ctx.arc(p.x, p.y, sel ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.fill();
      if (sel) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
        ctx.strokeStyle = n.color;
        ctx.stroke();
      }

      ctx.fillStyle = '#eef4ff';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText(n.name.split(' // ')[1] || n.name, p.x + 10, p.y + 3);
    });

    radarRaf = requestAnimationFrame(frame);
  };
  radarRaf = requestAnimationFrame(frame);
}

render();
