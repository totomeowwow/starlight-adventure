import * as THREE from 'three';

const TOTAL_HEARTS = 4;
const MAX_LIVES = 5;
const RUN_SECONDS = 480;
const PLAYER_RADIUS = 0.36;
const PLAYER_HEIGHT = 1.7;
const PLAYER_STEP_HEIGHT = 0.62;
const PLAYER_FALL_LIMIT = -5.8;
const WORLD_RADIUS = 43;
const MAZE_BOUNDS = { minX: -30.8, maxX: -11.6, minZ: 3.0, maxZ: 22.0 };
const MAZE_ENTRY_Z = 12.5;

const hudGoal = document.getElementById('goal');
const hudCount = document.getElementById('count');
const hudStage = document.getElementById('stage');
const hudHint = document.getElementById('hint');
const hudPanel = document.getElementById('hud');
const questBanner = document.getElementById('questBanner');
const hudTimer = document.getElementById('timer');
const hudLives = document.getElementById('lives');
const hudCheckpoint = document.getElementById('checkpoint');
const hudMode = document.getElementById('mode');
const hudAvatarLabel = document.getElementById('avatarLabel');

const finalMessage = document.getElementById('finalMessage');
const runStats = document.getElementById('runStats');
const gameOverMessage = document.getElementById('gameOverMessage');
const gameOverReason = document.getElementById('gameOverReason');
const cutsceneText = document.getElementById('cutsceneText');
const startScreen = document.getElementById('startScreen');
const startSkinSelect = document.getElementById('startSkinSelect');
const prevCharacterButton = document.getElementById('prevCharacter');
const nextCharacterButton = document.getElementById('nextCharacter');
const selectedCharacter = document.getElementById('selectedCharacter');
const selectedCharacterHint = document.getElementById('selectedCharacterHint');
const startAccessorySelect = document.getElementById('startAccessorySelect');
const prevAccessoryButton = document.getElementById('prevAccessory');
const nextAccessoryButton = document.getElementById('nextAccessory');
const selectedAccessory = document.getElementById('selectedAccessory');
const selectedAccessoryHint = document.getElementById('selectedAccessoryHint');
const previewHeroName = document.getElementById('previewHeroName');
const previewLoadout = document.getElementById('previewLoadout');
const modeSelect = document.getElementById('modeSelect');
const startGameButton = document.getElementById('startGame');
const gameMenu = document.getElementById('gameMenu');
const resumeGameButton = document.getElementById('resumeGame');
const respawnButton = document.getElementById('respawnButton');
const restartGameButton = document.getElementById('restartGame');
const mainMenuButton = document.getElementById('mainMenuButton');
const touchControls = document.getElementById('touchControls');
const mobileMenuButton = document.getElementById('mobileMenuButton');
const moveJoystick = document.getElementById('moveJoystick');
const joystickKnob = document.getElementById('joystickKnob');
const panelToggleButtons = Array.from(document.querySelectorAll('[data-panel-toggle]'));
const panelBackButtons = Array.from(document.querySelectorAll('[data-panel-back]'));
const musicVolumeControls = Array.from(document.querySelectorAll('[data-audio-setting="music"]'));
const sfxVolumeControls = Array.from(document.querySelectorAll('[data-audio-setting="sfx"]'));
const muteControls = Array.from(document.querySelectorAll('[data-audio-setting="mute"]'));
const musicValueLabels = Array.from(document.querySelectorAll('[data-audio-value="music"]'));
const sfxValueLabels = Array.from(document.querySelectorAll('[data-audio-value="sfx"]'));

const playAgainButton = document.getElementById('playAgain');
const retryRunButton = document.getElementById('retryRun');
const touchButtons = Array.from(document.querySelectorAll('.ctrl-btn'));
const joystickMove = new THREE.Vector2(0, 0);
let joystickPointerId = null;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfff1f8);
scene.fog = new THREE.Fog(0xfff1f8, 34, 118);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 7.4, 14);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.tabIndex = 1;
renderer.domElement.addEventListener('pointerdown', () => renderer.domElement.focus());
document.body.appendChild(renderer.domElement);

const ambient = new THREE.HemisphereLight(0xfff5fb, 0xff9fc8, 0.95);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(13, 19, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -46;
sun.shadow.camera.right = 46;
sun.shadow.camera.top = 46;
sun.shadow.camera.bottom = -46;
scene.add(sun);

const fill = new THREE.PointLight(0xff8fc2, 0.32, 50);
fill.position.set(-7, 7, -5);
scene.add(fill);

const world = new THREE.Group();
scene.add(world);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(WORLD_RADIUS + 2, 144),
  new THREE.MeshStandardMaterial({ color: 0xffc7de, roughness: 0.92, metalness: 0.01 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
world.add(ground);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(WORLD_RADIUS - 4, 0.28, 24, 180),
  new THREE.MeshStandardMaterial({ color: 0xff90ba, roughness: 0.4, metalness: 0.15 })
);
ring.rotation.x = Math.PI / 2;
ring.position.y = 0.05;
world.add(ring);

for (let i = 0; i < 230; i += 1) {
  const sparkle = new THREE.Mesh(
    new THREE.SphereGeometry(0.06 + Math.random() * 0.06, 9, 9),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffa4cb,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.05
    })
  );
  const radius = 18 + Math.random() * (WORLD_RADIUS + 6);
  const angle = Math.random() * Math.PI * 2;
  sparkle.position.set(Math.cos(angle) * radius, 4 + Math.random() * 15, Math.sin(angle) * radius);
  world.add(sparkle);
}

function addFlowerPatch(centerX, centerZ) {
  const patch = new THREE.Group();
  for (let i = 0; i < 14; i += 1) {
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xff8db9 : 0xffb6d1, roughness: 0.75 })
    );
    const angle = (i / 14) * Math.PI * 2;
    const r = 0.5 + Math.random() * 0.5;
    petal.position.set(Math.cos(angle) * r, 0.12 + Math.random() * 0.08, Math.sin(angle) * r);
    patch.add(petal);
  }
  patch.position.set(centerX, 0, centerZ);
  world.add(patch);
}

addFlowerPatch(-6, 8);
addFlowerPatch(8, 7);
addFlowerPatch(-14, -1);
addFlowerPatch(6, -3);

const colliders = [];
const movingPlatforms = [];
const hazards = [];
const bonusStars = [];

let audioContext = null;
let audioMaster = null;
let audioMusicGain = null;
let audioSfxGain = null;
let musicLoopId = null;
let menuMusicLoopId = null;
let endingThemeTimeoutId = null;
let endingThemeLoopId = null;

const audioSettings = {
  musicVolume: 0.7,
  sfxVolume: 0.9,
  muted: false
};

function applyAudioSettings() {
  if (audioMaster) {
    audioMaster.gain.value = audioSettings.muted ? 0 : 0.22;
  }
  if (audioMusicGain) {
    audioMusicGain.gain.value = audioSettings.musicVolume;
  }
  if (audioSfxGain) {
    audioSfxGain.gain.value = audioSettings.sfxVolume;
  }
}

function syncAudioControls() {
  musicVolumeControls.forEach((control) => { control.value = String(Math.round(audioSettings.musicVolume * 100)); });
  sfxVolumeControls.forEach((control) => { control.value = String(Math.round(audioSettings.sfxVolume * 100)); });
  muteControls.forEach((control) => { control.checked = audioSettings.muted; });
  musicValueLabels.forEach((label) => { label.textContent = `${Math.round(audioSettings.musicVolume * 100)}%`; });
  sfxValueLabels.forEach((label) => { label.textContent = `${Math.round(audioSettings.sfxVolume * 100)}%`; });
}

function applyQualitySettings() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
}

function ensureAudio() {
  if (audioContext) {
    return;
  }

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  audioMaster = audioContext.createGain();
  audioMusicGain = audioContext.createGain();
  audioSfxGain = audioContext.createGain();

  audioMusicGain.connect(audioMaster);
  audioSfxGain.connect(audioMaster);
  audioMaster.connect(audioContext.destination);
  applyAudioSettings();
}

function playTone(freq, duration = 0.16, options = {}) {
  if (!audioContext) {
    return;
  }

  const {
    when = 0,
    type = 'sine',
    gain = 0.08,
    group = 'sfx',
    attack = 0.01,
    release = 0.08
  } = options;

  const targetGain = group === 'music' ? audioMusicGain : audioSfxGain;
  const osc = audioContext.createOscillator();
  const amp = audioContext.createGain();
  const startTime = audioContext.currentTime + when;
  const endTime = startTime + duration;

  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, startTime);
  amp.gain.exponentialRampToValueAtTime(gain, startTime + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, endTime + release);

  osc.connect(amp);
  amp.connect(targetGain);
  osc.start(startTime);
  osc.stop(endTime + release + 0.03);
}

function playSfx(name) {
  if (!audioContext) {
    return;
  }

  if (name === 'jump') {
    playTone(420, 0.12, { gain: 0.07, type: 'triangle' });
    playTone(560, 0.08, { gain: 0.05, type: 'triangle', when: 0.03 });
    return;
  }
  if (name === 'pickup') {
    playTone(620, 0.1, { gain: 0.08, type: 'triangle' });
    playTone(880, 0.12, { gain: 0.07, type: 'triangle', when: 0.05 });
    return;
  }
  if (name === 'checkpoint') {
    playTone(330, 0.1, { gain: 0.08, type: 'sine' });
    playTone(494, 0.14, { gain: 0.06, type: 'sine', when: 0.07 });
    return;
  }
  if (name === 'damage') {
    playTone(180, 0.18, { gain: 0.12, type: 'sawtooth' });
    playTone(120, 0.16, { gain: 0.08, type: 'square', when: 0.05 });
    return;
  }
  if (name === 'success') {
    playTone(523.25, 0.12, { gain: 0.09, type: 'triangle' });
    playTone(659.25, 0.12, { gain: 0.08, type: 'triangle', when: 0.07 });
    playTone(783.99, 0.15, { gain: 0.07, type: 'triangle', when: 0.14 });
    return;
  }
  if (name === 'fail') {
    playTone(220, 0.14, { gain: 0.08, type: 'square' });
    playTone(196, 0.18, { gain: 0.07, type: 'square', when: 0.08 });
    return;
  }
  if (name === 'cutscene') {
    playTone(392, 0.22, { gain: 0.08, type: 'sine' });
    playTone(587.33, 0.3, { gain: 0.06, type: 'triangle', when: 0.08 });
  }
}

function startAmbientMusic() {
  if (!audioContext || musicLoopId) {
    return;
  }
  stopMenuMusic();

  const chords = [
    [196.0, 246.94, 392.0],
    [220.0, 277.18, 440.0],
    [174.61, 220.0, 349.23],
    [196.0, 261.63, 392.0]
  ];
  let chordIndex = 0;

  const playChord = () => {
    const chord = chords[chordIndex % chords.length];
    chord.forEach((freq, idx) => {
      playTone(freq, 1.4, {
        gain: idx === 0 ? 0.055 : 0.064,
        type: idx === 0 ? 'sine' : 'triangle',
        when: idx * 0.02,
        group: 'music',
        attack: 0.08,
        release: 0.48
      });
    });
    chordIndex += 1;
  };

  playChord();
  musicLoopId = window.setInterval(playChord, 1700);
}

function stopAmbientMusic() {
  if (musicLoopId) {
    window.clearInterval(musicLoopId);
    musicLoopId = null;
  }
}

function startMenuMusic() {
  if (!audioContext || menuMusicLoopId || game.started) {
    return;
  }

  const melody = [392, 523.25, 587.33, 659.25, 587.33, 523.25, 440, 392];
  const sparkle = [783.99, 659.25, 587.33, 523.25];
  let step = 0;

  const playMenuPhrase = () => {
    for (let i = 0; i < 4; i += 1) {
      const freq = melody[(step + i) % melody.length];
      playTone(freq, 0.22, {
        when: i * 0.2,
        gain: 0.058,
        type: 'triangle',
        group: 'music',
        attack: 0.03,
        release: 0.16
      });
      playTone(sparkle[(step + i) % sparkle.length], 0.18, {
        when: i * 0.2 + 0.06,
        gain: 0.026,
        type: 'sine',
        group: 'music',
        attack: 0.025,
        release: 0.18
      });
    }
    playTone(196, 0.95, { gain: 0.042, type: 'sine', group: 'music', attack: 0.08, release: 0.48 });
    playTone(246.94, 0.95, { gain: 0.026, type: 'triangle', group: 'music', attack: 0.1, release: 0.45, when: 0.04 });
    step = (step + 2) % melody.length;
  };

  playMenuPhrase();
  menuMusicLoopId = window.setInterval(playMenuPhrase, 1900);
}

function stopMenuMusic() {
  if (menuMusicLoopId) {
    window.clearInterval(menuMusicLoopId);
    menuMusicLoopId = null;
  }
}

async function unlockAudioForMenu() {
  ensureAudio();
  if (audioContext && audioContext.state === 'suspended') {
    await audioContext.resume();
  }
  if (!game.started) {
    startMenuMusic();
  }
}

function stopEndingTheme() {
  if (endingThemeTimeoutId) {
    window.clearTimeout(endingThemeTimeoutId);
    endingThemeTimeoutId = null;
  }
  if (endingThemeLoopId) {
    window.clearInterval(endingThemeLoopId);
    endingThemeLoopId = null;
  }
}

function playEndingTheme() {
  if (!audioContext || audioSettings.muted) {
    return;
  }

  stopAmbientMusic();
  stopMenuMusic();
  stopEndingTheme();

  const scheduleTheme = () => {
    const melody = [
      [392, 0.28], [392, 0.22], [440, 0.54], [392, 0.54], [523.25, 0.54], [493.88, 0.98],
      [392, 0.28], [392, 0.22], [440, 0.54], [392, 0.54], [587.33, 0.54], [523.25, 1.05],
      [392, 0.28], [392, 0.22], [783.99, 0.54], [659.25, 0.54], [523.25, 0.54], [493.88, 0.54], [440, 1.05],
      [698.46, 0.28], [698.46, 0.22], [659.25, 0.54], [523.25, 0.54], [587.33, 0.54], [523.25, 1.16],
      [392, 0.24], [440, 0.24], [523.25, 0.46], [587.33, 0.46], [659.25, 0.72], [587.33, 0.42], [523.25, 1.2]
    ];
    const chords = [
      [196, 246.94, 329.63],
      [220, 261.63, 349.23],
      [174.61, 220, 293.66],
      [196, 246.94, 392]
    ];
    let when = 0;

    melody.forEach(([freq, duration], index) => {
      playTone(freq, duration, {
        when,
        gain: 0.044,
        type: index % 4 === 0 ? 'sine' : 'triangle',
        group: 'music',
        attack: 0.035,
        release: 0.28
      });
      if (index % 6 === 0) {
        const chord = chords[(index / 6) % chords.length];
        chord.forEach((chordFreq, chordIndex) => {
          playTone(chordFreq, 1.65, {
            when: when + chordIndex * 0.03,
            gain: chordIndex === 0 ? 0.018 : 0.014,
            type: 'sine',
            group: 'music',
            attack: 0.12,
            release: 0.6
          });
        });
      }
      when += duration * 0.95;
    });

    return when + 1.4;
  };

  const loopSeconds = scheduleTheme();
  endingThemeLoopId = window.setInterval(scheduleTheme, loopSeconds * 1000);
  endingThemeTimeoutId = window.setTimeout(() => { endingThemeTimeoutId = null; }, loopSeconds * 1000);
}

function addPlatform(size, position, color, options = {}) {
  const {
    roughness = 0.5,
    metalness = 0.08,
    emissive = 0x000000,
    emissiveIntensity = 0,
    collider = true,
    opacity = 1
  } = options;

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size.x, size.y, size.z),
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
      transparent: opacity < 1,
      opacity
    })
  );
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  world.add(mesh);

  let boxCollider = null;
  if (collider) {
    boxCollider = {
      mesh,
      size,
      enabled: true,
      get x() { return mesh.position.x; },
      get z() { return mesh.position.z; },
      get bottom() { return mesh.position.y - size.y / 2; },
      get top() { return mesh.position.y + size.y / 2; },
      get halfX() { return size.x / 2; },
      get halfZ() { return size.z / 2; }
    };
    colliders.push(boxCollider);
  }

  return { mesh, collider: boxCollider };
}

