import '../theme/terminal.css';
import { initTerminalShell } from '../theme/TerminalShell';
import { loadState, updateState } from '../theme/TerminalState';

const shell = initTerminalShell('anchor', 'anchor');
const container = document.getElementById('main-container')!;

const BEATS = [
  { speaker: 'KARY', spClass: 'sp-kary', text: 'Andromeda’s abyss is tearing space apart. Void leaks through every crack.' },
  { speaker: 'KARY', spClass: 'sp-kary', text: 'Kael carries the Cosmic Heart. Ren holds the Earth Anchor.' },
  { speaker: 'REN', spClass: 'sp-ren', text: 'Feather Beacon locked. Don’t get eaten by a black hole, Kael.' }
];

let beatIdx = 0;
let locked = loadState().anchorLocked;
let rafId = 0;
let phase = 0;
let cancelType: (() => void) | null = null;

function render(): void {
  if (rafId) cancelAnimationFrame(rafId);
  const b = BEATS[beatIdx];

  container.innerHTML = `
    <section class="term-panel">
      <div class="panel-header">
        <span class="panel-title">02 // ACT II — EARTH ANCHOR &amp; STAR MAP</span>
        <span class="panel-meta">BEACON: <b class="${locked ? 'c-ok' : 'c-gold'}">${locked ? '100% LOCKED' : 'STANDBY'}</b></span>
      </div>

      <div class="split-grid">
        <div>
          <div class="tour-stage-frame" style="margin-bottom:0;">
            <img src="./tour/tour-kary.jpg" alt="Kary Hologram Star Map" />
            <span class="tour-badge">FEATHER BEACON</span>
          </div>
        </div>

        <div>
          <div class="mini-canvas-wrap">
            <canvas id="sync-canvas"></canvas>
          </div>
          <div class="btn-row">
            <button type="button" class="term-btn gold" id="btn-lock" style="width:100%;">
              ${locked ? '✓ ANCHOR FREQUENCY LOCKED' : 'LOCK ANCHOR FREQUENCY'}
            </button>
          </div>
        </div>
      </div>

      <div style="margin-top:14px;">
        <div class="speaker-badge ${b.spClass}">${b.speaker}</div>
        <div class="dialogue-box" id="anchor-line"></div>
        <div class="btn-row">
          <button type="button" class="term-btn" id="btn-prev" ${beatIdx === 0 ? 'disabled' : ''}>← PREV</button>
          <button type="button" class="term-btn" id="btn-next" ${beatIdx === BEATS.length - 1 ? 'disabled' : ''}>NEXT →</button>
        </div>
      </div>

      <a class="portal-next" href="./play.html">
        <img class="portal-thumb" src="./tour/tour-astraea.jpg" alt="Planet Astraea-9" />
        <div class="portal-meta">
          <div class="portal-eyebrow">ENTER FRACTURE // ACT III PLAYABLE 2D GAME</div>
          <div class="portal-label">03 PLANET ASTRAEA-9 ARENA →</div>
        </div>
      </a>
    </section>
  `;

  cancelType?.();
  cancelType = shell.typeTextFast(document.getElementById('anchor-line')!, b.text);

  document.getElementById('btn-prev')?.addEventListener('click', () => {
    if (beatIdx > 0) {
      beatIdx--;
      render();
    }
  });

  document.getElementById('btn-next')?.addEventListener('click', () => {
    if (beatIdx < BEATS.length - 1) {
      beatIdx++;
      render();
    }
  });

  document.getElementById('btn-lock')?.addEventListener('click', () => {
    shell.sfx.unlock();
    locked = true;
    beatIdx = 2;
    updateState((s) => {
      s.anchorLocked = true;
    });
    shell.triggerGoldenFlash();
    render();
  });

  startSyncWave();
}

function startSyncWave(): void {
  const canvas = document.getElementById('sync-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d')!;

  const frame = () => {
    const w = (canvas.width = canvas.clientWidth || 360);
    const h = (canvas.height = canvas.clientHeight || 220);
    phase += 0.06;
    ctx.clearRect(0, 0, w, h);

    // Center axis & twin galaxy sync waveforms
    ctx.strokeStyle = 'rgba(74, 242, 161, 0.16)';
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Milky Way wave
    ctx.strokeStyle = '#4af2a1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const y = h / 2 + Math.sin(x * 0.03 + phase) * (locked ? 24 : 34);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Andromeda wave (aligns cleanly when locked)
    ctx.strokeStyle = locked ? '#ffd479' : '#ff3b5c';
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const offset = locked ? 0 : 1.7;
      const y = h / 2 + Math.sin(x * 0.03 + phase + offset) * (locked ? 24 : 42);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = locked ? '#ffd479' : '#4af2a1';
    ctx.font = '700 11px JetBrains Mono, monospace';
    ctx.fillText(locked ? 'MILKY WAY <-> ANDROMEDA // SYNC 100%' : 'MILKY WAY <-> ANDROMEDA // DRIFTING', 12, 22);

    rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);
}

render();
