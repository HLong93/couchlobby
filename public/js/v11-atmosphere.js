/* ==========================================================================
   CouchLobby V11 — 60fps Atmospheric Lighting, Volumetric Spotlight,
   Particle Physics, Playbill Curtain Entrance, Suspense Reveal & Danger
   Vignette Engine.
   Self-contained. Zero external assets. Zero third-party trademarks.
   Exposes window.CL_ATMO.
   ========================================================================== */
(function (global) {
  'use strict';

  var ATMO_MAX_DPR = 1.0;
  var FX_MAX_DPR = 1.25;
  var MAX_BG_PARTICLES = 28;
  var MAX_FX_PARTICLES = 72;
  var BG_FRAME_INTERVAL = 0.05;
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
      spotAlpha: 0.135,
      spotRadius: 0.29,
      grainAlpha: 0.026,
      beams: [
        {
          type: 'pendant',
          x: 0.50, y: -0.06, spread: 0.44, length: 0.94,
          swayAmp: 0.044, swaySpeed: 0.42, phase: 0.0,
          colorInner: '246,198,108', colorOuter: '214,126,56', alpha: 0.175
        },
        {
          type: 'hearth',
          x: 0.50, y: 1.06, radius: 0.56,
          colorInner: '238,132,62', colorOuter: '164,46,38', alpha: 0.125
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
      spotAlpha: 0.105,
      spotRadius: 0.26,
      grainAlpha: 0.014,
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
      spotAlpha: 0.095,
      spotRadius: 0.24,
      grainAlpha: 0.013,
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
      spotAlpha: 0.13,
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
          colorInner: '36,144,108', colorOuter: '14,48,38', alpha: 0.11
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
      spotAlpha: 0.13,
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
          colorInner: '236,184,84', colorOuter: '26,104,76', alpha: 0.105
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
      spotAlpha: 0.12,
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
          y: 0.86, height: 0.22,
          colorInner: '150,174,230', alpha: 0.14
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
          y: 0.21, amp: 0.06, speed: 0.34,
          colorA: '78,224,204', colorB: '164,128,248', colorC: '246,198,96', alpha: 0.15
        },
        {
          type: 'pool',
          x: 0.50, y: 0.46, radius: 0.48,
          colorInner: '79,227,206', colorOuter: '244,195,92', alpha: 0.105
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
      spotAlpha: 0.13,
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
      spotAlpha: 0.13,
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
      spotAlpha: 0.13,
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
      spotAlpha: 0.105,
      spotRadius: 0.26,
      grainAlpha: 0.014,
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
      count: 26,
      ringColor: '244,195,92',
      ringMaxR: 92,
      colors: ['#FFF5CE', '#F9D77F', '#F4C35C', '#D99428', '#FFEAB0'],
      gravity: 210,
      drag: 0.965,
      speedMin: 95,
      speedMax: 320,
      lifeMin: 0.45,
      lifeMax: 0.95,
      shape: 'star'
    },
    wax: {
      count: 22,
      ringColor: '192,46,54',
      ringMaxR: 72,
      colors: ['#A61C28', '#C9303E', '#7E121B', '#E55A52', '#F4C35C'],
      gravity: 460,
      drag: 0.97,
      speedMin: 80,
      speedMax: 270,
      lifeMin: 0.42,
      lifeMax: 0.85,
      shape: 'shard'
    },
    spark: {
      count: 20,
      ringColor: '255,214,126',
      ringMaxR: 64,
      colors: ['#FFFFFF', '#FFF1BA', '#F6C860', '#FF9F68', '#7BE9F8'],
      gravity: 140,
      drag: 0.94,
      speedMin: 150,
      speedMax: 420,
      lifeMin: 0.28,
      lifeMax: 0.58,
      shape: 'streak'
    },
    confetti: {
      count: 38,
      ringColor: '244,195,92',
      ringMaxR: 120,
      colors: ['#F4C35C', '#E04856', '#3EDB99', '#FFF5E0', '#B794F4', '#FF8A65'],
      gravity: 155,
      drag: 0.975,
      speedMin: 120,
      speedMax: 390,
      lifeMin: 0.90,
      lifeMax: 1.65,
      shape: 'ribbon'
    },
    crimson: {
      count: 28,
      ringColor: '226,52,66',
      ringMaxR: 108,
      colors: ['#FF4D5E', '#D11F33', '#FF8A5B', '#F4C35C', '#8E111E'],
      gravity: 260,
      drag: 0.96,
      speedMin: 120,
      speedMax: 360,
      lifeMin: 0.48,
      lifeMax: 0.96,
      shape: 'shard'
    },
    emerald: {
      count: 24,
      ringColor: '62,219,153',
      ringMaxR: 88,
      colors: ['#A6F7D4', '#3EDB99', '#1E9E6E', '#F4C35C', '#D8FFEC'],
      gravity: 175,
      drag: 0.965,
      speedMin: 100,
      speedMax: 310,
      lifeMin: 0.45,
      lifeMax: 0.92,
      shape: 'star'
    },
    shockwave: {
      count: 16,
      ringColor: '250,214,126',
      ringMaxR: 156,
      doubleRing: true,
      colors: ['#FFF7D6', '#F4C35C', '#FFD08A', '#FFFFFF'],
      gravity: 70,
      drag: 0.94,
      speedMin: 170,
      speedMax: 440,
      lifeMin: 0.34,
      lifeMax: 0.66,
      shape: 'streak'
    }
  };

  var BURST_PRESET_KEYS = Object.keys(BURST_PRESETS);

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
  var atmoDpr = 1;
  var fxDpr = 1;

  var atmoCanvas = null;
  var atmoCtx = null;
  var fxCanvas = null;
  var fxCtx = null;
  var fxDirty = false;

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

  var pointerTargetX = 0.52;
  var pointerTargetY = 0.36;
  var spotX = 0.52;
  var spotY = 0.36;
  var lastCssSpotX = -1;
  var lastCssSpotY = -1;

  var rafId = 0;
  var resizeRafId = 0;
  var lastFrameTs = 0;
  var elapsedSec = 0;
  var bgAccum = BG_FRAME_INTERVAL;
  var bgForceDraw = true;
  var worldFade = 1;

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

  function updateRootSpotVars(force) {
    if (!hasDom() || !document.documentElement || !document.documentElement.style) return;
    var px = Math.round(spotX * 1000) / 10;
    var py = Math.round(spotY * 1000) / 10;
    if (!force && Math.abs(px - lastCssSpotX) < 0.1 && Math.abs(py - lastCssSpotY) < 0.1) return;
    lastCssSpotX = px;
    lastCssSpotY = py;
    try {
      document.documentElement.style.setProperty('--cl-spot-x', px.toFixed(1) + '%');
      document.documentElement.style.setProperty('--cl-spot-y', py.toFixed(1) + '%');
    } catch (_) { /* ignore */ }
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
    var rawDpr = Math.max(1, Number(global.devicePixelRatio) || 1);
    atmoDpr = Math.min(rawDpr, ATMO_MAX_DPR);
    fxDpr = Math.min(rawDpr, FX_MAX_DPR);
    dpr = fxDpr;

    var atmoW = Math.max(1, Math.round(viewportW * atmoDpr));
    var atmoH = Math.max(1, Math.round(viewportH * atmoDpr));
    var fxW = Math.max(1, Math.round(viewportW * fxDpr));
    var fxH = Math.max(1, Math.round(viewportH * fxDpr));

    if (atmoCanvas) {
      if (atmoCanvas.width !== atmoW) atmoCanvas.width = atmoW;
      if (atmoCanvas.height !== atmoH) atmoCanvas.height = atmoH;
    }
    if (fxCanvas) {
      if (fxCanvas.width !== fxW || fxCanvas.height !== fxH) {
        fxCanvas.width = fxW;
        fxCanvas.height = fxH;
        fxDirty = false;
      }
    }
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
      var flash = document.createElement('div');
      flash.className = 'cl-suspense-flash';
      var banner = document.createElement('div');
      banner.className = 'cl-suspense-banner';
      var dot = document.createElement('span');
      dot.className = 'cl-suspense-dot';
      suspenseLabelEl = document.createElement('span');
      suspenseLabelEl.className = 'cl-suspense-label';
      banner.appendChild(dot);
      banner.appendChild(suspenseLabelEl);

      suspenseEl.appendChild(vig);
      suspenseEl.appendChild(flash);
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
    updateRootSpotVars(true);
    applyDangerVisual(0);
    bindListeners();

    if (enabled && !isDocumentHidden()) {
      renderAtmosphere(elapsedSec, true);
      ensureLoop();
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
        ensureLoop();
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
      ensureLoop();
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
        p.alpha = rand(0.35, 0.85);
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
        p.alpha = rand(0.045, 0.115);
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

      // Wrap seamlessly at viewport edges
      if (p.x < -0.06) p.x = 1.06;
      else if (p.x > 1.06) p.x = -0.06;
      if (p.y < -0.08) p.y = 1.06;
      else if (p.y > 1.08) p.y = -0.06;
    }
  }

  /* ------------------------------------------------------------------------
     Volumetric Lighting & Background Canvas Renderer (#clAtmoCanvas)
     ------------------------------------------------------------------------ */
  function drawBeam(ctx, beam, w, h, t, fade) {
    var a = beam.alpha * fade;
    if (a <= 0.001) return;

    ctx.save();
    if (beam.type === 'pendant') {
      var ax = beam.x * w;
      var ay = beam.y * h;
      var sway = Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp * w;
      var bx = ax + sway;
      var by = ay + beam.length * h;
      var halfSpread = beam.spread * w;

      var grad = ctx.createLinearGradient(ax, ay, bx, by);
      grad.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * 1.25).toFixed(4) + ')');
      grad.addColorStop(0.42, 'rgba(' + beam.colorInner + ',' + (a * 0.52).toFixed(4) + ')');
      grad.addColorStop(0.78, 'rgba(' + beam.colorOuter + ',' + (a * 0.16).toFixed(4) + ')');
      grad.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ax - w * 0.04, ay);
      ctx.lineTo(ax + w * 0.04, ay);
      ctx.lineTo(bx + halfSpread, by);
      ctx.lineTo(bx - halfSpread, by);
      ctx.closePath();
      ctx.fill();

      // Overhead warm lamp core bloom
      var lampR = Math.max(w, h) * 0.24;
      var lampGrad = ctx.createRadialGradient(ax, Math.max(0, ay + 24), 4, ax, Math.max(0, ay + 24), lampR);
      lampGrad.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * 0.85).toFixed(4) + ')');
      lampGrad.addColorStop(1, 'rgba(' + beam.colorInner + ',0)');
      ctx.fillStyle = lampGrad;
      ctx.beginPath();
      ctx.arc(ax, Math.max(0, ay + 24), lampR, 0, TWO_PI);
      ctx.fill();

    } else if (beam.type === 'hearth') {
      var hx = beam.x * w;
      var hy = beam.y * h;
      var flicker = 0.88 + 0.12 * Math.sin(t * 2.9) * Math.cos(t * 1.7);
      var hr = beam.radius * Math.max(w, h);
      var hg = ctx.createRadialGradient(hx, hy, 8, hx, hy, hr);
      hg.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * flicker).toFixed(4) + ')');
      hg.addColorStop(0.55, 'rgba(' + beam.colorOuter + ',' + (a * 0.35 * flicker).toFixed(4) + ')');
      hg.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);

    } else if (beam.type === 'sunbeam') {
      var sx = (beam.x + Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp) * w;
      var sy = beam.y * h;
      var len = beam.length * Math.max(w, h);
      var halfW = beam.width * w * 0.5;
      var ex = sx + Math.sin(beam.angle) * len;
      var ey = sy + Math.cos(beam.angle) * len;
      var nx = Math.cos(beam.angle);
      var ny = -Math.sin(beam.angle);

      var sg = ctx.createLinearGradient(sx, sy, ex, ey);
      sg.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * 1.1).toFixed(4) + ')');
      sg.addColorStop(0.55, 'rgba(' + beam.colorOuter + ',' + (a * 0.48).toFixed(4) + ')');
      sg.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');

      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sx - nx * halfW * 0.72, sy - ny * halfW * 0.72);
      ctx.lineTo(sx + nx * halfW * 0.72, sy + ny * halfW * 0.72);
      ctx.lineTo(ex + nx * halfW * 1.35, ey + ny * halfW * 1.35);
      ctx.lineTo(ex - nx * halfW * 1.35, ey - ny * halfW * 1.35);
      ctx.closePath();
      ctx.fill();

    } else if (beam.type === 'desklamp') {
      var dx = beam.x * w;
      var dy = beam.y * h;
      var ang = beam.angle + Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp;
      var dLen = beam.length * Math.max(w, h);
      var dex = dx + Math.sin(ang) * dLen;
      var dey = dy + Math.cos(ang) * dLen;
      var dnx = Math.cos(ang);
      var dny = -Math.sin(ang);
      var spreadPx = beam.spread * w;

      // Outer emerald/accent cone
      var dgOuter = ctx.createLinearGradient(dx, dy, dex, dey);
      dgOuter.addColorStop(0, 'rgba(' + beam.colorOuter + ',' + (a * 0.95).toFixed(4) + ')');
      dgOuter.addColorStop(0.55, 'rgba(' + beam.colorOuter + ',' + (a * 0.36).toFixed(4) + ')');
      dgOuter.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');
      ctx.fillStyle = dgOuter;
      ctx.beginPath();
      ctx.moveTo(dx - dnx * 24, dy - dny * 24);
      ctx.lineTo(dx + dnx * 24, dy + dny * 24);
      ctx.lineTo(dex + dnx * spreadPx * 1.35, dey + dny * spreadPx * 1.35);
      ctx.lineTo(dex - dnx * spreadPx * 1.35, dey - dny * spreadPx * 1.35);
      ctx.closePath();
      ctx.fill();

      // Inner warm amber tungsten beam
      var dgInner = ctx.createLinearGradient(dx, dy, dex, dey);
      dgInner.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * 1.15).toFixed(4) + ')');
      dgInner.addColorStop(0.50, 'rgba(' + beam.colorInner + ',' + (a * 0.35).toFixed(4) + ')');
      dgInner.addColorStop(1, 'rgba(' + beam.colorInner + ',0)');
      ctx.fillStyle = dgInner;
      ctx.beginPath();
      ctx.moveTo(dx - dnx * 14, dy - dny * 14);
      ctx.lineTo(dx + dnx * 14, dy + dny * 14);
      ctx.lineTo(dex + dnx * spreadPx * 0.65, dey + dny * spreadPx * 0.65);
      ctx.lineTo(dex - dnx * spreadPx * 0.65, dey - dny * spreadPx * 0.65);
      ctx.closePath();
      ctx.fill();

    } else if (beam.type === 'spotlight') {
      var lx = beam.x * w;
      var ly = beam.y * h;
      var sweep = beam.baseAngle + Math.sin(t * beam.sweepSpeed + beam.phase) * beam.sweepAmp;
      var sLen = beam.length * Math.max(w, h);
      var lex = lx + Math.sin(sweep) * sLen;
      var ley = ly + Math.cos(sweep) * sLen;
      var lnx = Math.cos(sweep);
      var lny = -Math.sin(sweep);
      var sp = beam.spread * w;

      var lg = ctx.createLinearGradient(lx, ly, lex, ley);
      lg.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * 1.2).toFixed(4) + ')');
      lg.addColorStop(0.45, 'rgba(' + beam.colorInner + ',' + (a * 0.5).toFixed(4) + ')');
      lg.addColorStop(0.82, 'rgba(' + beam.colorOuter + ',' + (a * 0.14).toFixed(4) + ')');
      lg.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(lx - lnx * 12, ly - lny * 12);
      ctx.lineTo(lx + lnx * 12, ly + lny * 12);
      ctx.lineTo(lex + lnx * sp, ley + lny * sp);
      ctx.lineTo(lex - lnx * sp, ley - lny * sp);
      ctx.closePath();
      ctx.fill();

    } else if (beam.type === 'aurora') {
      var baseY = beam.y * h;
      var ampPx = beam.amp * h;
      var ag = ctx.createLinearGradient(0, 0, w, 0);
      ag.addColorStop(0, 'rgba(' + beam.colorA + ',0)');
      ag.addColorStop(0.24, 'rgba(' + beam.colorA + ',' + (a * 0.95).toFixed(4) + ')');
      ag.addColorStop(0.54, 'rgba(' + beam.colorB + ',' + (a * 0.90).toFixed(4) + ')');
      ag.addColorStop(0.80, 'rgba(' + beam.colorC + ',' + (a * 0.85).toFixed(4) + ')');
      ag.addColorStop(1, 'rgba(' + beam.colorC + ',0)');

      ctx.fillStyle = ag;
      for (var band = 0; band < 2; band += 1) {
        var bOff = band * h * 0.08;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (var seg = 0; seg <= 12; seg += 1) {
          var frac = seg / 12;
          var px = frac * w;
          var py = baseY + bOff + Math.sin(frac * 4.5 + t * beam.speed + band * 1.9) * ampPx
            + Math.cos(frac * 2.2 - t * beam.speed * 0.65) * ampPx * 0.45;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(w, baseY + bOff + h * 0.22);
        ctx.lineTo(0, baseY + bOff + h * 0.22);
        ctx.closePath();
        ctx.globalAlpha = band === 0 ? 0.62 : 0.36;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

    } else if (beam.type === 'billiard') {
      var cx = beam.x * w;
      var cy = beam.y * h;
      var rx = beam.rx * Math.max(w, h);
      var ry = beam.ry * Math.max(w, h);
      var breathe = 0.96 + 0.04 * Math.sin(t * 0.55);
      ctx.translate(cx, cy);
      ctx.scale(1, Math.max(0.25, ry / Math.max(1, rx)));
      var bg = ctx.createRadialGradient(0, 0, 8, 0, 0, rx * breathe);
      bg.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * 1.05).toFixed(4) + ')');
      bg.addColorStop(0.50, 'rgba(' + beam.colorMid + ',' + (a * 0.42).toFixed(4) + ')');
      bg.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, rx * breathe, 0, TWO_PI);
      ctx.fill();

    } else if (beam.type === 'skylight') {
      var kx = (beam.x + Math.sin(t * beam.swaySpeed + beam.phase) * beam.swayAmp) * w;
      var ky = beam.y * h;
      var kwTop = beam.widthTop * w * 0.5;
      var kwBot = beam.widthBottom * w * 0.5;
      var kLen = beam.length * h;
      var kg = ctx.createLinearGradient(kx, ky, kx, ky + kLen);
      kg.addColorStop(0, 'rgba(' + beam.colorInner + ',' + (a * 1.1).toFixed(4) + ')');
      kg.addColorStop(0.58, 'rgba(' + beam.colorOuter + ',' + (a * 0.44).toFixed(4) + ')');
      kg.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.moveTo(kx - kwTop, ky);
      ctx.lineTo(kx + kwTop, ky);
      ctx.lineTo(kx + kwBot, ky + kLen);
      ctx.lineTo(kx - kwBot, ky + kLen);
      ctx.closePath();
      ctx.fill();

    } else if (beam.type === 'mist') {
      var my = beam.y * h;
      var mh = beam.height * h;
      var mg = ctx.createLinearGradient(0, my - mh * 0.6, 0, h);
      mg.addColorStop(0, 'rgba(' + beam.colorInner + ',0)');
      mg.addColorStop(0.55, 'rgba(' + beam.colorInner + ',' + (a * 0.72).toFixed(4) + ')');
      mg.addColorStop(1, 'rgba(' + beam.colorInner + ',' + (a * 1.1).toFixed(4) + ')');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (var m = 0; m <= 16; m += 1) {
        var mf = m / 16;
        var mx = mf * w;
        var wave = Math.sin(mf * 6.0 + t * 0.42) * mh * 0.18 + Math.cos(mf * 3.2 - t * 0.27) * mh * 0.12;
        ctx.lineTo(mx, my + wave);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

    } else if (beam.type === 'pool') {
      var px0 = beam.x * w;
      var py0 = beam.y * h;
      var pr = beam.radius * Math.max(w, h) * (0.97 + 0.03 * Math.sin(t * 0.5));
      var pg = ctx.createRadialGradient(px0, py0, 8, px0, py0, pr);
      pg.addColorStop(0, 'rgba(' + beam.colorInner + ',' + a.toFixed(4) + ')');
      pg.addColorStop(0.65, 'rgba(' + beam.colorOuter + ',' + (a * 0.35).toFixed(4) + ')');
      pg.addColorStop(1, 'rgba(' + beam.colorOuter + ',0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px0, py0, pr, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBgParticle(ctx, p, w, h, t, fade) {
    var x = p.x * w;
    var y = p.y * h;
    var pulse = 0.65 + 0.35 * Math.sin(t * p.speed + p.phase);
    var alpha = p.alpha * pulse * fade;
    if (alpha <= 0.004) return;

    if (p.kind === 'bokeh' || p.kind === 'smoke') {
      var g = ctx.createRadialGradient(x, y, 0, x, y, p.r);
      if (p.kind === 'bokeh') {
        g.addColorStop(0, 'rgba(' + p.color + ',' + (alpha * 0.55).toFixed(4) + ')');
        g.addColorStop(0.74, 'rgba(' + p.color + ',' + (alpha * 0.85).toFixed(4) + ')');
        g.addColorStop(1, 'rgba(' + p.color + ',0)');
      } else {
        g.addColorStop(0, 'rgba(' + p.color + ',' + alpha.toFixed(4) + ')');
        g.addColorStop(0.6, 'rgba(' + p.color + ',' + (alpha * 0.4).toFixed(4) + ')');
        g.addColorStop(1, 'rgba(' + p.color + ',0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, TWO_PI);
      ctx.fill();

    } else if (p.kind === 'firefly') {
      var glow = Math.pow(0.5 + 0.5 * Math.sin(t * p.speed + p.phase), 1.7);
      var fa = (0.14 + 0.86 * glow) * p.alpha * fade;
      var haloR = p.r * 4.2;
      var fg = ctx.createRadialGradient(x, y, 0, x, y, haloR);
      fg.addColorStop(0, 'rgba(' + p.color + ',' + fa.toFixed(4) + ')');
      fg.addColorStop(0.45, 'rgba(' + p.color + ',' + (fa * 0.32).toFixed(4) + ')');
      fg.addColorStop(1, 'rgba(' + p.color + ',0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(x, y, haloR, 0, TWO_PI);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,232,' + Math.min(1, fa * 1.15).toFixed(4) + ')';
      ctx.beginPath();
      ctx.arc(x, y, p.r * 0.55, 0, TWO_PI);
      ctx.fill();

    } else if (p.kind === 'goldleaf') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot);
      var flip = Math.cos(t * 2.2 + p.phase);
      var sheen = Math.abs(flip);
      ctx.scale(Math.max(0.22, sheen), 1);
      ctx.fillStyle = sheen > 0.72
        ? 'rgba(255,244,196,' + (alpha * 1.1).toFixed(4) + ')'
        : 'rgba(' + p.color + ',' + alpha.toFixed(4) + ')';
      ctx.beginPath();
      ctx.moveTo(-p.r, -p.r * 0.32);
      ctx.lineTo(p.r, -p.r * 0.18);
      ctx.lineTo(p.r * 0.82, p.r * 0.36);
      ctx.lineTo(-p.r * 0.85, p.r * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

    } else if (p.kind === 'starlight') {
      var sr = p.r * (0.75 + 0.35 * pulse);
      ctx.fillStyle = 'rgba(' + p.color + ',' + alpha.toFixed(4) + ')';
      ctx.beginPath();
      ctx.moveTo(x, y - sr * 1.7);
      ctx.lineTo(x + sr * 0.42, y - sr * 0.42);
      ctx.lineTo(x + sr * 1.7, y);
      ctx.lineTo(x + sr * 0.42, y + sr * 0.42);
      ctx.lineTo(x, y + sr * 1.7);
      ctx.lineTo(x - sr * 0.42, y + sr * 0.42);
      ctx.lineTo(x - sr * 1.7, y);
      ctx.lineTo(x - sr * 0.42, y - sr * 0.42);
      ctx.closePath();
      ctx.fill();

    } else if (p.kind === 'ember' || p.kind === 'spark' || p.kind === 'neonspark') {
      var hr = p.r * 2.8;
      var eg = ctx.createRadialGradient(x, y, 0, x, y, hr);
      eg.addColorStop(0, 'rgba(' + p.color + ',' + alpha.toFixed(4) + ')');
      eg.addColorStop(0.5, 'rgba(' + p.color + ',' + (alpha * 0.32).toFixed(4) + ')');
      eg.addColorStop(1, 'rgba(' + p.color + ',0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(x, y, hr, 0, TWO_PI);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,250,235,' + Math.min(1, alpha * 1.1).toFixed(4) + ')';
      ctx.beginPath();
      ctx.arc(x, y, p.r * 0.48, 0, TWO_PI);
      ctx.fill();

    } else {
      // dust, sunmote, chalk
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

    atmoCtx.save();
    atmoCtx.setTransform(atmoDpr, 0, 0, atmoDpr, 0, 0);
    atmoCtx.clearRect(0, 0, w, h);

    // Volumetric beams & ambient light pools
    var beams = cfg.beams || [];
    for (var i = 0; i < beams.length; i += 1) {
      drawBeam(atmoCtx, beams[i], w, h, t, worldFade);
    }

    // Cursor / touch soft volumetric lamplight pool
    var sx = spotX * w;
    var sy = spotY * h;
    var sr = Math.max(w, h) * cfg.spotRadius;
    var spotGrad = atmoCtx.createRadialGradient(sx, sy, 4, sx, sy, sr);
    var sa = cfg.spotAlpha * worldFade;
    spotGrad.addColorStop(0, 'rgba(' + cfg.spotColor + ',' + sa.toFixed(4) + ')');
    spotGrad.addColorStop(0.55, 'rgba(' + cfg.spotColor + ',' + (sa * 0.32).toFixed(4) + ')');
    spotGrad.addColorStop(1, 'rgba(' + cfg.spotColor + ',0)');
    atmoCtx.fillStyle = spotGrad;
    atmoCtx.beginPath();
    atmoCtx.arc(sx, sy, sr, 0, TWO_PI);
    atmoCtx.fill();

    // Ambient particles
    if (includeParticles) {
      for (var j = 0; j < bgParticles.length; j += 1) {
        drawBgParticle(atmoCtx, bgParticles[j], w, h, t, worldFade);
      }
    }

    atmoCtx.restore();
  }

  function renderStaticAtmosphere() {
    worldFade = 1;
    renderAtmosphere(1.2, false);
  }

  /* ------------------------------------------------------------------------
     Foreground FX Bursts Renderer (#clFxCanvas, Hard Cap <= 90 Particles)
     ------------------------------------------------------------------------ */
  function spawnBurst(x, y, presetName) {
    var preset = BURST_PRESETS[presetName] || BURST_PRESETS.gold;
    var bx = (typeof x === 'number' && isFinite(x)) ? x : viewportW * 0.5;
    var by = (typeof y === 'number' && isFinite(y)) ? y : viewportH * 0.5;

    // Expanding luminous halo / shockwave ring
    if (fxRings.length >= 10) fxRings.shift();
    fxRings.push({
      x: bx,
      y: by,
      r: 8,
      maxR: preset.ringMaxR,
      life: 0,
      maxLife: preset.doubleRing ? 0.52 : 0.40,
      color: preset.ringColor,
      width: preset.doubleRing ? 3.2 : 2.2
    });
    if (preset.doubleRing) {
      fxRings.push({
        x: bx,
        y: by,
        r: 2,
        maxR: preset.ringMaxR * 0.68,
        life: -0.06,
        maxLife: 0.42,
        color: '255,248,220',
        width: 2.0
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
      var upwardBias = preset.shape === 'ribbon' ? -130 : -45;
      fxParticles.push({
        x: bx + rand(-6, 6),
        y: by + rand(-6, 6),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + upwardBias,
        gravity: preset.gravity,
        drag: preset.drag,
        size: preset.shape === 'ribbon' ? rand(5.5, 9.5) : (preset.shape === 'shard' ? rand(3.5, 6.8) : rand(2.6, 5.4)),
        rot: rand(0, TWO_PI),
        spin: rand(-9, 9),
        flutterPhase: rand(0, TWO_PI),
        life: 0,
        maxLife: rand(preset.lifeMin, preset.lifeMax),
        color: preset.colors[i % preset.colors.length],
        shape: preset.shape
      });
    }
  }

  function stepAndRenderFx(dt) {
    if (!fxCtx || !fxCanvas) {
      fxParticles.length = 0;
      fxRings.length = 0;
      return;
    }

    var w = viewportW;
    var h = viewportH;

    fxDirty = true;
    fxCtx.save();
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, w, h);

    // Rings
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
      var ra = (1 - rp) * 0.72;
      fxCtx.strokeStyle = 'rgba(' + ring.color + ',' + ra.toFixed(4) + ')';
      fxCtx.lineWidth = Math.max(0.8, ring.width * (1 - rp * 0.65));
      fxCtx.beginPath();
      fxCtx.arc(ring.x, ring.y, curR, 0, TWO_PI);
      fxCtx.stroke();
    }

    // Particles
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
      fxCtx.globalAlpha = clamp(alpha, 0, 1);
      fxCtx.translate(p.x, p.y);
      fxCtx.fillStyle = p.color;

      if (p.shape === 'streak') {
        var ang = Math.atan2(p.vy, p.vx);
        var len = Math.max(5, Math.min(20, Math.hypot(p.vx, p.vy) * 0.045));
        fxCtx.rotate(ang);
        fxCtx.fillRect(-len, -p.size * 0.28, len, p.size * 0.56);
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
        var s = p.size * (1 - prog * 0.32);
        fxCtx.beginPath();
        fxCtx.moveTo(0, -s);
        fxCtx.lineTo(s * 0.32, -s * 0.32);
        fxCtx.lineTo(s, 0);
        fxCtx.lineTo(s * 0.32, s * 0.32);
        fxCtx.lineTo(0, s);
        fxCtx.lineTo(-s * 0.32, s * 0.32);
        fxCtx.lineTo(-s, 0);
        fxCtx.lineTo(-s * 0.32, -s * 0.32);
        fxCtx.closePath();
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    fxCtx.restore();
    if (fxParticles.length === 0 && fxRings.length === 0) {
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

    // Subtle double-beat heartbeat waveform scaled up in speed as danger rises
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
     Main 60fps Animation Loop
     ------------------------------------------------------------------------ */
  function needsLoop() {
    if (destroyed || !mounted || isDocumentHidden()) return false;
    return enabled || fxParticles.length > 0 || fxRings.length > 0;
  }

  function stopLoop() {
    if (rafId && typeof global.cancelAnimationFrame === 'function') {
      global.cancelAnimationFrame(rafId);
    }
    rafId = 0;
  }

  function ensureLoop() {
    if (rafId || !needsLoop()) return;
    if (typeof global.requestAnimationFrame !== 'function') return;
    lastFrameTs = 0;
    rafId = global.requestAnimationFrame(tick);
  }

  function tick(ts) {
    rafId = 0;
    if (!needsLoop()) return;

    var dt = lastFrameTs > 0 ? clamp((ts - lastFrameTs) / 1000, 0.001, 0.05) : 0.016;
    lastFrameTs = ts;
    elapsedSec += dt;

    // Smooth cursor/touch specular lerp (0.09 @ 60fps, frame-rate independent)
    var lerpFactor = 1 - Math.pow(1 - POINTER_LERP, dt * 60);
    spotX += (pointerTargetX - spotX) * lerpFactor;
    spotY += (pointerTargetY - spotY) * lerpFactor;
    updateRootSpotVars(false);

    // Ambient backdrop throttled to ~30fps (>= 33ms step) to keep compositor feather-light
    if (enabled) {
      bgAccum += dt;
      if (bgForceDraw || bgAccum >= BG_FRAME_INTERVAL) {
        var stepDt = Math.min(bgAccum, 0.08);
        bgAccum = 0;
        bgForceDraw = false;
        if (worldFade < 1) {
          worldFade = Math.min(1, worldFade + stepDt * 3.8);
        }
        stepBgParticles(stepDt, elapsedSec);
        renderAtmosphere(elapsedSec, true);
        if (dangerLevel > 0.001) {
          applyDangerVisual(elapsedSec);
        }
      }
    }

    // Active FX bursts stay 60fps; clear #clFxCanvas ONCE when finished (fxDirty guard)
    if (fxParticles.length > 0 || fxRings.length > 0) {
      stepAndRenderFx(dt);
    } else if (fxDirty && fxCtx && fxCanvas) {
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.clearRect(0, 0, viewportW, viewportH);
      fxDirty = false;
    }

    if (needsLoop()) {
      rafId = global.requestAnimationFrame(tick);
    }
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

    // Never drop a pending reveal callback if interrupted
    flushPendingSuspense();
    suspenseToken += 1;
    var myToken = suspenseToken;

    if (!mounted && hasDom() && document.body) {
      mountDom();
    }

    playDrumroll();

    if (isInstantMode() || !hasDom() || !suspenseEl) {
      burstAt(null, null, preset);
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
      burstAt(null, null, preset);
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
    }
    bgForceDraw = true;
    if (mounted) {
      if (enabled && !isDocumentHidden()) {
        ensureLoop();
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
        ensureLoop();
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
      if (clamped > 0.001 && !isDocumentHidden()) {
        ensureLoop();
      } else if (!needsLoop()) {
        stopLoop();
      }
    }
    return dangerLevel;
  }

  function burstAt(a, b, c) {
    // Ergonomic overload support:
    // burstAt(x, y, preset) | burstAt(null, 'gold') | burstAt('confetti') | burstAt(el, 'wax')
    if (a && typeof a === 'object' && typeof a.getBoundingClientRect === 'function') {
      return burstFromEl(a, typeof b === 'string' ? b : (typeof c === 'string' ? c : 'gold'));
    }

    var x = null;
    var y = null;
    var preset = 'gold';

    if (typeof a === 'string') {
      preset = a;
    } else if (typeof b === 'string' && c === undefined) {
      x = typeof a === 'number' ? a : null;
      y = null;
      preset = b;
    } else {
      x = typeof a === 'number' ? a : null;
      y = typeof b === 'number' ? b : null;
      preset = typeof c === 'string' ? c : 'gold';
    }

    if (!BURST_PRESETS[preset]) preset = 'gold';
    if (!enabled || !hasDom()) return;
    if (!mounted && document.body) mountDom();
    if (!mounted) return;

    spawnBurst(x, y, preset);
    if (!isDocumentHidden()) {
      ensureLoop();
    }
  }

  function burstFromEl(el, preset) {
    var name = (typeof preset === 'string' && BURST_PRESETS[preset]) ? preset : 'gold';
    if (!el || typeof el.getBoundingClientRect !== 'function') {
      burstAt(null, null, name);
      return;
    }
    try {
      var rect = el.getBoundingClientRect();
      if (rect && isFinite(rect.left) && isFinite(rect.top) && (rect.width > 0 || rect.height > 0)) {
        burstAt(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, name);
        return;
      }
    } catch (_) { /* ignore */ }
    burstAt(null, null, name);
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
    dangerEl = suspenseEl = suspenseLabelEl = null;
    curtainEl = curtainArtEl = curtainKickerEl = curtainTitleEl = null;
    baseStyleEl = null;
    bgParticles.length = 0;
    fxParticles.length = 0;
    fxRings.length = 0;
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
    getWorld: function () { return currentWorld; },
    getTheme: function () { return currentTheme; },
    getDanger: function () { return dangerLevel; },
    getParticleCounts: function () {
      return { bg: bgParticles.length, fx: fxParticles.length, maxBg: MAX_BG_PARTICLES, maxFx: MAX_FX_PARTICLES };
    },
    WORLDS: WORLD_KEYS.slice(),
    BURST_PRESETS: BURST_PRESET_KEYS.slice(),
    init: init,
    destroy: destroy
  };

  if (global) {
    global.CL_ATMO = api;
  }

  scheduleBoot();
})(typeof window !== 'undefined' ? window : globalThis);
