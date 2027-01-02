/* ==========================================================================
   CouchLobby 10.0 — Zero-Login Social Systems, Party Passport, Challenge
   Duel Links, Async Turn Relay, Inside-Joke Deck Studio, Podium Superlatives
   & Quiet Supporter Atelier Metadata.
   100% zero-CDN. Zero banned trademarks. Exposes window.CL_V10.
   ========================================================================== */
(function (global) {
  'use strict';

  var MAX_PAYLOAD_BYTES = 16384; // 16 KB UTF-8 hard limit
  var CUSTOM_DECKS_KEY = 'cl_v10_custom_decks_v1';
  var PASSPORT_KEY = 'cl_v10_passport_v1';
  var DECK_TYPES = ['wordPairs', 'witPrompts', 'agentWords', 'drawWords', 'categories'];
  var MAX_DECKS = 40;
  var MAX_ITEMS_PER_DECK = 120;
  var MAX_FREEZE_SHIELDS = 3;
  var MAX_RECENT_HIGHLIGHTS = 12;

  /* In-memory fallback for environments without localStorage (e.g. private mode / Node tests) */
  var _memStore = {};

  function readStore(key) {
    try {
      if (global.localStorage && typeof global.localStorage.getItem === 'function') {
        return global.localStorage.getItem(key);
      }
    } catch (e) { /* fallback to memory */ }
    return Object.prototype.hasOwnProperty.call(_memStore, key) ? _memStore[key] : null;
  }

  function writeStore(key, val) {
    try {
      if (global.localStorage && typeof global.localStorage.setItem === 'function') {
        global.localStorage.setItem(key, val);
        return true;
      }
    } catch (e) { /* fallback to memory */ }
    _memStore[key] = String(val);
    return true;
  }

  /* ------------------------------------------------------------------------
     UTF-8 Safe Base64URL Payload Codec (16 KB cap, clean rejection)
     ------------------------------------------------------------------------ */
  function bytesToBase64(bytes) {
    if (typeof global.btoa === 'function') {
      var bin = '';
      var chunk = 0x8000;
      for (var i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      return global.btoa(bin);
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(bytes).toString('base64');
    }
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var out = '';
    for (var j = 0; j < bytes.length; j += 3) {
      var b1 = bytes[j];
      var b2 = j + 1 < bytes.length ? bytes[j + 1] : 0;
      var b3 = j + 2 < bytes.length ? bytes[j + 2] : 0;
      var triplet = (b1 << 16) | (b2 << 8) | b3;
      out += chars[(triplet >> 18) & 63];
      out += chars[(triplet >> 12) & 63];
      out += j + 1 < bytes.length ? chars[(triplet >> 6) & 63] : '=';
      out += j + 2 < bytes.length ? chars[triplet & 63] : '=';
    }
    return out;
  }

  function base64ToBytes(b64) {
    if (typeof global.atob === 'function') {
      var bin = global.atob(b64);
      var out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        out[i] = bin.charCodeAt(i);
      }
      return out;
    }
    if (typeof Buffer !== 'undefined') {
      var buf = Buffer.from(b64, 'base64');
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    }
    return null;
  }

  function utf8Encode(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    var encoded = unescape(encodeURIComponent(str));
    var out = new Uint8Array(encoded.length);
    for (var i = 0; i < encoded.length; i++) {
      out[i] = encoded.charCodeAt(i);
    }
    return out;
  }

  function utf8Decode(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    var bin = '';
    for (var i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return decodeURIComponent(escape(bin));
  }

  function encodePayload(obj) {
    try {
      if (obj === undefined) return null;
      var json = JSON.stringify(obj);
      if (typeof json !== 'string') return null;
      var bytes = utf8Encode(json);
      if (!bytes || bytes.length > MAX_PAYLOAD_BYTES) return null;
      var b64 = bytesToBase64(bytes);
      return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    } catch (e) {
      return null;
    }
  }

  function decodePayload(str) {
    try {
      if (typeof str !== 'string') return null;
      var clean = str.trim();
      if (!clean || clean.length > 24000) return null;
      if (!/^[A-Za-z0-9\-_]+={0,2}$/.test(clean)) return null;
      var b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
      var pad = b64.length % 4;
      if (pad === 1) return null;
      if (pad === 2) b64 += '==';
      else if (pad === 3) b64 += '=';
      var bytes = base64ToBytes(b64);
      if (!bytes || bytes.length === 0 || bytes.length > MAX_PAYLOAD_BYTES) return null;
      var json = utf8Decode(bytes);
      var parsed = JSON.parse(json);
      if (parsed === null || typeof parsed !== 'object') return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     PG-Safe HTML-Stripped Text Sanitizer
     ------------------------------------------------------------------------ */
  var _MILD_FILTER_RE = /\b(f+u+c+k\w*|s+h+i+t\w*|b+i+t+c+h\w*|a+s+s+h+o+l+e\w*|d+a+m+n\w*|c+u+n+t\w*|d+i+c+k\w*)\b/gi;

  function sanitizeText(str, maxLen) {
    var limit = (typeof maxLen === 'number' && isFinite(maxLen) && maxLen > 0) ? Math.floor(maxLen) : 120;
    if (str === null || str === undefined) return '';
    var s = String(str);
    s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ');
    s = s.replace(/<style[\s\S]*?<\/style>/gi, ' ');
    s = s.replace(/<[^>]*>/g, ' ');
    s = s.replace(/[<>]/g, '');
    s = s.replace(/[\u0000-\u001F\u007F]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    s = s.replace(_MILD_FILTER_RE, function (m) {
      return m.charAt(0) + '***';
    });
    if (Array.from) {
      var chars = Array.from(s);
      if (chars.length > limit) {
        return chars.slice(0, limit).join('').trim();
      }
      return s;
    }
    return s.length > limit ? s.slice(0, limit).trim() : s;
  }

  function hasBaseUrl() {
    try {
      if (global.location && typeof global.location.href === 'string') {
        return global.location.href.split('#')[0];
      }
    } catch (e) {}
    return '';
  }

  function extractHashParam(hashStr, key) {
    var raw = typeof hashStr === 'string'
      ? hashStr
      : (global.location && typeof global.location.hash === 'string' ? global.location.hash : '');
    if (!raw) return null;
    var hashIdx = raw.indexOf('#');
    var frag = hashIdx >= 0 ? raw.slice(hashIdx + 1) : raw;
    if (!frag) return null;
    var prefix = key + '=';
    if (frag.indexOf(prefix) === 0) {
      return frag.slice(prefix.length).split('&')[0];
    }
    var parts = frag.split('&');
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].indexOf(prefix) === 0) {
        return parts[i].slice(prefix.length);
      }
    }
    return null;
  }

  function formatDurationMMSS(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function sanitizeSlug(slug) {
    return String(slug || '').toLowerCase().replace(/[^a-z0-9\-_]/g, '').slice(0, 64);
  }

  function clampAvatarIdx(idx) {
    var n = Math.floor(Number(idx) || 0);
    if (!isFinite(n) || n < 0) return 0;
    return n % 6;
  }

  /* ------------------------------------------------------------------------
     Challenge Duel Links (#challenge=<b64>)
     ------------------------------------------------------------------------ */
  var challenge = {
    createUrl: function (opts) {
      var o = opts || {};
      var slug = sanitizeSlug(o.slug);
      if (!slug) return '';
      var payload = {
        v: 1,
        slug: slug,
        day: o.day ? sanitizeText(o.day, 20) : null,
        seed: (o.seed !== undefined && o.seed !== null) ? sanitizeText(o.seed, 32) : null,
        sender: sanitizeText(o.sender || 'Host', 28) || 'Host',
        avatarIdx: clampAvatarIdx(o.avatarIdx),
        seconds: (typeof o.seconds === 'number' && isFinite(o.seconds) && o.seconds >= 0) ? Math.round(o.seconds * 10) / 10 : null,
        score: (typeof o.score === 'number' && isFinite(o.score)) ? Math.round(o.score) : null,
        summary: sanitizeText(o.summary || '', 120),
        labelEn: sanitizeText(o.labelEn || '', 60),
        labelZh: sanitizeText(o.labelZh || '', 60),
        ts: Date.now()
      };
      var b64 = encodePayload(payload);
      if (!b64) return '';
      return hasBaseUrl() + '#challenge=' + b64;
    },

    parseHash: function (hashStr) {
      var token = extractHashParam(hashStr, 'challenge');
      if (!token) return null;
      var data = decodePayload(token);
      if (!data || typeof data.slug !== 'string') return null;
      var slug = sanitizeSlug(data.slug);
      if (!slug) return null;
      return {
        v: Number(data.v) || 1,
        slug: slug,
        day: data.day ? sanitizeText(data.day, 20) : null,
        seed: data.seed ? sanitizeText(data.seed, 32) : null,
        sender: sanitizeText(data.sender || 'Friend', 28) || 'Friend',
        avatarIdx: clampAvatarIdx(data.avatarIdx),
        seconds: (typeof data.seconds === 'number' && isFinite(data.seconds) && data.seconds >= 0) ? data.seconds : null,
        score: (typeof data.score === 'number' && isFinite(data.score)) ? data.score : null,
        summary: sanitizeText(data.summary || '', 120),
        labelEn: sanitizeText(data.labelEn || '', 60),
        labelZh: sanitizeText(data.labelZh || '', 60),
        ts: Number(data.ts) || 0
      };
    },

    evaluateDuel: function (ch, myResult) {
      var c = ch || {};
      var m = myResult || {};
      var oppName = sanitizeText(c.sender || 'Friend', 24) || 'Friend';
      var myName = sanitizeText(m.sender || 'You', 24) || 'You';
      var isScoreGame = (c.score !== null && c.score !== undefined && isFinite(Number(c.score)));
      var isTimedDaily = (!isScoreGame && typeof c.seconds === 'number' && isFinite(c.seconds) && c.seconds > 0);

      var won = false;
      var tied = false;
      var margin = 0;
      var headlineEn = '';
      var headlineZh = '';
      var detailEn = '';
      var detailZh = '';

      if (isScoreGame) {
        var oppScore = Number(c.score) || 0;
        var myScore = (typeof m.score === 'number' && isFinite(m.score)) ? Number(m.score) : 0;
        margin = Math.abs(myScore - oppScore);
        if (myScore > oppScore) {
          won = true;
          headlineEn = 'Duel Won! You Beat ' + oppName;
          headlineZh = '对决胜利！你赢了 ' + oppName;
          detailEn = myScore + ' pts vs ' + oppScore + ' pts (+' + margin + ' lead)';
          detailZh = myScore + ' 分 vs ' + oppScore + ' 分（领先 ' + margin + ' 分）';
        } else if (myScore < oppScore) {
          won = false;
          headlineEn = oppName + ' Holds the Crown';
          headlineZh = oppName + ' 暂时领跑';
          detailEn = myScore + ' pts vs ' + oppScore + ' pts (' + margin + ' behind)';
          detailZh = myScore + ' 分 vs ' + oppScore + ' 分（差 ' + margin + ' 分）';
        } else {
          tied = true;
          headlineEn = 'Dead Heat Tie!';
          headlineZh = '旗鼓相当，平局！';
          detailEn = 'Both finished at ' + myScore + ' pts.';
          detailZh = '双方同样拿下 ' + myScore + ' 分。';
        }
      } else if (isTimedDaily) {
        var oppSec = Math.max(0.1, Number(c.seconds) || 0);
        var mySec = (typeof m.seconds === 'number' && isFinite(m.seconds) && m.seconds >= 0) ? Number(m.seconds) : oppSec;
        margin = Math.round(Math.abs(oppSec - mySec) * 10) / 10;
        var oppFmt = formatDurationMMSS(oppSec);
        var myFmt = formatDurationMMSS(mySec);
        if (mySec < oppSec - 0.05) {
          won = true;
          headlineEn = 'Duel Won! Faster Than ' + oppName;
          headlineZh = '挑战成功！比 ' + oppName + ' 更快';
          detailEn = myFmt + ' vs ' + oppFmt + ' (' + margin + 's faster)';
          detailZh = myFmt + ' vs ' + oppFmt + '（快了 ' + margin + ' 秒）';
        } else if (mySec > oppSec + 0.05) {
          won = false;
          headlineEn = oppName + ' Was Faster This Time';
          headlineZh = '这局 ' + oppName + ' 更快一步';
          detailEn = myFmt + ' vs ' + oppFmt + ' (' + margin + 's behind)';
          detailZh = myFmt + ' vs ' + oppFmt + '（慢了 ' + margin + ' 秒）';
        } else {
          tied = true;
          headlineEn = 'Exact Photo Finish!';
          headlineZh = '毫秒级平局！';
          detailEn = 'Both finished in ' + myFmt + '.';
          detailZh = '双方同以 ' + myFmt + ' 完赛。';
        }
      } else {
        tied = true;
        headlineEn = 'Challenge Completed!';
        headlineZh = '已完成好友战书！';
        detailEn = 'You answered ' + oppName + '\'s invite.';
        detailZh = '你已完成 ' + oppName + ' 发起的挑战。';
      }

      var counterUrl = challenge.createUrl({
        slug: c.slug,
        day: c.day,
        seed: c.seed,
        sender: myName,
        avatarIdx: m.avatarIdx,
        seconds: (typeof m.seconds === 'number' && isFinite(m.seconds)) ? m.seconds : null,
        score: (typeof m.score === 'number' && isFinite(m.score)) ? m.score : null,
        summary: won ? (myName + ' took the lead!') : (myName + ' demands a rematch!'),
        labelEn: c.labelEn || '',
        labelZh: c.labelZh || ''
      });

      return {
        won: won,
        tied: tied,
        margin: margin,
        headlineEn: headlineEn,
        headlineZh: headlineZh,
        detailEn: detailEn,
        detailZh: detailZh,
        counterUrl: counterUrl
      };
    }
  };

  /* ------------------------------------------------------------------------
     Async Group-Chat Turn Relay (#async=<b64>)
     ------------------------------------------------------------------------ */
  var asyncTurn = {
    createUrl: function (opts) {
      var o = opts || {};
      var slug = sanitizeSlug(o.slug);
      if (!slug) return '';
      var payload = {
        v: 1,
        slug: slug,
        turn: Math.max(0, Math.floor(Number(o.turn) || 0)),
        sender: sanitizeText(o.sender || 'Host', 28) || 'Host',
        avatarIdx: clampAvatarIdx(o.avatarIdx),
        boardState: o.boardState !== undefined ? o.boardState : null,
        nextPlayerName: sanitizeText(o.nextPlayerName || '', 28),
        summaryEn: sanitizeText(o.summaryEn || '', 120),
        summaryZh: sanitizeText(o.summaryZh || '', 120),
        ts: Date.now()
      };
      var b64 = encodePayload(payload);
      if (!b64) return '';
      return hasBaseUrl() + '#async=' + b64;
    },

    parseHash: function (hashStr) {
      var token = extractHashParam(hashStr, 'async');
      if (!token) return null;
      var data = decodePayload(token);
      if (!data || typeof data.slug !== 'string') return null;
      var slug = sanitizeSlug(data.slug);
      if (!slug) return null;
      return {
        v: Number(data.v) || 1,
        slug: slug,
        turn: Math.max(0, Math.floor(Number(data.turn) || 0)),
        sender: sanitizeText(data.sender || 'Friend', 28) || 'Friend',
        avatarIdx: clampAvatarIdx(data.avatarIdx),
        boardState: data.boardState !== undefined ? data.boardState : null,
        nextPlayerName: sanitizeText(data.nextPlayerName || '', 28),
        summaryEn: sanitizeText(data.summaryEn || '', 120),
        summaryZh: sanitizeText(data.summaryZh || '', 120),
        ts: Number(data.ts) || 0
      };
    }
  };

  /* ------------------------------------------------------------------------
     Inside-Joke Custom Deck Studio (localStorage + URL Share + Templates)
     ------------------------------------------------------------------------ */
  var DECK_TEMPLATES = [
    {
      id: 'tpl-office',
      key: 'office',
      type: 'witPrompts',
      nameEn: 'Office Standup Legends',
      nameZh: '打工人晨会梗包',
      descEn: 'Relatable PG comedy prompts about meetings, coffee, and calendar chaos.',
      descZh: '围绕周会、咖啡与日程表崩塌的爆笑职场轻喜剧题库。',
      items: [
        'The real reason the 9 AM standup ran 45 minutes',
        'A polite email phrase that secretly means panic',
        'What the office microwave has definitely witnessed',
        'A suspiciously honest Slack status message',
        'The worst possible background to leave on during a pitch',
        'An unwritten rule about the breakroom fridge',
        'The true superpower of the team spreadsheet wizard',
        'Why the printer only jams five minutes before deadline'
      ],
      itemsZh: [
        '早上九点站会硬生生开了45分钟的真实原因',
        '听起来很礼貌、其实内心已经崩了的群消息',
        '茶水间微波炉绝对目睹过的离奇事件',
        '一条过于诚实的在线状态签名',
        '远程开会忘记关的最离谱虚拟背景',
        '公司冰箱里没人明说但人人都懂的潜规则',
        '表格大神真正隐藏的超能力',
        '打印机总在截止前五分钟卡纸的科学解释'
      ]
    },
    {
      id: 'tpl-roommates',
      key: 'roommates',
      type: 'wordPairs',
      nameEn: 'Roommate House Rules',
      nameZh: '室友同居日常',
      descEn: 'Warm, hilarious word pairs inspired by apartment life and late-night snacks.',
      descZh: '灵感来自合租日常与深夜宵夜的温馨爆笑双词包。',
      items: [
        { category: 'Kitchen', categoryZh: '厨房', majority: 'Air Fryer', decoy: 'Toaster Oven', majorityZh: '空气炸锅', decoyZh: '小烤箱', majClues: ['Makes fries crispy fast', 'Noisy countertop hero', 'Basket slides out'], decClues: ['Tiny glass door', 'Melts cheese toast', 'Coils glow orange'], majCluesZh: ['薯条速脆神器', '呼呼作响', '抽屉式炸篮'], decCluesZh: ['透明小玻璃门', '适合烤吐司', '上下发热管'] },
        { category: 'Living Room', categoryZh: '客厅', majority: 'Throw Blanket', decoy: 'Bath Towel', majorityZh: '沙发毛毯', decoyZh: '浴巾', majClues: ['Movie night essential', 'Folds on the armrest', 'Soft fleece warmth'], decClues: ['Dries wet hair', 'Hangs on a hook', 'Terrycloth loops'], majCluesZh: ['看电影必备', '搭在扶手上', '毛茸茸超暖'], decCluesZh: ['吸水擦身', '挂在浴室钩上', '棉圈手感'] },
        { category: 'Chores', categoryZh: '家务', majority: 'Dishwasher', decoy: 'Washing Machine', majorityZh: '洗碗机', decoyZh: '洗衣机', majClues: ['Uses tiny pods', 'Hides messy plates', 'Top rack glasses'], decClues: ['Spins socks wild', 'Eats one lone sock', 'Needs gentle cycle'], majCluesZh: ['放洗碗块', '藏起油腻盘子', '上层放杯子'], decCluesZh: ['高速甩干', '神秘吞掉一只袜子', '可选轻柔模式'] },
        { category: 'Night Owl', categoryZh: '熬夜', majority: 'Midnight Ramen', decoy: 'Morning Cereal', majorityZh: '深夜泡面', decoyZh: '早餐麦片', majClues: ['Steamy salty comfort', 'Three-minute timer', 'Slurped quietly'], decClues: ['Poured with cold milk', 'Crunchy spoonful', 'Bright cardboard box'], majCluesZh: ['热腾腾超香', '等三分钟揭盖', '吸溜吸溜'], decCluesZh: ['配冰牛奶', '咔嚓咔嚓', '大纸盒装'] },
        { category: 'Delivery', categoryZh: '外卖', majority: 'Bubble Tea', decoy: 'Iced Latte', majorityZh: '珍珠奶茶', decoyZh: '冰拿铁', majClues: ['Fat straw needed', 'Chewy sweet pearls', 'Pick sugar level'], decClues: ['Espresso meets milk', 'Morning wake-up cup', 'Clear plastic lid'], majCluesZh: ['需要粗吸管', 'Q弹嚼着喝', '可选几分糖'], decCluesZh: ['浓缩配牛奶', '早起续命', '微苦回甘'] },
        { category: 'Weekend', categoryZh: '周末', majority: 'Couch Nap', decoy: 'Hotel Sleep', majorityZh: '沙发午睡', decoyZh: '酒店大床', majClues: ['TV humming softly', 'Unexpectedly two hours', 'Cushion pillow mark'], decClues: ['Crisp tucked sheets', 'Blackout curtain bliss', 'Tiny shampoo bottles'], majCluesZh: ['电视当白噪音', '醒来天都黑了', '脸上有抱枕印'], decCluesZh: ['雪白挺括被褥', '遮光窗帘超好', '迷你洗护套'] }
      ],
      itemsZh: [
        '空气炸锅 / 小烤箱',
        '沙发毛毯 / 浴巾',
        '洗碗机 / 洗衣机',
        '深夜泡面 / 早餐麦片',
        '珍珠奶茶 / 冰拿铁',
        '沙发午睡 / 酒店大床'
      ]
    },
    {
      id: 'tpl-family',
      key: 'family',
      type: 'categories',
      nameEn: 'Family Game Night',
      nameZh: '全家欢乐夜',
      descEn: 'All-ages rapid-fire categories for grandparents, kids, and weekend guests.',
      descZh: '老少咸宜的快节奏分类词库，适合家庭聚会与周末做客。',
      items: [
        'Things inside a kitchen junk drawer',
        'Snacks you can eat with one hand',
        'Animals that look surprisingly fancy',
        'Sounds you hear on a Sunday morning',
        'Things that always disappear in the house',
        'Movies everyone can quote one line from',
        'Best toppings for homemade pizza',
        'Items you pack for a sunny beach picnic',
        'Things that make dogs sprint to the door',
        'Board game moments that cause giggles'
      ],
      itemsZh: [
        '厨房杂物抽屉里一定会有的东西',
        '一只手就能吃的小零食',
        '长得莫名很有贵族气质的动物',
        '周日早上能听到的声音',
        '家里永远找不到的神秘物品',
        '全家都能背出一句台词的电影',
        '自制披萨最香的配料',
        '晴天海边野餐必带的物品',
        '一听到就会让小狗狂奔到门口的东西',
        '家庭桌游里让人笑到拍桌的瞬间'
      ]
    }
  ];

  function isValidDeckType(type) {
    return DECK_TYPES.indexOf(type) !== -1;
  }

  function parseWordPairItem(raw) {
    if (raw && typeof raw === 'object') {
      var maj = sanitizeText(raw.majority || raw.a || raw.wordA || '', 48);
      var dec = sanitizeText(raw.decoy || raw.b || raw.wordB || '', 48);
      if (!maj || !dec) return null;
      var out = {
        id: sanitizeText(raw.id || ('cp-' + Math.random().toString(36).slice(2, 8)), 28),
        category: sanitizeText(raw.category || 'Custom', 36) || 'Custom',
        majority: maj,
        decoy: dec,
        majClues: Array.isArray(raw.majClues) ? raw.majClues.slice(0, 3).map(function (c) { return sanitizeText(c, 60); }).filter(Boolean) : ['Custom pack clue'],
        decClues: Array.isArray(raw.decClues) ? raw.decClues.slice(0, 3).map(function (c) { return sanitizeText(c, 60); }).filter(Boolean) : ['Custom decoy clue']
      };
      if (raw.categoryZh) out.categoryZh = sanitizeText(raw.categoryZh, 36);
      if (raw.majorityZh) out.majorityZh = sanitizeText(raw.majorityZh, 48);
      if (raw.decoyZh) out.decoyZh = sanitizeText(raw.decoyZh, 48);
      if (Array.isArray(raw.majCluesZh)) out.majCluesZh = raw.majCluesZh.slice(0, 3).map(function (c) { return sanitizeText(c, 60); }).filter(Boolean);
      if (Array.isArray(raw.decCluesZh)) out.decCluesZh = raw.decCluesZh.slice(0, 3).map(function (c) { return sanitizeText(c, 60); }).filter(Boolean);
      return out;
    }
    if (typeof raw === 'string') {
      var txt = sanitizeText(raw, 110);
      if (!txt) return null;
      var sep = txt.indexOf('|') !== -1 ? '|' : (txt.indexOf('/') !== -1 ? '/' : (txt.indexOf('，') !== -1 ? '，' : null));
      if (!sep) return null;
      var parts = txt.split(sep);
      var left = sanitizeText(parts[0], 48);
      var right = sanitizeText(parts.slice(1).join(' '), 48);
      if (!left || !right) return null;
      return {
        id: 'cp-' + Math.random().toString(36).slice(2, 8),
        category: 'Custom',
        majority: left,
        decoy: right,
        majClues: ['Custom pack clue'],
        decClues: ['Custom decoy clue']
      };
    }
    return null;
  }

  function sanitizeDeckObject(deck, forceNewId) {
    if (!deck || typeof deck !== 'object') return null;
    var type = isValidDeckType(deck.type) ? deck.type : 'witPrompts';
    var rawName = sanitizeText(deck.name || deck.nameEn || deck.title || 'Custom Deck', 48) || 'Custom Deck';
    var rawNameZh = sanitizeText(deck.nameZh || '', 48);
    var rawItems = Array.isArray(deck.items) ? deck.items : [];
    var rawItemsZh = Array.isArray(deck.itemsZh) ? deck.itemsZh : [];

    var cleanItems = [];
    var cleanItemsZh = [];
    for (var i = 0; i < rawItems.length && cleanItems.length < MAX_ITEMS_PER_DECK; i++) {
      if (type === 'wordPairs') {
        var wp = parseWordPairItem(rawItems[i]);
        if (wp) cleanItems.push(wp);
      } else {
        var txt = (typeof rawItems[i] === 'object' && rawItems[i] !== null)
          ? sanitizeText(rawItems[i].en || rawItems[i].text || rawItems[i].zh || '', 120)
          : sanitizeText(rawItems[i], 120);
        if (txt) cleanItems.push(txt);
      }
    }
    for (var j = 0; j < rawItemsZh.length && cleanItemsZh.length < MAX_ITEMS_PER_DECK; j++) {
      if (type === 'wordPairs' && rawItemsZh[j] && typeof rawItemsZh[j] === 'object') {
        var wpZh = parseWordPairItem(rawItemsZh[j]);
        if (wpZh) cleanItemsZh.push(wpZh);
      } else {
        var zhTxt = sanitizeText(rawItemsZh[j], 120);
        if (zhTxt) cleanItemsZh.push(zhTxt);
      }
    }

    var id = (!forceNewId && deck.id)
      ? sanitizeText(deck.id, 40).replace(/[^a-zA-Z0-9\-_]/g, '')
      : ('deck-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6));
    if (!id) id = 'deck-' + Date.now().toString(36);

    return {
      id: id,
      name: rawName,
      nameZh: rawNameZh || '',
      type: type,
      active: deck.active !== false,
      items: cleanItems,
      itemsZh: cleanItemsZh,
      source: sanitizeText(deck.source || 'local', 16) || 'local',
      updatedAt: Number(deck.updatedAt) || Date.now()
    };
  }

  function loadDecksRaw() {
    try {
      var raw = readStore(CUSTOM_DECKS_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      var out = [];
      for (var i = 0; i < arr.length && out.length < MAX_DECKS; i++) {
        var clean = sanitizeDeckObject(arr[i], false);
        if (clean) out.push(clean);
      }
      return out;
    } catch (e) {
      return [];
    }
  }

  function saveDecksRaw(arr) {
    try {
      writeStore(CUSTOM_DECKS_KEY, JSON.stringify(arr.slice(0, MAX_DECKS)));
      return true;
    } catch (e) {
      return false;
    }
  }

  function cloneDeck(d) {
    return JSON.parse(JSON.stringify(d));
  }

  var decks = {
    TYPES: DECK_TYPES.slice(),
    TEMPLATES: DECK_TEMPLATES.map(function (t) { return cloneDeck(t); }),

    list: function () {
      return loadDecksRaw().map(cloneDeck);
    },

    save: function (deck) {
      var clean = sanitizeDeckObject(deck, false);
      if (!clean) return null;
      var list = loadDecksRaw();
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === clean.id) { idx = i; break; }
      }
      clean.updatedAt = Date.now();
      if (idx >= 0) list[idx] = clean;
      else list.unshift(clean);
      saveDecksRaw(list);
      return cloneDeck(clean);
    },

    remove: function (id) {
      var target = String(id || '');
      var list = loadDecksRaw();
      var next = list.filter(function (d) { return d.id !== target; });
      if (next.length === list.length) return false;
      saveDecksRaw(next);
      return true;
    },

    toggleActive: function (id) {
      var target = String(id || '');
      var list = loadDecksRaw();
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === target) {
          list[i].active = !list[i].active;
          list[i].updatedAt = Date.now();
          saveDecksRaw(list);
          return cloneDeck(list[i]);
        }
      }
      return null;
    },

    getActiveCount: function () {
      var list = loadDecksRaw();
      var n = 0;
      for (var i = 0; i < list.length; i++) {
        if (list[i].active) n++;
      }
      return n;
    },

    getActiveMerged: function (baseDecks) {
      var base = (baseDecks && typeof baseDecks === 'object') ? baseDecks : {};
      var merged = {};
      var keys = Object.keys(base);
      for (var k = 0; k < keys.length; k++) {
        merged[keys[k]] = base[keys[k]];
      }

      var customPriority = {};
      var activeDecks = loadDecksRaw().filter(function (d) { return d.active; });

      for (var i = 0; i < activeDecks.length; i++) {
        var dk = activeDecks[i];
        var t = dk.type;
        if (!isValidDeckType(t)) continue;
        if (!customPriority[t]) customPriority[t] = [];
        for (var j = 0; j < dk.items.length; j++) {
          var item = dk.items[j];
          if (t === 'wordPairs' && dk.itemsZh && dk.itemsZh[j] && typeof dk.itemsZh[j] === 'string' && !item.majorityZh) {
            var zhWp = parseWordPairItem(dk.itemsZh[j]);
            if (zhWp) {
              item = cloneDeck(item);
              item.majorityZh = zhWp.majority;
              item.decoyZh = zhWp.decoy;
            }
          }
          customPriority[t].push(item);
        }
        if (dk.itemsZh && dk.itemsZh.length > 0 && t !== 'wordPairs') {
          var zhKey = t + 'Zh';
          if (!customPriority[zhKey]) customPriority[zhKey] = [];
          for (var z = 0; z < dk.itemsZh.length; z++) {
            customPriority[zhKey].push(dk.itemsZh[z]);
          }
        }
      }

      var prioKeys = Object.keys(customPriority);
      for (var p = 0; p < prioKeys.length; p++) {
        var pk = prioKeys[p];
        var additions = customPriority[pk];
        var existing = Array.isArray(base[pk]) ? base[pk] : [];
        merged[pk] = additions.concat(existing);
      }

      merged._customPriority = customPriority;
      return merged;
    },

    generateFriendPrompts: function (namesArr, lang) {
      var isZh = lang === 'zh';
      var raw = Array.isArray(namesArr) ? namesArr : (typeof namesArr === 'string' ? namesArr.split(/[,，\n]+/) : []);
      var names = [];
      for (var i = 0; i < raw.length; i++) {
        var n = sanitizeText(raw[i], 20);
        if (n) names.push(n);
      }
      if (names.length === 0) {
        names = isZh ? ['房主', '神秘嘉宾', '今晚MVP'] : ['the host', 'a mystery guest', 'tonight\'s MVP'];
      }
      var pick = function (idx) { return names[idx % names.length]; };
      var pair = function (idx) {
        var a = pick(idx);
        var b = names.length > 1 ? pick(idx + 1) : (isZh ? '隔壁邻居' : 'a polite neighbor');
        return [a, b];
      };

      var p0 = pair(0);
      var p1 = pair(1);
      var p2 = pair(2);
      var p3 = pair(3);

      if (isZh) {
        return [
          pick(0) + ' 开了一家只营业两小时的夜宵摊，招牌菜叫什么？',
          '如果 ' + p0[0] + ' 和 ' + p0[1] + ' 组队去参加荒岛求生，第1天谁先崩溃？',
          pick(1) + ' 手机相册里绝对藏着一张离谱照片，配文是什么？',
          '用三个词形容 ' + pick(2) + ' 刚睡醒时的战斗力',
          p1[0] + ' 突发奇想发明的新款饮料，广告语会怎么写？',
          '如果 ' + pick(3) + ' 当选今晚客厅总统，发布的第一条离谱法令是？',
          p2[0] + ' 偷偷给 ' + p2[1] + ' 的群备注改成了什么？',
          pick(0) + ' 在电梯里偶遇偶像时最有可能脱口而出的第一句话',
          '把 ' + pick(1) + ' 的周末日常拍成纪录片，片名应该叫什么？',
          p3[0] + ' 和 ' + p3[1] + ' 合拍的双人综艺，收视率爆表的名场面是？',
          pick(2) + ' 迟到十分钟后能想出最丝滑的借口是什么？',
          '假如今晚的零食突然拥有了思想，它最想对 ' + pick(3) + ' 说什么？'
        ];
      }

      return [
        'The signature dish at ' + pick(0) + '\'s pop-up late-night diner',
        'Why ' + p0[0] + ' and ' + p0[1] + ' got kicked out of a very polite book club',
        'The surprising secret motto written on ' + pick(1) + '\'s coffee mug',
        'A three-word movie title about ' + pick(2) + ' assembling flat-pack furniture',
        'The wildly unnecessary invention ' + p1[0] + ' would pitch on a weekend show',
        'The very first cozy decree if ' + pick(3) + ' became mayor of this living room',
        'What ' + p2[0] + ' secretly saved ' + p2[1] + ' as in their phone contacts',
        'The awkward first sentence ' + pick(0) + ' says after accidentally waving at a stranger',
        'The narrator\'s opening line for a nature documentary starring ' + pick(1),
        'The unexpected talent that makes ' + p3[0] + ' and ' + p3[1] + ' unbeatable trivia partners',
        'The smoothest excuse ' + pick(2) + ' delivers after arriving ten minutes late',
        'If tonight\'s snack bowl could talk, what advice would it give ' + pick(3) + '?'
      ];
    },

    exportShareUrl: function (deck) {
      var clean = sanitizeDeckObject(deck, false);
      if (!clean) return '';
      var payload = {
        v: 1,
        name: clean.name,
        nameZh: clean.nameZh || '',
        type: clean.type,
        items: clean.items,
        itemsZh: clean.itemsZh || []
      };
      var b64 = encodePayload(payload);
      if (!b64) return '';
      return hasBaseUrl() + '#deck=' + b64;
    },

    importFromHash: function (hashStr) {
      var token = extractHashParam(hashStr, 'deck');
      if (!token) return null;
      var data = decodePayload(token);
      if (!data || !Array.isArray(data.items) || data.items.length === 0) return null;
      var clean = sanitizeDeckObject({
        name: data.name,
        nameZh: data.nameZh,
        type: data.type,
        items: data.items,
        itemsZh: data.itemsZh,
        source: 'imported',
        active: true
      }, true);
      if (!clean || clean.items.length === 0) return null;
      clean.itemCount = clean.items.length;
      return clean;
    },

    saveImported: function (deck) {
      var clean = sanitizeDeckObject(deck, true);
      if (!clean) return null;
      clean.source = 'imported';
      clean.active = true;
      return decks.save(clean);
    }
  };

  /* ------------------------------------------------------------------------
     Zero-Login Party Passport (24 Badges, 5 Frames, Freeze Shields, CL1 Sync)
     ------------------------------------------------------------------------ */
  var LEVEL_THRESHOLDS = [0, 100, 240, 420, 650, 940, 1280, 1680, 2140, 2680, 3300, 4000];

  var LEVEL_TITLES = [
    ['Newcomer Guest', '初来贵客'],
    ['Warm-Up Spark', '热场小能手'],
    ['Table Regular', '客厅常客'],
    ['Clever Storyteller', '妙语说书人'],
    ['Parlor Tactician', '牌桌策略家'],
    ['Crowd Favorite', '全场人气王'],
    ['Showrunner Pro', '王牌主持'],
    ['Midnight Legend', '午夜传奇'],
    ['Velvet Curator', '丝绒策展人'],
    ['Grand Host', '殿堂主理人'],
    ['Salon Icon', '沙龙典范'],
    ['Heirloom Champion', '传世冠军']
  ];

  function levelInfoForXp(xp) {
    var val = Math.max(0, Math.floor(Number(xp) || 0));
    var lvl = 1;
    for (var i = 0; i < LEVEL_THRESHOLDS.length; i++) {
      if (val >= LEVEL_THRESHOLDS[i]) lvl = i + 1;
    }
    var pair = LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, lvl - 1)];
    return { level: lvl, titleEn: pair[0], titleZh: pair[1] };
  }

  var BADGES = [
    { id: 'first-toast', glyph: '🥂', titleEn: 'First Toast', titleZh: '开场干杯', descEn: 'Finish your first game.', descZh: '完成首场游戏。', check: function (p) { return p.gamesPlayed >= 1; } },
    { id: 'five-nights', glyph: '🕯️', titleEn: 'Warm Welcome', titleZh: '熟悉面孔', descEn: 'Play 5 matches.', descZh: '累计完成 5 场游戏。', check: function (p) { return p.gamesPlayed >= 5; } },
    { id: 'ten-nights', glyph: '🎲', titleEn: 'Table Regular', titleZh: '客厅常客', descEn: 'Play 10 matches.', descZh: '累计完成 10 场游戏。', check: function (p) { return p.gamesPlayed >= 10; } },
    { id: 'twenty-five', glyph: '🎭', titleEn: 'Encore Star', titleZh: '返场之星', descEn: 'Play 25 matches.', descZh: '累计完成 25 场游戏。', check: function (p) { return p.gamesPlayed >= 25; } },
    { id: 'fifty-nights', glyph: '👑', titleEn: 'Golden Host', titleZh: '金麦主理人', descEn: 'Play 50 matches.', descZh: '累计完成 50 场游戏。', check: function (p) { return p.gamesPlayed >= 50; } },
    { id: 'first-win', glyph: '🏆', titleEn: 'First Crown', titleZh: '初尝胜果', descEn: 'Win your first match.', descZh: '赢得首场胜利。', check: function (p) { return p.wins >= 1; } },
    { id: 'five-wins', glyph: '🥇', titleEn: 'Rising Champ', titleZh: '连胜新星', descEn: 'Win 5 matches.', descZh: '累计赢得 5 场胜利。', check: function (p) { return p.wins >= 5; } },
    { id: 'fifteen-wins', glyph: '💎', titleEn: 'Velvet Ace', titleZh: '丝绒王牌', descEn: 'Win 15 matches.', descZh: '累计赢得 15 场胜利。', check: function (p) { return p.wins >= 15; } },
    { id: 'explorer-3', glyph: '🧭', titleEn: 'Curious Mind', titleZh: '好奇玩家', descEn: 'Try 3 different games.', descZh: '体验 3 款不同游戏。', check: function (p) { return p.uniqueSlugs.length >= 3; } },
    { id: 'explorer-10', glyph: '🗺️', titleEn: 'Shelf Hopper', titleZh: '书架漫游者', descEn: 'Try 10 different games.', descZh: '体验 10 款不同游戏。', check: function (p) { return p.uniqueSlugs.length >= 10; } },
    { id: 'explorer-25', glyph: '🧳', titleEn: 'Grand Explorer', titleZh: '百游探险家', descEn: 'Try 25 different games.', descZh: '体验 25 款不同游戏。', check: function (p) { return p.uniqueSlugs.length >= 25; } },
    { id: 'explorer-50', glyph: '🌟', titleEn: 'Curator Halfway', titleZh: '半壁藏家', descEn: 'Try 50 different games.', descZh: '体验 50 款不同游戏。', check: function (p) { return p.uniqueSlugs.length >= 50; } },
    { id: 'daily-first', glyph: '☀️', titleEn: 'Morning Sip', titleZh: '晨间第一谜', descEn: 'Solve 1 daily puzzle.', descZh: '解开 1 道每日谜题。', check: function (p) { return p.dailySolvedTotal >= 1; } },
    { id: 'daily-five', glyph: '📰', titleEn: 'Paper Regular', titleZh: '晨报读者', descEn: 'Solve 5 daily puzzles.', descZh: '解开 5 道每日谜题。', check: function (p) { return p.dailySolvedTotal >= 5; } },
    { id: 'daily-twenty', glyph: '📚', titleEn: 'Puzzle Devotee', titleZh: '解谜收藏家', descEn: 'Solve 20 daily puzzles.', descZh: '解开 20 道每日谜题。', check: function (p) { return p.dailySolvedTotal >= 20; } },
    { id: 'streak-3', glyph: '🔥', titleEn: 'Three-Day Spark', titleZh: '三日火花', descEn: 'Reach a 3-day daily streak.', descZh: '达成 3 天每日连胜。', check: function (p) { return p.longestStreak >= 3; } },
    { id: 'streak-7', glyph: '⚡', titleEn: 'Week On Fire', titleZh: '七日燃情', descEn: 'Reach a 7-day daily streak.', descZh: '达成 7 天每日连胜。', check: function (p) { return p.longestStreak >= 7; } },
    { id: 'streak-14', glyph: '🌙', titleEn: 'Fortnight Ace', titleZh: '半月不辍', descEn: 'Reach a 14-day daily streak.', descZh: '达成 14 天每日连胜。', check: function (p) { return p.longestStreak >= 14; } },
    { id: 'speed-demon', glyph: '⏱️', titleEn: 'Speed Demon', titleZh: '闪电解题', descEn: 'Solve a daily under 30s.', descZh: '30 秒内解开每日谜题。', check: function (p) { return countFastSolves(p, 0) >= 1; } },
    { id: 'shield-keeper', glyph: '🛡️', titleEn: 'Safe Harbor', titleZh: '稳妥护盾', descEn: 'Hold 2+ freeze shields.', descZh: '同时持有 2 个以上连胜护盾。', check: function (p) { return p.freezeShields >= 2; } },
    { id: 'genre-trio', glyph: '🎨', titleEn: 'Genre Hopper', titleZh: '跨界玩家', descEn: 'Play 3 different engines.', descZh: '体验 3 种不同玩法引擎。', check: function (p) { return (p._enginesPlayed || []).length >= 3; } },
    { id: 'genre-master', glyph: '🎪', titleEn: 'All-Rounder', titleZh: '全能玩家', descEn: 'Play 6 different engines.', descZh: '体验 6 种不同玩法引擎。', check: function (p) { return (p._enginesPlayed || []).length >= 6; } },
    { id: 'custom-maker', glyph: '✍️', titleEn: 'Inside Joker', titleZh: '造梗大师', descEn: 'Save a custom deck.', descZh: '创建 1 个自定义梗包。', check: function () { return loadDecksRaw().length >= 1; } },
    { id: 'level-five', glyph: '✨', titleEn: 'Brass Medalist', titleZh: '黄铜勋章', descEn: 'Reach Passport Level 5.', descZh: '通行证升至 5 级。', check: function (p) { return levelInfoForXp(p.xp).level >= 5; } }
  ];

  var FRAMES = [
    { id: 'classic', titleEn: 'Classic Ivory', titleZh: '经典象牙', descEn: 'Unlocked for every guest.', descZh: '所有玩家默认解锁。', accent: '#E8DFCF', check: function () { return true; } },
    { id: 'brass', titleEn: 'Brushed Brass', titleZh: '拉丝黄铜', descEn: 'Play 3 matches.', descZh: '完成 3 场游戏解锁。', accent: '#D9A441', check: function (p) { return p.gamesPlayed >= 3; } },
    { id: 'vermilion', titleEn: 'Wax Vermilion', titleZh: '红蜡朱砂', descEn: 'Win 3 matches or solve 3 dailies.', descZh: '赢 3 场或解开 3 道每日谜题。', accent: '#C63D3F', check: function (p) { return p.wins >= 3 || p.dailySolvedTotal >= 3; } },
    { id: 'emerald', titleEn: 'Salon Emerald', titleZh: '沙龙翡翠', descEn: 'Reach a 3-day streak or try 8 games.', descZh: '3 天连胜或体验 8 款游戏解锁。', accent: '#2BA37A', check: function (p) { return p.longestStreak >= 3 || p.uniqueSlugs.length >= 8; } },
    { id: 'starlight', titleEn: 'Starlight Foil', titleZh: '星光烫金', descEn: 'Reach Level 5 or unlock 10 badges.', descZh: '升至 5 级或解锁 10 枚徽章。', accent: '#B8A2FF', check: function (p) { return levelInfoForXp(p.xp).level >= 5 || p.unlockedBadges.length >= 10; } }
  ];

  function countFastSolves(p, bucketIdx) {
    var total = 0;
    var h = p.speedHistograms || {};
    var keys = Object.keys(h);
    for (var i = 0; i < keys.length; i++) {
      var arr = h[keys[i]];
      if (Array.isArray(arr) && arr[bucketIdx]) total += arr[bucketIdx];
    }
    return total;
  }

  function bucketForSeconds(sec) {
    var s = Number(sec) || 0;
    if (s < 30) return 0;
    if (s < 60) return 1;
    if (s < 120) return 2;
    if (s < 240) return 3;
    return 4;
  }

  function defaultPassport() {
    return {
      xp: 0,
      level: 1,
      titleEn: LEVEL_TITLES[0][0],
      titleZh: LEVEL_TITLES[0][1],
      gamesPlayed: 0,
      wins: 0,
      uniqueSlugs: [],
      dailySolvedTotal: 0,
      streak: 0,
      longestStreak: 0,
      freezeShields: 1,
      lastDailyDate: null,
      shieldUsedToday: false,
      speedHistograms: {},
      unlockedBadges: [],
      equippedFrame: 'classic',
      unlockedFrames: ['classic'],
      recentHighlights: [],
      _enginesPlayed: [],
      _dailyKeys: []
    };
  }

  function normalizePassport(raw) {
    var d = defaultPassport();
    if (!raw || typeof raw !== 'object') return d;
    d.xp = Math.max(0, Math.floor(Number(raw.xp) || 0));
    var li = levelInfoForXp(d.xp);
    d.level = li.level;
    d.titleEn = li.titleEn;
    d.titleZh = li.titleZh;
    d.gamesPlayed = Math.max(0, Math.floor(Number(raw.gamesPlayed) || 0));
    d.wins = Math.max(0, Math.floor(Number(raw.wins) || 0));
    d.uniqueSlugs = Array.isArray(raw.uniqueSlugs) ? uniqueStrings(raw.uniqueSlugs, 120) : [];
    d.dailySolvedTotal = Math.max(0, Math.floor(Number(raw.dailySolvedTotal) || 0));
    d.streak = Math.max(0, Math.floor(Number(raw.streak) || 0));
    d.longestStreak = Math.max(d.streak, Math.floor(Number(raw.longestStreak) || 0));
    d.freezeShields = Math.max(0, Math.min(MAX_FREEZE_SHIELDS, raw.freezeShields !== undefined ? Math.floor(Number(raw.freezeShields) || 0) : 1));
    d.lastDailyDate = (typeof raw.lastDailyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastDailyDate)) ? raw.lastDailyDate : null;
    d.shieldUsedToday = Boolean(raw.shieldUsedToday);
    d.speedHistograms = {};
    if (raw.speedHistograms && typeof raw.speedHistograms === 'object') {
      var sk = Object.keys(raw.speedHistograms);
      for (var i = 0; i < sk.length; i++) {
        var arr = raw.speedHistograms[sk[i]];
        if (Array.isArray(arr)) {
          d.speedHistograms[sanitizeSlug(sk[i])] = [0, 1, 2, 3, 4].map(function (bi) {
            return Math.max(0, Math.floor(Number(arr[bi]) || 0));
          });
        }
      }
    }
    d.unlockedBadges = Array.isArray(raw.unlockedBadges) ? uniqueStrings(raw.unlockedBadges, 40) : [];
    d.unlockedFrames = Array.isArray(raw.unlockedFrames) ? uniqueStrings(['classic'].concat(raw.unlockedFrames), 10) : ['classic'];
    d.equippedFrame = (typeof raw.equippedFrame === 'string' && d.unlockedFrames.indexOf(raw.equippedFrame) !== -1) ? raw.equippedFrame : 'classic';
    d.recentHighlights = Array.isArray(raw.recentHighlights) ? raw.recentHighlights.slice(0, MAX_RECENT_HIGHLIGHTS) : [];
    d._enginesPlayed = Array.isArray(raw._enginesPlayed) ? uniqueStrings(raw._enginesPlayed, 20) : [];
    d._dailyKeys = Array.isArray(raw._dailyKeys) ? uniqueStrings(raw._dailyKeys, 120) : [];
    return d;
  }

  function uniqueStrings(arr, maxCount) {
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length && out.length < (maxCount || 100); i++) {
      var s = sanitizeText(arr[i], 64);
      if (s && !seen[s]) {
        seen[s] = true;
        out.push(s);
      }
    }
    return out;
  }

  function loadPassportInternal() {
    try {
      var raw = readStore(PASSPORT_KEY);
      if (!raw) return defaultPassport();
      return normalizePassport(JSON.parse(raw));
    } catch (e) {
      return defaultPassport();
    }
  }

  function savePassportInternal(p) {
    var li = levelInfoForXp(p.xp);
    p.level = li.level;
    p.titleEn = li.titleEn;
    p.titleZh = li.titleZh;
    try {
      writeStore(PASSPORT_KEY, JSON.stringify(p));
    } catch (e) {}
  }

  function publicPassportView(p) {
    return {
      xp: p.xp,
      level: p.level,
      titleEn: p.titleEn,
      titleZh: p.titleZh,
      gamesPlayed: p.gamesPlayed,
      wins: p.wins,
      uniqueSlugs: p.uniqueSlugs.slice(),
      dailySolvedTotal: p.dailySolvedTotal,
      streak: p.streak,
      longestStreak: p.longestStreak,
      freezeShields: p.freezeShields,
      lastDailyDate: p.lastDailyDate,
      shieldUsedToday: Boolean(p.shieldUsedToday),
      speedHistograms: JSON.parse(JSON.stringify(p.speedHistograms || {})),
      unlockedBadges: p.unlockedBadges.slice(),
      equippedFrame: p.equippedFrame,
      unlockedFrames: p.unlockedFrames.slice(),
      recentHighlights: (p.recentHighlights || []).slice()
    };
  }

  function evaluateUnlocks(p) {
    var newly = [];
    for (var i = 0; i < BADGES.length; i++) {
      var b = BADGES[i];
      if (p.unlockedBadges.indexOf(b.id) === -1) {
        var earned = false;
        try { earned = Boolean(b.check(p)); } catch (e) { earned = false; }
        if (earned) {
          p.unlockedBadges.push(b.id);
          newly.push({ kind: 'badge', id: b.id, glyph: b.glyph, titleEn: b.titleEn, titleZh: b.titleZh });
        }
      }
    }
    for (var j = 0; j < FRAMES.length; j++) {
      var f = FRAMES[j];
      if (p.unlockedFrames.indexOf(f.id) === -1) {
        var fEarned = false;
        try { fEarned = Boolean(f.check(p)); } catch (e) { fEarned = false; }
        if (fEarned) {
          p.unlockedFrames.push(f.id);
          newly.push({ kind: 'frame', id: f.id, glyph: '🖼️', titleEn: f.titleEn, titleZh: f.titleZh });
        }
      }
    }
    return newly;
  }

  function isoToday() {
    var d = new Date();
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return y + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null;
    var a = fromIso.split('-').map(Number);
    var b = toIso.split('-').map(Number);
    if (a.length !== 3 || b.length !== 3) return null;
    var tA = Date.UTC(a[0], a[1] - 1, a[2]);
    var tB = Date.UTC(b[0], b[1] - 1, b[2]);
    return Math.round((tB - tA) / 86400000);
  }

  var passport = {
    BADGES: BADGES.map(function (b) {
      return { id: b.id, glyph: b.glyph, titleEn: b.titleEn, titleZh: b.titleZh, descEn: b.descEn, descZh: b.descZh };
    }),
    FRAMES: FRAMES.map(function (f) {
      return { id: f.id, titleEn: f.titleEn, titleZh: f.titleZh, descEn: f.descEn, descZh: f.descZh, accent: f.accent };
    }),
    SPEED_LABELS: ['<30s', '30-60s', '1-2m', '2-4m', '4m+'],

    get: function () {
      var p = loadPassportInternal();
      return publicPassportView(p);
    },

    recordMatch: function (opts) {
      var o = opts || {};
      var p = loadPassportInternal();
      var slug = sanitizeSlug(o.slug || 'couch-game');
      var engine = sanitizeText(o.engine || '', 12).toUpperCase();
      var isNewSlug = Boolean(slug && p.uniqueSlugs.indexOf(slug) === -1);

      p.gamesPlayed += 1;
      if (o.won) p.wins += 1;
      if (isNewSlug) p.uniqueSlugs.push(slug);
      if (engine && p._enginesPlayed.indexOf(engine) === -1) p._enginesPlayed.push(engine);

      var xpGain = 40 + (o.won ? 25 : 0) + (isNewSlug ? 15 : 0);
      p.xp += xpGain;

      if (p.gamesPlayed % 5 === 0 && p.freezeShields < MAX_FREEZE_SHIELDS) {
        p.freezeShields += 1;
      }

      if (o.highlights || o.score !== undefined) {
        var note = Array.isArray(o.highlights) && o.highlights.length > 0
          ? sanitizeText(o.highlights[0], 90)
          : (o.won ? 'Victory' : 'Played');
        p.recentHighlights.unshift({
          slug: slug,
          won: Boolean(o.won),
          score: (typeof o.score === 'number' && isFinite(o.score)) ? Math.round(o.score) : null,
          seconds: (typeof o.seconds === 'number' && isFinite(o.seconds)) ? Math.round(o.seconds) : null,
          note: note,
          ts: Date.now()
        });
        if (p.recentHighlights.length > MAX_RECENT_HIGHLIGHTS) {
          p.recentHighlights = p.recentHighlights.slice(0, MAX_RECENT_HIGHLIGHTS);
        }
      }

      var li = levelInfoForXp(p.xp);
      p.level = li.level;
      p.titleEn = li.titleEn;
      p.titleZh = li.titleZh;
      var newlyUnlocked = evaluateUnlocks(p);
      savePassportInternal(p);
      return { passport: publicPassportView(p), newlyUnlocked: newlyUnlocked };
    },

    recordDaily: function (opts) {
      var o = opts || {};
      var p = loadPassportInternal();
      var slug = sanitizeSlug(o.slug || 'daily-stars');
      var dateStr = (typeof o.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.day)) ? o.day : isoToday();
      var sec = (typeof o.seconds === 'number' && isFinite(o.seconds) && o.seconds >= 0) ? o.seconds : 0;
      var shieldUsed = false;

      var dailyKey = slug + ':' + dateStr;
      var firstTimeThisDaily = p._dailyKeys.indexOf(dailyKey) === -1;
      if (firstTimeThisDaily) {
        p._dailyKeys.unshift(dailyKey);
        if (p._dailyKeys.length > 120) p._dailyKeys = p._dailyKeys.slice(0, 120);
        p.dailySolvedTotal += 1;
      }

      if (slug && p.uniqueSlugs.indexOf(slug) === -1) {
        p.uniqueSlugs.push(slug);
      }
      if (p._enginesPlayed.indexOf('E09') === -1) {
        p._enginesPlayed.push('E09');
      }

      /* Streak + Freeze Shield check */
      var streakAdvanced = false;
      if (!p.lastDailyDate) {
        p.streak = 1;
        p.lastDailyDate = dateStr;
        p.shieldUsedToday = false;
        streakAdvanced = true;
      } else {
        var gap = dayDiff(p.lastDailyDate, dateStr);
        if (gap === 0) {
          /* same day — preserve current streak */
        } else if (gap === 1) {
          p.streak += 1;
          p.lastDailyDate = dateStr;
          p.shieldUsedToday = false;
          streakAdvanced = true;
        } else if (gap === 2 && p.freezeShields > 0) {
          p.freezeShields -= 1;
          p.streak += 1;
          p.lastDailyDate = dateStr;
          p.shieldUsedToday = true;
          shieldUsed = true;
          streakAdvanced = true;
        } else if (gap >= 2) {
          p.streak = 1;
          p.lastDailyDate = dateStr;
          p.shieldUsedToday = false;
          streakAdvanced = true;
        }
      }

      if (p.streak > p.longestStreak) p.longestStreak = p.streak;
      if (streakAdvanced && p.streak > 0 && p.streak % 3 === 0 && p.freezeShields < MAX_FREEZE_SHIELDS) {
        p.freezeShields += 1;
      }

      /* 5-bucket speed histogram */
      if (sec > 0 && slug) {
        if (!p.speedHistograms[slug]) p.speedHistograms[slug] = [0, 0, 0, 0, 0];
        p.speedHistograms[slug][bucketForSeconds(sec)] += 1;
      }

      p.xp += firstTimeThisDaily ? (55 + (sec > 0 && sec < 60 ? 15 : 0) + Math.min(5, p.streak) * 5) : 10;
      var li = levelInfoForXp(p.xp);
      p.level = li.level;
      p.titleEn = li.titleEn;
      p.titleZh = li.titleZh;
      var newlyUnlocked = evaluateUnlocks(p);
      savePassportInternal(p);
      return { passport: publicPassportView(p), newlyUnlocked: newlyUnlocked, shieldUsed: shieldUsed };
    },

    setFrame: function (frameId) {
      var id = sanitizeText(frameId, 24);
      var p = loadPassportInternal();
      if (p.unlockedFrames.indexOf(id) === -1) {
        return { ok: false, error: 'Frame is not unlocked yet.' };
      }
      p.equippedFrame = id;
      savePassportInternal(p);
      return { ok: true, equippedFrame: id };
    },

    exportSyncCode: function () {
      var p = loadPassportInternal();
      var compact = {
        v: 1,
        xp: p.xp,
        gp: p.gamesPlayed,
        w: p.wins,
        us: p.uniqueSlugs,
        ds: p.dailySolvedTotal,
        st: p.streak,
        ls: p.longestStreak,
        fs: p.freezeShields,
        ld: p.lastDailyDate,
        sh: p.speedHistograms,
        ub: p.unlockedBadges,
        ef: p.equippedFrame,
        uf: p.unlockedFrames,
        ep: p._enginesPlayed
      };
      var b64 = encodePayload(compact);
      if (!b64) return '';
      return 'CL1-' + b64;
    },

    importSyncCode: function (code) {
      if (typeof code !== 'string') return { ok: false, error: 'Invalid sync code.' };
      var trimmed = code.trim();
      if (trimmed.indexOf('CL1-') !== 0) return { ok: false, error: 'Sync code must start with CL1-.' };
      var data = decodePayload(trimmed.slice(4));
      if (!data || Number(data.v) !== 1) return { ok: false, error: 'Corrupted or unsupported sync code.' };
      var cur = loadPassportInternal();
      var incoming = normalizePassport({
        xp: Math.max(cur.xp, Number(data.xp) || 0),
        gamesPlayed: Math.max(cur.gamesPlayed, Number(data.gp) || 0),
        wins: Math.max(cur.wins, Number(data.w) || 0),
        uniqueSlugs: cur.uniqueSlugs.concat(Array.isArray(data.us) ? data.us : []),
        dailySolvedTotal: Math.max(cur.dailySolvedTotal, Number(data.ds) || 0),
        streak: Math.max(cur.streak, Number(data.st) || 0),
        longestStreak: Math.max(cur.longestStreak, Number(data.ls) || 0),
        freezeShields: Math.min(MAX_FREEZE_SHIELDS, Math.max(cur.freezeShields, Number(data.fs) || 0)),
        lastDailyDate: data.ld || cur.lastDailyDate,
        speedHistograms: (data.sh && typeof data.sh === 'object') ? data.sh : cur.speedHistograms,
        unlockedBadges: cur.unlockedBadges.concat(Array.isArray(data.ub) ? data.ub : []),
        unlockedFrames: cur.unlockedFrames.concat(Array.isArray(data.uf) ? data.uf : ['classic']),
        equippedFrame: data.ef || cur.equippedFrame,
        recentHighlights: cur.recentHighlights,
        _enginesPlayed: cur._enginesPlayed.concat(Array.isArray(data.ep) ? data.ep : []),
        _dailyKeys: cur._dailyKeys
      });
      evaluateUnlocks(incoming);
      savePassportInternal(incoming);
      return { ok: true, passport: publicPassportView(incoming) };
    }
  };

  /* ------------------------------------------------------------------------
     Podium Superlatives (always returns 3 fun awards for 1-12 players)
     ------------------------------------------------------------------------ */
  function computeSuperlatives(opts) {
    var o = opts || {};
    var isZh = o.lang === 'zh';
    var tr = function (en, zh) { return isZh ? zh : en; };
    var rawPlayers = Array.isArray(o.players) ? o.players : [];
    var scoreMap = (o.scores && typeof o.scores === 'object') ? o.scores : {};
    var stats = (o.stats && typeof o.stats === 'object') ? o.stats : {};

    var roster = [];
    for (var i = 0; i < rawPlayers.length; i++) {
      var rp = rawPlayers[i];
      var name = typeof rp === 'string'
        ? sanitizeText(rp, 24)
        : sanitizeText((rp && (rp.name || rp.label || rp.id)) || ('Player ' + (i + 1)), 24);
      if (!name) name = tr('Player ', '玩家 ') + (i + 1);
      var seat = Array.isArray(scoreMap) ? i : name;
      var sc = (typeof scoreMap[seat] === 'number' && isFinite(scoreMap[seat]))
        ? scoreMap[seat]
        : (rp && typeof rp === 'object' && typeof rp.score === 'number' && isFinite(rp.score) ? rp.score : 0);
      roster.push({ name: name, score: sc, idx: i });
    }
    if (roster.length === 0) {
      roster.push({ name: tr('Solo Star', '独行解谜家'), score: Number(stats.score) || 0, idx: 0 });
    }

    var sorted = roster.slice().sort(function (a, b) { return b.score - a.score; });
    var top = sorted[0];
    var runnerUp = sorted.length > 1 ? sorted[1] : sorted[0];
    var wildcard = sorted.length > 2 ? sorted[sorted.length - 1] : runnerUp;
    var spread = Math.abs(top.score - wildcard.score);

    var award1 = {
      icon: '👑',
      title: tr('Scene Stealer', '全场焦点王'),
      winner: top.name,
      reason: sorted.length === 1
        ? (stats.seconds ? tr('Cleared in ' + formatDurationMMSS(stats.seconds) + ' flat', formatDurationMMSS(stats.seconds) + ' 稳稳通关') : tr('Unstoppable solo run', '势不可挡的单人高光'))
        : (spread === 0
          ? tr('Shared the spotlight right at the top', '与队友并列榜首共享聚光灯')
          : tr('Led the table with ' + top.score + ' pts', '以 ' + top.score + ' 分高调领跑全场'))
    };

    var award2;
    if (sorted.length === 1) {
      if (stats.mistakes === 0) {
        award2 = {
          icon: '✨',
          title: tr('Flawless Run', '零失误通关'),
          winner: top.name,
          reason: tr('Clean sheet from first tile to final stamp', '从第一格到终章印记全无失误')
        };
      } else if (typeof stats.seconds === 'number' && stats.seconds > 0 && stats.seconds < 60) {
        award2 = {
          icon: '⏱️',
          title: tr('Speed Solver', '闪电破局'),
          winner: top.name,
          reason: tr('Beat the one-minute broadsheet mark', '一分钟内俐落破局')
        };
      } else {
        award2 = {
          icon: '⚡',
          title: tr('Laser Focus', '专注激光眼'),
          winner: top.name,
          reason: tr('Zero distractions, pure table momentum', '零失误节奏稳健')
        };
      }
    } else if (spread <= 2) {
      award2 = {
        icon: '🤝',
        title: tr('Cliffhanger Rival', '悬念制造机'),
        winner: runnerUp.name,
        reason: tr('Kept the whole room leaning in till the end', '把悬念拉满到最后一秒')
      };
    } else {
      award2 = {
        icon: '🔥',
        title: tr('Clutch Closer', '关键先生'),
        winner: runnerUp.name,
        reason: tr('Finished right behind with ' + runnerUp.score + ' pts', '紧随其后拿下 ' + runnerUp.score + ' 分')
      };
    }

    var chaosPool = [
      { icon: '🎭', title: tr('Plot Twist Agent', '反转制造机'), reason: tr('Nobody predicted the next move', '下一秒操作完全出人意料') },
      { icon: '🍿', title: tr('Main Character', '最佳气氛组'), reason: tr('Brought peak living-room energy', '把客厅氛围直接拉满') },
      { icon: '✨', title: tr('Bold Strategist', '胆大心细奖'), reason: tr('Swung big when the stakes climbed', '关键时刻敢拍板敢出手') },
      { icon: '🦉', title: tr('Quiet Genius', '低调军师'), reason: tr('Waited calmly for the perfect moment', '不动声色等待最佳时机') }
    ];
    var pickChaos = chaosPool[(roster.length + Math.abs(Math.round(top.score))) % chaosPool.length];
    var award3 = {
      icon: pickChaos.icon,
      title: pickChaos.title,
      winner: wildcard.name,
      reason: pickChaos.reason
    };

    return [award1, award2, award3];
  }

  /* ------------------------------------------------------------------------
     Quiet Supporter Atelier (Zero dark patterns, forever-free core)
     ------------------------------------------------------------------------ */
  var supporter = {
    FREE_PERKS: [
      { icon: '🎮', titleEn: 'All 100 Original Games', titleZh: '全部 100 款原创游戏', descEn: 'Every party mode, board game, and daily puzzle stays unlocked forever.', descZh: '全部派对、桌游与每日谜题永久免费畅玩。' },
      { icon: '📱', titleEn: 'Zero-Login Live Rooms', titleZh: '免登录实时联机', descEn: 'QR join, TV big screen, and spectator reactions with no account required.', descZh: '扫码加入、电视大屏与观众互动均无需注册。' },
      { icon: '⚔️', titleEn: 'Challenges & Async Relay', titleZh: '战书链接与异步接力', descEn: 'Send duel links and pass turns straight inside any group chat.', descZh: '一键发战书、在群聊里异步接力回合。' },
      { icon: '✍️', titleEn: 'Inside-Joke Deck Studio', titleZh: '自定义梗包工坊', descEn: 'Craft, save, and share custom friend decks right in your browser.', descZh: '本地创作、保存并分享专属好友梗包。' }
    ],
    PASS_PERKS: [
      { icon: '🖼️', titleEn: 'Collector Foil Frames', titleZh: '珍藏烫金头像框', descEn: 'Optional extra heirloom borders to honor community supporters.', descZh: '为社区支持者准备的可选典藏边框装饰。' },
      { icon: '📦', titleEn: 'Curated Seasonal Packs', titleZh: '季节主题特辑题包', descEn: 'Extra holiday trivia and cozy dinner-party prompt bundles.', descZh: '节日特别问答与温馨晚餐话题扩展包。' },
      { icon: '🛡️', titleEn: 'Supporter Atelier Crest', titleZh: '工坊赞助者徽章', descEn: 'A quiet thank-you seal inside your Party Passport.', descZh: '在你的派对通行证中点亮专属致谢印记。' },
      { icon: '☕', titleEn: 'Keeps Hosting Ad-Free', titleZh: '支持长期无广告运营', descEn: 'Optional support only — zero popups, zero pay-to-win, zero tracking.', descZh: '纯自愿支持——零弹窗、零氪金优势、零追踪。' }
    ]
  };

  /* ------------------------------------------------------------------------
     V13 3-Act Mixtape Night Session Tracker (sessionStorage + memory fallback)
     ------------------------------------------------------------------------ */
  var NIGHT_SESSION_KEY = 'cl_v13_night_session_v1';
  var _nightMem = null;

  function readNightRaw() {
    try {
      if (global.sessionStorage && typeof global.sessionStorage.getItem === 'function') {
        var s = global.sessionStorage.getItem(NIGHT_SESSION_KEY);
        return s ? JSON.parse(s) : null;
      }
    } catch (e) {}
    return _nightMem ? JSON.parse(JSON.stringify(_nightMem)) : null;
  }

  function writeNightRaw(obj) {
    _nightMem = obj ? JSON.parse(JSON.stringify(obj)) : null;
    try {
      if (global.sessionStorage && typeof global.sessionStorage.setItem === 'function') {
        if (obj) global.sessionStorage.setItem(NIGHT_SESSION_KEY, JSON.stringify(obj));
        else global.sessionStorage.removeItem(NIGHT_SESSION_KEY);
      }
    } catch (e) {}
  }

  function buildNightSummary(sess) {
    if (!sess || !Array.isArray(sess.acts) || sess.acts.length === 0) return null;
    var totals = (sess.totals && typeof sess.totals === 'object') ? sess.totals : {};
    var standings = Object.keys(totals).map(function (name) {
      return { name: name, score: Math.round(Number(totals[name]) || 0) };
    });
    standings.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.name.localeCompare(b.name);
    });
    var completedCount = 0;
    var nextAct = null;
    for (var i = 0; i < sess.acts.length; i++) {
      if (sess.acts[i].played) completedCount++;
      else if (!nextAct) nextAct = sess.acts[i];
    }
    return {
      active: true,
      id: sess.id || 'night',
      titleEn: sess.titleEn || 'Tonight\'s Playbill',
      titleZh: sess.titleZh || '今夜三幕节目单',
      acts: sess.acts.slice(),
      completedCount: completedCount,
      totalActs: sess.acts.length,
      complete: completedCount >= sess.acts.length,
      nextAct: nextAct,
      totals: Object.assign({}, totals),
      standings: standings,
      mvp: standings.length > 0 ? standings[0] : null,
      startedAt: Number(sess.startedAt) || 0
    };
  }

  function startNightSession(mixtape) {
    var m = mixtape || {};
    var rawActs = [];
    if (Array.isArray(m.acts)) {
      for (var i = 0; i < m.acts.length; i++) {
        var a = m.acts[i];
        var slug = sanitizeSlug(typeof a === 'string' ? a : (a && a.slug));
        if (slug) {
          rawActs.push({
            slug: slug,
            nameEn: sanitizeText((a && (a.nameEn || a.name)) || slug, 40),
            nameZh: sanitizeText((a && a.nameZh) || '', 40),
            played: false,
            scores: {}
          });
        }
      }
    } else if (Array.isArray(m.slugs)) {
      for (var j = 0; j < m.slugs.length; j++) {
        var s = sanitizeSlug(m.slugs[j]);
        if (s) rawActs.push({ slug: s, nameEn: s, nameZh: '', played: false, scores: {} });
      }
    } else if (Array.isArray(m.games)) {
      for (var k = 0; k < m.games.length; k++) {
        var g = m.games[k];
        var gs = sanitizeSlug(typeof g === 'string' ? g : (g && g.slug));
        if (gs) rawActs.push({ slug: gs, nameEn: sanitizeText((g && g.name) || gs, 40), nameZh: sanitizeText((g && g.nameZh) || '', 40), played: false, scores: {} });
      }
    }
    if (rawActs.length === 0) return null;
    var sess = {
      id: sanitizeText(m.id || ('night-' + Date.now().toString(36)), 40),
      titleEn: sanitizeText(m.titleEn || m.title || m.name || 'Tonight\'s Playbill', 60),
      titleZh: sanitizeText(m.titleZh || m.nameZh || '今夜三幕节目单', 60),
      acts: rawActs.slice(0, 6),
      totals: {},
      startedAt: Date.now()
    };
    writeNightRaw(sess);
    return buildNightSummary(sess);
  }

  function recordNightAct(slug, scoresByName) {
    var sess = readNightRaw();
    if (!sess) return null;
    var cleanSlug = sanitizeSlug(slug);
    var map = (scoresByName && typeof scoresByName === 'object') ? scoresByName : {};
    var cleanScores = {};
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      var nm = sanitizeText(keys[i], 28);
      var val = Number(map[keys[i]]);
      if (nm && isFinite(val)) cleanScores[nm] = Math.round(val);
    }

    var matchedIdx = -1;
    for (var j = 0; j < sess.acts.length; j++) {
      if (sess.acts[j].slug === cleanSlug && !sess.acts[j].played) { matchedIdx = j; break; }
    }
    if (matchedIdx === -1) {
      for (var k = 0; k < sess.acts.length; k++) {
        if (sess.acts[k].slug === cleanSlug) { matchedIdx = k; break; }
      }
    }

    if (matchedIdx >= 0) {
      var prev = sess.acts[matchedIdx].scores || {};
      var prevKeys = Object.keys(prev);
      for (var p = 0; p < prevKeys.length; p++) {
        sess.totals[prevKeys[p]] = (Number(sess.totals[prevKeys[p]]) || 0) - (Number(prev[prevKeys[p]]) || 0);
      }
      sess.acts[matchedIdx].played = true;
      sess.acts[matchedIdx].scores = cleanScores;
    }

    var addKeys = Object.keys(cleanScores);
    for (var a = 0; a < addKeys.length; a++) {
      var an = addKeys[a];
      sess.totals[an] = (Number(sess.totals[an]) || 0) + cleanScores[an];
    }

    writeNightRaw(sess);
    return buildNightSummary(sess);
  }

  function getNightSummary() {
    return buildNightSummary(readNightRaw());
  }

  function clearNightSession() {
    writeNightRaw(null);
  }

  /* ------------------------------------------------------------------------
     V14 Barnaby Post-Game Analyst, Spoiler-Free Share & 3-Tier Host Pass
     ------------------------------------------------------------------------ */
  var HOST_PASS_PREVIEW_KEY = 'cl_v14_host_pass_preview_v1';

  var HOST_PASS_TIERS = [
    {
      id: 'weekend',
      nameEn: 'Weekend Party Pass',
      nameZh: '周末派对通行证',
      priceEn: '$4.99',
      priceZh: '$4.99',
      periodEn: 'One-time · 72 hours',
      periodZh: '单次 · 72 小时畅享',
      popular: false,
      ctaEn: 'Preview Weekend Pass',
      ctaZh: '体验周末版权益',
      perksEn: [
        'Ad-free TV & living-room stage',
        'Up to 32 active players in a new room (including the host)',
        'Weekend seasonal prompt packs',
        'Custom Host crest on Gazettes'
      ],
      perksZh: [
        '电视大屏与客厅舞台零广告',
        '新建房间最多 32 位活跃玩家（含房主）',
        '周末限定主题扩充题包',
        '号外战报专属主理人印章'
      ]
    },
    {
      id: 'pro',
      nameEn: 'Pro Host',
      nameZh: '专业主理人',
      priceEn: '$29',
      priceZh: '$29',
      periodEn: 'Per year · Cancel anytime',
      periodZh: '每年 · 随时可取消',
      popular: true,
      badgeEn: 'MOST POPULAR',
      badgeZh: '最受欢迎',
      ctaEn: 'Preview Pro Parlor',
      ctaZh: '免费预览专业版',
      perksEn: [
        'Zero ads across all 100 games',
        'Unlimited saved Inside-Joke decks',
        'All collector foil frames & themes',
        'Printable tabletop kits unlocked'
      ],
      perksZh: [
        '全部 100 款游戏零广告',
        '无限保存自定义好友梗包',
        '解锁全部典藏烫金边框主题',
        '畅享全套可打印实体桌游套件'
      ]
    },
    {
      id: 'team',
      nameEn: 'Team & School',
      nameZh: '团队与校园版',
      priceEn: '$49',
      priceZh: '$49',
      periodEn: 'Per year · Up to 5 hosts',
      periodZh: '每年 · 最多 5 位主持',
      popular: false,
      ctaEn: 'Preview Team License',
      ctaZh: '预览团队授权',
      perksEn: [
        '50-seat audience & classroom polls',
        'Icebreaker & workshop templates',
        'Branded Gazette PDF/PNG headers',
        'Priority offline printable packs'
      ],
      perksZh: [
        '50 席课堂/团队大屏投票',
        '破冰与工作坊专属题库模板',
        '定制号外页眉与打印导出',
        '优先获取离线打印套装'
      ]
    }
  ];

  var passPlan = {products:[], grants:[], weekendUntil:0};
  var passState = 'loading';
  var receiptKey = 'checkout.ref.v1';
  var refreshing, refreshTimer, expiryTimer, checkoutBusy = false, activeSheet = null;
  var passOffset = 0, refreshAttempts = 0, paymentNotice = '';
  var passSearch = new URLSearchParams(global.location && global.location.search || '');
  var passReturn = passSearch.get('waffo') === 'return';
  var wantsPass = passReturn || passSearch.get('pass') === 'weekend';

  function weekendActive(){
    return passPlan.grants.includes('weekend') && passPlan.weekendUntil > Date.now()+passOffset;
  }
  function hostCrest(){
    return weekendActive() ? ['★','♛','◆','☀'][Number(readStore('cl.crest'))||0] || '★' : '';
  }
  function isHostPassPreview() {
    if (weekendActive()) return true;
    if (passState !== 'ready' || passPlan.mode !== 'setup') return false;
    var val = readStore(HOST_PASS_PREVIEW_KEY);
    return val === '1' || val === 'true';
  }
  function setHostPassPreview(enabled) {
    var flag = Boolean(enabled) && passPlan.mode === 'setup';
    writeStore(HOST_PASS_PREVIEW_KEY, flag ? '1' : '0');
    syncPass();
    return flag;
  }
  function syncPass() {
    if (!global.document || !global.document.body) return;
    var paid = weekendActive();
    global.document.body.classList.toggle('is-host-pass-preview', isHostPassPreview());
    global.document.querySelectorAll('.cl-ad-slot').forEach(function(el){el.hidden=paid});
    var zh = global.CL_STATE && global.CL_STATE.lang === 'zh';
    var opener = global.document.getElementById('btnHowHostPass');
    if (opener) opener.textContent = paid ? (zh ? '👑 周末通行证已生效' : '👑 Weekend Pass active') :
      (zh ? '👑 主持通行证' : '👑 Host Pass');
    if (activeSheet && activeSheet.key !== sheetKey()) openHostPassModal(activeSheet.options);
  }
  function sheetKey() {
    return [weekendActive(), passPlan.weekendUntil, weekendAvailable(),
      passState, paymentNotice, passReturn].join('|');
  }
  async function getPass(ref) {
    var response = await global.fetch('/api/pay/plan', {
      cache:'no-store', headers:ref ? {'X-Checkout-Ref':ref} : {}, signal:AbortSignal.timeout(12000)
    });
    if (!response.ok) throw Error('plan unavailable');
    var plan=await response.json();
    if (!Array.isArray(plan.grants) || !Array.isArray(plan.products) || !Number.isFinite(plan.weekendUntil)) {
      throw Error('invalid plan');
    }
    return plan;
  }
  function refreshPass() {
    if (!global.fetch || refreshing) return refreshing;
    var ref;
    if (passReturn) {
      try { ref=global.sessionStorage.getItem(receiptKey); } catch(e) {}
    }
    refreshing=getPass(ref).then(function(plan){
      var hadPass=passPlan.grants.includes('weekend');
      passPlan=plan;
      passState='ready';
      passOffset=plan.serverNow ? plan.serverNow-Date.now() : 0;
      if (passReturn) {
        paymentNotice=plan.receiptStatus || (weekendActive() ? 'confirmed' : 'pending');
        if (paymentNotice !== 'pending') {
          passReturn=false;
          try { global.sessionStorage.removeItem(receiptKey); } catch(e) {}
          var clean=new URL(global.location.href);
          clean.searchParams.delete('waffo');
          global.history.replaceState(global.history.state,'',clean);
        }
      } else if (hadPass && !weekendActive()) paymentNotice='ended';
      global.clearTimeout(expiryTimer);
      if (weekendActive()) {
        expiryTimer=global.setTimeout(function(){
          paymentNotice='ended';
          syncPass();
          refreshPass();
        },Math.max(1,plan.weekendUntil-Date.now()-passOffset+25));
      }
      syncPass();
    }).catch(function(){
      passState='unavailable';
      syncPass();
    }).finally(function(){
      refreshing=null;
      global.clearTimeout(refreshTimer);
      refreshTimer=global.setTimeout(refreshPass,passReturn && refreshAttempts++ < 18 ? 2500 : 60000);
    });
    return refreshing;
  }
  if (global.document && global.addEventListener) {
    var startPass = function(){
      if (wantsPass) openHostPassModal();
      refreshPass();
    };
    if (global.document.readyState === 'loading') global.document.addEventListener('DOMContentLoaded',startPass,{once:true});
    else startPass();
    global.addEventListener('focus',refreshPass);
    global.addEventListener('pageshow',function(ev){
      if (!ev.persisted) return;
      checkoutBusy=false;
      if (activeSheet) openHostPassModal(activeSheet.options);
      refreshPass();
    });
  }

  function weekendAvailable() {
    return passState === 'ready' && passPlan.ready === true && passPlan.products.includes('weekend');
  }
  async function buyWeekend(btn, tr, event) {
    if (checkoutBusy || btn.disabled || weekendActive() || passReturn || !weekendAvailable()) return;
    checkoutBusy=true;
    global.CL_WEEKEND_FUNNEL?.buy(event, btn);
    global.CL_PRICING_SURVEY?.markCheckoutClicked?.();
    global.CL_MEASUREMENT?.track?.('checkout_click', { sku: 'weekend', surface: 'host_pass_modal' });
    btn.disabled=true;
    btn.textContent=tr('Opening checkout…','正在打开收银台…');
    var reason=tr('Enable cookies and tab storage to keep your pass.','请允许本站使用 Cookie 和标签页存储以恢复通行证。');
    try {
      if (!global.navigator.cookieEnabled) throw Error('cookies');
      global.sessionStorage.removeItem(receiptKey);
      reason=tr('Checkout unavailable. Try again.','结账暂时不可用，请重试。');
      global.location.assign('/api/pay/account?sku=weekend');
    } catch(e) {
      checkoutBusy=false;
      btn.disabled=false;
      btn.textContent=reason;
      refreshPass();
    }
  }

  function analyzeMatch(opts) {
    var o = opts || {};
    var elapsed = (typeof o.elapsedSec === 'number' && isFinite(o.elapsedSec) && o.elapsedSec > 0) ? o.elapsedSec : null;
    var par = (typeof o.parSec === 'number' && isFinite(o.parSec) && o.parSec > 0) ? o.parSec : 90;
    var mistakes = (typeof o.mistakes === 'number' && isFinite(o.mistakes) && o.mistakes >= 0) ? o.mistakes : 0;
    var guesses = (typeof o.guesses === 'number' && isFinite(o.guesses) && o.guesses > 0) ? o.guesses : null;
    var streak = (typeof o.streak === 'number' && isFinite(o.streak) && o.streak >= 0) ? o.streak : 0;
    var bluffFools = (typeof o.bluffFools === 'number' && isFinite(o.bluffFools) && o.bluffFools >= 0) ? o.bluffFools : 0;
    var dialOff = (typeof o.dialOffDeg === 'number' && isFinite(o.dialOffDeg) && o.dialOffDeg >= 0) ? o.dialOffDeg : null;

    var skill = 74;
    if (elapsed !== null) {
      var ratio = elapsed / par;
      if (ratio <= 0.45) skill += 16;
      else if (ratio <= 0.75) skill += 11;
      else if (ratio <= 1.0) skill += 6;
      else if (ratio <= 1.5) skill += 1;
      else skill -= 5;
    }
    if (mistakes === 0) skill += 8;
    else skill -= Math.min(18, mistakes * 4);
    if (guesses !== null) {
      if (guesses <= 2) skill += 10;
      else if (guesses <= 3) skill += 6;
      else if (guesses <= 4) skill += 3;
    }
    if (streak > 0) skill += Math.min(9, streak * 2);
    if (o.caughtMole) skill += 9;
    if (bluffFools > 0) skill += Math.min(10, bluffFools * 4);
    if (o.herdHit) skill += 6;
    if (dialOff !== null) {
      if (dialOff <= 3) skill += 13;
      else if (dialOff <= 10) skill += 8;
      else if (dialOff <= 20) skill += 3;
    }
    if (o.won) skill += 4;
    skill = Math.max(50, Math.min(99, Math.round(skill)));

    var topPct = Math.max(2, Math.min(48, Math.round(101 - skill)));
    var speedPct = 'Top ' + topPct + '%';

    var badgeEn = 'Sharp Player';
    var badgeZh = '锋芒初露';
    if (skill >= 94) { badgeEn = 'Parlor Prodigy'; badgeZh = '客厅传奇'; }
    else if (skill >= 88) { badgeEn = 'Grand Tactician'; badgeZh = '殿堂策士'; }
    else if (skill >= 80) { badgeEn = 'Silver Fox'; badgeZh = '银狐高手'; }
    else if (skill >= 70) { badgeEn = 'Crowd Favorite'; badgeZh = '人气焦点'; }

    var signatureEn = 'Clutch Finish';
    var signatureZh = '稳健收官';
    var quipEn = 'Clean parlor work. Ready for a rematch?';
    var quipZh = '漂亮的客厅对局，敢不敢再来一局？';

    if (o.caughtMole) {
      signatureEn = 'Mole Detector';
      signatureZh = '鹰眼识卧底';
      quipEn = 'Spotted the bluff before the wax even cooled.';
      quipZh = '红蜡还没凉透，你就把卧底揪出来了。';
    } else if (dialOff !== null && dialOff <= 5) {
      signatureEn = 'Laser Calibration';
      signatureZh = '精准刻度眼';
      quipEn = 'That needle practically bowed to your clue.';
      quipZh = '那根指针几乎是被你的线索吸过去的。';
    } else if (bluffFools >= 2) {
      signatureEn = 'Smooth Talker';
      signatureZh = '造梗大师';
      quipEn = 'You fooled ' + bluffFools + ' players with a straight face.';
      quipZh = '面不改色骗到了 ' + bluffFools + ' 位好友。';
    } else if (elapsed !== null && elapsed <= par * 0.65 && mistakes === 0) {
      signatureEn = 'Lightning Flawless';
      signatureZh = '闪电零失误';
      quipEn = 'Fast enough to wrinkle the morning press.';
      quipZh = '快到连晨报油墨都没来得及干透。';
    } else if (mistakes === 0 && (guesses !== null || o.dailyGrid)) {
      signatureEn = 'Clean Sheet';
      signatureZh = '满分洁癖局';
      quipEn = 'Not a single smudge on the broadsheet.';
      quipZh = '整张晨报干干净净，毫无涂改痕迹。';
    } else if (streak >= 3) {
      signatureEn = streak + 'x Hot Streak';
      signatureZh = streak + ' 连击发烫';
      quipEn = 'Somebody open a window — this table is on fire.';
      quipZh = '快开窗通风，这桌手感烫得冒烟了。';
    } else if (o.herdHit) {
      signatureEn = 'Herd Whisperer';
      signatureZh = '默契读心王';
      quipEn = 'Great minds clearly share one sofa.';
      quipZh = '心有灵犀，简直共用一个客厅脑回路。';
    }

    return {
      skillScore: skill,
      speedPct: speedPct,
      badgeEn: badgeEn,
      badgeZh: badgeZh,
      signatureEn: signatureEn,
      signatureZh: signatureZh,
      quipEn: quipEn,
      quipZh: quipZh
    };
  }

  function formatViralShare(opts) {
    var o = opts || {};
    var isZh = o.lang === 'zh';
    var title = sanitizeText(o.title || o.gameName || 'CouchLobby', 60) || 'CouchLobby';
    var analysis = o.analysis || analyzeMatch(o);
    var gridRows = [];
    if (Array.isArray(o.dailyGrid) && o.dailyGrid.length > 0) {
      gridRows = o.dailyGrid.slice(0, 6).map(function (r) { return String(r || '').slice(0, 16); }).filter(Boolean);
    } else if (typeof o.dailyGrid === 'string' && o.dailyGrid.trim()) {
      gridRows = o.dailyGrid.trim().split(/\r?\n/).slice(0, 6);
    }

    var lines = [];
    if (isZh) {
      lines.push('CouchLobby · ' + title + (o.subtitle ? ' (' + sanitizeText(o.subtitle, 28) + ')' : ''));
      if (gridRows.length > 0) {
        lines.push(gridRows.join('\n'));
      } else if (o.statValue != null) {
        lines.push('战绩：' + sanitizeText(String(o.statValue), 24) + (o.statLabel ? ' ' + sanitizeText(o.statLabel, 24) : ''));
      } else {
        lines.push('零剧透战报已出炉！');
      }
      lines.push('技巧 ' + analysis.skillScore + '/99 · ' + analysis.speedPct.replace('Top ', '前 ') + ' · ' + analysis.signatureZh);
      var linkZh = o.challengeUrl || o.roomUrl || o.url || '';
      if (linkZh) lines.push('来战：' + String(linkZh));
      return lines.join('\n');
    }

    lines.push('CouchLobby · ' + title + (o.subtitle ? ' (' + sanitizeText(o.subtitle, 28) + ')' : ''));
    if (gridRows.length > 0) {
      lines.push(gridRows.join('\n'));
    } else if (o.statValue != null) {
      lines.push('Result: ' + sanitizeText(String(o.statValue), 24) + (o.statLabel ? ' ' + sanitizeText(o.statLabel, 24) : ''));
    } else {
      lines.push('Spoiler-free tabletop scorecard!');
    }
    lines.push('Skill ' + analysis.skillScore + '/99 · ' + analysis.speedPct + ' · ' + analysis.signatureEn);
    var linkEn = o.challengeUrl || o.roomUrl || o.url || '';
    if (linkEn) lines.push('Play: ' + String(linkEn));
    return lines.join('\n');
  }

  function escHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function openHostPassModal(opts) {
    if (!global.document || !global.document.body) return {close:function(){}};
    var o=opts || {};
    var isZh=(o.lang || (global.CL_STATE && global.CL_STATE.lang)) === 'zh';
    var tr=function(en,zh){return isZh ? zh : en;};
    var prev=activeSheet;
    var lastFocus=prev ? prev.lastFocus : global.document.activeElement;
    if (prev) prev.destroy();
    var paid=weekendActive();
    var ready=weekendAvailable();
    var backdrop=global.document.createElement('div');
    backdrop.className='cl-modal-backdrop cl-hp-backdrop';
    var title=paid ? tr('Weekend Pass active','周末通行证已生效') : tr('CouchLobby Host Pass','CouchLobby 主理人通行证');
    var notice='';
    if (passState==='unavailable') notice=tr('Could not refresh access. Check again before paying.','暂时无法核实权益，请先重新查询，避免重复支付。');
    else if (passReturn) notice=tr('Waiting for payment confirmation. Keep this tab open and do not pay again.','正在等待支付确认。请保留此标签页，无需再次付款。');
    else if (paymentNotice==='unknown') notice=tr('Check the browser used at checkout or contact us with your receipt.','请回到下单时的浏览器，或凭付款收据联系我们。');
    else if (passState==='loading') notice=tr('Checking this browser for a pass…','正在查询本浏览器的通行证…');
    else if (paid) {
      var expires=new Date(passPlan.weekendUntil).toLocaleString(isZh?'zh-CN':'en-US',{
        dateStyle:'medium', timeStyle:'long'
      });
      notice=tr('Active until ','有效期至 ')+expires+tr('. No automatic renewal. Start a new live room for up to 32 active players including the host.','，不会自动续费。新建联机房间最多可容纳 32 位活跃玩家，含房主。');
    }
    else if (paymentNotice==='ended' || paymentNotice==='expired' || paymentNotice==='refunded')
      notice=tr('Your previous pass has ended. Free games and 16-player rooms remain available.','原通行证已失效。免费游戏和 16 人房间仍可使用。');
    else if (!ready) notice=tr('Checkout is temporarily unavailable.','收银台暂时不可用。');
    else notice=tr(
      'Rooms for up to 16 active players (including the host) stay free. Sign in with Google, pay via Waffo, and use the same browser after checkout. Applies to new rooms opened after confirmation.',
      '16 位活跃玩家以内（含房主）的房间永久免费。付款前请先用 Google 登录并通过 Waffo 支付，付款后请使用同一浏览器；仅适用于付款确认后新建的房间。'
    );
    var needCheck=passReturn || passState==='unavailable' || paymentNotice==='unknown' || (!paid && !ready && passState!=='loading');
    var weekendTier=HOST_PASS_TIERS.find(function(tier){return tier.id==='weekend';}) || HOST_PASS_TIERS[0];
    var plannedTiers=HOST_PASS_TIERS.filter(function(tier){return tier.id!=='weekend';});
    var cards=paid ? '' : '<div class="cl-hp-grid is-single">'+
      (function(tier) {
        var perks=isZh ? tier.perksZh : tier.perksEn;
        return '<div class="cl-hp-card is-popular">'+
          '<h3 class="cl-hp-name">'+escHtml(isZh?tier.nameZh:tier.nameEn)+'</h3>'+
          '<div class="cl-hp-price">'+escHtml(isZh?tier.priceZh:tier.priceEn)+'</div>'+
          '<div class="cl-hp-period">'+escHtml(isZh?tier.periodZh:tier.periodEn)+'</div>'+
          '<ul class="cl-hp-perks">'+perks.map(function(p){return '<li>'+escHtml(p)+'</li>';}).join('')+'</ul>'+
          (ready && !needCheck
            ? '<strong class="cl-hp-period">'+tr(
                'One-Time Payment · No Auto-Renewal · Instant Room Unlock for new rooms (up to 32 active players including the host).',
                '一次付款 · 不自动续费 · 付款确认后，新建房间立即解锁（最多 32 位活跃玩家，含房主）。'
              )+'</strong>'+
              '<button type="button" class="cl-btn cl-btn-gold" data-weekend="1" '+(checkoutBusy?'disabled':'')+'>'+
               tr('Pay $4.99 via Waffo','使用 Waffo 支付 $4.99')+'</button>'
            : '')+'</div>';
      })(weekendTier)+
      '</div>'+
      '<details class="cl-hp-planned-footnote">'+
        '<summary>'+tr(
          'Future annual plans (not for sale yet): Pro Host ($29/yr) & Team & School ($49/yr)',
          '计划中的年度方案（暂未开售）：专业主理人 ($29/年) · 团队与校园版 ($49/年)'
        )+'</summary>'+
        '<div class="cl-hp-planned-body">'+plannedTiers.map(function(tier){
          var perks=isZh ? tier.perksZh : tier.perksEn;
          return '<p><strong>'+tr('Planned','计划中')+' · '+escHtml(isZh?tier.nameZh:tier.nameEn)+
            ' ('+escHtml(isZh?tier.priceZh:tier.priceEn)+tr('/yr','/年')+'):</strong> '+
            escHtml(isZh?tier.periodZh:tier.periodEn)+' — '+
            escHtml(perks.join(' · '))+'</p>';
        }).join('')+'</div>'+
      '</details>';
    var perks=paid ? '<section class="cl-hp-tools">'+
      '<button type="button" class="cl-btn cl-btn-gold" data-hp-room>'+tr('Open room setup','打开房间设置')+'</button>'+
      '<h3 class="cl-hp-name">'+tr('Your party extras','派对专属工具')+'</h3>'+
      '<label>'+tr('Gazette crest','战报印章')+' <select aria-label="'+tr('Gazette crest','战报印章')+'"><option>★</option><option>♛</option><option>◆</option><option>☀</option></select></label>'+
      '<p class="cl-hp-season" aria-live="polite"></p>'+
      '<button type="button" class="cl-btn cl-btn-ghost" data-hp-season>'+tr('Next seasonal prompt','下一道季节题')+'</button>'+
      '</section>' : '';
    backdrop.innerHTML='<div class="cl-modal-card cl-host-pass-modal" role="dialog" aria-modal="true" aria-label="'+tr('CouchLobby Host Pass','CouchLobby 主理人通行证')+'">'+
      '<button type="button" class="cl-sheet-close" data-hp-close="1" aria-label="'+tr('Close','关闭')+'">✕</button>'+
      '<div class="cl-hp-kicker">'+tr('HOST PASS','房主通行证')+'</div>'+
      '<h2 class="cl-hp-title">'+title+'</h2>'+
      '<p role="status" class="cl-hp-promise">'+escHtml(notice)+'</p>'+
      (needCheck ? '<div class="cl-hp-help"><button type="button" class="cl-btn cl-btn-ghost" data-hp-retry>'+tr('Check again','重新查询')+
        '</button> <a href="mailto:hello@couchlobby.com">'+tr('Help with a receipt','凭收据寻求帮助')+'</a></div>':'')+
      '<div class="cl-hp-links"><a href="/api/pay/account">'+tr('Google account · Restore pass','Google 账号 · 恢复通行证')+'</a><a href="/terms#refunds">'+tr('Refund policy','退款政策')+'</a></div>'+perks+cards+'</div>';
    global.document.body.appendChild(backdrop);
    global.CL_WEEKEND_FUNNEL?.panel(backdrop.querySelector('[data-weekend]:enabled'));
    if (!paid && !prev) {
      global.CL_MEASUREMENT?.track?.('pricing_view', { sku: 'weekend', surface: 'host_pass_modal' });
      global.CL_PRICING_SURVEY?.armSurface?.('host_pass_modal');
    }

    if (paid) {
      var picker=backdrop.querySelector('select');
      picker.selectedIndex=Number(readStore('cl.crest'))||0;
      picker.onchange=function(){if(weekendActive())writeStore('cl.crest',String(picker.selectedIndex))};
      var prompts=isZh ? [
        ['春季','用动作表演一粒种子在暴雨中发芽。','为每位玩家选一种花，说说理由。','发明一种适合雨天的运动。'],
        ['夏季','不用说话，表演融化中的冰淇淋。','向大家推荐一次月球海滩之旅。','用一句话为防晒霜做广告。'],
        ['秋季','假装把看不见的落叶扫成一堆。','替一颗南瓜做竞选演讲。','只用声音表现一片森林。'],
        ['冬季','设计一座有三个房间的雪堡。','表演打开冻住的门锁。','说出一件不花钱的礼物。']
      ] : [
        ['Spring','Act out a seed sprouting in a storm.','Name a flower for each player and say why.','Invent a new rainy-day sport.'],
        ['Summer','Mime melting ice cream without speaking.','Pitch a beach trip to the moon.','Give a one-line sales pitch for sunscreen.'],
        ['Autumn','Pretend to rake invisible leaves.','Give a pumpkin a campaign speech.','Describe a forest using only sounds.'],
        ['Winter','Design a snow fort with three rooms.','Act out a frozen door lock.','Name a gift that costs nothing.']
      ];
      var start=Math.floor(((new Date().getMonth()+10)%12)/3), turn=0;
      var nextCard=function(){
        if (!weekendActive()) {syncPass();return;}
        var deck=prompts[(start+Math.floor(turn/3))%4];
        backdrop.querySelector('.cl-hp-season').textContent=deck[0]+' — '+deck[1+turn%3];
        turn++;
      };
      nextCard();
      backdrop.querySelector('[data-hp-season]').onclick=nextCard;
    }
    function destroy() {
      global.CL_WEEKEND_FUNNEL?.panel(null);
      global.document.removeEventListener('keydown',onKey);
      backdrop.remove();
      if (activeSheet && activeSheet.node===backdrop) activeSheet=null;
    }
    function close() {
      if (!backdrop.isConnected) return;
      destroy();
      if (lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll:true});
      if (!paid && !checkoutBusy) global.CL_PRICING_SURVEY?.notifyPaywallDismissed?.('host_pass_modal');
      if (typeof o.onClose === 'function') o.onClose(weekendActive());
    }
    function onKey(ev) {
      if (ev.key==='Escape') { ev.preventDefault(); close(); }
      if (ev.key==='Tab') {
        var fields=backdrop.querySelectorAll('select,button:not(:disabled),a[href],summary');
        var first=fields[0],last=fields[fields.length-1];
        if (fields.length && (ev.shiftKey ? global.document.activeElement===first : global.document.activeElement===last)) {
          ev.preventDefault();(ev.shiftKey ? last : first).focus();
        }
      }
    }
    activeSheet={key:sheetKey(),options:o,destroy:destroy,node:backdrop,lastFocus:lastFocus};
    global.document.addEventListener('keydown',onKey);
    backdrop.addEventListener('click',function(ev) {
      if (ev.target===backdrop) {close();return;}
      var btn=ev.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-hp-close')) close();
      if (btn.hasAttribute('data-weekend')) buyWeekend(btn,tr,ev);
      if (btn.hasAttribute('data-hp-retry')) refreshPass();
      if (btn.hasAttribute('data-hp-room')) {
        if (!weekendActive()) {syncPass();return;}
        close();
        var room=global.document.querySelector('[data-top-tab="room"]');
        if (room) room.click();
      }
    });
    backdrop.querySelector('[data-hp-close]').focus({preventScroll:true});
    return {close:close};
  }

  global.CL_V10 = {
    encodePayload: encodePayload,
    decodePayload: decodePayload,
    sanitizeText: sanitizeText,
    challenge: challenge,
    asyncTurn: asyncTurn,
    decks: decks,
    passport: passport,
    computeSuperlatives: computeSuperlatives,
    supporter: supporter,
    startNightSession: startNightSession,
    recordNightAct: recordNightAct,
    getNightSummary: getNightSummary,
    clearNightSession: clearNightSession,
    analyzeMatch: analyzeMatch,
    formatViralShare: formatViralShare,
    hostCrest: hostCrest,
    weekendActive: weekendActive,
    HOST_PASS_TIERS: HOST_PASS_TIERS,
    isHostPassPreview: isHostPassPreview,
    setHostPassPreview: setHostPassPreview,
    openHostPassModal: openHostPassModal
  };
})(typeof window !== 'undefined' ? window : globalThis);
