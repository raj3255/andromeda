import '../theme/terminal.css';
import { ArenaGame2D, StartMode2D } from '../game2d/ArenaGame2D';
import { CrazyGamesSDK } from '../sdk/CrazyGamesSDK';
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
const btnBonusShardsAd = document.getElementById('btn-bonus-shards-ad') as HTMLButtonElement;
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
const pauseGameBtn = document.getElementById('btn-pause-game') as HTMLButtonElement | null;

const params = new URLSearchParams(window.location.search);
const qaMode = params.get('qa') === '1';
const initialMode: StartMode2D =
  params.get('boss') === '1'
    ? 'boss'
    : params.get('rift') === '1'
      ? 'rift'
      : params.get('skipIntro') === '1'
        ? 'zone1'
        : 'dorm';

let baseBankedShards = loadState().shards;
let reviveUsedThisRun = false;
let bonusShardsClaimedThisRun = false;
let userPaused = false;
let externalPaused = false;

function syncStripAudioLabel(): void {
  btnStripAudio.textContent = game.isRiftMuted() ? '🔊 RIFT AUDIO' : '🔇 MUTE RIFT';
}

function releaseButtonFocus(e: MouseEvent): void {
  (e.currentTarget as HTMLElement | null)?.blur?.();
}

function isModalOpen(): boolean {
  return !overlay.classList.contains('hidden') || !riftOverlay.classList.contains('hidden');
}

function syncPauseAndGameplay(): void {
  const shouldPauseGame = !game.active || userPaused || externalPaused || isModalOpen();
  game.setPaused(shouldPauseGame);

  if (externalPaused && !riftVideo.paused) {
    riftVideo.dataset.pausedByExternal = '1';
    riftVideo.pause();
  } else if (!externalPaused && riftVideo.dataset.pausedByExternal === '1') {
    delete riftVideo.dataset.pausedByExternal;
    if (!riftOverlay.classList.contains('hidden')) {
      void riftVideo.play().catch(() => {});
    }
  }

  if (game.active && !shouldPauseGame) {
    CrazyGamesSDK.gameplayStart();
  } else {
    CrazyGamesSDK.gameplayStop();
  }
}

function startRun(mode: StartMode2D): void {
  baseBankedShards = loadState().shards;
  reviveUsedThisRun = false;
  bonusShardsClaimedThisRun = false;
  userPaused = false;
  overlay.classList.add('hidden');
  riftOverlay.classList.add('hidden');
  riftVideo.pause();
  btnBonusShardsAd.classList.add('hidden');
  game.start(mode);
  syncPauseAndGameplay();
}

