import { SoundFX } from '../audio/SoundFX';
import { CrazyGamesSDK } from '../sdk/CrazyGamesSDK';
import { loadState, PageId, ThemeId, updateState } from './TerminalState';

const PAGES: { id: PageId; label: string; href: string }[] = [
  { id: 'hub', label: '00 HUB', href: './index.html' },
  { id: 'omen', label: '01 OMEN', href: './omen.html' },
  { id: 'anchor', label: '02 ANCHOR', href: './anchor.html' },
  { id: 'play', label: '03 ASTRAEA-9', href: './play.html' },
  { id: 'vespera', label: '04 NEO-VESPERA', href: './vespera.html' },
  { id: 'dossiers', label: '05 DOSSIERS', href: './dossiers.html' }
];

const THEMES: { id: ThemeId; key: string }[] = [
  { id: 'dorm', key: '1' },
  { id: 'anchor', key: '2' },
  { id: 'astraea', key: '3' },
  { id: 'vespera', key: '4' }
];

export interface TerminalShellHandle {
  sfx: SoundFX;
  setTheme: (theme: ThemeId, persist?: boolean) => void;
  triggerGlitch: () => void;
  triggerGoldenFlash: () => void;
  typeTextFast: (el: HTMLElement, text: string, onDone?: () => void) => () => void;
}

/**
 * Mounts the shared CRT Terminal background canvas, scanline/vignette layers,
 * golden flash layer, and compact floating page/theme bar across every HTML page.
 */
