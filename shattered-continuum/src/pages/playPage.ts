import '../theme/terminal.css';
import { ArenaGame2D, StartMode2D } from '../game2d/ArenaGame2D';
import { initTerminalShell } from '../theme/TerminalShell';
import { loadState, updateState } from '../theme/TerminalState';

const shell = initTerminalShell('play', 'astraea');
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const overlay = document.getElementById('play-overlay')!;
const overlayCard = document.getElementById('play-overlay-card')!;

const btnHeroKael = document.getElementById('btn-hero-kael') as HTMLButtonElement;
const btnHeroVex = document.getElementById('btn-hero-vex') as HTMLButtonElement;
const heroLabelName = document.getElementById('hero-label-name')!;
const slotFireName = document.getElementById('slot-fire-name')!;

const riftStrip = document.getElementById('rift-hud-strip')!;
const riftStripBadge = document.getElementById('rift-strip-badge')!;
const riftStripTelemetry = document.getElementById('rift-strip-telemetry')!;
const btnStripAudio = document.getElementById('btn-strip-audio') as HTMLButtonElement;
const btnStripReplay = document.getElementById('btn-strip-replay') as HTMLButtonElement;
const btnEndlessWaves = document.getElementById('btn-endless-waves') as HTMLButtonElement;
const btnOpenCinema = document.getElementById('btn-open-cinema') as HTMLButtonElement;
const btnStripNextWorld = document.getElementById('btn-strip-next-world')!;

const riftOverlay = document.getElementById('rift-finale-overlay')!;
const riftVideo = document.getElementById('rift-finale-video') as HTMLVideoElement;
const riftTs = document.getElementById('rift-finale-ts')!;
const riftShardsPill = document.getElementById('rift-shards-pill')!;
const riftAudioBtn = document.getElementById('btn-rift-audio') as HTMLButtonElement;
const btnCloseCinema = document.getElementById('btn-close-cinema') as HTMLButtonElement;

const jumpBossBtn = document.getElementById('btn-jump-boss') as HTMLButtonElement;
const jumpRiftBtn = document.getElementById('btn-jump-rift') as HTMLButtonElement;

const persisted = loadState();
const params = new URLSearchParams(window.location.search);
const initialMode: StartMode2D =
  params.get('boss') === '1'
    ? 'boss'
    : params.get('rift') === '1'
      ? 'rift'
      : params.get('skipIntro') === '1'
        ? 'zone1'
        : 'dorm';

function syncStripAudioLabel(): void {
  btnStripAudio.textContent = game.isRiftMuted() ? '🔊 RIFT AUDIO' : '🔇 MUTE RIFT';
}

function releaseButtonFocus(e: MouseEvent): void {
  (e.currentTarget as HTMLElement | null)?.blur?.();
}

const game = new ArenaGame2D(canvas, shell.sfx, {
  onDormThresholdCrossed: () => {
    shell.triggerGoldenFlash();
  },
  onBossZoneEntered: () => {
    shell.triggerGlitch();
  },
  onHeroChanged: (hero) => {
    btnHeroKael.classList.toggle('active', hero === 'kael');
    btnHeroVex.classList.toggle('active', hero === 'vex');
    heroLabelName.textContent = hero === 'vex' ? 'VEX // VALKYRIE' : 'KAEL // COSMIC HEART';
    slotFireName.textContent = hero === 'vex' ? 'Katanas' : 'Vortex';
  },
  onShardChange: (runShards) => {
    updateState((s) => {
      s.shards = persisted.shards + runShards;
    });
  },
  onVictory: (runShards) => {
    const updated = updateState((s) => {
      s.shards = persisted.shards + runShards;
      s.bossDefeated = true;
    });
    shell.triggerGlitch();
    riftShardsPill.textContent = `SHARDS: ${updated.shards}`;
    syncStripAudioLabel();
  },
  onDefeat: (runShards) => {
    updateState((s) => {
      s.shards = persisted.shards + runShards;
    });
    showDefeatModal();
  },
  onRiftProximityChange: (nearRift, climaxOpen) => {
    if (!nearRift) {
      riftStrip.classList.add('hidden');
      return;
    }
    riftStrip.classList.remove('hidden');
    if (nearRift === 'climax' || climaxOpen) {
      riftStripBadge.textContent = 'SKY BREACH // HEROES FIGHTING';
      btnEndlessWaves.classList.remove('hidden');
      btnOpenCinema.classList.remove('hidden');
      btnStripNextWorld.classList.remove('hidden');
    } else {
      riftStripBadge.textContent = 'DORM 4B FRACTURE';
      btnEndlessWaves.classList.add('hidden');
      btnOpenCinema.classList.add('hidden');
      btnStripNextWorld.classList.add('hidden');
    }
    syncStripAudioLabel();
  },
  onEnterNextWorldPortal: () => {
    shell.triggerGoldenFlash();
    window.setTimeout(() => {
      window.location.href = './vespera.html';
    }, 360);
  }
});

