import '../theme/terminal.css';
import { initTerminalShell } from '../theme/TerminalShell';

const shell = initTerminalShell('dossiers', 'dorm');
const container = document.getElementById('main-container')!;

const FILES = [
  {
    id: 'kael',
    name: 'KAEL',
    role: 'Hero #1 // Cosmic Heart',
    origin: 'Earth (Milky Way)',
    tech: 'Singularity Vortex, Omni-Reflect Bubble [Q], Supernova',
    status: 'DEPLOYED -> ASTRAEA-9',
    href: './play.html',
    portrait: '   .---.\n  / o-o \\\n  \\  -  /\n /|  *  |\\\n  | (o) |'
  },
  {
    id: 'kary',
    name: 'KARY',
    role: 'Continuum Spirit // Guide',
    origin: 'Between Realities',
    tech: 'Time-Freeze Dome [E], Radiant Chirp [Q]',
    status: 'ACTIVE WINGMAN',
    href: './anchor.html',
    portrait: '   ( ^> )\n  /(( ))\\\n   \\   /\n    " "\n  * STARDUST *'
  },
  {
    id: 'ren',
    name: 'REN',
    role: 'Earth Anchor // Comms',
    origin: 'Dorm Room 4B',
    tech: 'Feather Beacon, Reality Radar',
    status: 'ANCHOR LOCKED',
    href: './anchor.html',
    portrait: '   .===.\n  / ^ ^ \\\n  \\  _  /\n   [|||]\n   / | \\'
  },
  {
    id: 'vex',
    name: 'VEX (HERO #2)',
    role: 'Defender // Universe-02',
    origin: 'Neo-Vespera',
    tech: 'Twin Cyan Energy Blades',
    status: 'BREACHING NEXT PART',
    href: './vespera.html',
    portrait: '  <\\   />\n   [X_X]\n  //|#|\\\\\n  / | | \\\n    d b'
  },
  {
    id: 'mimic',
    name: 'VOID MIMICS',
    role: 'Stalker Class Threat',
    origin: 'Void Fractures',
    tech: 'Bamboo-Neck Ambush, Void Orbs',
    status: 'WEAK TO [E] + [Q]',
    href: './omen.html',
    portrait: '  ( o o )\n   \\___/\n    |#|\n    |#|\n   /|||\\'
  },
  {
    id: 'stalker',
    name: 'HOLLOW STALKER',
    role: 'Rift Guardian // Boss',
    origin: 'Shattered Spire',
    tech: '4-Armed Abyssal Claws, Travelling Black Shadow, Void Mask',
    status: 'ARMOR WEAK TO [Q]',
    href: './play.html?boss=1',
    portrait: ' .[o   o].\n  \\  V  /\n   |###|\n ==|###|==\n~~~|###|~~~'
  }
];

let activeId = 'kael';

function render(): void {
  const f = FILES.find((x) => x.id === activeId) ?? FILES[0];
  container.innerHTML = `
    <section class="term-panel">
      <div class="panel-header">
        <span class="panel-title">05 // CHARACTER &amp; THREAT DOSSIERS</span>
        <span class="panel-meta">6 RECORDS</span>
      </div>

      <div class="tab-row">
        ${FILES.map(
          (item) =>
            `<button type="button" class="term-btn ${item.id === f.id ? 'active' : ''}" data-id="${item.id}">${
              item.name
            }</button>`
        ).join('')}
      </div>

      <div class="dossier-grid">
        <pre class="ascii-portrait">${f.portrait}</pre>
        <table class="spec-table">
          <tr><td>SUBJECT</td><td class="c-fg"><b>${f.name}</b></td></tr>
          <tr><td>ROLE</td><td class="c-gold">${f.role}</td></tr>
          <tr><td>ORIGIN</td><td>${f.origin}</td></tr>
          <tr><td>TECH</td><td>${f.tech}</td></tr>
          <tr><td>STATUS</td><td class="c-accent">${f.status}</td></tr>
        </table>
      </div>

      <div class="btn-row">
        <a class="term-btn primary" href="${f.href}">OPEN FEATURED PAGE →</a>
        <a class="term-btn" href="./index.html" style="margin-left:auto;">← 00 HUB</a>
      </div>
    </section>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((b) => {
    b.addEventListener('click', () => {
      shell.sfx.unlock();
      shell.sfx.playTypeBlip();
      activeId = b.dataset.id!;
      render();
    });
  });
}

render();