function addMovingPlatform(size, basePosition, color, axis, amplitude, speed) {
  const platform = addPlatform(size, basePosition.clone(), color, {
    roughness: 0.46,
    metalness: 0.14,
    emissive: 0xff8fbd,
    emissiveIntensity: 0.06
  });

  movingPlatforms.push({
    platform,
    axis,
    amplitude,
    baseAmplitude: amplitude,
    speed,
    baseSpeed: speed,
    base: basePosition.clone()
  });

  return platform;
}

function addSpinnerHazard(position, armLength, speed, color) {
  const group = new THREE.Group();
  group.position.copy(position);
  const dangerMat = new THREE.MeshStandardMaterial({
    color: 0xff2f5f,
    emissive: 0xff2f5f,
    emissiveIntensity: 0.72,
    roughness: 0.18,
    metalness: 0.28
  });

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.26, 18),
    dangerMat
  );
  hub.castShadow = true;
  group.add(hub);

  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(armLength, 0.22, 0.28),
    dangerMat.clone()
  );
  beam.position.x = armLength / 2;
  beam.castShadow = true;
  group.add(beam);

  const warning = new THREE.Mesh(
    new THREE.TorusGeometry(armLength, 0.035, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.62 })
  );
  warning.rotation.x = Math.PI / 2;
  warning.position.y = -0.18;
  group.add(warning);

  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff4a8, emissive: 0xffd166, emissiveIntensity: 0.5, roughness: 0.25, metalness: 0.2 })
  );
  tip.position.x = armLength;
  tip.castShadow = true;
  group.add(tip);

  world.add(group);
  hazards.push({ group, beam, warning, armLength, baseArmLength: armLength, speed, baseSpeed: speed, beamHeight: position.y + 0.05 });
}

function createCheckpoint(position, name) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.9, 0.26, 24),
    new THREE.MeshStandardMaterial({ color: 0xffbad7, roughness: 0.45 })
  );
  base.position.set(position.x, position.y + 0.13, position.z);
  base.castShadow = true;
  base.receiveShadow = true;
  world.add(base);

  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.08, 14, 44),
    new THREE.MeshStandardMaterial({ color: 0xfff0f7, emissive: 0xff7eb2, emissiveIntensity: 0.2 })
  );
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.set(position.x, position.y + 0.32, position.z);
  world.add(ringMesh);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.3, 2.9, 16),
    new THREE.MeshStandardMaterial({ color: 0xffc1dc, transparent: true, opacity: 0.32, emissive: 0xff89bb, emissiveIntensity: 0.3 })
  );
  beam.position.set(position.x, position.y + 1.62, position.z);
  world.add(beam);

  return {
    name,
    position: position.clone(),
    base,
    ring: ringMesh,
    beam,
    active: false
  };
}

function createLockMarker(position, color = 0xffd166) {
  const group = new THREE.Group();
  group.position.copy(position);

  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.22,
    roughness: 0.28,
    metalness: 0.18
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x5b2844,
    roughness: 0.38,
    metalness: 0.12
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.18), bodyMat);
  body.position.y = -0.12;
  body.castShadow = true;
  group.add(body);

  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 28, Math.PI), darkMat);
  shackle.rotation.z = Math.PI;
  shackle.position.y = 0.18;
  shackle.castShadow = true;
  group.add(shackle);

  const keyhole = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshBasicMaterial({ color: 0x3b1630 }));
  keyhole.position.set(0, -0.1, 0.1);
  group.add(keyhole);

  world.add(group);
  return group;
}

function addPlayerShadow(player, radius = 0.84) {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  player.add(shadow);
}

function addKawaiiEyes(headPivot, options = {}) {
  const {
    separation = 0.16,
    y = 0.08,
    z = 0.49,
    whiteRadius = 0.11,
    whiteScale = new THREE.Vector3(1, 0.78, 0.42),
    pupilRadius = 0.045,
    pupilY = -0.012,
    pupilZ = 0.088,
    irisColor = 0x23192b
  } = options;

  const eyeWhites = [];

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(separation * side, y, z);

    const white = new THREE.Mesh(
      new THREE.SphereGeometry(whiteRadius, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    white.scale.copy(whiteScale);
    eyeGroup.add(white);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(pupilRadius, 10, 10),
      new THREE.MeshBasicMaterial({ color: irisColor })
    );
    pupil.position.set(0, pupilY, pupilZ);
    eyeGroup.add(pupil);

    const sparkle = new THREE.Mesh(
      new THREE.SphereGeometry(pupilRadius * 0.35, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    sparkle.position.set(0.018, 0.014, pupilZ + 0.016);
    eyeGroup.add(sparkle);

    headPivot.add(eyeGroup);
    eyeWhites.push(white);
  });

  return eyeWhites;
}

function createAccessory(style) {
  if (style === 'none') {
    return null;
  }

  const group = new THREE.Group();
  const pink = new THREE.MeshStandardMaterial({ color: 0xff5b9b, roughness: 0.32, metalness: 0.1 });
  const pale = new THREE.MeshStandardMaterial({ color: 0xffedf5, roughness: 0.38, metalness: 0.05 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xffdc78, roughness: 0.24, metalness: 0.24, emissive: 0xffc85f, emissiveIntensity: 0.08 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x3b2542, roughness: 0.34, metalness: 0.18 });

  if (style === 'starlight') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.32, 0.16, 28), gold);
    band.position.y = 0.08;
    group.add(band);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.018, 8, 36), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.165;
    group.add(rim);

    for (let i = 0; i < 6; i += 1) {
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.23, 4), gold);
      const angle = (i / 6) * Math.PI * 2;
      point.position.set(Math.cos(angle) * 0.218, 0.285, Math.sin(angle) * 0.218);
      point.rotation.y = angle;
      group.add(point);
    }

    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), pink);
    jewel.position.set(0, 0.125, 0.31);
    group.add(jewel);
  } else if (style === 'beanie') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 18), pink);
    cap.scale.set(1, 0.48, 0.92);
    cap.position.y = 0.08;
    group.add(cap);

    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 10, 36), pale);
    brim.rotation.x = Math.PI / 2;
    brim.position.y = -0.05;
    group.add(brim);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), pale);
    pom.position.y = 0.36;
    group.add(pom);
  } else if (style === 'bow') {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), pale);
    knot.scale.set(1, 0.85, 0.72);
    group.add(knot);

    [-1, 1].forEach((side) => {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), pink);
      loop.scale.set(1.45, 0.78, 0.5);
      loop.position.set(side * 0.16, 0.01, 0);
      loop.rotation.z = side * 0.32;
      group.add(loop);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 3), pink);
      tail.position.set(side * 0.08, -0.11, 0);
      tail.rotation.z = side * 0.4 + Math.PI;
      group.add(tail);
    });
  } else if (style === 'tophat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 28), navy);
    group.add(brim);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.42, 28), navy);
    crown.position.y = 0.24;
    group.add(crown);

    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.025, 8, 28), pink);
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = 0.12;
    group.add(ribbon);
  }

  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
    }
  });

  return group;
}

// Accessories are refit per character so ears and axolotl gills do not clip through hats.
const accessoryFits = {
  cat: {
    starlight: { position: new THREE.Vector3(0, 0.55, 0.02), rotation: new THREE.Euler(-0.08, 0, 0), scale: 0.66 },
    beanie: { position: new THREE.Vector3(0, 0.58, 0.01), rotation: new THREE.Euler(-0.06, 0, 0), scale: 0.68 },
    bow: { position: new THREE.Vector3(0, 0.5, 0.43), rotation: new THREE.Euler(-0.2, 0, 0.02), scale: 0.7 },
    tophat: { position: new THREE.Vector3(0, 0.59, 0.02), rotation: new THREE.Euler(-0.07, 0, 0), scale: 0.58 }
  },
  bear: {
    starlight: { position: new THREE.Vector3(0, 0.59, 0.02), rotation: new THREE.Euler(-0.06, 0, 0), scale: 0.72 },
    beanie: { position: new THREE.Vector3(0, 0.62, 0.01), rotation: new THREE.Euler(-0.04, 0, 0), scale: 0.74 },
    bow: { position: new THREE.Vector3(0, 0.52, 0.46), rotation: new THREE.Euler(-0.18, 0, 0), scale: 0.76 },
    tophat: { position: new THREE.Vector3(0, 0.63, 0.02), rotation: new THREE.Euler(-0.04, 0, 0), scale: 0.64 }
  },
  axolotl: {
    starlight: { position: new THREE.Vector3(0, 0.5, 0.02), rotation: new THREE.Euler(-0.04, 0, 0), scale: 0.62 },
    beanie: { position: new THREE.Vector3(0, 0.54, 0.02), rotation: new THREE.Euler(-0.03, 0, 0), scale: 0.64 },
    bow: { position: new THREE.Vector3(0, 0.46, 0.39), rotation: new THREE.Euler(-0.18, 0, 0), scale: 0.66 },
    tophat: { position: new THREE.Vector3(0, 0.55, 0.02), rotation: new THREE.Euler(-0.03, 0, 0), scale: 0.54 }
  }
};

function buildLeg(rig, x, z, upperMaterial, pawMaterial, scale = 1) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 0.88, z);

  const upper = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11 * scale, 0.34 * scale, 5, 10),
    upperMaterial
  );
  upper.position.y = -0.24 * scale;
  upper.castShadow = true;
  pivot.add(upper);

  const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale, 10, 10), pawMaterial);
  paw.scale.set(1, 0.58, 1.2);
  paw.position.set(0, -0.49 * scale, 0.03);
  paw.castShadow = true;
  pivot.add(paw);

  rig.add(pivot);
  return pivot;
}

function createCatAvatar() {
  const player = new THREE.Group();
  const rig = new THREE.Group();
  player.add(rig);

  const fur = new THREE.MeshStandardMaterial({ color: 0xffb773, roughness: 0.5, metalness: 0.05 });
  const furDark = new THREE.MeshStandardMaterial({ color: 0xbe6c3b, roughness: 0.58, metalness: 0.03 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xffedd9, roughness: 0.68, metalness: 0.01 });
  const earPink = new THREE.MeshStandardMaterial({ color: 0xffa6c4, roughness: 0.5 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xff5b9b, roughness: 0.24, metalness: 0.24 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 0.9, 8, 16), fur);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  rig.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 16), cream);
  chest.scale.set(1.15, 1.15, 0.72);
  chest.position.set(0, 0.94, 0.33);
  chest.castShadow = true;
  rig.add(chest);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.65, 0.05);
  rig.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 20), fur);
  head.scale.set(1.04, 0.94, 0.99);
  head.castShadow = true;
  headPivot.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), cream);
  muzzle.scale.set(1.45, 0.78, 1);
  muzzle.position.set(0, -0.06, 0.46);
  headPivot.add(muzzle);

  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xffd3e3, roughness: 0.55, metalness: 0 });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), cheekMat);
  cheekL.position.set(-0.24, -0.04, 0.44);
  headPivot.add(cheekL);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.24;
  headPivot.add(cheekR);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf96f96 }));
  nose.position.set(0, 0.01, 0.59);
  headPivot.add(nose);

  const earOuterL = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.31, 3), fur);
  earOuterL.position.set(-0.28, 0.45, -0.03);
  earOuterL.rotation.set(0.1, 0.1, -0.2);
  earOuterL.castShadow = true;
  headPivot.add(earOuterL);

  const earOuterR = earOuterL.clone();
  earOuterR.position.x = 0.28;
  earOuterR.rotation.z = 0.2;
  earOuterR.rotation.y = -0.1;
  headPivot.add(earOuterR);

  const earInnerL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 3), earPink);
  earInnerL.position.set(-0.28, 0.4, 0.02);
  earInnerL.rotation.set(0.1, 0.1, -0.2);
  headPivot.add(earInnerL);

  const earInnerR = earInnerL.clone();
  earInnerR.position.x = 0.28;
  earInnerR.rotation.z = 0.2;
  earInnerR.rotation.y = -0.1;
  headPivot.add(earInnerR);

  const eyeWhites = addKawaiiEyes(headPivot, {
    separation: 0.17,
    y: 0.08,
    z: 0.52,
    whiteRadius: 0.11,
    pupilRadius: 0.045
  });

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 10, 36), collarMat);
  collar.position.set(0, 1.46, 0.03);
  collar.rotation.x = Math.PI / 2;
  rig.add(collar);

  const accent = new THREE.Mesh(
    new THREE.SphereGeometry(0.074, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffef8e, roughness: 0.2, metalness: 0.3 })
  );
  accent.position.set(0, 1.4, 0.35);
  accent.userData.baseY = accent.position.y;
  accent.castShadow = true;
  rig.add(accent);

  const legPivots = [
    buildLeg(rig, -0.27, 0.27, furDark, cream),
    buildLeg(rig, 0.27, 0.27, furDark, cream),
    buildLeg(rig, -0.27, -0.27, furDark, cream),
    buildLeg(rig, 0.27, -0.27, furDark, cream)
  ];

  const tailBasePivot = new THREE.Group();
  tailBasePivot.position.set(0, 1.14, -0.5);
  tailBasePivot.userData.baseX = 0.95;
  rig.add(tailBasePivot);

  const tailRoot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), fur);
  tailRoot.position.set(0, -0.01, 0.01);
  tailRoot.castShadow = true;
  tailBasePivot.add(tailRoot);

  const tailBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.68, 6, 10), fur);
  tailBase.rotation.x = 0.95;
  tailBase.position.z = -0.22;
  tailBase.castShadow = true;
  tailBasePivot.add(tailBase);

  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0, 0.2, -0.38);
  tailTipPivot.userData.baseX = 0.6;
  tailBasePivot.add(tailTipPivot);

  const tailTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.35, 5, 10), furDark);
  tailTip.rotation.x = 0.9;
  tailTip.position.z = -0.1;
  tailTip.castShadow = true;
  tailTip.visible = false;
  tailTipPivot.add(tailTip);

  addPlayerShadow(player, 0.84);

  return {
    player,
    rig,
    headPivot,
    tailBasePivot,
    tailTipPivot: null,
    legPivots,
    eyeWhites,
    accent,
    finNodes: []
  };
}

function createBearAvatar() {
  const player = new THREE.Group();
  const rig = new THREE.Group();
  player.add(rig);

  const fur = new THREE.MeshStandardMaterial({ color: 0xa8684d, roughness: 0.6, metalness: 0.02 });
  const furDark = new THREE.MeshStandardMaterial({ color: 0x7e4b37, roughness: 0.62, metalness: 0.02 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf8ddbf, roughness: 0.7, metalness: 0.01 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xff6aa1, roughness: 0.35, metalness: 0.1 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 0.86, 8, 16), fur);
  torso.position.set(0, 1.06, 0);
  torso.castShadow = true;
  rig.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), cream);
  belly.scale.set(1.08, 1.05, 0.75);
  belly.position.set(0, 0.9, 0.34);
  belly.castShadow = true;
  rig.add(belly);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.63, 0.03);
  rig.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 20), fur);
  head.scale.set(1.02, 0.96, 1);
  head.castShadow = true;
  headPivot.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 14), cream);
  muzzle.scale.set(1.55, 0.8, 1.1);
  muzzle.position.set(0, -0.03, 0.49);
  headPivot.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: 0x34222d }));
  nose.position.set(0, 0.04, 0.62);
  headPivot.add(nose);

  const earOuterL = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), fur);
  earOuterL.position.set(-0.34, 0.4, -0.06);
  earOuterL.castShadow = true;
  headPivot.add(earOuterL);

  const earOuterR = earOuterL.clone();
  earOuterR.position.x = 0.34;
  headPivot.add(earOuterR);

  const earInnerL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), cream);
  earInnerL.position.set(-0.34, 0.4, 0.03);
  headPivot.add(earInnerL);

  const earInnerR = earInnerL.clone();
  earInnerR.position.x = 0.34;
  headPivot.add(earInnerR);

  const eyeWhites = addKawaiiEyes(headPivot, {
    separation: 0.18,
    y: 0.1,
    z: 0.55,
    whiteRadius: 0.115,
    pupilRadius: 0.047
  });

  const blushMat = new THREE.MeshStandardMaterial({ color: 0xffc2d9, roughness: 0.6 });
  const blushL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), blushMat);
  blushL.position.set(-0.27, -0.02, 0.53);
  headPivot.add(blushL);
  const blushR = blushL.clone();
  blushR.position.x = 0.27;
  headPivot.add(blushR);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 12, 42), scarfMat);
  scarf.position.set(0, 1.43, 0.03);
  scarf.rotation.x = Math.PI / 2;
  rig.add(scarf);

  const accent = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.12, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xfff3a2, roughness: 0.24, metalness: 0.25 })
  );
  accent.position.set(0, 1.36, 0.37);
  accent.userData.baseY = accent.position.y;
  accent.rotation.set(0.5, 0.8, 0.2);
  accent.castShadow = true;
  rig.add(accent);

  const legPivots = [
    buildLeg(rig, -0.28, 0.28, furDark, cream, 1.05),
    buildLeg(rig, 0.28, 0.28, furDark, cream, 1.05),
    buildLeg(rig, -0.28, -0.27, furDark, cream, 1.05),
    buildLeg(rig, 0.28, -0.27, furDark, cream, 1.05)
  ];

  const tailBasePivot = new THREE.Group();
  tailBasePivot.position.set(0, 1.03, -0.58);
  tailBasePivot.userData.baseX = 0.22;
  rig.add(tailBasePivot);

  const tailStub = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), furDark);
  tailStub.scale.set(1, 0.9, 1.1);
  tailStub.position.z = -0.09;
  tailStub.castShadow = true;
  tailBasePivot.add(tailStub);

  addPlayerShadow(player, 0.86);

  return {
    player,
    rig,
    headPivot,
    tailBasePivot,
    tailTipPivot: null,
    legPivots,
    eyeWhites,
    accent,
    finNodes: []
  };
}