export function initTerminalShell(
  activePage: PageId,
  defaultTheme: ThemeId
): TerminalShellHandle {
  const persisted = loadState();
  const sfx = new SoundFX();
  sfx.muted = !persisted.sfxEnabled;

  const qaMode = new URLSearchParams(window.location.search).get('qa') === '1';
  CrazyGamesSDK.markLoadingStart();
  void CrazyGamesSDK.init(qaMode).finally(() => {
    CrazyGamesSDK.markLoadingStop();
  });

  CrazyGamesSDK.onExternalPauseChange((extPaused) => {
    sfx.setExternalSuspend(extPaused);
    if (activePage !== 'play') {
      document.querySelectorAll<HTMLVideoElement>('video').forEach((v) => {
        if (extPaused) {
          if (!v.paused) {
            v.dataset.pausedByExternal = '1';
            v.pause();
          }
        } else if (v.dataset.pausedByExternal === '1') {
          delete v.dataset.pausedByExternal;
          void v.play().catch(() => {});
        }
      });
    }
  });

  // Inject background + CRT + flash elements if not already present
  const ensureEl = <T extends HTMLElement>(id: string, tag: string): T => {
    let el = document.getElementById(id) as T | null;
    if (!el) {
      el = document.createElement(tag) as T;
      el.id = id;
      document.body.prepend(el);
    }
    return el;
  };

  ensureEl<HTMLDivElement>('crt-vignette', 'div');
  ensureEl<HTMLDivElement>('crt-scanlines', 'div');
  const flashEl = ensureEl<HTMLDivElement>('flash-overlay', 'div');
  const bgCanvas = ensureEl<HTMLCanvasElement>('bg-canvas', 'canvas');

  let currentTheme: ThemeId = persisted.themeOverride ?? defaultTheme;
  let crtOn = persisted.crtEnabled;

  const applyTheme = (t: ThemeId, persist = false) => {
    currentTheme = t;
    document.body.classList.remove('theme-dorm', 'theme-anchor', 'theme-astraea', 'theme-vespera');
    document.body.classList.add(`theme-${t}`);
    document.querySelectorAll<HTMLButtonElement>('[data-theme-dot]').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeDot === t);
    });
    if (persist) {
      updateState((s) => {
        s.themeOverride = t;
      });
    }
  };

  const applyCrt = (on: boolean) => {
    crtOn = on;
    document.body.classList.toggle('crt-on', on);
    const btn = document.getElementById('top-crt-btn');
    if (btn) btn.classList.toggle('on', on);
    updateState((s) => {
      s.crtEnabled = on;
    });
  };

  // Build floating top navigation bar
  let topBar = document.getElementById('top-bar');
  if (!topBar) {
    topBar = document.createElement('nav');
    topBar.id = 'top-bar';
    topBar.setAttribute('aria-label', 'Visual Tour Navigation');
    document.body.appendChild(topBar);
  }

  topBar.innerHTML = `
    <div class="bar-group">
      ${PAGES.map(
        (p) =>
          `<a class="bar-link ${p.id === activePage ? 'active' : ''}" href="${p.href}">${p.label}</a>`
      ).join('')}
    </div>
    <div class="bar-sep"></div>
    <div class="bar-group">
      ${THEMES.map(
        (t) =>
          `<button type="button" class="bar-btn" data-theme-dot="${t.id}" title="Theme ${t.key}">${t.key}</button>`
      ).join('')}
      <button type="button" class="bar-btn" id="top-crt-btn" title="Toggle CRT">CRT</button>
      <button type="button" class="bar-btn ${!sfx.muted ? 'on' : ''}" id="top-sfx-btn" title="Toggle Audio">${
        sfx.muted ? 'SFX:OFF' : 'SFX:ON'
      }</button>
    </div>
  `;

  applyTheme(currentTheme, false);
  applyCrt(crtOn);

  topBar.querySelectorAll<HTMLButtonElement>('[data-theme-dot]').forEach((b) => {
    b.addEventListener('click', () => {
      sfx.unlock();
      sfx.playTypeBlip();
      applyTheme(b.dataset.themeDot as ThemeId, true);
    });
  });

  document.getElementById('top-crt-btn')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.playTypeBlip();
    applyCrt(!crtOn);
  });

  document.getElementById('top-sfx-btn')?.addEventListener('click', () => {
    sfx.unlock();
    const muted = sfx.toggleMute();
    const btn = document.getElementById('top-sfx-btn')!;
    btn.textContent = muted ? 'SFX:OFF' : 'SFX:ON';
    btn.classList.toggle('on', !muted);
    updateState((s) => {
      s.sfxEnabled = !muted;
    });
  });

  // Global keyboard shortcuts (1-4 themes on non-play pages; 1/2 are Hero Swap on play.html)
  window.addEventListener('keydown', (e) => {
    if (activePage === 'play') return;
    if (e.key === '1') applyTheme('dorm', true);
    else if (e.key === '2') applyTheme('anchor', true);
    else if (e.key === '3') applyTheme('astraea', true);
    else if (e.key === '4') applyTheme('vespera', true);
  });

  // Cracked-glass & drifting cosmic dust background loop (disabled on play.html to avoid dual-canvas 60fps contention)
  if (activePage === 'play') {
    bgCanvas.style.display = 'none';
  } else {
    const ctx = bgCanvas.getContext('2d')!;
    let bgW = 0;
    let bgH = 0;
    let cracks: { x: number; y: number }[][] = [];
    const dust = Array.from({ length: 55 }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 900,
      r: Math.random() * 1.7 + 0.5,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -Math.random() * 0.26 - 0.06,
      a: Math.random() * 0.5 + 0.15
    }));

    const genCracks = () => {
      cracks = [];
      const origins = [
        { x: bgW * 0.13, y: bgH * 0.22 },
        { x: bgW * 0.87, y: bgH * 0.74 }
      ];
      for (const o of origins) {
        for (let i = 0; i < 5; i++) {
          let ang = (Math.PI * 2 * i) / 5 + Math.random() * 0.45;
          let cx = o.x;
          let cy = o.y;
          const pts = [{ x: cx, y: cy }];
          for (let s = 0; s < 4; s++) {
            const len = 34 + Math.random() * 54;
            ang += (Math.random() - 0.5) * 0.65;
            cx += Math.cos(ang) * len;
            cy += Math.sin(ang) * len;
            pts.push({ x: cx, y: cy });
          }
          cracks.push(pts);
        }
      }
    };

    const resize = () => {
      bgW = bgCanvas.width = window.innerWidth;
      bgH = bgCanvas.height = window.innerHeight;
      genCracks();
    };
    window.addEventListener('resize', resize);
    resize();

    const getColors = () => {
      switch (currentTheme) {
        case 'anchor':
          return { dust: '#4af2a1', crack: 'rgba(255,212,121,0.12)' };
        case 'astraea':
          return { dust: '#d9a7ff', crack: 'rgba(255,179,71,0.13)' };
        case 'vespera':
          return { dust: '#ff4f79', crack: 'rgba(56,242,255,0.13)' };
        default:
          return { dust: '#8ee8ff', crack: 'rgba(255,59,92,0.12)' };
      }
    };

    const drawBg = () => {
      ctx.clearRect(0, 0, bgW, bgH);
      const col = getColors();
      ctx.strokeStyle = col.crack;
      ctx.lineWidth = 1;
      for (const pts of cracks) {
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
      }
      for (const d of dust) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) d.y = bgH + 10;
        if (d.x < -10) d.x = bgW + 10;
        if (d.x > bgW + 10) d.x = -10;
        ctx.globalAlpha = d.a;
        ctx.fillStyle = col.dust;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(drawBg);
    };
    requestAnimationFrame(drawBg);
  }

  const triggerGlitch = () => {
    const main = document.getElementById('main-container');
    if (!main) return;
    main.classList.remove('glitch-hit');
    void main.offsetWidth;
    main.classList.add('glitch-hit');
    sfx.playRealityCrack();
  };

  const triggerGoldenFlash = () => {
    flashEl.classList.add('active');
    sfx.playRadiantChirp();
    setTimeout(() => flashEl.classList.remove('active'), 240);
  };

  const typeTextFast = (el: HTMLElement, text: string, onDone?: () => void) => {
    let idx = 0;
    let cancelled = false;
    el.textContent = '';

    const step = () => {
      if (cancelled) return;
      idx = Math.min(text.length, idx + 2);
      el.textContent = text.slice(0, idx);
      if (idx % 6 === 0) sfx.playTypeBlip();
      if (idx < text.length) {
        setTimeout(step, 6);
      } else {
        el.innerHTML = `${text}<span class="cursor"></span>`;
        if (onDone) onDone();
      }
    };
    setTimeout(step, 6);

    return () => {
      cancelled = true;
      el.innerHTML = `${text}<span class="cursor"></span>`;
      if (onDone) onDone();
    };
  };

  return {
    sfx,
    setTheme: applyTheme,
    triggerGlitch,
    triggerGoldenFlash,
    typeTextFast
  };
}
