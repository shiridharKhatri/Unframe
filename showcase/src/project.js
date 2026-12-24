export const owner = 'shiridharKhatri';
export const repository = 'https://github.com/shiridharKhatri/Unframe';

export const skills = [
  ['everything', 'Designs, builds, animates and checks a whole site from one request.'],
  ['redesign', 'Gives an existing site a new identity and keeps what it does.'],
  ['unslop', 'Finds generic patterns and replaces them.'],
  ['surprise', 'Picks an unusual direction that still works.'],
  ['remix', 'Rebuilds in another direction, at least six parts different.'],
  ['animate', 'Adds motion that explains something.'],
  ['parallax', 'Builds real layers that move at their own speed.'],
  ['cinematic', 'Turns a page into a story told by scrolling.'],
  ['immersive', 'Adds 3D and shaders, with a still fallback.'],
  ['kinetic', 'Makes type the main picture.'],
  ['transitions', 'Moves between pages and views.'],
  ['icons', 'Brings every interface icon to Kubai Icons.'],
  ['polish', 'Finishes spacing, states and small details.'],
  ['audit', 'Reports problems and changes nothing.'],
  ['optimize', 'Measures first, then makes it faster.'],
];

export const modifiers = [
  ['--cinematic', 'photography, layers, scroll scenes'],
  ['--experimental', 'unusual layouts'],
  ['--minimal', 'sparse and calm'],
  ['--performance', 'no costly effects'],
  ['--mobile-first', 'the phone is designed first'],
  ['--preserve-brand', 'logo, colours and type stay'],
  ['--no-webgl', 'no 3D'],
  ['--no-animation', 'instant changes only'],
];

/** `flag` is the installer's name for the agent. `state` says what was really checked, see docs/installation.md. */
export const agents = [
  { name: 'Claude Code', flag: 'claude-code', call: '/everything', state: 'ran' },
  { name: 'Codex', flag: 'codex', call: '$everything', state: 'ran' },
  { name: 'Antigravity', flag: 'antigravity', call: '/everything', state: 'installed' },
  { name: 'Cursor', flag: 'cursor', call: '/everything', state: 'installed' },
  { name: 'Gemini CLI', flag: 'gemini-cli', call: 'Use the everything skill:', state: 'installed' },
  { name: 'GitHub Copilot', flag: 'github-copilot', call: '/everything', state: 'copy' },
  { name: 'OpenCode', flag: 'opencode', call: 'Use the everything skill:', state: 'installed' },
  { name: 'Windsurf', flag: 'windsurf', call: '@everything', state: 'installed' },
  { name: 'Cline', flag: 'cline', call: '/everything', state: 'installed' },
  { name: 'Kiro', flag: 'kiro-cli', call: '/everything', state: 'copy' },
];