function createAxolotlAvatar() {
  const player = new THREE.Group();
  const rig = new THREE.Group();
  player.add(rig);

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffbdcc, roughness: 0.5, metalness: 0.04 });
  const bodyDark = new THREE.MeshStandardMaterial({ color: 0xff9db4, roughness: 0.52, metalness: 0.04 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xffe5ef, roughness: 0.65, metalness: 0.02 });
  const gillMat = new THREE.MeshStandardMaterial({ color: 0xff6d9f, roughness: 0.35, metalness: 0.05, emissive: 0xff8ab3, emissiveIntensity: 0.1 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.98, 8, 16), bodyMat);
  torso.position.set(0, 1.02, 0);
  torso.castShadow = true;
  rig.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), bellyMat);
  belly.scale.set(1.2, 1.1, 0.68);
  belly.position.set(0, 0.87, 0.31);
  belly.castShadow = true;
  rig.add(belly);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.58, 0.03);
  rig.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.63, 20, 20), bodyMat);
  head.scale.set(1.05, 0.86, 0.95);
  head.castShadow = true;
  headPivot.add(head);

  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 24, Math.PI), new THREE.MeshBasicMaterial({ color: 0xd25f8b }));
  mouth.position.set(0, -0.09, 0.56);
  mouth.rotation.z = Math.PI;
  headPivot.add(mouth);

  const eyeWhites = addKawaiiEyes(headPivot, {
    separation: 0.15,
    y: 0.08,
    z: 0.48,
    whiteRadius: 0.108,
    pupilRadius: 0.043,
    irisColor: 0x2b1b37
  });

  const finNodes = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 3; i += 1) {
      const frill = new THREE.Mesh(
        new THREE.ConeGeometry(0.08 + i * 0.02, 0.3 + i * 0.08, 4),
        gillMat
      );
      frill.position.set(side * (0.42 + i * 0.08), 0.05 + i * 0.03, 0.02 - i * 0.06);
      frill.rotation.set(0.25, side * 0.4, side * (0.78 + i * 0.22));
      frill.castShadow = true;
      headPivot.add(frill);
      finNodes.push(frill);
    }
  });

  const legPivots = [
    buildLeg(rig, -0.24, 0.26, bodyDark, bellyMat, 0.85),
    buildLeg(rig, 0.24, 0.26, bodyDark, bellyMat, 0.85),
    buildLeg(rig, -0.24, -0.25, bodyDark, bellyMat, 0.85),
    buildLeg(rig, 0.24, -0.25, bodyDark, bellyMat, 0.85)
  ];

  const tailBasePivot = new THREE.Group();
  tailBasePivot.position.set(0, 0.92, -0.48);
  tailBasePivot.userData.baseX = 0.26;
  rig.add(tailBasePivot);

  const tailBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.62, 6, 12), bodyMat);
  tailBase.rotation.x = 1.25;
  tailBase.position.set(0, -0.04, -0.18);
  tailBase.castShadow = true;
  tailBasePivot.add(tailBase);

  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0, -0.08, -0.52);
  tailTipPivot.userData.baseX = 0.16;
  tailBasePivot.add(tailTipPivot);

  const tailFin = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), gillMat);
  tailFin.scale.set(0.42, 1.05, 0.82);
  tailFin.rotation.x = 0.18;
  tailFin.position.set(0, -0.02, -0.18);
  tailFin.castShadow = true;
  tailTipPivot.add(tailFin);

  const accent = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xb6f1ff, roughness: 0.25, metalness: 0.2 })
  );
  accent.position.set(0, 1.33, 0.34);
  accent.userData.baseY = accent.position.y;
  accent.castShadow = true;
  rig.add(accent);

  addPlayerShadow(player, 0.82);

  return {
    player,
    rig,
    headPivot,
    tailBasePivot,
    tailTipPivot,
    legPivots,
    eyeWhites,
    accent,
    finNodes
  };
}

function createAvatar(skin) {
  if (skin === 'bear') {
    return createBearAvatar();
  }
  if (skin === 'axolotl') {
    return createAxolotlAvatar();
  }
  return createCatAvatar();
}

let avatar = createAvatar('cat');
let player = avatar.player;
scene.add(player);

const characterOptions = [
  { skin: 'cat', label: 'Cat', hint: 'Balanced and nimble' },
  { skin: 'bear', label: 'Bear', hint: 'Cozy and steady' },
  { skin: 'axolotl', label: 'Axolotl', hint: 'Soft and floaty' }
];
let selectedCharacterIndex = 0;

const accessoryOptions = [
  { style: 'none', label: 'No Hat', hint: 'Clean and classic' },
  { style: 'starlight', label: 'Starlight Crown', hint: 'Tiny royal sparkle' },
  { style: 'beanie', label: 'Cozy Beanie', hint: 'Soft pink winter vibes' },
  { style: 'bow', label: 'Pink Bow', hint: 'Cute and gift-ready' },
  { style: 'tophat', label: 'Tiny Top Hat', hint: 'Fancy little menace' }
];
let selectedAccessoryIndex = 0;

const giftGroup = new THREE.Group();
world.add(giftGroup);

const giftBase = new THREE.Mesh(
  new THREE.BoxGeometry(2, 1.55, 2),
  new THREE.MeshStandardMaterial({ color: 0xff5b98, roughness: 0.33, metalness: 0.08 })
);
giftBase.position.set(0, 0.9, 0);
giftBase.castShadow = true;
giftBase.receiveShadow = true;
giftGroup.add(giftBase);

const ribbonA = new THREE.Mesh(
  new THREE.BoxGeometry(0.32, 1.6, 2.04),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 })
);
ribbonA.position.copy(giftBase.position);
giftGroup.add(ribbonA);

const ribbonB = new THREE.Mesh(
  new THREE.BoxGeometry(2.04, 1.6, 0.32),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 })
);
ribbonB.position.copy(giftBase.position);
giftGroup.add(ribbonB);

const bow = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.3, 0.11, 80, 14),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.2 })
);
bow.position.set(0, 1.74, 0);
bow.rotation.x = Math.PI / 2;
giftGroup.add(bow);

const giftShield = new THREE.Mesh(
  new THREE.SphereGeometry(1.86, 32, 32),
  new THREE.MeshStandardMaterial({
    color: 0xff89b7,
    emissive: 0xff89b7,
    emissiveIntensity: 0.34,
    transparent: true,
    opacity: 0.23,
    roughness: 0.08,
    metalness: 0.24
  })
);
giftShield.position.set(0, 1.03, 0);
world.add(giftShield);

const finaleParticles = [];
for (let i = 0; i < 36; i += 1) {
  const particle = new THREE.Mesh(
    new THREE.SphereGeometry(0.055 + (i % 3) * 0.018, 8, 8),
    new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xfff0a8 : 0xb6f1ff,
      transparent: true,
      opacity: 0.72
    })
  );
  particle.visible = false;
  particle.userData.phase = (i / 36) * Math.PI * 2;
  particle.userData.radius = 1.2 + (i % 6) * 0.34;
  world.add(particle);
  finaleParticles.push(particle);
}

const heartShards = [];
const heartBasePositions = [
  new THREE.Vector3(-6, 1, 9),
  new THREE.Vector3(9, 1.05, 8),
  new THREE.Vector3(15, 1, -1),
  new THREE.Vector3(-15, 1.05, -2)
];

heartBasePositions.forEach((basePosition, index) => {
  const shard = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.38, 0),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.9 + index * 0.02, 0.75, 0.64),
      emissive: 0xff6ea9,
      emissiveIntensity: 0.28,
      roughness: 0.32,
      metalness: 0.08
    })
  );
  shard.position.copy(basePosition);
  shard.castShadow = true;
  world.add(shard);
  heartShards.push(shard);
});

const puzzlePads = [];
const puzzleCenter = new THREE.Vector3(-12.5, 0, -8);
const puzzlePadOffsets = [
  new THREE.Vector3(2.2, 0, 0),
  new THREE.Vector3(-2.2, 0, 0),
  new THREE.Vector3(0, 0, -2.2),
  new THREE.Vector3(0, 0, 2.2)
];
const puzzlePadNames = ['East', 'West', 'North', 'South'];
const puzzlePadSymbols = ['&rarr;', '&larr;', '&uarr;', '&darr;'];
let puzzleSequence = [0, 1, 3, 2, 0, 3];

puzzlePadOffsets.forEach((offset, index) => {
  const position = puzzleCenter.clone().add(offset);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.24, 24),
    new THREE.MeshStandardMaterial({ color: 0xffa8cc, roughness: 0.38, metalness: 0.1 })
  );
  base.position.set(position.x, 0.14, position.z);
  base.castShadow = true;
  base.receiveShadow = true;
  world.add(base);

  const glow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.09, 24),
    new THREE.MeshStandardMaterial({ color: 0xffe1ee, emissive: 0xff72aa, emissiveIntensity: 0.25, roughness: 0.12 })
  );
  glow.position.set(position.x, 0.3, position.z);
  world.add(glow);

  puzzlePads.push({ index, base, glow, position, activated: false });
});

const puzzleGatePlatform = addPlatform(
  new THREE.Vector3(0.7, 2.6, 8.2),
  new THREE.Vector3(-6.7, 1.3, -8),
  0xff6fa8,
  {
    roughness: 0.34,
metalness: 0.16,
emissive: 0xff8fbd,
emissiveIntensity: 0.18,
opacity: 0.8
  },
);
const puzzleGate = puzzleGatePlatform.mesh;
const puzzleGateCollider = puzzleGatePlatform.collider;
if (puzzleGateCollider) {
  puzzleGateCollider.enabled = true;
}
const puzzleGateBarriers = [
  puzzleGatePlatform,
  addPlatform(
    new THREE.Vector3(0.72, 3.2, 5.4),
    new THREE.Vector3(-6.7, 1.6, -14.75),
    0xff6fa8,
    {
      roughness: 0.32,
      metalness: 0.2,
      emissive: 0xff6fa8,
      emissiveIntensity: 0.05,
      collider: true,
      opacity: 0.42,
    },
  ),
  addPlatform(
    new THREE.Vector3(0.72, 3.2, 5.4),
    new THREE.Vector3(-6.7, 1.6, -1.25),
    0xff6fa8,
    {
      roughness: 0.32,
      metalness: 0.2,
      emissive: 0xff6fa8,
      emissiveIntensity: 0.05,
      collider: true,
      opacity: 0.42,
    },
  ),
];

const padCourtBarriers = [
  addPlatform(new THREE.Vector3(8.8, 3.25, 0.55), new THREE.Vector3(-12.5, 1.62, -12.55), 0xff8fbd, {
    roughness: 0.34,
    metalness: 0.16,
    emissive: 0xff8fbd,
    emissiveIntensity: 0.18,
    collider: true,
    opacity: 0.42
  }),
  addPlatform(new THREE.Vector3(8.8, 3.25, 0.55), new THREE.Vector3(-12.5, 1.62, -3.45), 0xff8fbd, {
    roughness: 0.34,
    metalness: 0.16,
    emissive: 0xff8fbd,
    emissiveIntensity: 0.18,
    collider: true,
    opacity: 0.42
  }),
  addPlatform(new THREE.Vector3(0.55, 3.25, 8.8), new THREE.Vector3(-16.95, 1.62, -8), 0xff8fbd, {
    roughness: 0.34,
    metalness: 0.16,
    emissive: 0xff8fbd,
    emissiveIntensity: 0.18,
    collider: true,
    opacity: 0.42
  }),
  addPlatform(new THREE.Vector3(0.55, 3.25, 8.8), new THREE.Vector3(-8.05, 1.62, -8), 0xff8fbd, {
    roughness: 0.34,
    metalness: 0.16,
    emissive: 0xff8fbd,
    emissiveIntensity: 0.18,
    collider: true,
    opacity: 0.42
  })
];
const padCourtLock = createLockMarker(
  new THREE.Vector3(-6.3, 1.8, -8),
  0xffd166,
);

padCourtLock.rotation.y = Math.PI / 2;

const roseKey = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.52, 0),
  new THREE.MeshStandardMaterial({ color: 0xff5f99, emissive: 0xff5f99, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.2 })
);
roseKey.position.set(-12.5, 1.8, -8);
roseKey.visible = false;
world.add(roseKey);

addPlatform(new THREE.Vector3(5.8, 0.42, 5.8), new THREE.Vector3(8, 0.2, -12), 0xffc8df, { roughness: 0.84 });
addPlatform(new THREE.Vector3(2.9, 0.35, 2.9), new THREE.Vector3(14.0, 1.42, -9.2), 0xff95bf, { roughness: 0.42 });
addMovingPlatform(new THREE.Vector3(2.75, 0.35, 2.75), new THREE.Vector3(18.9, 2.74, -13.9), 0xff7eb2, 'z', 1.25, 1.35);
addPlatform(new THREE.Vector3(3.05, 0.35, 3.05), new THREE.Vector3(23.8, 3.98, -10.4), 0xff95bf, { roughness: 0.42 });
addPlatform(new THREE.Vector3(2.65, 0.34, 2.65), new THREE.Vector3(28.4, 5.18, -13.7), 0xffd2e8, { roughness: 0.6 });
addMovingPlatform(new THREE.Vector3(2.75, 0.35, 2.75), new THREE.Vector3(32.8, 6.38, -10.4), 0xff7eb2, 'x', 1.2, 1.2);
addPlatform(new THREE.Vector3(3.1, 0.35, 3.1), new THREE.Vector3(35.4, 7.95, -14.3), 0xff95bf, { roughness: 0.42 });
addPlatform(new THREE.Vector3(4.8, 0.38, 4.8), new THREE.Vector3(39.2, 8.35, -10.2), 0xffbed9, { roughness: 0.62 });

addSpinnerHazard(new THREE.Vector3(23.8, 4.2, -10.4), 1.22, 2.5, 0xff5c9a);
addSpinnerHazard(new THREE.Vector3(35.4, 8.17, -14.3), 1.32, -2.8, 0xff5c9a);

const starKey = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.56, 0),
  new THREE.MeshStandardMaterial({ color: 0xfff5a8, emissive: 0xffeb85, emissiveIntensity: 0.48, roughness: 0.2, metalness: 0.26 })
);
starKey.position.set(39.2, 9.55, -10.2);
starKey.visible = false;
world.add(starKey);

[
  new THREE.Vector3(14.0, 1.95, -9.2),
  new THREE.Vector3(18.9, 3.28, -13.9),
  new THREE.Vector3(32.8, 6.92, -10.4),
  new THREE.Vector3(35.4, 8.52, -14.3)
].forEach((position) => {
  const bonus = new THREE.Mesh(
    new THREE.TetrahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({ color: 0xfff9c7, emissive: 0xffed94, emissiveIntensity: 0.38, roughness: 0.3, metalness: 0.2 })
  );
  bonus.position.copy(position);
  bonus.castShadow = true;
  bonus.visible = false;
  world.add(bonus);
  bonusStars.push(bonus);
});