function togglePauseModal(force?: boolean): void {
  if (!riftOverlay.classList.contains('hidden')) {
    if (force !== true) {
      riftVideo.pause();
      riftOverlay.classList.add('hidden');
      syncPauseAndGameplay();
    }
    return;
  }

  // Do not toggle pause while defeat modal is displayed
  if (!game.active && !overlay.classList.contains('hidden')) return;

  const nextPaused = force ?? !userPaused;
  userPaused = nextPaused;
  if (nextPaused) {
    overlay.classList.remove('hidden');
    overlayCard.innerHTML = `
      <div class="panel-header">
        <span class="panel-title c-fg">PAUSED // EARTH ANCHOR HOLD</span>
        <span class="panel-meta">ASTRAEA-9</span>
      </div>
      <div class="dialogue-box" style="min-height:auto;font-size:13px;">
        Hold [Q] Omni-Reflect Shield, [SHIFT] Phantom Dodge, [E] Stasis Dome, [F] Overdrive, [TAB] Hero Swap.
      </div>
      <div class="btn-row">
        <button type="button" tabindex="-1" class="term-btn gold" id="btn-pause-resume">▶ RESUME [ESC]</button>
        <button type="button" tabindex="-1" class="term-btn" id="btn-pause-retry-z1">RETRY ZONE 1</button>
        <button type="button" tabindex="-1" class="term-btn primary" id="btn-pause-retry-boss">BOSS ARENA</button>
        <a class="term-btn" href="./index.html" style="margin-left:auto;">← 00 HUB</a>
      </div>
    `;
    document.getElementById('btn-pause-resume')?.addEventListener('click', (e) => {
      releaseButtonFocus(e);
      togglePauseModal(false);
    });
    document.getElementById('btn-pause-retry-z1')?.addEventListener('click', (e) => {
      releaseButtonFocus(e);
      CrazyGamesSDK.requestMidgameAd(() => startRun('zone1'));
    });
    document.getElementById('btn-pause-retry-boss')?.addEventListener('click', (e) => {
      releaseButtonFocus(e);
      CrazyGamesSDK.requestMidgameAd(() => startRun('boss'));
    });
  } else {
    overlay.classList.add('hidden');
  }
  syncPauseAndGameplay();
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
    heroLabelName.textContent = hero === 'vex' ? 'VEX // VALKYRIE' : 'KAEL // KNIGHT';
    slotFireName.textContent = hero === 'vex' ? 'Katanas' : 'Saber';
  },
  onShardChange: (runShards) => {
    updateState((s) => {
      s.shards = baseBankedShards + runShards;
    });
  },
  onVictory: (runShards) => {
    const updated = updateState((s) => {
      s.shards = baseBankedShards + runShards;
      s.bossDefeated = true;
    });
    shell.triggerGlitch();
    CrazyGamesSDK.happytime();
    riftShardsPill.textContent = `SHARDS: ${updated.shards}`;
    if (!bonusShardsClaimedThisRun) {
      btnBonusShardsAd.classList.remove('hidden');
    }
    syncStripAudioLabel();
  },
  onDefeat: (runShards) => {
    updateState((s) => {
      s.shards = baseBankedShards + runShards;
    });
    CrazyGamesSDK.gameplayStop();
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
      if (!bonusShardsClaimedThisRun) {
        btnBonusShardsAd.classList.remove('hidden');
      }
      btnEndlessWaves.classList.remove('hidden');
      btnOpenCinema.classList.remove('hidden');
      btnStripNextWorld.classList.remove('hidden');
    } else {
      riftStripBadge.textContent = 'DORM 4B FRACTURE';
      btnBonusShardsAd.classList.add('hidden');
      btnEndlessWaves.classList.add('hidden');
      btnOpenCinema.classList.add('hidden');
      btnStripNextWorld.classList.add('hidden');
    }
    syncStripAudioLabel();
  },
  onEnterNextWorldPortal: () => {
    CrazyGamesSDK.gameplayStop();
    shell.triggerGoldenFlash();
    window.setTimeout(() => {
      window.location.href = './vespera.html';
    }, 360);
  },
  onTogglePause: () => {
    togglePauseModal();
  }
});

game.upgrades = { ...loadState().upgrades };

