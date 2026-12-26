/* ==========================================================================
   CouchLobby V12 — Zero-Thrash Offscreen-Cached Atmospheric Lighting,
   Sprite-Atlas Volumetric Spotlight, Dual-Cadence 15fps/60fps Particle
   Physics, Kinetic Soundboard Stamps & Flashes, Playbill Curtain Entrance,
   Suspense Reveal & Danger Vignette Engine.
   Self-contained. Zero external assets. Zero third-party trademarks.
   Exposes window.CL_ATMO.
   ========================================================================== */
(function (global) {
  'use strict';

  var MAX_DPR = 1.5;
  var MAX_BG_PARTICLES = 55;
  var MAX_FX_PARTICLES = 90;
  var MAX_FX_STAMPS = 4;
  var IDLE_INTERVAL_MS = 66;     // ~15fps low-power ambient cadence when idle
  var POINTER_ACTIVE_MS = 380;   // Promote to 60fps rAF while pointer actively glides
  var POINTER_LERP = 0.09;
  var TWO_PI = Math.PI * 2;
  var STORAGE_ENABLED_KEY = 'cl_atmo_enabled_v11';

  /* ------------------------------------------------------------------------
     13 Curated Atmospheric Worlds — Lighting + Particle Presets
     ------------------------------------------------------------------------ */
  var WORLD_CONFIGS = {
    'hub': {
      key: 'hub',
      label: 'Grand Velvet Parlor',
      lightMode: 'dark',
      spotColor: '246,198,108',
      spotAlpha: 0.14,
      spotRadius: 0.29,
      grainAlpha: 0.028,
      beams: [
        {
          type: 'pendant',
          x: 0.50, y: -0.06, spread: 0.44, length: 0.94,
          swayAmp: 0.044, swaySpeed: 0.42, phase: 0.0,
          colorInner: '246,198,108', colorOuter: '214,126,56', alpha: 0.18
        },
        {
          type: 'hearth',
          x: 0.50, y: 1.06, radius: 0.56,
          colorInner: '238,132,62', colorOuter: '164,46,38', alpha: 0.13
        }
      ],
      particles: [
        { kind: 'ember', count: 16 },
        { kind: 'dust', count: 18 },
        { kind: 'bokeh', count: 10 }
      ]
    },

    'hub-sunlit': {
      key: 'hub-sunlit',
      label: 'Sunlit Morning Study',
      lightMode: 'light',
      spotColor: '234,174,72',
      spotAlpha: 0.11,
      spotRadius: 0.26,
      grainAlpha: 0.016,
      beams: [
        {
          type: 'sunbeam',
          x: 0.14, y: -0.08, angle: 0.56, width: 0.14, length: 1.32,
          swayAmp: 0.032, swaySpeed: 0.26, phase: 0.0,
          colorInner: '255,214,126', colorOuter: '242,182,80', alpha: 0.17
        },
        {
          type: 'sunbeam',
          x: 0.37, y: -0.08, angle: 0.54, width: 0.12, length: 1.28,
          swayAmp: 0.028, swaySpeed: 0.23, phase: 1.7,
          colorInner: '255,222,146', colorOuter: '238,178,78', alpha: 0.14
        },
        {
          type: 'sunbeam',
          x: 0.61, y: -0.08, angle: 0.52, width: 0.10, length: 1.22,
          swayAmp: 0.024, swaySpeed: 0.20, phase: 3.1,
          colorInner: '255,216,132', colorOuter: '234,172,74', alpha: 0.11
        }
      ],
      particles: [
        { kind: 'sunmote', count: 32 },
        { kind: 'bokeh', count: 6 }
      ]
    },

    'morning-paper': {
      key: 'morning-paper',
      label: 'Morning Broadsheet Desk',
      lightMode: 'light',
      spotColor: '226,166,68',
      spotAlpha: 0.10,
      spotRadius: 0.24,
      grainAlpha: 0.015,
      beams: [
        {
          type: 'sunbeam',
          x: 0.78, y: -0.08, angle: -0.52, width: 0.16, length: 1.30,
          swayAmp: 0.024, swaySpeed: 0.21, phase: 0.4,
          colorInner: '255,218,136', colorOuter: '236,176,74', alpha: 0.16
        },
        {
          type: 'sunbeam',
          x: 0.54, y: -0.08, angle: -0.48, width: 0.11, length: 1.24,
          swayAmp: 0.020, swaySpeed: 0.19, phase: 2.3,
          colorInner: '255,224,152', colorOuter: '232,172,72', alpha: 0.12
        }
      ],
      particles: [
        { kind: 'sunmote', count: 30 },
        { kind: 'dust', count: 6 }
      ]
    },

    'noir-felt': {
      key: 'noir-felt',
      label: 'Detective Desk Lamp',
      lightMode: 'dark',
      spotColor: '242,196,104',
      spotAlpha: 0.135,
      spotRadius: 0.25,
      grainAlpha: 0.030,
      beams: [
        {
          type: 'desklamp',
          x: 0.17, y: -0.04, angle: 0.42, spread: 0.24, length: 1.16,
          swayAmp: 0.022, swaySpeed: 0.28, phase: 0.2,
          colorInner: '238,194,102', colorOuter: '42,158,118', alpha: 0.19
        },
        {
          type: 'pool',
          x: 0.50, y: 0.56, radius: 0.42,
          colorInner: '36,144,108', colorOuter: '14,48,38', alpha: 0.12
        }
      ],
      particles: [
        { kind: 'smoke', count: 14 },
        { kind: 'dust', count: 26 }
      ]
    },

    'letterpress-oak': {
      key: 'letterpress-oak',
      label: 'Classified War Room',
      lightMode: 'dark',
      spotColor: '246,204,104',
      spotAlpha: 0.135,
      spotRadius: 0.26,
      grainAlpha: 0.028,
      beams: [
        {
          type: 'desklamp',
          x: 0.23, y: -0.05, angle: 0.34, spread: 0.28, length: 1.14,
          swayAmp: 0.018, swaySpeed: 0.25, phase: 1.1,
          colorInner: '246,204,104', colorOuter: '46,166,120', alpha: 0.185
        },
        {
          type: 'pool',
          x: 0.52, y: 0.50, radius: 0.46,
          colorInner: '236,184,84', colorOuter: '26,104,76', alpha: 0.115
        }
      ],
      particles: [
        { kind: 'smoke', count: 12 },
        { kind: 'dust', count: 26 }
      ]
    },

    'moonlit-village': {
      key: 'moonlit-village',
      label: 'Moonlit Lantern Village',
      lightMode: 'dark',
      spotColor: '228,214,158',
      spotAlpha: 0.125,
      spotRadius: 0.24,
      grainAlpha: 0.026,
      beams: [
        {
          type: 'sunbeam',
          x: 0.78, y: -0.08, angle: -0.44, width: 0.22, length: 1.26,
          swayAmp: 0.025, swaySpeed: 0.21, phase: 0.6,
          colorInner: '182,202,255', colorOuter: '96,118,214', alpha: 0.165
        },
        {
          type: 'mist',
          y: 0.84, height: 0.22,
          colorInner: '150,174,230', alpha: 0.15
        }
      ],
      particles: [
        { kind: 'firefly', count: 26 },
        { kind: 'dust', count: 18 }
      ]
    },

    'comedy-club': {
      key: 'comedy-club',
      label: 'Theater Comedy Stage',
      lightMode: 'dark',
      spotColor: '255,198,118',
      spotAlpha: 0.14,
      spotRadius: 0.26,
      grainAlpha: 0.024,
      beams: [
        {
          type: 'spotlight',
          x: 0.12, y: -0.05, baseAngle: 0.42, sweepAmp: 0.19, sweepSpeed: 0.46, phase: 0.0,
          spread: 0.18, length: 1.25,
          colorInner: '255,164,122', colorOuter: '220,76,78', alpha: 0.18
        },
        {
          type: 'spotlight',
          x: 0.88, y: -0.05, baseAngle: -0.42, sweepAmp: 0.19, sweepSpeed: 0.41, phase: 2.1,
          spread: 0.18, length: 1.25,
          colorInner: '252,210,116', colorOuter: '224,126,64', alpha: 0.18
        }
      ],
      particles: [
        { kind: 'spark', count: 22 },
        { kind: 'dust', count: 20 }
      ]
    },

    'brass-studio': {
      key: 'brass-studio',
      label: 'Brass Intuition Studio',
      lightMode: 'dark',
      spotColor: '136,226,208',
      spotAlpha: 0.125,
      spotRadius: 0.27,
      grainAlpha: 0.022,
      beams: [
        {
          type: 'aurora',
          y: 0.18, amp: 0.05, speed: 0.34,
          colorA: '78,224,204', colorB: '164,128,248', colorC: '246,198,96', alpha: 0.16
        },
        {
          type: 'pool',
          x: 0.50, y: 0.46, radius: 0.48,
          colorInner: '79,227,206', colorOuter: '244,195,92', alpha: 0.115
        }
      ],
      particles: [
        { kind: 'bokeh', count: 16 },
        { kind: 'starlight', count: 28 }
      ]
    },

    'broadcast-neon': {
      key: 'broadcast-neon',
      label: 'Primetime Studio',
      lightMode: 'dark',
      spotColor: '255,214,112',
      spotAlpha: 0.135,
      spotRadius: 0.25,
      grainAlpha: 0.020,
      beams: [
        {
          type: 'spotlight',
          x: 0.16, y: -0.04, baseAngle: 0.36, sweepAmp: 0.24, sweepSpeed: 0.62, phase: 0.3,
          spread: 0.14, length: 1.28,
          colorInner: '78,232,248', colorOuter: '42,140,224', alpha: 0.175
        },
        {
          type: 'spotlight',
          x: 0.84, y: -0.04, baseAngle: -0.36, sweepAmp: 0.24, sweepSpeed: 0.54, phase: 1.9,
          spread: 0.14, length: 1.28,
          colorInner: '255,212,102', colorOuter: '240,94,116', alpha: 0.175
        },
        {
          type: 'spotlight',
          x: 0.50, y: -0.06, baseAngle: 0.0, sweepAmp: 0.18, sweepSpeed: 0.48, phase: 3.4,
          spread: 0.12, length: 1.20,
          colorInner: '255,228,142', colorOuter: '78,232,248', alpha: 0.12
        }
      ],
      particles: [
        { kind: 'neonspark', count: 26 },
        { kind: 'starlight', count: 18 }
      ]
    },

    'salon-felt': {
      key: 'salon-felt',
      label: 'Emerald Salon Felt',
      lightMode: 'dark',
      spotColor: '248,206,114',
      spotAlpha: 0.135,
      spotRadius: 0.26,
      grainAlpha: 0.024,
      beams: [
        {
          type: 'billiard',
          x: 0.50, y: 0.42, rx: 0.44, ry: 0.34,
          colorInner: '248,208,118', colorMid: '62,174,128', colorOuter: '14,56,42', alpha: 0.19
        },
        {
          type: 'pendant',
          x: 0.50, y: -0.06, spread: 0.36, length: 0.78,
          swayAmp: 0.016, swaySpeed: 0.24, phase: 0.4,
          colorInner: '248,204,112', colorOuter: '198,142,58', alpha: 0.12
        }
      ],
      particles: [
        { kind: 'dust', count: 26 },
        { kind: 'bokeh', count: 10 }
      ]
    },

    'heirloom-wood': {
      key: 'heirloom-wood',
      label: 'Heirloom Mahogany Parlor',
      lightMode: 'dark',
      spotColor: '244,186,98',
      spotAlpha: 0.135,
      spotRadius: 0.25,
      grainAlpha: 0.024,
      beams: [
        {
          type: 'billiard',
          x: 0.50, y: 0.45, rx: 0.42, ry: 0.34,
          colorInner: '244,186,98', colorMid: '176,108,46', colorOuter: '62,32,16', alpha: 0.19
        },
        {
          type: 'pendant',
          x: 0.50, y: -0.06, spread: 0.32, length: 0.76,
          swayAmp: 0.014, swaySpeed: 0.21, phase: 1.5,
          colorInner: '246,192,102', colorOuter: '172,98,42', alpha: 0.12
        }
      ],
      particles: [
        { kind: 'dust', count: 26 },
        { kind: 'bokeh', count: 10 }
      ]
    },

    'carnival-stage': {
      key: 'carnival-stage',
      label: 'Grand Pavilion Stage',
      lightMode: 'dark',
      spotColor: '255,212,110',
      spotAlpha: 0.145,
      spotRadius: 0.27,
      grainAlpha: 0.022,
      beams: [
        {
          type: 'spotlight',
          x: 0.18, y: -0.06, baseAngle: 0.34, sweepAmp: 0.21, sweepSpeed: 0.44, phase: 0.2,
          spread: 0.18, length: 1.24,
          colorInner: '255,208,104', colorOuter: '242,118,86', alpha: 0.18
        },
        {
          type: 'spotlight',
          x: 0.82, y: -0.06, baseAngle: -0.34, sweepAmp: 0.21, sweepSpeed: 0.39, phase: 2.5,
          spread: 0.18, length: 1.24,
          colorInner: '255,226,144', colorOuter: '234,94,106', alpha: 0.18
        }
      ],
      particles: [
        { kind: 'goldleaf', count: 24 },
        { kind: 'spark', count: 18 }
      ]
    },

    'atelier-wood': {
      key: 'atelier-wood',
      label: 'Gallery Loft Skylight',
      lightMode: 'light',
      spotColor: '244,206,142',
      spotAlpha: 0.11,
      spotRadius: 0.26,
      grainAlpha: 0.015,
      beams: [
        {
          type: 'skylight',
          x: 0.46, y: -0.08, widthTop: 0.34, widthBottom: 0.68, length: 0.96,
          swayAmp: 0.018, swaySpeed: 0.18, phase: 0.0,
          colorInner: '255,244,218', colorOuter: '244,206,146', alpha: 0.20
        }
      ],
      particles: [
        { kind: 'chalk', count: 36 },
        { kind: 'sunmote', count: 8 }
      ]
    }
  };

  var WORLD_KEYS = Object.keys(WORLD_CONFIGS);

  var BURST_PRESETS = {
    gold: {
      count: 28,
      ringColor: '244,195,92',
      glowRgb: '246,204,108',
      additive: true,
      ringMaxR: 98,
      colors: ['#FFF5CE', '#F9D77F', '#F4C35C', '#D99428', '#FFEAB0'],
      gravity: 205,
      drag: 0.965,
      speedMin: 100,
      speedMax: 330,
      lifeMin: 0.48,
      lifeMax: 0.98,
      shape: 'star'
    },
    wax: {
      count: 24,
      ringColor: '192,46,54',
      glowRgb: '218,64,72',
      additive: false,
      ringMaxR: 78,
      colors: ['#A61C28', '#C9303E', '#7E121B', '#E55A52', '#F4C35C'],
      gravity: 440,
      drag: 0.97,
      speedMin: 85,
      speedMax: 275,
      lifeMin: 0.44,
      lifeMax: 0.88,
      shape: 'shard'
    },
    spark: {
      count: 22,
      ringColor: '255,214,126',
      glowRgb: '255,210,118',
      additive: true,
      ringMaxR: 68,
      colors: ['#FFFFFF', '#FFF1BA', '#F6C860', '#FF9F68', '#7BE9F8'],
      gravity: 135,
      drag: 0.94,
      speedMin: 155,
      speedMax: 430,
      lifeMin: 0.30,
      lifeMax: 0.62,
      shape: 'streak'
    },
    confetti: {
      count: 40,
      ringColor: '244,195,92',
      glowRgb: '244,195,92',
      additive: false,
      ringMaxR: 124,
      colors: ['#F4C35C', '#E04856', '#3EDB99', '#FFF5E0', '#B794F4', '#FF8A65'],
      gravity: 155,
      drag: 0.975,
      speedMin: 120,
      speedMax: 395,
      lifeMin: 0.92,
      lifeMax: 1.68,
      shape: 'ribbon'
    },
    crimson: {
      count: 28,
      ringColor: '226,52,66',
      glowRgb: '240,72,84',
      additive: true,
      ringMaxR: 112,
      colors: ['#FF4D5E', '#D11F33', '#FF8A5B', '#F4C35C', '#8E111E'],
      gravity: 255,
      drag: 0.96,
      speedMin: 120,
      speedMax: 365,
      lifeMin: 0.48,
      lifeMax: 0.96,
      shape: 'shard'
    },
    emerald: {
      count: 26,
      ringColor: '62,219,153',
      glowRgb: '78,232,168',
      additive: true,
      ringMaxR: 92,
      colors: ['#A6F7D4', '#3EDB99', '#1E9E6E', '#F4C35C', '#D8FFEC'],
      gravity: 175,
      drag: 0.965,
      speedMin: 100,
      speedMax: 315,
      lifeMin: 0.46,
      lifeMax: 0.94,
      shape: 'star'
    },
    shockwave: {
      count: 18,
      ringColor: '250,214,126',
      glowRgb: '255,224,142',
      additive: true,
      ringMaxR: 162,
      doubleRing: true,
      colors: ['#FFF7D6', '#F4C35C', '#FFD08A', '#FFFFFF'],
      gravity: 70,
      drag: 0.94,
      speedMin: 175,
      speedMax: 445,
      lifeMin: 0.36,
      lifeMax: 0.68,
      shape: 'streak'
    }
  };

  var BURST_PRESET_KEYS = Object.keys(BURST_PRESETS);

  var SOUNDBOARD_FX_MAP = {
    rimshot: {
      en: 'BA-DUM-TSS!',
      zh: '\u549a\u549a\u9535\uff01',
      color: '#FFE89E',
      border: '#F4C35C',
      bg: 'rgba(24, 14, 34, 0.93)',
      burst: 'spark',
      minR: 48
    },
    crickets: {
      en: '*CRICKETS*',
      zh: '\u2026\u2026\u51b7\u573a\u4e86\u2026\u2026',
      color: '#C5E2D4',
      border: '#639480',
      bg: 'rgba(11, 18, 24, 0.93)',
      flashRgb: '10,16,32',
      flashAlpha: 0.24,
      flashMs: 520
    },
    gavel: {
      en: 'ORDER!',
      zh: '\u8083\u9759\uff01',
      color: '#FFE0E3',
      border: '#E04856',
      bg: 'rgba(42, 10, 18, 0.94)',
      burst: 'wax',
      minR: 54,
      shakePx: 7,
      shakeMs: 220,
      flashRgb: '198,34,48',
      flashAlpha: 0.20,
      flashMs: 210
    },
    gasp: {
      en: 'PLOT TWIST!',
      zh: '\u795e\u53cd\u8f6c\uff01',
      color: '#FFF4C8',
      border: '#F4C35C',
      bg: 'rgba(26, 13, 42, 0.93)',
      burst: 'shockwave',
      minR: 44,
      flashRgb: '255,232,170',
      flashAlpha: 0.28,
      flashMs: 220
    },
    airhorn: {
      en: 'HYPE!',
      zh: '\u5168\u573a\u70b8\u88c2\uff01',
      color: '#FFF4AE',
      border: '#FF8A5B',
      bg: 'rgba(46, 14, 24, 0.93)',
      burst: 'shockwave',
      burst2: 'confetti',
      minR: 44,
      shakePx: 9,
      shakeMs: 280,
      flashRgb: '255,214,102',
      flashAlpha: 0.22,
      flashMs: 200
    },
    tada: {
      en: 'TA-DA!',
      zh: '\u9686\u91cd\u767b\u573a\uff01',
      color: '#FFF7D6',
      border: '#F4C35C',
      bg: 'rgba(24, 14, 38, 0.93)',
      burst: 'gold',
      minR: 48,
      flashRgb: '255,228,136',
      flashAlpha: 0.26,
      flashMs: 240
    }
  };

  var SOUNDBOARD_CLIP_KEYS = Object.keys(SOUNDBOARD_FX_MAP);
  var CHALK_PALETTE = ['184,196,255', '251,191,168', '166,232,207', '252,229,156', '245,191,226'];

  /* ------------------------------------------------------------------------
     Engine State
     ------------------------------------------------------------------------ */
  var currentTheme = 'plum';
  var currentWorld = 'hub';
  var themeExplicitlySet = false;
  var worldExplicitlySet = false;
  var userEnabledOverride = null;
  var enabled = !checkReducedMotion();
  var dangerLevel = 0;
  var lastBgmDanger = -1;

  var mounted = false;
  var destroyed = false;
  var viewportW = 1280;
  var viewportH = 720;
  var dpr = 1;

  var atmoCanvas = null;
  var atmoCtx = null;
  var fxCanvas = null;
  var fxCtx = null;
  var fxDirty = false;

  // Offscreen static world light buffer (0.5x viewport) & reusable sprite cache
  var staticLightCanvas = null;
  var staticLightCtx = null;
  var staticBakedWorld = '';
  var staticBakedW = 0;
  var staticBakedH = 0;
  var spriteCache = Object.create(null);

  var dangerEl = null;
  var suspenseEl = null;
  var suspenseLabelEl = null;
  var curtainEl = null;
  var curtainArtEl = null;
  var curtainKickerEl = null;
  var curtainTitleEl = null;
  var baseStyleEl = null;

  var bgParticles = [];
  var fxParticles = [];
  var fxRings = [];
  var fxStamps = [];
  var fxFlashes = [];

  var pointerTargetX = 0.52;
  var pointerTargetY = 0.36;
  var spotX = 0.52;
  var spotY = 0.36;
  var lastCssSpotX = -1;
  var lastCssSpotY = -1;
  var lastPointerMoveMs = 0;

  // Dual-cadence loop state (idle ~15fps setTimeout <-> active 60fps rAF)
  var rafId = 0;
  var idleTimerId = 0;
  var resizeRafId = 0;
  var lastFrameTs = 0;
  var elapsedSec = 0;
  var worldFade = 1;
  var bgForceDraw = true;
  var lastBgRenderTs = 0;

  var shakeRafId = 0;
  var shakeTarget = null;
  var shakePrevTransform = '';

  var curtainToken = 0;
  var curtainMidTimer = 0;
  var curtainDoneTimer = 0;

  var suspenseToken = 0;
  var suspenseRevealTimer = 0;
  var suspenseCleanupTimer = 0;
  var pendingSuspenseCb = null;

  var mqlReduced = null;
  var listenersBound = false;

  /* ------------------------------------------------------------------------
     Utility & Environment Guards
     ------------------------------------------------------------------------ */
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function rand(lo, hi) {
    return lo + Math.random() * (hi - lo);
  }

  function nowMs() {
    if (global && global.performance && typeof global.performance.now === 'function') {
      return global.performance.now();
    }
    return Date.now();
  }

  function hasDom() {
    return Boolean(
      typeof document !== 'undefined' &&
      document &&
      typeof document.createElement === 'function'
    );
  }

  function checkReducedMotion() {
    try {
      if (global && typeof global.matchMedia === 'function') {
        var mql = global.matchMedia('(prefers-reduced-motion: reduce)');
        return Boolean(mql && mql.matches);
      }
    } catch (_) { /* ignore */ }
    return false;
  }

  function isInstantMode() {
    return Boolean((global && global.__CL_FAST_TEST) || checkReducedMotion());
  }

  function detectLang(explicitLang) {
    if (explicitLang === 'zh' || explicitLang === 'en') return explicitLang;
    try {
      if (global && global.CL_STATE && (global.CL_STATE.lang === 'zh' || global.CL_STATE.lang === 'en')) {
        return global.CL_STATE.lang;
      }
      if (hasDom() && document.documentElement && typeof document.documentElement.lang === 'string') {
        if (document.documentElement.lang.toLowerCase().indexOf('zh') === 0) return 'zh';
      }
    } catch (_) { /* ignore */ }
    return 'en';
  }

  function readVoice(path, lang, fallback) {
    try {
      if (global && global.CL_VOICE && typeof global.CL_VOICE.get === 'function') {
        var res = global.CL_VOICE.get(path, lang);
        if (typeof res === 'string' && res.trim()) return res;
      }
    } catch (_) { /* ignore */ }
    return fallback;
  }

  function safeCall(fn) {
    if (typeof fn !== 'function') return;
    try {
      fn();
    } catch (_) { /* isolate caller errors */ }
  }

  function isSafeEmbeddedImage(url) {
    if (typeof url !== 'string') return false;
    var trimmed = url.trim();
    return trimmed.indexOf('data:image/') === 0;
  }

  function normalizeRgb(input, fallback) {
    var fb = fallback || '255,232,170';
    if (typeof input !== 'string') return fb;
    var s = input.trim();
    if (/^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(s)) {
      return s.replace(/\s+/g, '');
    }
    var hex = s.match(/^#([0-9a-f]{6})$/i);
    if (hex) {
      var n = parseInt(hex[1], 16);
      return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
    }
    return fb;
  }

  function readStoredEnabled() {
    try {
      if (global && global.localStorage) {
        var raw = global.localStorage.getItem(STORAGE_ENABLED_KEY);
        if (raw === '0' || raw === 'false') return false;
        if (raw === '1' || raw === 'true') return true;
      }
    } catch (_) { /* ignore */ }
    return null;
  }

  function writeStoredEnabled(val) {
    try {
      if (global && global.localStorage) {
        global.localStorage.setItem(STORAGE_ENABLED_KEY, val ? '1' : '0');
      }
    } catch (_) { /* ignore */ }
  }

  function resolveWorldKey(worldKey) {
    var k = String(worldKey || '').trim().toLowerCase();
    if (WORLD_CONFIGS[k]) return k;
    return currentTheme === 'paper' ? 'hub-sunlit' : 'hub';
  }

  function isHubWorld(worldKey) {
    return worldKey === 'hub' || worldKey === 'hub-sunlit';
  }

  function isInStage() {
    if (!hasDom()) return false;
    try {
      if (document.body && document.body.classList && document.body.classList.contains('is-in-stage')) {
        return true;
      }
      var stage = document.getElementById('stageView');
      if (stage && stage.style && stage.style.display && stage.style.display !== 'none') {
        return true;
      }
    } catch (_) { /* ignore */ }
    return false;
  }

  function updateSpotVars(force) {
    if (!hasDom()) return;
    // Zero root or DOM style recalcs during stage gameplay!
    if (!force && isInStage()) return;

    var px = Math.round(spotX * 1000) / 10;
    var py = Math.round(spotY * 1000) / 10;
    if (!force && Math.abs(px - lastCssSpotX) < 0.25 && Math.abs(py - lastCssSpotY) < 0.25) return;
    lastCssSpotX = px;
    lastCssSpotY = py;

    var sx = px.toFixed(1) + '%';
    var sy = py.toFixed(1) + '%';
    try {
      var mini = (typeof document.querySelector === 'function')
        ? document.querySelector('.cl-mini-tabletop')
        : null;
      if (mini && mini.style && typeof mini.style.setProperty === 'function') {
        mini.style.setProperty('--cl-spot-x', sx);
        mini.style.setProperty('--cl-spot-y', sy);
      }
      // Also update root ONLY on Hub (never in stage) so hero backdrop parallax & hub pointer checks work
      if (!isInStage() && document.documentElement && document.documentElement.style &&
          typeof document.documentElement.style.setProperty === 'function') {
        document.documentElement.style.setProperty('--cl-spot-x', sx);
        document.documentElement.style.setProperty('--cl-spot-y', sy);
      }
    } catch (_) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     Offscreen Sprite Atlas & 0.5x Static World Buffer (0 Per-Frame Gradients!)
     ------------------------------------------------------------------------ */
  function makeOffscreen(w, h) {
    if (!hasDom()) return null;
    try {
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      var ctx = typeof c.getContext === 'function' ? c.getContext('2d') : null;
      if (!ctx) return null;
      return { canvas: c, ctx: ctx };
    } catch (_) {
      return null;
    }
  }

  function getCachedSprite(key, w, h, painter) {
    if (spriteCache[key]) return spriteCache[key];
    var off = makeOffscreen(w, h);
    if (!off) return null;
    try {
      painter(off.ctx, off.canvas.width, off.canvas.height);
    } catch (_) {
      return null;
    }
    spriteCache[key] = off.canvas;
    return off.canvas;
  }

  function getSpotSprite(rgb) {
    return getCachedSprite('spot:' + rgb, 256, 256, function (ctx, w, h) {
      var r = w * 0.5;
      var g = ctx.createRadialGradient(r, r, 2, r, r, r);
      g.addColorStop(0, 'rgba(' + rgb + ',1)');
      g.addColorStop(0.55, 'rgba(' + rgb + ',0.32)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(r, r, r, 0, TWO_PI);
      ctx.fill();
    });
  }

  function getBeamSprite(colorInner, colorOuter) {
    return getCachedSprite('beam:' + colorInner + '|' + colorOuter, 128, 256, function (ctx, w, h) {
      // Soft feathered volumetric cone baked with longitudinal + lateral fade
      var layers = [
        { topHalf: 0.14, botHalf: 0.49, alpha: 0.36 },
        { topHalf: 0.09, botHalf: 0.36, alpha: 0.48 },
        { topHalf: 0.05, botHalf: 0.21, alpha: 0.54 }
      ];
      for (var i = 0; i < layers.length; i += 1) {
        var L = layers[i];
        var grad = ctx.createLinearGradient(w * 0.5, 0, w * 0.5, h);
        grad.addColorStop(0, 'rgba(' + colorInner + ',' + L.alpha.toFixed(3) + ')');
        grad.addColorStop(0.46, 'rgba(' + colorInner + ',' + (L.alpha * 0.46).toFixed(3) + ')');
        grad.addColorStop(0.80, 'rgba(' + colorOuter + ',' + (L.alpha * 0.16).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(' + colorOuter + ',0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(w * (0.5 - L.topHalf), 0);
        ctx.lineTo(w * (0.5 + L.topHalf), 0);
        ctx.lineTo(w * (0.5 + L.botHalf), h);
        ctx.lineTo(w * (0.5 - L.botHalf), h);
        ctx.closePath();
        ctx.fill();
      }
    });
  }

  function getAuroraSprite(colorA, colorB, colorC) {
    return getCachedSprite('aurora:' + colorA + '|' + colorB + '|' + colorC, 256, 96, function (ctx, w, h) {
      var hg = ctx.createLinearGradient(0, 0, w, 0);
      hg.addColorStop(0, 'rgba(' + colorA + ',0)');
      hg.addColorStop(0.24, 'rgba(' + colorA + ',0.95)');
      hg.addColorStop(0.54, 'rgba(' + colorB + ',0.90)');
      hg.addColorStop(0.80, 'rgba(' + colorC + ',0.85)');
      hg.addColorStop(1, 'rgba(' + colorC + ',0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);

      // Soft vertical fade mask via destination-in
      if (typeof ctx.globalCompositeOperation !== 'undefined') {
        ctx.globalCompositeOperation = 'destination-in';
        var vg = ctx.createLinearGradient(0, 0, 0, h);
        vg.addColorStop(0, 'rgba(255,255,255,0)');
        vg.addColorStop(0.38, 'rgba(255,255,255,0.92)');
        vg.addColorStop(0.68, 'rgba(255,255,255,0.52)');
        vg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
    });
  }

  function getMistSprite(colorInner) {
    return getCachedSprite('mist:' + colorInner, 256, 96, function (ctx, w, h) {
      var vg = ctx.createLinearGradient(0, 0, 0, h);
      vg.addColorStop(0, 'rgba(' + colorInner + ',0)');
      vg.addColorStop(0.50, 'rgba(' + colorInner + ',0.68)');
      vg.addColorStop(1, 'rgba(' + colorInner + ',1)');
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (var i = 0; i <= 16; i += 1) {
        var f = i / 16;
        var y = h * 0.28 + Math.sin(f * TWO_PI) * h * 0.14 + Math.cos(f * TWO_PI * 2) * h * 0.06;
        ctx.lineTo(f * w, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    });
  }

  function getGlowDiscSprite(rgb) {
    return getCachedSprite('glow:' + rgb, 32, 32, function (ctx, w) {
      var c = w * 0.5;
      var g = ctx.createRadialGradient(c, c, 0, c, c, c);
      g.addColorStop(0, 'rgba(255,252,238,1)');
      g.addColorStop(0.22, 'rgba(' + rgb + ',0.95)');
      g.addColorStop(0.52, 'rgba(' + rgb + ',0.32)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c, c, c, 0, TWO_PI);
      ctx.fill();
    });
  }

  function getBokehSprite(rgb) {
    return getCachedSprite('bokeh:' + rgb, 64, 64, function (ctx, w) {
      var c = w * 0.5;
      var g = ctx.createRadialGradient(c, c, 0, c, c, c);
      g.addColorStop(0, 'rgba(' + rgb + ',0.45)');
      g.addColorStop(0.72, 'rgba(' + rgb + ',0.85)');
      g.addColorStop(0.90, 'rgba(' + rgb + ',0.45)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c, c, c, 0, TWO_PI);
      ctx.fill();
    });
  }

  function getSmokeSprite(rgb) {
    return getCachedSprite('smoke:' + rgb, 64, 64, function (ctx, w) {
      var c = w * 0.5;
      var g = ctx.createRadialGradient(c, c, 0, c, c, c);
      g.addColorStop(0, 'rgba(' + rgb + ',0.95)');
      g.addColorStop(0.55, 'rgba(' + rgb + ',0.38)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c, c, c, 0, TWO_PI);
      ctx.fill();
    });
  }

  function getStarSprite(rgb) {
    return getCachedSprite('star:' + rgb, 24, 24, function (ctx, w) {
      var c = w * 0.5;
      var g = ctx.createRadialGradient(c, c, 0, c, c, c);
      g.addColorStop(0, 'rgba(' + rgb + ',0.75)');
      g.addColorStop(0.5, 'rgba(' + rgb + ',0.16)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c, c, c, 0, TWO_PI);
      ctx.fill();

      var s = c * 0.85;
      ctx.fillStyle = 'rgba(' + rgb + ',1)';
      ctx.beginPath();
      ctx.moveTo(c, c - s);
      ctx.lineTo(c + s * 0.24, c - s * 0.24);
      ctx.lineTo(c + s, c);
      ctx.lineTo(c + s * 0.24, c + s * 0.24);
      ctx.lineTo(c, c + s);
      ctx.lineTo(c - s * 0.24, c + s * 0.24);
      ctx.lineTo(c - s, c);
      ctx.lineTo(c - s * 0.24, c - s * 0.24);
      ctx.closePath();
      ctx.fill();
    });
  }

  function bakeStaticWorld(worldKey) {
    if (!hasDom()) return;
    var resolved = resolveWorldKey(worldKey);
    var sw = Math.max(1, Math.round(viewportW * 0.5));
    var sh = Math.max(1, Math.round(viewportH * 0.5));
    if (staticLightCanvas && staticBakedWorld === resolved && staticBakedW === sw && staticBakedH === sh) {
      return;
    }

    if (!staticLightCanvas) {
      var off = makeOffscreen(sw, sh);
      if (!off) return;
      staticLightCanvas = off.canvas;
      staticLightCtx = off.ctx;
    } else if (staticLightCanvas.width !== sw || staticLightCanvas.height !== sh) {
      staticLightCanvas.width = sw;
      staticLightCanvas.height = sh;
    }

    staticBakedWorld = resolved;
    staticBakedW = sw;
    staticBakedH = sh;

    var ctx = staticLightCtx;
    if (!ctx) return;
    var cfg = WORLD_CONFIGS[resolved];

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sw, sh);

    // 1. Pre-bake static world light pools & base lamp blooms
    var beams = cfg.beams || [];
    for (var i = 0; i < beams.length; i += 1) {
      var b = beams[i];
      if (b.type === 'pool') {
        var px0 = b.x * sw;
        var py0 = b.y * sh;
        var pr = b.radius * Math.max(sw, sh);
        var pg = ctx.createRadialGradient(px0, py0, 4, px0, py0, pr);
        pg.addColorStop(0, 'rgba(' + b.colorInner + ',' + b.alpha.toFixed(4) + ')');
        pg.addColorStop(0.65, 'rgba(' + b.colorOuter + ',' + (b.alpha * 0.35).toFixed(4) + ')');
        pg.addColorStop(1, 'rgba(' + b.colorOuter + ',0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px0, py0, pr, 0, TWO_PI);
        ctx.fill();
      } else if (b.type === 'billiard') {
        var cx = b.x * sw;
        var cy = b.y * sh;
        var rx = b.rx * Math.max(sw, sh);
        var ry = b.ry * Math.max(sw, sh);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, Math.max(0.25, ry / Math.max(1, rx)));
        var bg = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
        bg.addColorStop(0, 'rgba(' + b.colorInner + ',' + (b.alpha * 1.05).toFixed(4) + ')');
        bg.addColorStop(0.50, 'rgba(' + b.colorMid + ',' + (b.alpha * 0.42).toFixed(4) + ')');
        bg.addColorStop(1, 'rgba(' + b.colorOuter + ',0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, TWO_PI);
        ctx.fill();
        ctx.restore();
      } else if (b.type === 'hearth') {
        var hx = b.x * sw;
        var hy = b.y * sh;
        var hr = b.radius * Math.max(sw, sh);
        var hg = ctx.createRadialGradient(hx, hy, 4, hx, hy, hr);
        hg.addColorStop(0, 'rgba(' + b.colorInner + ',' + b.alpha.toFixed(4) + ')');
        hg.addColorStop(0.55, 'rgba(' + b.colorOuter + ',' + (b.alpha * 0.36).toFixed(4) + ')');
        hg.addColorStop(1, 'rgba(' + b.colorOuter + ',0)');
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, sw, sh);
      } else if (b.type === 'pendant') {
        var lx = b.x * sw;
        var ly = Math.max(0, b.y * sh + 12);
        var lr = Math.max(sw, sh) * 0.26;
        var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
        lg.addColorStop(0, 'rgba(' + b.colorInner + ',' + (b.alpha * 0.90).toFixed(4) + ')');
        lg.addColorStop(1, 'rgba(' + b.colorInner + ',0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, TWO_PI);
        ctx.fill();
      } else if (b.type === 'desklamp') {
        var dx = b.x * sw;
        var dy = Math.max(0, b.y * sh + 10);
        var dr = Math.max(sw, sh) * 0.30;
        var dg = ctx.createRadialGradient(dx, dy, 2, dx, dy, dr);
        dg.addColorStop(0, 'rgba(' + b.colorInner + ',' + (b.alpha * 0.72).toFixed(4) + ')');
        dg.addColorStop(0.55, 'rgba(' + b.colorOuter + ',' + (b.alpha * 0.28).toFixed(4) + ')');
        dg.addColorStop(1, 'rgba(' + b.colorOuter + ',0)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, TWO_PI);
        ctx.fill();
      } else if (b.type === 'skylight') {
        var kx = b.x * sw;
        var kr = Math.max(sw, sh) * 0.42;
        var kg = ctx.createRadialGradient(kx, 0, 4, kx, 0, kr);
        kg.addColorStop(0, 'rgba(' + b.colorInner + ',' + (b.alpha * 0.85).toFixed(4) + ')');
        kg.addColorStop(1, 'rgba(' + b.colorOuter + ',0)');
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.arc(kx, 0, kr, 0, TWO_PI);
        ctx.fill();
      }
    }

    // 2. Subtle pre-baked theatrical perimeter vignette
    var vr = Math.max(sw, sh) * 0.78;
    var vig = ctx.createRadialGradient(sw * 0.5, sh * 0.46, vr * 0.35, sw * 0.5, sh * 0.5, vr);
    if (cfg.lightMode === 'light') {
      vig.addColorStop(0, 'rgba(138,104,62,0)');
      vig.addColorStop(1, 'rgba(138,104,62,0.08)');
    } else {
      vig.addColorStop(0, 'rgba(4,2,10,0)');
      vig.addColorStop(1, 'rgba(4,2,10,0.34)');
    }
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, sw, sh);

    // 3. One-time deterministic subtle velvet/cotton speckle grain baked into staticLightCanvas
    if (cfg.grainAlpha > 0) {
      var speckCount = Math.min(420, Math.round((sw * sh) / 720));
      var seed = 4219;
      ctx.fillStyle = cfg.lightMode === 'light'
        ? 'rgba(72,52,28,' + (cfg.grainAlpha * 1.4).toFixed(4) + ')'
        : 'rgba(255,246,226,' + (cfg.grainAlpha * 1.25).toFixed(4) + ')';
      for (var s = 0; s < speckCount; s += 1) {
        seed = (seed * 16807) % 2147483647;
        var gx = (seed % sw);
        seed = (seed * 16807) % 2147483647;
        var gy = (seed % sh);
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     Base Styles for Overlays (prepended to <head> so design-system.css wins)
     ------------------------------------------------------------------------ */
  var BASE_OVERLAY_CSS = [
    '.cl-danger-vignette{position:fixed;inset:0;pointer-events:none;z-index:9400;opacity:0;transition:opacity 180ms ease;background:radial-gradient(ellipse at 50% 50%,rgba(185,28,46,0) 46%,rgba(165,18,36,0.38) 78%,rgba(128,10,24,0.74) 100%);will-change:opacity;}',
    '.cl-suspense-layer{position:fixed;inset:0;pointer-events:none;z-index:9450;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:opacity 200ms ease,visibility 200ms ease;}',
    '.cl-suspense-layer.is-active{opacity:1;visibility:visible;}',
    '.cl-suspense-vignette{position:absolute;inset:0;background:radial-gradient(circle at 50% 44%,rgba(244,195,92,0) 28%,rgba(6,3,12,0.34) 76%,rgba(4,2,8,0.52) 100%);transform:scale(1.16);transition:transform 460ms cubic-bezier(0.22,1,0.36,1);}',
    '.cl-suspense-layer.is-active .cl-suspense-vignette{transform:scale(0.94);}',
    '.cl-suspense-flash{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,238,184,0.68) 0%,rgba(244,195,92,0.32) 45%,rgba(244,195,92,0) 78%);transition:opacity 180ms ease;}',
    '.cl-suspense-layer.is-flash .cl-suspense-flash{opacity:1;}',
    '.cl-suspense-banner{position:relative;z-index:2;display:inline-flex;align-items:center;gap:12px;padding:14px 28px;border-radius:999px;background:rgba(16,10,26,0.92);border:1.5px solid rgba(244,195,92,0.72);box-shadow:0 22px 54px rgba(0,0,0,0.68),0 0 32px rgba(244,195,92,0.22);color:#FAF4E8;font-family:var(--font-display,Georgia,serif);font-size:1.18rem;font-weight:700;letter-spacing:0.02em;transform:scale(0.94);transition:transform 260ms cubic-bezier(0.22,1,0.36,1);}',
    '.cl-suspense-layer.is-active .cl-suspense-banner{transform:scale(1);}',
    '.cl-suspense-dot{width:10px;height:10px;border-radius:50%;background:#F4C35C;box-shadow:0 0 12px rgba(244,195,92,0.9);}',
    '.cl-curtain-layer{position:fixed;inset:0;pointer-events:none;z-index:9480;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;overflow:hidden;background:radial-gradient(ellipse at 50% 34%,rgba(44,22,42,0.96) 0%,rgba(14,8,20,0.985) 72%,rgba(7,4,12,0.995) 100%);transition:opacity 160ms cubic-bezier(0.22,1,0.36,1),visibility 160ms ease;}',
    '.cl-curtain-layer.is-active{opacity:1;visibility:visible;}',
    '.cl-curtain-layer.is-opening{opacity:0;visibility:visible;transition:opacity 200ms cubic-bezier(0.22,1,0.36,1),visibility 200ms ease;}',
    '.cl-curtain-art{position:absolute;inset:0;background-size:cover;background-position:center;filter:blur(18px) saturate(1.15);opacity:0;transition:opacity 160ms ease;}',
    '.cl-curtain-playbill{position:relative;z-index:2;text-align:center;padding:24px 40px;border-radius:20px;background:rgba(16,10,24,0.78);border:1.5px solid rgba(244,195,92,0.58);box-shadow:0 28px 64px rgba(0,0,0,0.72),inset 0 1px 0 rgba(255,244,206,0.28);transform:translateY(8px) scale(0.96);transition:transform 170ms cubic-bezier(0.22,1,0.36,1);max-width:min(540px,88vw);}',
    '.cl-curtain-layer.is-closing .cl-curtain-playbill{transform:translateY(0) scale(1);}',
    '.cl-curtain-layer.is-opening .cl-curtain-playbill{transform:translateY(-6px) scale(1.02);}',
    '.cl-curtain-kicker{font-family:var(--font-body,system-ui,sans-serif);font-size:0.75rem;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#F4C35C;margin-bottom:8px;}',
    '.cl-curtain-title{font-family:var(--font-display,Georgia,serif);font-size:clamp(1.5rem,3.6vw,2.35rem);font-weight:700;line-height:1.14;color:#FAF4E8;margin:0;}',
    '.cl-curtain-rule{width:64px;height:2px;margin:14px auto 0;border-radius:2px;background:linear-gradient(90deg,rgba(244,195,92,0),rgba(244,195,92,0.92),rgba(244,195,92,0));}'
  ].join('\n');

  /* ------------------------------------------------------------------------
     DOM Mounting & Lazy Initialization
     ------------------------------------------------------------------------ */
  function resizeCanvases() {
    if (!hasDom()) return;
    viewportW = Math.max(1, Number(global.innerWidth) || (document.documentElement && document.documentElement.clientWidth) || 1280);
    viewportH = Math.max(1, Number(global.innerHeight) || (document.documentElement && document.documentElement.clientHeight) || 720);
    dpr = Math.min(Math.max(1, Number(global.devicePixelRatio) || 1), MAX_DPR);

    var cw = Math.max(1, Math.round(viewportW * dpr));
    var ch = Math.max(1, Math.round(viewportH * dpr));

    if (atmoCanvas) {
      if (atmoCanvas.width !== cw) atmoCanvas.width = cw;
      if (atmoCanvas.height !== ch) atmoCanvas.height = ch;
    }
    if (fxCanvas) {
      if (fxCanvas.width !== cw || fxCanvas.height !== ch) {
        fxCanvas.width = cw;
        fxCanvas.height = ch;
        fxDirty = false;
      }
    }
    bakeStaticWorld(currentWorld);
    bgForceDraw = true;
  }

  function ensureBaseStyle() {
    if (!hasDom() || !document.head) return;
    var existing = document.getElementById('cl-atmo-base-style');
    if (existing) {
      baseStyleEl = existing;
      return;
    }
    var style = document.createElement('style');
    style.id = 'cl-atmo-base-style';
    style.textContent = BASE_OVERLAY_CSS;
    if (document.head.firstChild) {
      document.head.insertBefore(style, document.head.firstChild);
    } else {
      document.head.appendChild(style);
    }
    baseStyleEl = style;
  }

  function mountDom() {
    if (mounted || destroyed || !hasDom() || !document.body) return false;

    ensureBaseStyle();

    // 1. Background Atmosphere Canvas (#clAtmoCanvas)
    atmoCanvas = document.getElementById('clAtmoCanvas');
    if (!atmoCanvas) {
      atmoCanvas = document.createElement('canvas');
      atmoCanvas.id = 'clAtmoCanvas';
      atmoCanvas.setAttribute('aria-hidden', 'true');
      if (document.body.firstChild) {
        document.body.insertBefore(atmoCanvas, document.body.firstChild);
      } else {
        document.body.appendChild(atmoCanvas);
      }
    }
    atmoCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;';
    atmoCtx = (typeof atmoCanvas.getContext === 'function') ? atmoCanvas.getContext('2d') : null;

    // 2. Danger Heartbeat Vignette (#clDangerVignette)
    dangerEl = document.getElementById('clDangerVignette');
    if (!dangerEl) {
      dangerEl = document.createElement('div');
      dangerEl.id = 'clDangerVignette';
      dangerEl.className = 'cl-danger-vignette';
      dangerEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(dangerEl);
    }

    // 3. Suspense Spotlight Overlay (#clSuspenseLayer)
    suspenseEl = document.getElementById('clSuspenseLayer');
    if (!suspenseEl) {
      suspenseEl = document.createElement('div');
      suspenseEl.id = 'clSuspenseLayer';
      suspenseEl.className = 'cl-suspense-layer';
      suspenseEl.setAttribute('aria-hidden', 'true');

      var vig = document.createElement('div');
      vig.className = 'cl-suspense-vignette';
      var flashEl = document.createElement('div');
      flashEl.className = 'cl-suspense-flash';
      var banner = document.createElement('div');
      banner.className = 'cl-suspense-banner';
      var dot = document.createElement('span');
      dot.className = 'cl-suspense-dot';
      suspenseLabelEl = document.createElement('span');
      suspenseLabelEl.className = 'cl-suspense-label';
      banner.appendChild(dot);
      banner.appendChild(suspenseLabelEl);

      suspenseEl.appendChild(vig);
      suspenseEl.appendChild(flashEl);
      suspenseEl.appendChild(banner);
      document.body.appendChild(suspenseEl);
    } else {
      suspenseLabelEl = suspenseEl.querySelector('.cl-suspense-label');
    }

    // 4. Playbill Curtain Layer (#clCurtainLayer)
    curtainEl = document.getElementById('clCurtainLayer');
    if (!curtainEl) {
      curtainEl = document.createElement('div');
      curtainEl.id = 'clCurtainLayer';
      curtainEl.className = 'cl-curtain-layer';
      curtainEl.setAttribute('aria-hidden', 'true');

      curtainArtEl = document.createElement('div');
      curtainArtEl.className = 'cl-curtain-art';

      var playbill = document.createElement('div');
      playbill.className = 'cl-curtain-playbill';

      curtainKickerEl = document.createElement('div');
      curtainKickerEl.className = 'cl-curtain-kicker';
      curtainTitleEl = document.createElement('div');
      curtainTitleEl.className = 'cl-curtain-title';
      var rule = document.createElement('div');
      rule.className = 'cl-curtain-rule';

      playbill.appendChild(curtainKickerEl);
      playbill.appendChild(curtainTitleEl);
      playbill.appendChild(rule);

      curtainEl.appendChild(curtainArtEl);
      curtainEl.appendChild(playbill);
      document.body.appendChild(curtainEl);
    } else {
      curtainArtEl = curtainEl.querySelector('.cl-curtain-art');
      curtainKickerEl = curtainEl.querySelector('.cl-curtain-kicker');
      curtainTitleEl = curtainEl.querySelector('.cl-curtain-title');
    }

    // 5. Foreground Burst FX Canvas (#clFxCanvas)
    fxCanvas = document.getElementById('clFxCanvas');
    if (!fxCanvas) {
      fxCanvas = document.createElement('canvas');
      fxCanvas.id = 'clFxCanvas';
      fxCanvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(fxCanvas);
    }
    fxCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9500;';
    fxCtx = (typeof fxCanvas.getContext === 'function') ? fxCanvas.getContext('2d') : null;

    mounted = true;

    // Sync initial theme from <html data-theme> if caller has not set one yet
    try {
      var htmlTheme = document.documentElement && document.documentElement.dataset && document.documentElement.dataset.theme;
      if (!themeExplicitlySet && !worldExplicitlySet) {
        if (htmlTheme === 'paper' || htmlTheme === 'day') {
          currentTheme = 'paper';
          if (isHubWorld(currentWorld)) currentWorld = 'hub-sunlit';
        } else if (htmlTheme === 'plum' || htmlTheme === 'night') {
          currentTheme = 'plum';
          if (isHubWorld(currentWorld)) currentWorld = 'hub';
        }
      }
    } catch (_) { /* ignore */ }

    var stored = readStoredEnabled();
    if (stored !== null && userEnabledOverride === null) {
      enabled = checkReducedMotion() ? false : stored;
    }

    resizeCanvases();
    seedBgParticles(currentWorld);
    updateSpotVars(true);
    applyDangerVisual(0);
    bindListeners();

    if (enabled && !isDocumentHidden()) {
      renderAtmosphere(elapsedSec, true);
      scheduleNextFrame();
    } else {
      renderStaticAtmosphere();
    }

    return true;
  }

  /* ------------------------------------------------------------------------
     Listeners: Pointer/Touch Specular Tracker, Resize, Visibility, Motion
     ------------------------------------------------------------------------ */
  function handlePointerMove(ev) {
    if (!ev || viewportW <= 0 || viewportH <= 0) return;
    var cx = typeof ev.clientX === 'number' ? ev.clientX : null;
    var cy = typeof ev.clientY === 'number' ? ev.clientY : null;
    if (cx === null || cy === null) return;
    pointerTargetX = clamp(cx / viewportW, 0, 1);
    pointerTargetY = clamp(cy / viewportH, 0, 1);
    lastPointerMoveMs = nowMs();
    if (mounted && enabled && !isDocumentHidden()) {
      promoteToHighFps();
    }
  }

  function handleTouchMove(ev) {
    if (!ev || !ev.touches || !ev.touches.length) return;
    handlePointerMove(ev.touches[0]);
  }

  function handleResize() {
    if (resizeRafId) return;
    if (typeof global.requestAnimationFrame === 'function') {
      resizeRafId = global.requestAnimationFrame(function () {
        resizeRafId = 0;
        resizeCanvases();
        if (!enabled) renderStaticAtmosphere();
      });
    } else {
      resizeCanvases();
      if (!enabled) renderStaticAtmosphere();
    }
  }

  function isDocumentHidden() {
    try {
      return Boolean(hasDom() && document.hidden);
    } catch (_) {
      return false;
    }
  }

  function handleVisibilityChange() {
    if (isDocumentHidden()) {
      stopLoop();
      clearShake();
    } else {
      lastFrameTs = 0;
      bgForceDraw = true;
      if (needsLoop()) {
        scheduleNextFrame();
      } else {
        renderStaticAtmosphere();
      }
    }
  }

  function handleReducedMotionChange(ev) {
    if (userEnabledOverride !== null) return;
    var reduced = Boolean(ev && ev.matches);
    enabled = !reduced;
    if (enabled && !isDocumentHidden()) {
      bgForceDraw = true;
      scheduleNextFrame();
    } else {
      if (!needsLoop()) stopLoop();
      renderStaticAtmosphere();
    }
  }

  function bindListeners() {
    if (listenersBound || !hasDom()) return;
    listenersBound = true;
    try {
      if (typeof global.addEventListener === 'function') {
        global.addEventListener('pointermove', handlePointerMove, { passive: true });
        global.addEventListener('touchmove', handleTouchMove, { passive: true });
        global.addEventListener('resize', handleResize, { passive: true });
      }
      if (typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', handleVisibilityChange);
      }
      if (typeof global.matchMedia === 'function') {
        mqlReduced = global.matchMedia('(prefers-reduced-motion: reduce)');
        if (mqlReduced && typeof mqlReduced.addEventListener === 'function') {
          mqlReduced.addEventListener('change', handleReducedMotionChange);
        } else if (mqlReduced && typeof mqlReduced.addListener === 'function') {
          mqlReduced.addListener(handleReducedMotionChange);
        }
      }
    } catch (_) { /* ignore */ }
  }

  function unbindListeners() {
    if (!listenersBound) return;
    listenersBound = false;
    try {
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('pointermove', handlePointerMove);
        global.removeEventListener('touchmove', handleTouchMove);
        global.removeEventListener('resize', handleResize);
      }
      if (hasDom() && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (mqlReduced) {
        if (typeof mqlReduced.removeEventListener === 'function') {
          mqlReduced.removeEventListener('change', handleReducedMotionChange);
        } else if (typeof mqlReduced.removeListener === 'function') {
          mqlReduced.removeListener(handleReducedMotionChange);
        }
        mqlReduced = null;
      }
    } catch (_) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     Background Ambient Particle Seeding & Physics (Hard Cap <= 55)
     ------------------------------------------------------------------------ */
  function createBgParticle(kind) {
    var p = {
      kind: kind,
      x: Math.random(),
      y: Math.random(),
      vx: 0,
      vy: 0,
      r: 2,
      alpha: 0.4,
      phase: rand(0, TWO_PI),
      speed: rand(0.6, 1.8),
      rot: rand(0, TWO_PI),
      spin: rand(-2.2, 2.2),
      color: '246,204,118'
    };

    switch (kind) {
      case 'ember':
        p.r = rand(1.4, 3.2);
        p.vx = rand(-0.006, 0.006);
        p.vy = rand(-0.042, -0.016);
        p.alpha = rand(0.38, 0.88);
        p.color = Math.random() < 0.5 ? '255,172,78' : '255,214,116';
        break;
      case 'dust':
        p.r = rand(1.1, 2.5);
        p.vx = rand(-0.008, 0.008);
        p.vy = rand(-0.009, 0.005);
        p.alpha = rand(0.18, 0.52);
        p.color = '248,216,148';
        break;
      case 'sunmote':
        p.r = rand(1.2, 2.8);
        p.vx = rand(0.004, 0.014);
        p.vy = rand(0.006, 0.016);
        p.alpha = rand(0.24, 0.62);
        p.color = Math.random() < 0.6 ? '240,184,76' : '255,232,162';
        break;
      case 'bokeh':
        p.r = rand(14, 36);
        p.vx = rand(-0.004, 0.004);
        p.vy = rand(-0.005, 0.003);
        p.alpha = rand(0.05, 0.12);
        p.color = Math.random() < 0.65 ? '248,204,114' : '255,236,184';
        break;
      case 'smoke':
        p.r = rand(26, 52);
        p.vx = rand(0.004, 0.013);
        p.vy = rand(-0.014, -0.005);
        p.alpha = rand(0.025, 0.062);
        p.color = Math.random() < 0.55 ? '188,216,204' : '236,216,178';
        break;
      case 'firefly':
        p.r = rand(2.0, 3.8);
        p.vx = rand(-0.012, 0.012);
        p.vy = rand(-0.010, 0.010);
        p.alpha = rand(0.45, 0.95);
        p.speed = rand(1.1, 2.5);
        p.color = Math.random() < 0.6 ? '224,248,132' : '168,242,158';
        break;
      case 'spark':
        p.r = rand(1.4, 2.8);
        p.vx = rand(-0.010, 0.010);
        p.vy = rand(-0.032, -0.010);
        p.alpha = rand(0.35, 0.82);
        p.color = Math.random() < 0.55 ? '255,214,112' : '255,156,112';
        break;
      case 'neonspark':
        p.r = rand(1.4, 2.7);
        p.vx = rand(-0.016, 0.016);
        p.vy = rand(-0.045, -0.015);
        p.alpha = rand(0.42, 0.90);
        p.color = Math.random() < 0.5 ? '78,232,248' : '255,214,102';
        break;
      case 'starlight':
        p.r = rand(1.4, 3.1);
        p.vx = rand(-0.005, 0.005);
        p.vy = rand(-0.006, 0.004);
        p.alpha = rand(0.28, 0.78);
        p.speed = rand(1.2, 2.6);
        p.color = Math.random() < 0.5 ? '255,238,186' : '132,236,222';
        break;
      case 'goldleaf':
        p.r = rand(4.5, 8.5);
        p.vx = rand(-0.012, 0.014);
        p.vy = rand(0.014, 0.034);
        p.alpha = rand(0.36, 0.76);
        p.spin = rand(1.4, 3.4) * (Math.random() < 0.5 ? 1 : -1);
        p.color = Math.random() < 0.65 ? '248,208,108' : '255,236,168';
        break;
      case 'chalk':
        p.r = rand(1.6, 3.6);
        p.vx = rand(-0.008, 0.010);
        p.vy = rand(-0.008, 0.008);
        p.alpha = rand(0.26, 0.58);
        p.color = CHALK_PALETTE[Math.floor(Math.random() * CHALK_PALETTE.length)];
        break;
      default:
        break;
    }
    return p;
  }

  function seedBgParticles(worldKey) {
    var cfg = WORLD_CONFIGS[resolveWorldKey(worldKey)];
    var next = [];
    var groups = cfg.particles || [];
    for (var i = 0; i < groups.length; i += 1) {
      var g = groups[i];
      for (var j = 0; j < g.count && next.length < MAX_BG_PARTICLES; j += 1) {
        next.push(createBgParticle(g.kind));
      }
    }
    bgParticles = next;
  }

  function stepBgParticles(dt, t) {
    for (var i = 0; i < bgParticles.length; i += 1) {
      var p = bgParticles[i];
      var drift = Math.sin(t * p.speed + p.phase) * 0.008;
      if (p.kind === 'firefly') {
        p.x += (p.vx + Math.sin(t * p.speed + p.phase) * 0.018) * dt;
        p.y += (p.vy + Math.cos(t * p.speed * 0.8 + p.phase) * 0.014) * dt;
      } else if (p.kind === 'goldleaf') {
        p.x += (p.vx + Math.sin(t * 1.4 + p.phase) * 0.016) * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
      } else if (p.kind === 'ember' || p.kind === 'spark' || p.kind === 'neonspark') {
        p.x += (p.vx + drift) * dt;
        p.y += p.vy * dt;
      } else {
        p.x += (p.vx + drift * 0.5) * dt;
        p.y += (p.vy + Math.cos(t * 0.5 + p.phase) * 0.003) * dt;
      }

      if (p.x < -0.06) p.x = 1.06;
      else if (p.x > 1.06) p.x = -0.06;
      if (p.y < -0.08) p.y = 1.06;
      else if (p.y > 1.08) p.y = -0.06;
    }
  }

  /* ------------------------------------------------------------------------
     Zero-Gradient Dynamic Beam & Background Renderer (#clAtmoCanvas)
     ------------------------------------------------------------------------ */
  function drawDynamicBeam(ctx, beam, w, h, t, fade) {
    if (typeof ctx.drawImage !== 'function') return;
    var a = beam.alpha * fade;
    if (a <= 0.002) return;

    // Static pools/billiard/hearth are already baked into staticLightCanvas
    if (beam.type === 'pool' || beam.type === 'billiard' || beam.type === 'hearth') return;

    ctx.save();
    if (beam.type === 'pendant') {
      var sp = getBeamSprite(beam.colorInner, beam.colorOuter);
      if (sp) {
        var ax = beam.x * w;
        var ay = beam.y * h;
        var swayAng = Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp * 1.6;
        var bw = beam.spread * w * 2.15;
        var bh = beam.length * h;
        ctx.translate(ax, ay);
        ctx.rotate(-swayAng);
        ctx.globalAlpha = clamp(a * 1.45, 0, 1);
        ctx.drawImage(sp, -bw * 0.5, 0, bw, bh);
      }

    } else if (beam.type === 'sunbeam') {
      var ssp = getBeamSprite(beam.colorInner, beam.colorOuter);
      if (ssp) {
        var sx = (beam.x + Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp) * w;
        var sy = beam.y * h;
        var len = beam.length * Math.max(w, h);
        var sw = beam.width * w * 2.4;
        ctx.translate(sx, sy);
        ctx.rotate(-beam.angle);
        ctx.globalAlpha = clamp(a * 1.35, 0, 1);
        ctx.drawImage(ssp, -sw * 0.5, 0, sw, len);
      }

    } else if (beam.type === 'desklamp') {
      var dspOuter = getBeamSprite(beam.colorOuter, beam.colorOuter);
      var dspInner = getBeamSprite(beam.colorInner, beam.colorInner);
      var dx = beam.x * w;
      var dy = beam.y * h;
      var ang = beam.angle + Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp;
      var dLen = beam.length * Math.max(w, h);
      var dw = beam.spread * w * 2.6;
      ctx.translate(dx, dy);
      ctx.rotate(-ang);
      if (dspOuter) {
        ctx.globalAlpha = clamp(a * 1.15, 0, 1);
        ctx.drawImage(dspOuter, -dw * 0.5, 0, dw, dLen);
      }
      if (dspInner) {
        ctx.globalAlpha = clamp(a * 1.25, 0, 1);
        ctx.drawImage(dspInner, -dw * 0.28, 0, dw * 0.56, dLen * 0.92);
      }

    } else if (beam.type === 'spotlight') {
      var lsp = getBeamSprite(beam.colorInner, beam.colorOuter);
      if (lsp) {
        var lx = beam.x * w;
        var ly = beam.y * h;
        var sweep = beam.baseAngle + Math.sin(t * beam.sweepSpeed + beam.phase) * beam.sweepAmp;
        var sLen = beam.length * Math.max(w, h);
        var lw = beam.spread * w * 2.2;
        ctx.translate(lx, ly);
        ctx.rotate(-sweep);
        ctx.globalAlpha = clamp(a * 1.45, 0, 1);
        ctx.drawImage(lsp, -lw * 0.5, 0, lw, sLen);
      }

    } else if (beam.type === 'aurora') {
      var asp = getAuroraSprite(beam.colorA, beam.colorB, beam.colorC);
      if (asp) {
        var baseY = beam.y * h;
        var ampPx = beam.amp * h;
        var bandH = h * 0.28;
        for (var band = 0; band < 2; band += 1) {
          var shiftX = Math.sin(t * beam.speed + band * 2.1) * w * 0.08;
          var shiftY = Math.cos(t * beam.speed * 0.72 + band * 1.4) * ampPx;
          ctx.globalAlpha = clamp(a * (band === 0 ? 0.72 : 0.44), 0, 1);
          ctx.drawImage(asp, -w * 0.1 + shiftX, baseY + band * h * 0.06 + shiftY - bandH * 0.3, w * 1.2, bandH);
        }
      }

    } else if (beam.type === 'skylight') {
      var ksp = getBeamSprite(beam.colorInner, beam.colorOuter);
      if (ksp) {
        var kx = (beam.x + Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp) * w;
        var ky = beam.y * h;
        var kw = beam.widthBottom * w * 1.35;
        var kh = beam.length * h;
        ctx.globalAlpha = clamp(a * 1.25, 0, 1);
        ctx.drawImage(ksp, kx - kw * 0.5, ky, kw, kh);
      }

    } else if (beam.type === 'mist') {
      var msp = getMistSprite(beam.colorInner);
      if (msp) {
        var mh = beam.height * h * 1.45;
        var my = h - mh;
        var drift1 = ((t * 14) % w);
        var drift2 = ((t * 9) % w);
        ctx.globalAlpha = clamp(a * 0.85, 0, 1);
        ctx.drawImage(msp, drift1 - w, my, w * 1.1, mh);
        ctx.drawImage(msp, drift1, my, w * 1.1, mh);
        ctx.globalAlpha = clamp(a * 0.55, 0, 1);
        ctx.drawImage(msp, -drift2, my + mh * 0.16, w * 1.1, mh * 0.85);
        ctx.drawImage(msp, w - drift2, my + mh * 0.16, w * 1.1, mh * 0.85);
      }
    }
    ctx.restore();
  }

  function drawBgParticle(ctx, p, w, h, t, fade) {
    var x = p.x * w;
    var y = p.y * h;
    var pulse = 0.65 + 0.35 * Math.sin(t * p.speed + p.phase);
    var alpha = p.alpha * pulse * fade;
    if (alpha <= 0.005) return;

    var canBlit = typeof ctx.drawImage === 'function';

    if (p.kind === 'bokeh' && canBlit) {
      var bsp = getBokehSprite(p.color);
      if (bsp) {
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.drawImage(bsp, x - p.r, y - p.r, p.r * 2, p.r * 2);
      }
    } else if (p.kind === 'smoke' && canBlit) {
      var ssp = getSmokeSprite(p.color);
      if (ssp) {
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.drawImage(ssp, x - p.r, y - p.r, p.r * 2, p.r * 2);
      }
    } else if (p.kind === 'firefly' && canBlit) {
      var glow = Math.pow(0.5 + 0.5 * Math.sin(t * p.speed + p.phase), 1.7);
      var fa = (0.14 + 0.86 * glow) * p.alpha * fade;
      var fsp = getGlowDiscSprite(p.color);
      if (fsp) {
        var hr = p.r * 4.2;
        ctx.globalAlpha = clamp(fa, 0, 1);
        ctx.drawImage(fsp, x - hr, y - hr, hr * 2, hr * 2);
      }
    } else if ((p.kind === 'ember' || p.kind === 'spark' || p.kind === 'neonspark') && canBlit) {
      var esp = getGlowDiscSprite(p.color);
      if (esp) {
        var er = p.r * 2.9;
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.drawImage(esp, x - er, y - er, er * 2, er * 2);
      }
    } else if (p.kind === 'starlight' && canBlit) {
      var stsp = getStarSprite(p.color);
      if (stsp) {
        var sr = p.r * (2.2 + 0.8 * pulse);
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.drawImage(stsp, x - sr, y - sr, sr * 2, sr * 2);
      }
    } else if (p.kind === 'goldleaf') {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.translate(x, y);
      ctx.rotate(p.rot);
      var flip = Math.cos(t * 2.2 + p.phase);
      var sheen = Math.abs(flip);
      ctx.scale(Math.max(0.22, sheen), 1);
      ctx.fillStyle = sheen > 0.72
        ? 'rgba(255,244,196,' + Math.min(1, alpha * 1.1).toFixed(4) + ')'
        : 'rgba(' + p.color + ',' + alpha.toFixed(4) + ')';
      ctx.beginPath();
      ctx.moveTo(-p.r, -p.r * 0.32);
      ctx.lineTo(p.r, -p.r * 0.18);
      ctx.lineTo(p.r * 0.82, p.r * 0.36);
      ctx.lineTo(-p.r * 0.85, p.r * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // dust, sunmote, chalk (0 gradients)
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(' + p.color + ',' + alpha.toFixed(4) + ')';
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, TWO_PI);
      ctx.fill();
    }
  }

  function renderAtmosphere(t, includeParticles) {
    if (!atmoCtx || !atmoCanvas) return;
    var w = viewportW;
    var h = viewportH;
    var cfg = WORLD_CONFIGS[resolveWorldKey(currentWorld)];
    var canBlit = typeof atmoCtx.drawImage === 'function';

    if (!staticLightCanvas || staticBakedWorld !== cfg.key) {
      bakeStaticWorld(cfg.key);
    }

    atmoCtx.save();
    atmoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    atmoCtx.clearRect(0, 0, w, h);

    // 1. Single drawImage for all pre-baked static world pools, vignette & grain (0 gradients!)
    if (canBlit && staticLightCanvas) {
      atmoCtx.globalAlpha = clamp(worldFade, 0, 1);
      atmoCtx.drawImage(staticLightCanvas, 0, 0, w, h);
    }

    // 2. Dynamic swaying/sweeping volumetric beams via cached sprites (0 gradients!)
    var beams = cfg.beams || [];
    for (var i = 0; i < beams.length; i += 1) {
      drawDynamicBeam(atmoCtx, beams[i], w, h, t, worldFade);
    }

    // 3. Cursor / touch volumetric lamplight pool via cached sprite (0 gradients!)
    if (canBlit) {
      var spotSp = getSpotSprite(cfg.spotColor);
      if (spotSp) {
        var sx = spotX * w;
        var sy = spotY * h;
        var sr = Math.max(w, h) * cfg.spotRadius;
        atmoCtx.globalAlpha = clamp(cfg.spotAlpha * worldFade, 0, 1);
        atmoCtx.drawImage(spotSp, sx - sr, sy - sr, sr * 2, sr * 2);
      }
    }

    // 4. Ambient particles via cached sprites / flat geometry (0 gradients!)
    if (includeParticles) {
      for (var j = 0; j < bgParticles.length; j += 1) {
        drawBgParticle(atmoCtx, bgParticles[j], w, h, t, worldFade);
      }
    }

    atmoCtx.globalAlpha = 1;
    atmoCtx.restore();
  }

  function renderStaticAtmosphere() {
    worldFade = 1;
    renderAtmosphere(1.2, false);
  }

  /* ------------------------------------------------------------------------
     Foreground 60fps FX Renderer (#clFxCanvas: Bursts, Flashes, Stamps)
     ------------------------------------------------------------------------ */
  function hasActiveFx() {
    return fxParticles.length > 0 || fxRings.length > 0 || fxStamps.length > 0 || fxFlashes.length > 0;
  }

  function spawnBurst(x, y, presetName, opts) {
    var preset = BURST_PRESETS[presetName] || BURST_PRESETS.gold;
    var bx = (typeof x === 'number' && isFinite(x)) ? x : viewportW * 0.5;
    var by = (typeof y === 'number' && isFinite(y)) ? y : viewportH * 0.5;
    var minR = 0;
    if (typeof opts === 'number' && isFinite(opts)) {
      minR = clamp(opts, 0, 260);
    } else if (opts && typeof opts === 'object' && isFinite(Number(opts.minR))) {
      minR = clamp(Number(opts.minR), 0, 260);
    }

    // Expanding luminous halo / shockwave ring
    if (fxRings.length >= 10) fxRings.shift();
    fxRings.push({
      x: bx,
      y: by,
      r: Math.max(8, minR),
      maxR: Math.max(preset.ringMaxR, minR + 72),
      life: 0,
      maxLife: preset.doubleRing ? 0.52 : 0.42,
      color: preset.ringColor,
      width: preset.doubleRing ? 3.4 : 2.6,
      additive: Boolean(preset.additive)
    });
    if (preset.doubleRing) {
      fxRings.push({
        x: bx,
        y: by,
        r: Math.max(2, minR * 0.72),
        maxR: Math.max(preset.ringMaxR * 0.68, minR + 46),
        life: -0.06,
        maxLife: 0.44,
        color: '255,248,220',
        width: 2.2,
        additive: true
      });
    }

    var count = preset.count;
    var overflow = (fxParticles.length + count) - MAX_FX_PARTICLES;
    if (overflow > 0) {
      fxParticles.splice(0, Math.min(overflow, fxParticles.length));
    }

    var toAdd = Math.min(count, MAX_FX_PARTICLES - fxParticles.length);
    fxDirty = true;
    for (var i = 0; i < toAdd; i += 1) {
      var angle = (i / Math.max(1, toAdd)) * TWO_PI + rand(-0.28, 0.28);
      var speed = rand(preset.speedMin, preset.speedMax);
      var upwardBias = preset.shape === 'ribbon' ? -130 : (minR > 0 ? -18 : -45);
      var spawnDist = minR > 0 ? (minR + rand(0, 10)) : rand(0, 6);
      fxParticles.push({
        x: bx + Math.cos(angle) * spawnDist,
        y: by + Math.sin(angle) * spawnDist,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + upwardBias,
        gravity: preset.gravity,
        drag: preset.drag,
        size: preset.shape === 'ribbon' ? rand(6.0, 10.0) : (preset.shape === 'shard' ? rand(4.0, 7.2) : rand(3.2, 6.2)),
        rot: rand(0, TWO_PI),
        spin: rand(-9, 9),
        flutterPhase: rand(0, TWO_PI),
        life: 0,
        maxLife: rand(preset.lifeMin, preset.lifeMax),
        color: preset.colors[i % preset.colors.length],
        glowRgb: preset.glowRgb || '',
        additive: Boolean(preset.additive),
        shape: preset.shape
      });
    }
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function stepAndRenderFx(dt) {
    if (!fxCtx || !fxCanvas) {
      fxParticles.length = 0;
      fxRings.length = 0;
      fxStamps.length = 0;
      fxFlashes.length = 0;
      fxDirty = false;
      return;
    }

    var w = viewportW;
    var h = viewportH;
    var cfg = WORLD_CONFIGS[resolveWorldKey(currentWorld)];
    var isDarkWorld = cfg.lightMode !== 'light';
    var canBlit = typeof fxCtx.drawImage === 'function';

    fxDirty = true;
    fxCtx.save();
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, w, h);

    // 1. Screen Flashes / Dim Pulses (0 gradients!)
    for (var fIdx = fxFlashes.length - 1; fIdx >= 0; fIdx -= 1) {
      var fl = fxFlashes[fIdx];
      fl.life += dt;
      if (fl.life >= fl.maxLife) {
        fxFlashes.splice(fIdx, 1);
        continue;
      }
      var fp = clamp(fl.life / fl.maxLife, 0, 1);
      var env = fp < 0.14 ? (fp / 0.14) : Math.pow(1 - (fp - 0.14) / 0.86, 1.85);
      var fa = clamp(fl.alpha * env, 0, 0.85);
      if (fa > 0.004) {
        fxCtx.fillStyle = 'rgba(' + fl.rgb + ',' + fa.toFixed(4) + ')';
        fxCtx.fillRect(0, 0, w, h);
      }
    }

    // 2. Luminous Halo / Shockwave Rings
    for (var rIdx = fxRings.length - 1; rIdx >= 0; rIdx -= 1) {
      var ring = fxRings[rIdx];
      ring.life += dt;
      if (ring.life >= ring.maxLife) {
        fxRings.splice(rIdx, 1);
        continue;
      }
      if (ring.life < 0) continue;
      var rp = clamp(ring.life / ring.maxLife, 0, 1);
      var easeOut = 1 - Math.pow(1 - rp, 3);
      var curR = ring.r + (ring.maxR - ring.r) * easeOut;
      var ra = (1 - rp) * 0.78;
      fxCtx.save();
      if (isDarkWorld && ring.additive && typeof fxCtx.globalCompositeOperation !== 'undefined') {
        fxCtx.globalCompositeOperation = 'lighter';
      }
      fxCtx.strokeStyle = 'rgba(' + ring.color + ',' + ra.toFixed(4) + ')';
      fxCtx.lineWidth = Math.max(1.0, ring.width * (1 - rp * 0.6));
      fxCtx.beginPath();
      fxCtx.arc(ring.x, ring.y, curR, 0, TWO_PI);
      fxCtx.stroke();
      fxCtx.restore();
    }

    // 3. Burst Particles (with additive 'lighter' spark glow pass on dark worlds)
    var dragPow = dt * 60;
    for (var i = fxParticles.length - 1; i >= 0; i -= 1) {
      var p = fxParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        fxParticles.splice(i, 1);
        continue;
      }
      var dragScale = Math.pow(p.drag, dragPow);
      p.vx *= dragScale;
      p.vy = p.vy * dragScale + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;

      var prog = p.life / p.maxLife;
      var alpha = prog < 0.72 ? 1 : (1 - (prog - 0.72) / 0.28);
      if (alpha <= 0.01) continue;

      fxCtx.save();
      if (isDarkWorld && p.additive && typeof fxCtx.globalCompositeOperation !== 'undefined') {
        fxCtx.globalCompositeOperation = 'lighter';
      }
      fxCtx.globalAlpha = clamp(alpha, 0, 1);

      // Soft additive glow disc behind bright sparks/stars (0 gradients — cached sprite!)
      if (isDarkWorld && p.additive && p.glowRgb && canBlit) {
        var gsp = getGlowDiscSprite(p.glowRgb);
        if (gsp) {
          var gr = p.size * 2.5;
          fxCtx.globalAlpha = clamp(alpha * 0.55, 0, 1);
          fxCtx.drawImage(gsp, p.x - gr, p.y - gr, gr * 2, gr * 2);
          fxCtx.globalAlpha = clamp(alpha, 0, 1);
        }
      }

      fxCtx.translate(p.x, p.y);
      fxCtx.fillStyle = p.color;

      if (p.shape === 'streak') {
        var ang = Math.atan2(p.vy, p.vx);
        var len = Math.max(6, Math.min(22, Math.hypot(p.vx, p.vy) * 0.048));
        fxCtx.rotate(ang);
        fxCtx.fillRect(-len, -p.size * 0.30, len, p.size * 0.60);
      } else if (p.shape === 'ribbon') {
        fxCtx.rotate(p.rot);
        var twist = Math.cos(p.life * 9 + p.flutterPhase);
        fxCtx.scale(Math.max(0.24, Math.abs(twist)), 1);
        fxCtx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      } else if (p.shape === 'shard') {
        fxCtx.rotate(p.rot);
        fxCtx.beginPath();
        fxCtx.moveTo(-p.size * 0.65, -p.size * 0.4);
        fxCtx.lineTo(p.size * 0.7, -p.size * 0.15);
        fxCtx.lineTo(p.size * 0.35, p.size * 0.6);
        fxCtx.lineTo(-p.size * 0.5, p.size * 0.45);
        fxCtx.closePath();
        fxCtx.fill();
      } else {
        // 4-point brass star diamond
        fxCtx.rotate(p.rot);
        var s = p.size * (1 - prog * 0.28);
        fxCtx.beginPath();
        fxCtx.moveTo(0, -s);
        fxCtx.lineTo(s * 0.34, -s * 0.34);
        fxCtx.lineTo(s, 0);
        fxCtx.lineTo(s * 0.34, s * 0.34);
        fxCtx.lineTo(0, s);
        fxCtx.lineTo(-s * 0.34, s * 0.34);
        fxCtx.lineTo(-s, 0);
        fxCtx.lineTo(-s * 0.34, -s * 0.34);
        fxCtx.closePath();
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    // 4. Kinetic Playbill / Soundboard Ink Stamps
    var domStampPresent = false;
    if (fxStamps.length > 0 && hasDom() && typeof document.querySelector === 'function') {
      try { domStampPresent = Boolean(document.querySelector('.cl-sb-stamp')); } catch (_) { domStampPresent = false; }
    }
    for (var sIdx = fxStamps.length - 1; sIdx >= 0; sIdx -= 1) {
      var st = fxStamps[sIdx];
      if (st.dedupeDomStamp && domStampPresent) {
        fxStamps.splice(sIdx, 1);
        continue;
      }
      st.life += dt;
      if (st.life >= st.maxLife) {
        fxStamps.splice(sIdx, 1);
        continue;
      }
      var sp = clamp(st.life / st.maxLife, 0, 1);
      var scale = 1;
      var alphaSt = 1;
      var liftY = 0;

      if (sp < 0.12) {
        // Elastic stamp slam
        var tIn = sp / 0.12;
        scale = 1.75 - 0.80 * (1 - Math.pow(1 - tIn, 3));
        alphaSt = clamp(tIn * 1.6, 0, 1);
      } else if (sp < 0.20) {
        var tSettle = (sp - 0.12) / 0.08;
        scale = 0.95 + 0.05 * tSettle;
      } else if (sp > 0.74) {
        var tOut = (sp - 0.74) / 0.26;
        alphaSt = 1 - tOut;
        scale = 1 + 0.06 * tOut;
        liftY = -14 * tOut;
      } else {
        liftY = -4 * ((sp - 0.20) / 0.54);
      }

      var cx = st.x * w;
      var cy = st.y * h + liftY;
      var fontSize = clamp(Math.round(w * 0.032), 24, 42);
      var subSize = Math.max(12, Math.round(fontSize * 0.38));

      fxCtx.save();
      fxCtx.globalAlpha = clamp(alphaSt, 0, 1);
      fxCtx.translate(cx, cy);
      fxCtx.rotate(st.angle);
      fxCtx.scale(scale * st.scale, scale * st.scale);

      fxCtx.font = '800 ' + fontSize + 'px Fraunces, Georgia, serif';
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';

      var textW = (typeof fxCtx.measureText === 'function')
        ? fxCtx.measureText(st.text).width
        : (st.text.length * fontSize * 0.62);
      var padX = 28;
      var boxW = Math.min(w * 0.84, Math.max(168, textW + padX * 2));
      var boxH = st.subtext ? (fontSize + subSize + 30) : (fontSize + 28);

      // Lacquered double-bordered theater plaque
      drawRoundedRectPath(fxCtx, -boxW * 0.5, -boxH * 0.5, boxW, boxH, 16);
      fxCtx.fillStyle = st.bg;
      fxCtx.fill();
      fxCtx.lineWidth = 2.5;
      fxCtx.strokeStyle = st.border;
      fxCtx.stroke();

      drawRoundedRectPath(fxCtx, -boxW * 0.5 + 5, -boxH * 0.5 + 5, boxW - 10, boxH - 10, 11);
      fxCtx.lineWidth = 1;
      fxCtx.strokeStyle = 'rgba(255,244,206,0.34)';
      fxCtx.stroke();

      if (typeof fxCtx.fillText === 'function') {
        fxCtx.fillStyle = st.color;
        fxCtx.fillText(st.text, 0, st.subtext ? (-subSize * 0.55) : 1);
        if (st.subtext) {
          fxCtx.font = '700 ' + subSize + 'px "Plus Jakarta Sans", system-ui, sans-serif';
          fxCtx.fillStyle = 'rgba(250,245,236,0.84)';
          fxCtx.fillText(st.subtext, 0, fontSize * 0.52);
        }
      }
      fxCtx.restore();
    }

    fxCtx.restore();
    if (!hasActiveFx()) {
      fxDirty = false;
    }
  }

  /* ------------------------------------------------------------------------
     Danger Heartbeat Vignette
     ------------------------------------------------------------------------ */
  function applyDangerVisual(t) {
    if (!dangerEl) return;
    if (dangerLevel <= 0.001) {
      dangerEl.style.opacity = '0';
      try {
        dangerEl.style.setProperty('--cl-danger-level', '0');
      } catch (_) { /* ignore */ }
      return;
    }

    var bpm = 68 + dangerLevel * 58;
    var beatPhase = (t * (bpm / 60)) % 1;
    var beat1 = Math.exp(-Math.pow((beatPhase - 0.14) * 14, 2));
    var beat2 = 0.62 * Math.exp(-Math.pow((beatPhase - 0.30) * 16, 2));
    var pulse = enabled ? (0.72 + 0.28 * Math.min(1, beat1 + beat2)) : 0.85;
    var op = clamp(dangerLevel * 0.88 * pulse, 0, 0.94);

    dangerEl.style.opacity = op.toFixed(3);
    try {
      dangerEl.style.setProperty('--cl-danger-level', dangerLevel.toFixed(3));
    } catch (_) { /* ignore */ }
  }

  function syncBgmDanger(level) {
    if (Math.abs(level - lastBgmDanger) < 0.01) return;
    lastBgmDanger = level;
    try {
      if (global && global.CL_ART && global.CL_ART.BGM && typeof global.CL_ART.BGM.setDanger === 'function') {
        global.CL_ART.BGM.setDanger(level);
      }
    } catch (_) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     Dual-Cadence Loop (Idle ~15fps Timer <-> Active 60fps rAF)
     ------------------------------------------------------------------------ */
  function needsLoop() {
    if (destroyed || !mounted || isDocumentHidden()) return false;
    return enabled || hasActiveFx();
  }

  function needsHighFps() {
    if (hasActiveFx()) return true;
    if (dangerLevel > 0.001) return true;
    if (worldFade < 0.995) return true;
    if (shakeRafId) return true;
    if (lastPointerMoveMs > 0 && (nowMs() - lastPointerMoveMs) < POINTER_ACTIVE_MS) return true;
    return false;
  }

  function stopLoop() {
    if (rafId && typeof global.cancelAnimationFrame === 'function') {
      global.cancelAnimationFrame(rafId);
    }
    rafId = 0;
    if (idleTimerId) {
      clearTimeout(idleTimerId);
      idleTimerId = 0;
    }
  }

  function scheduleNextFrame() {
    if (!needsLoop()) {
      stopLoop();
      return;
    }
    if (needsHighFps()) {
      if (idleTimerId) {
        clearTimeout(idleTimerId);
        idleTimerId = 0;
      }
      if (!rafId && typeof global.requestAnimationFrame === 'function') {
        rafId = global.requestAnimationFrame(onRafTick);
      }
    } else {
      if (rafId && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (!idleTimerId) {
        idleTimerId = setTimeout(onIdleTick, IDLE_INTERVAL_MS);
      }
    }
  }

  function promoteToHighFps() {
    if (!needsLoop()) return;
    if (idleTimerId) {
      clearTimeout(idleTimerId);
      idleTimerId = 0;
    }
    if (!rafId && typeof global.requestAnimationFrame === 'function') {
      lastFrameTs = 0;
      rafId = global.requestAnimationFrame(onRafTick);
    }
  }

  function stepFrame(ts, isIdleTick) {
    var dt = (lastFrameTs > 0 && ts > lastFrameTs)
      ? clamp((ts - lastFrameTs) / 1000, 0.004, isIdleTick ? 0.10 : 0.05)
      : (isIdleTick ? (IDLE_INTERVAL_MS / 1000) : 0.016);
    lastFrameTs = ts;
    elapsedSec += dt;

    // Smooth cursor/touch specular lerp (0.09 @ 60fps, frame-rate independent)
    var lerpFactor = 1 - Math.pow(1 - POINTER_LERP, dt * 60);
    spotX += (pointerTargetX - spotX) * lerpFactor;
    spotY += (pointerTargetY - spotY) * lerpFactor;
    updateSpotVars(false);

    // Ambient canvas repaint: every idle ~15fps tick, or throttled to ~30fps during 60fps FX bursts
    if (enabled) {
      var bgDelta = ts - lastBgRenderTs;
      if (bgForceDraw || isIdleTick || lastBgRenderTs === 0 || bgDelta < 0 || bgDelta >= 32) {
        var bgDt = (lastBgRenderTs > 0 && bgDelta > 0) ? clamp(bgDelta / 1000, 0.008, 0.10) : dt;
        lastBgRenderTs = ts;
        bgForceDraw = false;
        if (worldFade < 1) {
          worldFade = Math.min(1, worldFade + bgDt * 3.8);
        }
        stepBgParticles(bgDt, elapsedSec);
        renderAtmosphere(elapsedSec, true);
        if (dangerLevel > 0.001) {
          applyDangerVisual(elapsedSec);
        }
      }
    }

    // Active FX bursts/stamps/flashes run at full 60fps; clear #clFxCanvas ONCE when finished
    if (hasActiveFx()) {
      stepAndRenderFx(dt);
    } else if (fxDirty && fxCtx && fxCanvas) {
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.clearRect(0, 0, viewportW, viewportH);
      fxDirty = false;
    }

    scheduleNextFrame();
  }

  function onRafTick(ts) {
    rafId = 0;
    if (!needsLoop()) return;
    stepFrame(typeof ts === 'number' ? ts : nowMs(), false);
  }

  function onIdleTick() {
    idleTimerId = 0;
    if (!needsLoop()) return;
    stepFrame(nowMs(), true);
  }

  /* ------------------------------------------------------------------------
     Screen Shake (Smooth Damped Transform on #stageView / #clApp)
     ------------------------------------------------------------------------ */
  function resolveShakeTarget() {
    if (!hasDom()) return null;
    var stage = document.getElementById('stageView');
    if (stage && stage.style && stage.style.display !== 'none') {
      return stage;
    }
    return document.getElementById('clApp');
  }

  function clearShake() {
    if (shakeRafId && typeof global.cancelAnimationFrame === 'function') {
      global.cancelAnimationFrame(shakeRafId);
    }
    shakeRafId = 0;
    if (shakeTarget && shakeTarget.style) {
      shakeTarget.style.transform = shakePrevTransform || '';
    }
    shakeTarget = null;
    shakePrevTransform = '';
  }

  function screenShake(px, ms) {
    var amp = (typeof px === 'number' && isFinite(px)) ? clamp(px, 0, 24) : 6;
    var dur = (typeof ms === 'number' && isFinite(ms)) ? clamp(ms, 40, 1200) : 260;
    if (amp <= 0 || !enabled || isInstantMode() || !hasDom()) return;
    if (typeof global.requestAnimationFrame !== 'function') return;

    clearShake();
    var target = resolveShakeTarget();
    if (!target || !target.style) return;

    shakeTarget = target;
    shakePrevTransform = target.style.transform || '';
    var start = nowMs();

    function stepShake() {
      shakeRafId = 0;
      if (!shakeTarget || !shakeTarget.style) return;
      var p = clamp((nowMs() - start) / dur, 0, 1);
      if (p >= 1) {
        clearShake();
        return;
      }
      var decay = Math.exp(-3.6 * p) * (1 - p);
      var dx = Math.sin(p * Math.PI * 5.2) * amp * decay;
      var dy = Math.cos(p * Math.PI * 4.4) * amp * 0.65 * decay;
      shakeTarget.style.transform = (shakePrevTransform ? shakePrevTransform + ' ' : '') +
        'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
      shakeRafId = global.requestAnimationFrame(stepShake);
    }

    shakeRafId = global.requestAnimationFrame(stepShake);
  }

  /* ------------------------------------------------------------------------
     Playbill Curtain Entrance (360ms Velvet/Lamp-Dim Transition)
     ------------------------------------------------------------------------ */
  function clearCurtainTimers() {
    if (curtainMidTimer) {
      clearTimeout(curtainMidTimer);
      curtainMidTimer = 0;
    }
    if (curtainDoneTimer) {
      clearTimeout(curtainDoneTimer);
      curtainDoneTimer = 0;
    }
  }

  function enterStage(opts) {
    var o = (opts && typeof opts === 'object') ? opts : {};
    var onMidpoint = typeof o.onMidpoint === 'function' ? o.onMidpoint : null;
    var onDone = typeof o.onDone === 'function' ? o.onDone : null;
    var targetWorld = o.world ? String(o.world) : '';

    clearCurtainTimers();
    curtainToken += 1;
    var myToken = curtainToken;

    if (!mounted && hasDom() && document.body) {
      mountDom();
    }

    if (isInstantMode() || !hasDom() || !curtainEl) {
      if (targetWorld) setWorld(targetWorld);
      safeCall(onMidpoint);
      safeCall(onDone);
      return;
    }

    var lang = detectLang(o.lang);
    var defaultKicker = lang === 'zh'
      ? readVoice('v11.curtain.enter', 'zh', '\u5927\u5e55\u6b63\u5728\u62c9\u5f00')
      : readVoice('v11.curtain.enter', 'en', 'Curtain Rising');

    var kicker = (o.kicker != null && String(o.kicker).trim()) ? String(o.kicker).trim() : defaultKicker;
    if (lang !== 'zh' && /[\u4e00-\u9fff]/.test(kicker)) {
      kicker = defaultKicker;
    }
    var title = o.title != null ? String(o.title).trim() : '';

    if (curtainKickerEl) curtainKickerEl.textContent = kicker;
    if (curtainTitleEl) {
      curtainTitleEl.textContent = title;
      curtainTitleEl.style.display = title ? '' : 'none';
    }
    if (curtainArtEl) {
      if (isSafeEmbeddedImage(o.artworkUrl)) {
        curtainArtEl.style.backgroundImage = 'url("' + String(o.artworkUrl).replace(/"/g, '\\"') + '")';
        curtainArtEl.style.opacity = '0.28';
      } else {
        curtainArtEl.style.backgroundImage = 'none';
        curtainArtEl.style.opacity = '0';
      }
    }

    curtainEl.classList.remove('is-opening');
    curtainEl.classList.add('is-active', 'is-closing');
    curtainEl.setAttribute('data-phase', 'closing');

    curtainMidTimer = setTimeout(function () {
      if (myToken !== curtainToken) return;
      curtainMidTimer = 0;
      if (targetWorld) setWorld(targetWorld);
      safeCall(onMidpoint);
      if (curtainEl) {
        curtainEl.classList.remove('is-active', 'is-closing');
        curtainEl.classList.add('is-opening');
        curtainEl.setAttribute('data-phase', 'opening');
      }
    }, 160);

    curtainDoneTimer = setTimeout(function () {
      if (myToken !== curtainToken) return;
      curtainDoneTimer = 0;
      if (curtainEl) {
        curtainEl.classList.remove('is-active', 'is-closing', 'is-opening');
        curtainEl.removeAttribute('data-phase');
      }
      safeCall(onDone);
    }, 360);
  }

  /* ------------------------------------------------------------------------
     Suspense Reveal (Spotlight Tighten + Drumroll + Micro Tremble + Gold Flash)
     ------------------------------------------------------------------------ */
  function playDrumroll() {
    try {
      if (global && global.CL_ART && global.CL_ART.SFX && typeof global.CL_ART.SFX.drumroll === 'function') {
        global.CL_ART.SFX.drumroll();
      }
    } catch (_) { /* ignore */ }
  }

  function normalizeSuspenseArgs(arg0, arg1, arg2, arg3) {
    if (arg0 && typeof arg0 === 'object') {
      return arg0;
    }
    if (typeof arg0 === 'function') {
      return { onReveal: arg0 };
    }
    var out = {};
    if (typeof arg0 === 'string') out.labelEn = arg0;
    if (typeof arg1 === 'string') out.labelZh = arg1;
    else if (typeof arg1 === 'function') out.onReveal = arg1;
    else if (typeof arg1 === 'number') out.durationMs = arg1;

    if (typeof arg2 === 'function') out.onReveal = arg2;
    else if (typeof arg2 === 'number') out.durationMs = arg2;
    else if (arg2 && typeof arg2 === 'object') {
      if (arg2.durationMs != null) out.durationMs = arg2.durationMs;
      if (typeof arg2.onReveal === 'function') out.onReveal = arg2.onReveal;
      if (typeof arg2.preset === 'string') out.preset = arg2.preset;
      if (typeof arg2.lang === 'string') out.lang = arg2.lang;
    }

    if (typeof arg3 === 'function') out.onReveal = arg3;
    return out;
  }

  function flushPendingSuspense() {
    if (suspenseRevealTimer) {
      clearTimeout(suspenseRevealTimer);
      suspenseRevealTimer = 0;
    }
    if (suspenseCleanupTimer) {
      clearTimeout(suspenseCleanupTimer);
      suspenseCleanupTimer = 0;
    }
    if (suspenseEl) {
      suspenseEl.classList.remove('is-active', 'is-flash');
    }
    if (pendingSuspenseCb) {
      var cb = pendingSuspenseCb;
      pendingSuspenseCb = null;
      safeCall(cb);
    }
  }

  function suspenseReveal(arg0, arg1, arg2, arg3) {
    var o = normalizeSuspenseArgs(arg0, arg1, arg2, arg3);
    var onReveal = typeof o.onReveal === 'function' ? o.onReveal : null;
    var preset = (typeof o.preset === 'string' && BURST_PRESETS[o.preset]) ? o.preset : 'gold';
    var durationMs = (o.durationMs != null && isFinite(Number(o.durationMs)))
      ? clamp(Number(o.durationMs), 180, 2400)
      : 560;

    flushPendingSuspense();
    suspenseToken += 1;
    var myToken = suspenseToken;

    if (!mounted && hasDom() && document.body) {
      mountDom();
    }

    playDrumroll();

    if (isInstantMode() || !hasDom() || !suspenseEl) {
      burstAt(null, null, preset, { minR: 48 });
      safeCall(onReveal);
      return;
    }

    var lang = detectLang(o.lang);
    var fallbackEn = readVoice('v11.suspense.drumroll', 'en', 'Drumroll please\u2026');
    var fallbackZh = readVoice('v11.suspense.drumroll', 'zh', '\u9f13\u70b9\u54cd\u8d77\u2026');
    var labelText = lang === 'zh'
      ? (o.labelZh || o.label || o.labelEn || fallbackZh)
      : (o.labelEn || o.label || fallbackEn);

    if (lang !== 'zh' && /[\u4e00-\u9fff]/.test(String(labelText))) {
      labelText = fallbackEn;
    }

    if (suspenseLabelEl) suspenseLabelEl.textContent = String(labelText);
    suspenseEl.classList.remove('is-flash');
    suspenseEl.classList.add('is-active');

    if (enabled) {
      screenShake(2.2, Math.min(durationMs - 40, 420));
    }

    pendingSuspenseCb = onReveal;

    suspenseRevealTimer = setTimeout(function () {
      if (myToken !== suspenseToken) return;
      suspenseRevealTimer = 0;
      var cb = pendingSuspenseCb;
      pendingSuspenseCb = null;

      if (suspenseEl) suspenseEl.classList.add('is-flash');
      burstAt(null, null, preset, { minR: 54 });
      safeCall(cb);

      suspenseCleanupTimer = setTimeout(function () {
        if (myToken !== suspenseToken) return;
        suspenseCleanupTimer = 0;
        if (suspenseEl) {
          suspenseEl.classList.remove('is-active', 'is-flash');
        }
      }, 240);
    }, durationMs);
  }

  /* ------------------------------------------------------------------------
     V12 Dramatic FX API: flash, stampText, triggerSoundboardFx
     ------------------------------------------------------------------------ */
  function flash(rgb, alpha, ms) {
    var rgbStr = '255,232,170';
    var peakAlpha = 0.26;
    var durMs = 240;

    if (rgb && typeof rgb === 'object') {
      rgbStr = normalizeRgb(rgb.rgb || rgb.color, '255,232,170');
      if (isFinite(Number(rgb.alpha))) peakAlpha = clamp(Number(rgb.alpha), 0.02, 0.85);
      if (isFinite(Number(rgb.ms || rgb.durationMs))) durMs = clamp(Number(rgb.ms || rgb.durationMs), 80, 1200);
    } else {
      rgbStr = normalizeRgb(rgb, '255,232,170');
      if (alpha != null && isFinite(Number(alpha))) peakAlpha = clamp(Number(alpha), 0.02, 0.85);
      if (ms != null && isFinite(Number(ms))) durMs = clamp(Number(ms), 80, 1200);
    }

    if (!enabled || checkReducedMotion() || !hasDom()) return;
    if (!mounted && document.body) mountDom();
    if (!mounted) return;

    if (fxFlashes.length >= 4) fxFlashes.shift();
    fxFlashes.push({
      rgb: rgbStr,
      alpha: peakAlpha,
      life: 0,
      maxLife: durMs / 1000
    });
    fxDirty = true;
    if (!isDocumentHidden()) {
      promoteToHighFps();
    }
  }

  function stampText(text, opts) {
    var o = (opts && typeof opts === 'object') ? opts : {};
    var lang = detectLang(o.lang);
    var raw = '';
    if (text && typeof text === 'object') {
      raw = lang === 'zh' ? (text.zh || text.en || '') : (text.en || text.zh || '');
    } else if (typeof text === 'string') {
      raw = text;
    }
    raw = String(raw || '').trim().slice(0, 32);
    if (!raw) return;

    // Enforce zero stray CJK when lang === 'en'
    if (lang !== 'zh' && /[\u4e00-\u9fff]/.test(raw)) {
      raw = String(o.fallbackEn || 'NICE!').trim();
    }

    var sub = o.subtext || o.sender || '';
    sub = String(sub || '').trim().slice(0, 24);
    if (lang !== 'zh' && sub && /[\u4e00-\u9fff]/.test(sub)) {
      sub = '';
    }

    if (!enabled || !hasDom()) return;
    if (!mounted && document.body) mountDom();
    if (!mounted) return;

    if (fxStamps.length >= MAX_FX_STAMPS) fxStamps.shift();
    var durMs = (o.durationMs != null && isFinite(Number(o.durationMs)))
      ? clamp(Number(o.durationMs), 400, 2600)
      : 1150;

    var nx = (typeof o.x === 'number' && isFinite(o.x))
      ? (o.x > 1 ? clamp(o.x / Math.max(1, viewportW), 0.12, 0.88) : clamp(o.x, 0.12, 0.88))
      : 0.50;
    var ny = (typeof o.y === 'number' && isFinite(o.y))
      ? (o.y > 1 ? clamp(o.y / Math.max(1, viewportH), 0.14, 0.86) : clamp(o.y, 0.14, 0.86))
      : 0.24;

    fxStamps.push({
      text: raw,
      subtext: sub,
      x: nx,
      y: ny,
      angle: (typeof o.angle === 'number' && isFinite(o.angle)) ? o.angle : rand(-0.09, 0.09),
      scale: (typeof o.scale === 'number' && isFinite(o.scale)) ? clamp(o.scale, 0.6, 1.6) : 1,
      color: typeof o.color === 'string' ? o.color : '#FBE4A2',
      border: typeof o.border === 'string' ? o.border : '#F4C35C',
      bg: typeof o.bg === 'string' ? o.bg : 'rgba(18, 10, 28, 0.92)',
      dedupeDomStamp: Boolean(o.dedupeDomStamp),
      life: 0,
      maxLife: durMs / 1000
    });
    fxDirty = true;
    if (!isDocumentHidden()) {
      promoteToHighFps();
    }
  }

  function triggerSoundboardFx(clip, senderName) {
    var key = String(clip || '').trim().toLowerCase();
    var spec = SOUNDBOARD_FX_MAP[key];
    if (!spec) return false;

    var lang = detectLang();
    var label = lang === 'zh' ? spec.zh : spec.en;
    if (lang !== 'zh' && /[\u4e00-\u9fff]/.test(label)) {
      label = spec.en;
    }

    var sender = (typeof senderName === 'string' && senderName.trim()) ? senderName.trim().slice(0, 22) : '';

    if (spec.flashRgb) {
      flash(spec.flashRgb, spec.flashAlpha || 0.24, spec.flashMs || 220);
    }
    if (spec.burst) {
      burstAt(null, null, spec.burst, { minR: spec.minR || 48 });
    }
    if (spec.burst2) {
      burstAt(null, null, spec.burst2, { minR: (spec.minR || 48) + 8 });
    }
    if (spec.shakePx) {
      screenShake(spec.shakePx, spec.shakeMs || 220);
    }
    var hasDomStamp = false;
    if (hasDom() && typeof document.querySelector === 'function') {
      try { hasDomStamp = Boolean(document.querySelector('.cl-sb-stamp')); } catch (_) { hasDomStamp = false; }
    }
    if (!hasDomStamp) {
      stampText(label, {
        subtext: sender,
        color: spec.color,
        border: spec.border,
        bg: spec.bg,
        lang: lang,
        fallbackEn: spec.en,
        dedupeDomStamp: true
      });
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     Public Contract Methods
     ------------------------------------------------------------------------ */
  function setWorld(worldKey) {
    worldExplicitlySet = true;
    var resolved = resolveWorldKey(worldKey);
    var changed = resolved !== currentWorld;
    currentWorld = resolved;
    if (changed) {
      worldFade = enabled ? 0.25 : 1;
      seedBgParticles(currentWorld);
      if (mounted) {
        bakeStaticWorld(currentWorld);
      }
    }
    bgForceDraw = true;
    if (mounted) {
      if (enabled && !isDocumentHidden()) {
        if (changed) promoteToHighFps();
        else scheduleNextFrame();
      } else {
        renderStaticAtmosphere();
      }
    }
    return currentWorld;
  }

  function setTheme(theme) {
    themeExplicitlySet = true;
    var norm = (theme === 'paper' || theme === 'day') ? 'paper' : 'plum';
    currentTheme = norm;
    if (isHubWorld(currentWorld)) {
      var nextHub = norm === 'paper' ? 'hub-sunlit' : 'hub';
      setWorld(nextHub);
    }
    return currentTheme;
  }

  function setEnabled(bool) {
    var next = Boolean(bool);
    userEnabledOverride = next;
    enabled = next;
    writeStoredEnabled(next);

    if (mounted) {
      bgForceDraw = true;
      if (enabled && !isDocumentHidden()) {
        if (bgParticles.length === 0) seedBgParticles(currentWorld);
        renderAtmosphere(elapsedSec, true);
        scheduleNextFrame();
      } else {
        if (!needsLoop()) stopLoop();
        renderStaticAtmosphere();
      }
    }
    return enabled;
  }

  function isEnabled() {
    return Boolean(enabled);
  }

  function setDanger(level) {
    var num = Number(level);
    var clamped = isFinite(num) ? clamp(num, 0, 1) : 0;
    dangerLevel = clamped;
    syncBgmDanger(clamped);

    if (mounted) {
      applyDangerVisual(elapsedSec);
      if (clamped > 0.001 && enabled && !isDocumentHidden()) {
        promoteToHighFps();
      } else if (!needsLoop()) {
        stopLoop();
      } else {
        scheduleNextFrame();
      }
    }
    return dangerLevel;
  }

  function burstAt(a, b, c, d) {
    // Ergonomic overload support:
    // burstAt(x, y, preset, opts) | burstAt(null, preset, opts) | burstAt(preset, opts) | burstAt(el, preset, opts)
    if (a && typeof a === 'object' && typeof a.getBoundingClientRect === 'function') {
      var elPreset = typeof b === 'string' ? b : (typeof c === 'string' ? c : 'gold');
      var elOpts = (typeof b === 'object' && b !== null)
        ? b
        : ((c != null && (typeof c === 'object' || typeof c === 'number')) ? c : d);
      return burstFromEl(a, elPreset, elOpts);
    }

    var x = null;
    var y = null;
    var preset = 'gold';
    var opts = null;

    if (typeof a === 'string') {
      preset = a;
      opts = b;
    } else if (typeof b === 'string') {
      x = typeof a === 'number' ? a : null;
      y = null;
      preset = b;
      opts = c;
    } else {
      x = typeof a === 'number' ? a : null;
      y = typeof b === 'number' ? b : null;
      preset = typeof c === 'string' ? c : 'gold';
      opts = (typeof c === 'object' && c !== null) ? c : d;
    }

    if (!BURST_PRESETS[preset]) preset = 'gold';
    if (!enabled || !hasDom()) return;
    if (!mounted && document.body) mountDom();
    if (!mounted) return;

    spawnBurst(x, y, preset, opts);
    if (!isDocumentHidden()) {
      promoteToHighFps();
    }
  }

  function burstFromEl(el, preset, opts) {
    var name = (typeof preset === 'string' && BURST_PRESETS[preset]) ? preset : 'gold';
    var resolvedOpts = (typeof preset === 'object' && preset !== null) ? preset : opts;
    if (!el || typeof el.getBoundingClientRect !== 'function') {
      burstAt(null, null, name, resolvedOpts);
      return;
    }
    try {
      var rect = el.getBoundingClientRect();
      if (rect && isFinite(rect.left) && isFinite(rect.top) && (rect.width > 0 || rect.height > 0)) {
        burstAt(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, name, resolvedOpts);
        return;
      }
    } catch (_) { /* ignore */ }
    burstAt(null, null, name, resolvedOpts);
  }

  function init() {
    if (mounted) return true;
    return mountDom();
  }

  function destroy() {
    destroyed = true;
    stopLoop();
    if (resizeRafId && typeof global.cancelAnimationFrame === 'function') {
      global.cancelAnimationFrame(resizeRafId);
      resizeRafId = 0;
    }
    clearShake();
    clearCurtainTimers();
    if (suspenseRevealTimer) { clearTimeout(suspenseRevealTimer); suspenseRevealTimer = 0; }
    if (suspenseCleanupTimer) { clearTimeout(suspenseCleanupTimer); suspenseCleanupTimer = 0; }
    pendingSuspenseCb = null;
    unbindListeners();

    var nodes = [atmoCanvas, fxCanvas, dangerEl, suspenseEl, curtainEl, baseStyleEl];
    for (var i = 0; i < nodes.length; i += 1) {
      if (nodes[i] && nodes[i].parentNode) {
        try { nodes[i].parentNode.removeChild(nodes[i]); } catch (_) { /* ignore */ }
      }
    }
    atmoCanvas = atmoCtx = fxCanvas = fxCtx = null;
    staticLightCanvas = staticLightCtx = null;
    staticBakedWorld = '';
    staticBakedW = staticBakedH = 0;
    spriteCache = Object.create(null);
    dangerEl = suspenseEl = suspenseLabelEl = null;
    curtainEl = curtainArtEl = curtainKickerEl = curtainTitleEl = null;
    baseStyleEl = null;
    bgParticles.length = 0;
    fxParticles.length = 0;
    fxRings.length = 0;
    fxStamps.length = 0;
    fxFlashes.length = 0;
    fxDirty = false;
    mounted = false;
  }

  /* ------------------------------------------------------------------------
     Lazy Boot on DOMContentLoaded (or immediately if DOM already ready)
     ------------------------------------------------------------------------ */
  function scheduleBoot() {
    if (!hasDom()) return;
    if (document.readyState !== 'loading') {
      mountDom();
    } else if (typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', function onReady() {
        document.removeEventListener('DOMContentLoaded', onReady);
        mountDom();
      });
    }
  }

  var api = {
    setWorld: setWorld,
    setTheme: setTheme,
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    setDanger: setDanger,
    burstAt: burstAt,
    burstFromEl: burstFromEl,
    screenShake: screenShake,
    enterStage: enterStage,
    suspenseReveal: suspenseReveal,
    stampText: stampText,
    flash: flash,
    triggerSoundboardFx: triggerSoundboardFx,
    getWorld: function () { return currentWorld; },
    getTheme: function () { return currentTheme; },
    getDanger: function () { return dangerLevel; },
    getParticleCounts: function () {
      return {
        bg: bgParticles.length,
        fx: fxParticles.length,
        stamps: fxStamps.length,
        flashes: fxFlashes.length,
        maxBg: MAX_BG_PARTICLES,
        maxFx: MAX_FX_PARTICLES
      };
    },
    WORLDS: WORLD_KEYS.slice(),
    BURST_PRESETS: BURST_PRESET_KEYS.slice(),
    SOUNDBOARD_CLIPS: SOUNDBOARD_CLIP_KEYS.slice(),
    init: init,
    destroy: destroy
  };

  if (global) {
    global.CL_ATMO = api;
  }

  scheduleBoot();
})(typeof window !== 'undefined' ? window : globalThis);