const moonFragments = [];
const moonFragmentBases = [
  new THREE.Vector3(-14.9, 0.95, 14.4),
  new THREE.Vector3(-15.3, 0.95, 8.5),
  new THREE.Vector3(-25.7, 0.95, 5.8),
  new THREE.Vector3(-28.5, 0.95, 12.3),
  new THREE.Vector3(-26.9, 0.95, 19.4),
  new THREE.Vector3(-14.5, 0.95, 20.2)
];
const thornHazards = [];
const mazeWallPlatforms = [];
const mazeGuideMarkers = [];

function addThornHazard(position, radius = 0.75) {
  const hazard = new THREE.Group();
  hazard.position.copy(position);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xff345f, roughness: 0.28, metalness: 0.18, emissive: 0xff345f, emissiveIntensity: 0.52 })
  );
  core.castShadow = true;
  hazard.add(core);

  for (let i = 0; i < 10; i += 1) {
    const thorn = new THREE.Mesh(
      new THREE.ConeGeometry(0.07, 0.42, 5),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.32, metalness: 0.12, emissive: 0xffb04e, emissiveIntensity: 0.18 })
    );
    const angle = (i / 10) * Math.PI * 2;
    thorn.position.set(Math.cos(angle) * 0.24, 0.02, Math.sin(angle) * 0.24);
    thorn.rotation.set(Math.PI / 2, angle, 0);
    thorn.castShadow = true;
    hazard.add(thorn);
  }

  const warning = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.04, 8, 72),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.64 })
  );
  warning.rotation.x = Math.PI / 2;
  warning.position.y = -0.25;
  hazard.add(warning);

  world.add(hazard);
  thornHazards.push({ hazard, core, warning, radius });
}

addPlatform(new THREE.Vector3(19.2, 0.42, 19.2), new THREE.Vector3(-21.2, 0.2, 12.5), 0xffd1e4, { roughness: 0.88 });

const mazeWalls = [
  { size: new THREE.Vector3(18.4, 4.8, 0.45), position: new THREE.Vector3(-21.2, 2.4, 21.7) },
  { size: new THREE.Vector3(18.4, 4.8, 0.45), position: new THREE.Vector3(-21.2, 2.4, 3.3) },
  { size: new THREE.Vector3(0.45, 4.8, 18.4), position: new THREE.Vector3(-30.1, 2.4, 12.5) },
  { size: new THREE.Vector3(0.45, 4.8, 4.7), position: new THREE.Vector3(-12.3, 2.4, 5.6) },
  { size: new THREE.Vector3(0.45, 4.8, 5.7), position: new THREE.Vector3(-12.3, 2.4, 18.85) },
  { size: new THREE.Vector3(0.45, 4.8, 6.3), position: new THREE.Vector3(-16.1, 2.4, 8.0) },
  { size: new THREE.Vector3(5.8, 4.8, 0.45), position: new THREE.Vector3(-17.6, 2.4, 15.7) },
  { size: new THREE.Vector3(6.8, 4.8, 0.45), position: new THREE.Vector3(-21.8, 2.4, 10.2) },
  { size: new THREE.Vector3(0.45, 4.8, 5.4), position: new THREE.Vector3(-24.9, 2.4, 7.1) },
  { size: new THREE.Vector3(5.2, 4.8, 0.45), position: new THREE.Vector3(-25.1, 2.4, 15.1) },
  { size: new THREE.Vector3(0.45, 4.8, 5.7), position: new THREE.Vector3(-22.5, 2.4, 17.6) },
  { size: new THREE.Vector3(5.8, 4.8, 0.45), position: new THREE.Vector3(-17, 2.4, 19.0) },
  { size: new THREE.Vector3(0.45, 4.8, 4.5), position: new THREE.Vector3(-27.5, 2.4, 12.3) },
  { size: new THREE.Vector3(3.8, 4.8, 0.45), position: new THREE.Vector3(-19.1, 2.4, 6.0) }
];

mazeWalls.forEach((wall) => {
  const platform = addPlatform(wall.size, wall.position, 0xff7db1, {
    roughness: 0.34,
    metalness: 0.2,
    emissive: 0xff7db1,
    emissiveIntensity: 0.18,
    opacity: 0.72
  });
  mazeWallPlatforms.push(platform);
});

const gardenGatePlatform = addPlatform(
  new THREE.Vector3(0.74, 4.8, 8.0),
  new THREE.Vector3(-11.9, 2.4, MAZE_ENTRY_Z),
  0xff6fa8,
  { roughness: 0.32, metalness: 0.22, emissive: 0xff6fa8, emissiveIntensity: 0.34, collider: true, opacity: 0.8 }
);
const gardenGate = gardenGatePlatform.mesh;
const gardenGateCollider = gardenGatePlatform.collider;
const gardenLock = createLockMarker(new THREE.Vector3(-11.35, 2.72, MAZE_ENTRY_Z), 0xfff0a8);
gardenLock.rotation.y = Math.PI / 2;

moonFragmentBases.forEach((base, index) => {
  const fragment = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    new THREE.MeshStandardMaterial({ color: 0xd3e9ff, emissive: 0x9dc9ff, emissiveIntensity: 0.34, roughness: 0.24, metalness: 0.25 })
  );
  fragment.position.copy(base);
  fragment.userData.base = base.clone();
  fragment.userData.phase = index * 1.7;
  fragment.castShadow = true;
  fragment.visible = false;
  world.add(fragment);
  moonFragments.push(fragment);
});

[
  new THREE.Vector3(-13.2, 0.42, 12.5),
  new THREE.Vector3(-16.8, 0.42, 13.4),
  new THREE.Vector3(-21.0, 0.42, 13.6),
  new THREE.Vector3(-24.1, 0.42, 12.6),
  new THREE.Vector3(-25.2, 0.42, 16.8),
  new THREE.Vector3(-19.4, 0.42, 20.4)
].forEach((position, index) => {
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xd3e9ff, transparent: true, opacity: 0.42 })
  );
  marker.position.copy(position);
  marker.userData.phase = index * 0.9;
  marker.visible = false;
  world.add(marker);
  mazeGuideMarkers.push(marker);
});

addThornHazard(new THREE.Vector3(-22.7, 0.35, 13.7));
addThornHazard(new THREE.Vector3(-17.4, 0.35, 10.5));
addThornHazard(new THREE.Vector3(-26.2, 0.35, 7.3));
addThornHazard(new THREE.Vector3(-14.2, 0.35, 15.3), 0.72);
addThornHazard(new THREE.Vector3(-21.1, 0.35, 17.3), 0.72);
addThornHazard(new THREE.Vector3(-28.1, 0.35, 18.3), 0.72);

const moonGatePlatform = addPlatform(
  new THREE.Vector3(39.5, 12, 0.85),
  new THREE.Vector3(21.7, 6, -6.75),
  0xff7cb0,
  { roughness: 0.32, metalness: 0.22, emissive: 0xff7cb0, emissiveIntensity: 0.34, collider: true, opacity: 0.76 }
);
const moonGate = moonGatePlatform.mesh;
const moonGateCollider = moonGatePlatform.collider;
const moonGateBarriers = [
  moonGatePlatform,
  addPlatform(
    new THREE.Vector3(0.85, 12, 13.9),
    new THREE.Vector3(1.55, 6, -13.2),
    0xff7cb0,
    {
      roughness: 0.3,
      metalness: 0.22,
      emissive: 0xff7cb0,
      emissiveIntensity: 0.18,
      collider: true,
      opacity: 0.56,
    },
  ),
  addPlatform(
    new THREE.Vector3(0.85, 12, 13.9),
    new THREE.Vector3(41.85, 6, -13.2),
    0xff7cb0,
    {
      roughness: 0.3,
      metalness: 0.22,
      emissive: 0xff7cb0,
      emissiveIntensity: 0.18,
      collider: true,
      opacity: 0.56,
    },
  ),
  addPlatform(
    new THREE.Vector3(40.3, 12, 0.85),
    new THREE.Vector3(21.7, 6, -19.65),
    0xff7cb0,
    {
      roughness: 0.3,
      metalness: 0.22,
      emissive: 0xff7cb0,
      emissiveIntensity: 0.18,
      collider: true,
      opacity: 0.56,
    },
  ),
];
const moonLock = createLockMarker(new THREE.Vector3(21.7, 4.8, -6.25), 0xffd166);

addPlatform(new THREE.Vector3(8.5, 0.42, 8.5), new THREE.Vector3(14.5, 0.2, 9.5), 0xffd7e8, { roughness: 0.86 });

const melodyNodes = [];
const melodyCenter = new THREE.Vector3(14.5, 0, 9.5);
const melodyOffsets = [
  new THREE.Vector3(2.35, 0, 0),
  new THREE.Vector3(0.73, 0, 2.23),
  new THREE.Vector3(-1.9, 0, 1.38),
  new THREE.Vector3(-1.9, 0, -1.38),
  new THREE.Vector3(0.73, 0, -2.23)
];
let melodySequence = [1, 3, 0, 2, 4, 1, 0];
const melodyFrequencies = [293.66, 349.23, 392.0, 440.0, 523.25];
const MELODY_CUTSCENE_LEAD_IN = 0.85;
const MELODY_CUTSCENE_STEP_TIME = 0.58;
const melodyPlayback = {
  playing: false,
  step: 0,
  timer: 0,
  noteOn: false,
  replayDelay: 0
};

melodyOffsets.forEach((offset, index) => {
  const pos = melodyCenter.clone().add(offset);
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.52, 1.05, 16),
    new THREE.MeshStandardMaterial({ color: 0xff9ec7, roughness: 0.35, metalness: 0.16 })
  );
  pillar.position.set(pos.x, 0.52, pos.z);
  pillar.castShadow = true;
  pillar.receiveShadow = true;
  pillar.visible = false;
  world.add(pillar);

  const chime = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.08, 12, 30),
    new THREE.MeshStandardMaterial({ color: 0xffe7f3, emissive: 0xff78af, emissiveIntensity: 0.24, roughness: 0.2, metalness: 0.2 })
  );
  chime.position.set(pos.x, 1.12, pos.z);
  chime.rotation.x = Math.PI / 2;
  chime.visible = false;
  world.add(chime);

  melodyNodes.push({ index, pos, pillar, chime, activated: false });
});

const crownKey = new THREE.Mesh(
  new THREE.DodecahedronGeometry(0.5, 0),
  new THREE.MeshStandardMaterial({ color: 0xffe58e, emissive: 0xffdc78, emissiveIntensity: 0.42, roughness: 0.22, metalness: 0.28 })
);
crownKey.position.set(14.5, 1.95, 9.5);
crownKey.visible = false;
world.add(crownKey);

const checkpoints = [
  createCheckpoint(new THREE.Vector3(0, 0, 12), 'Start'),
  createCheckpoint(new THREE.Vector3(-21.2, 0.2, 12.5), 'Moon Garden'),
  createCheckpoint(new THREE.Vector3(8, 0.4, -12), 'Parkour Gate'),
  createCheckpoint(new THREE.Vector3(14.5, 0.2, 9.5), 'Melody Court')
];

const keys = new Set();
const justPressed = new Set();
const virtualKeys = new Set();

function normalizeKey(key) {
  if (key === 'Spacebar') {
    return ' ';
  }
  return key.toLowerCase();
}

window.addEventListener('keydown', (event) => {
  const key = normalizeKey(event.key);
  if (!game.started && !event.repeat && ['arrowleft', 'a', 'arrowright', 'd'].includes(key)) {
    event.preventDefault();
    chooseCharacter(key === 'arrowleft' || key === 'a' ? -1 : 1);
    return;
  }
  if (!game.started && !event.repeat && ['q', 'e'].includes(key)) {
    event.preventDefault();
    chooseAccessory(key === 'q' ? -1 : 1);
    return;
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'e', 'r', 'm', 'escape', 'q'].includes(key)) {
    event.preventDefault();
  }
  if (!keys.has(key)) {
    justPressed.add(key);
  }
  keys.add(key);
});

window.addEventListener('keyup', (event) => {
  keys.delete(normalizeKey(event.key));
});

window.addEventListener('blur', () => {
  keys.clear();
  justPressed.clear();
  virtualKeys.clear();
  resetJoystick();
});

window.addEventListener('wheel', (event) => {
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault();
  }
}, { passive: false });

window.addEventListener('keydown', (event) => {
  const zoomKeys = ['+', '-', '=', '0'];
  if ((event.ctrlKey || event.metaKey) && zoomKeys.includes(event.key)) {
    event.preventDefault();
  }
}, { capture: true });

['gesturestart', 'gesturechange', 'gestureend'].forEach((eventName) => {
  window.addEventListener(eventName, (event) => event.preventDefault(), { passive: false });
});

let lastTouchEndAt = 0;
window.addEventListener('touchmove', (event) => {
  if (event.touches && event.touches.length > 1) {
    event.preventDefault();
  }
}, { passive: false });

window.addEventListener('touchend', (event) => {
  const now = Date.now();
  if (now - lastTouchEndAt < 300) {
    event.preventDefault();
  }
  lastTouchEndAt = now;
}, { passive: false });

touchButtons.forEach((button) => {
  const key = button.dataset.key;
  if (!key) {
    return;
  }

  const press = (event) => {
    event.preventDefault();
    if (!virtualKeys.has(key)) {
      justPressed.add(key);
    }
    virtualKeys.add(key);
  };

  const release = (event) => {
    event.preventDefault();
    virtualKeys.delete(key);
  };

  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
});

function resetJoystick() {
  joystickMove.set(0, 0);
  joystickPointerId = null;
  if (joystickKnob) {
    joystickKnob.style.transform = 'translate(-50%, -50%)';
  }
}

function updateJoystick(event) {
  if (!moveJoystick || !joystickKnob) {
    return;
  }

  const bounds = moveJoystick.getBoundingClientRect();
  const centerX = bounds.left + bounds.width / 2;
  const centerY = bounds.top + bounds.height / 2;
  const maxRadius = bounds.width * 0.34;
  const rawX = event.clientX - centerX;
  const rawY = event.clientY - centerY;
  const distance = Math.hypot(rawX, rawY);
  const scale = distance > maxRadius ? maxRadius / distance : 1;
  const knobX = rawX * scale;
  const knobY = rawY * scale;

  joystickMove.set(knobX / maxRadius, knobY / maxRadius);
  joystickKnob.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;
}

if (moveJoystick) {
  moveJoystick.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    joystickPointerId = event.pointerId;
    moveJoystick.setPointerCapture(event.pointerId);
    updateJoystick(event);
  });

  moveJoystick.addEventListener('pointermove', (event) => {
    if (event.pointerId !== joystickPointerId) {
      return;
    }
    event.preventDefault();
    updateJoystick(event);
  });

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((eventName) => {
    moveJoystick.addEventListener(eventName, (event) => {
      if (event.pointerId === joystickPointerId || eventName === 'lostpointercapture') {
        resetJoystick();
      }
    });
  });
}

playAgainButton.addEventListener('click', () => window.location.reload());
retryRunButton.addEventListener('click', () => window.location.reload());
if (resumeGameButton) {
  resumeGameButton.addEventListener('click', () => toggleMenu(false));
}
if (respawnButton) {
  respawnButton.addEventListener('click', () => {
    toggleMenu(false);
    respawnAtCheckpoint();
  });
}
if (restartGameButton) {
  restartGameButton.addEventListener('click', () => window.location.reload());
}
if (mainMenuButton) {
  mainMenuButton.addEventListener('click', () => window.location.reload());
}
if (mobileMenuButton) {
  mobileMenuButton.addEventListener('click', () => toggleMenu(true));
}

function setStartSettingsOpen(open) {
  const panel = document.getElementById('startSettings');
  if (!panel) {
    return;
  }
  panel.classList.toggle('hidden', !open);
  panel.closest('.startCard')?.classList.toggle('mobileSettingsOpen', open);
}

panelToggleButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const panel = document.getElementById(button.dataset.panelToggle);
    if (panel) {
      if (panel.id === 'startSettings') {
        setStartSettingsOpen(panel.classList.contains('hidden'));
      } else {
        panel.classList.toggle('hidden');
      }
    }
    unlockAudioForMenu();
  });
});

panelBackButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.panelBack === 'startSettings') {
      setStartSettingsOpen(false);
      unlockAudioForMenu();
    }
  });
});

musicVolumeControls.forEach((control) => {
  control.addEventListener('input', (event) => {
    audioSettings.musicVolume = Number(event.target.value) / 100;
    ensureAudio();
    applyAudioSettings();
    syncAudioControls();
    unlockAudioForMenu();
  });
});

sfxVolumeControls.forEach((control) => {
  control.addEventListener('input', (event) => {
    audioSettings.sfxVolume = Number(event.target.value) / 100;
    ensureAudio();
    applyAudioSettings();
    syncAudioControls();
    unlockAudioForMenu();
    playSfx('pickup');
  });
});

muteControls.forEach((control) => {
  control.addEventListener('change', (event) => {
    audioSettings.muted = event.target.checked;
    ensureAudio();
    applyAudioSettings();
    syncAudioControls();
    unlockAudioForMenu();
  });
});

document.addEventListener('pointerdown', unlockAudioForMenu, { once: true });
document.addEventListener('keydown', unlockAudioForMenu, { once: true });

const STAGES = {
  HUNT: 'Heart Hunt',
  PUZZLE: 'Pad Sequence',
  GARDEN: 'Moon Garden',
  PARKOUR: 'Sky Parkour',
  MELODY: 'Melody Memory',
  UNLOCK: 'Gift Unlock',
  DONE: 'Completed'
};

const game = {
  skin: 'cat',
  accessory: 'none',
  mode: 'normal',
  hardMode: false,
  started: false,
  stage: STAGES.HUNT,
  heartsCollected: 0,
  puzzleProgress: 0,
  puzzleSolved: false,
  moonFragmentsCollected: 0,
  moonGateOpen: false,
  hasRoseKey: false,
  hasStarKey: false,
  hasCrownKey: false,
  melodyProgress: 0,
  melodySolved: false,
  melodyInputEnabled: false,
  lives: Infinity,
  remainingTime: Number.POSITIVE_INFINITY,
  score: 0,
  finished: false,
  gameOver: false,
  checkpointIndex: 0,
  highestCheckpointIndex: 0,
  respawn: checkpoints[0].position.clone(),
  reason: '',
  damageCooldown: 0,
  inCutscene: false,
  paused: false,
  hintStage: ''
};

let playerVelocityY = 0;
let playerGrounded = true;
let walkCycle = 0;
let currentGroundCollider = null;

player.position.copy(game.respawn);
checkpoints[0].visited = true;

function skinLabel(skin) {
  return skin.charAt(0).toUpperCase() + skin.slice(1);
}

function accessoryLabel(style) {
  const option = accessoryOptions.find((item) => item.style === style);
  return option ? option.label : 'No Hat';
}

function updateAvatarHudLabel() {
  if (!hudAvatarLabel) {
    return;
  }

  const hatText = game.accessory === 'none' ? '' : ` + ${accessoryLabel(game.accessory)}`;
  hudAvatarLabel.textContent = `Avatar: ${skinLabel(game.skin)}${hatText}`;
}

function fitAccessoryToAvatar(style) {
  if (avatar.accessoryGroup) {
    avatar.headPivot.remove(avatar.accessoryGroup);
    avatar.accessoryGroup = null;
  }

  const knownStyle = accessoryOptions.some((option) => option.style === style) ? style : 'none';
  game.accessory = knownStyle;

  if (knownStyle === 'none') {
    updateAvatarHudLabel();
    return;
  }

  const accessory = createAccessory(knownStyle);
  const fit = accessoryFits[game.skin]?.[knownStyle] || accessoryFits.cat[knownStyle];
  accessory.position.copy(fit.position);
  accessory.rotation.copy(fit.rotation);
  accessory.scale.setScalar(fit.scale);
  avatar.headPivot.add(accessory);
  avatar.accessoryGroup = accessory;
  updateAvatarHudLabel();
}

function syncCharacterPicker() {
  const option = characterOptions[selectedCharacterIndex];
  if (!option) {
    return;
  }

  if (selectedCharacter) {
    selectedCharacter.textContent = option.label;
  }
  if (selectedCharacterHint) {
    selectedCharacterHint.textContent = option.hint;
  }
  if (previewHeroName) {
    previewHeroName.textContent = option.label;
  }
  if (startSkinSelect) {
    startSkinSelect.value = option.skin;
  }
}

function syncAccessoryPicker() {
  const option = accessoryOptions[selectedAccessoryIndex];
  if (!option) {
    return;
  }

  if (selectedAccessory) {
    selectedAccessory.textContent = option.label;
  }
  if (selectedAccessoryHint) {
    selectedAccessoryHint.textContent = option.hint;
  }
  if (startAccessorySelect) {
    startAccessorySelect.value = option.style;
  }
  if (previewLoadout) {
    previewLoadout.textContent = `${option.label} equipped. Use A/D for hero and Q/E for accessories.`;
  }
}

function chooseCharacter(delta) {
  selectedCharacterIndex = (selectedCharacterIndex + delta + characterOptions.length) % characterOptions.length;
  const option = characterOptions[selectedCharacterIndex];
  switchAvatarSkin(option.skin);
  syncCharacterPicker();
  playSfx('pickup');
}

function chooseAccessory(delta) {
  selectedAccessoryIndex = (selectedAccessoryIndex + delta + accessoryOptions.length) % accessoryOptions.length;
  const option = accessoryOptions[selectedAccessoryIndex];
  fitAccessoryToAvatar(option.style);
  syncAccessoryPicker();
  if (game.started) {
    hudHint.textContent = `${option.label} equipped.`;
  }
  playSfx('pickup');
}

function switchAvatarSkin(skin) {
  const knownSkin = ['cat', 'bear', 'axolotl'].includes(skin) ? skin : 'cat';
  const previousPosition = player.position.clone();
  const previousRotationY = player.rotation.y;

  scene.remove(player);
  avatar = createAvatar(knownSkin);
  player = avatar.player;
  player.position.copy(previousPosition);
  player.rotation.y = previousRotationY;
  scene.add(player);

  game.skin = knownSkin;
  fitAccessoryToAvatar(game.accessory);
  if (game.started) {
    hudHint.textContent = `${skinLabel(knownSkin)} skin equipped.`;
  }
}

function applyMode(mode) {
  game.mode = mode === 'hard' ? 'hard' : 'normal';
  game.hardMode = game.mode === 'hard';

  if (game.hardMode) {
    game.remainingTime = RUN_SECONDS;
    game.lives = MAX_LIVES;
    if (hudMode) {
      hudMode.textContent = 'Mode: Hard';
    }
    if (hudTimer) {
      hudTimer.classList.remove('hidden');
    }
    if (hudLives) {
      hudLives.classList.remove('hidden');
    }
  } else {
    game.remainingTime = Number.POSITIVE_INFINITY;
    game.lives = Infinity;
    if (hudMode) {
      hudMode.textContent = 'Mode: Normal';
    }
    if (hudTimer) {
      hudTimer.classList.add('hidden');
    }
    if (hudLives) {
      hudLives.classList.add('hidden');
    }
  }

  movingPlatforms.forEach((item) => {
    item.speed = item.baseSpeed * (game.hardMode ? 1.28 : 1);
    item.amplitude = item.baseAmplitude * (game.hardMode ? 1.22 : 1);
  });
  hazards.forEach((hazard) => {
    hazard.speed = hazard.baseSpeed * (game.hardMode ? 1.26 : 1);
    hazard.armLength = hazard.baseArmLength * (game.hardMode ? 1.12 : 1);
  });
  thornHazards.forEach((thorn) => {
    thorn.radius = game.hardMode ? 0.95 : 0.75;
  });
}

if (startSkinSelect) {
  startSkinSelect.value = game.skin;
  startSkinSelect.addEventListener('change', (event) => {
    const index = characterOptions.findIndex((option) => option.skin === event.target.value);
    selectedCharacterIndex = index >= 0 ? index : 0;
    switchAvatarSkin(characterOptions[selectedCharacterIndex].skin);
    syncCharacterPicker();
  });
}

if (startAccessorySelect) {
  startAccessorySelect.value = game.accessory;
  startAccessorySelect.addEventListener('change', (event) => {
    const index = accessoryOptions.findIndex((option) => option.style === event.target.value);
    selectedAccessoryIndex = index >= 0 ? index : 0;
    fitAccessoryToAvatar(accessoryOptions[selectedAccessoryIndex].style);
    syncAccessoryPicker();
  });
}

if (prevCharacterButton) {
  prevCharacterButton.addEventListener('click', () => chooseCharacter(-1));
}

if (nextCharacterButton) {
  nextCharacterButton.addEventListener('click', () => chooseCharacter(1));
}

if (prevAccessoryButton) {
  prevAccessoryButton.addEventListener('click', () => chooseAccessory(-1));
}

if (nextAccessoryButton) {
  nextAccessoryButton.addEventListener('click', () => chooseAccessory(1));
}

if (modeSelect) {
  modeSelect.value = game.mode;
}

if (startGameButton) {
  startGameButton.addEventListener('click', async () => {
    ensureAudio();
    if (audioContext && audioContext.state === 'suspended') {
      await audioContext.resume();
    }
    startAmbientMusic();

    switchAvatarSkin(characterOptions[selectedCharacterIndex].skin);
    fitAccessoryToAvatar(accessoryOptions[selectedAccessoryIndex].style);
    applyMode(modeSelect ? modeSelect.value : 'normal');
    randomizeChallengeSequences();
    game.checkpointIndex = 0;
    game.highestCheckpointIndex = 0;
    game.respawn.copy(checkpoints[0].position);
    player.position.copy(game.respawn);
    player.rotation.y = 0;
    playerVelocityY = 0;
    playerGrounded = true;
    currentGroundCollider = null;

    game.started = true;
    if (startScreen) {
      startScreen.classList.add('hidden');
      startScreen.style.display = '';
    }
    hudPanel?.classList.remove('hidden');
    questBanner?.classList.remove('hidden');
    touchControls?.classList.remove('hidden');
    mobileMenuButton?.classList.remove('hidden');
    startCutscene('intro', 6.2, 'A little hero enters the starlight island...');
  });
}

const cutscene = {
  active: false,
  type: '',
  elapsed: 0,
  duration: 0,
  text: '',
  melodyPreviewStep: -1
};
let pendingFinalSummary = false;
applyMode(game.mode);
applyQualitySettings();
syncAudioControls();
fitAccessoryToAvatar(game.accessory);
syncCharacterPicker();
syncAccessoryPicker();

function canSkipCutscene() {
  if (!cutscene.active || cutscene.elapsed <= 0.7) {
    return false;
  }
  if (cutscene.type === 'parkour_to_melody') {
    return cutscene.melodyPreviewStep >= melodySequence.length;
  }
  return true;
}

function updateCutsceneSkipUi() {
  if (!cutsceneText) {
    return;
  }
  const ready = canSkipCutscene();
  const skipButton = cutsceneText.querySelector('[data-cutscene-skip]');
  const tapHint = cutsceneText.querySelector('[data-cutscene-tap-hint]');
  if (skipButton) {
    skipButton.disabled = !ready;
    skipButton.textContent = ready ? 'Skip' : 'Wait';
  }
  if (tapHint) {
    tapHint.textContent = ready ? 'Double tap screen' : 'Watch first';
  }
  cutsceneText.classList.toggle('skipReady', ready);
}

function renderCutsceneText(message) {
  if (!cutsceneText) {
    return;
  }

  cutsceneText.replaceChildren();

  const line = document.createElement('span');
  line.className = 'cutsceneLine';
  line.textContent = message;

  const controls = document.createElement('span');
  controls.className = 'cutsceneControls';

  const key = document.createElement('span');
  key.className = 'cutsceneKey';
  key.textContent = 'E';

  const desktopHint = document.createElement('span');
  desktopHint.className = 'cutsceneHintText';
  desktopHint.textContent = 'or';

  const button = document.createElement('button');
  button.className = 'cutsceneSkip';
  button.type = 'button';
  button.dataset.cutsceneSkip = 'true';

  const tapHint = document.createElement('span');
  tapHint.className = 'cutsceneTapHint';
  tapHint.dataset.cutsceneTapHint = 'true';

  controls.append(key, desktopHint, button, tapHint);
  cutsceneText.append(line, controls);
  updateCutsceneSkipUi();
  cutsceneText.classList.remove('hidden');
}

if (cutsceneText) {
  let lastCutsceneTapAt = 0;

  cutsceneText.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.closest('[data-cutscene-skip]')) {
      return;
    }
    event.preventDefault();
    if (canSkipCutscene()) {
      endCutscene();
    }
  });

  const handleCutsceneDoubleTap = (event) => {
    event.preventDefault();
    if (canSkipCutscene()) {
      endCutscene();
    }
  };

  cutsceneText.addEventListener('dblclick', handleCutsceneDoubleTap);

  cutsceneText.addEventListener('pointerup', (event) => {
    if (event.pointerType === 'mouse') {
      return;
    }
    const now = Date.now();
    if (now - lastCutsceneTapAt < 360) {
      handleCutsceneDoubleTap(event);
      lastCutsceneTapAt = 0;
      return;
    }
    lastCutsceneTapAt = now;
  });
}

let lastCutsceneScreenTapAt = 0;
window.addEventListener('pointerup', (event) => {
  if (!cutscene.active || event.pointerType === 'mouse') {
    return;
  }

  const target = event.target;
  if (target instanceof HTMLElement && target.closest('[data-cutscene-skip]')) {
    return;
  }

  const now = Date.now();
  if (now - lastCutsceneScreenTapAt < 360) {
    event.preventDefault();
    if (canSkipCutscene()) {
      endCutscene();
    }
    lastCutsceneScreenTapAt = 0;
    return;
  }
  lastCutsceneScreenTapAt = now;
}, { capture: true, passive: false });

function startCutscene(type, duration, text) {
  cutscene.active = true;
  cutscene.type = type;
  cutscene.elapsed = 0;
  cutscene.duration = duration;
  cutscene.text = text;
  cutscene.melodyPreviewStep = -1;
  game.inCutscene = true;
  melodyPlayback.playing = false;
  melodyPlayback.replayDelay = 0;

  if (cutsceneText) {
    renderCutsceneText(text);
  }
  playSfx('cutscene');
}

function showFinalSummary() {
  pendingFinalSummary = false;
  const timeUsed = game.hardMode ? RUN_SECONDS - Math.max(0, game.remainingTime) : null;
  let rank = 'C';

  if (game.hardMode) {
    if (game.lives >= 4 && game.remainingTime >= 180 && game.score >= 360) {
      rank = 'S';
    } else if (game.lives >= 3 && game.remainingTime >= 120 && game.score >= 300) {
      rank = 'A';
    } else if (game.lives >= 2 && game.remainingTime >= 75 && game.score >= 230) {
      rank = 'B';
    }
    runStats.textContent = `Mode: Hard | Skin: ${skinLabel(game.skin)} | Time Used: ${formatTime(timeUsed)} | Lives Left: ${game.lives} | Score: ${game.score} | Rank: ${rank}`;
  } else {
    if (game.score >= 420) {
      rank = 'S';
    } else if (game.score >= 330) {
      rank = 'A';
    } else if (game.score >= 250) {
      rank = 'B';
    }
    runStats.textContent = `Mode: Normal | Skin: ${skinLabel(game.skin)} | Score: ${game.score} | Rank: ${rank}`;
  }

  playEndingTheme();
  finalMessage.classList.remove('hidden');
}

function endCutscene() {
  const endedType = cutscene.type;
  cutscene.active = false;
  cutscene.type = '';
  cutscene.elapsed = 0;
  game.inCutscene = false;

  if (cutsceneText) {
    cutsceneText.classList.add('hidden');
  }

  if (endedType === 'intro') {
    hudHint.textContent = 'Quest start. Collect all hearts, solve puzzles, and open the gift.';
  } else if (endedType === 'parkour_to_melody') {
    clearMelodyLights();
    setCheckpoint(3);
    player.position.copy(game.respawn);
    playerVelocityY = 0;
    playerGrounded = true;
    currentGroundCollider = null;
    hudHint.textContent = 'A melody gate appears. Listen to the pattern first.';
    startMelodyPlayback();
  } else if (endedType === 'finale' && pendingFinalSummary) {
    showFinalSummary();
  }
}