function showDefeatModal(): void {
  shell.triggerGlitch();
  riftOverlay.classList.add('hidden');
  riftVideo.pause();
  userPaused = false;
  overlay.classList.remove('hidden');
  overlayCard.innerHTML = `
    <div class="panel-header">
      <span class="panel-title c-accent">ANCHOR SIGNAL LOST</span>
      <span class="panel-meta">ASTRAEA-9</span>
    </div>
    <div class="dialogue-box" style="min-height:auto;font-size:13px;">
      Hold [Q] Omni-Reflect Shield, [SHIFT] Phantom Dodge, [LMB] Saber, [TAB] Hero Swap.
    </div>
    <div class="btn-row">
      ${
        !reviveUsedThisRun
          ? '<button type="button" tabindex="-1" class="term-btn gold" id="btn-revive-ad">▶ WATCH AD: REVIVE + 100% OVERDRIVE</button>'
          : ''
      }
      <button type="button" tabindex="-1" class="term-btn" id="btn-retry-z1">RETRY ZONE 1</button>
      <button type="button" tabindex="-1" class="term-btn primary" id="btn-retry-boss">RETRY BOSS ARENA</button>
    </div>
  `;

  document.getElementById('btn-revive-ad')?.addEventListener('click', (e) => {
    releaseButtonFocus(e);
    shell.sfx.unlock();
    CrazyGamesSDK.requestRewardedAd({
      onReward: () => {
        reviveUsedThisRun = true;
        userPaused = false;
        overlay.classList.add('hidden');
        game.reviveWithSupernova();
        syncPauseAndGameplay();
      },
      onError: () => {
        showDefeatModal();
      }
    });
  });

  document.getElementById('btn-retry-z1')?.addEventListener('click', (e) => {
    releaseButtonFocus(e);
    CrazyGamesSDK.requestMidgameAd(() => startRun('zone1'));
  });
  document.getElementById('btn-retry-boss')?.addEventListener('click', (e) => {
    releaseButtonFocus(e);
    CrazyGamesSDK.requestMidgameAd(() => startRun('boss'));
  });
  syncPauseAndGameplay();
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

btnBonusShardsAd.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  CrazyGamesSDK.requestRewardedAd({
    onReward: () => {
      bonusShardsClaimedThisRun = true;
      btnBonusShardsAd.classList.add('hidden');
      game.grantBonusShards(15);
      riftShardsPill.textContent = `SHARDS: ${loadState().shards}`;
      syncPauseAndGameplay();
    },
    onError: () => {
      syncPauseAndGameplay();
    }
  });
});

btnEndlessWaves.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  game.startEndlessWaves();
});

btnOpenCinema.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  riftOverlay.classList.remove('hidden');
  syncPauseAndGameplay();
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
  syncPauseAndGameplay();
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
  startRun('boss');
});

jumpRiftBtn.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  startRun('rift');
});

pauseGameBtn?.addEventListener('click', (e) => {
  releaseButtonFocus(e);
  shell.sfx.unlock();
  togglePauseModal();
});

CrazyGamesSDK.onExternalPauseChange((extPaused) => {
  externalPaused = extPaused;
  syncPauseAndGameplay();
});

window.addEventListener('pagehide', () => {
  CrazyGamesSDK.gameplayStop();
});

window.setInterval(() => {
  if (!riftStrip.classList.contains('hidden')) {
    const next = game.getRiftTelemetry();
    if (riftStripTelemetry.textContent !== next) {
      riftStripTelemetry.textContent = next;
    }
  }
}, 250);

if (qaMode) {
  const qaBar = document.getElementById('cg-qa-bar');
  if (qaBar) {
    qaBar.classList.remove('hidden');
    qaBar.innerHTML = `
      <span id="cg-qa-status">SDK:INIT</span>
      <button type="button" tabindex="-1" class="term-btn" id="btn-qa-defeat" style="padding:2px 6px;font-size:10px;">QA:DEFEAT</button>
    `;
    const qaStatusEl = document.getElementById('cg-qa-status')!;
    document.getElementById('btn-qa-defeat')?.addEventListener('click', (e) => {
      releaseButtonFocus(e);
      game.forceTestDefeat();
    });
    const syncQaText = () => {
      const snap = CrazyGamesSDK.getQaSnapshot();
      const totalShards = loadState().shards;
      qaStatusEl.textContent =
        `SDK:${snap.env.toUpperCase()} • GP:${snap.gameplayActive ? 'START' : 'STOP'} • ` +
        `HAPPY:${snap.happytimeCount} • ADS:M${snap.midgameCount}/R${snap.rewardedCount} • ` +
        `PAUSED:${game.isPaused() ? 'Y' : 'N'} • SHARDS:${totalShards}`;
    };
    syncQaText();
    window.setInterval(syncQaText, 150);
  }
}

startRun(initialMode);
