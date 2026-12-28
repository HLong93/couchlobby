/* ==========================================================================
   CouchLobby 8.0 — Collector-Grade Art, 11-World Resolver, Procedural BGM
   Soundtrack Engine (6 Adaptive Rhodes/Bossa/Noir Themes), Micro-Pitch 13-Sound
   Foley Rack, Variant-Accurate House Rules, Multi-Layered 4-Step Tour SVGs,
   3-Slide Victory Ceremony & Ornate 1080x1350 Collector PNG Brag Card.
   100% zero-CDN. Zero banned trademarks. Exposes window.CL_ART.
   ========================================================================== */
(function (global) {
  'use strict';

  var ENGINE_META = {
    E01: { id: 'E01', nameEn: 'Social Deduction', nameZh: '秘密推理', shortEn: 'Deduction', shortZh: '推理', accent: '#5CE0A8', soft: 'rgba(42,168,120,0.18)', ink: '#6FE3B5' },
    E02: { id: 'E02', nameEn: 'Prompts & Voting', nameZh: '投票造梗', shortEn: 'Prompts', shortZh: '投票', accent: '#FF8A7A', soft: 'rgba(214,75,88,0.18)', ink: '#FF9C90' },
    E03: { id: 'E03', nameEn: 'Drawing & Sketch', nameZh: '创意绘画', shortEn: 'Drawing', shortZh: '绘画', accent: '#A5B4FC', soft: 'rgba(99,102,241,0.20)', ink: '#B4C0FF' },
    E04: { id: 'E04', nameEn: 'Spectrum & Blind Rank', nameZh: '刻度盲排', shortEn: 'Spectrum', shortZh: '拨盘', accent: '#4FE3CE', soft: 'rgba(23,143,130,0.20)', ink: '#6BEAD7' },
    E05: { id: 'E05', nameEn: 'Buzzer & Speed Trivia', nameZh: '抢答竞速', shortEn: 'Buzzer', shortZh: '抢答', accent: '#FF707A', soft: 'rgba(201,58,72,0.20)', ink: '#FF96A0' },
    E06: { id: 'E06', nameEn: 'Team Word & Clues', nameZh: '团队词网', shortEn: 'Word Grid', shortZh: '词网', accent: '#F6C860', soft: 'rgba(214,154,42,0.18)', ink: '#F8D47C' },
    E07: { id: 'E07', nameEn: 'Cards & Dice', nameZh: '纸牌骰子', shortEn: 'Cards & Dice', shortZh: '纸牌骰子', accent: '#FB8DA0', soft: 'rgba(190,46,94,0.20)', ink: '#FBA2B4' },
    E08: { id: 'E08', nameEn: 'Strategy Boards', nameZh: '策略棋盘', shortEn: 'Boards', shortZh: '棋盘', accent: '#5CE0B2', soft: 'rgba(27,135,98,0.20)', ink: '#72E5BE' },
    E09: { id: 'E09', nameEn: 'Daily Brain Puzzles', nameZh: '每日益智', shortEn: 'Daily', shortZh: '每日益智', accent: '#C4B5FD', soft: 'rgba(108,99,232,0.20)', ink: '#C9BDFF' },
    E10: { id: 'E10', nameEn: 'Host & Icebreakers', nameZh: '主持工具', shortEn: 'Host Tools', shortZh: '主持工具', accent: '#FFA566', soft: 'rgba(196,94,44,0.20)', ink: '#FFB380' }
  };

  /* ------------------------------------------------------------------------
     Bespoke Plush Fraunces Editorial Serif Colophon Wordmark
     ------------------------------------------------------------------------ */
  var BRAND_LOGO_SVG =
    '<svg class="cl-brand-svg" viewBox="0 0 212 40" width="212" height="40" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CouchLobby">' +
      '<path d="M18,9 L20.6,16.4 L28,19 L20.6,21.6 L18,29 L15.4,21.6 L8,19 L15.4,16.4 Z" fill="#F4C35C"/>' +
      '<circle cx="18" cy="19" r="2.2" fill="#FFFDF8"/>' +
      '<text x="35" y="27.5" text-anchor="start" font-family="Fraunces, Iowan Old Style, Georgia, Palatino Linotype, serif" font-size="26" font-weight="700" letter-spacing="-0.65" fill="currentColor" style="font-variation-settings:\'SOFT\' 100,\'WONK\' 1">CouchLobby</text>' +
    '</svg>';

  /* ------------------------------------------------------------------------
     CouchLobby 6.0 Physical Luxury SVGs:
     - GOLD_STAR_SVG: Sculpted 3D bevel-shaded golden star for E09 Daily Stars
     - WAX_STAR_SVG: Embossed antique-gold wax-seal crest for E01 Dossiers
     ------------------------------------------------------------------------ */
  var GOLD_STAR_SVG =
    '<svg class="cl-gold-star-svg" viewBox="0 0 48 48" width="38" height="38" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="clGoldTop" x1="18%" y1="6%" x2="82%" y2="94%">' +
          '<stop offset="0%" stop-color="#FFF4B8"/>' +
          '<stop offset="42%" stop-color="#F6C445"/>' +
          '<stop offset="100%" stop-color="#C97D10"/>' +
        '</linearGradient>' +
        '<linearGradient id="clGoldShade" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="#E59E1C"/>' +
          '<stop offset="100%" stop-color="#9A5606"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<polygon points="24,4.5 29.7,16.4 42.8,18.2 33.3,27.3 35.6,40.3 24,34.1 12.4,40.3 14.7,27.3 5.2,18.2 18.3,16.4" fill="url(#clGoldTop)" stroke="#8B4D06" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<polygon points="24,4.5 24,24.2 18.3,16.4" fill="#FFF9D6" fill-opacity="0.88"/>' +
      '<polygon points="5.2,18.2 24,24.2 18.3,16.4" fill="#FFE68C" fill-opacity="0.72"/>' +
      '<polygon points="24,24.2 42.8,18.2 33.3,27.3" fill="url(#clGoldShade)" fill-opacity="0.52"/>' +
      '<polygon points="24,24.2 35.6,40.3 24,34.1" fill="#8C4E06" fill-opacity="0.46"/>' +
      '<polygon points="24,24.2 12.4,40.3 14.7,27.3" fill="#B56A0C" fill-opacity="0.34"/>' +
      '<circle cx="20.5" cy="14.5" r="2.2" fill="#FFFFFF" fill-opacity="0.85"/>' +
    '</svg>';

  var WAX_STAR_SVG =
    '<svg class="cl-wax-star-svg" viewBox="0 0 44 44" width="28" height="28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="22" cy="22" r="18.5" fill="none" stroke="#F8D9A0" stroke-opacity="0.72" stroke-width="1.5" stroke-dasharray="3 2"/>' +
      '<circle cx="22" cy="22" r="14.8" fill="none" stroke="#FBE5BA" stroke-opacity="0.55" stroke-width="1.1"/>' +
      '<polygon points="22,9.5 25.4,17.2 33.8,18.1 27.5,23.6 29.3,31.8 22,27.5 14.7,31.8 16.5,23.6 10.2,18.1 18.6,17.2" fill="#F7D58B" stroke="#7A1318" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<circle cx="22" cy="21.5" r="2.2" fill="#FFF7DF" fill-opacity="0.88"/>' +
    '</svg>';

  /* ------------------------------------------------------------------------
     Crisp Unified-Stroke Vector Icon Library (47 glyphs)
     ------------------------------------------------------------------------ */
  function mkIcon(paths) {
    return '<svg class="cl-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  var UI_ICONS = {
    search: mkIcon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>'),
    dice: mkIcon('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>'),
    shuffle: mkIcon('<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>'),
    users: mkIcon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    soundOn: mkIcon('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.5a9.5 9.5 0 0 1 0 13"/>'),
    soundOff: mkIcon('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>'),
    globe: mkIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13.5 13.5 0 0 1 3.6 9 13.5 13.5 0 0 1-3.6 9 13.5 13.5 0 0 1-3.6-9A13.5 13.5 0 0 1 12 3z"/>'),
    back: mkIcon('<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>'),
    refresh: mkIcon('<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>'),
    trophy: mkIcon('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"/><path d="M12 16v4"/><path d="M8 20h8"/>'),
    check: mkIcon('<polyline points="20 6 9 17 4 12"/>'),
    close: mkIcon('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
    play: mkIcon('<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="currentColor" stroke-width="1.6"/>'),
    spark: mkIcon('<path d="M12 3l2.2 6.2L20 12l-5.8 2.8L12 21l-2.2-6.2L4 12l5.8-2.8L12 3z"/>'),
    sparkles: mkIcon('<path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8-4.8-1.7 4.8-1.7L12 3z"/><path d="M5 17l.8 2.2L8 20l-2.2.8L5 23l-.8-2.2L2 20l2.2-.8L5 17z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7L19 15z"/>'),
    clock: mkIcon('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>'),
    lock: mkIcon('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    eye: mkIcon('<path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: mkIcon('<path d="M9.88 9.88A3 3 0 0 0 14.12 14.12"/><path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c6.2 0 10 7 10 7a17.7 17.7 0 0 1-3.16 4.19"/><path d="M6.61 6.61A17.7 17.7 0 0 0 2 12s3.8 7 10 7a9.7 9.7 0 0 0 4.61-1.15"/><line x1="2" y1="2" x2="22" y2="22"/>'),
    trash: mkIcon('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>'),
    undo: mkIcon('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    plus: mkIcon('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
    minus: mkIcon('<line x1="5" y1="12" x2="19" y2="12"/>'),
    copy: mkIcon('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    star: mkIcon('<polygon points="12 2.6 14.9 8.5 21.4 9.4 16.7 14 17.8 20.4 12 17.3 6.2 20.4 7.3 14 2.6 9.4 9.1 8.5 12 2.6"/>'),
    heart: mkIcon('<path d="M20.4 4.6a5.4 5.4 0 0 0-7.7 0L12 5.3l-.7-.7a5.4 5.4 0 0 0-7.7 7.7l.7.7L12 20.7l7.7-7.7.7-.7a5.4 5.4 0 0 0 0-7.7z"/>'),
    flame: mkIcon('<path d="M12 2.5c2.2 3 5.5 5.5 5.5 10a5.5 5.5 0 1 1-11 0c0-2.4 1-4.5 2.4-6.2.2 1.7 1.3 2.7 2.4 2.7-.2-2.2-.1-4.6.7-6.5z"/>'),
    /* CouchLobby 3.0 dock, preview, tutorial & theme icons */
    gamepad: mkIcon('<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4"/><path d="M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="17.8" cy="13.5" r="0.9" fill="currentColor" stroke="none"/>'),
    calendar: mkIcon('<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M3 10h18"/>'),
    door: mkIcon('<path d="M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M3 21h18"/><circle cx="13" cy="12" r="1" fill="currentColor" stroke="none"/>'),
    bookmark: mkIcon('<path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4V4z"/>'),
    share: mkIcon('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><line x1="8.3" y1="10.8" x2="15.7" y2="6.3"/><line x1="8.3" y1="13.2" x2="15.7" y2="17.7"/>'),
    help: mkIcon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.6"/><circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none"/>'),
    sliders: mkIcon('<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="11" cy="18" r="2" fill="currentColor"/>'),
    wand: mkIcon('<path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 6.2L19 5"/><path d="M17.8 11.8L19 13"/><path d="M3 21l9-9"/><path d="M12.2 6.2L11 5"/>'),
    pencil: mkIcon('<path d="M17 3a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L17 3z"/>'),
    pen: mkIcon('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>'),
    sun: mkIcon('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2"/><path d="M12 19.3v2.2"/><path d="M4.9 4.9l1.6 1.6"/><path d="M17.5 17.5l1.6 1.6"/><path d="M2.5 12h2.2"/><path d="M19.3 12h2.2"/><path d="M4.9 19.1l1.6-1.6"/><path d="M17.5 6.5l1.6-1.6"/>'),
    moon: mkIcon('<path d="M20.4 14.2A8.5 8.5 0 0 1 9.8 3.6a8.5 8.5 0 1 0 10.6 10.6z"/>'),
    chevronLeft: mkIcon('<polyline points="15 6 9 12 15 18"/>'),
    chevronRight: mkIcon('<polyline points="9 6 15 12 9 18"/>'),
    chevronDown: mkIcon('<polyline points="6 9 12 15 18 9"/>'),
    flag: mkIcon('<path d="M4 21V4"/><path d="M4 5h12l-2 4 2 4H4"/>'),
    crown: mkIcon('<path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z"/><line x1="4" y1="21" x2="20" y2="21"/>'),
    eraser: mkIcon('<path d="M20 20H8l-5-5 10-10 8 8-7 7"/><path d="M18 13l-7-7"/>'),
    lightbulb: mkIcon('<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    grid: mkIcon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    /* CouchLobby 5.0 broadcast topbar, focus rail, TV mode & studio stage icons */
    tv: mkIcon('<rect x="2.5" y="5" width="19" height="13" rx="2.5"/><path d="M8 21h8"/><path d="M12 18v3"/>'),
    maximize: mkIcon('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>'),
    minimize: mkIcon('<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>'),
    panelRight: mkIcon('<rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="15" y1="4" x2="15" y2="20"/>'),
    layoutFocus: mkIcon('<rect x="3" y="4" width="18" height="16" rx="2.5"/><rect x="6.5" y="7.5" width="11" height="9" rx="1.5"/>'),
    award: mkIcon('<circle cx="12" cy="9" r="6"/><path d="M8.5 14.2L7 22l5-2.6L17 22l-1.5-7.8"/>'),
    ticket: mkIcon('<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.2a2 2 0 0 0 0 3.6V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.2a2 2 0 0 0 0-3.6V8z"/><line x1="9" y1="6" x2="9" y2="18" stroke-dasharray="2 2"/>'),
    megaphone: mkIcon('<path d="M3 11v2a1 1 0 0 0 1 1h2l4 5h2l-1.5-5H14l6 3V7l-6 3H4a1 1 0 0 0-1 1z"/>'),
    layers: mkIcon('<polygon points="12 3 2 8.5 12 14 22 8.5 12 3"/><polyline points="2 13 12 18.5 22 13"/><polyline points="2 17.5 12 23 22 17.5"/>')
  };

  /* ------------------------------------------------------------------------
     42 Curated 1:1 Icon Color Worlds + Per-Game Theme Resolver
     ------------------------------------------------------------------------ */
  var ICON_THEMES = {
    ic_01_mask:       { accent: '#5CE0A8', soft: 'rgba(92,224,168,0.16)',  card: '#143A28', cardHi: '#1E543B' },
    ic_02_dossier:    { accent: '#E8B85C', soft: 'rgba(232,184,92,0.16)',  card: '#16332E', cardHi: '#224D45' },
    ic_03_speech:     { accent: '#FF8A7A', soft: 'rgba(255,138,122,0.16)', card: '#4A1C3A', cardHi: '#692953' },
    ic_04_mic:        { accent: '#F88282', soft: 'rgba(248,130,130,0.16)', card: '#4A1E24', cardHi: '#6B2C35' },
    ic_05_sketch:     { accent: '#A5B4FC', soft: 'rgba(165,180,252,0.16)', card: '#2B2970', cardHi: '#3E3B96' },
    ic_06_palette:    { accent: '#6DB5FA', soft: 'rgba(109,181,250,0.16)', card: '#163663', cardHi: '#214F8F' },
    ic_07_spiral:     { accent: '#4FE3CE', soft: 'rgba(79,227,206,0.16)',  card: '#0E3D39', cardHi: '#175E58' },
    ic_08_dial:       { accent: '#E89CF0', soft: 'rgba(232,156,240,0.16)', card: '#3E1E4A', cardHi: '#592C6B' },
    ic_09_bell:       { accent: '#F4CA64', soft: 'rgba(244,202,100,0.16)', card: '#4A3E18', cardHi: '#695823' },
    ic_10_hourglass:  { accent: '#F48FB1', soft: 'rgba(244,143,177,0.16)', card: '#4D1942', cardHi: '#6E265F' },
    ic_11_buzzer:     { accent: '#FF707A', soft: 'rgba(255,112,122,0.16)', card: '#4A171F', cardHi: '#6E232F' },
    ic_12_tiles:      { accent: '#F6C860', soft: 'rgba(246,200,96,0.16)',  card: '#594214', cardHi: '#7A5B1E' },
    ic_13_swatchfan:  { accent: '#7EE081', soft: 'rgba(126,224,129,0.16)', card: '#1E4520', cardHi: '#2D6330' },
    ic_14_cards:      { accent: '#FB8DA0', soft: 'rgba(251,141,160,0.16)', card: '#4D192B', cardHi: '#6E253E' },
    ic_15_dice:       { accent: '#F5B062', soft: 'rgba(245,176,98,0.16)',  card: '#4A2A18', cardHi: '#6B3E24' },
    ic_16_connect:    { accent: '#5CE0B2', soft: 'rgba(92,224,178,0.16)',  card: '#144232', cardHi: '#1E614A' },
    ic_17_star:       { accent: '#C4B5FD', soft: 'rgba(196,181,253,0.16)', card: '#28235C', cardHi: '#3B3482' },
    ic_18_wheel:      { accent: '#FFA566', soft: 'rgba(255,165,102,0.16)', card: '#542B16', cardHi: '#783E21' },
    ic_19_compass:    { accent: '#5EEAD4', soft: 'rgba(94,234,212,0.16)',  card: '#123B34', cardHi: '#1D594F' },
    ic_20_radargrid:  { accent: '#48C4B0', soft: 'rgba(72,196,176,0.16)',  card: '#143336', cardHi: '#1F4D52' },
    ic_21_keyhole:    { accent: '#A3E635', soft: 'rgba(163,230,53,0.16)',  card: '#1C3B22', cardHi: '#2A5933' },
    ic_22_scales:     { accent: '#67E8F9', soft: 'rgba(103,232,249,0.16)', card: '#1F3640', cardHi: '#2E5160' },
    ic_23_pocketwatch:{ accent: '#FCD34D', soft: 'rgba(252,211,77,0.16)',  card: '#3B3218', cardHi: '#594C24' },
    ic_24_lantern:    { accent: '#FBBF24', soft: 'rgba(251,191,36,0.16)',  card: '#132938', cardHi: '#1F4159' },
    ic_25_quills:     { accent: '#F9A8D4', soft: 'rgba(249,168,212,0.16)', card: '#4A1936', cardHi: '#6E2651' },
    ic_26_crown:      { accent: '#FDE047', soft: 'rgba(253,224,71,0.16)',  card: '#3D1A4A', cardHi: '#5C2770' },
    ic_27_lightbulb:  { accent: '#FDBA74', soft: 'rgba(253,186,116,0.16)', card: '#4F2616', cardHi: '#753921' },
    ic_28_heartcube:  { accent: '#93C5FD', soft: 'rgba(147,197,253,0.16)', card: '#202F6B', cardHi: '#3047A1' },
    ic_29_emojis:     { accent: '#FDE68A', soft: 'rgba(253,230,138,0.16)', card: '#28286E', cardHi: '#3C3CA6' },
    ic_30_podium:     { accent: '#7DD3FC', soft: 'rgba(125,211,252,0.16)', card: '#361D54', cardHi: '#522C80' },
    ic_31_shields:    { accent: '#FDA4AF', soft: 'rgba(253,164,175,0.16)', card: '#3D1E2E', cardHi: '#5C2D45' },
    ic_32_megaphone:  { accent: '#FF9A8B', soft: 'rgba(255,154,139,0.16)', card: '#4D1929', cardHi: '#73263E' },
    ic_33_headband:   { accent: '#48C4B0', soft: 'rgba(72,196,176,0.16)',  card: '#143852', cardHi: '#1F547A' },
    ic_34_wildcards:  { accent: '#F0ABFC', soft: 'rgba(240,171,252,0.16)', card: '#441A42', cardHi: '#662763' },
    ic_35_reversi:    { accent: '#86EFAC', soft: 'rgba(134,239,172,0.16)', card: '#15402E', cardHi: '#206146' },
    ic_36_sonar:      { accent: '#5EEAD4', soft: 'rgba(94,234,212,0.16)',  card: '#0E303D', cardHi: '#164A5E' },
    ic_37_xo:         { accent: '#7DD3FC', soft: 'rgba(125,211,252,0.16)', card: '#1D2B54', cardHi: '#2C417D' },
    ic_38_cubes5:     { accent: '#93C5FD', soft: 'rgba(147,197,253,0.16)', card: '#1A2E5C', cardHi: '#28468A' },
    ic_39_ribbons:    { accent: '#F5D0FE', soft: 'rgba(245,208,254,0.16)', card: '#3F1F52', cardHi: '#5E2F7A' },
    ic_40_honeycomb:  { accent: '#FCD34D', soft: 'rgba(252,211,77,0.16)',  card: '#4F3512', cardHi: '#754F1B' },
    ic_41_pathtrack:  { accent: '#EAB854', soft: 'rgba(234,184,84,0.16)',  card: '#17383E', cardHi: '#23555E' },
    ic_42_concierge:  { accent: '#E9D5FF', soft: 'rgba(233,213,255,0.18)', card: '#3B1B54', cardHi: '#5A2A80' }
  };

  /* 1-of-1 Bespoke Slug -> Icon Mapping (ALL 29 P0 Flagships + ALL 8 Daily Puzzles unique!) */
  var SLUG_ICON = {
    /* E01 */
    'word-mole': 'ic_01_mask', 'hidden-insider': 'ic_02_dossier', 'place-sleuth': 'ic_19_compass',
    'grid-mimic': 'ic_20_radargrid', 'two-facts-one-fib': 'ic_22_scales', 'clockwork-spy': 'ic_23_pocketwatch',
    'night-village': 'ic_24_lantern', 'mask-saboteur': 'ic_21_keyhole', 'odd-question-out': 'ic_31_shields',
    'decoy-twin': 'ic_35_reversi', 'signal-couriers': 'ic_36_sonar', 'alibi-check': 'ic_02_dossier',
    /* E02 */
    'bluffopedia': 'ic_03_speech', 'wit-duel': 'ic_25_quills', 'most-likely-deck': 'ic_26_crown',
    'hot-take-court': 'ic_04_mic', 'wild-pitch': 'ic_27_lightbulb', 'split-dilemma': 'ic_22_scales',
    'caption-clash': 'ic_29_emojis', 'acronym-lab': 'ic_38_cubes5', 'toast-or-roast': 'ic_32_megaphone',
    'room-oracle': 'ic_42_concierge', 'story-stitch': 'ic_39_ribbons', 'excuses-inc': 'ic_03_speech',
    /* E03 */
    'fake-stroke': 'ic_05_sketch', 'quick-sketch': 'ic_06_palette', 'speed-sketch': 'ic_06_palette',
    'sketch-relay': 'ic_27_lightbulb', 'pixel-sketch': 'ic_28_heartcube', 'emoji-act': 'ic_29_emojis',
    'one-line-draw': 'ic_41_pathtrack', 'blind-canvas': 'ic_01_mask', 'half-canvas': 'ic_35_reversi',
    'five-sec-doodle': 'ic_23_pocketwatch', 'clue-canvas': 'ic_06_palette',
    /* E04 */
    'mind-dial': 'ic_07_spiral', 'blind-top-ten': 'ic_30_podium', 'majority-mind': 'ic_08_dial',
    'percent-wager': 'ic_08_dial', 'wager-line': 'ic_08_dial', 'hot-cold-dial': 'ic_07_spiral',
    'closer-year': 'ic_23_pocketwatch', 'tier-match': 'ic_30_podium', 'scale-sync': 'ic_22_scales',
    'price-guess': 'ic_09_bell', 'odd-spectrum': 'ic_13_swatchfan',
    /* E05 */
    'flash-buzzer': 'ic_11_buzzer', 'quick-trivia-bell': 'ic_09_bell', 'music-bingo-host': 'ic_09_bell',
    'category-sprint': 'ic_10_hourglass', 'stop-ten': 'ic_10_hourglass', 'letter-rush': 'ic_10_hourglass',
    'five-sec-dash': 'ic_23_pocketwatch', 'word-bomb': 'ic_24_lantern', 'fact-or-myth': 'ic_31_shields',
    'rare-answer-dive': 'ic_22_scales', 'higher-lower-deck': 'ic_14_cards', 'odd-one-out': 'ic_20_radargrid',
    'emoji-quiz': 'ic_29_emojis', 'relay-trivia': 'ic_26_crown',
    /* E06 */
    'agent-grid': 'ic_12_tiles', 'single-clue-coop': 'ic_13_swatchfan', 'clue-spectrum': 'ic_13_swatchfan',
    'forbidden-words': 'ic_32_megaphone', 'forehead-act': 'ic_33_headband', 'forehead-deck': 'ic_33_headband',
    'cipher-team': 'ic_21_keyhole', 'anagram-blitz': 'ic_38_cubes5', 'word-bridge': 'ic_41_pathtrack',
    'opposite-snap': 'ic_31_shields', 'three-word-trail': 'ic_25_quills', 'clover-links': 'ic_39_ribbons',
    /* E07 */
    'last-card': 'ic_34_wildcards', 'liar-dice-table': 'ic_15_dice', 'bluff-deck': 'ic_14_cards',
    'climb-rank': 'ic_30_podium', 'risk-dice': 'ic_15_dice', 'high-low-run': 'ic_14_cards',
    'table-21': 'ic_34_wildcards', 'memory-race': 'ic_28_heartcube', 'quick-ten': 'ic_38_cubes5',
    'lucky-seven': 'ic_17_star',
    /* E08 */
    'four-drop': 'ic_16_connect', 'flip-grid': 'ic_35_reversi', 'fleet-radar': 'ic_36_sonar',
    'meta-tic-tac': 'ic_37_xo', 'grid-boxes': 'ic_20_radargrid', 'hex-bridge': 'ic_40_honeycomb',
    'five-row': 'ic_35_reversi', 'stones-pit': 'ic_41_pathtrack',
    /* E09 — ALL 8 Daily Puzzles 8/8 unique! */
    'daily-stars': 'ic_17_star', 'daily-five': 'ic_38_cubes5', 'daily-groups': 'ic_39_ribbons',
    'daily-hive': 'ic_40_honeycomb', 'daily-path': 'ic_41_pathtrack', 'daily-rarity': 'ic_21_keyhole',
    'daily-target': 'ic_22_scales', 'daily-mini': 'ic_12_tiles',
    /* E10 */
    'choice-wheel': 'ic_18_wheel', 'act-it-deck': 'ic_04_mic', 'never-ever-deck': 'ic_14_cards',
    'truth-dare-deck': 'ic_31_shields', 'team-splitter': 'ic_39_ribbons', 'bracket-board': 'ic_30_podium',
    'party-scoreboard': 'ic_26_crown', 'party-timer-dice': 'ic_15_dice'
  };

  var VARIANT_ICON = {
    word_pair: 'ic_01_mask', blank_role: 'ic_02_dossier', location_spy: 'ic_19_compass',
    grid_coordinate: 'ic_20_radargrid', two_truths: 'ic_22_scales', timed_insider: 'ic_23_pocketwatch',
    micro_mafia: 'ic_24_lantern', secret_traitor: 'ic_21_keyhole', odd_question: 'ic_31_shields',
    decoy_pair: 'ic_35_reversi', team_signal: 'ic_36_sonar', alibi_court: 'ic_02_dossier',
    bluff_trivia: 'ic_03_speech', head_to_head: 'ic_25_quills', debate_vote: 'ic_04_mic',
    room_poll: 'ic_26_crown', binary_poll: 'ic_22_scales', caption_vote: 'ic_29_emojis',
    acronym_vote: 'ic_38_cubes5', pitch_vote: 'ic_27_lightbulb', guess_author: 'ic_32_megaphone',
    predict_answer: 'ic_42_concierge', story_chain: 'ic_39_ribbons', excuse_vote: 'ic_03_speech',
    fake_stroke: 'ic_05_sketch', relay_chain: 'ic_27_lightbulb', speed_guess: 'ic_06_palette',
    one_line: 'ic_41_pathtrack', blind_ink: 'ic_01_mask', pixel_10x10: 'ic_28_heartcube',
    emoji_only: 'ic_29_emojis', half_split: 'ic_35_reversi', ultra_fast: 'ic_23_pocketwatch',
    coop_exclude: 'ic_06_palette', dial_spectrum: 'ic_07_spiral', blind_rank: 'ic_30_podium',
    majority_match: 'ic_08_dial', hot_cold_100: 'ic_07_spiral', year_estimate: 'ic_23_pocketwatch',
    tier_sync: 'ic_30_podium', scale_1_10: 'ic_22_scales', number_wager: 'ic_08_dial',
    price_range: 'ic_09_bell', pair_dial: 'ic_13_swatchfan', buzzer_only: 'ic_11_buzzer',
    letter_categories: 'ic_10_hourglass', five_sec_three: 'ic_23_pocketwatch', syllable_bomb: 'ic_24_lantern',
    true_false: 'ic_31_shields', higher_lower: 'ic_14_cards', odd_pick: 'ic_20_radargrid',
    emoji_buzzer: 'ic_29_emojis', stop_ten_letters: 'ic_10_hourglass', board_trivia: 'ic_26_crown',
    bingo_cards: 'ic_09_bell', rare_scoring: 'ic_22_scales', spy_grid_25: 'ic_12_tiles',
    unique_one_clue: 'ic_13_swatchfan', three_code_cipher: 'ic_21_keyhole', forehead_deck: 'ic_33_headband',
    anagram_race: 'ic_38_cubes5', word_ladder: 'ic_41_pathtrack', fast_association: 'ic_31_shields',
    three_clues: 'ic_25_quills', four_card_rotate: 'ic_39_ribbons', bluff_discard: 'ic_14_cards',
    climb_rank: 'ic_30_podium', color_match: 'ic_34_wildcards', liar_dice: 'ic_15_dice',
    push_luck_dice: 'ic_15_dice', card_high_low: 'ic_14_cards', friendly_21: 'ic_34_wildcards',
    pair_memory: 'ic_28_heartcube', make_ten: 'ic_38_cubes5', flip_no_dup: 'ic_17_star',
    dots_boxes: 'ic_20_radargrid', connect_four: 'ic_16_connect', naval_grid: 'ic_36_sonar',
    ultimate_ttt: 'ic_37_xo', hex_connect: 'ic_40_honeycomb', five_in_row: 'ic_35_reversi',
    mancala_pit: 'ic_41_pathtrack', flip_reversi: 'ic_35_reversi', daily_five: 'ic_38_cubes5',
    daily_groups: 'ic_39_ribbons', daily_path: 'ic_41_pathtrack', daily_stars: 'ic_17_star',
    daily_target: 'ic_22_scales', daily_hive: 'ic_40_honeycomb', daily_rarity: 'ic_21_keyhole',
    daily_mini: 'ic_12_tiles', charades_deck: 'ic_04_mic', never_ever: 'ic_14_cards',
    truth_dare: 'ic_31_shields', wheel_spinner: 'ic_18_wheel', team_split: 'ic_39_ribbons',
    bracket_tree: 'ic_30_podium', scoreboard: 'ic_26_crown', timer_dice: 'ic_15_dice'
  };

  var ENGINE_DEFAULT_ICON = {
    E01: 'ic_01_mask', E02: 'ic_03_speech', E03: 'ic_05_sketch', E04: 'ic_07_spiral', E05: 'ic_11_buzzer',
    E06: 'ic_12_tiles', E07: 'ic_14_cards', E08: 'ic_16_connect', E09: 'ic_17_star', E10: 'ic_18_wheel'
  };

  function iconKeyForGame(game) {
    var g = game || {};
    if (g.slug && SLUG_ICON[g.slug]) return SLUG_ICON[g.slug];
    var v = (g.engineConfig && g.engineConfig.variant) ? String(g.engineConfig.variant) : '';
    if (v && VARIANT_ICON[v]) return VARIANT_ICON[v];
    if (g.engine === 'E06' && v.indexOf('timer') !== -1) return 'ic_32_megaphone';
    return ENGINE_DEFAULT_ICON[g.engine] || 'ic_01_mask';
  }

  function conciergeIconUri() {
    if (global.CL_ICON_MAP && typeof global.CL_ICON_MAP.ic_42_concierge === 'string' && global.CL_ICON_MAP.ic_42_concierge.length > 0) {
      return global.CL_ICON_MAP.ic_42_concierge;
    }
    return '';
  }

  /* ------------------------------------------------------------------------
     CouchLobby 5.0 Media Resolvers: 3D Clay Avatars, Hero Key Arts & Moods
     Reads from window.CL_MEDIA_MAP = { heroes, moods, avatars }
     ------------------------------------------------------------------------ */
  var AVATAR_KEYS = ['av_fox', 'av_owl', 'av_cat', 'av_panda', 'av_bot', 'av_shiba'];
  var AVATAR_COLORS = ['#C95134', '#1E7563', '#6A3D9A', '#2D58B0', '#1D7480', '#A13754'];
  var NAMED_AVATAR_IDX = {
    maya: 0, you: 0, host: 0, p1: 0, player1: 0,
    leo: 1, p2: 1, player2: 1, bot1: 1,
    sam: 2, p3: 2, player3: 2, bot2: 2,
    zoe: 3, p4: 3, player4: 3, bot3: 3,
    kai: 4, p5: 4, player5: 4, bot: 4,
    nia: 5, p6: 5, player6: 5
  };

  function hashString(str) {
    var s = String(str || '');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function resolveAvatarIndex(idxOrName) {
    if (typeof idxOrName === 'number' && isFinite(idxOrName)) {
      return Math.abs(Math.floor(idxOrName)) % AVATAR_KEYS.length;
    }
    var raw = String(idxOrName || '').trim().toLowerCase();
    if (!raw) return 0;
    for (var i = 0; i < AVATAR_KEYS.length; i++) {
      if (raw === AVATAR_KEYS[i] || raw === AVATAR_KEYS[i].slice(3)) return i;
    }
    var compact = raw.replace(/[^a-z0-9]/g, '');
    if (Object.prototype.hasOwnProperty.call(NAMED_AVATAR_IDX, compact)) {
      return NAMED_AVATAR_IDX[compact];
    }
    return hashString(raw) % AVATAR_KEYS.length;
  }

  function avatarUri(idxOrName) {
    var idx = resolveAvatarIndex(idxOrName);
    var key = AVATAR_KEYS[idx];
    var m = global.CL_MEDIA_MAP;
    if (m) {
      if (m.avatars && typeof m.avatars[key] === 'string' && m.avatars[key].length > 0) {
        return m.avatars[key];
      }
      if (typeof m[key] === 'string' && m[key].length > 0) {
        return m[key];
      }
    }
    return '';
  }

  function playerInitials(name) {
    var clean = String(name || 'P').trim();
    if (!clean) return 'PL';
    var parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }

  function avatarHtml(player, idx, size) {
    var name = '';
    var explicitKey = null;
    var explicitColor = null;
    if (typeof player === 'string') {
      name = player;
    } else if (player && typeof player === 'object') {
      name = player.name || player.label || player.id || 'Player';
      if (player.avatar) explicitKey = player.avatar;
      if (player.color) explicitColor = player.color;
    } else {
      name = 'Player';
    }
    var sz = parseInt(size, 10);
    if (!sz || !isFinite(sz) || sz < 16) sz = 36;
    var lookup = explicitKey !== null ? explicitKey : (typeof idx === 'number' && isFinite(idx) ? idx : name);
    var avIdx = resolveAvatarIndex(lookup);
    var uri = avatarUri(lookup);
    var bg = explicitColor || AVATAR_COLORS[avIdx];
    var safeName = escAttr(name);
    if (uri) {
      return (
        '<span class="cl-clay-avatar-wrap" style="width:' + sz + 'px;height:' + sz + 'px;--av-size:' + sz + 'px;" title="' + safeName + '">' +
          '<img class="cl-clay-avatar" src="' + uri + '" alt="' + safeName + '" width="' + sz + '" height="' + sz + '" loading="lazy" decoding="async">' +
        '</span>'
      );
    }
    var fontPx = Math.max(10, Math.round(sz * 0.36));
    return (
      '<span class="cl-clay-avatar-wrap cl-clay-avatar-fallback" style="width:' + sz + 'px;height:' + sz + 'px;--av-size:' + sz + 'px;background:' + escAttr(bg) + ';font-size:' + fontPx + 'px;" title="' + safeName + '" aria-label="' + safeName + '">' +
        escAttr(playerInitials(name)) +
      '</span>'
    );
  }

  var HERO_KEY_ALIASES = {
    lounge: 'hero_lounge',
    hero_lounge: 'hero_lounge',
    wordmole: 'hero_word_mole',
    'word-mole': 'hero_word_mole',
    word_mole: 'hero_word_mole',
    hero_word_mole: 'hero_word_mole',
    minddial: 'hero_mind_dial',
    'mind-dial': 'hero_mind_dial',
    mind_dial: 'hero_mind_dial',
    hero_mind_dial: 'hero_mind_dial',
    dailystars: 'hero_daily_stars',
    'daily-stars': 'hero_daily_stars',
    daily_stars: 'hero_daily_stars',
    hero_daily_stars: 'hero_daily_stars',
    choicewheel: 'hero_choice_wheel',
    'choice-wheel': 'hero_choice_wheel',
    choice_wheel: 'hero_choice_wheel',
    hero_choice_wheel: 'hero_choice_wheel'
  };

  function heroBannerUri(key) {
    var raw = String(key || 'hero_lounge').trim();
    var norm = HERO_KEY_ALIASES[raw] || HERO_KEY_ALIASES[raw.toLowerCase()] || raw;
    var m = global.CL_MEDIA_MAP;
    if (m) {
      if (m.heroes && typeof m.heroes[norm] === 'string' && m.heroes[norm].length > 0) {
        return m.heroes[norm];
      }
      if (typeof m[norm] === 'string' && m[norm].length > 0) {
        return m[norm];
      }
    }
    return '';
  }

  var MOOD_KEY_ALIASES = {
    laughs: 'mood_laughs',
    'big-laughs': 'mood_laughs',
    mood_laughs: 'mood_laughs',
    brain: 'mood_brain',
    'brain-teasers': 'mood_brain',
    mood_brain: 'mood_brain',
    bluff: 'mood_bluff',
    bluffing: 'mood_bluff',
    mood_bluff: 'mood_bluff',
    boards: 'mood_boards',
    'cards-boards': 'mood_boards',
    mood_boards: 'mood_boards',
    quick: 'mood_quick',
    'quick-ones': 'mood_quick',
    mood_quick: 'mood_quick',
    host: 'mood_host',
    'host-tools': 'mood_host',
    mood_host: 'mood_host'
  };

  function moodBannerUri(key) {
    var raw = String(key || '').trim();
    var norm = MOOD_KEY_ALIASES[raw] || MOOD_KEY_ALIASES[raw.toLowerCase()] || raw;
    var m = global.CL_MEDIA_MAP;
    if (m) {
      if (m.moods && typeof m.moods[norm] === 'string' && m.moods[norm].length > 0) {
        return m.moods[norm];
      }
      if (typeof m[norm] === 'string' && m[norm].length > 0) {
        return m[norm];
      }
    }
    return '';
  }

  function isExcludedSlug(slug, excludeSet) {
    if (!excludeSet || !slug) return false;
    if (typeof excludeSet.has === 'function') return excludeSet.has(slug);
    if (Array.isArray(excludeSet)) return excludeSet.indexOf(slug) !== -1;
    if (typeof excludeSet === 'object') return Boolean(excludeSet[slug]);
    return false;
  }

  function pickDistinctShelf(games, limit, excludeSet) {
    var max = limit || 6;
    var out = [];
    var seenIcons = {};
    var seenSlugs = {};
    var list = Array.isArray(games) ? games : [];
    for (var i = 0; i < list.length && out.length < max; i++) {
      var g = list[i];
      if (!g) continue;
      if (g.slug && (seenSlugs[g.slug] || isExcludedSlug(g.slug, excludeSet))) continue;
      var ik = iconKeyForGame(g);
      if (!seenIcons[ik]) {
        seenIcons[ik] = true;
        if (g.slug) seenSlugs[g.slug] = true;
        out.push(g);
      }
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     CouchLobby 7.0 — 11 Bespoke Tactile Stage Worlds Resolver
     ------------------------------------------------------------------------ */
  var ENGINE_WORLD = {
    E01: 'noir-felt',
    E02: 'comedy-club',
    E03: 'atelier-wood',
    E04: 'brass-studio',
    E05: 'broadcast-neon',
    E06: 'letterpress-oak',
    E07: 'salon-felt',
    E08: 'heirloom-wood',
    E09: 'morning-paper',
    E10: 'carnival-stage'
  };

  var LIGHT_WORLDS = {
    'morning-paper': true,
    'brass-studio': true,
    'atelier-wood': true,
    'letterpress-oak': true
  };

  function worldForGame(game) {
    var g = game || {};
    var slug = g.slug ? String(g.slug) : '';
    var variant = (g.engineConfig && g.engineConfig.variant) ? String(g.engineConfig.variant) : '';
    if (slug === 'night-village' || variant === 'micro_mafia') {
      return 'moonlit-village';
    }
    return ENGINE_WORLD[g.engine] || 'noir-felt';
  }

  function stageThemeForEngine(eng, game) {
    if (game) {
      var w = worldForGame(game);
      if (LIGHT_WORLDS[w]) return 'paper';
      if (w === 'noir-felt' || w === 'moonlit-village') return 'noir';
      return 'velvet';
    }
    if (eng === 'E01') return 'noir';
    if (eng === 'E03' || eng === 'E04' || eng === 'E06' || eng === 'E09') return 'paper';
    return 'velvet';
  }

  function getGameTheme(game) {
    var g = game || {};
    var key = iconKeyForGame(g);
    var base = ICON_THEMES[key] || ICON_THEMES.ic_01_mask;
    var world = worldForGame(g);
    return {
      accent: base.accent,
      soft: base.soft,
      card: base.card,
      cardHi: base.cardHi,
      world: world,
      stageTheme: stageThemeForEngine(g.engine || 'E01', g)
    };
  }

  function escAttr(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fallbackIconSvg(game, theme) {
    return (
      '<svg class="cl-icon-img" viewBox="0 0 180 180" width="180" height="180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect width="180" height="180" fill="' + theme.card + '"/>' +
        '<circle cx="90" cy="84" r="52" fill="' + theme.cardHi + '"/>' +
        '<circle cx="90" cy="88" r="30" fill="' + theme.accent + '"/>' +
        '<circle cx="90" cy="88" r="13" fill="#FAF6F0" fill-opacity="0.92"/>' +
      '</svg>'
    );
  }

  function cardArtSvg(game) {
    var g = game || {};
    var key = iconKeyForGame(g);
    var theme = getGameTheme(g);
    var map = global.CL_ICON_MAP;
    if (map && typeof map[key] === 'string' && map[key].length > 0) {
      return '<img class="cl-icon-img" src="' + map[key] + '" alt="' + escAttr(g.name || 'CouchLobby game') + '" loading="lazy" decoding="async">';
    }
    return fallbackIconSvg(g, theme);
  }

  function heroArtUri() {
    var lounge = heroBannerUri('hero_lounge');
    if (lounge) return lounge;
    if (global.CL_ICON_MAP && typeof global.CL_ICON_MAP.ic_18_wheel === 'string') {
      return global.CL_ICON_MAP.ic_18_wheel;
    }
    if (global.CL_ART_MAP && typeof global.CL_ART_MAP.hero === 'string') {
      return global.CL_ART_MAP.hero;
    }
    return '';
  }

  /* ------------------------------------------------------------------------
     Crisp 2-3 Word Original Mechanic Cues (100% Trademark-Free, EN & ZH)
     ------------------------------------------------------------------------ */
  var CUE_MAP = {
    word_pair: ['Hidden word bluff', '卧底词推理'],
    blank_role: ['Blank card bluff', '无词伪装'],
    location_spy: ['Spy location hunt', '神秘地点猜谜'],
    grid_coordinate: ['4×4 word mimic', '4×4坐标卧底'],
    two_truths: ['Spot the fib', '两真一假'],
    timed_insider: ['Timed clue spy', '限时内鬼'],
    micro_mafia: ['Night & day vote', '极速狼人村'],
    secret_traitor: ['Hidden saboteur', '隐藏破坏者'],
    odd_question: ['Odd prompt out', '异题提问'],
    decoy_pair: ['Find your twin', '同义词找搭档'],
    team_signal: ['Secret team code', '暗号接头'],
    alibi_court: ['Cross-exam alibi', '不在场证明'],
    bluff_trivia: ['Bluff trivia', '造假冷知识'],
    head_to_head: ['1v1 wit duel', '金句1v1对决'],
    debate_vote: ['Hot-take court', '观点辩论投票'],
    room_poll: ['Room vote poll', '全场投票'],
    binary_poll: ['Split dilemma', '二选一难题'],
    caption_vote: ['Picture captions', '看图神配文'],
    acronym_vote: ['Wild acronyms', '字母缩写造词'],
    pitch_vote: ['30s wild pitch', '30秒离谱推销'],
    guess_author: ['Guess the author', '猜猜谁写的'],
    predict_answer: ['Predict the room', '神预言猜答'],
    story_chain: ['Relay story', '接龙写故事'],
    excuse_vote: ['Best excuse vote', '借口大王'],
    fake_stroke: ['Shared sketch spy', '同画抓假画家'],
    relay_chain: ['Draw-guess relay', '你画我猜接龙'],
    speed_guess: ['Quick drawing', '极速画猜'],
    one_line: ['Single-line art', '一笔画挑战'],
    blind_ink: ['Invisible ink', '盲画大揭晓'],
    pixel_10x10: ['10×10 pixel art', '10×10像素画'],
    emoji_only: ['Icon clue puzzle', '图标猜词'],
    half_split: ['Split canvas duo', '双人半幅画'],
    ultra_fast: ['5-second doodle', '5秒快画'],
    coop_exclude: ['Unique sketch', '合作去重画'],
    dial_spectrum: ['Spectrum clues', '光谱刻度猜'],
    blind_rank: ['Blind top-10', '盲排前十'],
    majority_match: ['Match the crowd', '少数服从多数'],
    hot_cold_100: ['Hot-cold meter', '冷暖刻度尺'],
    year_estimate: ['Guess the year', '年代估测'],
    tier_sync: ['Blind tier list', '盲排梯度榜'],
    scale_1_10: ['1–10 intensity', '1到10打分'],
    number_wager: ['Number line bet', '数字下注线'],
    price_range: ['Price closer', '猜价接近赛'],
    pair_dial: ['Twin dial clues', '双刻度联想'],
    buzzer_only: ['Lightning buzzer', '极速抢答器'],
    letter_categories: ['Letter category', '字母分类冲刺'],
    five_sec_three: ['3 in 5 seconds', '5秒说3个'],
    syllable_bomb: ['Ticking word bomb', '单词定时炸弹'],
    true_false: ['Fact or myth', '真假大判官'],
    higher_lower: ['Higher or lower', '大小竞猜'],
    odd_pick: ['Spot the odd one', '找出不同项'],
    emoji_buzzer: ['Visual quiz buzz', '看图抢答'],
    stop_ten_letters: ['Stop letter rush', '字母竞速喊停'],
    board_trivia: ['Point grid quiz', '积分格问答'],
    bingo_cards: ['5×5 party bingo', '5×5派对宾果'],
    rare_scoring: ['Rare answer dive', '冷门答案高分'],
    spy_grid_25: ['25-word team grid', '25格团队词网'],
    unique_one_clue: ['One-word co-op', '单字合作猜词'],
    three_code_cipher: ['3-digit cipher', '三位暗号破译'],
    forehead_deck: ['Forehead clues', '额头猜词'],
    anagram_race: ['Anagram sprint', '字母重组竞速'],
    word_ladder: ['Word step ladder', '单字变梯'],
    fast_association: ['Opposite snap', '反义词快接'],
    three_clues: ['3-clue trail', '三词线索链'],
    four_card_rotate: ['4-card link grid', '四卡旋转联想'],
    bluff_discard: ['Bluff discard', '吹牛出牌'],
    climb_rank: ['Rank climbing', '阶梯压牌'],
    color_match: ['Last card match', '同色同号出牌'],
    liar_dice: ['Bluff dice cup', '吹牛骰盅'],
    push_luck_dice: ['Push-luck dice', '贪心掷骰'],
    card_high_low: ['High-low streak', '高低连猜'],
    friendly_21: ['Friendly 21', '休闲21点'],
    pair_memory: ['4×4 flip memory', '4×4翻牌记忆'],
    make_ten: ['Quick make 10', '速算凑十'],
    flip_no_dup: ['No-repeat flip', '不重翻牌'],
    dots_boxes: ['Dots & boxes', '点格占领战'],
    connect_four: ['4-in-a-row duel', '四子重力连线'],
    naval_grid: ['Fleet radar hunt', '舰队雷达寻踪'],
    ultimate_ttt: ['9×9 mega grid', '九宫终极井字'],
    hex_connect: ['Hex bridge duel', '六角桥连线'],
    five_in_row: ['5-in-a-row board', '五子棋对决'],
    mancala_pit: ['Stone pit sowing', '宝石播棋'],
    flip_reversi: ['8×8 disk flip', '8×8翻转棋'],
    daily_five: ['Daily 5-letter', '每日五字谜'],
    daily_groups: ['4×4 word groups', '每日四组归类'],
    daily_path: ['5×5 number path', '每日连数路径'],
    daily_stars: ['Star logic grid', '每日星阵逻辑'],
    daily_target: ['Target math', '每日目标速算'],
    daily_hive: ['7-letter beehive', '每日蜂巢拼词'],
    daily_rarity: ['Rare answer daily', '每日冷门挑战'],
    daily_mini: ['5×5 mini grid', '每日迷你填字'],
    charades_deck: ['Act it out', '比划猜词卡'],
    never_ever: ['Never-ever deck', '从未做过卡'],
    truth_dare: ['Truth or dare', '真心话大冒险'],
    wheel_spinner: ['Prize spinner', '幸运大转盘'],
    team_split: ['Instant teams', '随机分队器'],
    bracket_tree: ['Knockout bracket', '淘汰赛对阵图'],
    scoreboard: ['Party scoreboard', '派对计分板'],
    timer_dice: ['Timer & dice', '计时器与多面骰']
  };

  function mechanicCue(game) {
    var g = game || {};
    var v = (g.engineConfig && g.engineConfig.variant) ? String(g.engineConfig.variant) : '';
    var pair = CUE_MAP[v];
    if (!pair && (g.slug === 'forbidden-words' || (g.engine === 'E06' && v.indexOf('timer') !== -1))) {
      pair = ['Forbidden words', '禁词限时猜'];
    }
    if (!pair) {
      var m = ENGINE_META[g.engine] || ENGINE_META.E01;
      pair = [m.shortEn, m.shortZh];
    }
    return t(pair[0], pair[1]);
  }

  /* ------------------------------------------------------------------------
     CouchLobby 8.0 — Rich Multi-Layered 4-Step Visual Tour SVGs (E01-E10)
     ------------------------------------------------------------------------ */
  function tutSvg(accent, inner) {
    return (
      '<svg viewBox="0 0 280 152" width="280" height="152" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="4" y="4" width="272" height="144" rx="20" fill="#140E21" stroke="rgba(247,240,228,0.16)" stroke-width="1.5"/>' +
        '<ellipse cx="140" cy="24" rx="112" ry="44" fill="' + accent + '" fill-opacity="0.14"/>' +
        '<ellipse cx="140" cy="134" rx="92" ry="12" fill="#06040A" fill-opacity="0.46"/>' +
        inner +
      '</svg>'
    );
  }

  function getTutorialSteps(game) {
    var g = game || {};
    var eng = (g.engine && ENGINE_META[g.engine]) ? g.engine : 'E01';
    var theme = getGameTheme(g);
    var ac = theme.accent;

    var sets = {
      E01: [
        [
          ['Hold the wax seal to peek', '按住红蜡印私密查看'],
          ['Pass one device or open your seat. Hold the scalloped crimson seal to view your secret word — one player holds a subtle decoy.', '轮流查看机密档案，按住红蜡印偷看暗词，只有一位卧底拿到不同线索。'],
          tutSvg(ac, '<rect x="78" y="30" width="124" height="96" rx="12" fill="#0A0711" fill-opacity="0.45"/><path d="M84,22 h40 l6,8 h66 a10,10 0 0 1 10,10 v72 a10,10 0 0 1 -10,10 h-112 a10,10 0 0 1 -10,-10 v-80 a10,10 0 0 1 10,-10 z" fill="#F8EED8" stroke="#C8B48A" stroke-width="1.5"/><rect x="96" y="40" width="88" height="14" rx="4" fill="#A42422" fill-opacity="0.14" stroke="#A42422" stroke-width="1"/><text x="140" y="50" text-anchor="middle" font-size="7.5" font-weight="800" fill="#A42422">CLASSIFIED</text><circle class="cl-tut-pulse" cx="140" cy="88" r="21" fill="#9E1A22" stroke="#F4C35C" stroke-width="2" stroke-dasharray="3 2"/><polygon points="140,76 143,84 152,85 145,90 147,98 140,94 133,98 135,90 128,85 137,84" fill="#F7D58B"/>')
        ],
        [
          ['Give one clever clue', '轮流说一句精妙线索'],
          ['Go around the table with a short clue proving you know the word without handing it straight to the hidden outsider.', '每人给出一句简短描述，既要让同伴认出你，又不能直接把暗词透给卧底。'],
          tutSvg(ac, '<rect x="28" y="34" width="110" height="50" rx="14" fill="#211834" stroke="' + ac + '" stroke-width="2"/><circle cx="48" cy="59" r="11" fill="#F4C35C"/><rect x="66" y="51" width="58" height="7" rx="3.5" fill="#F7F0E4"/><rect x="66" y="63" width="40" height="6" rx="3" fill="' + ac + '" fill-opacity="0.8"/><rect class="cl-tut-float" x="142" y="64" width="110" height="50" rx="14" fill="#211834" stroke="rgba(247,240,228,0.30)" stroke-width="1.5"/><circle cx="162" cy="89" r="11" fill="#FF8A7A"/><rect x="180" y="81" width="56" height="7" rx="3.5" fill="#F7F0E4" fill-opacity="0.85"/><rect x="180" y="93" width="38" height="6" rx="3" fill="#F4C35C" fill-opacity="0.75"/>')
        ],
        [
          ['Debate & stamp your vote', '讨论并盖章投票指认'],
          ['Spot hesitant clues or mirrored phrasing, then slam your accusation stamp before the brass timer expires.', '留意含糊或跟风的线索，在倒计时结束前共同盖章锁定最可疑的人。'],
          tutSvg(ac, '<rect x="34" y="34" width="60" height="84" rx="11" fill="#F5ECD7" stroke="#C8B48A"/><rect x="110" y="24" width="60" height="94" rx="11" fill="#F8EED8" stroke="#F4C35C" stroke-width="2.5"/><rect x="186" y="34" width="60" height="84" rx="11" fill="#F5ECD7" stroke="#C8B48A"/><circle cx="64" cy="60" r="11" fill="#1E7563"/><circle cx="140" cy="54" r="12" fill="#A42422"/><circle cx="216" cy="60" r="11" fill="#6A3D9A"/><g class="cl-tut-pulse" transform="rotate(-10 140 90)"><rect x="114" y="79" width="52" height="19" rx="4" fill="#A42422" fill-opacity="0.16" stroke="#A42422" stroke-width="2"/><text x="140" y="92" text-anchor="middle" font-size="9" font-weight="900" fill="#A42422">SUSPECT</text></g>')
        ],
        [
          ['Flip dossiers & score', '揭晓真身结算荣光'],
          ['Break open every dossier to expose the hidden player. Catching them wins the table; slipping past steals the round.', '翻开档案揭晓真身！抓到卧底全员加分，成功潜伏则由卧底独得高分。'],
          tutSvg(ac, '<circle class="cl-tut-pulse" cx="140" cy="76" r="40" fill="#F4C35C" fill-opacity="0.18" stroke="#F4C35C" stroke-opacity="0.45" stroke-width="1.5"/><polygon class="cl-tut-float" points="140,42 150,64 174,67 156,83 161,107 140,95 119,107 124,83 106,67 130,64" fill="#F4C35C" stroke="#8B4D06" stroke-width="1.5"/>')
        ]
      ],
      E02: [
        [
          ['Spotlight prompt hits the club', '喜剧聚光灯抛题开场'],
          ['Everyone sees the same witty prompt, dilemma, or fake-trivia card on the warm cabernet club stage.', '全场玩家看到同一道脑洞题、二选一或冷知识造假卡。'],
          tutSvg(ac, '<rect x="46" y="28" width="188" height="94" rx="16" fill="#FDF6E9" stroke="#F4C35C" stroke-width="2"/><rect x="98" y="40" width="84" height="16" rx="8" fill="#A42422" fill-opacity="0.14"/><text x="140" y="51" text-anchor="middle" font-size="8" font-weight="800" fill="#9A1F24">ROUND 1 · STAGE</text><rect x="68" y="68" width="144" height="10" rx="5" fill="#1D1519"/><rect x="88" y="86" width="104" height="9" rx="4.5" fill="#5C5044" fill-opacity="0.65"/>')
        ],
        [
          ['Write a punchline or house line', '写下神回复或借用金句'],
          ['Draft your funniest answer or bluff decoy — or hit the house-line button if you need instant inspiration.', '写下你的机智回答或迷惑选项，卡壳时也可一键召唤主场金句！'],
          tutSvg(ac, '<rect x="34" y="40" width="212" height="68" rx="16" fill="#211834" stroke="rgba(247,240,228,0.25)"/><rect x="52" y="58" width="124" height="11" rx="5" fill="#F7F0E4" fill-opacity="0.88"/><rect x="52" y="76" width="82" height="8" rx="4" fill="#F4C35C" fill-opacity="0.7"/><rect class="cl-tut-pulse" x="188" y="54" width="46" height="38" rx="12" fill="#F4C35C"/><text x="211" y="77" text-anchor="middle" font-size="11" font-weight="800" fill="#181123">SEND</text>')
        ],
        [
          ['Head-to-head VS ballot stamp', '左右卡片对决盖章投票'],
          ['Cream comedy cards clash around the gold VS starburst. Cast votes and watch avatar stamps slam down live.', '米白喜剧卡左右碰撞金色 VS 勋章，投票即落下盖章动效！'],
          tutSvg(ac, '<rect x="26" y="34" width="98" height="82" rx="14" fill="#FDF6E9" stroke="#F4C35C" stroke-width="1.5"/><rect x="156" y="34" width="98" height="82" rx="14" fill="#FDF6E9" stroke="rgba(247,240,228,0.4)" stroke-width="1.5"/><rect x="40" y="54" width="70" height="8" rx="4" fill="#1D1519"/><rect x="40" y="68" width="52" height="7" rx="3.5" fill="#5C5044" fill-opacity="0.6"/><rect x="170" y="54" width="70" height="8" rx="4" fill="#1D1519"/><rect x="170" y="68" width="50" height="7" rx="3.5" fill="#5C5044" fill-opacity="0.6"/><circle class="cl-tut-pulse" cx="140" cy="75" r="19" fill="#F4C35C" stroke="#FFFDF8" stroke-width="2.5"/><text x="140" y="79" text-anchor="middle" font-size="11" font-weight="900" fill="#181123">VS</text>')
        ],
        [
          ['Crown the room comedian', '揭晓作者夺得欢呼'],
          ['Tally clean sweeps, unveil who got fooled, and unlock your 3-slide Victory Story Keepsake.', '统计满票爆梗与整蛊高光，赛后一键生成三页荣光战报卡！'],
          tutSvg(ac, '<rect x="42" y="34" width="196" height="24" rx="12" fill="#211834"/><rect x="42" y="34" width="152" height="24" rx="12" fill="#F4C35C"/><text x="116" y="50" text-anchor="middle" font-size="10" font-weight="800" fill="#181123">CLEAN SWEEP · +200</text><rect x="42" y="68" width="196" height="22" rx="11" fill="#211834"/><rect x="42" y="68" width="98" height="22" rx="11" fill="#A42422"/><rect x="42" y="100" width="196" height="22" rx="11" fill="#211834"/><rect x="42" y="100" width="66" height="22" rx="11" fill="#1E4D8C"/>')
        ]
      ],
      E03: [
        [
          ['Inspect your secret easel card', '私密查看绘画题目'],
          ['Peek at the prompt privately (or spot only the category if you are the Fake Artist) before the markers come out.', '偷看秘密画题（假画家只看分类），确认后再提起画笔！'],
          tutSvg(ac, '<rect class="cl-tut-float" x="66" y="30" width="148" height="90" rx="16" fill="#FAF4E8" stroke="#C89E68" stroke-width="2.5"/><circle cx="140" cy="64" r="17" fill="' + ac + '" fill-opacity="0.22"/><circle cx="140" cy="64" r="7" fill="#1E1712"/><rect x="102" y="92" width="76" height="9" rx="4.5" fill="#1E1712" fill-opacity="0.72"/>')
        ],
        [
          ['Draw with enamel markers & fill', '使用笔刷与油漆桶作画'],
          ['Use smooth strokes, magnetic swatches, or flood-fill on the honey-oak atelier canvas while the clock ticks.', '在橡木画板上挑选颜料、粗细与油漆桶填色，趁倒计时结束前画清特征。'],
          tutSvg(ac, '<rect x="44" y="22" width="192" height="92" rx="12" fill="#FFFDF9" stroke="#C89E68" stroke-width="2.5"/><path class="cl-tut-pulse" d="M72,92 Q108,32 142,72 T208,46" fill="none" stroke="#A42422" stroke-width="7" stroke-linecap="round"/><circle cx="88" cy="126" r="8" fill="#A42422"/><circle cx="114" cy="126" r="8" fill="#1E4D8C"/><circle cx="140" cy="126" r="8" fill="#176B53"/><circle cx="166" cy="126" r="8" fill="#F4C35C"/><circle cx="192" cy="126" r="8" fill="#181123"/>')
        ],
        [
          ['Follow the warm/cold radar', '盯紧冷暖雷达极速猜词'],
          ['Guesses light up the warm-to-cold proximity radar while letter blanks reveal hints over time.', '每次猜词实时驱动冷暖雷达进度条，并逐步揭示字母提示。'],
          tutSvg(ac, '<rect x="34" y="36" width="212" height="24" rx="12" fill="#1E4D8C"/><rect x="114" y="36" width="132" height="24" rx="12" fill="#A42422"/><circle class="cl-tut-float" cx="198" cy="48" r="10" fill="#FFFDF9" stroke="#F4C35C" stroke-width="2.5"/><rect x="48" y="80" width="124" height="38" rx="12" fill="#211834" stroke="#F4C35C" stroke-width="1.5"/><rect class="cl-tut-pulse" x="182" y="80" width="52" height="38" rx="12" fill="#176B53"/><polyline points="198,99 206,107 220,91" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>')
        ],
        [
          ['Replay flipbooks & award points', '回放画卷并颁发勋章'],
          ['Watch chain drawings animate back, expose the Fake Artist, and score round trophies.', '回放趣味接龙动画或揪出假画家，一键结算全场积分。'],
          tutSvg(ac, '<rect x="52" y="34" width="176" height="84" rx="14" fill="#FAF4E8" stroke="#C89E68" stroke-width="2"/><circle cx="96" cy="76" r="16" fill="#FF8A7A"/><circle cx="140" cy="76" r="16" fill="#F4C35C"/><circle class="cl-tut-float" cx="184" cy="76" r="16" fill="#176B53"/>')
        ]
      ],
      E04: [
        [
          ['Peek behind the brass shutter', '偷看黄铜挡板后的靶心'],
          ['Check where the glowing bullseye sits between the two opposing poles before closing the studio shutter.', '先私密查看左右两极之间的红心位置，记住后再合上挡板。'],
          tutSvg(ac, '<path d="M62,118 A78,78 0 0,1 218,118 Z" fill="#1F182E" stroke="#D99B26" stroke-width="3.5"/><path d="M140,118 L106,48 A78,78 0 0,1 174,48 Z" fill="#F4C35C" fill-opacity="0.72"/><path class="cl-tut-pulse" d="M140,118 L126,41 A78,78 0 0,1 154,41 Z" fill="#176B53"/><circle cx="140" cy="118" r="10" fill="#F4C35C" stroke="#FFFDF9" stroke-width="2"/>')
        ],
        [
          ['Craft one calibrated clue', '给出一个精准刻度线索'],
          ['Give a single phrase that steers your table to the exact angle between left and right poles.', '说出一个巧妙词组，引导队友把指针拨到同一位置。'],
          tutSvg(ac, '<rect x="24" y="66" width="76" height="38" rx="12" fill="#FFFDF9" stroke="#C8B48A" stroke-width="1.5"/><text x="62" y="89" text-anchor="middle" font-size="10" font-weight="800" fill="#1B1525">COLD</text><rect x="180" y="66" width="76" height="38" rx="12" fill="#FFFDF9" stroke="#C8B48A" stroke-width="1.5"/><text x="218" y="89" text-anchor="middle" font-size="10" font-weight="800" fill="#1B1525">HOT</text><rect class="cl-tut-float" x="88" y="28" width="104" height="34" rx="17" fill="#F4C35C"/><text x="140" y="49" text-anchor="middle" font-size="10.5" font-weight="800" fill="#181123">WARM TEA</text>')
        ],
        [
          ['Sweep the ruby needle', '拨动红宝石指针锁定刻度'],
          ['Drag smoothly across the brushed-brass arc with tactile peg ticks until the room locks its guess.', '拖动黄铜表盘指针感受刻度轻响，全桌商定后锁定最终角度。'],
          tutSvg(ac, '<path d="M62,118 A78,78 0 0,1 218,118 Z" fill="#211834" stroke="#D99B26" stroke-width="3.5"/><line class="cl-tut-float" x1="140" y1="118" x2="184" y2="54" stroke="#C62828" stroke-width="5.5" stroke-linecap="round"/><circle cx="140" cy="118" r="11" fill="#F4C35C" stroke="#FFFDF9" stroke-width="2"/>')
        ],
        [
          ['Open the shutter for bullseyes', '开启挡板收获满心金奖'],
          ['Dead center scores +4 with a studio medal plaque; adjacent bands score +3 or +2!', '正中红心豪取 4 分与金色奖章，相邻区域得 3 分或 2 分！'],
          tutSvg(ac, '<path d="M62,118 A78,78 0 0,1 218,118 Z" fill="#211834" stroke="#D99B26" stroke-width="3"/><path d="M140,118 L96,54 A78,78 0 0,1 184,54 Z" fill="#F4C35C" fill-opacity="0.75"/><path d="M140,118 L126,41 A78,78 0 0,1 154,41 Z" fill="#A42422"/><text x="140" y="74" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">4</text>')
        ]
      ],
      E05: [
        [
          ['Claim your podium or plaques', '认领席位或形状选项牌'],
          ['Tap the dome, press A/F/J/L podium keys, or hit 1–4 shape-coded quiz plaques in Broadcast Showdown.', '拍下中央抢答器、按键盘 A/F/J/L，或在演播室抢答中按下 1–4 形状牌！'],
          tutSvg(ac, '<rect x="34" y="34" width="100" height="38" rx="11" fill="#9E2A2B" stroke="rgba(255,255,255,0.28)"/><text x="54" y="58" font-size="14" fill="#FFFFFF">▲</text><rect x="146" y="34" width="100" height="38" rx="11" fill="#1E4D8C" stroke="rgba(255,255,255,0.28)"/><text x="166" y="58" font-size="14" fill="#FFFFFF">◆</text><rect x="34" y="82" width="100" height="38" rx="11" fill="#176B53" stroke="rgba(255,255,255,0.28)"/><text x="54" y="106" font-size="14" fill="#FFFFFF">●</text><rect x="146" y="82" width="100" height="38" rx="11" fill="#B86B14" stroke="rgba(255,255,255,0.28)"/><text x="166" y="106" font-size="14" fill="#FFFFFF">✕</text>')
        ],
        [
          ['Beat the shockwave clock', '盯紧倒计时抢先锁定'],
          ['First valid buzz fires a golden shockwave ring with millisecond reaction speed.', '第一时间拍下抢答器触发金色冲击波并记录毫秒级反应速度。'],
          tutSvg(ac, '<circle class="cl-tut-pulse" cx="140" cy="76" r="46" fill="none" stroke="#F4C35C" stroke-width="2.5" stroke-opacity="0.65"/><circle cx="140" cy="76" r="32" fill="#B23031" stroke="#F4C35C" stroke-width="3.5"/><circle cx="131" cy="66" r="8" fill="#FFFFFF" fill-opacity="0.32"/>')
        ],
        [
          ['Race speed bonus & cross-outs', '冲刺极速加分或去重计分'],
          ['Faster answers earn higher Speed Bonus points; in category sprints, duplicate words cross out cleanly!', '越快作答极速加分越高；分类冲刺中重复词自动划掉、独门词得高分！'],
          tutSvg(ac, '<circle cx="140" cy="76" r="38" fill="none" stroke="rgba(247,240,228,0.16)" stroke-width="8"/><circle cx="140" cy="76" r="38" fill="none" stroke="#F4C35C" stroke-width="8" stroke-dasharray="178 65" stroke-linecap="round"/><text x="140" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#F7F0E4">5.0</text>')
        ],
        [
          ['Climb the broadcast standings', '冲上演播室荣耀榜首'],
          ['Chain streaks, survive the ticking word bomb, and celebrate with confetti & PNG brag cards.', '连击得分、避开单词炸弹，完赛一键生成高光战报图！'],
          tutSvg(ac, '<rect class="cl-tut-float" x="80" y="48" width="120" height="56" rx="28" fill="#F4C35C" stroke="#FFFDF8" stroke-width="2"/><text x="140" y="82" text-anchor="middle" font-size="17" font-weight="900" fill="#181123">+920 PTS</text>')
        ]
      ],
      E06: [
        [
          ['Scan the letterpress oak desk', '俯瞰橡木活字词网桌面'],
          ['Toggle the Spymaster Key privately on the 25-word board — or trace adjacent ivory letter cubes in Word Grid.', '队长私密查看 25 格密钥，或在活字方阵中滑动连接相邻字母拼词！'],
          tutSvg(ac, '<rect x="44" y="26" width="56" height="42" rx="10" fill="#1E4D8C" stroke="#F4C35C" stroke-width="1"/><rect x="112" y="26" width="56" height="42" rx="10" fill="#FAF4E8" stroke="#C89E68" stroke-width="1.5"/><rect x="180" y="26" width="56" height="42" rx="10" fill="#9E2A2B"/><rect x="44" y="80" width="56" height="42" rx="10" fill="#FAF4E8" stroke="#C89E68" stroke-width="1.5"/><rect x="112" y="80" width="56" height="42" rx="10" fill="#181123" stroke="#F4C35C" stroke-width="2.5"/><text x="140" y="106" text-anchor="middle" font-size="16" font-weight="900" fill="#F4C35C">✕</text><rect x="180" y="80" width="56" height="42" rx="10" fill="#1E4D8C"/>')
        ],
        [
          ['Transmit one linking clue', '发送一条精准关联线索'],
          ['Connect multiple team tiles with a single clue word + number — or summon an AI Spymaster hint in co-op.', '用一个关联词加数字串联己方词卡，也可一键召唤 AI 队长提示！'],
          tutSvg(ac, '<rect class="cl-tut-float" x="48" y="48" width="184" height="56" rx="28" fill="#FAF4E8" stroke="#B8862D" stroke-width="2"/><text x="140" y="81" text-anchor="middle" font-size="16" font-weight="900" fill="#1E1712">HARBOR · 2</text>')
        ],
        [
          ['Flip embossed team dossiers', '翻开立体活字身份卡'],
          ['Matching cards keep your streak alive; bystanders end your turn and the black ✕ tile ends the match!', '猜中己方即可继续连猜；碰到路人换边，避开黑色陷阱卡！'],
          tutSvg(ac, '<rect class="cl-tut-pulse" x="64" y="38" width="68" height="74" rx="12" fill="#1E4D8C" stroke="#F4C35C" stroke-width="2"/><rect x="148" y="38" width="68" height="74" rx="12" fill="#9E2A2B" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>')
        ],
        [
          ['Clear your team first to win', '率先找齐己方全员夺冠'],
          ['Uncover every team card or top the Word Grid rival leaderboard to claim the oak table trophy.', '率先找齐全部己方词卡或在拼词方阵登顶即赢得整局胜利！'],
          tutSvg(ac, '<polygon class="cl-tut-float" points="140,36 151,62 178,65 157,82 163,110 140,95 117,110 123,82 102,65 129,62" fill="#F4C35C" stroke="#8B4D06" stroke-width="1.5"/>')
        ]
      ],
      E07: [
        [
          ['Take your seat at the emerald salon', '落座翡翠丝绒牌桌'],
          ['Play against three lively table bots with visible fanned hands or shake your leather dice cup on the baize.', '与三位桌上好友同台竞技，或摇动皮革骰盅开启心理博弈！'],
          tutSvg(ac, '<rect x="34" y="24" width="212" height="104" rx="24" fill="#0F3A2B" stroke="#F4C35C" stroke-width="2"/><rect class="cl-tut-float" x="78" y="38" width="54" height="76" rx="10" fill="#FFFDF9" stroke="#C8B48A"/><rect x="148" y="46" width="54" height="54" rx="12" fill="#FFF8E6" stroke="#D99B26" stroke-width="2"/><circle cx="164" cy="62" r="4" fill="#1B1525"/><circle cx="175" cy="73" r="4" fill="#A42422"/><circle cx="186" cy="84" r="4" fill="#1B1525"/>')
        ],
        [
          ['Play glowing cards or raise the bid', '打出高光手牌或抬高叫点'],
          ['Playable cards lift with a gold edge halo while unplayable cards stay locked. Stack +2/+4 or bluff a bold dice bid!', '可出牌悬浮发金光、不可出牌自动锁定；支持功能牌叠加或大胆吹牛叫点！'],
          tutSvg(ac, '<rect x="46" y="48" width="52" height="66" rx="10" fill="#FFF1F2" stroke="#9E2A2B" stroke-width="2"/><rect class="cl-tut-pulse" x="114" y="30" width="52" height="66" rx="10" fill="#EFF6FF" stroke="#F4C35C" stroke-width="3"/><rect x="182" y="48" width="52" height="66" rx="10" fill="#ECFDF5" stroke="#176B53" stroke-width="2"/>')
        ],
        [
          ['Shout Last Card or lift the cups', '喊出最后一张或果断开盅'],
          ['Hit the golden CALL LAST CARD bell at 1 card, or call a bluff and watch matching dice light up in gold!', '剩一张牌时按下金色提示铃，或在吹牛骰局果断揭盅见分晓！'],
          tutSvg(ac, '<circle class="cl-tut-pulse" cx="140" cy="76" r="36" fill="#F4C35C" stroke="#FFFDF8" stroke-width="2.5"/><text x="140" y="81" text-anchor="middle" font-size="12" font-weight="900" fill="#181123">LAST CARD!</text>')
        ],
        [
          ['Empty your hand & claim bragging rights', '清光手牌赢下沙龙荣光'],
          ['100% PG virtual party points — win rounds and download your collector Brag Card PNG.', '纯派对积分零真金，赢下回合即可收藏专属荣光战报图！'],
          tutSvg(ac, '<polygon class="cl-tut-float" points="140,36 151,62 178,65 157,82 163,110 140,95 117,110 123,82 102,65 129,62" fill="#F4C35C" stroke="#8B4D06" stroke-width="1.5"/>')
        ]
      ],
      E08: [
        [
          ['Choose Tactical Bot or 2P Table', '选择战术人机或双人同屏'],
          ['Challenge a smart multi-ply Minimax bot or pass-and-play across one heirloom mahogany tabletop.', '挑战多步前瞻战术人机，或与身边好友同屏对弈！'],
          tutSvg(ac, '<circle cx="102" cy="76" r="26" fill="#C4302B" stroke="#FFFDF8" stroke-width="2.5"/><circle cx="178" cy="76" r="26" fill="#F4C35C" stroke="#FFFDF8" stroke-width="2.5"/>')
        ],
        [
          ['Preview moves & drop ceramic pieces', '预览落点优雅落子'],
          ['Hover columns for ghost drop previews, see +N flip counts on valid squares, and feel tactile piece physics.', '悬停列上方预览虚影落子或翻转数量，感受温润瓷棋手感。'],
          tutSvg(ac, '<rect x="70" y="24" width="140" height="100" rx="14" fill="#3E2214" stroke="#F4C35C" stroke-width="2"/><circle cx="104" cy="56" r="12" fill="#C4302B"/><circle cx="140" cy="56" r="12" fill="#F4C35C"/><circle class="cl-tut-pulse" cx="176" cy="56" r="12" fill="#F4C35C" fill-opacity="0.45" stroke="#F4C35C" stroke-dasharray="3 2"/><circle cx="104" cy="92" r="12" fill="#F4C35C"/><circle cx="140" cy="92" r="12" fill="#C4302B"/><circle cx="176" cy="92" r="12" fill="#176B53"/>')
        ],
        [
          ['Chain combos & guard corners', '拦截连线抢占要地'],
          ['Spot double threats, corner flips, and cross-board bridges before your rival locks them down.', '留心双重威胁、边角翻转与跨盘桥梁，抢占致胜先手。'],
          tutSvg(ac, '<line x1="74" y1="104" x2="206" y2="46" stroke="#F9D77F" stroke-width="7" stroke-linecap="round"/><circle cx="74" cy="104" r="10" fill="#F4C35C"/><circle cx="140" cy="75" r="10" fill="#F4C35C"/><circle cx="206" cy="46" r="10" fill="#F4C35C"/>')
        ],
        [
          ['Light the victory beam', '点亮金光连线夺冠'],
          ['Connect four or dominate the board for an animated golden beam and instant rematch swap.', '率先连线或占优即触发金色胜负光束，一键互换先手再来一局。'],
          tutSvg(ac, '<polygon class="cl-tut-float" points="140,36 151,62 178,65 157,82 163,110 140,95 117,110 123,82 102,65 129,62" fill="#F4C35C" stroke="#8B4D06" stroke-width="1.5"/>')
        ]
      ],
      E09: [
        [
          ['Open the Morning Broadsheet', '拉开晨报每日谜题幕布'],
          ['Every puzzle stays paused behind the Pre-Start Ritual Curtain until you tap Start the Clock — plus 10 archive days.', '每道每日谜题均经验证有解，点击开启计时后拉开幕布，还含 10 天往期精选！'],
          tutSvg(ac, '<rect x="38" y="24" width="204" height="104" rx="14" fill="#FAF6EE" stroke="#C8B48A" stroke-width="2"/><line x1="56" y1="48" x2="224" y2="48" stroke="#1B1525" stroke-width="2"/><rect class="cl-tut-pulse" x="88" y="68" width="104" height="36" rx="18" fill="#F4C35C"/><text x="140" y="90" text-anchor="middle" font-size="11" font-weight="900" fill="#181123">START CLOCK</text>')
        ],
        [
          ['Solve tactile ceramic grids', '推理温润陶瓷方格'],
          ['Place golden 3D stars with zero neighbors, group 4 witty threads, or trace honey-gold beehive words.', '摆放不相邻的立体金星、归类四组巧思词条，或拼出蜂巢高频词。'],
          tutSvg(ac, '<rect x="86" y="22" width="108" height="108" rx="14" fill="#1B1525"/><rect x="94" y="30" width="44" height="44" rx="4" fill="#FDE68A"/><rect x="142" y="30" width="44" height="44" rx="4" fill="#C7DFFE"/><rect x="94" y="78" width="44" height="44" rx="4" fill="#B5EBD1"/><rect x="142" y="78" width="44" height="44" rx="4" fill="#E7D5FA"/><polygon class="cl-tut-float" points="116,40 120,49 129,50 122,56 124,65 116,60 108,65 110,56 103,50 112,49" fill="#E0A326" stroke="#8B4D06" stroke-width="1"/>')
        ],
        [
          ['Use live checks & wave flips', '实时校验与波浪翻牌庆祝'],
          ['Instant conflict highlights guide your deduction cleanly; solved groups flip in celebratory waves.', '冲突高亮即时引导思路，解出词组即触发波浪翻牌动效！'],
          tutSvg(ac, '<rect class="cl-tut-pulse" x="68" y="48" width="144" height="56" rx="16" fill="#176B53" stroke="#F4C35C" stroke-width="2"/><polyline points="116,76 132,90 164,60" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>')
        ],
        [
          ['Build your Weekly Streak & Gauntlet', '点亮七日连胜与每日挑战'],
          ['Unlock golden seals across all 8 daily games and export a collector PNG Brag Card.', '点亮全部 8 款每日金印，一键导出高清收藏级战报图！'],
          tutSvg(ac, '<polygon class="cl-tut-float" points="140,36 151,62 178,65 157,82 163,110 140,95 117,110 123,82 102,65 129,62" fill="#F4C35C" stroke="#8B4D06" stroke-width="1.5"/>')
        ]
      ],
      E10: [
        [
          ['Tailor your showrunner setup', '定制你的派对主持台'],
          ['Edit wheel slices, choose Cozy / Funny / Bold vibe levels, paste rosters, or seed a tournament bracket.', '自由编辑转盘选项、切换温馨/爆笑/高能氛围，或一键排定淘汰赛对阵！'],
          tutSvg(ac, '<rect x="44" y="30" width="192" height="90" rx="16" fill="#211834" stroke="#F4C35C" stroke-width="1.8"/><rect x="64" y="52" width="152" height="12" rx="6" fill="#F7F0E4"/><rect x="64" y="74" width="102" height="10" rx="5" fill="#F4C35C"/>')
        ],
        [
          ['Spin the 16-bulb velvet wheel', '转动16灯珠丝绒大转盘'],
          ['Hear velocity-synced brass peg ticks as twinkling marquee bulbs illuminate the winning slice.', '聆听随转速变化的黄铜拨片清响，16颗灯珠点亮命运结果！'],
          tutSvg(ac, '<circle class="cl-tut-pulse" cx="140" cy="80" r="44" fill="#321B4D" stroke="#F4C35C" stroke-width="4" stroke-dasharray="6 6"/><circle cx="140" cy="80" r="14" fill="#F4C35C"/><polygon points="131,20 149,20 140,36" fill="#F4C35C"/>')
        ],
        [
          ['Run big-screen brackets & scores', '大屏畅玩淘汰赛与计分板'],
          ['Glowing golden connectors trace champions across brackets while TV Mode boosts living-room readability.', '金色对阵连线直通总冠军，开启 TV 模式客厅远看也清晰！'],
          tutSvg(ac, '<rect x="52" y="34" width="66" height="82" rx="12" fill="#211834" stroke="#F4C35C" stroke-width="1.8"/><text x="85" y="84" text-anchor="middle" font-size="26" font-weight="800" fill="#FBE4A2">12</text><rect x="162" y="34" width="66" height="82" rx="12" fill="#211834" stroke="rgba(247,240,228,0.24)"/><text x="195" y="84" text-anchor="middle" font-size="26" font-weight="800" fill="#F7F0E4">10</text>')
        ],
        [
          ['Jump seamlessly to the next show', '无缝衔接下一场好戏'],
          ['Advance champions, flip the next prompt card, or launch right into tonight’s curated playlist.', '晋级冠军、翻开新题卡，或直接切入今夜精选三连局！'],
          tutSvg(ac, '<polygon class="cl-tut-float" points="140,36 151,62 178,65 157,82 163,110 140,95 117,110 123,82 102,65 129,62" fill="#F4C35C" stroke="#8B4D06" stroke-width="1.5"/>')
        ]
      ]
    };

    var chosen = sets[eng] || sets.E01;
    var out = [];
    for (var i = 0; i < chosen.length; i++) {
      out.push({
        title: t(chosen[i][0][0], chosen[i][0][1]),
        body: t(chosen[i][1][0], chosen[i][1][1]),
        svg: chosen[i][2]
      });
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     CouchLobby 7.0 — 13-Sound Procedural Web Audio Foley Rack (Zero Audio CDN)
     ------------------------------------------------------------------------ */
  var _muted = false;
  var _sfxVolume = 0.78;
  var _tensionAudio = true;
  var _audioCtx = null;
  var _noiseBuf = null;
  var _hasUserGesture = false;

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    var markGesture = function () {
      _hasUserGesture = true;
    };
    document.addEventListener('pointerdown', markGesture, { capture: true, passive: true });
    document.addEventListener('keydown', markGesture, { capture: true, passive: true });
    document.addEventListener('touchstart', markGesture, { capture: true, passive: true });
    document.addEventListener('click', markGesture, { capture: true, passive: true });
  }

  function hasAudioGesture() {
    if (_hasUserGesture) return true;
    try {
      if (global.navigator && global.navigator.userActivation) {
        if (global.navigator.userActivation.hasBeenActive || global.navigator.userActivation.isActive) {
          _hasUserGesture = true;
          return true;
        }
        return false;
      }
    } catch (e) {}
    return typeof document === 'undefined';
  }

  function rampGain(gainParam, target, durSec, now) {
    if (!gainParam || !_audioCtx) return;
    try {
      var t0 = typeof now === 'number' ? now : _audioCtx.currentTime;
      var cur = isFinite(gainParam.value) ? Math.max(0.0001, gainParam.value) : 0.0001;
      var dst = Math.max(0.0001, isFinite(target) ? target : 0.0001);
      gainParam.cancelScheduledValues(t0);
      gainParam.setValueAtTime(cur, t0);
      gainParam.linearRampToValueAtTime(dst, t0 + Math.max(0.005, durSec || 0.05));
    } catch (e) {}
  }

  function ensureSharedAudioCtx() {
    if (!hasAudioGesture()) return null;
    try {
      var Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return null;
      if (!_audioCtx) _audioCtx = new Ctx();
      if (_audioCtx.state === 'suspended') {
        _audioCtx.resume().catch(function () {});
      }
      return _audioCtx;
    } catch (e) {
      return null;
    }
  }

  function getNoiseBuffer(ctx) {
    if (!ctx) return null;
    if (_noiseBuf && _noiseBuf.sampleRate === (ctx.sampleRate || 44100)) return _noiseBuf;
    try {
      var sr = ctx.sampleRate || 44100;
      var len = Math.max(1024, Math.floor(sr * 1.0));
      var buf = ctx.createBuffer(1, len, sr);
      var data = buf.getChannelData(0);
      var b0 = 0, b1 = 0, b2 = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (white * 0.55 + (b0 + b1 + b2) * 1.2)));
      }
      _noiseBuf = buf;
      return _noiseBuf;
    } catch (e) {
      return null;
    }
  }

  function isMuted() {
    if (global.CL_STATE && typeof global.CL_STATE.muted === 'boolean') {
      return global.CL_STATE.muted;
    }
    return _muted;
  }

  function setMuted(val) {
    _muted = Boolean(val);
    if (global.CL_STATE) {
      global.CL_STATE.muted = _muted;
    }
    if (_bgmMaster && _audioCtx) {
      var target = _muted ? 0.0001 : (_bgmPlaying && bgmGetEnabled() ? bgmGetVolume() : 0.0001);
      rampGain(_bgmMaster.gain, target, 0.14);
    }
    if (typeof syncAmbienceState === 'function') syncAmbienceState();
  }

  function getSfxVolume() {
    if (global.CL_STATE && typeof global.CL_STATE.sfxVolume === 'number' && isFinite(global.CL_STATE.sfxVolume)) {
      return Math.max(0, Math.min(1, global.CL_STATE.sfxVolume));
    }
    return _sfxVolume;
  }

  function setSfxVolume(val) {
    var v = Number(val);
    if (!isFinite(v)) v = 0.78;
    _sfxVolume = Math.max(0, Math.min(1, v));
    if (global.CL_STATE) {
      global.CL_STATE.sfxVolume = _sfxVolume;
    }
  }

  function getTensionAudio() {
    if (global.CL_STATE && typeof global.CL_STATE.tensionAudio === 'boolean') {
      return global.CL_STATE.tensionAudio;
    }
    return _tensionAudio;
  }

  function setTensionAudio(val) {
    _tensionAudio = Boolean(val);
    if (global.CL_STATE) {
      global.CL_STATE.tensionAudio = _tensionAudio;
    }
  }

  function getAudioCtx() {
    if (isMuted() || getSfxVolume() <= 0.001) return null;
    return ensureSharedAudioCtx();
  }

  function playTone(opts) {
    var ctx = getAudioCtx();
    if (!ctx) return;
    try {
      var scale = getSfxVolume();
      var now = ctx.currentTime + (opts.delay || 0);
      var dur = opts.duration || 0.08;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(opts.freq || 440, now);
      if (opts.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + dur);
      }
      var vol = Math.max(0.0002, (opts.volume || 0.12) * scale);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + (opts.attack || 0.008));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = function () { try { osc.disconnect(); gain.disconnect(); } catch (e) {} };
      osc.start(now);
      osc.stop(now + dur + 0.015);
    } catch (e) {
      /* Ignore blocked autoplay or unavailable audio */
    }
  }

  function playNoise(opts) {
    var ctx = getAudioCtx();
    if (!ctx) return;
    try {
      var buf = getNoiseBuffer(ctx);
      if (!buf) return;
      var scale = getSfxVolume();
      var dur = opts.duration || 0.05;
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var filter = ctx.createBiquadFilter();
      filter.type = opts.filterType || 'bandpass';
      filter.frequency.value = opts.filterFreq || 1400;
      filter.Q.value = opts.filterQ || 1.4;
      var gain = ctx.createGain();
      var now = ctx.currentTime + (opts.delay || 0);
      var vol = Math.max(0.0002, (opts.volume || 0.12) * scale);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.onended = function () { try { src.disconnect(); filter.disconnect(); gain.disconnect(); } catch (e) {} };
      var maxOffset = Math.max(0, buf.duration - dur - 0.02);
      src.start(now, Math.random() * maxOffset, dur + 0.01);
    } catch (e) {
      /* Ignore noise synthesis errors */
    }
  }

  function pitchJitter() {
    return 0.965 + Math.random() * 0.07;
  }

  /* ------------------------------------------------------------------------
     CouchLobby 8.0 — Studio Web Audio BGM Engine (CL_ART.BGM)
     6 Distinct Rhythmic/Timbral Themes · Real 2-Bus 700ms Crossfade ·
     100ms Web Audio Lookahead Scheduler · Reusable Noise Buffer · Gesture-Safe
     ------------------------------------------------------------------------ */
  var BGM_THEMES = {
    parlor: {
      en: 'Velvet Parlor', zh: '丝绒客厅', bpm: 82, key: 'C maj9', cutoff: 1520,
      chords: [[60, 64, 67, 71, 74], [57, 60, 64, 67, 71], [62, 65, 69, 72, 76], [55, 59, 62, 65, 69, 76]],
      bass: [48, 45, 50, 43]
    },
    noir: {
      en: 'Noir Vibraphone', zh: '午夜颤音琴', bpm: 74, key: 'D min9', cutoff: 1120,
      chords: [[62, 65, 69, 72, 76], [55, 58, 62, 65, 69], [58, 62, 65, 69, 72], [57, 61, 64, 67, 70]],
      bass: [50, 43, 46, 45]
    },
    comedy: {
      en: 'Comedy Swing', zh: '喜剧轻摇摆', bpm: 102, key: 'F maj7', cutoff: 1780,
      chords: [[65, 69, 72, 76], [62, 65, 69, 72], [55, 58, 62, 65, 69], [60, 64, 67, 70, 74]],
      bass: [53, 50, 43, 48]
    },
    morning: {
      en: 'Morning Rhodes', zh: '晨光罗德琴', bpm: 78, key: 'G maj7', cutoff: 1680,
      chords: [[55, 59, 62, 66, 69], [52, 55, 59, 62, 66], [60, 64, 67, 71, 74], [62, 66, 69, 71, 74]],
      bass: [43, 40, 48, 50]
    },
    broadcast: {
      en: 'Broadcast Pulse', zh: '演播室律动', bpm: 112, key: 'E min9', cutoff: 2150,
      chords: [[52, 55, 59, 62, 66], [60, 64, 67, 71], [57, 60, 64, 67, 71], [59, 64, 66, 69, 71]],
      bass: [40, 48, 45, 47]
    },
    salon: {
      en: 'Salon Bossa', zh: '沙龙波萨', bpm: 88, key: 'A min9', cutoff: 1580,
      chords: [[57, 60, 64, 67, 71], [62, 66, 69, 72, 76], [55, 59, 62, 66, 69], [52, 56, 59, 62, 67]],
      bass: [45, 50, 43, 40]
    }
  };

  function resolveBgmKey(world) {
    var w = String(world || 'hub');
    if (w === 'noir-felt' || w === 'moonlit-village') return 'noir';
    if (w === 'comedy-club' || w === 'atelier-wood') return 'comedy';
    if (w === 'morning-paper' || w === 'letterpress-oak' || w === 'brass-studio') return 'morning';
    if (w === 'broadcast-neon') return 'broadcast';
    if (w === 'salon-felt' || w === 'heirloom-wood') return 'salon';
    return 'parlor';
  }

  function midiToHz(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  var _bgmEnabled = false;
  var _bgmVolume = 0.28;
  var _bgmWorld = 'hub';
  var _bgmPlaying = false;
  var _bgmTimer = null;
  var _bgmMaster = null;
  var _bgmDuckGain = null;
  var _bgmBuses = null;
  var _bgmActiveSlot = 0;
  var _bgmDuckTimer = null;
  var _bgmDanger = 0;
  var _bgmDangerTimer = null;
  var _ambienceEnabled = false;
  var _ambienceGain = null;
  var _ambienceSrc = null;
  var _ambienceFilter = null;
  var _ambienceCrackleTimer = null;
  var _ambienceRunning = false;

  function bgmGetEnabled() {
    if (global.CL_STATE && typeof global.CL_STATE.bgmEnabled === 'boolean') return global.CL_STATE.bgmEnabled;
    return _bgmEnabled;
  }

  function bgmGetVolume() {
    if (global.CL_STATE && typeof global.CL_STATE.bgmVolume === 'number' && isFinite(global.CL_STATE.bgmVolume)) {
      return Math.max(0, Math.min(1, global.CL_STATE.bgmVolume));
    }
    return _bgmVolume;
  }

  function ambienceGetEnabled() {
    if (global.CL_STATE && typeof global.CL_STATE.ambienceEnabled === 'boolean') return global.CL_STATE.ambienceEnabled;
    return _ambienceEnabled;
  }

  function rampFreq(freqParam, target, durSec, now) {
    if (!freqParam || !_audioCtx) return;
    try {
      var t0 = typeof now === 'number' ? now : _audioCtx.currentTime;
      var cur = isFinite(freqParam.value) ? Math.max(80, freqParam.value) : 1200;
      var dst = Math.max(80, Math.min(8000, isFinite(target) ? target : cur));
      freqParam.cancelScheduledValues(t0);
      freqParam.setValueAtTime(cur, t0);
      freqParam.linearRampToValueAtTime(dst, t0 + Math.max(0.02, durSec || 0.18));
    } catch (e) {}
  }

  function getWarmNoiseBuffer(ctx) {
    return getNoiseBuffer(ctx);
  }

  function stopAmbienceLoop() {
    if (_ambienceCrackleTimer) { clearInterval(_ambienceCrackleTimer); _ambienceCrackleTimer = null; }
    _ambienceRunning = false;
    if (_ambienceGain && _audioCtx) {
      rampGain(_ambienceGain.gain, 0.0001, 0.25);
    }
    if (_ambienceSrc) {
      try { _ambienceSrc.stop(); } catch (e) {}
      try { _ambienceSrc.disconnect(); } catch (e) {}
      _ambienceSrc = null;
    }
  }

  function syncAmbienceState() {
    var shouldPlay = ambienceGetEnabled() && !isMuted() && bgmGetVolume() > 0.001;
    if (!shouldPlay) {
      if (_ambienceGain && _audioCtx) rampGain(_ambienceGain.gain, 0.0001, 0.2);
      if (_ambienceCrackleTimer) { clearInterval(_ambienceCrackleTimer); _ambienceCrackleTimer = null; }
      return;
    }
    if (!hasAudioGesture()) return;
    var ctx = ensureSharedAudioCtx();
    if (!ctx) return;
    try {
      var buf = getWarmNoiseBuffer(ctx);
      if (!buf) return;
      if (!_ambienceFilter) {
        _ambienceFilter = ctx.createBiquadFilter();
        _ambienceFilter.type = 'bandpass';
        _ambienceFilter.frequency.value = 340;
        _ambienceFilter.Q.value = 0.55;
      }
      if (!_ambienceGain) {
        _ambienceGain = ctx.createGain();
        _ambienceGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        _ambienceFilter.connect(_ambienceGain);
        _ambienceGain.connect(ctx.destination);
      }
      if (!_ambienceSrc) {
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(_ambienceFilter);
        src.start(ctx.currentTime);
        _ambienceSrc = src;
      }
      var targetVol = Math.max(0.004, Math.min(0.055, bgmGetVolume() * 0.085));
      rampGain(_ambienceGain.gain, targetVol, 0.45);
      _ambienceRunning = true;
      if (!_ambienceCrackleTimer) {
        _ambienceCrackleTimer = setInterval(function () {
          if (!_ambienceRunning || !ambienceGetEnabled() || isMuted() || !_audioCtx || _audioCtx.state !== 'running') return;
          if (Math.random() > 0.36) return;
          var crackleVol = Math.max(0.0002, Math.min(0.018, bgmGetVolume() * (0.018 + Math.random() * 0.022)));
          scheduleBrush(_audioCtx, _ambienceGain, _audioCtx.currentTime + Math.random() * 0.08, 0.009 + Math.random() * 0.011, crackleVol, 2100 + Math.random() * 1900, 2.2);
        }, 380);
      }
    } catch (e) {}
  }

  function applyDangerToBus(level) {
    var clamped = Math.max(0, Math.min(1, Number(level) || 0));
    _bgmDanger = clamped;
    if (_bgmBuses && _audioCtx) {
      var activeBus = _bgmBuses[_bgmActiveSlot];
      if (activeBus && activeBus.filter) {
        var th = BGM_THEMES[activeBus.key] || BGM_THEMES.parlor;
        var baseCutoff = th.cutoff || 1520;
        var nextCutoff = Math.min(4800, baseCutoff + clamped * 2200);
        rampFreq(activeBus.filter.frequency, nextCutoff, 0.24);
      }
    }
    if (clamped <= 0.12) {
      if (_bgmDangerTimer) { clearInterval(_bgmDangerTimer); _bgmDangerTimer = null; }
      return;
    }
    if (!_bgmDangerTimer) {
      var schedulePulse = function () {
        if (_bgmDanger <= 0.12 || isMuted() || !getTensionAudio() || !_audioCtx || _audioCtx.state !== 'running') return;
        var amp = 0.035 + _bgmDanger * 0.085;
        playTone({ type: 'sine', freq: 86 + _bgmDanger * 16, endFreq: 42, duration: 0.11, volume: amp, attack: 0.008 });
        playTone({ type: 'sine', freq: 76 + _bgmDanger * 12, endFreq: 39, duration: 0.13, delay: 0.15, volume: amp * 0.72, attack: 0.01 });
      };
      var cadenceMs = Math.max(520, Math.round(980 - clamped * 380));
      _bgmDangerTimer = setInterval(schedulePulse, cadenceMs);
    }
  }

  function createThemeBus(ctx, initialKey, initialGain) {
    var th = BGM_THEMES[initialKey] || BGM_THEMES.parlor;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = th.cutoff || 1520;
    filter.Q.value = 0.65;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.0001, initialGain), ctx.currentTime);
    filter.connect(gain);
    gain.connect(_bgmMaster);
    return {
      key: initialKey,
      filter: filter,
      gain: gain,
      step: 0,
      nextTime: 0,
      active: false,
      fadeOutUntil: 0
    };
  }

  function ensureBgmGraph() {
    if (!hasAudioGesture()) return null;
    var ctx = ensureSharedAudioCtx();
    if (!ctx) return null;
    try {
      if (!_bgmMaster) {
        _bgmMaster = ctx.createGain();
        _bgmMaster.gain.setValueAtTime(0.0001, ctx.currentTime);
        _bgmDuckGain = ctx.createGain();
        _bgmDuckGain.gain.setValueAtTime(1.0, ctx.currentTime);
        _bgmMaster.connect(_bgmDuckGain);
        _bgmDuckGain.connect(ctx.destination);
        var k0 = resolveBgmKey(_bgmWorld);
        _bgmBuses = [
          createThemeBus(ctx, k0, 1.0),
          createThemeBus(ctx, k0, 0.0001)
        ];
        _bgmActiveSlot = 0;
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function scheduleVoice(ctx, dest, opts) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    var t0 = opts.time;
    var dur = Math.max(0.04, opts.dur || 0.4);
    var atk = Math.min(dur * 0.45, opts.attack || 0.025);
    var vol = Math.max(0.0002, opts.vol || 0.04);
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var lfo = null;
    var lfoDepth = null;
    var tremGain = null;
    if (opts.tremoloHz && opts.tremoloDepth) {
      tremGain = ctx.createGain();
      tremGain.gain.setValueAtTime(1.0, t0);
      lfo = ctx.createOscillator();
      lfoDepth = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(opts.tremoloHz, t0);
      lfoDepth.gain.setValueAtTime(Math.min(0.45, opts.tremoloDepth), t0);
      lfo.connect(lfoDepth);
      lfoDepth.connect(tremGain.gain);
      osc.connect(g);
      g.connect(tremGain);
      tremGain.connect(dest);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.04);
    } else {
      osc.connect(g);
      g.connect(dest);
    }

    osc.onended = function () {
      try {
        osc.disconnect();
        g.disconnect();
        if (tremGain) tremGain.disconnect();
        if (lfo) lfo.disconnect();
        if (lfoDepth) lfoDepth.disconnect();
      } catch (e) {}
    };
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  }

  function scheduleBrush(ctx, dest, time, dur, vol, freq, q) {
    var buf = getNoiseBuffer(ctx);
    if (!buf) return;
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(freq || 2600, time);
    flt.Q.setValueAtTime(q || 1.4, time);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol || 0.012), time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.onended = function () { try { src.disconnect(); flt.disconnect(); g.disconnect(); } catch (e) {} };
    var maxOff = Math.max(0, buf.duration - dur - 0.02);
    src.start(time, Math.random() * maxOff, dur + 0.01);
  }

  function scheduleThemeStep(ctx, bus, stepIdx, t0) {
    var key = bus.key;
    var theme = BGM_THEMES[key] || BGM_THEMES.parlor;
    var beatSec = 60 / theme.bpm;
    var eighthSec = beatSec * 0.5;
    var barIdx = Math.floor(stepIdx / 8) % theme.chords.length;
    var stepInBar = stepIdx % 8;
    var chord = theme.chords[barIdx];
    var bassRoot = theme.bass[barIdx];
    var dest = bus.filter;

    /* Swing offset for Comedy Swing on odd 8th-notes */
    var time = t0 + (key === 'comedy' && (stepInBar % 2 === 1) ? eighthSec * 0.24 : 0);

    if (key === 'parlor') {
      /* Velvet Parlor (82 BPM): warm Rhodes maj9 chords + gentle walking bass */
      if (stepInBar === 0 || stepInBar === 4) {
        var pDur = stepInBar === 0 ? beatSec * 2.1 : beatSec * 1.3;
        var pVol = stepInBar === 0 ? 0.056 : 0.028;
        for (var p = 0; p < chord.length; p++) {
          scheduleVoice(ctx, dest, {
            time: time + p * 0.016,
            freq: midiToHz(chord[p]),
            type: p % 2 === 0 ? 'sine' : 'triangle',
            dur: pDur,
            attack: 0.042,
            vol: pVol / Math.sqrt(chord.length)
          });
        }
      }
      if (stepInBar === 0 || stepInBar === 2 || stepInBar === 4 || stepInBar === 6) {
        var walkOffsets = [0, 4, 7, 5];
        var wOff = walkOffsets[stepInBar / 2] || 0;
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(bassRoot + wOff),
          type: 'sine',
          dur: beatSec * 0.78,
          attack: 0.015,
          vol: stepInBar === 0 ? 0.082 : 0.046
        });
      }
      if (stepInBar === 2 || stepInBar === 6) {
        scheduleBrush(ctx, dest, time, 0.036, 0.013, 2400, 1.2);
      }
    } else if (key === 'noir') {
      /* Noir Vibraphone (74 BPM): dark low-pass chords + 5 Hz LFO tremolo vibraphone pings */
      if (stepInBar === 0) {
        for (var n = 0; n < chord.length; n++) {
          scheduleVoice(ctx, dest, {
            time: time + n * 0.022,
            freq: midiToHz(chord[n]),
            type: 'sine',
            dur: beatSec * 3.4,
            attack: 0.08,
            vol: 0.042 / Math.sqrt(chord.length)
          });
        }
      }
      if (stepInBar === 1 || stepInBar === 4 || stepInBar === 6) {
        var pingNote = chord[(stepInBar + barIdx) % chord.length] + 12;
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(pingNote),
          type: 'sine',
          dur: beatSec * 1.45,
          attack: 0.008,
          vol: 0.032,
          tremoloHz: 5.0,
          tremoloDepth: 0.28
        });
      }
      if (stepInBar === 0 || stepInBar === 5) {
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(bassRoot + (stepInBar === 5 ? 7 : 0)),
          type: 'sine',
          dur: beatSec * 1.1,
          attack: 0.02,
          vol: stepInBar === 0 ? 0.085 : 0.045
        });
      }
      if (stepInBar === 2 || stepInBar === 6) {
        scheduleBrush(ctx, dest, time, 0.045, 0.011, 1850, 1.0);
      }
    } else if (key === 'comedy') {
      /* Comedy Swing (102 BPM): swung 8th-note ride/marimba comping + bouncy bass */
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        for (var c = 0; c < chord.length; c++) {
          scheduleVoice(ctx, dest, {
            time: time + c * 0.008,
            freq: midiToHz(chord[c] + (stepInBar === 3 ? 12 : 0)),
            type: 'triangle',
            dur: stepInBar === 0 ? beatSec * 0.72 : beatSec * 0.36,
            attack: 0.008,
            vol: (stepInBar === 0 ? 0.048 : 0.030) / Math.sqrt(chord.length)
          });
        }
      }
      if (stepInBar === 0 || stepInBar === 2 || stepInBar === 4 || stepInBar === 6) {
        var swingBass = [0, 7, 4, 9][stepInBar / 2] || 0;
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(bassRoot + swingBass),
          type: 'sine',
          dur: beatSec * 0.56,
          attack: 0.01,
          vol: stepInBar === 0 ? 0.080 : 0.052
        });
      }
      if (stepInBar === 0 || stepInBar === 2 || stepInBar === 3 || stepInBar === 4 || stepInBar === 6 || stepInBar === 7) {
        var rideVol = (stepInBar === 3 || stepInBar === 7) ? 0.010 : 0.015;
        scheduleBrush(ctx, dest, time, 0.028, rideVol, 4200, 1.8);
      }
    } else if (key === 'morning') {
      /* Morning Rhodes (78 BPM): sparse sunlit bell-Rhodes arpeggio + airy pad */
      if (stepInBar === 0) {
        for (var m = 0; m < Math.min(3, chord.length); m++) {
          scheduleVoice(ctx, dest, {
            time: time,
            freq: midiToHz(chord[m]),
            type: 'sine',
            dur: beatSec * 3.2,
            attack: 0.14,
            vol: 0.024
          });
        }
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(bassRoot),
          type: 'sine',
          dur: beatSec * 1.9,
          attack: 0.03,
          vol: 0.064
        });
      }
      if (stepInBar === 0 || stepInBar === 2 || stepInBar === 3 || stepInBar === 5 || stepInBar === 6) {
        var arpMap = { 0: 0, 2: 1, 3: 2, 5: 3, 6: 4 };
        var arpNote = chord[(arpMap[stepInBar] || 0) % chord.length] + (stepInBar >= 5 ? 12 : 0);
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(arpNote),
          type: 'triangle',
          dur: beatSec * 0.95,
          attack: 0.008,
          vol: 0.028
        });
      }
    } else if (key === 'broadcast') {
      /* Broadcast Pulse (112 BPM): crisp 8th-note arpeggiated synth pulse + game-show groove */
      var arpTone = chord[(stepInBar + barIdx) % chord.length] + (stepInBar % 4 === 3 ? 12 : 0);
      scheduleVoice(ctx, dest, {
        time: time,
        freq: midiToHz(arpTone),
        type: stepInBar % 2 === 0 ? 'sawtooth' : 'triangle',
        dur: eighthSec * 0.85,
        attack: 0.005,
        vol: stepInBar % 2 === 0 ? 0.022 : 0.015
      });
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 4 || stepInBar === 6) {
        var bJump = stepInBar === 6 ? 7 : (stepInBar === 3 ? 12 : 0);
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(bassRoot + bJump),
          type: 'triangle',
          dur: eighthSec * 1.25,
          attack: 0.006,
          vol: stepInBar === 0 ? 0.080 : 0.055
        });
      }
      if (stepInBar === 0 || stepInBar === 2 || stepInBar === 4 || stepInBar === 6 || stepInBar === 7) {
        scheduleBrush(ctx, dest, time, 0.022, stepInBar === 7 ? 0.011 : 0.016, 4800, 2.2);
      }
    } else {
      /* Salon Bossa (88 BPM): 3-2 clave syncopated plucked guitar chords + bossa bass */
      var claveHit = (barIdx % 2 === 0)
        ? (stepInBar === 0 || stepInBar === 3 || stepInBar === 6)
        : (stepInBar === 2 || stepInBar === 4);
      if (claveHit) {
        for (var s = 0; s < chord.length; s++) {
          scheduleVoice(ctx, dest, {
            time: time + s * 0.010,
            freq: midiToHz(chord[s]),
            type: 'triangle',
            dur: beatSec * 0.55,
            attack: 0.007,
            vol: 0.044 / Math.sqrt(chord.length)
          });
        }
      }
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 4 || stepInBar === 7) {
        var bossaOff = (stepInBar === 3 || stepInBar === 4) ? 7 : 0;
        scheduleVoice(ctx, dest, {
          time: time,
          freq: midiToHz(bassRoot + bossaOff),
          type: 'sine',
          dur: beatSec * 0.72,
          attack: 0.012,
          vol: (stepInBar === 0 || stepInBar === 4) ? 0.080 : 0.048
        });
      }
      if (stepInBar % 2 === 1) {
        scheduleBrush(ctx, dest, time, 0.028, 0.012, 3400, 1.5);
      }
    }
  }

  function bgmLookaheadTick() {
    if (!_bgmPlaying || !bgmGetEnabled() || isMuted()) return;
    if (!_audioCtx || !_bgmBuses || _audioCtx.state !== 'running') return;
    try {
      var now = _audioCtx.currentTime;
      var horizon = now + 0.25;
      for (var bi = 0; bi < _bgmBuses.length; bi++) {
        var bus = _bgmBuses[bi];
        if (!bus.active) continue;
        if (bus.fadeOutUntil > 0 && now >= bus.fadeOutUntil) {
          bus.active = false;
          continue;
        }
        var th = BGM_THEMES[bus.key] || BGM_THEMES.parlor;
        var eighthSec = (60 / th.bpm) * 0.5;
        if (bus.nextTime < now - 0.15) bus.nextTime = now + 0.02;
        var guard = 0;
        while (bus.nextTime < horizon && guard < 12) {
          scheduleThemeStep(_audioCtx, bus, bus.step, bus.nextTime);
          bus.step++;
          bus.nextTime += eighthSec;
          guard++;
        }
      }
    } catch (e) { /* safe no-op */ }
  }

  function startLookaheadLoop() {
    if (_bgmTimer) { clearInterval(_bgmTimer); _bgmTimer = null; }
    if (!_bgmPlaying) return;
    bgmLookaheadTick();
    _bgmTimer = setInterval(bgmLookaheadTick, 100);
  }

  var BGM = {
    isRunning: function () {
      return Boolean(_audioCtx && _audioCtx.state === 'running' && _bgmPlaying && bgmGetEnabled() && !isMuted());
    },
    getEnabled: bgmGetEnabled,
    setEnabled: function (val) {
      _bgmEnabled = Boolean(val);
      if (global.CL_STATE) global.CL_STATE.bgmEnabled = _bgmEnabled;
      if (_bgmEnabled) {
        if (hasAudioGesture()) BGM.start();
      } else {
        BGM.stop();
      }
    },
    getVolume: bgmGetVolume,
    setVolume: function (val) {
      var v = Number(val);
      if (!isFinite(v)) v = 0.28;
      _bgmVolume = Math.max(0, Math.min(1, v));
      if (global.CL_STATE) global.CL_STATE.bgmVolume = _bgmVolume;
      if (_bgmMaster && _audioCtx) {
        rampGain(_bgmMaster.gain, isMuted() ? 0.0001 : (_bgmPlaying ? _bgmVolume : 0.0001), 0.12);
      }
      syncAmbienceState();
    },
    isAmbienceEnabled: ambienceGetEnabled,
    setAmbienceEnabled: function (val) {
      _ambienceEnabled = Boolean(val);
      if (global.CL_STATE) global.CL_STATE.ambienceEnabled = _ambienceEnabled;
      if (_ambienceEnabled) {
        syncAmbienceState();
      } else {
        stopAmbienceLoop();
      }
    },
    setDanger: function (level) {
      applyDangerToBus(level);
    },
    getTrackMeta: function (world) {
      var th = BGM_THEMES[resolveBgmKey(world || _bgmWorld)] || BGM_THEMES.parlor;
      return { en: th.en, zh: th.zh, bpm: th.bpm, key: th.key };
    },
    setWorld: function (world) {
      var next = String(world || 'hub');
      var nextKey = resolveBgmKey(next);
      _bgmWorld = next;
      if (_bgmPlaying && _audioCtx && _bgmBuses) {
        var oldBus = _bgmBuses[_bgmActiveSlot];
        if (oldBus.key !== nextKey) {
          var now = _audioCtx.currentTime;
          rampGain(oldBus.gain, 0.0001, 0.70, now);
          oldBus.fadeOutUntil = now + 0.74;

          _bgmActiveSlot = 1 - _bgmActiveSlot;
          var newBus = _bgmBuses[_bgmActiveSlot];
          var th = BGM_THEMES[nextKey] || BGM_THEMES.parlor;
          newBus.key = nextKey;
          newBus.filter.frequency.setValueAtTime(th.cutoff || 1520, now);
          newBus.step = 0;
          newBus.nextTime = now + 0.03;
          newBus.active = true;
          newBus.fadeOutUntil = 0;
          newBus.gain.gain.cancelScheduledValues(now);
          newBus.gain.gain.setValueAtTime(0.0001, now);
          newBus.gain.gain.linearRampToValueAtTime(1.0, now + 0.70);
          bgmLookaheadTick();
        }
      }
    },
    start: function () {
      _bgmEnabled = true;
      if (global.CL_STATE) global.CL_STATE.bgmEnabled = true;
      if (!hasAudioGesture()) return false;
      var ctx = ensureBgmGraph();
      if (!ctx || !_bgmBuses) return false;
      var now = ctx.currentTime;
      var wantKey = resolveBgmKey(_bgmWorld);
      var activeBus = _bgmBuses[_bgmActiveSlot];
      var otherBus = _bgmBuses[1 - _bgmActiveSlot];
      if (!_bgmPlaying) {
        var th = BGM_THEMES[wantKey] || BGM_THEMES.parlor;
        activeBus.key = wantKey;
        activeBus.filter.frequency.setValueAtTime(th.cutoff || 1520, now);
        activeBus.step = 0;
        activeBus.nextTime = now + 0.03;
        activeBus.active = true;
        activeBus.fadeOutUntil = 0;
        rampGain(activeBus.gain, 1.0, 0.05, now);
        otherBus.active = false;
        rampGain(otherBus.gain, 0.0001, 0.05, now);
        _bgmPlaying = true;
      }
      if (_bgmMaster) {
        rampGain(_bgmMaster.gain, isMuted() ? 0.0001 : bgmGetVolume(), 0.45, now);
      }
      startLookaheadLoop();
      return true;
    },
    stop: function () {
      _bgmPlaying = false;
      if (_bgmTimer) { clearInterval(_bgmTimer); _bgmTimer = null; }
      if (_bgmDuckTimer) { clearTimeout(_bgmDuckTimer); _bgmDuckTimer = null; }
      if (_bgmBuses) {
        _bgmBuses[0].active = false;
        _bgmBuses[1].active = false;
      }
      if (_bgmDangerTimer) { clearInterval(_bgmDangerTimer); _bgmDangerTimer = null; }
      if (_bgmMaster && _audioCtx) {
        rampGain(_bgmMaster.gain, 0.0001, 0.25);
      }
    },
    duck: function (ms) {
      var durMs = Math.max(120, Number(ms) || 320);
      if (!_bgmPlaying || !_bgmDuckGain || !_audioCtx || isMuted()) return;
      var now = _audioCtx.currentTime;
      rampGain(_bgmDuckGain.gain, 0.32, 0.04, now);
      if (_bgmDuckTimer) clearTimeout(_bgmDuckTimer);
      _bgmDuckTimer = setTimeout(function () {
        if (_bgmDuckGain && _audioCtx && _bgmPlaying && !isMuted()) {
          rampGain(_bgmDuckGain.gain, 1.0, 0.28);
        }
      }, durMs);
    }
  };

  var SFX = {
    isMuted: isMuted,
    setMuted: setMuted,
    getSfxVolume: getSfxVolume,
    setSfxVolume: setSfxVolume,
    getTensionAudio: getTensionAudio,
    setTensionAudio: setTensionAudio,
    tap: function () { var j = pitchJitter(); playTone({ type: 'triangle', freq: 540 * j, endFreq: 240 * j, duration: 0.045, volume: 0.11 }); },
    press: function () {
      var j = pitchJitter();
      playTone({ type: 'sine', freq: 210 * j, endFreq: 95 * j, duration: 0.048, volume: 0.13, attack: 0.004 });
      playTone({ type: 'triangle', freq: 720 * j, endFreq: 380 * j, duration: 0.024, delay: 0.006, volume: 0.07 });
    },
    flip: function () {
      var j = pitchJitter();
      playTone({ type: 'sine', freq: 330 * j, endFreq: 620 * j, duration: 0.075, volume: 0.10 });
      playTone({ type: 'triangle', freq: 660 * j, endFreq: 440 * j, duration: 0.05, delay: 0.04, volume: 0.06 });
    },
    waxCrack: function () {
      BGM.duck(320);
      playNoise({ duration: 0.065, filterType: 'highpass', filterFreq: 1850, filterQ: 0.9, volume: 0.15, decay: 0.32 });
      playNoise({ duration: 0.045, delay: 0.032, filterType: 'bandpass', filterFreq: 950, filterQ: 1.6, volume: 0.12, decay: 0.40 });
      playTone({ type: 'triangle', freq: 290, endFreq: 118, duration: 0.07, delay: 0.012, volume: 0.10 });
    },
    cardSlap: function () {
      BGM.duck(240);
      var j = pitchJitter();
      playNoise({ duration: 0.052, filterType: 'bandpass', filterFreq: 1650 * j, filterQ: 1.1, volume: 0.16, decay: 0.28 });
      playTone({ type: 'sine', freq: 165 * j, endFreq: 72 * j, duration: 0.055, delay: 0.005, volume: 0.13, attack: 0.003 });
    },
    diceRattle: function () {
      var hits = [0, 0.048, 0.098, 0.156, 0.22];
      var freqs = [1180, 920, 1340, 860, 1080];
      for (var i = 0; i < hits.length; i++) {
        playTone({ type: 'triangle', freq: freqs[i], endFreq: freqs[i] * 0.55, duration: 0.026, delay: hits[i], volume: 0.09, attack: 0.002 });
        playNoise({ duration: 0.025, delay: hits[i], filterType: 'bandpass', filterFreq: 2100 + i * 180, filterQ: 2.2, volume: 0.08, decay: 0.35 });
      }
    },
    tick: function () { var j = pitchJitter(); playTone({ type: 'triangle', freq: 960 * j, endFreq: 660 * j, duration: 0.028, volume: 0.08 }); },
    pegTick: function (velNorm) {
      var v = (typeof velNorm === 'number' && isFinite(velNorm)) ? Math.max(0, Math.min(1, velNorm)) : 0.5;
      var j = pitchJitter();
      var baseFreq = (760 + v * 760) * j;
      var endFreq = (300 + v * 480) * j;
      var dur = 0.042 - v * 0.020;
      var vol = 0.085 + (1 - v) * 0.055;
      playTone({ type: 'triangle', freq: baseFreq, endFreq: endFreq, duration: dur, volume: vol, attack: 0.002 });
      playNoise({ duration: 0.018 + (1 - v) * 0.012, filterType: 'bandpass', filterFreq: 1400 + v * 1500, filterQ: 1.8, volume: 0.055 + (1 - v) * 0.03 });
    },
    hostChatter: function (mood) {
      var m = String(mood || 'idle');
      var presets = {
        idle:      { notes: [340, 392, 360], dur: 0.062, gap: 0.068, vol: 0.07 },
        hype:      { notes: [460, 560, 680, 620, 740], dur: 0.056, gap: 0.058, vol: 0.085 },
        suspense:  { notes: [260, 248, 276], dur: 0.074, gap: 0.095, vol: 0.072 },
        roast:     { notes: [320, 290, 250, 280], dur: 0.066, gap: 0.074, vol: 0.076 },
        shock:     { notes: [520, 780, 410, 660], dur: 0.055, gap: 0.060, vol: 0.085 },
        celebrate: { notes: [523, 659, 784, 659, 1046], dur: 0.060, gap: 0.062, vol: 0.086 }
      };
      var pr = presets[m] || presets.idle;
      BGM.duck(280);
      for (var i = 0; i < pr.notes.length; i++) {
        var f = pr.notes[i] * pitchJitter();
        var d = i * pr.gap;
        var bend = (m === 'roast' || m === 'suspense') ? 0.88 : 1.09;
        playTone({ type: 'triangle', freq: f, endFreq: f * bend, duration: pr.dur, delay: d, volume: pr.vol, attack: 0.008 });
        playTone({ type: 'sine', freq: f * 1.5, endFreq: f * 1.5 * bend, duration: pr.dur * 0.78, delay: d, volume: pr.vol * 0.32, attack: 0.008 });
      }
    },
    reactPop: function (emoji) {
      var e = String(emoji || '');
      var j = pitchJitter();
      if (e === '🔥') {
        playNoise({ duration: 0.08, filterType: 'bandpass', filterFreq: 980 * j, filterQ: 1.0, volume: 0.11 });
        playTone({ type: 'triangle', freq: 380 * j, endFreq: 760 * j, duration: 0.08, volume: 0.09 });
      } else if (e === '😂') {
        playTone({ type: 'triangle', freq: 580 * j, endFreq: 860 * j, duration: 0.05, delay: 0, volume: 0.09 });
        playTone({ type: 'triangle', freq: 640 * j, endFreq: 940 * j, duration: 0.05, delay: 0.055, volume: 0.09 });
      } else if (e === '🤯') {
        playTone({ type: 'sawtooth', freq: 240 * j, endFreq: 880 * j, duration: 0.12, volume: 0.08 });
        playNoise({ duration: 0.09, delay: 0.06, filterType: 'highpass', filterFreq: 1800, volume: 0.10 });
      } else if (e === '👏') {
        playNoise({ duration: 0.038, delay: 0, filterType: 'bandpass', filterFreq: 1650 * j, filterQ: 1.2, volume: 0.12 });
        playNoise({ duration: 0.042, delay: 0.075, filterType: 'bandpass', filterFreq: 1850 * j, filterQ: 1.2, volume: 0.11 });
      } else if (e === '🍅') {
        playTone({ type: 'sine', freq: 220 * j, endFreq: 68 * j, duration: 0.09, volume: 0.14 });
        playNoise({ duration: 0.07, delay: 0.015, filterType: 'lowpass', filterFreq: 860, volume: 0.12 });
      } else if (e === '🎉') {
        playTone({ type: 'triangle', freq: 523.25 * j, duration: 0.08, delay: 0, volume: 0.09 });
        playTone({ type: 'triangle', freq: 783.99 * j, duration: 0.10, delay: 0.045, volume: 0.09 });
        playTone({ type: 'triangle', freq: 1046.5 * j, duration: 0.14, delay: 0.09, volume: 0.09 });
      } else {
        SFX.tap();
      }
    },
    soundboard: function (clip) {
      var c = String(clip || '').toLowerCase();
      if (!_SOUNDBOARD_SET[c]) return false;
      BGM.duck(640);
      if (c === 'rimshot') {
        /* Ba-dum-tss! */
        playTone({ type: 'triangle', freq: 185, endFreq: 95, duration: 0.09, delay: 0, volume: 0.17, attack: 0.003 });
        playNoise({ duration: 0.06, delay: 0, filterType: 'bandpass', filterFreq: 1200, filterQ: 1.2, volume: 0.13 });
        playTone({ type: 'sine', freq: 142, endFreq: 68, duration: 0.11, delay: 0.14, volume: 0.18, attack: 0.003 });
        playNoise({ duration: 0.34, delay: 0.28, filterType: 'highpass', filterFreq: 4200, filterQ: 0.9, volume: 0.12 });
      } else if (c === 'crickets') {
        var cDelays = [0, 0.26, 0.54];
        for (var ci = 0; ci < cDelays.length; ci++) {
          for (var pulse = 0; pulse < 3; pulse++) {
            playTone({ type: 'sine', freq: 4120, endFreq: 4320, duration: 0.036, delay: cDelays[ci] + pulse * 0.045, volume: 0.055, attack: 0.006 });
          }
        }
      } else if (c === 'gavel') {
        playTone({ type: 'sine', freq: 196, endFreq: 64, duration: 0.11, delay: 0, volume: 0.22, attack: 0.002 });
        playNoise({ duration: 0.045, delay: 0, filterType: 'bandpass', filterFreq: 760, filterQ: 1.8, volume: 0.17 });
        playTone({ type: 'sine', freq: 186, endFreq: 58, duration: 0.14, delay: 0.20, volume: 0.24, attack: 0.002 });
        playNoise({ duration: 0.055, delay: 0.20, filterType: 'bandpass', filterFreq: 680, filterQ: 1.8, volume: 0.18 });
      } else if (c === 'gasp') {
        playNoise({ duration: 0.22, delay: 0, filterType: 'bandpass', filterFreq: 780, filterQ: 1.1, volume: 0.11 });
        playNoise({ duration: 0.18, delay: 0.08, filterType: 'bandpass', filterFreq: 1480, filterQ: 1.2, volume: 0.13 });
        playTone({ type: 'triangle', freq: 370, endFreq: 587, duration: 0.22, delay: 0.02, volume: 0.09, attack: 0.02 });
        playTone({ type: 'sine', freq: 392, endFreq: 622, duration: 0.22, delay: 0.04, volume: 0.06, attack: 0.02 });
      } else if (c === 'airhorn') {
        var hits = [0, 0.17, 0.34];
        var chord = [349.23, 440.0, 523.25];
        for (var hi = 0; hi < hits.length; hi++) {
          var dur = hi === 2 ? 0.36 : 0.12;
          for (var ch = 0; ch < chord.length; ch++) {
            playTone({ type: 'sawtooth', freq: chord[ch], endFreq: chord[ch] * 0.985, duration: dur, delay: hits[hi], volume: 0.068, attack: 0.006 });
          }
        }
      } else if (c === 'tada') {
        playTone({ type: 'triangle', freq: 523.25, duration: 0.12, delay: 0, volume: 0.12, attack: 0.005 });
        playTone({ type: 'triangle', freq: 659.25, duration: 0.14, delay: 0.09, volume: 0.12, attack: 0.005 });
        playTone({ type: 'sawtooth', freq: 783.99, duration: 0.42, delay: 0.18, volume: 0.075, attack: 0.01 });
        playTone({ type: 'triangle', freq: 1046.5, duration: 0.46, delay: 0.18, volume: 0.12, attack: 0.01 });
        playTone({ type: 'sine', freq: 1318.5, duration: 0.48, delay: 0.22, volume: 0.08, attack: 0.015 });
      }
      return true;
    },
    tileFlip: function () {
      var j = pitchJitter();
      playNoise({ duration: 0.026, filterType: 'bandpass', filterFreq: 1950 * j, filterQ: 1.9, volume: 0.11 });
      playTone({ type: 'triangle', freq: 520 * j, endFreq: 210 * j, duration: 0.032, delay: 0.002, volume: 0.085, attack: 0.002 });
    },
    clashStrike: function () {
      BGM.duck(280);
      playNoise({ duration: 0.11, filterType: 'bandpass', filterFreq: 2800, filterQ: 1.1, volume: 0.14 });
      playTone({ type: 'sawtooth', freq: 210, endFreq: 148, duration: 0.16, volume: 0.10, attack: 0.004 });
      playTone({ type: 'triangle', freq: 296, endFreq: 196, duration: 0.16, delay: 0.02, volume: 0.09, attack: 0.004 });
    },
    owlGavel: function () {
      BGM.duck(360);
      playTone({ type: 'sine', freq: 184, endFreq: 56, duration: 0.13, delay: 0, volume: 0.24, attack: 0.002 });
      playNoise({ duration: 0.048, delay: 0, filterType: 'bandpass', filterFreq: 720, filterQ: 1.9, volume: 0.17 });
      playTone({ type: 'sine', freq: 172, endFreq: 52, duration: 0.15, delay: 0.18, volume: 0.22, attack: 0.002 });
      playNoise({ duration: 0.052, delay: 0.18, filterType: 'bandpass', filterFreq: 660, filterQ: 1.9, volume: 0.16 });
      playTone({ type: 'sine', freq: 880, duration: 0.22, delay: 0.20, volume: 0.04, attack: 0.01 });
    },
    herdCheer: function () {
      BGM.duck(460);
      var notes = [349.23, 440.0, 523.25, 698.46, 880.0];
      for (var i = 0; i < notes.length; i++) {
        playTone({ type: i % 2 === 0 ? 'triangle' : 'sine', freq: notes[i], duration: 0.34, delay: i * 0.055, volume: 0.095, attack: 0.012 });
      }
    },
    blackSheep: function () {
      BGM.duck(480);
      var wah = [392.0, 349.23, 293.66, 246.94];
      for (var i = 0; i < wah.length; i++) {
        var last = i === wah.length - 1;
        playTone({ type: 'sawtooth', freq: wah[i], endFreq: last ? wah[i] * 0.86 : wah[i] * 0.96, duration: last ? 0.34 : 0.13, delay: i * 0.125, volume: 0.068, attack: 0.015 });
        playTone({ type: 'triangle', freq: wah[i] * 0.5, endFreq: last ? wah[i] * 0.43 : wah[i] * 0.48, duration: last ? 0.34 : 0.13, delay: i * 0.125, volume: 0.065, attack: 0.015 });
      }
    },
    heartbeat: function () {
      if (!getTensionAudio()) return;
      playTone({ type: 'sine', freq: 96, endFreq: 48, duration: 0.12, volume: 0.18, attack: 0.01 });
      playTone({ type: 'sine', freq: 86, endFreq: 44, duration: 0.15, delay: 0.18, volume: 0.14, attack: 0.012 });
    },
    spin: function () {
      var freqs = [440, 540, 660, 820];
      for (var i = 0; i < freqs.length; i++) {
        playTone({ type: 'triangle', freq: freqs[i], endFreq: freqs[i] * 0.72, duration: 0.038, delay: i * 0.055, volume: 0.08 });
      }
    },
    buzz: function () {
      BGM.duck(320);
      playTone({ type: 'sawtooth', freq: 220, endFreq: 196, duration: 0.24, volume: 0.09 });
      playTone({ type: 'triangle', freq: 330, endFreq: 294, duration: 0.24, volume: 0.09 });
    },
    buzzer: function () {
      BGM.duck(360);
      playTone({ type: 'sawtooth', freq: 440, endFreq: 415, duration: 0.18, volume: 0.09, attack: 0.004 });
      playTone({ type: 'triangle', freq: 659.25, endFreq: 622.25, duration: 0.22, volume: 0.11, attack: 0.004 });
      playTone({ type: 'sine', freq: 220, endFreq: 196, duration: 0.24, volume: 0.12, attack: 0.004 });
    },
    correct: function () {
      playTone({ type: 'triangle', freq: 587.33, duration: 0.11, volume: 0.12 });
      playTone({ type: 'triangle', freq: 880, duration: 0.18, delay: 0.075, volume: 0.13 });
    },
    wrong: function () {
      playTone({ type: 'triangle', freq: 245, endFreq: 195, duration: 0.12, volume: 0.11 });
      playTone({ type: 'sine', freq: 185, endFreq: 132, duration: 0.16, delay: 0.09, volume: 0.12 });
    },
    stamp: function () {
      BGM.duck(300);
      playTone({ type: 'sine', freq: 148, endFreq: 52, duration: 0.11, volume: 0.20, attack: 0.003 });
      playNoise({ duration: 0.055, filterType: 'lowpass', filterFreq: 920, volume: 0.15, decay: 0.35 });
    },
    win: function () {
      BGM.duck(460);
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        playTone({ type: 'triangle', freq: notes[i], duration: 0.18, delay: i * 0.075, volume: 0.12 });
      }
    },
    fanfare: function () {
      BGM.duck(640);
      var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < notes.length; i++) {
        playTone({ type: 'triangle', freq: notes[i], duration: i === 4 ? 0.36 : 0.16, delay: i * 0.08, volume: 0.12 });
      }
      playTone({ type: 'sine', freq: 783.99, duration: 0.38, delay: 0.32, volume: 0.09 });
    },
    haptic: function (pattern) {
      if (isMuted()) return false;
      try {
        if (global.navigator && typeof global.navigator.vibrate === 'function') {
          return Boolean(global.navigator.vibrate(pattern !== undefined ? pattern : 14));
        }
      } catch (e) {}
      return false;
    },
    drumroll: function () {
      BGM.duck(580);
      var hits = 14;
      for (var i = 0; i < hits; i++) {
        var frac = i / (hits - 1);
        var delay = frac * 0.48 - Math.sin(frac * Math.PI) * 0.025;
        var vol = 0.032 + frac * 0.075;
        playNoise({ duration: 0.036, delay: Math.max(0, delay), filterType: 'bandpass', filterFreq: 380 + frac * 620, filterQ: 1.5, volume: vol });
        if (i % 2 === 0) {
          playTone({ type: 'sine', freq: 92 + frac * 54, endFreq: 58 + frac * 22, duration: 0.065, delay: Math.max(0, delay), volume: vol * 0.85, attack: 0.005 });
        }
      }
      playTone({ type: 'triangle', freq: 146.83, endFreq: 220, duration: 0.14, delay: 0.45, volume: 0.11, attack: 0.01 });
    },
    curtain: function () {
      BGM.duck(460);
      playNoise({ duration: 0.24, delay: 0, filterType: 'bandpass', filterFreq: 420, filterQ: 0.8, volume: 0.09 });
      playNoise({ duration: 0.26, delay: 0.09, filterType: 'bandpass', filterFreq: 1180, filterQ: 0.9, volume: 0.10 });
      playNoise({ duration: 0.22, delay: 0.19, filterType: 'lowpass', filterFreq: 560, filterQ: 0.7, volume: 0.07 });
      playTone({ type: 'triangle', freq: 392.0, duration: 0.34, delay: 0.14, volume: 0.08, attack: 0.02 });
      playTone({ type: 'sine', freq: 587.33, duration: 0.38, delay: 0.19, volume: 0.07, attack: 0.02 });
    },
    cardSnap: function () {
      var j = pitchJitter();
      playNoise({ duration: 0.038, filterType: 'bandpass', filterFreq: 2450 * j, filterQ: 1.35, volume: 0.14 });
      playTone({ type: 'triangle', freq: 620 * j, endFreq: 190 * j, duration: 0.032, delay: 0.004, volume: 0.09, attack: 0.002 });
    },
    woodDrop: function () {
      var j = pitchJitter();
      playTone({ type: 'sine', freq: 195 * j, endFreq: 76 * j, duration: 0.072, delay: 0, volume: 0.17, attack: 0.003 });
      playNoise({ duration: 0.028, delay: 0, filterType: 'bandpass', filterFreq: 680 * j, filterQ: 1.8, volume: 0.11 });
      playTone({ type: 'triangle', freq: 270 * j, endFreq: 120 * j, duration: 0.044, delay: 0.068, volume: 0.09, attack: 0.002 });
      playNoise({ duration: 0.018, delay: 0.118, filterType: 'bandpass', filterFreq: 980 * j, filterQ: 2.0, volume: 0.06 });
    },
    crowdCheer: function () {
      BGM.duck(780);
      var waves = [0, 0.09, 0.19, 0.32, 0.46];
      for (var i = 0; i < waves.length; i++) {
        playNoise({ duration: 0.34, delay: waves[i], filterType: 'bandpass', filterFreq: 1250 + i * 240, filterQ: 0.75, volume: 0.075 - Math.abs(i - 2) * 0.014 });
      }
      var chord = [523.25, 659.25, 783.99, 1046.5];
      for (var j = 0; j < chord.length; j++) {
        playTone({ type: j % 2 === 0 ? 'triangle' : 'sine', freq: chord[j], duration: 0.56, delay: 0.06 + j * 0.045, volume: 0.085, attack: 0.02 });
      }
    },
    error: function () { playTone({ type: 'triangle', freq: 205, endFreq: 132, duration: 0.14, volume: 0.11 }); }
  };

  /* ------------------------------------------------------------------------
     CouchLobby 8.0 — Variant-Accurate Universal House Rules Schema
     Routes by slug / engineConfig.variant FIRST, then engine fallback!
     ------------------------------------------------------------------------ */
  function getHouseRuleSchema(game) {
    var g = game || {};
    var slug = g.slug ? String(g.slug) : '';
    var variant = (g.engineConfig && g.engineConfig.variant) ? String(g.engineConfig.variant) : '';
    var eng = g.engine || 'E01';

    /* Specific slug / variant schemas */
    if (slug === 'agent-grid' || variant === 'spy_grid_25') {
      return [
        { key: 'aiHints', labelEn: 'AI Spymaster Hints', labelZh: 'AI 队长提示', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'turnClock', labelEn: 'Turn Clock', labelZh: '回合倒计时', options: [{ val: 'off', en: 'Off', zh: '不限时' }, { val: 90, en: '90s', zh: '90秒' }, { val: 120, en: '120s', zh: '120秒' }], defaultVal: 'off' }
      ];
    }
    if (slug === 'anagram-blitz' || variant === 'anagram_race') {
      return [
        { key: 'gridSize', labelEn: 'Word Grid Size', labelZh: '词阵尺寸', options: [{ val: 4, en: '4×4', zh: '4×4' }, { val: 5, en: '5×5', zh: '5×5' }], defaultVal: 4 },
        { key: 'timer', labelEn: 'Round Clock', labelZh: '拼词限时', options: [{ val: 90, en: '90s', zh: '90秒' }, { val: 120, en: '120s', zh: '120秒' }], defaultVal: 90 }
      ];
    }
    if (slug === 'night-village' || variant === 'micro_mafia') {
      return [
        { key: 'centerPeek', labelEn: 'Center Cards', labelZh: '中央暗牌', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'holdToPeek', labelEn: 'Hold Seal Peek', labelZh: '按住偷看', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true }
      ];
    }
    if (slug === 'word-mole' || variant === 'word_pair' || eng === 'E01') {
      return [
        { key: 'imposters', labelEn: 'Hidden Moles', labelZh: '隐藏卧底数', options: [{ val: '1', en: '1', zh: '1名' }, { val: '2', en: '2', zh: '2名' }, { val: 'surprise', en: 'Surprise', zh: '随机' }], defaultVal: '1' },
        { key: 'showCategory', labelEn: 'Topic Hint', labelZh: '词条分类', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'holdToPeek', labelEn: 'Hold Seal Peek', labelZh: '按住偷看', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true }
      ];
    }
    if (slug === 'last-card' || variant === 'color_match') {
      return [
        { key: 'stacking', labelEn: 'Draw Stacking', labelZh: '功能牌叠加', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'callLastCard', labelEn: 'Call Last Card', labelZh: '喊最后一张', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'startCards', labelEn: 'Starting Hand', labelZh: '起始手牌', options: [{ val: 5, en: '5', zh: '5张' }, { val: 7, en: '7', zh: '7张' }, { val: 10, en: '10', zh: '10张' }], defaultVal: 7 }
      ];
    }
    if (slug === 'liar-dice-table' || variant === 'liar_dice') {
      return [
        { key: 'wildOnes', labelEn: 'Wild 1s', labelZh: '1点作百搭', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'startDice', labelEn: 'Starting Dice', labelZh: '起始骰数', options: [{ val: 4, en: '4 Dice', zh: '4颗' }, { val: 5, en: '5 Dice', zh: '5颗' }], defaultVal: 5 }
      ];
    }
    if (slug === 'relay-trivia' || variant === 'board_trivia') {
      return [
        { key: 'quizMode', labelEn: 'Format', labelZh: '赛制模式', options: [{ val: 'showdown', en: 'Showdown', zh: '演播室抢答' }, { val: 'board', en: '4×4 Grid', zh: '4×4积分板' }], defaultVal: 'showdown' },
        { key: 'readFirst', labelEn: 'Read First', labelZh: '先读题', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'speedBonus', labelEn: 'Speed Bonus', labelZh: '极速加分', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true }
      ];
    }
    if (slug === 'word-bomb' || variant === 'syllable_bomb') {
      return [
        { key: 'fusePace', labelEn: 'Fuse Pace', labelZh: '引信节奏', options: [{ val: 'normal', en: 'Normal', zh: '标准' }, { val: 'fast', en: 'Fast', zh: '极速' }], defaultVal: 'normal' },
        { key: 'hearts', labelEn: 'Lives', labelZh: '生命值', options: [{ val: 2, en: '2 Hearts', zh: '2颗心' }, { val: 3, en: '3 Hearts', zh: '3颗心' }], defaultVal: 3 }
      ];
    }
    if (slug.indexOf('daily-') === 0 || eng === 'E09') {
      return [
        { key: 'preStartCurtain', labelEn: 'Ritual Curtain', labelZh: '开局幕布', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: false }
      ];
    }
    if (slug === 'four-drop' || slug === 'flip-grid' || eng === 'E08') {
      return [
        { key: 'mode', labelEn: 'Opponent', labelZh: '对战模式', options: [{ val: 'bot', en: 'vs Bot', zh: '挑战人机' }, { val: 'pvp', en: '2P Table', zh: '双人同屏' }], defaultVal: 'bot' },
        { key: 'aiSkill', labelEn: 'Bot Skill', labelZh: '人机难度', options: [{ val: 'easy', en: 'Easy', zh: '休闲' }, { val: 'tactical', en: 'Tactical', zh: '战术' }], defaultVal: 'tactical' }
      ];
    }
    if (eng === 'E02') {
      return [
        { key: 'rounds', labelEn: 'Rounds', labelZh: '回合数', options: [{ val: 3, en: '3', zh: '3局' }, { val: 5, en: '5', zh: '5局' }, { val: 7, en: '7', zh: '7局' }], defaultVal: 3 },
        { key: 'timer', labelEn: 'Write Timer', labelZh: '作答限时', options: [{ val: 30, en: '30s', zh: '30秒' }, { val: 45, en: '45s', zh: '45秒' }, { val: 60, en: '60s', zh: '60秒' }], defaultVal: 45 }
      ];
    }
    if (eng === 'E03') {
      return [
        { key: 'timer', labelEn: 'Sketch Timer', labelZh: '绘画限时', options: [{ val: 45, en: '45s', zh: '45秒' }, { val: 60, en: '60s', zh: '60秒' }, { val: 90, en: '90s', zh: '90秒' }], defaultVal: 60 },
        { key: 'difficulty', labelEn: 'Prompt Deck', labelZh: '词库难度', options: [{ val: 'easy', en: 'Cozy', zh: '轻松' }, { val: 'standard', en: 'Standard', zh: '标准' }, { val: 'tricky', en: 'Tricky', zh: '进阶' }], defaultVal: 'standard' }
      ];
    }
    if (eng === 'E04') {
      return [
        { key: 'coopMode', labelEn: 'Table Mode', labelZh: '玩法模式', options: [{ val: true, en: 'Co-op', zh: '合作' }, { val: false, en: '2 Teams', zh: '双队' }], defaultVal: true },
        { key: 'rounds', labelEn: 'Rounds', labelZh: '回合数', options: [{ val: 5, en: '5', zh: '5局' }, { val: 8, en: '8', zh: '8局' }], defaultVal: 5 }
      ];
    }
    if (eng === 'E05') {
      return [
        { key: 'readFirst', labelEn: 'Read First', labelZh: '先读题', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'speedBonus', labelEn: 'Speed Bonus', labelZh: '极速加分', options: [{ val: true, en: 'On', zh: '开启' }, { val: false, en: 'Off', zh: '关闭' }], defaultVal: true },
        { key: 'questions', labelEn: 'Questions', labelZh: '题目数', options: [{ val: 5, en: '5', zh: '5题' }, { val: 10, en: '10', zh: '10题' }, { val: 15, en: '15', zh: '15题' }], defaultVal: 10 }
      ];
    }
    if (eng === 'E06') {
      return [
        { key: 'timer', labelEn: 'Round Clock', labelZh: '回合限时', options: [{ val: 60, en: '60s', zh: '60秒' }, { val: 90, en: '90s', zh: '90秒' }, { val: 120, en: '120s', zh: '120秒' }], defaultVal: 90 }
      ];
    }
    if (eng === 'E07') {
      return [
        { key: 'rounds', labelEn: 'Match Length', labelZh: '赛程长度', options: [{ val: 3, en: 'Quick', zh: '速局' }, { val: 5, en: 'Classic', zh: '经典' }], defaultVal: 3 }
      ];
    }
    return [
      { key: 'spice', labelEn: 'Vibe Level', labelZh: '派对氛围', options: [{ val: 'cozy', en: 'Cozy', zh: '温馨' }, { val: 'funny', en: 'Funny', zh: '爆笑' }, { val: 'bold', en: 'Bold', zh: '高能' }], defaultVal: 'funny' }
    ];
  }

  function getDefaultHouseRules(game) {
    var schema = getHouseRuleSchema(game);
    var out = {};
    for (var i = 0; i < schema.length; i++) {
      out[schema[i].key] = schema[i].defaultVal;
    }
    return out;
  }

  var _owlSvgSeq = 0;
  function hostMascotSvg(mood, opts) {
    var m = String(mood || 'idle');
    var valid = { idle: 1, hype: 1, suspense: 1, roast: 1, shock: 1, celebrate: 1 };
    if (!valid[m]) m = 'idle';
    var o = opts || {};
    var sz = Math.max(28, Math.min(240, parseInt(o.size, 10) || 72));
    var uid = 'clOwl' + (++_owlSvgSeq);
    var extraCls = o.className ? (' ' + escAttr(o.className)) : '';
    var title = escAttr(o.title || 'Barnaby the Brass Owl');

    var wingL = m === 'hype' || m === 'celebrate'
      ? 'M18,48 Q4,34 11,22 Q20,30 25,44 Z'
      : (m === 'shock' ? 'M19,50 Q6,42 10,30 Q21,36 25,48 Z' : 'M21,49 Q11,57 18,70 Q26,64 28,51 Z');
    var wingR = m === 'hype' || m === 'celebrate'
      ? 'M70,48 Q84,34 77,22 Q68,30 63,44 Z'
      : (m === 'shock' ? 'M69,50 Q82,42 78,30 Q67,36 63,48 Z' : 'M67,49 Q77,57 70,70 Q62,64 60,51 Z');

    var eyesInner = '';
    if (m === 'celebrate') {
      eyesInner =
        '<path d="M29,39 Q34,32 39,39" fill="none" stroke="#1B1226" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M49,39 Q54,32 59,39" fill="none" stroke="#1B1226" stroke-width="3" stroke-linecap="round"/>';
    } else if (m === 'roast') {
      eyesInner =
        '<ellipse cx="34" cy="39" rx="5.5" ry="3.2" fill="#FFFDF7" stroke="#1B1226" stroke-width="2"/>' +
        '<circle cx="36" cy="39" r="2.2" fill="#1B1226"/>' +
        '<ellipse cx="54" cy="39" rx="5.5" ry="3.2" fill="#FFFDF7" stroke="#1B1226" stroke-width="2"/>' +
        '<circle cx="56" cy="39" r="2.2" fill="#1B1226"/>' +
        '<line x1="27" y1="32" x2="40" y2="34" stroke="#1B1226" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line x1="48" y1="31" x2="61" y2="28" stroke="#1B1226" stroke-width="2.4" stroke-linecap="round"/>';
    } else if (m === 'suspense') {
      eyesInner =
        '<ellipse cx="34" cy="39" rx="6" ry="3.6" fill="#FFFDF7" stroke="#1B1226" stroke-width="2"/>' +
        '<circle cx="34" cy="39" r="2.4" fill="#1B1226"/>' +
        '<ellipse cx="54" cy="39" rx="6" ry="3.6" fill="#FFFDF7" stroke="#1B1226" stroke-width="2"/>' +
        '<circle cx="54" cy="39" r="2.4" fill="#1B1226"/>' +
        '<line x1="26" y1="31" x2="41" y2="35" stroke="#1B1226" stroke-width="2.5" stroke-linecap="round"/>' +
        '<line x1="62" y1="31" x2="47" y2="35" stroke="#1B1226" stroke-width="2.5" stroke-linecap="round"/>';
    } else if (m === 'shock') {
      eyesInner =
        '<circle cx="34" cy="38" r="6.8" fill="#FFFDF7" stroke="#1B1226" stroke-width="2.2"/>' +
        '<circle cx="34" cy="38" r="2.1" fill="#1B1226"/>' +
        '<circle cx="54" cy="38" r="6.8" fill="#FFFDF7" stroke="#1B1226" stroke-width="2.2"/>' +
        '<circle cx="54" cy="38" r="2.1" fill="#1B1226"/>';
    } else if (m === 'hype') {
      eyesInner =
        '<circle cx="34" cy="38" r="6.4" fill="#FFFDF7" stroke="#1B1226" stroke-width="2.1"/>' +
        '<circle cx="34" cy="38" r="3.4" fill="#C87A14"/>' +
        '<circle cx="34" cy="38" r="2" fill="#1B1226"/>' +
        '<circle cx="32.2" cy="36" r="1.4" fill="#FFFFFF"/>' +
        '<circle cx="54" cy="38" r="6.4" fill="#FFFDF7" stroke="#1B1226" stroke-width="2.1"/>' +
        '<circle cx="54" cy="38" r="3.4" fill="#C87A14"/>' +
        '<circle cx="54" cy="38" r="2" fill="#1B1226"/>' +
        '<circle cx="52.2" cy="36" r="1.4" fill="#FFFFFF"/>';
    } else {
      eyesInner =
        '<circle cx="34" cy="38" r="6" fill="#FFFDF7" stroke="#1B1226" stroke-width="2"/>' +
        '<circle cx="34.5" cy="38" r="2.9" fill="#1B1226"/>' +
        '<circle cx="32.8" cy="36.2" r="1.2" fill="#FFFFFF"/>' +
        '<circle cx="54" cy="38" r="6" fill="#FFFDF7" stroke="#1B1226" stroke-width="2"/>' +
        '<circle cx="54.5" cy="38" r="2.9" fill="#1B1226"/>' +
        '<circle cx="52.8" cy="36.2" r="1.2" fill="#FFFFFF"/>';
    }

    var monocle = m === 'shock'
      ? '<g class="cl-owl-monocle"><path d="M63,40 Q70,51 64,61" fill="none" stroke="#F4C35C" stroke-width="1.3"/><circle cx="62" cy="63" r="8.5" fill="rgba(255,253,245,0.22)" stroke="#1B1226" stroke-width="2.2"/></g>'
      : '<g class="cl-owl-monocle"><circle cx="54" cy="38" r="9.4" fill="rgba(255,253,245,0.14)" stroke="#1B1226" stroke-width="2.2"/><path d="M63.4,39 Q68,51 62,62" fill="none" stroke="#F4C35C" stroke-width="1.25"/></g>';

    var hat = m === 'celebrate'
      ? '<g transform="translate(44,12) rotate(-11)"><polygon points="-14,6 -9,-6 0,-1 9,-6 14,6" fill="#F9D77F" stroke="#7A4C08" stroke-width="1.5" stroke-linejoin="round"/></g>'
      : '';

    return (
      '<svg class="cl-owl-svg cl-owl--' + m + extraCls + '" viewBox="0 0 88 88" width="' + sz + '" height="' + sz + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + title + '">' +
        '<defs>' +
          '<linearGradient id="' + uid + 'Body" x1="18%" y1="8%" x2="84%" y2="94%">' +
            '<stop offset="0%" stop-color="#FFE69A"/>' +
            '<stop offset="48%" stop-color="#E6B244"/>' +
            '<stop offset="100%" stop-color="#9E6514"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + uid + 'Belly" cx="50%" cy="35%" r="65%">' +
            '<stop offset="0%" stop-color="#FFF7DE"/>' +
            '<stop offset="100%" stop-color="#E5C072"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<g class="cl-owl-wings">' +
          '<path class="cl-owl-wing cl-owl-wing--l" d="' + wingL + '" fill="#B87A18" stroke="#1B1226" stroke-width="2" stroke-linejoin="round"/>' +
          '<path class="cl-owl-wing cl-owl-wing--r" d="' + wingR + '" fill="#B87A18" stroke="#1B1226" stroke-width="2" stroke-linejoin="round"/>' +
        '</g>' +
        '<polygon points="26,27 21,11 36,21" fill="url(#' + uid + 'Body)" stroke="#1B1226" stroke-width="2" stroke-linejoin="round"/>' +
        '<polygon points="62,27 67,11 52,21" fill="url(#' + uid + 'Body)" stroke="#1B1226" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="44" cy="49" rx="26" ry="30" fill="url(#' + uid + 'Body)" stroke="#1B1226" stroke-width="2.2"/>' +
        '<ellipse cx="44" cy="60" rx="16.5" ry="15.5" fill="url(#' + uid + 'Belly)" fill-opacity="0.92"/>' +
        '<path d="M36,59 Q40,62 44,59 Q48,62 52,59" fill="none" stroke="#B88228" stroke-width="1.3" stroke-linecap="round"/>' +
        '<path d="M38,65 Q41,68 44,65 Q47,68 50,65" fill="none" stroke="#B88228" stroke-width="1.3" stroke-linecap="round"/>' +
        '<ellipse cx="34" cy="38" rx="10.5" ry="10.5" fill="#FBE5A4" fill-opacity="0.65"/>' +
        '<ellipse cx="54" cy="38" rx="10.5" ry="10.5" fill="#FBE5A4" fill-opacity="0.65"/>' +
        '<g class="cl-owl-eye">' + eyesInner + '</g>' +
        '<polygon points="44,41 39,47 44,52 49,47" fill="#C97416" stroke="#1B1226" stroke-width="1.8" stroke-linejoin="round"/>' +
        monocle +
        '<g class="cl-owl-bowtie">' +
          '<polygon points="44,57 32,51 32,63" fill="#A82127" stroke="#1B1226" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<polygon points="44,57 56,51 56,63" fill="#A82127" stroke="#1B1226" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<circle cx="44" cy="57" r="3.4" fill="#D43A40" stroke="#1B1226" stroke-width="1.4"/>' +
        '</g>' +
        '<path d="M31,77 L34,82 M36,77 L36,83 M52,77 L52,83 M57,77 L54,82" stroke="#1B1226" stroke-width="2.4" stroke-linecap="round"/>' +
        hat +
      '</svg>'
    );
  }

  var SOUNDBOARD_CLIPS = [
    { id: 'rimshot',  emoji: '🥁', labelEn: 'Rimshot',  labelZh: '包袱响', stampEn: 'BA-DUM-TSS!',   stampZh: '包袱响亮！' },
    { id: 'crickets', emoji: '🦗', labelEn: 'Crickets', labelZh: '冷场了', stampEn: '…CRICKETS…',    stampZh: '乌鸦飞过…' },
    { id: 'gavel',    emoji: '⚖️', labelEn: 'Gavel',    labelZh: '拍案',   stampEn: 'OVERRULED!',    stampZh: '本庭驳回！' },
    { id: 'gasp',     emoji: '😱', labelEn: 'Gasp',     labelZh: '惊呼',   stampEn: 'OH NO!',        stampZh: '大事不妙！' },
    { id: 'airhorn',  emoji: '📣', labelEn: 'Airhorn',  labelZh: '号角',   stampEn: 'LEGENDARY!',    stampZh: '全场沸腾！' },
    { id: 'tada',     emoji: '🎺', labelEn: 'Ta-Da!',   labelZh: '亮相',   stampEn: 'TA-DA!',        stampZh: '闪亮登场！' }
  ];

  var _SOUNDBOARD_SET = { rimshot: 1, crickets: 1, gavel: 1, gasp: 1, airhorn: 1, tada: 1 };

  var SOUNDBOARD = {
    CLIPS: SOUNDBOARD_CLIPS.slice(),
    play: function (clip) {
      return SFX.soundboard(clip);
    }
  };

  /* ------------------------------------------------------------------------
     CouchLobby 12.0 — 1080x1350 THE COUCHLOBBY GAZETTE Collector Poster
     ------------------------------------------------------------------------ */
  function wrapCanvasLines(ctx, text, maxW, maxLines) {
    var raw = String(text || '').trim();
    if (!raw) return [];
    var limit = maxLines && maxLines > 0 ? maxLines : 99;
    var words = raw.split(/\s+/);
    var lines = [];
    var cur = '';
    var truncated = false;

    function pushTruncated(lineStr) {
      var chars = Array.from(lineStr);
      while (chars.length > 0 && ctx.measureText(chars.join('') + '…').width > maxW) {
        chars.pop();
      }
      return (chars.join('').replace(/[\s,;:—-]+$/, '') || lineStr.slice(0, 1)) + '…';
    }

    function pushLongToken(tok) {
      var chars = Array.from(tok);
      for (var c = 0; c < chars.length; c++) {
        var ch = chars[c];
        if (!cur && ch === ' ') continue;
        var next = cur + ch;
        if (ctx.measureText(next).width <= maxW || !cur) {
          cur = next;
        } else {
          if (lines.length >= limit - 1) {
            cur = pushTruncated(cur);
            truncated = true;
            return false;
          }
          lines.push(cur.replace(/\s+$/, ''));
          cur = ch === ' ' ? '' : ch;
        }
      }
      return true;
    }

    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w) continue;
      var candidate = cur ? (cur + ' ' + w) : w;
      if (ctx.measureText(candidate).width <= maxW) {
        cur = candidate;
      } else if (!cur) {
        if (!pushLongToken(w)) break;
      } else if (ctx.measureText(w).width > maxW || /[\u4e00-\u9fff]/.test(w)) {
        if (!pushLongToken(' ' + w)) break;
      } else {
        if (lines.length >= limit - 1) {
          cur = pushTruncated(cur);
          truncated = true;
          break;
        }
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    var out = lines.slice(0, limit);
    out._truncated = truncated || lines.length > limit;
    return out;
  }

  function fitCanvasHeadline(ctx, text, maxW, maxLines, sizes, fontSuffix) {
    var list = sizes || [60, 48, 40, 34];
    var bestLines = [];
    var bestSize = list[list.length - 1];
    for (var i = 0; i < list.length; i++) {
      var sz = list[i];
      ctx.font = '700 ' + sz + 'px ' + fontSuffix;
      var wrapped = wrapCanvasLines(ctx, text, maxW, maxLines);
      bestLines = wrapped;
      bestSize = sz;
      if (!wrapped._truncated) break;
    }
    return { size: bestSize, lines: bestLines };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCornerStar(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.28, cy - r * 0.28);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx + r * 0.28, cy + r * 0.28);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.28, cy + r * 0.28);
    ctx.lineTo(cx - r, cy);
    ctx.lineTo(cx - r * 0.28, cy - r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGazetteOwlCrest(ctx, cx, cy, r, gold, ink) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = gold;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    /* Ears */
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(-r * 0.48, -r * 0.42);
    ctx.lineTo(-r * 0.62, -r * 0.88);
    ctx.lineTo(-r * 0.18, -r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r * 0.48, -r * 0.42);
    ctx.lineTo(r * 0.62, -r * 0.88);
    ctx.lineTo(r * 0.18, -r * 0.56);
    ctx.closePath();
    ctx.fill();
    /* Owl head disc */
    ctx.fillStyle = '#FFF7DE';
    ctx.beginPath();
    ctx.arc(0, -r * 0.04, r * 0.66, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    /* Eyes & monocle */
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.10, r * 0.13, 0, Math.PI * 2);
    ctx.arc(r * 0.24, -r * 0.10, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.arc(r * 0.24, -r * 0.10, r * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    /* Beak + tiny crimson bowtie */
    ctx.fillStyle = '#C97416';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.14, r * 0.18);
    ctx.lineTo(0, r * 0.30);
    ctx.lineTo(r * 0.14, r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#A82127';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.48);
    ctx.lineTo(-r * 0.28, r * 0.34);
    ctx.lineTo(-r * 0.28, r * 0.62);
    ctx.closePath();
    ctx.moveTo(0, r * 0.48);
    ctx.lineTo(r * 0.28, r * 0.34);
    ctx.lineTo(r * 0.28, r * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function scoreForSeat(scores, i, player) {
    var key = Array.isArray(scores) ? i : typeof player === 'string' ? player : player.name;
    var value = scores && scores[key];
    return Number.isFinite(value) ? value : (Number.isFinite(player.score) ? player.score : 0);
  }

  function dailyResult(o, zh) {
    if (o.engine !== 'E09' && !(o.world === 'morning-paper' && Number.isFinite(o.dailyCount))) return null;
    function clock(n) {
      return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
    }
    var rows = [];
    if (Number.isFinite(o.seconds)) rows.push([zh ? '通关用时' : 'Solve time', clock(o.seconds)]);
    if (Number.isFinite(o.parSec)) rows.push([zh ? '标准用时' : 'Par time', clock(o.parSec)]);
    if (Number.isFinite(o.score)) rows.push([zh ? '得分' : 'Points', String(o.score)]);
    if (Number.isFinite(o.dailyCount)) rows.push([zh ? '今日完成' : 'Solved today', o.dailyCount + '/8']);
    if (Number.isFinite(o.mistakes)) rows.push([zh ? '失误' : 'Mistakes', String(o.mistakes)]);
    return rows;
  }

  function downloadBragCard(opts) {
    var o = opts || {};
    var isZh = (o.lang || getLang()) === 'zh';
    var isPaper = o.world === 'morning-paper' || o.theme === 'paper';
    var filename = 'couchlobby-gazette-' + String(o.gameName || 'edition').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';

    try {
      if (typeof document === 'undefined') return { ok: false, filename: filename };
      var W = 1080;
      var H = 1350;
      var canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext('2d');
      if (!ctx) return { ok: false, filename: filename };

      /* Background: Cotton Newsprint (paper/morning-paper) vs Midnight Velvet Special Edition */
      if (isPaper) {
        var pg = ctx.createLinearGradient(0, 0, 0, H);
        pg.addColorStop(0, '#FBF7EE');
        pg.addColorStop(0.55, '#F5EDDC');
        pg.addColorStop(1, '#EADEC6');
        ctx.fillStyle = pg;
        ctx.fillRect(0, 0, W, H);
      } else {
        var bg = ctx.createRadialGradient(W * 0.5, H * 0.16, 40, W * 0.5, H * 0.52, H * 0.85);
        bg.addColorStop(0, '#2B1B46');
        bg.addColorStop(0.56, '#150E24');
        bg.addColorStop(1, '#0A0612');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }

      var ink = isPaper ? '#1B1410' : '#FAF5EC';
      var muted = isPaper ? '#5A4D43' : 'rgba(250,245,236,0.74)';
      var gold = isPaper ? '#9E6B12' : '#F4C35C';
      var stampCol = isPaper ? '#9E1F24' : '#E04D52';
      var ruleCol = isPaper ? 'rgba(27,20,16,0.28)' : 'rgba(244,195,92,0.34)';
      var panelBg = isPaper ? 'rgba(27,20,16,0.04)' : 'rgba(250,245,236,0.055)';
      var dispFont = '"Fraunces", "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", Georgia, serif';
      var bodyFont = '"Plus Jakarta Sans", "PingFang SC", "Noto Sans SC", "Microsoft YaHei UI", "Segoe UI", sans-serif';
      var monoFont = '"Cascadia Mono", Consolas, monospace';

      /* Subtle cotton grain dots for newsprint tactility */
      ctx.save();
      ctx.fillStyle = isPaper ? 'rgba(90,70,40,0.032)' : 'rgba(244,195,92,0.025)';
      for (var gy = 48; gy < H; gy += 36) {
        for (var gx = ((gy * 7) % 36) + 24; gx < W; gx += 44) {
          ctx.fillRect(gx, gy, 2, 2);
        }
      }
      ctx.restore();

      /* Outer broadsheet border frame */
      ctx.strokeStyle = isPaper ? '#2A201A' : gold;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(42, 42, W - 84, H - 84);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(54, 54, W - 108, H - 108);

      /* Top Newspaper Ear-Boxes + Center Barnaby Crest */
      var dObj = new Date();
      var issueNum = String(dObj.getFullYear()) +
        String(dObj.getMonth() + 1).padStart(2, '0') +
        String(dObj.getDate()).padStart(2, '0');
      var earY = 74;
      var earH = 54;
      ctx.fillStyle = panelBg;
      drawRoundedRect(ctx, 78, earY, 196, earH, 6);
      ctx.fill();
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      drawRoundedRect(ctx, W - 274, earY, 196, earH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = ink;
      ctx.font = '700 17px ' + monoFont;
      ctx.fillText(isZh ? '2026 创刊' : 'EST. 2026', 176, earY + 24);
      ctx.fillStyle = muted;
      ctx.font = '600 14px ' + bodyFont;
      ctx.fillText(!dailyResult(o, isZh) && o.roomCode ? (isZh ? ('房间 ' + String(o.roomCode).toUpperCase()) : ('ROOM ' + String(o.roomCode).toUpperCase())) : (isZh ? '典藏版' : 'COLLECTOR PRINT'), 176, earY + 44);

      ctx.fillStyle = ink;
      ctx.font = '700 16px ' + monoFont;
      ctx.fillText(isZh ? ('第 ' + issueNum + ' 期') : ('ISSUE № ' + issueNum), W - 176, earY + 24);
      ctx.fillStyle = muted;
      ctx.font = '600 14px ' + bodyFont;
      ctx.fillText(isZh ? (isPaper ? '晨光纸本' : '午夜特刊') : (isPaper ? 'MORNING STOCK' : 'VELVET EDITION'), W - 176, earY + 44);

      drawGazetteOwlCrest(ctx, W / 2, earY + 27, 26, '#F4C35C', '#1B1226');

      /* Monumental Masthead between double horizontal rules */
      ctx.strokeStyle = isPaper ? '#1B1410' : gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(78, 148);
      ctx.lineTo(W - 78, 148);
      ctx.stroke();

      ctx.fillStyle = ink;
      ctx.font = '900 ' + (isZh ? 58 : 50) + 'px ' + dispFont;
      // Check the current pass at export time for both regular wins and night summaries.
      var crest = global.CL_V10 && typeof global.CL_V10.hostCrest === 'function' ? global.CL_V10.hostCrest() : '';
      ctx.fillText((crest ? crest + ' ' : '') + (isZh ? '客厅沙龙号外' : 'THE COUCHLOBBY GAZETTE'), W / 2, 208, W-156);

      ctx.fillStyle = gold;
      ctx.font = '700 18px ' + bodyFont;
      var gameTitle = String(o.gameName || 'CouchLobby').toUpperCase();
      ctx.fillText(gameTitle + (o.subtitle ? ('  ·  ' + String(o.subtitle).toUpperCase()) : ''), W / 2, 238);

      ctx.strokeStyle = isPaper ? '#1B1410' : gold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(78, 254);
      ctx.lineTo(W - 78, 254);
      ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(78, 261);
      ctx.lineTo(W - 78, 261);
      ctx.stroke();

      /* Monumental Front-Page Headline */
      ctx.fillStyle = ink;
      var fittedHead = fitCanvasHeadline(
        ctx,
        o.headline || (isZh ? '本场大获全胜！' : 'Table Victory!'),
        W - 440,
        2,
        [64, 52, 42, 36],
        dispFont
      );
      ctx.font = '800 ' + fittedHead.size + 'px ' + dispFont;
      var headLines = fittedHead.lines;
      var headStep = Math.round(fittedHead.size * 1.16);
      var hy = headLines.length === 1 ? 344 : 322;
      for (var hl = 0; hl < headLines.length; hl++) {
        ctx.fillText(headLines[hl], (W - 236) / 2, hy, W - 440);
        hy += headStep;
      }

      var daily = dailyResult(o, isZh);
      var hasNight = Boolean(o.nightSummary && Array.isArray(o.nightSummary.standings) && o.nightSummary.standings.length > 0);
      var dailyGridLines = [];
      if (Array.isArray(o.dailyGrid) && o.dailyGrid.length > 0) {
        dailyGridLines = o.dailyGrid.map(function (row) { return String(row || ''); }).filter(Boolean);
      } else if (typeof o.dailyGrid === 'string' && o.dailyGrid.trim().length > 0) {
        dailyGridLines = o.dailyGrid.trim().split(/\r?\n/);
      } else if (o.emojiGrid && String(o.emojiGrid).trim().length > 0) {
        dailyGridLines = String(o.emojiGrid).trim().split(/\r?\n/);
      }
      var hasDailyCount = (typeof o.dailyCount === 'number' && isFinite(o.dailyCount) && o.dailyCount >= 0);

      /* Horizontal divider below headline (plus optional GRAND NIGHT SPECIAL EDITION banner) */
      var bodyTop = Math.max(408, hy + 14);
      if (hasNight) {
        ctx.fillStyle = isPaper ? '#9E1F24' : '#F4C35C';
        drawRoundedRect(ctx, 118, bodyTop - 6, W - 236, 44, 8);
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = isPaper ? '#FFFDF8' : '#181123';
        ctx.font = '800 19px ' + monoFont;
        var nsTitle = String((isZh ? o.nightSummary.titleZh : o.nightSummary.titleEn) || (isZh ? '三幕盛典' : '3-ACT PLAYBILL')).toUpperCase().slice(0, 26);
        ctx.fillText(
          isZh
            ? ('★ 今夜三幕盛典特刊 · ' + nsTitle + ' ★')
            : ('★ GRAND NIGHT SPECIAL EDITION · ' + nsTitle + ' ★'),
          W / 2,
          bodyTop + 23
        );
        bodyTop += 48;
      }
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(78, bodyTop);
      ctx.lineTo(W - 78, bodyTop);
      ctx.stroke();

      /* Vertical Column Divider */
      var colGap = 40;
      var leftX = 78;
      var leftW = 446;
      var rightX = leftX + leftW + colGap;
      var rightW = W - 78 - rightX;
      var bodyBottom = 1142;

      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leftX + leftW + colGap / 2, bodyTop + 18);
      ctx.lineTo(leftX + leftW + colGap / 2, bodyBottom);
      ctx.stroke();

      /* ---------------- LEFT COLUMN: Hero Stat + Ribbon + Grid/Quote ---------------- */
      var lxCenter = leftX + leftW / 2;
      var statBoxY = bodyTop + 34;
      ctx.fillStyle = panelBg;
      drawRoundedRect(ctx, leftX, statBoxY, leftW, 212, 16);
      ctx.fill();
      ctx.strokeStyle = isPaper ? '#2A201A' : gold;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = gold;
      ctx.font = '800 84px ' + dispFont;
      ctx.fillText(String(o.statValue != null ? o.statValue : '★'), lxCenter, statBoxY + 106);

      ctx.fillStyle = muted;
      ctx.font = '700 20px ' + bodyFont;
      ctx.fillText(String(o.statLabel || (isZh ? '本场高光成绩' : 'MATCH HIGHLIGHT')).toUpperCase(), lxCenter, statBoxY + 150);

      /* Sculpted Award Ribbon */
      var awardTxt = String(o.awardTitle || (hasNight && o.nightSummary.mvp ? ((isZh ? '夜场 MVP · ' : 'NIGHT MVP · ') + o.nightSummary.mvp.name) : (isZh ? '客厅焦点 MVP' : 'Parlor MVP')));
      var ribY = statBoxY + 184;
      ctx.fillStyle = isPaper ? '#9E1F24' : '#F4C35C';
      drawRoundedRect(ctx, lxCenter - 196, ribY, 392, 48, 24);
      ctx.fill();
      ctx.fillStyle = isPaper ? '#FFFDF8' : '#181123';
      ctx.font = '700 21px ' + dispFont;
      ctx.fillText('★  ' + awardTxt.slice(0, 24) + '  ★', lxCenter, ribY + 32);

      /* Grid / Highlights / Editorial Quote Box */
      var lowerLeftY = ribY + 78;
      var lowerLeftH = bodyBottom - lowerLeftY - 10;
      ctx.fillStyle = panelBg;
      drawRoundedRect(ctx, leftX, lowerLeftY, leftW, lowerLeftH, 16);
      ctx.fill();
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      var hasGrid = dailyGridLines.length > 0;
      if (hasGrid || hasDailyCount) {
        ctx.fillStyle = muted;
        ctx.font = '700 17px ' + monoFont;
        ctx.fillText(isZh ? '战局轨迹' : 'BOARD DISPATCH', lxCenter, lowerLeftY + 36);
        var reserveStampH = hasDailyCount ? 64 : 18;
        if (hasGrid) {
          var gridLines = dailyGridLines.slice(0, 6);
          var availH = Math.max(80, lowerLeftH - 70 - reserveStampH);
          var gLineH = Math.min(54, Math.floor(availH / Math.max(1, gridLines.length)));
          var gStartY = lowerLeftY + 74 + Math.floor((availH - (gridLines.length - 1) * gLineH) / 2);
          ctx.fillStyle = ink;
          ctx.font = '600 32px "Segoe UI Emoji", "Apple Color Emoji", monospace';
          for (var gl = 0; gl < gridLines.length; gl++) {
            ctx.fillText(gridLines[gl], lxCenter, gStartY + gl * gLineH);
          }
        }
        if (hasDailyCount) {
          var dc = Math.max(0, Math.min(8, Math.floor(o.dailyCount)));
          var barY = lowerLeftY + lowerLeftH - 56;
          ctx.fillStyle = isPaper ? '#1B1410' : '#F4C35C';
          drawRoundedRect(ctx, leftX + 26, barY, leftW - 52, 40, 8);
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = isPaper ? '#FBF7EE' : '#181123';
          ctx.font = '800 18px ' + monoFont;
          ctx.fillText(
            isZh ? (dc + '/8 晨报进度') : (dc + '/8 MORNING CHRONICLE'),
            lxCenter,
            barY + 26
          );
        }
      } else if (Array.isArray(o.highlights) && o.highlights.length > 0) {
        ctx.fillStyle = muted;
        ctx.font = '700 17px ' + monoFont;
        ctx.fillText(isZh ? '精彩瞬间' : 'DISPATCH NOTES', lxCenter, lowerLeftY + 38);
        ctx.textAlign = 'left';
        var hy2 = lowerLeftY + 82;
        for (var hi = 0; hi < Math.min(4, o.highlights.length); hi++) {
          var note = wrapCanvasLines(ctx, '• ' + String(o.highlights[hi]), leftW - 52, 2);
          ctx.fillStyle = ink;
          ctx.font = '600 20px ' + bodyFont;
          for (var nl = 0; nl < note.length && hy2 < bodyBottom - 36; nl++) {
            ctx.fillText(note[nl], leftX + 26, hy2);
            hy2 += 29;
          }
          hy2 += 18;
        }
        ctx.textAlign = 'center';
      } else {
        ctx.fillStyle = muted;
        ctx.font = '700 17px ' + monoFont;
        ctx.fillText(isZh ? '主理人手记' : 'EDITOR’S NOTE', lxCenter, lowerLeftY + 46);
        var qText = o.quote || (isZh ? '「今夜笑声不断，客厅座无虚席。」' : '“A memorable night around the grand parlor table.”');
        var qLines = wrapCanvasLines(ctx, qText, leftW - 60, 4);
        ctx.fillStyle = ink;
        ctx.font = 'italic 700 25px ' + dispFont;
        var qy = lowerLeftY + 114;
        for (var ql = 0; ql < qLines.length; ql++) {
          ctx.fillText(qLines[ql], lxCenter, qy);
          qy += 38;
        }
        ctx.fillStyle = gold;
        ctx.font = '700 17px ' + bodyFont;
        ctx.fillText(isZh ? '— 猫头鹰主理人 · 巴纳比' : '— Barnaby the Brass Owl', lxCenter, qy + 24);
      }

      if (daily) {
        ctx.textAlign = 'left';
        ctx.fillStyle = gold;
        ctx.font = '800 18px ' + monoFont;
        ctx.fillText(isZh ? '今日挑战成绩' : 'DAILY PUZZLE RESULTS', rightX, bodyTop + 42);
        var spacing = Math.min(148, Math.floor((bodyBottom - bodyTop - 82) / Math.max(1, daily.length)));
        daily.forEach(function(row, i) {
          var y = bodyTop + 70 + spacing * i;
          ctx.fillStyle = panelBg;
          drawRoundedRect(ctx, rightX, y, rightW, spacing - 12, 14);
          ctx.fill();
          ctx.textAlign = 'left';
          ctx.fillStyle = muted;
          ctx.font = '700 20px ' + bodyFont;
          ctx.fillText(row[0], rightX + 20, y + spacing / 2, rightW * 0.55);
          ctx.textAlign = 'right';
          ctx.fillStyle = i === 0 ? gold : ink;
          ctx.font = '800 32px ' + monoFont;
          ctx.fillText(row[1], rightX + rightW - 20, y + spacing / 2 + 4, rightW * 0.35);
        });
      } else {
        /* ---------------- RIGHT COLUMN: Table Ledger + Superlatives ---------------- */
        var rxCenter = rightX + rightW / 2;
        var ry = bodyTop + 42;
        ctx.textAlign = 'left';
        ctx.fillStyle = gold;
        ctx.font = '800 18px ' + monoFont;
        ctx.fillText(
          hasNight
            ? (isZh ? '三幕累计总榜 · MVP 加冕' : '3-ACT NIGHT STANDINGS · MVP')
            : (isZh ? '官方桌榜记录' : 'OFFICIAL TABLE LEDGER'),
          rightX,
          ry
        );
        ry += 12;
        ctx.strokeStyle = ruleCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rightX, ry);
        ctx.lineTo(rightX + rightW, ry);
        ctx.stroke();
        ry += 22;

        var ledgerRows = hasNight ? o.nightSummary.standings : null;
        var hasPlayers = Boolean(ledgerRows && ledgerRows.length > 0) || (Array.isArray(o.players) && o.players.length > 0);
        if (hasPlayers) {
          var ranked = [];
          if (ledgerRows && ledgerRows.length > 0) {
            for (var nri = 0; nri < ledgerRows.length; nri++) {
              ranked.push({ name: String(ledgerRows[nri].name || ('P' + (nri + 1))), score: Number(ledgerRows[nri].score ?? ledgerRows[nri].total) || 0 });
            }
          } else {
            for (var pi = 0; pi < o.players.length; pi++) {
              var pObj = o.players[pi];
              var pName = typeof pObj === 'string' ? pObj : (pObj.name || ('P' + (pi + 1)));
              var pScore = scoreForSeat(o.scores, pi, pObj);
              ranked.push({ name: pName, score: pScore });
            }
            ranked.sort(function (a, b) { return b.score - a.score; });
          }
          var maxScore = Math.max(1, ranked[0].score || 1);
          var showCount = Math.min(4, ranked.length);
          for (var rk = 0; rk < showCount; rk++) {
            ctx.fillStyle = rk === 0 ? (isPaper ? 'rgba(158,107,18,0.12)' : 'rgba(244,195,92,0.15)') : panelBg;
            drawRoundedRect(ctx, rightX, ry, rightW, 48, 10);
            ctx.fill();
            var barW = Math.max(24, Math.round((rightW * Math.max(0, ranked[rk].score)) / maxScore * 0.42));
            ctx.fillStyle = rk === 0 ? (isPaper ? 'rgba(158,107,18,0.20)' : 'rgba(244,195,92,0.20)') : 'rgba(255,255,255,0.04)';
            drawRoundedRect(ctx, rightX, ry, barW, 48, 10);
            ctx.fill();

            ctx.textAlign = 'left';
            ctx.fillStyle = rk === 0 ? gold : ink;
            ctx.font = '700 21px ' + bodyFont;
            ctx.fillText((rk === 0 ? '♛ ' : '#' + (rk + 1) + ' ') + String(ranked[rk].name).slice(0, 18), rightX + 16, ry + 31, rightW - 155);

            ctx.textAlign = 'right';
            ctx.fillStyle = gold;
            ctx.font = '800 21px ' + monoFont;
            ctx.fillText(String(ranked[rk].score) + (isZh ? ' 分' : ' pts'), rightX + rightW - 16, ry + 31, 115);
            ry += 58;
          }
        } else {
          ctx.fillStyle = panelBg;
          drawRoundedRect(ctx, rightX, ry, rightW, 92, 12);
          ctx.fill();
          ctx.strokeStyle = ruleCol;
          ctx.stroke();
          ctx.textAlign = 'left';
          ctx.fillStyle = ink;
          ctx.font = '700 22px ' + dispFont;
          ctx.fillText(isZh ? '单人典藏通关记录' : 'Verified Solo Keepsake', rightX + 20, ry + 40);
          ctx.fillStyle = muted;
          ctx.font = '600 18px ' + bodyFont;
          ctx.fillText(
            o.streakCount
              ? (isZh ? ('当前连胜：' + o.streakCount + ' 天') : ('Active Streak: ' + o.streakCount + ' days'))
              : (isZh ? '零失误头版认证' : 'First-Edition Print Certified'),
            rightX + 20,
            ry + 72
          );
          ry += 116;
        }

        /* TONIGHT'S SUPERLATIVES */
        var supY = Math.max(ry + 28, bodyTop + 316);
        ctx.textAlign = 'left';
        ctx.fillStyle = gold;
        ctx.font = '800 18px ' + monoFont;
        ctx.fillText(isZh ? '今日趣味榜单' : 'TONIGHT’S SUPERLATIVES', rightX, supY);
        supY += 12;
        ctx.strokeStyle = ruleCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rightX, supY);
        ctx.lineTo(rightX + rightW, supY);
        ctx.stroke();
        supY += 20;

        var sups = Array.isArray(o.superlatives) && o.superlatives.length > 0
          ? o.superlatives.slice(0, 3)
          : (global.CL_V10 && typeof global.CL_V10.computeSuperlatives === 'function'
            ? global.CL_V10.computeSuperlatives({
                players: o.players || [],
                scores: o.scores || {},
                stats: o.stats || { seconds: o.seconds, score: o.score },
                lang: isZh ? 'zh' : 'en'
              })
            : []);

        for (var si = 0; si < sups.length && supY + 96 <= bodyBottom; si++) {
          var sp = sups[si] || {};
          ctx.fillStyle = panelBg;
          drawRoundedRect(ctx, rightX, supY, rightW, 96, 12);
          ctx.fill();
          ctx.strokeStyle = ruleCol;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.fillStyle = ink;
          ctx.font = '700 28px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
          ctx.fillText(String(sp.icon || '★'), rightX + 16, supY + 52);

          ctx.fillStyle = gold;
          ctx.font = '700 16px ' + monoFont;
          ctx.fillText(String(sp.title || '').toUpperCase().slice(0, 22), rightX + 60, supY + 30);

          ctx.fillStyle = ink;
          ctx.font = '800 22px ' + dispFont;
          ctx.fillText(String(sp.winner || '').slice(0, 18), rightX + 60, supY + 58);

          ctx.fillStyle = muted;
          ctx.font = '500 15px ' + bodyFont;
          var rLine = wrapCanvasLines(ctx, String(sp.reason || ''), rightW - 76, 1);
          ctx.fillText(rLine[0] || '', rightX + 60, supY + 82);
          supY += 110;
        }
      }

      /* Angled -7deg Rubber Ink Stamp */
      ctx.save();
      ctx.translate(W - 196, 336);
      ctx.rotate(-7 * Math.PI / 180);
      ctx.strokeStyle = stampCol;
      ctx.fillStyle = isPaper ? 'rgba(158,31,36,0.08)' : 'rgba(224,77,82,0.12)';
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, -108, -34, 216, 68, 10);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 1.3;
      drawRoundedRect(ctx, -100, -26, 200, 52, 6);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = stampCol;
      ctx.font = '900 22px ' + monoFont;
      ctx.fillText(String(o.stampText || (isZh ? '认证头版' : 'FIRST EDITION')).toUpperCase().slice(0, 14), 0, 8);
      ctx.restore();

      /* Perforated Tear-Off Footer */
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 1172);
      ctx.lineTo(W - 64, 1172);
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.fillStyle = ink;
      ctx.font = '800 34px ' + dispFont;
      ctx.fillText('CouchLobby', W / 2, 1226);
      ctx.fillStyle = muted;
      ctx.font = '600 18px ' + bodyFont;
      ctx.fillText(
        isZh
          ? '100 款原创浏览器派对与每日益智游戏 · 零下载即开即玩'
          : '100 Original Browser Party & Daily Games · Zero Downloads · Instant Play',
        W / 2,
        1262
      );

      var dataUrl = canvas.toDataURL('image/png');
      try {
        var link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch (e) { /* safe headless fallback */ }

      return { ok: true, dataUrl: dataUrl, filename: filename };
    } catch (e) {
      return { ok: false, filename: filename };
    }
  }

  /* ------------------------------------------------------------------------
     CouchLobby 14.0 — Client-Side Printable Tabletop Broadsheet Kit
     ------------------------------------------------------------------------ */
  function printTabletopKit(game, payload) {
    var g = game || {};
    var p = (payload && typeof payload === 'object') ? payload : {};
    var isZh = getLang() === 'zh';
    var tr = function (en, zh) { return isZh ? zh : en; };
    var slug = String(g.slug || p.slug || '').toLowerCase();
    var title = escAttr(g.name || p.title || tr('CouchLobby Tabletop Kit', 'CouchLobby 打印桌游套件'));
    var type = p.type || (slug === 'agent-grid' ? 'agent-grid' : (slug === 'word-mole' ? 'word-mole' : ((slug.indexOf('daily-') === 0 || g.engine === 'E09') ? 'daily' : 'ledger')));

    try {
      if (typeof document === 'undefined' || !document.body) {
        return { ok: false, id: 'clPrintSheet', type: type };
      }
      var sheet = document.getElementById('clPrintSheet');
      if (!sheet) {
        sheet = document.createElement('div');
        sheet.id = 'clPrintSheet';
        document.body.appendChild(sheet);
      }
      sheet.setAttribute('data-print-ready', '1');
      sheet.setAttribute('data-print-type', type);

      var dateStr = new Date().toISOString().slice(0, 10);
      var bodyHtml = '';

      if (type === 'agent-grid' && Array.isArray(p.words) && p.words.length > 0) {
        var words = p.words.slice(0, 25);
        var roles = Array.isArray(p.roles) ? p.roles : [];
        bodyHtml =
          '<h2>' + tr('Cut-Out 5×5 Tabletop Grid', '5×5 剪裁词卡方阵') + '</h2>' +
          '<div class="cl-print-grid-5x5">' +
            words.map(function (w) {
              return '<div class="cl-print-cut-cell">' + escAttr(String(w || '')) + '</div>';
            }).join('') +
          '</div>' +
          '<div class="cl-print-page-break"></div>' +
          '<h2>' + tr('Spymaster Secret Key Slip (Fold & Keep Hidden)', '队长机密密钥条（请折起隐藏）') + '</h2>' +
          '<p class="cl-print-sub">' + tr('First turn:', '先手队伍：') + ' ' + escAttr(String(p.turn || 'blue').toUpperCase()) + '</p>' +
          '<div class="cl-print-key-5x5">' +
            words.map(function (w, idx) {
              var r = String(roles[idx] || 'neutral');
              var sym = r === 'blue' ? '▲ B' : (r === 'red' ? '◆ R' : (r === 'assassin' || r === 'trap' ? '✕ X' : '● —'));
              return '<div class="cl-print-key-cell cl-print-role--' + escAttr(r) + '"><strong>' + sym + '</strong><span>' + escAttr(String(w || '')) + '</span></div>';
            }).join('') +
          '</div>';
      } else if (type === 'word-mole') {
        var count = Math.max(3, Math.min(12, parseInt(p.count, 10) || 6));
        var cat = escAttr(p.category || tr('Mystery Category', '神秘主题'));
        var slips = [];
        for (var i = 0; i < count; i++) {
          slips.push(
            '<div class="cl-print-slip">' +
              '<div class="cl-print-slip-hdr">' + tr('SEAT ', '席位 ') + (i + 1) + ' · ' + cat + '</div>' +
              '<div class="cl-print-slip-word">' + tr('Write / Reveal Secret Word Here', '请在此写下或盖章秘密词条') + '</div>' +
              '<div class="cl-print-slip-foot">' + tr('Keep face down · Fold along dashed line', '请背面朝上放置 · 沿虚线折叠') + '</div>' +
            '</div>'
          );
        }
        bodyHtml =
          '<h2>' + tr('Cut-Out Secret Role Slips', '剪裁秘密身份纸条') + '</h2>' +
          '<div class="cl-print-slips-grid">' + slips.join('') + '</div>';
      } else if (type === 'daily') {
        var meta = p.gridMeta || {};
        var size = Math.max(4, Math.min(9, parseInt(meta.size, 10) || 5));
        var cells = [];
        for (var c = 0; c < size * size; c++) {
          cells.push('<div class="cl-print-puzzle-cell"></div>');
        }
        bodyHtml =
          '<h2>' + tr('Morning Chronicle Printable Sheet', '晨报可打印益智纸本') + '</h2>' +
          '<p class="cl-print-sub">' + tr('Edition #', '期号 #') + escAttr(String(p.dayIdx != null ? p.dayIdx : 1)) + ' · ' + dateStr + '</p>' +
          '<div class="cl-print-puzzle-grid" style="grid-template-columns:repeat(' + size + ',1fr)">' + cells.join('') + '</div>' +
          '<div class="cl-print-notes">' + tr('Start Time: ________   Finish Time: ________   Mistakes: ____', '开始时间：________   完成时间：________   失误：____') + '</div>';
      } else {
        var ledgerRows = '';
        for (var lr = 1; lr <= 8; lr++) {
          ledgerRows += '<tr><td>' + lr + '</td><td>__________________</td><td>_____</td><td>_____</td><td>_____</td><td>_____</td></tr>';
        }
        bodyHtml =
          '<h2>' + tr('Party Prompts & Official Score Ledger', '派对记分册与回合记录') + '</h2>' +
          '<table class="cl-print-ledger"><thead><tr><th>#</th><th>' + tr('Player', '玩家') + '</th><th>R1</th><th>R2</th><th>R3</th><th>' + tr('Total', '总分') + '</th></tr></thead><tbody>' + ledgerRows + '</tbody></table>';
      }

      sheet.innerHTML =
        '<div class="cl-print-frame">' +
          '<header class="cl-print-masthead">' +
            '<span>EST. 2026</span>' +
            '<h1>THE COUCHLOBBY GAZETTE · ' + title + '</h1>' +
            '<span>' + dateStr + '</span>' +
          '</header>' +
          bodyHtml +
          '<footer class="cl-print-footer">' + tr('CouchLobby · 100 Original Browser Party & Daily Games · Zero Downloads', 'CouchLobby · 100 款原创浏览器派对与每日益智游戏 · 零下载即开即玩') + '</footer>' +
        '</div>';

      try {
        if (typeof global.print === 'function') global.print();
      } catch (e) { /* safe headless fallback */ }
      return { ok: true, id: 'clPrintSheet', type: type };
    } catch (e) {
      return { ok: false, id: 'clPrintSheet', type: type };
    }
  }

  function renderVictorySlidesHtml(opts) {
    var o = opts || {};
    var isZh = (o.lang || getLang()) === 'zh';
    var tr = function (en, zh) { return isZh ? zh : en; };

    var gameName = escAttr(o.gameName || 'CouchLobby');
    var subtitle = escAttr(o.subtitle || '');
    var headline = escAttr(o.headline || tr('Table Victory!', '精彩胜利！'));
    var statLabel = escAttr(o.statLabel || tr('Match Highlight', '高光战绩'));
    var statValue = escAttr(o.statValue != null ? String(o.statValue) : '★');
    var awardTitle = escAttr(o.awardTitle || tr('Parlor MVP', '全场焦点'));

    /* Build ranked standings for Slide 3 */
    var standingsHtml = '';
    var daily = dailyResult(o, isZh);
    if (daily) {
      standingsHtml = '<div class="cl-story-standings">' + daily.map(function (row) {
        return '<div class="cl-story-rank-row"><span class="cl-story-rank-name">' + escAttr(row[0]) +
          '</span><strong class="cl-story-rank-pts cl-mono">' + escAttr(row[1]) + '</strong></div>';
      }).join('') + '</div>';
    } else if (Array.isArray(o.players) && o.players.length > 0) {
      var rows = [];
      for (var i = 0; i < o.players.length; i++) {
        var pl = o.players[i];
        var nm = typeof pl === 'string' ? pl : (pl.name || ('Player ' + (i + 1)));
        var sc = scoreForSeat(o.scores, i, pl);
        rows.push({ name: nm, score: sc, idx: i });
      }
      rows.sort(function (a, b) { return b.score - a.score; });
      standingsHtml = '<div class="cl-story-standings">' + rows.slice(0, 5).map(function (r, idx) {
        return (
          '<div class="cl-story-rank-row' + (idx === 0 ? ' is-leader' : '') + '">' +
            '<span class="cl-story-rank-pos">#' + (idx + 1) + '</span>' +
            avatarHtml(r.name, r.idx, 32) +
            '<span class="cl-story-rank-name">' + escAttr(r.name) + '</span>' +
            '<strong class="cl-story-rank-pts cl-mono">' + escAttr(String(r.score)) + '</strong>' +
          '</div>'
        );
      }).join('') + '</div>';
    } else {
      var days = isZh ? ['一', '二', '三', '四', '五', '六', '日'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      var streakCount = Number(o.streakCount || 1);
      standingsHtml =
        '<div class="cl-story-streak-box">' +
          '<div class="cl-story-streak-num cl-odometer">' + escAttr(String(streakCount)) + ' ' + tr('Day Streak', '天连胜') + '</div>' +
          '<div class="cl-streak-week">' +
            days.map(function (d, di) {
              var cls = di < Math.min(7, streakCount) ? ' is-done' : (di === Math.min(6, streakCount) ? ' is-today' : '');
              return '<span class="cl-streak-dot' + cls + '">' + d + '</span>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    var breakdownHtml = '';
    if (o.emojiGrid) {
      breakdownHtml = '<pre class="cl-story-emoji-grid">' + escAttr(String(o.emojiGrid)) + '</pre>';
    } else if (Array.isArray(o.highlights) && o.highlights.length > 0) {
      breakdownHtml = '<ul class="cl-story-highlights">' + o.highlights.map(function (h) {
        return '<li>' + escAttr(String(h)) + '</li>';
      }).join('') + '</ul>';
    } else {
      breakdownHtml = '<div class="cl-story-highlight-pill">' + GOLD_STAR_SVG + '<span>' + awardTitle + ' · ' + statValue + '</span></div>';
    }

    var superlatives = null;
    if (Array.isArray(o.superlatives) && o.superlatives.length > 0) {
      superlatives = o.superlatives.slice(0, 3);
    } else if (global.CL_V10 && typeof global.CL_V10.computeSuperlatives === 'function' && (Array.isArray(o.players) && o.players.length > 0 || o.scores)) {
      superlatives = global.CL_V10.computeSuperlatives({
        players: o.players || [],
        scores: o.scores || {},
        stats: o.stats || { seconds: o.seconds, score: o.score },
        lang: isZh ? 'zh' : 'en'
      });
    }
    var superlativesHtml = '';
    if (!daily && Array.isArray(superlatives) && superlatives.length > 0) {
      superlativesHtml =
        '<div class="cl-podium-superlatives">' +
          superlatives.map(function (sup) {
            return (
              '<div class="cl-superlative-card">' +
                '<span class="cl-superlative-icon" aria-hidden="true">' + escAttr(sup.icon || '★') + '</span>' +
                '<div class="cl-superlative-body">' +
                  '<div class="cl-superlative-title">' + escAttr(sup.title || '') + '</div>' +
                  '<div class="cl-superlative-winner">' + escAttr(sup.winner || '') + '</div>' +
                  '<div class="cl-superlative-reason">' + escAttr(sup.reason || '') + '</div>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>';
    }

    var hasChallengeBtn = Boolean(o.challengeUrl || typeof o.onChallenge === 'function');
    var hasVoteNextBtn = typeof o.onVoteNext === 'function';

    var analystData = null;
    if (global.CL_V10 && typeof global.CL_V10.analyzeMatch === 'function') {
      analystData = global.CL_V10.analyzeMatch({
        slug: o.slug,
        title: o.gameName,
        engine: o.engine,
        elapsedSec: o.elapsedSec != null ? o.elapsedSec : o.seconds,
        parSec: o.parSec,
        mistakes: o.mistakes,
        guesses: o.guesses,
        streak: o.streak != null ? o.streak : o.streakCount,
        caughtMole: o.caughtMole,
        bluffFools: o.bluffFools,
        dialOffDeg: o.dialOffDeg,
        herdHit: o.herdHit,
        winnerName: o.winnerName,
        dailyGrid: o.dailyGrid || o.emojiGrid,
        score: o.score,
        won: o.won
      });
    }
    var analystHtml = analystData
      ? (
        '<div class="cl-barnaby-analyst-card">' +
          '<div class="cl-analyst-owl" aria-hidden="true">' + hostMascotSvg('celebrate', { size: 46, title: 'Barnaby' }) + '</div>' +
          '<div class="cl-analyst-body">' +
            '<div class="cl-analyst-top">' +
              '<span class="cl-analyst-score cl-mono">' + escAttr(String(analystData.skillScore)) + '/99</span>' +
              '<span class="cl-analyst-pct">' + escAttr(isZh ? analystData.speedPct.replace('Top ', '前 ') : analystData.speedPct) + '</span>' +
              '<span class="cl-analyst-badge">' + escAttr(isZh ? analystData.badgeZh : analystData.badgeEn) + '</span>' +
            '</div>' +
            '<div class="cl-analyst-sig">' + escAttr(isZh ? ('招牌操作：' + analystData.signatureZh) : ('Signature: ' + analystData.signatureEn)) + '</div>' +
            '<div class="cl-analyst-quip">' + escAttr(isZh ? analystData.quipZh : analystData.quipEn) + '</div>' +
          '</div>' +
        '</div>'
      )
      : '';

    return (
      '<div class="cl-story-modal" role="dialog" aria-modal="true" aria-label="' + gameName + '">' +
        '<button type="button" class="cl-sheet-close" data-story-close="1" aria-label="' + tr('Close', '关闭') + '">' + UI_ICONS.close + '</button>' +
        '<div class="cl-story-progress">' +
          '<button type="button" class="cl-story-seg is-active" data-story-go="0" aria-label="Slide 1"></button>' +
          '<button type="button" class="cl-story-seg" data-story-go="1" aria-label="Slide 2"></button>' +
          '<button type="button" class="cl-story-seg" data-story-go="2" aria-label="Slide 3"></button>' +
        '</div>' +
        '<div class="cl-story-deck">' +
          '<section class="cl-story-slide is-active" data-slide-idx="0">' +
            '<div class="cl-story-kicker">' + gameName + (subtitle ? ' · ' + subtitle : '') + '</div>' +
            '<h2 class="cl-story-headline">' + headline + '</h2>' +
            '<div class="cl-story-stat-block">' +
              '<div class="cl-story-stat-val cl-odometer">' + statValue + '</div>' +
              '<div class="cl-story-stat-lbl">' + statLabel + '</div>' +
            '</div>' +
            '<div class="cl-story-award">' + GOLD_STAR_SVG + '<span>' + awardTitle + '</span></div>' +
          '</section>' +
          '<section class="cl-story-slide" data-slide-idx="1">' +
            '<div class="cl-story-kicker">' + (daily ? tr('Your solve', '本局回顾') : tr('Match Breakdown & Awards', '高光回放与趣味颁奖')) + '</div>' +
            '<h3 class="cl-story-subhead">' + gameName + '</h3>' +
            breakdownHtml +
            superlativesHtml +
          '</section>' +
          '<section class="cl-story-slide" data-slide-idx="2">' +
            '<div class="cl-story-kicker">' + (daily ? tr('Daily puzzle results', '今日挑战成绩') : tr('Standings & Keepsake', '榜单与战报卡')) + '</div>' +
            '<h3 class="cl-story-subhead">' + (daily ? tr('Save your result', '保存本局成绩') : tr('Share Tonight’s Result', '保存今夜荣光')) + '</h3>' +
            analystHtml +
            standingsHtml +
            '<div class="cl-story-actions">' +
              '<button type="button" class="cl-btn cl-btn-gold cl-btn-3d" data-story-download="1">' + UI_ICONS.award + '<span>' + tr('Download Gazette PNG', '下载号外战报图') + '</span></button>' +
              '<button type="button" class="cl-btn cl-btn-ghost" id="btnViralShare" data-story-viral="1">' + UI_ICONS.share + '<span>' + tr('Copy Spoiler-Free Share', '复制无剧透战报') + '</span></button>' +
              '<button type="button" class="cl-btn cl-btn-ghost" id="btnPrintKit" data-story-print="1">' + UI_ICONS.copy + '<span>' + tr('Print Kit', '打印套件') + '</span></button>' +
              (hasChallengeBtn
                ? '<button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-story-challenge="1"><span>⚔ ' + tr('Send Challenge Link', '一键下战书') + '</span></button>'
                : '') +
              '<button type="button" class="cl-btn cl-btn-ghost" data-story-copy="1">' + UI_ICONS.copy + '<span>' + tr('Copy Share Text', '复制分享文本') + '</span></button>' +
              '<div class="cl-story-footer-row' + (typeof o.onNextGame === 'function' || hasVoteNextBtn ? '' : ' is-single') + '">' +
                '<button type="button" class="cl-btn cl-btn-primary cl-btn-3d" data-story-again="1">' + UI_ICONS.refresh + '<span>' + tr('Play Again', '再来一局') + '</span></button>' +
                (hasVoteNextBtn
                  ? '<button type="button" class="cl-btn cl-btn-ghost" data-story-vote-next="1"><span>🗳 ' + tr('Vote Next Game', '投票下款') + '</span></button>'
                  : '') +
                (typeof o.onNextGame === 'function'
                  ? '<button type="button" class="cl-btn cl-btn-ghost" data-story-next="1"><span>' + tr('Next Game', '下一款游戏') + '</span>' + UI_ICONS.chevronRight + '</button>'
                  : '') +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>' +
        '<div class="cl-story-nav">' +
          '<button type="button" class="cl-btn cl-btn-sm cl-btn-ghost" data-story-prev="1">' + UI_ICONS.chevronLeft + '<span>' + tr('Back', '上一页') + '</span></button>' +
          '<span class="cl-story-counter cl-mono" data-story-counter="1">1 / 3</span>' +
          '<button type="button" class="cl-btn cl-btn-sm cl-btn-gold" data-story-next-slide="1"><span>' + tr('Next', '下一页') + '</span>' + UI_ICONS.chevronRight + '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function openVictoryCeremony(opts) {
    var o = opts || {};
    var isZh = (o.lang || getLang()) === 'zh';
    if (typeof document === 'undefined') {
      return { close: function () {}, goToSlide: function () {} };
    }
    var existing = document.querySelector('.cl-story-backdrop');
    if (existing) existing.remove();

    var backdrop = document.createElement('div');
    backdrop.className = 'cl-modal-backdrop cl-story-backdrop is-theater-spot';
    backdrop.innerHTML = renderVictorySlidesHtml(o);
    document.body.appendChild(backdrop);

    var curSlide = 0;
    var slides = backdrop.querySelectorAll('.cl-story-slide');
    var segs = backdrop.querySelectorAll('.cl-story-seg');
    var counter = backdrop.querySelector('[data-story-counter]');
    var prevBtn = backdrop.querySelector('[data-story-prev]');
    var nextSlideBtn = backdrop.querySelector('[data-story-next-slide]');

    function goToSlide(idx) {
      curSlide = Math.max(0, Math.min(slides.length - 1, idx));
      for (var i = 0; i < slides.length; i++) {
        slides[i].classList.toggle('is-active', i === curSlide);
      }
      for (var j = 0; j < segs.length; j++) {
        segs[j].classList.toggle('is-active', j === curSlide);
        segs[j].classList.toggle('is-done', j < curSlide);
      }
      if (counter) counter.textContent = (curSlide + 1) + ' / ' + slides.length;
      if (prevBtn) prevBtn.disabled = curSlide === 0;
      if (nextSlideBtn) nextSlideBtn.style.visibility = curSlide === slides.length - 1 ? 'hidden' : 'visible';
    }

    function close() {
      document.removeEventListener('keydown', onKey);
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      if (typeof o.onClose === 'function') o.onClose();
    }

    function onKey(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); close(); }
      else if (ev.key === 'ArrowRight') goToSlide(curSlide + 1);
      else if (ev.key === 'ArrowLeft') goToSlide(curSlide - 1);
    }

    document.addEventListener('keydown', onKey);

    var dragStartX = null;
    backdrop.addEventListener('pointerdown', function (ev) { dragStartX = ev.clientX; });
    backdrop.addEventListener('pointerup', function (ev) {
      if (dragStartX === null) return;
      var dx = ev.clientX - dragStartX;
      dragStartX = null;
      if (Math.abs(dx) > 48) {
        goToSlide(curSlide + (dx < 0 ? 1 : -1));
      }
    });

    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) { close(); return; }
      var btn = ev.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-story-close')) { SFX.tap(); close(); return; }
      if (btn.hasAttribute('data-story-go')) { SFX.tap(); goToSlide(parseInt(btn.getAttribute('data-story-go'), 10) || 0); return; }
      if (btn.hasAttribute('data-story-prev')) { SFX.tap(); goToSlide(curSlide - 1); return; }
      if (btn.hasAttribute('data-story-next-slide')) { SFX.tap(); goToSlide(curSlide + 1); return; }
      if (btn.hasAttribute('data-story-download')) {
        SFX.stamp();
        downloadBragCard(o);
        var sp = btn.querySelector('span');
        if (sp) sp.textContent = isZh ? '已保存荣光图!' : 'Brag Card Saved!';
        return;
      }
      if (btn.hasAttribute('data-story-viral')) {
        SFX.tap();
        var viralText = (global.CL_V10 && typeof global.CL_V10.formatViralShare === 'function')
          ? global.CL_V10.formatViralShare({
              lang: isZh ? 'zh' : 'en',
              title: o.gameName,
              subtitle: o.subtitle,
              slug: o.slug,
              engine: o.engine,
              dailyGrid: o.dailyGrid || o.emojiGrid,
              statValue: o.statValue,
              statLabel: o.statLabel,
              elapsedSec: o.elapsedSec != null ? o.elapsedSec : o.seconds,
              parSec: o.parSec,
              mistakes: o.mistakes,
              guesses: o.guesses,
              streak: o.streak != null ? o.streak : o.streakCount,
              caughtMole: o.caughtMole,
              bluffFools: o.bluffFools,
              dialOffDeg: o.dialOffDeg,
              herdHit: o.herdHit,
              won: o.won,
              challengeUrl: o.challengeUrl || ''
            })
          : (o.shareText || ('CouchLobby · ' + (o.gameName || 'Game Night')));
        try {
          if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
            Promise.resolve(global.navigator.clipboard.writeText(viralText)).catch(function () {});
          }
        } catch (e) {}
        var spV = btn.querySelector('span');
        if (spV) spV.textContent = isZh ? '无剧透战报已复制!' : 'Viral Share Copied!';
        return;
      }
      if (btn.hasAttribute('data-story-print')) {
        SFX.stamp();
        printTabletopKit(o.game || { slug: o.slug, name: o.gameName, engine: o.engine }, o.printPayload || global.__CL_ACTIVE_PRINT_PAYLOAD__ || null);
        return;
      }
      if (btn.hasAttribute('data-story-copy')) {
        SFX.tap();
        var shareText = o.shareText || (
          'CouchLobby · ' + (o.gameName || 'Game Night') + '\n' +
          (o.headline || 'Victory!') + ' (' + (o.statValue != null ? o.statValue : '★') + ')' +
          (o.emojiGrid ? '\n' + o.emojiGrid : '')
        );
        if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
          global.navigator.clipboard.writeText(shareText).catch(function () {});
        }
        var sp2 = btn.querySelector('span');
        if (sp2) sp2.textContent = isZh ? '已复制到剪贴板!' : 'Copied Share Text!';
        return;
      }
      if (btn.hasAttribute('data-story-challenge')) {
        SFX.press();
        if (typeof o.onChallenge === 'function') {
          o.onChallenge(o.challengeUrl || '');
        } else if (o.challengeUrl) {
          if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
            global.navigator.clipboard.writeText(o.challengeUrl).catch(function () {});
          }
        }
        var spCh = btn.querySelector('span');
        if (spCh) spCh.textContent = isZh ? '战书链接已复制!' : 'Challenge Link Copied!';
        return;
      }
      if (btn.hasAttribute('data-story-vote-next')) {
        SFX.press();
        close();
        if (typeof o.onVoteNext === 'function') o.onVoteNext();
        return;
      }
      if (btn.hasAttribute('data-story-again')) {
        SFX.press();
        close();
        if (typeof o.onPlayAgain === 'function') o.onPlayAgain();
        return;
      }
      if (btn.hasAttribute('data-story-next')) {
        SFX.press();
        close();
        if (typeof o.onNextGame === 'function') o.onNextGame();
      }
    });

    goToSlide(0);
    SFX.crowdCheer();
    var atmoEnabled = Boolean(global.CL_ATMO && typeof global.CL_ATMO.isEnabled === 'function' && global.CL_ATMO.isEnabled());
    if (global.CL_ATMO && typeof global.CL_ATMO.burstAt === 'function') {
      global.CL_ATMO.burstAt(null, null, 'confetti');
    }
    if (!atmoEnabled) {
      confetti(backdrop.querySelector('.cl-story-modal'));
    }
    return { close: close, goToSlide: goToSlide };
  }

  /* ------------------------------------------------------------------------
     Zero-Dependency Canvas Confetti Burst
     ------------------------------------------------------------------------ */
  function confetti(el) {
    try {
      if (typeof document === 'undefined') return;
      if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      var vw = global.innerWidth || 1024;
      var vh = global.innerHeight || 768;
      var ox = vw / 2;
      var oy = vh * 0.38;

      if (el && typeof el.getBoundingClientRect === 'function') {
        var rect = el.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          ox = Math.max(40, Math.min(vw - 40, rect.left + rect.width / 2));
          oy = Math.max(40, Math.min(vh - 60, rect.top + rect.height * 0.35));
        }
      }

      var canvas = document.createElement('canvas');
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
      document.body.appendChild(canvas);

      var ctx = canvas.getContext('2d');
      if (!ctx) { canvas.remove(); return; }
      ctx.scale(dpr, dpr);

      var palette = ['#E85B45', '#F0C25B', '#4FE3CE', '#A5B4FC', '#F48FB1', '#5CE0A8', '#F7F0E4'];
      var parts = [];
      for (var i = 0; i < 54; i++) {
        var angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45;
        var speed = 4.2 + Math.random() * 8.2;
        parts.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.4,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.24,
          col: palette[i % palette.length],
          round: i % 5 === 0
        });
      }

      var start = performance.now();
      var duration = 1450;

      function frame(now) {
        var elapsed = now - start;
        if (elapsed >= duration) { canvas.remove(); return; }
        ctx.clearRect(0, 0, vw, vh);
        ctx.globalAlpha = elapsed > 950 ? Math.max(0, 1 - (elapsed - 950) / (duration - 950)) : 1;
        for (var j = 0; j < parts.length; j++) {
          var p = parts[j];
          p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy += 0.24; p.rot += p.vr;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.col;
          if (p.round) {
            ctx.beginPath(); ctx.arc(0, 0, p.h * 0.65, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
        }
        global.requestAnimationFrame(frame);
      }

      global.requestAnimationFrame(frame);
    } catch (e) { /* safe no-op */ }
  }

  /* ------------------------------------------------------------------------
     Localization & Registry Formatters (Zero stray CJK in EN mode)
     ------------------------------------------------------------------------ */
  function getLang() {
    return (global.CL_STATE && global.CL_STATE.lang === 'zh') ? 'zh' : 'en';
  }

  function t(en, zh) {
    return getLang() === 'zh' ? (zh !== undefined ? zh : en) : en;
  }

  function formatPlayers(g) {
    var raw = typeof g === 'string'
      ? g
      : (g && g.playersLabel
        ? String(g.playersLabel)
        : (g && g.minPlayers ? (g.minPlayers === g.maxPlayers ? (g.minPlayers + '人') : (g.minPlayers + '–' + g.maxPlayers + '人')) : '2–8人'));

    if (getLang() === 'zh') return raw;

    var s = raw.trim();
    if (s === '1人') return 'Best solo';
    if (s === '2人') return '2 players';
    if (/^2人\s*\/\s*偶数$/.test(s)) return '2 / even players';
    if (s.indexOf('队') !== -1) {
      return s.replace(/队/g, ' teams').replace(/\s+/g, ' ').trim();
    }
    if (s.indexOf('人') !== -1) {
      var replaced = s.replace(/人/g, ' players').replace(/\s+/g, ' ').trim();
      return replaced === '1 players' ? 'Best solo' : replaced;
    }
    return s.replace(/[\u4e00-\u9fff]+/g, '').trim() || 'Any group';
  }

  function formatDuration(g) {
    var raw = typeof g === 'string'
      ? g
      : (g && g.durationLabel ? String(g.durationLabel) : '5–10分');

    if (getLang() === 'zh') return raw;

    var s = raw.trim();
    if (s === '全程') return 'Full session';
    if (s === '即时') return 'Instant';
    if (s === '自定义') return 'Custom';
    if (s.indexOf('分') !== -1) {
      return s.replace(/分/g, ' min').replace(/\s+/g, ' ').trim();
    }
    return s.replace(/[\u4e00-\u9fff]+/g, '').trim() || '5–10 min';
  }

  global.CL_ART = {
    ENGINE_META: ENGINE_META,
    BRAND_LOGO_SVG: BRAND_LOGO_SVG,
    GOLD_STAR_SVG: GOLD_STAR_SVG,
    WAX_STAR_SVG: WAX_STAR_SVG,
    UI_ICONS: UI_ICONS,
    hostMascotSvg: hostMascotSvg,
    SOUNDBOARD: SOUNDBOARD,
    worldForGame: worldForGame,
    getGameTheme: getGameTheme,
    iconKeyForGame: iconKeyForGame,
    conciergeIconUri: conciergeIconUri,
    avatarUri: avatarUri,
    avatarHtml: avatarHtml,
    heroBannerUri: heroBannerUri,
    moodBannerUri: moodBannerUri,
    pickDistinctShelf: pickDistinctShelf,
    mechanicCue: mechanicCue,
    getTutorialSteps: getTutorialSteps,
    getHouseRuleSchema: getHouseRuleSchema,
    getDefaultHouseRules: getDefaultHouseRules,
    downloadBragCard: downloadBragCard,
    printTabletopKit: printTabletopKit,
    wrapCanvasLines: wrapCanvasLines,
    renderVictorySlidesHtml: renderVictorySlidesHtml,
    openVictoryCeremony: openVictoryCeremony,
    heroArtUri: heroArtUri,
    cardArtSvg: cardArtSvg,
    cardArtHtml: cardArtSvg,
    BGM: BGM,
    SFX: SFX,
    confetti: confetti,
    t: t,
    formatPlayers: formatPlayers,
    formatDuration: formatDuration
  };
})(typeof window !== 'undefined' ? window : globalThis);