function updateCutscene(delta) {
  if (!cutscene.active) {
    return;
  }

  cutscene.elapsed += delta;
  updateCutsceneSkipUi();
  if (canSkipCutscene() && wasPressed('e')) {
    endCutscene();
    return;
  }

  if (cutscene.type === 'intro') {
    const t = cutscene.elapsed;
    const radius = 18;
    camera.position.set(Math.cos(t * 0.55) * radius, 8.3 + Math.sin(t * 1.2) * 1.2, Math.sin(t * 0.55) * radius);
    camera.lookAt(0, 1.2, 0);
  } else if (cutscene.type === 'parkour_to_melody') {
    const t = cutscene.elapsed;
    const p = Math.min(1, t / Math.max(cutscene.duration, 0.001));
    const from = new THREE.Vector3(39.2, 9.55, -10.2);
    const to = new THREE.Vector3(14.5, 3.6, 9.5);
    camera.position.lerpVectors(from, to, p);
    camera.lookAt(14.5, 1.4, 9.5);
    const previewTime = t - MELODY_CUTSCENE_LEAD_IN;
    const previewStep = Math.floor(previewTime / MELODY_CUTSCENE_STEP_TIME);
    if (previewStep >= 0 && previewStep < melodySequence.length && previewStep !== cutscene.melodyPreviewStep) {
      cutscene.melodyPreviewStep = previewStep;
      clearMelodyLights();
      triggerMelodyNode(melodySequence[previewStep], true);
      if (cutsceneText) {
        renderCutsceneText(`Watch the ring pattern. Step ${previewStep + 1} of ${melodySequence.length}. Repeat it after the preview.`);
      }
    } else if (previewStep >= melodySequence.length && cutscene.melodyPreviewStep !== melodySequence.length) {
      cutscene.melodyPreviewStep = melodySequence.length;
      clearMelodyLights();
      if (cutsceneText) {
        renderCutsceneText('Pattern preview complete. Get ready to repeat it.');
      }
    }
  } else if (cutscene.type === 'finale') {
    const t = cutscene.elapsed;
    const radius = 6.8;
    camera.position.set(
      giftBase.position.x + Math.cos(t * 1.25) * radius,
      3.2 + Math.sin(t * 2.2) * 0.45,
      giftBase.position.z + Math.sin(t * 1.25) * radius
    );
    camera.lookAt(giftBase.position.x, 1.3, giftBase.position.z);
  }

  if (cutscene.elapsed >= cutscene.duration) {
    endCutscene();
  }
}

function isDown(key) {
  return keys.has(key) || virtualKeys.has(key);
}

function wasPressed(key) {
  return justPressed.has(key);
}

function consumePresses() {
  justPressed.clear();
}

function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds)) {
    return '--:--';
  }
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function makeRandomSequence(length, optionCount) {
  const sequence = [];
  for (let i = 0; i < length; i += 1) {
    let next = Math.floor(Math.random() * optionCount);
    if (i > 0 && next === sequence[i - 1]) {
      next = (next + 1 + Math.floor(Math.random() * (optionCount - 1))) % optionCount;
    }
    sequence.push(next);
  }
  return sequence;
}

function randomizeChallengeSequences() {
  puzzleSequence = makeRandomSequence(game.hardMode ? 7 : 6, puzzlePads.length);
  melodySequence = makeRandomSequence(game.hardMode ? 10 : 8, melodyNodes.length);
}

function getStageHint() {
  if (game.stage === STAGES.HUNT) {
    return 'Quest tip: follow the soft pink glows and collect every heart shard.';
  }
  if (game.stage === STAGES.PUZZLE) {
    return game.puzzleSolved
      ? 'Quest tip: the compass is complete. Walk into the Rose Key to claim it.'
      : 'Quest tip: read the compass order above, then press E on each matching pad.';
  }
  if (game.stage === STAGES.GARDEN) {
    return 'Quest tip: explore the Moon Garden, collect all fragments, then return to the gate.';
  }
  if (game.stage === STAGES.PARKOUR) {
    return 'Quest tip: climb the sky route, time the hazards, and touch the glowing star.';
  }
  if (game.stage === STAGES.MELODY) {
    return game.melodyInputEnabled
      ? 'Quest tip: repeat the melody by pressing E on the matching pads.'
      : 'Quest tip: watch the lights and listen first. The pattern is your password.';
  }
  if (game.stage === STAGES.UNLOCK) {
    return 'Quest tip: bring Rose, Star, and Crown back to the center gift, then press E.';
  }
  return 'Starlight adventure complete.';
}

function updateStageHint() {
  if (game.hintStage === game.stage) {
    return;
  }
  game.hintStage = game.stage;
  hudHint.textContent = getStageHint();
}

function setCheckpoint(index) {
  if (index < 0 || index >= checkpoints.length || index <= game.highestCheckpointIndex) {
    return;
  }

  game.checkpointIndex = index;
  game.highestCheckpointIndex = index;
  game.respawn.copy(checkpoints[index].position);
  checkpoints[index].visited = true;
  game.score += 35;
  hudHint.textContent = `${checkpoints[index].name} reached. Latest checkpoint updated.`;
  playSfx('checkpoint');
  updateHud();
}

function respawnAtCheckpoint(reason = 'Respawned at latest checkpoint.') {
  if (!game.started || game.finished || game.gameOver) {
    return;
  }

  player.position.copy(game.respawn);
  playerVelocityY = 0;
  playerGrounded = false;
  currentGroundCollider = null;
  keys.clear();
  virtualKeys.clear();
  hudHint.textContent = reason;
  playSfx('checkpoint');
  updateHud();
}

function toggleMenu(forceOpen = null) {
  if (!game.started || game.finished || game.gameOver || game.inCutscene) {
    return;
  }

  game.paused = forceOpen === null ? !game.paused : Boolean(forceOpen);
  if (gameMenu) {
    gameMenu.classList.toggle('hidden', !game.paused);
  }
  keys.clear();
  virtualKeys.clear();
}

function updateCheckpointVisuals(elapsed) {
  checkpoints.forEach((point, index) => {
    const active = index === game.checkpointIndex;
    const visited = Boolean(point.visited) || active;
    point.active = active;

    point.ring.rotation.z = elapsed * (active ? 1.8 : 0.8);
    point.ring.material.emissiveIntensity = active ? 0.7 : (visited ? 0.42 : 0.2);
    point.beam.material.opacity = active ? 0.54 : (visited ? 0.3 : 0.18);

    if (active) {
      point.base.material.color.set(0xff7eb3);
    } else if (visited) {
      point.base.material.color.set(0xffa7ca);
    } else {
      point.base.material.color.set(0xffbad7);
    }

    if (
      (game.stage === STAGES.GARDEN || game.stage === STAGES.PARKOUR || game.stage === STAGES.MELODY || game.stage === STAGES.UNLOCK) &&
      game.started &&
      !game.inCutscene
    ) {
      if (player.position.distanceTo(point.position) < 1.6) {
        setCheckpoint(index);
      }
    }
  });

  hudCheckpoint.textContent = `Checkpoint: ${checkpoints[game.checkpointIndex].name}`;
}

function formatPuzzleSequenceHtml() {
  const chips = puzzleSequence.map((padIndex, sequenceIndex) => {
    const state = sequenceIndex < game.puzzleProgress ? ' done' : sequenceIndex === game.puzzleProgress ? ' next' : '';
    const shortLabel = puzzlePadNames[padIndex].charAt(0);
    return `<span class="sequenceChip${state}"><span class="sequenceIcon">${puzzlePadSymbols[padIndex]}</span><span class="chipLabel">${puzzlePadNames[padIndex]}</span><span class="chipShort">${shortLabel}</span></span>`;
  }).join('');

  return `<span class="sequenceTitle">Rose compass order</span><span class="sequenceTrack">${chips}</span>`;
}

function formatQuestHtml(title, chips) {
  const chipHtml = chips.map((chip) => {
    const state = chip.state ? ` ${chip.state}` : '';
    const shortLabel = chip.short || chip.label;
    return `<span class="sequenceChip${state}"><span class="sequenceIcon">${chip.icon}</span><span class="chipLabel">${chip.label}</span><span class="chipShort">${shortLabel}</span></span>`;
  }).join('');

  return `<span class="sequenceTitle">${title}</span><span class="sequenceTrack">${chipHtml}</span>`;
}

function updateHud() {
  hudStage.textContent = `Stage: ${game.stage}`;

  if (game.stage === STAGES.HUNT) {
    hudGoal.innerHTML = formatQuestHtml('Heart shard trail', Array.from({ length: TOTAL_HEARTS }, (_, index) => ({
      icon: '&hearts;',
      label: `Heart ${index + 1}`,
      short: `${index + 1}`,
      state: index < game.heartsCollected ? 'done' : index === game.heartsCollected ? 'next' : ''
    })));
    hudCount.textContent = `Collect glowing hearts: ${game.heartsCollected} / ${TOTAL_HEARTS}`;
  } else if (game.stage === STAGES.PUZZLE) {
    hudGoal.innerHTML = formatPuzzleSequenceHtml();
    if (game.puzzleSolved) {
      hudCount.textContent = `Compass complete | Rose Key is ready | Score: ${game.score}`;
    } else {
      const nextPadName = puzzlePadNames[puzzleSequence[game.puzzleProgress]];
      hudCount.textContent = `Next: ${nextPadName} pad | Step ${game.puzzleProgress + 1} / ${puzzleSequence.length}`;
    }
  } else if (game.stage === STAGES.GARDEN) {
    hudGoal.innerHTML = formatQuestHtml('Moon Garden route', [
      { icon: '&#9789;', label: 'Enter Maze', short: 'Go', state: 'done' },
      { icon: '&#10022;', label: `Fragments ${game.moonFragmentsCollected}/${moonFragments.length}`, short: `${game.moonFragmentsCollected}/${moonFragments.length}`, state: game.moonFragmentsCollected >= moonFragments.length ? 'done' : 'next' },
      { icon: '&#9889;', label: 'Open Gate', short: 'Gate', state: game.moonGateOpen ? 'done' : '' }
    ]);
    hudCount.textContent = `Moon fragments: ${game.moonFragmentsCollected} / ${moonFragments.length} | Score: ${game.score}`;
  } else if (game.stage === STAGES.PARKOUR) {
    hudGoal.innerHTML = formatQuestHtml('Sky parkour trial', [
      { icon: '&#9650;', label: 'Climb Up', short: 'Up', state: 'route' },
      { icon: '&#10006;', label: 'Dodge Hazards', short: 'Dodge', state: 'route' },
      { icon: '&#9733;', label: 'Touch Star', short: 'Star', state: game.hasStarKey ? 'done' : 'route' }
    ]);
    hudCount.textContent = game.hasStarKey
      ? `Star Key claimed | Score: ${game.score}`
      : `Reach the glowing star at the top | Score: ${game.score}`;
  } else if (game.stage === STAGES.MELODY) {
    hudGoal.innerHTML = formatQuestHtml('Melody memory', [
      { icon: '&#9834;', label: 'Listen', short: 'Hear', state: game.melodyInputEnabled || game.melodySolved ? 'done' : 'next' },
      { icon: '&#9675;', label: `Repeat ${game.melodyProgress}/${melodySequence.length}`, short: `${game.melodyProgress}/${melodySequence.length}`, state: game.melodySolved ? 'done' : (game.melodyInputEnabled ? 'next' : '') },
      { icon: '&#9818;', label: 'Crown Key', short: 'Crown', state: game.hasCrownKey ? 'done' : '' }
    ]);
    hudCount.textContent = `Melody Notes: ${game.melodyProgress} / ${melodySequence.length} | Score: ${game.score}`;
  } else if (game.stage === STAGES.UNLOCK) {
    hudGoal.innerHTML = formatQuestHtml('Gift unlock', [
      { icon: '&hearts;', label: 'Rose Key', short: 'Rose', state: game.hasRoseKey ? 'done' : '' },
      { icon: '&#9733;', label: 'Star Key', short: 'Star', state: game.hasStarKey ? 'done' : '' },
      { icon: '&#9818;', label: 'Crown Key', short: 'Crown', state: game.hasCrownKey ? 'done' : '' }
    ]);
    hudCount.textContent = `Keys: ${(game.hasRoseKey ? 1 : 0) + (game.hasStarKey ? 1 : 0) + (game.hasCrownKey ? 1 : 0)} / 3 | Score: ${game.score}`;
  } else {
    hudGoal.innerHTML = formatQuestHtml('Starlight adventure complete', [
      { icon: '&hearts;', label: 'Hearts', short: 'Love', state: 'done' },
      { icon: '&#9834;', label: 'Melody', short: 'Song', state: 'done' },
      { icon: '&#10022;', label: 'Gift', short: 'Gift', state: 'done' }
    ]);
    hudCount.textContent = `Final Score: ${game.score}`;
  }

  updateStageHint();

  if (game.hardMode) {
    hudTimer.textContent = `Time: ${formatTime(game.remainingTime)}`;
    hudLives.textContent = `Lives: ${game.lives}`;
  } else {
    hudTimer.textContent = 'Time: --';
    hudLives.textContent = 'Lives: --';
  }
  hudCheckpoint.textContent = `Checkpoint: ${checkpoints[game.checkpointIndex].name}`;
}

function loseLife(reason) {
  if (game.finished || game.gameOver || game.damageCooldown > 0) {
    return;
  }

  game.damageCooldown = 1.1;
  playSfx('damage');
  if (game.hardMode) {
    game.lives -= 1;
  } else {
    game.score = Math.max(0, game.score - 8);
  }
  game.reason = reason;

  if (game.hardMode && game.lives <= 0) {
    triggerGameOver(reason);
    return;
  }

  player.position.copy(game.respawn);
  playerVelocityY = 0;
  playerGrounded = false;
  currentGroundCollider = null;
  hudHint.textContent = `${reason} Respawning at ${checkpoints[game.checkpointIndex].name}.`;
  updateHud();
}

function triggerGameOver(reason) {
  game.gameOver = true;
  game.reason = reason;
  game.inCutscene = false;
  cutscene.active = false;
  pendingFinalSummary = false;
  if (cutsceneText) {
    cutsceneText.classList.add('hidden');
  }
  stopAmbientMusic();
  stopMenuMusic();
  stopEndingTheme();
  playSfx('fail');
  gameOverReason.textContent = `${reason} Run ended with score ${game.score}.`;
  gameOverMessage.classList.remove('hidden');
}

function triggerWin() {
  if (game.finished) {
    return;
  }

  game.finished = true;
  game.stage = STAGES.DONE;
  giftShield.visible = false;
  finaleParticles.forEach((particle) => { particle.visible = true; });
  pendingFinalSummary = true;
  stopAmbientMusic();
  playSfx('success');
  startCutscene('finale', 5.2, 'The gift finally opens!!');
  updateHud();
}

async function skipToEndForTesting() {
  ensureAudio();
  if (audioContext && audioContext.state === 'suspended') {
    await audioContext.resume();
  }

  game.started = true;
  game.finished = true;
  game.gameOver = false;
  game.paused = false;
  game.inCutscene = false;
  game.stage = STAGES.DONE;
  game.hasRoseKey = true;
  game.hasStarKey = true;
  game.hasCrownKey = true;
  game.score = Math.max(game.score, 953);
  cutscene.active = false;
  pendingFinalSummary = false;
  keys.clear();
  justPressed.clear();
  virtualKeys.clear();

  if (startScreen) {
    startScreen.classList.add('hidden');
    startScreen.style.display = '';
  }
  if (cutsceneText) {
    cutsceneText.classList.add('hidden');
  }
  if (gameMenu) {
    gameMenu.classList.add('hidden');
  }
  gameOverMessage.classList.add('hidden');
  hudPanel?.classList.remove('hidden');
  questBanner?.classList.remove('hidden');
  touchControls?.classList.add('hidden');
  mobileMenuButton?.classList.add('hidden');
  giftShield.visible = false;
  finaleParticles.forEach((particle) => { particle.visible = true; });
  updateHud();
  showFinalSummary();
}