game.upgrades = { ...persisted.upgrades };

function showDefeatModal(): void {
  shell.triggerGlitch();
  riftOverlay.classList.add('hidden');
  riftVideo.pause();
  overlay.classList.remove('hidden');
  overlayCard.innerHTML = `
    <div class="panel-header">
      <span class="panel-title c-accent">ANCHOR SIGNAL LOST</span>
      <span class="panel-meta">ASTRAEA-9</span>
    </div>
    <div class="dialogue-box" style="min-height:auto;font-size:13px;">
      Hold [Q] Aether Shield (tap for Perfect Parry), [SHIFT] Phantom Dodge, [LMB] Sword, [TAB] Hero Swap.
    </div>
    <div class="btn-row">
      <button type="button" tabindex="-1" class="term-btn gold" id="btn-retry-z1">RETRY ZONE 1</button>
      <button type="button" tabindex="-1" class="term-btn primary" id="btn-retry-boss">RETRY BOSS ARENA</button>
    </div>
  `;

  document.getElementById('btn-retry-z1')?.addEventListener('click', () => {
    overlay.classList.add('hidden');
    game.start('zone1');
  });
  document.getElementById('btn-retry-boss')?.addEventListener('click', () => {
    overlay.classList.add('hidden');
    game.start('boss');
  });
}

btnHeroKael.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  game.swapHero('kael');
});

btnHeroVex.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  game.swapHero('vex');
});

btnStripAudio.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  game.toggleRiftAudio();
  syncStripAudioLabel();
});

btnStripReplay.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  game.replayActiveRift();
});

btnEndlessWaves.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  game.startEndlessWaves();
});

btnOpenCinema.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  game.setPaused(true);
  riftOverlay.classList.remove('hidden');
  riftVideo.currentTime = 0;
  riftVideo.muted = !loadState().sfxEnabled;
  void riftVideo.play().catch(() => {
    riftVideo.muted = true;
    void riftVideo.play().catch(() => {});
  });
  riftAudioBtn.textContent = riftVideo.muted ? '🔊 UNMUTE' : '🔇 MUTE';
});

btnCloseCinema.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  riftVideo.pause();
  riftOverlay.classList.add('hidden');
  game.setPaused(false);
});

riftAudioBtn.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  riftVideo.muted = !riftVideo.muted;
  if (riftVideo.paused) void riftVideo.play().catch(() => {});
  riftAudioBtn.textContent = riftVideo.muted ? '🔊 UNMUTE' : '🔇 MUTE';
});

riftVideo.addEventListener('timeupdate', () => {
  const t = riftVideo.currentTime || 0;
  if (t < 3.0) riftTs.textContent = '00:00:02 // NEO-VESPERA — HERO #2: VEX ENGAGED';
  else if (t < 6.2) riftTs.textContent = '00:00:05 // ECLIPSE VALE — HERO #3: LYRA';
  else if (t < 8.5) riftTs.textContent = '00:00:08 // CRYO-COMET — HERO #4: ORION';
  else riftTs.textContent = '00:00:10 // KAEL & KARY — READY TO LEAP';
});

jumpBossBtn.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  overlay.classList.add('hidden');
  riftOverlay.classList.add('hidden');
  riftVideo.pause();
  game.start('boss');
});

jumpRiftBtn.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  overlay.classList.add('hidden');
  riftOverlay.classList.add('hidden');
  riftVideo.pause();
  game.start('rift');
});

window.setInterval(() => {
  if (!riftStrip.classList.contains('hidden')) {
    const next = game.getRiftTelemetry();
    if (riftStripTelemetry.textContent !== next) {
      riftStripTelemetry.textContent = next;
    }
  }
}, 250);

game.start(initialMode);
