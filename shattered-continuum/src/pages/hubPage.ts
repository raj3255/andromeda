import '../theme/terminal.css';
import { initTerminalShell } from '../theme/TerminalShell';
import { loadState } from '../theme/TerminalState';
import { mountStalkerTourCanvas } from '../theme/TourArtCanvas';

const shell = initTerminalShell('hub', 'dorm');
const container = document.getElementById('main-container')!;

const TITLE_ASCII = [
  '███████╗██╗  ██╗ █████╗ ████████╗████████╗███████╗██████╗ ███████╗██████╗ ',
  '██╔════╝██║  ██║██╔══██╗╚══██╔══╝╚══██╔══╝██╔════╝██╔══██╗██╔════╝██╔══██╗',
  '███████╗███████║███████║   ██║      ██║   █████╗  ██████╔╝█████╗  ██║  ██║',
  '╚════██║██╔══██║██╔══██║   ██║      ██║   ██╔══╝  ██╔══██╗██╔══╝  ██║  ██║',
  '███████║██║  ██║██║  ██║   ██║      ██║   ███████╗██║  ██║███████╗██████╔╝',
  '╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚══════╝╚═╝  ╚═╝╚══════╝╚═════╝ '
].join('\n');

const BOOT_LINES = [
  { text: 'EARTH ANCHOR // DORM 4B // 00:00:00', cls: 'c-fg' },
  { text: '> Glass-like sky fracture detected', cls: 'c-dim' },
  { text: '> Void Mimic bamboo-neck anomaly [ALERT]', cls: 'c-accent', glitch: true },
  { text: '> KARY golden burst countermeasure [OK]', cls: 'c-gold', flash: true },
  { text: '> Visual Tour portals armed: 5 destinations ready', cls: 'c-ok' }
];

let bootToken = 0;
let memoryBooted = false;

function isBooted(): boolean {
  if (memoryBooted) return true;
  try {
    return window.sessionStorage.getItem('sc_booted') === '1';
  } catch {
    return false;
  }
}

function markBooted(): void {
  memoryBooted = true;
  try {
    window.sessionStorage.setItem('sc_booted', '1');
  } catch {
    // Ignore blocked third-party storage SecurityError
  }
}

function sleep(ms: number, token: number): Promise<boolean> {
  return new Promise((res) => setTimeout(() => res(token === bootToken), ms));
}

async function runFastBoot(): Promise<void> {
  bootToken++;
  const token = bootToken;

  container.innerHTML = `
    <section class="term-panel">
      <div class="panel-header">
        <span class="panel-title">SHATTERED CONTINUUM // BOOT</span>
        <span class="panel-meta"><button type="button" class="term-btn" id="btn-skip-boot" style="padding:3px 8px;font-size:10px;">SKIP [SPACE]</button></span>
      </div>
      <div id="boot-lines"></div>
    </section>
  `;

  document.getElementById('btn-skip-boot')?.addEventListener('click', () => {
    bootToken++;
    markBooted();
    renderHub();
  });

  const wrap = document.getElementById('boot-lines')!;
  for (const item of BOOT_LINES) {
    if (token !== bootToken) return;
    const div = document.createElement('div');
    div.className = `boot-line ${item.cls}`;
    wrap.appendChild(div);
    div.textContent = item.text;
    shell.sfx.playTypeBlip();
    if (item.glitch) shell.triggerGlitch();
    if (item.flash) shell.triggerGoldenFlash();
    if (!(await sleep(140, token))) return;
  }

  markBooted();
  renderHub();
}