window.skipToEnd = skipToEndForTesting;
window.starlightAdventureDebug = {
  skipToEnd: skipToEndForTesting
};

function horizontalDistance(position) {
  const dx = player.position.x - position.x;
  const dz = player.position.z - position.z;
  return Math.hypot(dx, dz);
}

function canReachObject(object, horizontalRange = 1.35, verticalRange = 2.4) {
  const horizontal = horizontalDistance(object.position);
  const vertical = Math.abs((player.position.y + 0.9) - object.position.y);
  return horizontal <= horizontalRange && vertical <= verticalRange;
}

function setPlatformBarrier(platform, locked) {
  if (!platform) {
    return;
  }
  platform.mesh.visible = locked;
  if (platform.collider) {
    platform.collider.enabled = locked;
  }
}

function setPadCourtLocked(locked) {
  padCourtBarriers.forEach((platform) => setPlatformBarrier(platform, locked));
  padCourtLock.visible = locked;
}

function setPuzzleGateLocked(locked) {
  puzzleGateBarriers.forEach((platform) => setPlatformBarrier(platform, locked));
}

function setGardenGateLocked(locked) {
  setPlatformBarrier(gardenGatePlatform, locked);
  gardenLock.visible = locked;
}

function setMoonGateLocked(locked) {
  moonGateBarriers.forEach((platform) => setPlatformBarrier(platform, locked));
  moonLock.visible = locked;
}

function isInMazeZone() {
  return (
    player.position.x >= MAZE_BOUNDS.minX &&
    player.position.x <= MAZE_BOUNDS.maxX &&
    player.position.z >= MAZE_BOUNDS.minZ &&
    player.position.z <= MAZE_BOUNDS.maxZ
  );
}

function updateLockedGateFeedback(elapsed) {
  if (!game.started || game.inCutscene || game.finished || game.gameOver) {
    return;
  }

  const pulse = 1 + Math.sin(elapsed * 5) * 0.05;
  if (game.stage === STAGES.HUNT && game.heartsCollected < TOTAL_HEARTS && horizontalDistance(padCourtLock.position) < 5.2) {
    padCourtLock.scale.setScalar(pulse);
    hudHint.textContent = 'Hint: heart seal active. Find all four heart shards to unlock the compass pads.';
  }

  if (game.stage === STAGES.PUZZLE && !game.puzzleSolved) {
    const nearPuzzleGate = puzzleGateBarriers.some((platform) => horizontalDistance(platform.mesh.position) < 4.8);
    if (nearPuzzleGate) {
      hudHint.textContent = 'Hint: rose gate locked. Complete the compass pad sequence to open this path.';
    }
  }

  if (game.stage === STAGES.PUZZLE && !game.hasRoseKey && horizontalDistance(gardenGate.position) < 4.2) {
    gardenLock.scale.setScalar(pulse);
    hudHint.textContent = 'Hint: locked garden gate. Solve the pad sequence and claim the Rose Key first.';
  }

  if (game.stage === STAGES.GARDEN && !game.moonGateOpen) {
    const nearMoonGate =
      moonGateBarriers.some((platform) => horizontalDistance(platform.mesh.position) < 4.4) ||
      (Math.abs(player.position.z - moonGate.position.z) < 5.2 && player.position.x > 1 && player.position.x < 42.5);
    if (nearMoonGate) {
      moonLock.scale.setScalar(pulse);
      hudHint.textContent = 'Hint: locked parkour gate. Collect every Moon Garden fragment to open it.';
    }
  }
}

function updateMazeWallVisibility(delta) {
  const targetOpacity = game.stage === STAGES.GARDEN ? 0.42 : 0.72;
  mazeWallPlatforms.forEach((platform) => {
    platform.mesh.material.opacity += (targetOpacity - platform.mesh.material.opacity) * Math.min(1, delta * 5);
  });
}

function isColliderEnabled(collider) {
  return Boolean(collider && collider.enabled && collider.mesh.visible);
}

function resolveSideCollisions() {
  colliders.forEach((box) => {
    if (!isColliderEnabled(box)) {
      return;
    }

    const dx = player.position.x - box.x;
    const dz = player.position.z - box.z;
    const overlapX = box.halfX + PLAYER_RADIUS - Math.abs(dx);
    const overlapZ = box.halfZ + PLAYER_RADIUS - Math.abs(dz);
    if (overlapX <= 0 || overlapZ <= 0) {
      return;
    }

    const playerTop = player.position.y + PLAYER_HEIGHT;
    const intersectsY = playerTop > box.bottom + 0.05 && player.position.y < box.top - 0.05;
    const standingOnTop = Math.abs(player.position.y - box.top) < 0.12 && playerVelocityY <= 0.05;
    const canStepOnto = box.top <= player.position.y + PLAYER_STEP_HEIGHT && player.position.y >= box.bottom - 0.05;
    if (!intersectsY || standingOnTop || canStepOnto) {
      return;
    }

    if (overlapX < overlapZ) {
      player.position.x += dx >= 0 ? overlapX : -overlapX;
    } else {
      player.position.z += dz >= 0 ? overlapZ : -overlapZ;
    }
  });
}

function findLandingSurface(previousY, wasGrounded) {
  let bestHeight = 0;
  let bestCollider = null;

  colliders.forEach((box) => {
    if (!isColliderEnabled(box)) {
      return;
    }

    const insideTopX = Math.abs(player.position.x - box.x) <= box.halfX - PLAYER_RADIUS * 0.25;
    const insideTopZ = Math.abs(player.position.z - box.z) <= box.halfZ - PLAYER_RADIUS * 0.25;
    if (!insideTopX || !insideTopZ) {
      return;
    }

    const crossedTop = previousY >= box.top - 0.02 && player.position.y <= box.top + 0.35 && playerVelocityY <= 0;
    const stepUp = wasGrounded && player.position.y <= box.top + PLAYER_STEP_HEIGHT && player.position.y >= box.top - 0.25;
    const fastFallCatch = previousY > box.top + 0.12 && player.position.y < box.top - 0.95 && playerVelocityY < -2;

    if ((crossedTop || stepUp || fastFallCatch) && box.top > bestHeight) {
      bestHeight = box.top;
      bestCollider = box;
    }
  });

  return { bestHeight, bestCollider };
}

function updateMovingPlatforms(elapsed) {
  movingPlatforms.forEach((item) => {
    const mesh = item.platform.mesh;
    const collider = item.platform.collider;
    if (collider && !isColliderEnabled(collider)) {
      return;
    }

    const prevX = mesh.position.x;
    const prevZ = mesh.position.z;

    const shift = Math.sin(elapsed * item.speed) * item.amplitude;
    if (item.axis === 'x') {
      mesh.position.x = item.base.x + shift;
    } else {
      mesh.position.z = item.base.z + shift;
    }

    const dx = mesh.position.x - prevX;
    const dz = mesh.position.z - prevZ;

    if (collider && currentGroundCollider === collider) {
      player.position.x += dx;
      player.position.z += dz;
    }
  });
}

function updateHazards(elapsed) {
  thornHazards.forEach((thorn, index) => {
    thorn.hazard.rotation.y += 0.012 + index * 0.0015;
    thorn.hazard.position.y = 0.35 + Math.sin(elapsed * 2.6 + index * 0.7) * 0.05;
    thorn.warning.material.opacity = 0.44 + Math.sin(elapsed * 5 + index) * 0.18;
    thorn.core.material.emissiveIntensity = 0.42 + Math.sin(elapsed * 4.2 + index) * 0.18;
    if (game.inCutscene || game.stage !== STAGES.GARDEN) {
      return;
    }

    const horizontal = horizontalDistance(thorn.hazard.position);
    const vertical = Math.abs((player.position.y + 0.8) - thorn.hazard.position.y);
    if (horizontal < thorn.radius && vertical < 1.6) {
      loseLife('A thorn trap scratched you.');
    }
  });

  hazards.forEach((hazard) => {
    hazard.group.rotation.y = elapsed * hazard.speed;
    hazard.warning.material.opacity = 0.46 + Math.sin(elapsed * 5.5) * 0.14;
    hazard.beam.material.emissiveIntensity = 0.62 + Math.sin(elapsed * 8) * 0.18;

    if (game.inCutscene || game.stage !== STAGES.PARKOUR) {
      return;
    }

    const local = player.position.clone().sub(hazard.group.position);
    local.applyAxisAngle(new THREE.Vector3(0, 1, 0), -hazard.group.rotation.y);

    const beamTouch = local.x > 0 && local.x < hazard.armLength && Math.abs(local.z) < 0.28;
    const heightTouch = Math.abs((player.position.y + 0.9) - hazard.beamHeight) < 0.9;

    if (beamTouch && heightTouch) {
      loseLife('You got clipped by a laser bar.');
    }
  });
}

function animateAvatar(delta, elapsed, hasMovement) {
  const gait = hasMovement ? 1 : 0;
  walkCycle += delta * (hasMovement ? 10 : 2.5);

  if (avatar.legPivots.length >= 4) {
    avatar.legPivots[0].rotation.x = Math.sin(walkCycle) * 0.55 * gait;
    avatar.legPivots[1].rotation.x = Math.sin(walkCycle + Math.PI) * 0.55 * gait;
    avatar.legPivots[2].rotation.x = Math.sin(walkCycle + Math.PI) * 0.55 * gait;
    avatar.legPivots[3].rotation.x = Math.sin(walkCycle) * 0.55 * gait;
  }

  if (avatar.tailBasePivot) {
    const baseTailX = avatar.tailBasePivot.userData.baseX ?? 0.95;
    avatar.tailBasePivot.rotation.x = baseTailX + Math.sin(walkCycle * 0.55) * 0.25 + (playerGrounded ? 0 : 0.2);
  }
  if (avatar.tailTipPivot) {
    const baseTipX = avatar.tailTipPivot.userData.baseX ?? 0.55;
    avatar.tailTipPivot.rotation.x = baseTipX + Math.sin(walkCycle * 0.8 + 0.7) * 0.35;
  }

  if (avatar.finNodes.length > 0) {
    avatar.finNodes.forEach((fin, index) => {
      fin.rotation.y = Math.sin(elapsed * 3 + index) * 0.25;
    });
  }

  avatar.headPivot.rotation.z = Math.sin(elapsed * 2.2) * 0.035;
  avatar.rig.position.y = 0.03 + Math.sin(walkCycle * 2.2) * 0.03 * gait;
  if (avatar.accent) {
    const baseY = avatar.accent.userData.baseY ?? avatar.accent.position.y;
    avatar.accent.position.y = baseY + Math.sin(walkCycle * 5) * 0.03 * gait;
  }

  const blinkGate = Math.sin(elapsed * 1.5 + Math.sin(elapsed * 0.4));
  const blinkScale = blinkGate > 0.94 ? 0.16 : 0.72;
  avatar.eyeWhites.forEach((eye) => {
    eye.scale.y = blinkScale;
  });
}

function updatePlayer(delta) {
  const forward = (isDown('w') || isDown('arrowup')) ? 1 : 0;
  const back = (isDown('s') || isDown('arrowdown')) ? 1 : 0;
  const left = (isDown('a') || isDown('arrowleft')) ? 1 : 0;
  const right = (isDown('d') || isDown('arrowright')) ? 1 : 0;

  const move = new THREE.Vector3((right - left) + joystickMove.x, 0, (back - forward) + joystickMove.y);
  const hasMovement = move.lengthSq() > 0;
  const wasGrounded = playerGrounded;

  if (hasMovement) {
    move.normalize();
    const speed = playerGrounded ? 7.2 : 6;
    player.position.addScaledVector(move, speed * delta);

    player.lookAt(player.position.x + move.x, player.position.y, player.position.z + move.z);
  }

  resolveSideCollisions();

  if (wasPressed(' ') && playerGrounded) {
    if (game.stage === STAGES.GARDEN && isInMazeZone()) {
      hudHint.textContent = 'Moon Garden rule: no jumping inside the maze. Follow the glowing route and find the gaps.';
      playSfx('fail');
    } else {
      playerVelocityY = 8;
      playerGrounded = false;
      currentGroundCollider = null;
      playSfx('jump');
    }
  }

  const previousY = player.position.y;
  playerVelocityY -= 18.8 * delta;
  player.position.y += playerVelocityY * delta;

  const landing = findLandingSurface(previousY, wasGrounded);
  if (player.position.y <= landing.bestHeight) {
    player.position.y = landing.bestHeight;
    playerVelocityY = 0;
    playerGrounded = true;
    currentGroundCollider = landing.bestCollider;
  } else if (player.position.y <= 0) {
    player.position.y = 0;
    playerVelocityY = 0;
    playerGrounded = true;
    currentGroundCollider = null;
  } else {
    playerGrounded = false;
    currentGroundCollider = null;
  }

  const planar = new THREE.Vector2(player.position.x, player.position.z);
  if (planar.length() > WORLD_RADIUS) {
    planar.setLength(WORLD_RADIUS);
    player.position.x = planar.x;
    player.position.z = planar.y;
  }

  if (player.position.y < PLAYER_FALL_LIMIT) {
    loseLife('You fell off the map.');
  }

  return hasMovement;
}

function updateHeartStage(elapsed) {
  heartShards.forEach((heart, index) => {
    if (!heart.visible) {
      return;
    }

    const base = heartBasePositions[index];
    heart.position.y = base.y + Math.sin(elapsed * 2.4 + index * 1.3) * 0.23;
    heart.rotation.y += 0.03;
    heart.rotation.x += 0.015;

    if (canReachObject(heart, 1.1, 2.3)) {
      heart.visible = false;
      game.heartsCollected += 1;
      game.score += 25;
      playSfx('pickup');
      hudHint.textContent = 'Heart shard collected.';
      updateHud();
    }
  });

  if (game.heartsCollected >= TOTAL_HEARTS) {
    game.stage = STAGES.PUZZLE;
    setPadCourtLocked(false);
    setPuzzleGateLocked(false);
    hudHint.textContent = 'All hearts found. Solve the pad puzzle near the pink arch.';
    updateHud();
  }
}

function resetPuzzle() {
  game.puzzleProgress = 0;
  puzzlePads.forEach((pad) => {
    pad.activated = false;
    pad.flashUntil = 0;
    resetPuzzlePadLight(pad);
  });
}

function resetPuzzlePadLight(pad) {
  pad.glow.material.color.set(0xffe1ee);
  pad.glow.material.emissiveIntensity = 0.25;
}

function updatePuzzleStage(elapsed) {
  puzzlePads.forEach((pad, index) => {
    pad.glow.rotation.y += 0.02;
    if (pad.flashUntil && elapsed >= pad.flashUntil) {
      pad.flashUntil = 0;
      resetPuzzlePadLight(pad);
    }
    if (!pad.flashUntil) {
      pad.glow.position.y = 0.3 + Math.sin(elapsed * 2.4 + index * 1.2) * 0.04;
    }
  });

  if (!game.puzzleSolved && wasPressed('e')) {
    const nearPad = puzzlePads.find((pad) => horizontalDistance(pad.position) < 1.65);
    if (nearPad) {
      const expected = puzzleSequence[game.puzzleProgress];
      if (nearPad.index === expected) {
        nearPad.activated = true;
        nearPad.glow.material.color.set(0xff7db2);
        nearPad.glow.material.emissiveIntensity = 0.75;
        nearPad.flashUntil = elapsed + 0.45;
        game.puzzleProgress += 1;
        game.score += 12;
        playSfx('pickup');

        if (game.puzzleProgress >= puzzleSequence.length) {
          game.puzzleSolved = true;
          puzzlePads.forEach((pad) => {
            pad.activated = false;
            pad.flashUntil = 0;
            resetPuzzlePadLight(pad);
          });
          roseKey.visible = true;
          hudHint.textContent = 'Puzzle solved. Pick up the Rose Key.';
          game.score += 40;
          playSfx('success');
        }
      } else {
        resetPuzzle();
        if (game.hardMode) {
          game.remainingTime = Math.max(0, game.remainingTime - 10);
          hudHint.textContent = 'Wrong pad. Sequence reset and 10 seconds lost.';
        } else {
          hudHint.textContent = 'Wrong pad. Sequence reset. Try again.';
        }
        playSfx('fail');
      }

      updateHud();
    }
  }

  if (game.puzzleSolved) {
    roseKey.rotation.y += 0.05;
    roseKey.position.y = 1.85 + Math.sin(elapsed * 2.8) * 0.22;

    if (roseKey.visible && canReachObject(roseKey, 1.45, 2.8)) {
      roseKey.visible = false;
      game.hasRoseKey = true;
      setGardenGateLocked(false);
      mazeGuideMarkers.forEach((marker) => { marker.visible = true; });
      playSfx('pickup');
      game.stage = STAGES.GARDEN;
      moonFragments.forEach((fragment) => {
        fragment.visible = true;
      });
      setCheckpoint(1);
      hudHint.textContent = 'Rose Key acquired. Enter the Moon Garden and collect all fragments.';
      updateHud();
    } else if (roseKey.visible && canReachObject(roseKey, 2.4, 3.2)) {
      hudHint.textContent = 'Walk into the Rose Key to claim it.';
    }
  }
}

