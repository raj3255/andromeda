import '../theme/terminal.css';
import { initTerminalShell } from '../theme/TerminalShell';

const shell = initTerminalShell('omen', 'dorm');
const container = document.getElementById('main-container')!;

const BEATS = [
  {
    speaker: 'REN',
    spClass: 'sp-ren',
    text: '00:00 — Sky fractured. Something just stepped out of Kael’s chest.'
  },
  {
    speaker: 'ALERT',
    spClass: 'sp-vex',
    text: 'Segmented bamboo neck rising. Crimson-eyed mask locked onto Ren.'
  },
  {
    speaker: 'KARY',
    spClass: 'sp-kary',
    text: 'Chirp! — Golden stardust shatters the mask. Soul restored.'
  }
];

let beatIdx = 0;
let clipMode = true;
let cancelType: (() => void) | null = null;

function render(): void {
  const b = BEATS[beatIdx];
  container.innerHTML = `
    <section class="term-panel">
      <div class="panel-header">
        <span class="panel-title">01 // ACT I — THE MIDNIGHT OMEN</span>
        <span class="panel-meta">
          <button type="button" class="term-btn" id="btn-toggle-clip" style="padding:3px 9px;font-size:10px;">
            ${clipMode ? '▣ TOUR ART' : '▶ MOTION CLIP'}
          </button>
        </span>
      </div>

      <div class="tour-stage-frame">
        ${
          clipMode
            ? `<video src="./story/act1_video.mp4" autoplay loop muted playsinline></video>`
            : `<img src="./tour/tour-dorm.jpg" alt="Dorm Midnight Omen" />`
        }
        <span class="tour-badge">DORM 4B // 00:00</span>
      </div>

      <div class="speaker-badge ${b.spClass}">${b.speaker}</div>
      <div class="dialogue-box" id="omen-line"></div>

      <div class="btn-row">
        <button type="button" class="term-btn" id="btn-prev" ${beatIdx === 0 ? 'disabled' : ''}>← PREV</button>
        <button type="button" class="term-btn gold" id="btn-flash">[SPACE: KARY GOLDEN BURST]</button>
        <button type="button" class="term-btn" id="btn-next" ${beatIdx === BEATS.length - 1 ? 'disabled' : ''}>NEXT →</button>
      </div>

      <a class="portal-next" href="./anchor.html">
        <img class="portal-thumb" src="./tour/tour-kary.jpg" alt="Earth Anchor" />
        <div class="portal-meta">
          <div class="portal-eyebrow">NEXT TOUR STOP // ACT II</div>
          <div class="portal-label">02 EARTH ANCHOR &amp; STAR MAP →</div>
        </div>
      </a>
    </section>
  `;

  const lineEl = document.getElementById('omen-line')!;
  cancelType?.();
  cancelType = shell.typeTextFast(lineEl, b.text);

  document.getElementById('btn-toggle-clip')?.addEventListener('click', () => {
    shell.sfx.unlock();
    clipMode = !clipMode;
    render();
  });

  document.getElementById('btn-prev')?.addEventListener('click', () => {
    if (beatIdx > 0) {
      beatIdx--;
      render();
    }
  });

  document.getElementById('btn-next')?.addEventListener('click', () => {
    if (beatIdx < BEATS.length - 1) {
      beatIdx++;
      if (beatIdx === 1) shell.triggerGlitch();
      if (beatIdx === 2) shell.triggerGoldenFlash();
      render();
    }
  });

  document.getElementById('btn-flash')?.addEventListener('click', () => {
    shell.sfx.unlock();
    shell.triggerGoldenFlash();
    beatIdx = 2;
    render();
  });
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    shell.sfx.unlock();
    shell.triggerGoldenFlash();
    beatIdx = 2;
    render();
  } else if (e.code === 'ArrowRight' && beatIdx < BEATS.length - 1) {
    beatIdx++;
    render();
  } else if (e.code === 'ArrowLeft' && beatIdx > 0) {
    beatIdx--;
    render();
  }
});

render();