function renderHub(): void {
  bootToken++;
  const state = loadState();

  container.innerHTML = `
    <section class="term-panel">
      <div class="panel-header">
        <span class="panel-title">SHATTERED CONTINUUM // VISUAL TOUR HUB</span>
        <span class="panel-meta">CLICK ANY SCENE TO ENTER PAGE</span>
      </div>

      <pre class="ascii-title">${TITLE_ASCII}</pre>
      <div class="tagline">“Unlock Heroes. Bend Time. Save Every Reality.”</div>

      <div class="status-ticker">
        <span>ANCHOR: <b>${state.anchorLocked ? 'LOCKED' : 'REN'}</b></span>
        <span>HERO #1: <b>KAEL</b></span>
        <span>HERO #2: <b>VEX</b></span>
        <span>SHARDS: <b>${state.shards}</b></span>
      </div>

      <div class="btn-row" style="margin:0 0 12px;gap:8px;justify-content:center;">
        <a class="term-btn gold" id="btn-hub-play" href="./play.html" style="font-size:13px;padding:9px 16px;">▶ PLAY NOW — ASTRAEA-9 ARENA</a>
        <a class="term-btn primary" id="btn-hub-boss" href="./play.html?boss=1" style="font-size:13px;padding:9px 14px;">⚔ FIGHT BOSS</a>
      </div>

      <div class="tour-grid">
        <a class="tour-card" href="./omen.html">
          <div class="tour-img-wrap">
            <video src="./story/act1_video.mp4" autoplay loop muted playsinline poster="./tour/tour-dorm.jpg"></video>
            <span class="tour-badge">01 // LIVE FEED</span>
          </div>
          <div class="tour-body">
            <div class="tour-title-row">
              <span>DORM MIDNIGHT OMEN</span>
              <span class="tour-go">OPEN →</span>
            </div>
            <div class="tour-cap">Sky fractures. Bamboo-neck shadow rises.</div>
          </div>
        </a>

        <a class="tour-card" href="./anchor.html">
          <div class="tour-img-wrap">
            <img src="./tour/tour-kary.jpg" alt="Earth Anchor" />
            <span class="tour-badge">02 // ACT II</span>
          </div>
          <div class="tour-body">
            <div class="tour-title-row">
              <span>KARY &amp; EARTH ANCHOR</span>
              <span class="tour-go">OPEN →</span>
            </div>
            <div class="tour-cap">Cosmic Heart wakes. Sync Ren’s beacon.</div>
          </div>
        </a>

        <a class="tour-card" href="./play.html">
          <div class="tour-img-wrap">
            <img src="./tour/tour-astraea.jpg" alt="Astraea-9 Playable" />
            <span class="tour-badge">03 // PLAYABLE</span>
          </div>
          <div class="tour-body">
            <div class="tour-title-row">
              <span>ASTRAEA-9 ARENA</span>
              <span class="tour-go">PLAY →</span>
            </div>
            <div class="tour-cap">Freeze falling meteors. Shatter Void Mimics.</div>
          </div>
        </a>

        <a class="tour-card" href="./play.html?boss=1">
          <div class="tour-img-wrap">
            <canvas id="card-stalker-canvas"></canvas>
            <span class="tour-badge">03B // BOSS</span>
          </div>
          <div class="tour-body">
            <div class="tour-title-row">
              <span>THE HOLLOW STALKER</span>
              <span class="tour-go">FIGHT →</span>
            </div>
            <div class="tour-cap">Break Void Mask. Fire Supernova Strike.</div>
          </div>
        </a>

        <a class="tour-card" href="./vespera.html">
          <div class="tour-img-wrap">
            <video src="./story/rift_finale.mp4" autoplay loop muted playsinline></video>
            <span class="tour-badge">04 // NEXT PART</span>
          </div>
          <div class="tour-body">
            <div class="tour-title-row">
              <span>NEO-VESPERA // VEX</span>
              <span class="tour-go">ENTER →</span>
            </div>
            <div class="tour-cap">Vex, Lyra &amp; Orion fight across fracturing worlds.</div>
          </div>
        </a>
      </div>

      <div class="btn-row">
        <a class="term-btn" href="./dossiers.html">[05 // CHARACTER &amp; THREAT DOSSIERS →]</a>
        <button type="button" class="term-btn" id="btn-replay-boot" style="margin-left:auto;">↻ REPLAY BOOT</button>
      </div>
    </section>
  `;

  const stalkerCanvas = document.getElementById('card-stalker-canvas') as HTMLCanvasElement | null;
  if (stalkerCanvas) mountStalkerTourCanvas(stalkerCanvas);

  document.getElementById('btn-replay-boot')?.addEventListener('click', () => {
    shell.sfx.unlock();
    void runFastBoot();
  });
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && document.getElementById('boot-lines')) {
    e.preventDefault();
    bootToken++;
    markBooted();
    renderHub();
  }
});

if (isBooted()) {
  renderHub();
} else {
  void runFastBoot();
}