function updateGardenStage(elapsed) {
  mazeGuideMarkers.forEach((marker, index) => {
    marker.visible = true;
    marker.position.y = 0.42 + Math.sin(elapsed * 2.6 + marker.userData.phase) * 0.06;
    marker.material.opacity = 0.22 + Math.sin(elapsed * 3.4 + index) * 0.08;
  });

  moonFragments.forEach((fragment) => {
    if (!fragment.visible) {
      return;
    }
    const base = fragment.userData.base;
    const phase = fragment.userData.phase;
    fragment.position.y = base.y + Math.sin(elapsed * 2.6 + phase) * 0.24;
    fragment.rotation.y += 0.035;
    fragment.rotation.x += 0.016;

    if (canReachObject(fragment, 1.2, 2.4)) {
      fragment.visible = false;
      game.moonFragmentsCollected += 1;
      game.score += 32;
      playSfx('pickup');
      hudHint.textContent = 'Moon fragment collected.';
      updateHud();
    }
  });

  if (!game.moonGateOpen && game.moonFragmentsCollected >= moonFragments.length) {
    game.moonGateOpen = true;
    game.score += 55;
    playSfx('success');
    setMoonGateLocked(false);
    mazeGuideMarkers.forEach((marker) => { marker.visible = false; });
    game.stage = STAGES.PARKOUR;
    starKey.visible = true;
    bonusStars.forEach((star) => { star.visible = true; });
    setCheckpoint(2);
    hudHint.textContent = 'Moon Gate opened. Parkour path is now unlocked.';
    updateHud();
  }
}

function resetMelodyNodes() {
  game.melodyProgress = 0;
  game.melodySolved = false;
  game.melodyInputEnabled = false;
  melodyNodes.forEach((node) => {
    node.activated = false;
    resetMelodyNodeLight(node);
  });
}

function resetMelodyNodeLight(node) {
  node.flashUntil = 0;
  node.chime.material.color.set(0xffe7f3);
  node.chime.material.emissiveIntensity = 0.24;
  node.pillar.material.color.set(0xff9ec7);
}

function clearMelodyLights() {
  melodyNodes.forEach((node) => {
    resetMelodyNodeLight(node);
  });
}

function flashAllMelodyNodes(chimeColor, pillarColor, until) {
  melodyNodes.forEach((node) => {
    if (!node.chime.visible) {
      return;
    }
    node.flashUntil = until;
    node.chime.material.color.set(chimeColor);
    node.chime.material.emissiveIntensity = 0.82;
    node.pillar.material.color.set(pillarColor);
  });
}

function triggerMelodyNode(index, highlighted = false) {
  const node = melodyNodes[index];
  if (!node) {
    return;
  }

  node.flashUntil = Number.POSITIVE_INFINITY;
  node.chime.material.emissiveIntensity = highlighted ? 0.9 : 0.68;
  node.chime.material.color.set(highlighted ? 0xff7fb5 : 0xff9dc6);
  node.pillar.material.color.set(highlighted ? 0xff76ac : 0xff87b7);
  playTone(melodyFrequencies[index % melodyFrequencies.length], highlighted ? 0.2 : 0.16, {
    gain: highlighted ? 0.11 : 0.08,
    type: highlighted ? 'triangle' : 'sine'
  });
}

function startMelodyPlayback() {
  clearMelodyLights();
  game.melodyInputEnabled = false;
  melodyPlayback.playing = true;
  melodyPlayback.step = 0;
  melodyPlayback.timer = 0.35;
  melodyPlayback.noteOn = false;
  melodyPlayback.replayDelay = 0;
}

function updateMelodyPlayback(delta) {
  if (melodyPlayback.replayDelay > 0) {
    melodyPlayback.replayDelay -= delta;
    if (melodyPlayback.replayDelay <= 0) {
      startMelodyPlayback();
    }
    return;
  }

  if (!melodyPlayback.playing) {
    return;
  }

  melodyPlayback.timer -= delta;
  if (melodyPlayback.timer > 0) {
    return;
  }

  if (!melodyPlayback.noteOn) {
    const index = melodySequence[melodyPlayback.step];
    clearMelodyLights();
    triggerMelodyNode(index, true);
    melodyPlayback.noteOn = true;
    melodyPlayback.timer = 0.28;
    return;
  }

  melodyPlayback.noteOn = false;
  clearMelodyLights();
  melodyPlayback.step += 1;
  melodyPlayback.timer = 0.14;

  if (melodyPlayback.step >= melodySequence.length) {
    clearMelodyLights();
    melodyPlayback.playing = false;
    game.melodyInputEnabled = true;
    hudHint.textContent = 'Repeat the melody pattern with E.';
  }
}

function claimStarKey() {
  starKey.visible = false;
  game.hasStarKey = true;
  playSfx('success');
  game.stage = STAGES.MELODY;
  game.score += 75;
  melodyNodes.forEach((node) => {
    node.pillar.visible = true;
    node.chime.visible = true;
  });
  resetMelodyNodes();
  const cutsceneDuration = MELODY_CUTSCENE_LEAD_IN + melodySequence.length * MELODY_CUTSCENE_STEP_TIME + 0.75;
  startCutscene('parkour_to_melody', cutsceneDuration, 'A melody altar awakens. Follow its memory sequence.');
  hudHint.textContent = 'Star Key acquired. Head to Melody Court.';
  updateHud();
}

function updateParkourStage(elapsed) {
  starKey.rotation.y += 0.06;
  starKey.rotation.x += 0.017;
  starKey.position.y = 9.45 + Math.sin(elapsed * 3.1) * 0.18;

  bonusStars.forEach((star, index) => {
    if (!star.visible) {
      return;
    }

    star.rotation.y += 0.04;
    star.position.y += Math.sin(elapsed * 2 + index) * 0.0008;
    if (canReachObject(star, 1.05, 2.3)) {
      star.visible = false;
      game.score += 18;
      playSfx('pickup');
      hudHint.textContent = 'Bonus star collected.';
      updateHud();
    }
  });

  const nearStarKey = canReachObject(starKey, 1.55, 2.45);
  if (starKey.visible && nearStarKey) {
    claimStarKey();
  } else if (starKey.visible && canReachObject(starKey, 3.0, 3.2)) {
    hudHint.textContent = 'Almost there. Step close to the Star Key to claim it.';
  }
}

function updateMelodyStage(elapsed, delta) {
  melodyNodes.forEach((node, index) => {
    if (!node.chime.visible) {
      return;
    }
    node.chime.rotation.z += 0.01 + index * 0.001;
    if (node.flashUntil && elapsed >= node.flashUntil) {
      resetMelodyNodeLight(node);
    }
    if (!node.flashUntil) {
      node.chime.position.y = 1.12 + Math.sin(elapsed * 2.1 + index * 1.7) * 0.07;
      node.chime.material.emissiveIntensity = Math.max(0.24, node.chime.material.emissiveIntensity - delta * 1.2);
    }
  });

  updateMelodyPlayback(delta);

  if (!game.melodySolved && !game.melodyInputEnabled) {
    return;
  }

  if (!game.melodySolved && wasPressed('e')) {
    const nearNode = melodyNodes.find((node) => horizontalDistance(node.pos) < 1.7);
    if (nearNode) {
      const expected = melodySequence[game.melodyProgress];
      if (nearNode.index === expected) {
        clearMelodyLights();
        triggerMelodyNode(nearNode.index, false);
        nearNode.flashUntil = elapsed + 0.38;
        game.melodyProgress += 1;
        game.score += 15;

        if (game.melodyProgress >= melodySequence.length) {
          game.melodySolved = true;
          clearMelodyLights();
          flashAllMelodyNodes(0xfff5a8, 0xffe58e, elapsed + 0.72);
          crownKey.visible = true;
          game.score += 65;
          playSfx('success');
          hudHint.textContent = 'Melody solved. Grab the Crown Key.';
        }
      } else {
        resetMelodyNodes();
        flashAllMelodyNodes(0xff4f75, 0xff345f, elapsed + 0.5);
        if (game.hardMode) {
          game.remainingTime = Math.max(0, game.remainingTime - 12);
          hudHint.textContent = 'Wrong note. Melody reset and 12 seconds lost.';
        } else {
          hudHint.textContent = 'Wrong note. Melody reset. Listen and retry.';
        }
        playSfx('fail');
        melodyPlayback.playing = false;
        melodyPlayback.noteOn = false;
        melodyPlayback.replayDelay = 0.65;
      }
      updateHud();
    }
  }

  if (game.melodySolved) {
    crownKey.rotation.y += 0.055;
    crownKey.rotation.x += 0.018;
    crownKey.position.y = 1.95 + Math.sin(elapsed * 2.9) * 0.2;

    if (canReachObject(crownKey, 1.45, 2.6)) {
      crownKey.visible = false;
      game.hasCrownKey = true;
      playSfx('pickup');
      game.stage = STAGES.UNLOCK;
      hudHint.textContent = 'Crown Key forged. Return to center and unlock your gift.';
      updateHud();
    } else if (canReachObject(crownKey, 2.2, 3.2)) {
      hudHint.textContent = 'Step in and touch the Crown Key.';
    }
  }
}

function updateUnlockStage() {
  const hasAllKeys = game.hasRoseKey && game.hasStarKey && game.hasCrownKey;
  if (!hasAllKeys) {
    hudHint.textContent = 'You still need all three keys: Rose, Star, and Crown.';
    return;
  }

  const nearGift = horizontalDistance(giftBase.position) < 2.4;
  if (nearGift) {
    hudHint.textContent = 'Press E to unlock the final gift.';
  }

  if (nearGift && wasPressed('e')) {
    triggerWin();
  }
}

function animateWorld(elapsed) {
  giftGroup.rotation.y = elapsed * 0.32;
  bow.rotation.y = elapsed * 0.5;
  bow.scale.setScalar(1 + Math.sin(elapsed * 3.3) * 0.05);

  if (!game.finished) {
    giftShield.rotation.y -= 0.005;
    giftShield.material.opacity = 0.21 + Math.sin(elapsed * 2) * 0.06;
  }

  finaleParticles.forEach((particle, index) => {
    if (!particle.visible) {
      return;
    }
    const phase = particle.userData.phase + elapsed * (0.55 + (index % 4) * 0.08);
    const radius = particle.userData.radius + Math.sin(elapsed * 1.7 + index) * 0.12;
    particle.position.set(
      giftBase.position.x + Math.cos(phase) * radius,
      1.2 + (index % 5) * 0.28 + Math.sin(elapsed * 2.1 + index) * 0.12,
      giftBase.position.z + Math.sin(phase) * radius
    );
    particle.material.opacity = 0.48 + Math.sin(elapsed * 3.2 + index) * 0.18;
  });
}

function updateCamera(delta) {
  updateMazeWallVisibility(delta);
  const inMazeView = game.stage === STAGES.GARDEN && isInMazeZone();
  const cameraTarget = inMazeView
    ? new THREE.Vector3(player.position.x, player.position.y + 12.4, player.position.z + 8.6)
    : new THREE.Vector3(player.position.x, player.position.y + 6.8, player.position.z + 12.2);
  camera.position.lerp(cameraTarget, Math.min(1, delta * 3.8));
  camera.lookAt(player.position.x, player.position.y + (inMazeView ? 0.65 : 1.2), player.position.z - (inMazeView ? 0.85 : 0));
}

function updateStartPreview(delta, elapsed) {
  const isMobilePreview = window.innerWidth < 900;
  const isMobileLandscape = isMobilePreview && window.innerWidth > window.innerHeight;
  const isMobilePortrait = isMobilePreview && !isMobileLandscape;
  const previewX = isMobileLandscape ? 4.75 : (isMobilePreview ? 5.15 : 5.8);
  const previewY = isMobilePortrait ? 1.5 : 0;
  const previewZ = 10.55;
  player.position.set(previewX, previewY, previewZ);
  player.rotation.y = Math.sin(elapsed * 0.7) * 0.32;
  playerVelocityY = 0;
  playerGrounded = true;
  currentGroundCollider = null;

  animateAvatar(delta, elapsed, true);
  const frameX = isMobileLandscape ? previewX - 3.5 : previewX;
  const target = new THREE.Vector3(isMobilePreview ? frameX : previewX - 1.95, 1.05 + previewY * 0.45, previewZ);
  camera.position.set(
    frameX + Math.sin(elapsed * 0.38) * 0.16,
    2.05 + previewY * 0.5 + Math.sin(elapsed * 1.1) * 0.1,
    16.55
  );
  camera.lookAt(target);
}

updateHud();
hudHint.textContent = 'Pick your character, then press Start Adventure.';

const clock = new THREE.Clock();
function render() {
  const delta = Math.min(clock.getDelta(), 0.033);
  const elapsed = clock.elapsedTime;

  if (!game.started) {
    if (startScreen) {
      startScreen.classList.remove('hidden');
      startScreen.style.display = 'grid';
    }
    hudPanel?.classList.add('hidden');
    questBanner?.classList.add('hidden');
    touchControls?.classList.add('hidden');
    mobileMenuButton?.classList.add('hidden');
    updateStartPreview(delta, elapsed);
    updateCheckpointVisuals(elapsed);
    animateWorld(elapsed);
    renderer.render(scene, camera);
    consumePresses();
    requestAnimationFrame(render);
    return;
  }

  if (wasPressed('m') || wasPressed('escape')) {
    toggleMenu();
  }

  if (wasPressed('r') && !game.paused && !game.inCutscene) {
    respawnAtCheckpoint();
  }

  if (game.paused) {
    animateAvatar(delta, elapsed, false);
    animateWorld(elapsed);
    renderer.render(scene, camera);
    consumePresses();
    requestAnimationFrame(render);
    return;
  }

  if (!game.finished && !game.gameOver) {
    updateMovingPlatforms(elapsed);
    updateHazards(elapsed);
    updateCheckpointVisuals(elapsed);

    if (!game.inCutscene) {
      if (game.hardMode) {
        game.remainingTime -= delta;
        if (game.remainingTime <= 0) {
          game.remainingTime = 0;
          triggerGameOver('Time is up.');
        }
      }

      if (game.damageCooldown > 0) {
        game.damageCooldown -= delta;
      }

      const isMoving = updatePlayer(delta);
      animateAvatar(delta, elapsed, isMoving);
      updateLockedGateFeedback(elapsed);

      if (game.stage === STAGES.HUNT) {
        updateHeartStage(elapsed);
      } else if (game.stage === STAGES.PUZZLE) {
        updatePuzzleStage(elapsed);
      } else if (game.stage === STAGES.GARDEN) {
        updateGardenStage(elapsed);
      } else if (game.stage === STAGES.PARKOUR) {
        updateParkourStage(elapsed);
      } else if (game.stage === STAGES.MELODY) {
        updateMelodyStage(elapsed, delta);
      } else if (game.stage === STAGES.UNLOCK) {
        updateUnlockStage();
      }
    } else {
      animateAvatar(delta, elapsed, false);
    }

    if (cutscene.active) {
      updateCutscene(delta);
    } else {
      updateCamera(delta);
    }

    updateHud();
  } else {
    animateAvatar(delta, elapsed, false);
    updateCheckpointVisuals(elapsed);
    if (cutscene.active) {
      updateCutscene(delta);
    } else {
      updateCamera(delta);
    }
  }

  animateWorld(elapsed);

  renderer.render(scene, camera);
  consumePresses();
  requestAnimationFrame(render);
}

render();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  applyQualitySettings();
});
