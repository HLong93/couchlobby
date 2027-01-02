/* ==========================================================================
   CouchLobby 10.0 — Zero-CDN Live Room Client + Pure-JS QR Code SVG Engine
   - ISO/IEC 18004 Byte-mode QR generator (Versions 1–6, RS ECC M/L, auto-mask)
   - WebSocket multi-device sync with auto-reconnect (max 5 retries)
   - BroadcastChannel('couchlobby-live-' + CODE) fallback for file:// / offline
   - Exposes window.CL_LIVE
   Zero external dependencies. Zero CDN calls. Zero banned trademarks.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Pure-JS ISO/IEC 18004 QR Code Generator (Versions 1–6, Byte Mode)
     ------------------------------------------------------------------------ */
  var GF_EXP = new Array(512);
  var GF_LOG = new Array(256);
  (function initGaloisField() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenPoly(ecLen) {
    var poly = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(poly.length + 1);
      for (var k = 0; k < next.length; k++) next[k] = 0;
      var root = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEc(data, ecLen) {
    var gen = rsGenPoly(ecLen);
    var rem = new Array(ecLen);
    for (var i = 0; i < ecLen; i++) rem[i] = 0;
    for (var d = 0; d < data.length; d++) {
      var factor = data[d] ^ rem.shift();
      rem.push(0);
      if (factor !== 0) {
        for (var j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  // Exact ISO/IEC 18004 specs (all equal-sized blocks for V1-V6 M and V6 L)
  var QR_SPECS = [
    { version: 1, ecLevel: 'M', ecBits: 0, maxBytes: 14, totalData: 16, blocks: 1, dataPerBlock: 16, ecPerBlock: 10, align: [] },
    { version: 2, ecLevel: 'M', ecBits: 0, maxBytes: 26, totalData: 28, blocks: 1, dataPerBlock: 28, ecPerBlock: 16, align: [6, 18] },
    { version: 3, ecLevel: 'M', ecBits: 0, maxBytes: 42, totalData: 44, blocks: 1, dataPerBlock: 44, ecPerBlock: 26, align: [6, 22] },
    { version: 4, ecLevel: 'M', ecBits: 0, maxBytes: 62, totalData: 64, blocks: 2, dataPerBlock: 32, ecPerBlock: 18, align: [6, 26] },
    { version: 5, ecLevel: 'M', ecBits: 0, maxBytes: 84, totalData: 86, blocks: 2, dataPerBlock: 43, ecPerBlock: 24, align: [6, 30] },
    { version: 6, ecLevel: 'M', ecBits: 0, maxBytes: 106, totalData: 108, blocks: 4, dataPerBlock: 27, ecPerBlock: 16, align: [6, 34] },
    { version: 6, ecLevel: 'L', ecBits: 1, maxBytes: 134, totalData: 136, blocks: 2, dataPerBlock: 68, ecPerBlock: 18, align: [6, 34] }
  ];

  function encodeUtf8Bytes(text) {
    var str = String(text == null ? '' : text);
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) out.push(code);
      else if (code < 0x800) {
        out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else {
        out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return out;
  }

  function pickSpec(byteLen) {
    for (var i = 0; i < QR_SPECS.length; i++) {
      if (byteLen <= QR_SPECS[i].maxBytes) return QR_SPECS[i];
    }
    return null;
  }

  function buildCodewords(bytes, spec) {
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    // Mode indicator: Byte (0100), 8-bit length (for V1-V9)
    pushBits(0x4, 4);
    pushBits(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    var totalBits = spec.totalData * 8;
    var term = Math.min(4, totalBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    var data = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b + k];
      data.push(byte);
    }
    var pad = [0xec, 0x11];
    var pIdx = 0;
    while (data.length < spec.totalData) {
      data.push(pad[pIdx & 1]);
      pIdx++;
    }

    var dataBlocks = [];
    var ecBlocks = [];
    for (var blk = 0; blk < spec.blocks; blk++) {
      var start = blk * spec.dataPerBlock;
      var slice = data.slice(start, start + spec.dataPerBlock);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEc(slice, spec.ecPerBlock));
    }

    var interleaved = [];
    for (var di = 0; di < spec.dataPerBlock; di++) {
      for (var db = 0; db < spec.blocks; db++) interleaved.push(dataBlocks[db][di]);
    }
    for (var ei = 0; ei < spec.ecPerBlock; ei++) {
      for (var eb = 0; eb < spec.blocks; eb++) interleaved.push(ecBlocks[eb][ei]);
    }
    return interleaved;
  }

  function makeMatrix(size) {
    var m = new Array(size);
    for (var r = 0; r < size; r++) {
      m[r] = new Array(size);
      for (var c = 0; c < size; c++) m[r][c] = false;
    }
    return m;
  }

  function drawFinder(modules, isFunc, topR, leftC) {
    var size = modules.length;
    for (var dr = -1; dr <= 7; dr++) {
      for (var dc = -1; dc <= 7; dc++) {
        var r = topR + dr;
        var c = leftC + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        var inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        var onRing = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        var inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        modules[r][c] = inOuter && (onRing || inCore);
        isFunc[r][c] = true;
      }
    }
  }

  function drawAlignment(modules, isFunc, centerR, centerC) {
    for (var dr = -2; dr <= 2; dr++) {
      for (var dc = -2; dc <= 2; dc++) {
        var dist = Math.max(Math.abs(dr), Math.abs(dc));
        modules[centerR + dr][centerC + dc] = dist !== 1;
        isFunc[centerR + dr][centerC + dc] = true;
      }
    }
  }

  function computeFormatBits(ecBits, mask) {
    var data = (ecBits << 3) | mask;
    var rem = data << 10;
    for (var i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function writeFormatBits(modules, ecBits, mask) {
    var size = modules.length;
    var fmt = computeFormatBits(ecBits, mask);
    var bit = function (idx) { return ((fmt >> idx) & 1) !== 0; };

    // Copy 1 around top-left finder: b14 at (8,0) .. b0 at (0,8)
    modules[8][0] = bit(14);
    modules[8][1] = bit(13);
    modules[8][2] = bit(12);
    modules[8][3] = bit(11);
    modules[8][4] = bit(10);
    modules[8][5] = bit(9);
    modules[8][7] = bit(8);
    modules[8][8] = bit(7);
    modules[7][8] = bit(6);
    modules[5][8] = bit(5);
    modules[4][8] = bit(4);
    modules[3][8] = bit(3);
    modules[2][8] = bit(2);
    modules[1][8] = bit(1);
    modules[0][8] = bit(0);

    // Copy 2: bottom-left col 8 (b14..b8) & top-right row 8 (b7..b0)
    modules[size - 1][8] = bit(14);
    modules[size - 2][8] = bit(13);
    modules[size - 3][8] = bit(12);
    modules[size - 4][8] = bit(11);
    modules[size - 5][8] = bit(10);
    modules[size - 6][8] = bit(9);
    modules[size - 7][8] = bit(8);
    modules[8][size - 8] = bit(7);
    modules[8][size - 7] = bit(6);
    modules[8][size - 6] = bit(5);
    modules[8][size - 5] = bit(4);
    modules[8][size - 4] = bit(3);
    modules[8][size - 3] = bit(2);
    modules[8][size - 2] = bit(1);
    modules[8][size - 1] = bit(0);

    // Always-dark module
    modules[size - 8][8] = true;
  }

  function reserveFormatCells(isFunc, size) {
    for (var i = 0; i <= 8; i++) {
      isFunc[8][i] = true;
      isFunc[i][8] = true;
    }
    for (var j = size - 8; j < size; j++) isFunc[8][j] = true;
    for (var k = size - 7; k < size; k++) isFunc[k][8] = true;
    isFunc[size - 8][8] = true;
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function placeData(modules, isFunc, codewords) {
    var size = modules.length;
    var totalDataBits = codewords.length * 8;
    var bitIdx = 0;
    var col = size - 1;
    var goingUp = true;

    while (col > 0) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var r = goingUp ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var c = col - dx;
          if (isFunc[r][c]) continue;
          var dark = false;
          if (bitIdx < totalDataBits) {
            dark = ((codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) !== 0;
            bitIdx++;
          }
          modules[r][c] = dark;
        }
      }
      col -= 2;
      goingUp = !goingUp;
    }
  }

  function calcPenalty(m) {
    var n = m.length;
    var score = 0;

    // Rule 1: 5+ consecutive same-color modules in row/col
    for (var r = 0; r < n; r++) {
      var runR = 1;
      for (var c = 1; c < n; c++) {
        if (m[r][c] === m[r][c - 1]) {
          runR++;
        } else {
          if (runR >= 5) score += 3 + (runR - 5);
          runR = 1;
        }
      }
      if (runR >= 5) score += 3 + (runR - 5);
    }
    for (var c2 = 0; c2 < n; c2++) {
      var runC = 1;
      for (var r2 = 1; r2 < n; r2++) {
        if (m[r2][c2] === m[r2 - 1][c2]) {
          runC++;
        } else {
          if (runC >= 5) score += 3 + (runC - 5);
          runC = 1;
        }
      }
      if (runC >= 5) score += 3 + (runC - 5);
    }

    // Rule 2: 2x2 blocks
    for (var br = 0; br < n - 1; br++) {
      for (var bc = 0; bc < n - 1; bc++) {
        var v = m[br][bc];
        if (v === m[br][bc + 1] && v === m[br + 1][bc] && v === m[br + 1][bc + 1]) score += 3;
      }
    }

    // Rule 3: finder-like patterns 1:1:3:1:1 with 4 light on either side
    var p1 = [true, false, true, true, true, false, true, false, false, false, false];
    var p2 = [false, false, false, false, true, false, true, true, true, false, true];
    for (var pr = 0; pr < n; pr++) {
      for (var pc = 0; pc <= n - 11; pc++) {
        var match1 = true, match2 = true, match3 = true, match4 = true;
        for (var k = 0; k < 11; k++) {
          if (m[pr][pc + k] !== p1[k]) match1 = false;
          if (m[pr][pc + k] !== p2[k]) match2 = false;
          if (m[pc + k][pr] !== p1[k]) match3 = false;
          if (m[pc + k][pr] !== p2[k]) match4 = false;
        }
        if (match1 || match2) score += 40;
        if (match3 || match4) score += 40;
      }
    }

    // Rule 4: dark ratio
    var darkCount = 0;
    for (var dr = 0; dr < n; dr++) {
      for (var dc = 0; dc < n; dc++) if (m[dr][dc]) darkCount++;
    }
    var pct = (darkCount * 100) / (n * n);
    var prev5 = Math.floor(pct / 5) * 5;
    var next5 = prev5 + 5;
    score += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;
    return score;
  }

  function buildQrMatrix(text) {
    var bytes = encodeUtf8Bytes(text);
    var spec = pickSpec(bytes.length);
    if (!spec) {
      // Truncate cleanly rather than throwing on unexpectedly huge URLs
      bytes = bytes.slice(0, QR_SPECS[QR_SPECS.length - 1].maxBytes);
      spec = QR_SPECS[QR_SPECS.length - 1];
    }
    var size = spec.version * 4 + 17;
    var codewords = buildCodewords(bytes, spec);

    var baseModules = makeMatrix(size);
    var isFunc = makeMatrix(size);

    drawFinder(baseModules, isFunc, 0, 0);
    drawFinder(baseModules, isFunc, 0, size - 7);
    drawFinder(baseModules, isFunc, size - 7, 0);

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      var dark = i % 2 === 0;
      baseModules[6][i] = dark;
      isFunc[6][i] = true;
      baseModules[i][6] = dark;
      isFunc[i][6] = true;
    }

    // Alignment patterns
    if (spec.align.length > 0) {
      for (var ai = 0; ai < spec.align.length; ai++) {
        for (var aj = 0; aj < spec.align.length; aj++) {
          var ar = spec.align[ai];
          var ac = spec.align[aj];
          if (isFunc[ar][ac]) continue;
          drawAlignment(baseModules, isFunc, ar, ac);
        }
      }
    }

    reserveFormatCells(isFunc, size);
    placeData(baseModules, isFunc, codewords);

    var bestMask = 0;
    var bestPenalty = Infinity;
    var bestMatrix = null;

    for (var mask = 0; mask < 8; mask++) {
      var cand = makeMatrix(size);
      for (var r = 0; r < size; r++) {
        for (var c = 0; c < size; c++) {
          var flip = !isFunc[r][c] && maskFn(mask, r, c);
          cand[r][c] = flip ? !baseModules[r][c] : baseModules[r][c];
        }
      }
      writeFormatBits(cand, spec.ecBits, mask);
      var penalty = calcPenalty(cand);
      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestMask = mask;
        bestMatrix = cand;
      }
    }
    return { matrix: bestMatrix, version: spec.version, ecLevel: spec.ecLevel, mask: bestMask, size: size };
  }

  function renderQrSvg(text, size) {
    var px = Number(size) > 0 ? Math.round(Number(size)) : 180;
    var qr = buildQrMatrix(String(text || 'https://couchlobby.com'));
    var quiet = 4;
    var dim = qr.size + quiet * 2;
    var parts = [];
    for (var r = 0; r < qr.size; r++) {
      var row = qr.matrix[r];
      var runStart = -1;
      for (var c = 0; c <= qr.size; c++) {
        var isDark = c < qr.size && row[c];
        if (isDark && runStart === -1) {
          runStart = c;
        } else if (!isDark && runStart !== -1) {
          var w = c - runStart;
          parts.push('M' + (runStart + quiet) + ',' + (r + quiet) + 'h' + w + 'v1h-' + w + 'z');
          runStart = -1;
        }
      }
    }
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" class="cl-qr-svg" viewBox="0 0 ' + dim + ' ' + dim + '" ' +
      'width="' + px + '" height="' + px + '" role="img" aria-label="QR Code" shape-rendering="crispEdges">' +
      '<rect width="' + dim + '" height="' + dim + '" fill="#FFFFFF"/>' +
      '<path d="' + parts.join('') + '" fill="#111111"/>' +
      '</svg>'
    );
  }

  /* ------------------------------------------------------------------------
     2. Join URL Builder
     ------------------------------------------------------------------------ */
  function cleanRoomCode(code) {
    return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  }

  function normalizeRole(role) {
    var r = String(role || 'player').toLowerCase();
    if (r === 'host' || r === 'player' || r === 'tv' || r === 'audience') return r;
    return 'player';
  }

  function buildJoinUrl(roomCode, role) {
    var code = cleanRoomCode(roomCode) || 'ROOM';
    var normRole = normalizeRole(role);
    var loc = global.location || { protocol: 'https:', origin: 'https://couchlobby.com', pathname: '/', href: 'https://couchlobby.com/' };
    var base;
    if (loc.protocol === 'http:' || loc.protocol === 'https:') {
      base = (loc.origin || '') + (loc.pathname || '/');
    } else {
      base = String(loc.href || '').split('#')[0].split('?')[0];
    }
    if (normRole === 'tv') return base + '?tv=' + encodeURIComponent(code);
    if (normRole === 'audience') return base + '?join=' + encodeURIComponent(code) + '&role=audience';
    return base + '?join=' + encodeURIComponent(code);
  }

  /* ------------------------------------------------------------------------
     3. Live Room Client (WebSocket + Zero-Leak BroadcastChannel fallback)
     ------------------------------------------------------------------------ */
  var MAX_RETRIES = 5;
  var MAX_CONTROLLER_PAYLOAD_BYTES = 16384;
  var MAX_STAGE_SYNC_BYTES = 98304;
  var SOUNDBOARD_COOLDOWN_MS = 1200;
  var SOUNDBOARD_CLIPS = ['rimshot', 'crickets', 'gavel', 'gasp', 'airhorn', 'tada'];
  var SOUNDBOARD_META = [
    { id: 'rimshot', emoji: '🥁', labelEn: 'Rimshot', labelZh: '鼓点抖包袱' },
    { id: 'crickets', emoji: '🦗', labelEn: 'Crickets', labelZh: '冷场蟋蟀' },
    { id: 'gavel', emoji: '⚖️', labelEn: 'Gavel', labelZh: '法官落槌' },
    { id: 'gasp', emoji: '😱', labelEn: 'Gasp', labelZh: '全场倒吸气' },
    { id: 'airhorn', emoji: '📯', labelEn: 'Airhorn', labelZh: '派对气喇叭' },
    { id: 'tada', emoji: '🎉', labelEn: 'Ta-da', labelZh: '盛大揭晓' }
  ];
  var SLUG_ALIASES = { 'quiz-showdown': 'relay-trivia' };
  var LIVE_SYNC_SLUGS = [
    'word-mole', 'place-sleuth', 'night-village', 'odd-question-out', 'clockwork-spy',
    'wit-duel', 'bluffopedia', 'most-likely-deck', 'split-dilemma', 'hot-take-court',
    'quick-sketch', 'fake-stroke', 'sketch-relay', 'blind-canvas', 'five-sec-doodle', 'pixel-sketch', 'emoji-act',
    'mind-dial', 'majority-mind', 'closer-year', 'blind-top-ten',
    'relay-trivia', 'flash-buzzer',
    'agent-grid', 'single-clue-coop', 'forbidden-words', 'forehead-act',
    'last-card', 'liar-dice-table', 'bluff-deck', 'climb-rank',
    'four-drop', 'fleet-radar', 'five-row', 'flip-grid',
    'daily-five', 'daily-groups', 'daily-stars', 'daily-path',
    'daily-target', 'daily-hive', 'daily-rarity', 'daily-mini',
    'choice-wheel'
  ];
  var LIVE_SYNC_SET = new Set(LIVE_SYNC_SLUGS);

  function resolveSlugAlias(slug) {
    var s = String(slug || '').trim().toLowerCase();
    return SLUG_ALIASES[s] || s;
  }

  function isSlugLiveSynced(slug) {
    return LIVE_SYNC_SET.has(resolveSlugAlias(slug));
  }

  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function escapeAttr(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadSession(code) {
    try {
      if (!global.sessionStorage || !code) return null;
      var raw = global.sessionStorage.getItem('cl_live_sess_' + code);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.selfId && parsed.reconnectToken) return parsed;
    } catch (_e) { /* noop */ }
    return null;
  }

  function saveSession(code, selfId, token) {
    try {
      if (!global.sessionStorage || !code || !selfId || !token) return;
      global.sessionStorage.setItem('cl_live_sess_' + code, JSON.stringify({
        selfId: selfId,
        reconnectToken: token
      }));
    } catch (_e) { /* noop */ }
  }

  var listeners = {};
  var ws = null;
  var bc = null;
  var reconnectTimer = null;
  var retryCount = 0;
  var manualClose = false;
  var openedOnce = false;
  var lastConnectOpts = null;
  var recentReactKeys = new Set();
  var bcMembers = new Map(); // id -> { id, name, role, avatarIdx, isHost, ts }
  var bcPoll = { pollId: 'default', choices: {}, tally: {} };
  var bcLastStage = null; // Host-only in-memory cache with privateByPlayer (NEVER posted whole to BC!)
  var lastStageByGame = {}; // Scrubbed per-client cache: gameId -> { gameId, seq, state, privateState, fromHost, ts }
  var stageSeqByGame = {}; // Host outbound monotonic seq counter
  var lastLocalSoundboardAt = 0;

  var state = {
    connected: false,
    transport: 'none', // 'none' | 'ws' | 'broadcast' | 'local'
    roomCode: '',
    role: 'player',
    selfId: '',
    reconnectToken: '',
    name: 'Guest',
    avatarIdx: 0,
    players: [],
    audience: [],
    tvCount: 0,
    activeGameSlug: '',
    voteState: null,
    weekendActive: false,
    weekendUntil: 0,
    customDeck: null,
    hostQueue: null,
    hostControls: {
      pgLock: false,
      adFreeStage: false,
      gazetteCrest: '',
      timerPaused: false,
      timerBoostSeq: 0,
      timerBoostDeltaSec: 0,
      teams: null,
      updatedAt: 0
    }
  };

  function makeSelfId(role) {
    return role + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function on(evt, fn) {
    if (typeof fn !== 'function') return;
    if (!listeners[evt]) listeners[evt] = [];
    if (listeners[evt].indexOf(fn) === -1) listeners[evt].push(fn);
  }

  function off(evt, fn) {
    var list = listeners[evt];
    if (!list) return;
    var idx = list.indexOf(fn);
    if (idx >= 0) list.splice(idx, 1);
  }

  function emit(evt, payload) {
    var list = listeners[evt];
    if (!list || !list.length) return;
    for (var i = 0; i < list.length; i++) {
      try {
        list[i](payload);
      } catch (_err) {
        // Keep listener errors isolated
      }
    }
  }

  function getStatus() {
    return {
      connected: state.connected,
      transport: state.transport,
      roomCode: state.roomCode,
      role: state.role,
      selfId: state.selfId,
      players: state.players.slice(),
      audience: state.audience.slice(),
      tvCount: state.tvCount,
      activeGameSlug: state.activeGameSlug,
      voteState: state.voteState,
      weekendActive: Boolean(state.weekendActive && state.weekendUntil > Date.now()),
      weekendUntil: state.weekendUntil || 0,
      customDeck: state.customDeck || null,
      hostQueue: state.hostQueue || null,
      hostControls: state.hostControls
    };
  }

  function emitStatus() {
    emit('status', getStatus());
  }

  function emitRoster() {
    emit('roster', {
      roomCode: state.roomCode,
      players: state.players.slice(),
      audience: state.audience.slice(),
      tvCount: state.tvCount,
      activeGameSlug: state.activeGameSlug
    });
  }

  function trackReactKey(key) {
    if (recentReactKeys.has(key)) return false;
    recentReactKeys.add(key);
    if (recentReactKeys.size > 120) {
      var first = recentReactKeys.values().next().value;
      recentReactKeys.delete(first);
    }
    return true;
  }

  function recomputeBcRoster() {
    var players = [];
    var audience = [];
    var tvCount = 0;
    bcMembers.forEach(function (m) {
      if (m.role === 'tv') tvCount++;
      else if (m.role === 'audience') audience.push({ id: m.id, name: m.name, avatarIdx: m.avatarIdx });
      else players.push({ id: m.id, name: m.name, isHost: m.role === 'host' || m.isHost, role: m.role, avatarIdx: m.avatarIdx });
    });
    state.players = players;
    state.audience = audience;
    state.tvCount = tvCount;
    emitRoster();
  }

  function computeVoteTally(voteState) {
    var tally = {};
    if (!voteState || !Array.isArray(voteState.candidates)) return tally;
    for (var i = 0; i < voteState.candidates.length; i++) tally[voteState.candidates[i].slug] = 0;
    var votes = voteState.votes || {};
    Object.keys(votes).forEach(function (k) {
      var slug = votes[k];
      if (slug in tally) tally[slug] += 1;
    });
    return tally;
  }

  function handleServerMsg(msg) {
    if (!msg || typeof msg !== 'object') return;
    var type = msg.type;

    if (type === 'welcome') {
      if (msg.selfId) state.selfId = msg.selfId;
      if (msg.role) state.role = msg.role;
      if (msg.roomCode) state.roomCode = msg.roomCode;
      if (typeof msg.weekendUntil === 'number') state.weekendUntil = msg.weekendUntil;
      if (typeof msg.weekendActive === 'boolean') state.weekendActive = msg.weekendActive;
      if (msg.customDeck !== undefined) state.customDeck = msg.customDeck || null;
      if (msg.hostQueue !== undefined) state.hostQueue = msg.hostQueue || null;
      if (isPlainObject(msg.hostControls)) state.hostControls = Object.assign({}, state.hostControls, msg.hostControls);
      if (msg.reconnectToken) {
        state.reconnectToken = msg.reconnectToken;
        saveSession(state.roomCode, state.selfId, msg.reconnectToken);
      }
      emitStatus();
      return;
    }

    if (type === 'error') {
      emit('error', {
        code: msg.code || 'error',
        message: msg.message || 'Live room error.',
        retryAfterMs: typeof msg.retryAfterMs === 'number' ? msg.retryAfterMs : 0
      });
      return;
    }

    if (type === 'seated' && msg.role) {
      state.role = msg.role;
      emitStatus();
      return;
    }

    if (type === 'sync') {
      if (msg.roomCode) state.roomCode = msg.roomCode;
      if (typeof msg.gameSlug === 'string') {
        if (msg.gameSlug) state.activeGameSlug = resolveSlugAlias(msg.gameSlug);
        else clearActiveGame();
      }
      if (Array.isArray(msg.players)) state.players = msg.players;
      if (Array.isArray(msg.audience)) state.audience = msg.audience;
      if (typeof msg.tvCount === 'number') state.tvCount = msg.tvCount;
      if (msg.voteState !== undefined) state.voteState = msg.voteState;
      if (typeof msg.weekendUntil === 'number') state.weekendUntil = msg.weekendUntil;
      if (typeof msg.weekendActive === 'boolean') state.weekendActive = msg.weekendActive;
      if (msg.customDeck !== undefined) state.customDeck = msg.customDeck || null;
      if (msg.hostQueue !== undefined) state.hostQueue = msg.hostQueue || null;
      if (isPlainObject(msg.hostControls)) state.hostControls = Object.assign({}, state.hostControls, msg.hostControls);
      emitRoster();
      emitStatus();
      return;
    }

    if (type === 'custom_deck_sync') {
      state.customDeck = msg.customDeck || null;
      emit('custom_deck_sync', { customDeck: state.customDeck, ts: msg.ts || Date.now() });
      emitStatus();
      return;
    }

    if (type === 'host_queue_sync') {
      state.hostQueue = msg.hostQueue || null;
      emit('host_queue_sync', { hostQueue: state.hostQueue, ts: msg.ts || Date.now() });
      emitStatus();
      return;
    }

    if (type === 'host_control') {
      if (isPlainObject(msg.hostControls)) state.hostControls = Object.assign({}, state.hostControls, msg.hostControls);
      emit('host_control', msg);
      emitStatus();
      return;
    }

    if (type === 'react') {
      var key = String(msg.senderId || '') + ':' + String(msg.emoji || '') + ':' + String(msg.clientNonce || Math.floor((msg.ts || 0) / 300));
      if (!trackReactKey(key)) return;
      emit('react', {
        emoji: msg.emoji || '🔥',
        sound: msg.sound || '',
        senderName: msg.senderName || 'Guest',
        senderId: msg.senderId || '',
        ts: msg.ts || Date.now()
      });
      return;
    }

    if (type === 'soundboard') {
      emit('soundboard', {
        clip: msg.clip || '',
        fromId: msg.fromId || '',
        fromName: msg.fromName || 'Guest',
        fromRole: msg.fromRole || 'player',
        ts: msg.ts || Date.now()
      });
      return;
    }

    if (type === 'controller_input') {
      if (state.role !== 'host') return;
      emit('controller_input', {
        gameId: resolveSlugAlias(msg.gameId || state.activeGameSlug),
        action: msg.action || '',
        payload: isPlainObject(msg.payload) ? msg.payload : {},
        fromId: msg.fromId || '',
        fromName: msg.fromName || 'Guest',
        fromRole: msg.fromRole || 'player',
        ts: msg.ts || Date.now()
      });
      return;
    }

    if (type === 'vote_update') {
      state.voteState = msg.voteState || null;
      emit('vote_update', {
        voteState: state.voteState,
        tally: msg.tally || computeVoteTally(state.voteState),
        winnerSlug: msg.winnerSlug || ''
      });
      emitStatus();
      return;
    }

    if (type === 'return_to_room') {
      clearActiveGame();
      emitStatus();
      return;
    }
    if (type === 'game_switch') {
      state.activeGameSlug = resolveSlugAlias(msg.gameSlug || msg.slug || '');
      state.voteState = null;
      lastStageByGame = {};
      bcLastStage = null;
      emit('game_switch', {
        gameSlug: state.activeGameSlug,
        gameName: msg.gameName || state.activeGameSlug,
        nameZh: msg.nameZh || '',
        by: msg.by || '',
        reason: msg.reason || 'host',
        ts: msg.ts || Date.now()
      });
      emitStatus();
      return;
    }

    if (type === 'stage_sync') {
      var gameId = resolveSlugAlias(msg.gameId || msg.slug || state.activeGameSlug);
      var pubState = isPlainObject(msg.state) ? msg.state : (isPlainObject(msg.publicPatch) ? msg.publicPatch : {});
      var privState = (state.role === 'tv' || state.role === 'audience')
        ? null
        : (msg.privateState !== undefined ? msg.privateState : (msg.privatePatch !== undefined ? msg.privatePatch : null));
      var prev = lastStageByGame[gameId];
      var seq = typeof msg.seq === 'number' && msg.seq > 0 ? msg.seq : ((prev ? prev.seq : 0) + 1);
      if (prev && seq < prev.seq) return; // Drop stale out-of-order frame
      var packet = {
        gameId: gameId,
        slug: gameId,
        seq: seq,
        state: pubState,
        publicPatch: pubState,
        privateState: privState,
        privatePatch: privState,
        fromHost: msg.fromHost || '',
        ts: msg.ts || Date.now()
      };
      lastStageByGame[gameId] = packet;
      emit('stage_sync', packet);
      return;
    }

    if (type === 'eyes_up') {
      emit('eyes_up', {
        headlineEn: msg.headlineEn || 'Eyes on the main screen!',
        headlineZh: msg.headlineZh || '请抬头看大屏幕！',
        ts: msg.ts || Date.now()
      });
      return;
    }

    if (type === 'audience_vote') {
      emit('audience_vote', {
        pollId: msg.pollId || 'default',
        tally: msg.tally || {},
        totalVotes: typeof msg.totalVotes === 'number' ? msg.totalVotes : 0,
        ts: msg.ts || Date.now()
      });
    }
  }

  function sendBcStageReplay(targetMember) {
    if (!bc || state.role !== 'host' || !bcLastStage) return;
    try {
      bc.postMessage({
        type: 'stage_sync_pub_bc',
        gameId: bcLastStage.gameId,
        seq: bcLastStage.seq,
        state: bcLastStage.state,
        fromHost: bcLastStage.fromHost,
        ts: bcLastStage.ts
      });
      if (
        targetMember &&
        targetMember.role === 'player' &&
        bcLastStage.privateByPlayer &&
        Object.prototype.hasOwnProperty.call(bcLastStage.privateByPlayer, targetMember.id)
      ) {
        bc.postMessage({
          type: 'stage_sync_priv_bc',
          targetId: targetMember.id,
          gameId: bcLastStage.gameId,
          seq: bcLastStage.seq,
          privateState: bcLastStage.privateByPlayer[targetMember.id],
          fromHost: bcLastStage.fromHost,
          ts: bcLastStage.ts
        });
      }
    } catch (_e) { /* noop */ }
  }

  function handleBcMsg(msg) {
    if (!msg || typeof msg !== 'object') return;
    var type = msg.type;
    if (type === 'bc_hello') {
      bcMembers.set(msg.member.id, msg.member);
      recomputeBcRoster();
      // Respond with our own presence so the newcomer learns about us
      if (bc && msg.requestAck) {
        try {
          bc.postMessage({
            type: 'bc_hello',
            requestAck: false,
            member: {
              id: state.selfId,
              name: state.name,
              role: state.role,
              isHost: state.role === 'host',
              avatarIdx: state.avatarIdx,
              ts: Date.now()
            }
          });
        } catch (_e) { /* noop */ }
      }
      if (state.role === 'host' && bcLastStage && msg.member && msg.member.id !== state.selfId) {
        sendBcStageReplay(msg.member);
      }
      return;
    }
    if (type === 'bc_bye') {
      bcMembers.delete(msg.id);
      recomputeBcRoster();
      return;
    }
    if (type === 'controller_input_bc') {
      if (state.role !== 'host') return;
      emit('controller_input', {
        gameId: resolveSlugAlias(msg.gameId || state.activeGameSlug),
        action: msg.action || '',
        payload: isPlainObject(msg.payload) ? msg.payload : {},
        fromId: msg.fromId || '',
        fromName: msg.fromName || 'Guest',
        fromRole: msg.fromRole || 'player',
        ts: msg.ts || Date.now()
      });
      return;
    }
    // Zero-leak BroadcastChannel split: public state (0 secrets) + targeted per-player private packet
    if (type === 'stage_sync_pub_bc') {
      var pubGameId = resolveSlugAlias(msg.gameId || state.activeGameSlug);
      var prevPub = lastStageByGame[pubGameId];
      var pubSeq = typeof msg.seq === 'number' && msg.seq > 0 ? msg.seq : ((prevPub ? prevPub.seq : 0) + 1);
      if (prevPub && pubSeq < prevPub.seq) return;
      var keepPriv = (state.role === 'player' && prevPub && prevPub.seq === pubSeq) ? prevPub.privateState : null;
      var pubStateObj = isPlainObject(msg.state) ? msg.state : {};
      var mergedPub = {
        gameId: pubGameId,
        slug: pubGameId,
        seq: pubSeq,
        state: pubStateObj,
        publicPatch: pubStateObj,
        privateState: keepPriv,
        privatePatch: keepPriv,
        fromHost: msg.fromHost || '',
        ts: msg.ts || Date.now()
      };
      lastStageByGame[pubGameId] = mergedPub;
      emit('stage_sync', mergedPub);
      return;
    }
    if (type === 'stage_sync_priv_bc') {
      // STRICT isolation: TV, audience, and rival players ignore targeted private packets!
      if (state.role !== 'player' || msg.targetId !== state.selfId) return;
      var privGameId = resolveSlugAlias(msg.gameId || state.activeGameSlug);
      var prevPriv = lastStageByGame[privGameId];
      var privSeq = typeof msg.seq === 'number' && msg.seq > 0 ? msg.seq : (prevPriv ? prevPriv.seq : 1);
      if (prevPriv && privSeq < prevPriv.seq) return;
      var baseState = prevPriv && prevPriv.seq === privSeq ? prevPriv.state : {};
      var mergedPriv = {
        gameId: privGameId,
        slug: privGameId,
        seq: privSeq,
        state: baseState,
        publicPatch: baseState,
        privateState: msg.privateState !== undefined ? msg.privateState : null,
        privatePatch: msg.privateState !== undefined ? msg.privateState : null,
        fromHost: msg.fromHost || '',
        ts: msg.ts || Date.now()
      };
      lastStageByGame[privGameId] = mergedPriv;
      emit('stage_sync', mergedPriv);
      return;
    }
    if (type === 'stage_sync') {
      // Legacy fallback: scrub strictly for tv/audience and self
      var legId = resolveSlugAlias(msg.gameId || msg.slug || state.activeGameSlug);
      var legState = isPlainObject(msg.state) ? msg.state : (isPlainObject(msg.publicPatch) ? msg.publicPatch : {});
      emit('stage_sync', {
        gameId: legId,
        slug: legId,
        seq: typeof msg.seq === 'number' ? msg.seq : 1,
        state: legState,
        publicPatch: legState,
        privateState: (state.role === 'player' && msg.privateState !== undefined) ? msg.privateState : null,
        privatePatch: (state.role === 'player' && msg.privateState !== undefined) ? msg.privateState : null,
        fromHost: msg.fromHost || '',
        ts: msg.ts || Date.now()
      });
      return;
    }
    if (type === 'eyes_up') {
      if (state.role === 'player') handleServerMsg(msg);
      return;
    }
    if (type === 'vote_game_bc') {
      if (!state.voteState) return;
      state.voteState.votes[msg.senderId] = msg.slug;
      var tally = computeVoteTally(state.voteState);
      var eligible = Math.max(1, state.players.length + state.audience.length);
      if (tally[msg.slug] > eligible / 2 && (eligible >= 2 || msg.isHost)) {
        var chosen = msg.slug;
        state.activeGameSlug = chosen;
        state.voteState = null;
        emit('vote_update', { voteState: null, tally: tally, winnerSlug: chosen });
        emit('game_switch', { gameSlug: chosen, gameName: chosen, nameZh: '', by: msg.senderId, reason: 'majority', ts: Date.now() });
        emitStatus();
      } else {
        emit('vote_update', { voteState: state.voteState, tally: tally });
      }
      return;
    }
    if (type === 'audience_vote_bc') {
      bcPoll.choices[msg.senderId] = msg.choiceId;
      var aTally = {};
      Object.keys(bcPoll.choices).forEach(function (k) {
        var c = bcPoll.choices[k];
        aTally[c] = (aTally[c] || 0) + 1;
      });
      bcPoll.tally = aTally;
      emit('audience_vote', {
        pollId: bcPoll.pollId,
        tally: aTally,
        totalVotes: Object.keys(bcPoll.choices).length,
        ts: Date.now()
      });
      return;
    }
    handleServerMsg(msg);
  }

  function startBroadcastChannel(roomCode) {
    if (bc) {
      try { bc.close(); } catch (_e) { /* noop */ }
      bc = null;
    }
    bcMembers.clear();
    bcMembers.set(state.selfId, {
      id: state.selfId,
      name: state.name,
      role: state.role,
      isHost: state.role === 'host',
      avatarIdx: state.avatarIdx,
      ts: Date.now()
    });

    if (typeof BroadcastChannel === 'undefined') {
      state.transport = 'local';
      state.connected = false;
      recomputeBcRoster();
      emitStatus();
      return;
    }

    try {
      bc = new BroadcastChannel('couchlobby-live-' + roomCode);
      bc.onmessage = function (ev) { handleBcMsg(ev.data); };
      state.transport = 'broadcast';
      state.connected = true;
      recomputeBcRoster();
      emitStatus();
      bc.postMessage({
        type: 'bc_hello',
        requestAck: true,
        member: {
          id: state.selfId,
          name: state.name,
          role: state.role,
          isHost: state.role === 'host',
          avatarIdx: state.avatarIdx,
          ts: Date.now()
        }
      });
    } catch (_err) {
      state.transport = 'local';
      state.connected = false;
      recomputeBcRoster();
      emitStatus();
    }
  }

  function sendRaw(payload) {
    if (state.transport === 'ws' && ws && ws.readyState === 1) {
      try {
        ws.send(JSON.stringify(payload));
        return true;
      } catch (_e) {
        return false;
      }
    }
    if (state.transport === 'broadcast' && bc) {
      try {
        bc.postMessage(payload);
        return true;
      } catch (_e) {
        return false;
      }
    }
    return false;
  }

  function clearTimers() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }

  function openWebSocket(opts) {
    var loc = global.location;
    var proto = loc.protocol === 'https:' ? 'wss:' : 'ws:';
    var url =
      proto + '//' + loc.host + '/api/room/' + encodeURIComponent(opts.roomCode) + '/ws' +
      '?name=' + encodeURIComponent(opts.name) +
      '&role=' + encodeURIComponent(opts.role) +
      '&avatar=' + encodeURIComponent(String(opts.avatarIdx)) +
      '&id=' + encodeURIComponent(state.selfId) +
      (state.reconnectToken ? '&token=' + encodeURIComponent(state.reconnectToken) : '');

    var socket;
    try {
      socket = new WebSocket(url);
    } catch (_err) {
      startBroadcastChannel(opts.roomCode);
      return;
    }
    ws = socket;

    socket.onopen = function () {
      if (ws !== socket) return;
      openedOnce = true;
      retryCount = 0;
      state.transport = 'ws';
      state.connected = true;
      emitStatus();
      sendRaw({
        type: 'join',
        roomCode: opts.roomCode,
        name: opts.name,
        role: opts.role,
        avatarIdx: opts.avatarIdx
      });
    };

    socket.onmessage = function (ev) {
      if (ws !== socket) return;
      try {
        handleServerMsg(JSON.parse(ev.data));
      } catch (_e) {
        // Ignore malformed packets cleanly
      }
    };

    socket.onerror = function () {
      // Handled in onclose without noisy console errors
    };

    socket.onclose = function () {
      if (ws !== socket) return;
      ws = null;
      if (manualClose) return;

      // If WS was never reachable (e.g. static host without Worker), fall back immediately after 1st failure
      if (!openedOnce) {
        startBroadcastChannel(opts.roomCode);
        return;
      }

      state.connected = false;
      emitStatus();

      if (retryCount < MAX_RETRIES && lastConnectOpts) {
        retryCount += 1;
        var delay = Math.min(8000, 400 * Math.pow(2, retryCount - 1));
        reconnectTimer = setTimeout(function () {
          if (!manualClose && lastConnectOpts) openWebSocket(lastConnectOpts);
        }, delay);
      } else {
        startBroadcastChannel(opts.roomCode);
      }
    };
  }

  function disconnect() {
    manualClose = true;
    clearTimers();
    if (ws) {
      try { ws.close(1000, 'Client disconnected'); } catch (_e) { /* noop */ }
      ws = null;
    }
    if (bc) {
      try {
        bc.postMessage({ type: 'bc_bye', id: state.selfId });
        bc.close();
      } catch (_e) { /* noop */ }
      bc = null;
    }
    state.connected = false;
    state.transport = 'none';
    state.activeGameSlug = '';
    state.players = [];
    state.audience = [];
    state.tvCount = 0;
    state.voteState = null;
    state.weekendActive = false;
    state.weekendUntil = 0;
    state.customDeck = null;
    state.hostQueue = null;
    state.hostControls = {
      pgLock: false,
      adFreeStage: false,
      gazetteCrest: '',
      timerPaused: false,
      timerBoostSeq: 0,
      timerBoostDeltaSec: 0,
      teams: null,
      updatedAt: 0
    };
    lastStageByGame = {};
    bcLastStage = null;
    emitStatus();
  }

  function connect(opts) {
    var cfg = opts || {};
    var code = cleanRoomCode(cfg.roomCode);
    if (!code) return getStatus();

    disconnect();
    manualClose = false;
    openedOnce = false;
    retryCount = 0;

    var role = normalizeRole(cfg.role);
    var name = String(cfg.name || (role === 'tv' ? 'TV Screen' : 'Guest')).trim().slice(0, 20) || 'Guest';
    var avatarIdx = Math.max(0, Math.min(20, Math.floor(Number(cfg.avatarIdx) || 0)));
    var cachedSess = loadSession(code);

    state.roomCode = code;
    state.role = role;
    state.name = name;
    state.avatarIdx = avatarIdx;
    if (cfg.selfId) {
      state.selfId = String(cfg.selfId);
      state.reconnectToken = cfg.token ? String(cfg.token) : (cachedSess && cachedSess.selfId === state.selfId ? cachedSess.reconnectToken : '');
    } else if (cachedSess) {
      state.selfId = cachedSess.selfId;
      state.reconnectToken = cachedSess.reconnectToken;
    } else {
      state.selfId = makeSelfId(role);
      state.reconnectToken = '';
    }
    lastConnectOpts = { roomCode: code, role: role, name: name, avatarIdx: avatarIdx };

    var loc = global.location;
    var isHttp = loc && (loc.protocol === 'http:' || loc.protocol === 'https:');
    if (isHttp && typeof WebSocket !== 'undefined') {
      openWebSocket(lastConnectOpts);
    } else {
      startBroadcastChannel(code);
    }
    return getStatus();
  }

  /* ------------------------------------------------------------------------
     4. Room Actions
     ------------------------------------------------------------------------ */
  function sendReaction(emoji, soundKey) {
    var cleanEmoji = String(emoji || '🔥').slice(0, 12);
    var cleanSound = String(soundKey || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
    var ts = Date.now();
    var nonce = ts + '_' + Math.random().toString(36).slice(2, 6);
    var payload = {
      type: 'react',
      emoji: cleanEmoji,
      sound: cleanSound,
      senderName: state.name,
      senderId: state.selfId || 'local',
      clientNonce: nonce,
      ts: ts
    };
    // Emit immediately for instant tactile feedback, track key to avoid server echo dupe
    trackReactKey(payload.senderId + ':' + cleanEmoji + ':' + Math.floor(ts / 300));
    emit('react', {
      emoji: cleanEmoji,
      sound: cleanSound,
      senderName: payload.senderName,
      senderId: payload.senderId,
      ts: ts
    });
    sendRaw(payload);
  }

  function proposeNextGame(candidates) {
    var list = (Array.isArray(candidates) ? candidates : []).slice(0, 3).map(function (c) {
      if (typeof c === 'string') return { slug: c, name: c, nameZh: '' };
      return {
        slug: String(c.slug || ''),
        name: String(c.name || c.slug || ''),
        nameZh: String(c.nameZh || '')
      };
    }).filter(function (c) { return Boolean(c.slug); });
    if (!list.length) return;

    if (state.transport === 'ws') {
      sendRaw({ type: 'propose_game', candidates: list });
    } else {
      var vs = { candidates: list, votes: {}, openedAt: Date.now(), openedBy: state.selfId };
      state.voteState = vs;
      var tally = computeVoteTally(vs);
      emit('vote_update', { voteState: vs, tally: tally });
      sendRaw({ type: 'vote_update', voteState: vs, tally: tally });
    }
  }

  function castGameVote(slug) {
    var cleanSlug = String(slug || '').trim();
    if (!cleanSlug) return;
    if (state.transport === 'ws') {
      sendRaw({ type: 'vote_game', slug: cleanSlug });
    } else {
      var localMsg = {
        type: 'vote_game_bc',
        slug: cleanSlug,
        senderId: state.selfId || 'local',
        isHost: state.role === 'host'
      };
      handleBcMsg(localMsg);
      sendRaw(localMsg);
    }
  }

  function clearActiveGame() {
    var previous = state.activeGameSlug;
    state.activeGameSlug = '';
    state.voteState = null;
    lastStageByGame = {};
    bcLastStage = null;
    if (previous) emit('game_ended', { gameSlug: previous });
  }

  function returnToRoom() {
    if (!state.connected || state.role !== 'host') return;
    sendRaw({ type: 'return_to_room' });
    if (state.transport === 'broadcast') clearActiveGame();
  }

  function switchGame(slug) {
    var cleanSlug = resolveSlugAlias(slug);
    if (!cleanSlug) return;
    lastStageByGame = {};
    bcLastStage = null;
    if (state.transport === 'ws') {
      sendRaw({ type: 'switch_game', slug: cleanSlug });
    } else {
      var sw = {
        type: 'game_switch',
        gameSlug: cleanSlug,
        gameName: cleanSlug,
        nameZh: '',
        by: state.selfId || 'local',
        reason: 'host',
        ts: Date.now()
      };
      handleServerMsg(sw);
      sendRaw(sw);
    }
  }

  function broadcastStage(gameId, publicState, privateByPlayer) {
    var resolved = resolveSlugAlias(gameId || state.activeGameSlug || '');
    if (!resolved) return;
    var pubObj = isPlainObject(publicState) ? publicState : {};
    var privMap = isPlainObject(privateByPlayer) ? privateByPlayer : null;
    var nextSeq = (stageSeqByGame[resolved] || 0) + 1;
    stageSeqByGame[resolved] = nextSeq;
    var ts = Date.now();

    if (state.transport === 'ws') {
      sendRaw({
        type: 'stage_sync',
        gameId: resolved,
        seq: nextSeq,
        state: pubObj,
        privateByPlayer: privMap,
        fromHost: state.selfId || 'local',
        ts: ts
      });
      return;
    }

    // Zero-leak BroadcastChannel: NEVER post full `privateByPlayer` on shared channel!
    if (state.transport === 'broadcast' && bc) {
      try {
        var pubBytes = JSON.stringify(pubObj).length;
        if (pubBytes > MAX_STAGE_SYNC_BYTES) return;
      } catch (_sz) { return; }
      bcLastStage = {
        gameId: resolved,
        seq: nextSeq,
        state: pubObj,
        privateByPlayer: privMap,
        fromHost: state.selfId || 'local',
        ts: ts
      };
      try {
        bc.postMessage({
          type: 'stage_sync_pub_bc',
          gameId: resolved,
          seq: nextSeq,
          state: pubObj,
          fromHost: state.selfId || 'local',
          ts: ts
        });
        if (privMap) {
          bcMembers.forEach(function (member) {
            if (!member || member.role !== 'player' || member.id === state.selfId) return;
            if (!Object.prototype.hasOwnProperty.call(privMap, member.id)) return;
            bc.postMessage({
              type: 'stage_sync_priv_bc',
              targetId: member.id,
              gameId: resolved,
              seq: nextSeq,
              privateState: privMap[member.id],
              fromHost: state.selfId || 'local',
              ts: ts
            });
          });
        }
      } catch (_e) { /* noop */ }
    }
  }

  function sendControllerInput(gameId, action, payload) {
    if (state.role === 'tv') return false;
    var resolved = resolveSlugAlias(gameId || state.activeGameSlug || '');
    var cleanAct = String(action || '').trim();
    if (!cleanAct || !/^[a-zA-Z0-9_-]{1,32}$/.test(cleanAct)) return false;
    var obj = isPlainObject(payload) ? payload : {};
    if (state.transport === 'ws') {
      return sendRaw({
        type: 'controller_input',
        gameId: resolved,
        action: cleanAct,
        payload: obj,
        ts: Date.now()
      });
    }
    if (state.transport === 'broadcast' && bc) {
      try {
        if (JSON.stringify(obj).length > MAX_CONTROLLER_PAYLOAD_BYTES) return false;
      } catch (_szc) { return false; }
      var bcMsg = {
        type: 'controller_input_bc',
        targetRole: 'host',
        gameId: resolved,
        action: cleanAct,
        payload: obj,
        fromId: state.selfId || 'local',
        fromName: state.name,
        fromRole: state.role,
        ts: Date.now()
      };
      if (state.role === 'host') handleBcMsg(bcMsg);
      return sendRaw(bcMsg);
    }
    return false;
  }

  function sendSoundboard(clip) {
    var cleanClip = String(clip || '').trim().toLowerCase();
    if (SOUNDBOARD_CLIPS.indexOf(cleanClip) === -1) return false;
    if (state.role === 'tv') return false;

    if (state.transport === 'ws') {
      // Server validates 1.2s cooldown authoritatively and broadcasts to ALL clients (including sender)
      return sendRaw({ type: 'soundboard', clip: cleanClip, ts: Date.now() });
    }

    var now = Date.now();
    var elapsed = now - lastLocalSoundboardAt;
    if (lastLocalSoundboardAt > 0 && elapsed < SOUNDBOARD_COOLDOWN_MS) {
      emit('error', {
        code: 'soundboard_cooldown',
        message: 'Soundboard cooling down.',
        retryAfterMs: SOUNDBOARD_COOLDOWN_MS - elapsed
      });
      return false;
    }
    lastLocalSoundboardAt = now;
    var evt = {
      type: 'soundboard',
      clip: cleanClip,
      fromId: state.selfId || 'local',
      fromName: state.name,
      fromRole: state.role,
      ts: now
    };
    emit('soundboard', evt);
    if (state.transport === 'broadcast' && bc) sendRaw(evt);
    return true;
  }

  function isHost() {
    return Boolean(state.connected && state.role === 'host');
  }

  function isController() {
    return Boolean(state.connected && (state.role === 'player' || state.role === 'audience'));
  }

  function isTv() {
    return Boolean(state.connected && state.role === 'tv');
  }

  function isAudience() {
    return Boolean(state.connected && state.role === 'audience');
  }

  function getMyId() {
    return state.selfId || '';
  }

  function getPlayers() {
    return state.players.slice();
  }

  function isLiveMultiplayer() {
    if (!state.connected) return false;
    if (state.role !== 'host') return true;
    var remotePlayers = 0;
    for (var i = 0; i < state.players.length; i++) {
      if (state.players[i].id !== state.selfId) remotePlayers++;
    }
    return remotePlayers > 0 || state.tvCount > 0 || state.audience.length > 0;
  }

  function getLastStageSync(gameId) {
    var resolved = resolveSlugAlias(gameId || state.activeGameSlug || '');
    return (resolved && lastStageByGame[resolved]) ? lastStageByGame[resolved] : null;
  }

  function renderControllerShell(opts) {
    var o = opts || {};
    var zh = o.lang === 'zh';
    var title = o.title || (zh ? '手机手柄' : 'Phone Controller');
    var subtitle = o.subtitle || '';
    var code = state.roomCode || o.roomCode || '----';
    var roleText = state.role === 'audience'
      ? (zh ? '观众席' : 'AUDIENCE')
      : (zh ? '玩家' : 'PLAYER');
    var connText = state.connected
      ? (zh ? '已连接' : 'LIVE')
      : (zh ? '重连中…' : 'RECONNECTING');
    var body = o.bodyHtml || '';
    var showSb = o.showSoundboard !== false;
    var sbHtml = '';
    if (showSb) {
      var pads = SOUNDBOARD_META.map(function (c) {
        var lbl = zh ? c.labelZh : c.labelEn;
        return (
          '<button type="button" class="cl-sb-pad" data-soundboard-clip="' + escapeAttr(c.id) + '" aria-label="' + escapeAttr(lbl) + '">' +
            '<span class="cl-sb-emoji" aria-hidden="true">' + c.emoji + '</span>' +
            '<span class="cl-sb-label">' + escapeAttr(lbl) + '</span>' +
          '</button>'
        );
      }).join('');
      sbHtml = '<div class="cl-phone-soundboard" role="group" aria-label="' + (zh ? '实时音效板' : 'Live Soundboard') + '">' + pads + '</div>';
    }
    return (
      '<section class="cl-phone-ctrl" data-role="controller-shell">' +
        '<header class="cl-phone-ctrl-head">' +
          '<div class="cl-phone-ctrl-meta">' +
            '<span class="cl-role-badge cl-role-badge--' + escapeAttr(state.role) + '">' + escapeAttr(roleText) + '</span>' +
            '<span class="cl-phone-ctrl-room">' + escapeAttr(code) + '</span>' +
            '<span class="cl-phone-ctrl-conn' + (state.connected ? ' is-live' : '') + '">' + escapeAttr(connText) + '</span>' +
          '</div>' +
          '<h2 class="cl-phone-ctrl-title">' + escapeAttr(title) + '</h2>' +
          (subtitle ? '<p class="cl-phone-ctrl-sub">' + escapeAttr(subtitle) + '</p>' : '') +
        '</header>' +
        '<div class="cl-phone-ctrl-body">' + body + '</div>' +
        sbHtml +
      '</section>'
    );
  }

  function sendEyesUp(headlineEn, headlineZh) {
    var msg = {
      type: 'eyes_up',
      headlineEn: String(headlineEn || 'Eyes on the main screen!').slice(0, 120),
      headlineZh: String(headlineZh || '请抬头看大屏幕！').slice(0, 80),
      ts: Date.now()
    };
    sendRaw(msg);
  }

  function castAudienceVote(choiceId) {
    var cleanChoice = String(choiceId || '').trim().slice(0, 48);
    if (!cleanChoice) return;
    if (state.transport === 'ws') {
      sendRaw({ type: 'audience_vote', choiceId: cleanChoice });
    } else {
      var bcMsg = { type: 'audience_vote_bc', choiceId: cleanChoice, senderId: state.selfId || 'local' };
      handleBcMsg(bcMsg);
      sendRaw(bcMsg);
    }
  }

  function renderBinaryPads(opts) {
    var o = opts || {};
    var dis = o.disabled ? ' disabled' : '';
    var pA = o.picked === 'A';
    var pB = o.picked === 'B';
    return (
      '<div class="cl-binary-pads" role="group">' +
        '<button type="button" class="cl-binary-pad cl-binary-pad--a' + (pA ? ' is-picked' : '') + '" data-binary-pick="A" aria-pressed="' + (pA ? 'true' : 'false') + '"' + dis + '>' +
          '<span class="cl-binary-label">' + escapeAttr(o.labelA || 'A') + '</span>' +
          (o.subA ? '<span class="cl-binary-sub">' + escapeAttr(o.subA) + '</span>' : '') +
        '</button>' +
        '<button type="button" class="cl-binary-pad cl-binary-pad--b' + (pB ? ' is-picked' : '') + '" data-binary-pick="B" aria-pressed="' + (pB ? 'true' : 'false') + '"' + dis + '>' +
          '<span class="cl-binary-label">' + escapeAttr(o.labelB || 'B') + '</span>' +
          (o.subB ? '<span class="cl-binary-sub">' + escapeAttr(o.subB) + '</span>' : '') +
        '</button>' +
      '</div>'
    );
  }

  function renderAvatarVoteGrid(opts) {
    var o = opts || {};
    var list = Array.isArray(o.players) ? o.players : [];
    var myId = String(o.myId || '');
    var excludeSelf = o.excludeSelf !== false;
    var pickedId = String(o.pickedId || '');
    var dis = Boolean(o.disabled);
    var cards = list.map(function (p) {
      var pid = String(p && p.id != null ? p.id : p);
      var pname = String(p && p.name != null ? p.name : p);
      if (excludeSelf && myId && pid === myId) return '';
      var isPicked = Boolean(pickedId && pickedId === pid);
      var init = pname.trim().slice(0, 1).toUpperCase() || '?';
      return (
        '<button type="button" class="cl-vote-avatar-btn' + (isPicked ? ' is-picked' : '') + '" data-vote-player="' + escapeAttr(pid) + '" aria-pressed="' + (isPicked ? 'true' : 'false') + '"' + (dis ? ' disabled' : '') + '>' +
          '<span class="cl-vote-avatar-disc" aria-hidden="true">' + escapeAttr(init) + '</span>' +
          '<span class="cl-vote-avatar-name">' + escapeAttr(pname) + '</span>' +
        '</button>'
      );
    }).join('');
    return '<div class="cl-vote-avatar-grid" role="group">' + cards + '</div>';
  }

  function renderNumpadInput(opts) {
    var o = opts || {};
    var val = o.value !== undefined && o.value !== null ? String(o.value) : '';
    var unit = o.unit ? ' ' + escapeAttr(o.unit) : '';
    var minAttr = o.min !== undefined ? ' min="' + escapeAttr(o.min) + '"' : '';
    var maxAttr = o.max !== undefined ? ' max="' + escapeAttr(o.max) + '"' : '';
    var dis = o.submitted ? ' disabled' : '';
    var wager = o.wager !== undefined ? String(o.wager) : '0';
    var wagerHtml = o.showWager
      ? '<label class="cl-numpad-wager"><span>Wager</span><input type="number" class="cl-numpad-wager-input" data-numpad-wager value="' + escapeAttr(wager) + '" min="0" max="500" step="25"' + dis + ' /></label>'
      : '';
    var btnLabel = o.submitLabel || (o.submitted ? 'Locked In' : 'Lock In');
    return (
      '<div class="cl-numpad-box">' +
        '<div class="cl-numpad-row">' +
          '<input type="number" inputmode="numeric" class="cl-numpad-input" data-numpad-val value="' + escapeAttr(val) + '"' + minAttr + maxAttr + dis + ' />' +
          (unit ? '<span class="cl-numpad-unit">' + unit + '</span>' : '') +
        '</div>' +
        wagerHtml +
        '<button type="button" class="cl-btn cl-btn--primary cl-numpad-submit" data-numpad-submit' + dis + '>' + escapeAttr(btnLabel) + '</button>' +
      '</div>'
    );
  }

  function hasWeekendPass() {
    if (state.transport === 'ws') {
      return Boolean(state.weekendActive && state.weekendUntil > Date.now());
    }
    return Boolean(global.CL_V10 && typeof global.CL_V10.weekendActive === 'function' && global.CL_V10.weekendActive());
  }

  function getCustomDeck() {
    return state.customDeck || null;
  }

  function getHostQueue() {
    return state.hostQueue || null;
  }

  function getHostControls() {
    return state.hostControls;
  }

  function injectCustomDeck(deckObj) {
    if (state.transport === 'ws') {
      return sendRaw({ type: 'inject_custom_deck', deck: deckObj });
    }
    if (!hasWeekendPass()) {
      emit('error', { code: 'weekend_pass_required', message: 'An active Weekend Pass is required to push custom decks live.' });
      return false;
    }
    var pkt = { type: 'custom_deck_sync', customDeck: deckObj || null, ts: Date.now() };
    handleServerMsg(pkt);
    return sendRaw(pkt);
  }

  function clearCustomDeck() {
    if (state.transport === 'ws') {
      return sendRaw({ type: 'inject_custom_deck', clear: true });
    }
    if (!hasWeekendPass()) return false;
    var pkt = { type: 'custom_deck_sync', customDeck: null, ts: Date.now() };
    handleServerMsg(pkt);
    return sendRaw(pkt);
  }

  function setNightQueue(acts, launchNow) {
    if (state.transport === 'ws') {
      return sendRaw({ type: 'host_queue_advance', action: 'set', acts: acts, launchNow: Boolean(launchNow) });
    }
    if (!hasWeekendPass()) {
      emit('error', { code: 'weekend_pass_required', message: 'An active Weekend Pass is required for the 3-Act night queue.' });
      return false;
    }
    var q = { acts: Array.isArray(acts) ? acts.slice(0, 3) : [], currentIndex: 0, updatedAt: Date.now() };
    var pkt = { type: 'host_queue_sync', hostQueue: q, ts: Date.now() };
    handleServerMsg(pkt);
    sendRaw(pkt);
    if (launchNow && q.acts[0] && q.acts[0].slug) switchGame(q.acts[0].slug);
    return true;
  }

  function advanceNightQueue(index) {
    if (state.transport === 'ws') {
      var payload = typeof index === 'number'
        ? { type: 'host_queue_advance', action: 'jump', index: index }
        : { type: 'host_queue_advance', action: 'next' };
      return sendRaw(payload);
    }
    if (!hasWeekendPass() || !state.hostQueue || !state.hostQueue.acts.length) return false;
    var nextIdx = typeof index === 'number'
      ? Math.max(0, Math.min(state.hostQueue.acts.length - 1, index))
      : (state.hostQueue.currentIndex + 1) % state.hostQueue.acts.length;
    var nextQ = Object.assign({}, state.hostQueue, { currentIndex: nextIdx, updatedAt: Date.now() });
    var pkt = { type: 'host_queue_sync', hostQueue: nextQ, ts: Date.now() };
    handleServerMsg(pkt);
    sendRaw(pkt);
    switchGame(nextQ.acts[nextIdx].slug);
    return true;
  }

  function clearNightQueue() {
    if (state.transport === 'ws') {
      return sendRaw({ type: 'host_queue_advance', action: 'clear' });
    }
    if (!hasWeekendPass()) return false;
    var pkt = { type: 'host_queue_sync', hostQueue: null, ts: Date.now() };
    handleServerMsg(pkt);
    return sendRaw(pkt);
  }

  function sendHostControl(action, payload) {
    var body = Object.assign({ type: 'host_control', action: String(action || '') }, isPlainObject(payload) ? payload : {});
    if (state.transport === 'ws') {
      return sendRaw(body);
    }
    if (!hasWeekendPass()) {
      emit('error', { code: 'weekend_pass_required', message: 'An active Weekend Pass is required for Host Control Deck actions.' });
      return false;
    }
    var nextCtrl = Object.assign({}, state.hostControls, { updatedAt: Date.now() });
    if (action === 'timer_boost') {
      nextCtrl.timerBoostSeq += 1;
      nextCtrl.timerBoostDeltaSec = Number(body.deltaSec) || 0;
      if (typeof body.paused === 'boolean') nextCtrl.timerPaused = body.paused;
    } else if (action === 'pg_lock') {
      nextCtrl.pgLock = Boolean(body.enabled);
    } else if (action === 'stage_style') {
      nextCtrl.adFreeStage = Boolean(body.adFreeStage);
      if (typeof body.gazetteCrest === 'string') nextCtrl.gazetteCrest = body.gazetteCrest;
    } else if (action === 'clear_teams') {
      nextCtrl.teams = null;
    } else if (action === 'shuffle_teams') {
      var presets = [
        { id: 'owls', name: 'Amber Owls', crest: '🦉', color: '#F4C35C' },
        { id: 'foxes', name: 'Crimson Foxes', crest: '🦊', color: '#E06C5A' },
        { id: 'stags', name: 'Emerald Stags', crest: '🦌', color: '#4AD69B' },
        { id: 'lynxes', name: 'Cobalt Lynxes', crest: '🐾', color: '#6EB2F7' }
      ];
      var tc = Math.max(2, Math.min(4, parseInt(body.teamCount, 10) || 2));
      var teams = presets.slice(0, tc).map(function (p) { return Object.assign({}, p, { members: [] }); });
      var pool = state.players.slice();
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      for (var k = 0; k < pool.length; k++) teams[k % tc].members.push({ id: pool[k].id, name: pool[k].name });
      nextCtrl.teams = teams;
    }
    var pkt = Object.assign({}, body, { type: 'host_control', hostControls: nextCtrl, teams: nextCtrl.teams, ts: Date.now() });
    handleServerMsg(pkt);
    return sendRaw(pkt);
  }

  global.CL_LIVE = {
    LIVE_SYNC_SLUGS: LIVE_SYNC_SLUGS,
    isSlugLiveSynced: isSlugLiveSynced,
    renderQrSvg: renderQrSvg,
    buildJoinUrl: buildJoinUrl,
    connect: connect,
    disconnect: disconnect,
    getStatus: getStatus,
    on: on,
    off: off,
    sendReaction: sendReaction,
    proposeNextGame: proposeNextGame,
    castGameVote: castGameVote,
    switchGame: switchGame,
    returnToRoom: returnToRoom,
    broadcastStage: broadcastStage,
    sendControllerInput: sendControllerInput,
    sendSoundboard: sendSoundboard,
    sendEyesUp: sendEyesUp,
    castAudienceVote: castAudienceVote,
    hasWeekendPass: hasWeekendPass,
    getCustomDeck: getCustomDeck,
    getHostQueue: getHostQueue,
    getHostControls: getHostControls,
    injectCustomDeck: injectCustomDeck,
    clearCustomDeck: clearCustomDeck,
    setNightQueue: setNightQueue,
    advanceNightQueue: advanceNightQueue,
    clearNightQueue: clearNightQueue,
    sendHostControl: sendHostControl,
    isHost: isHost,
    isController: isController,
    isTv: isTv,
    isAudience: isAudience,
    getMyId: getMyId,
    getPlayers: getPlayers,
    isLiveMultiplayer: isLiveMultiplayer,
    getLastStageSync: getLastStageSync,
    renderControllerShell: renderControllerShell,
    renderBinaryPads: renderBinaryPads,
    renderAvatarVoteGrid: renderAvatarVoteGrid,
    renderNumpadInput: renderNumpadInput
  };
})(typeof window !== 'undefined' ? window : globalThis);
