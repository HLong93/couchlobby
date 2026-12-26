/* CouchLobby 5.0 — Prestige Velvet-Parlor Brand Voice (EN + 中文)
 * Zero external URLs, zero third-party trademarks, zero apologetic microcopy.
 */
(function (root) {
  "use strict";

  const en = {
    hero: {
      kicker: "Tonight’s Main Stage · 100 Original Games",
      headline: "Turn any room into game night.",
      subcopy:
        "No downloads, no dead air, no lobbies to babysit. Pass a phone, throw it on the TV, and let the accusations fly.",
      ctaPrimary: "Light Up Tonight’s Show",
      ctaSecondary: "Enter with Room Code",
      tourCta: "Four-Step Tour",
      slides: {
        lounge: {
          kicker: "Tonight’s Main Stage · 100 Original Games",
          title: "Turn any room into game night.",
          subcopy:
            "One browser link turns living rooms, classrooms, and group chats into a velvet-curtained parlor.",
          ctaPrimary: "Light Up Tonight’s Show",
          ctaSecondary: "Enter with Room Code",
        },
        wordMole: {
          kicker: "Featured Bluff · Social Deduction",
          title: "Word Mole",
          subcopy:
            "Eyes down. Everyone shares one word except the mole holding a clever decoy. Talk sharp before the room points fingers.",
          ctaPrimary: "Open the Evidence Desk",
          ctaSecondary: "How to Play",
        },
        mindDial: {
          kicker: "Featured Console · Intuition Showdown",
          title: "Mind Dial",
          subcopy:
            "One clue sits between two wild extremes. Read your friends’ minds, lock the brass needle, and chase Dead Center.",
          ctaPrimary: "Take the Studio Dial",
          ctaSecondary: "How to Play",
        },
        dailyStars: {
          kicker: "Morning Edition · Daily Logic Puzzle",
          title: "Daily Stars",
          subcopy:
            "One star per row, column, and colored region—never touching. Claim today’s First-Edition solve before your coffee cools.",
          ctaPrimary: "Solve Today’s Edition",
          ctaSecondary: "Browse All Dailies",
        },
        choiceWheel: {
          kicker: "Main-Stage Finale · Live Showrunner",
          title: "Choice Wheel",
          subcopy:
            "Load dares, prizes, or tonight’s tiebreaker picks onto a gleaming enamel wheel. One spin settles every argument.",
          ctaPrimary: "Spin the Main Stage",
          ctaSecondary: "How to Play",
        },
      },
    },

    nav: {
      games: "Games",
      daily: "Daily",
      room: "Room",
      saved: "Saved",
      concierge: "Game Night",
      tvMode: "TV Mode",
      focus: "Focus",
      exitFocus: "Show Rail",
      exitTv: "Exit TV",
      language: "EN / ZH",
      searchPlaceholder: "Search 100 games, moods, or player counts",
    },

    lineup: {
      title: "Tonight’s Lineup",
      streakTitle: "Daily Streak",
      streakSub: "Fresh handcrafted puzzles drop every midnight.",
      streakCta: "Play Today’s Eight",
      conciergeTitle: "Curate My Night",
      conciergeSub: "Tell us your crowd size and vibe. We’ll queue a tight three-game bill.",
      conciergeCta: "Build Tonight’s Bill",
      roomTitle: "Live Parlor Room",
      roomSub: "Room code ready for phones, tablets, or the big screen.",
      roomCta: "Open Room Desk",
    },

    shelves: {
      headliners: "Tonight’s Headliners",
      moreLike: "If Your Table Liked {game}",
      crowd: "Guaranteed Crowd-Pleasers",
      words: "Sharp Words & Clever Clues",
      library: "The Full 100-Game Library",
      playedLately: "Back on Your Table",
      seeAll: "Browse All 100",
      moodHeading: "Set the Room’s Mood",
    },

    moods: {
      laughs: {
        title: "Chaos & Comedy",
        sub: "Bold bluffs, outrageous captions, and instant room-wide votes.",
      },
      brain: {
        title: "Midnight Puzzles",
        sub: "Crisp logic grids, daily streaks, and satisfying quiet victories.",
      },
      bluff: {
        title: "Poker Faces Only",
        sub: "Hidden roles, sealed dossiers, and high-stakes table reads.",
      },
      boards: {
        title: "Velvet Table Classics",
        sub: "Tactile cards, rattling dice, and sharp head-to-head strategy.",
      },
      quick: {
        title: "Five-Minute Sparks",
        sub: "Live buzzers, lightning sprints, and zero-setup warmups.",
      },
      host: {
        title: "The Showrunner’s Kit",
        sub: "Enamel wheels, brackets, scoreboards, and ready-made decks.",
      },
    },

    announcer: {
      E01: {
        briefing: "Eyes down. Someone at this table is lying.",
        seal: "Break Seal to Peek",
        sealOpen: "Dossier Open — Guard Your Word",
        sealAll: "Reseal Every File",
        openFloor: "Open the Floor",
        verdictWon: "Case Closed — The Table Caught the Mole.",
        verdictLost: "The Mole Walked Free.",
        startTimer: "Start Clock",
        addTime: "+30s",
        peekedStatus: "{done} of {total} sealed files read",
        accusationTitle: "Final Accusations",
        transcriptTitle: "Evidence Transcript",
        suspectHeat: "Table Heat",
      },
      E02: {
        billboardKicker: "On the Stage Bill",
        lockAnswer: "Lock Your Line",
        castVote: "Drop Your Ballot",
        resultsTitle: "The Room Has Spoken.",
        standingsTitle: "Tonight’s Standings",
      },
      E03: {
        easelKicker: "Live Studio Easel",
        guessPrompt: "Call Out the Drawing",
        guessHit: "Nailed It · +1",
        chatTitle: "Live Guess Wire",
      },
      E04: {
        bullseye: "Mind Read! Dead Center · +4",
        near: "{deg}° Off Dead Center · +{pts}",
        miss: "Signal Lost — Blame the Clue-Giver.",
        sendClue: "Lock the Clue",
        revealTarget: "Drop the Shutter",
        hideTarget: "Close the Shutter",
        nextSpectrum: "Next Spectrum",
        podiumTitle: "Studio Podium",
        historyTitle: "Previous Signals",
      },
      E05: {
        ready: "Hands on Your Buzzers.",
        lockedIn: "{name} Beat the Room.",
        awardPoint: "Award +1",
        wrongPenalty: "Miss · −1",
        resetBuzzer: "Reset Buzzers",
        roundTitle: "Live Soundstage",
      },
      E06: {
        activeClue: "On the Table: {word} · {count}",
        trapLoss: "You Hit the Trap.",
        spymasterOn: "Show Master Key",
        spymasterOff: "Hide Master Key",
        clueHistory: "Clue Ledger",
        scoreTower: "War-Room Count",
      },
      E07: {
        dealReady: "Fresh Deal on the Felt.",
        callBluff: "Call the Bluff",
        bustLine: "Busted — The Pot Walks.",
        winHand: "{winner} Sweeps the Felt.",
        feedTitle: "Table Action",
      },
      E08: {
        rematch: "Run It Back",
        victory: "Match Point — {winner} Takes the Table.",
        draw: "Stalemate — Neither Side Blinked.",
        yourTurn: "{name} to Move",
        feedTitle: "Move Ledger",
      },
      E09: {
        solvedTitle: "First-Edition Solve · {time}",
        solvedSub: "Zero conflicts. Faster than your coffee cools.",
        copyTicket: "Copy Brag Ticket",
        copied: "Brag Ticket Copied",
        checklistTitle: "Edition Check",
        streakLabel: "Current Streak",
        calendarTitle: "Ten-Day Archive",
      },
      E10: {
        wheelStop: "Fate Has Spoken.",
        spinAgain: "Spin Again",
        runItBack: "Run It Back",
        removeAndSpin: "Pull Winner & Spin Again",
        podiumTitle: "Winner’s Ledger",
        presetTitle: "Show Presets",
      },
    },

    pavilion: {
      title: "Daily Ritual Pavilion",
      sub: "Eight crisp morning puzzles refreshed every midnight.",
      weeklyStreak: "Weekly Streak",
      daysSolved: "{done} of {total} Complete Today",
      streakDays: "{count}-Day Streak",
      gauntletTitle: "Today’s Daily Gauntlet",
      gauntletSub: "Run through today’s morning editions back to back in one unbroken streak.",
      gauntletCta: "Start Today’s Gauntlet",
      solvedSeal: "Solved",
      readyLabel: "Fresh Edition",
      dayLetters: ["M", "T", "W", "T", "F", "S", "S"],
    },

    houseRules: {
      title: "House Rules",
      sub: "Tune the table before the next round deals.",
      openCta: "House Rules",
      applyCta: "Save & Deal Fresh",
      resetCta: "Reset Defaults",
      savedToast: "House rules updated",
    },

    audioMixer: {
      title: "Sound Booth",
      sub: "Balance tactile foley and final-seconds tension.",
      openCta: "Audio",
      sfxVolume: "Table Foley",
      tensionLabel: "Final-5s Heartbeat",
      muteAll: "Mute All",
      unmuteAll: "Sound On",
      on: "On",
      off: "Off",
    },

    victory: {
      recapKicker: "Curtain Call",
      slideHeadline: "Match Recap",
      slideBreakdown: "Round Highlights",
      slideStandings: "Final Standings",
      superlativeLabel: "Tonight’s Superlative",
      downloadBrag: "Download Brag Card PNG",
      copyShare: "Copy Share Text",
      shareCopied: "Share Text Copied",
      playAgain: "Play Again",
      nextGame: "Next Game",
      bragDownloaded: "Brag Card Saved",
      awards: {
        slickest: "Slickest Bluff",
        mindReader: "Mind Reader",
        speedDemon: "Fastest Hands",
        sharpest: "Sharpest Deduction",
        crowdFav: "Crowd Favorite",
        unbroken: "Unbroken Logic",
      },
    },

    cues: {
      houseLine: "Stuck? Use a house line",
      readReady: "Read it — tap when ready",
      callLastCard: "CALL LAST CARD!",
      liftCups: "LIFT THE CUPS!",
      finalSeconds: "Final Seconds",
      botThinking: "The table is plotting...",
      prestartKicker: "Today’s Edition",
      prestartCta: "Begin Puzzle",
    },

    salon: {
      kicker: "Edition No. 09 · 100 Original Browser Games",
      h1Line1: "The table is set.",
      h1Line2: "Pick a game.",
      sub: "Pass one phone around the sofa or throw it on the living-room TV. Zero installs, zero sign-in walls, instant laughs.",
      ctaPrimary: "Open Tonight's Table",
      joinCode: "Join Code",
      ledgerGames: "Original Games",
      ledgerDaily: "Free Daily Puzzles",
      ledgerWorlds: "Tactile Worlds",
      liveBadge: "LIVE PREVIEW",
      openFull: "Open Full Stage",
      demoDial: "Mind Dial",
      demoMole: "Word Mole",
      demoGroups: "Daily Groups",
      editionsKicker: "01 · Collector Editions",
      editionsTitle: "Tonight's Feature Editions",
      dailyBandKicker: "02 · Morning Edition",
      dailyBandTitle: "Daily Ritual",
      openPavilion: "Open Full Pavilion",
      moodKicker: "03 · Curated Postcards",
      moodTitle: "Pick your room's vibe",
      mixtapeKicker: "04 · Midnight Velvet",
      mixtapeTitle: "Three-Game Party Mixtapes",
      mixtapeCustom: "Build Custom Mixtape",
      mixtapePlay: "Play Mixtape",
      mixtape1Title: "The Chaos Dinner Party",
      mixtape1Sub: "Warm up with fast sketching, escalate with savage prompts, finish on the dial.",
      mixtape2Title: "Trust Nobody Night",
      mixtape2Sub: "Sealed dossiers, clever word clues, and one dramatic tabletop bluff showdown.",
      mixtape3Title: "Cozy Two-Player Duel",
      mixtape3Sub: "Warm wooden boards, quick mind reads, and friendly bragging rights.",
      catalogKicker: "05 · Complete Index",
      catalogTitle: "The Complete 100-Game Catalog",
      themeToVelvet: "Velvet",
      themeToSalon: "Salon",
      footerTagline: "100 original, family-safe browser party games and free daily puzzles — crafted for living rooms, dinner tables, and screens worth sharing.",
    },

    v10: {
      concierge: {
        title: "Match My Table in 3 Seconds",
        sub: "Answer two quick taps and we will queue the sharpest three-game bill for your crowd.",
        crowdLabel: "How many are playing?",
        vibeLabel: "What fits tonight?",
        cta: "Deal My 3-Game Bill",
        reroll: "Shuffle Another Pick",
        readyLabel: "Instant Match",
      },
      challenge: {
        sendBtn: "Send Challenge Link",
        copied: "Challenge link copied",
        bannerTitle: "{sender} challenged you",
        bannerSub: "Beat their run on the exact same seed.",
        acceptCta: "Accept the Duel",
        dismiss: "Skip",
      },
      duel: {
        won: "Victory — You Beat {sender}",
        lost: "{sender} Still Holds the Crown",
        tied: "Dead Heat — Split the Glory",
        rematchBtn: "Send Counter-Challenge",
        marginTime: "{diff}s difference",
        marginScore: "{diff} pts difference",
      },
      passport: {
        title: "Party Passport",
        sub: "Stamps, streaks, speed curves, and unlocked collector frames — all saved locally.",
        levelLabel: "Level {level}",
        xpLabel: "{xp} XP",
        badgesTitle: "Stamp Collection",
        framesTitle: "Avatar Frames",
        speedTitle: "Daily Speed Curve",
        syncTitle: "Portable Sync Code",
        exportBtn: "Copy Sync Code",
        importBtn: "Restore Code",
        syncPlaceholder: "Paste CL1-... code",
        syncOk: "Passport restored",
        syncErr: "Invalid sync code",
      },
      streakFreeze: {
        label: "Streak Shields",
        count: "{count} of 3 Shields",
        hint: "Earn a shield every 5 matches or 3-day streak. Auto-protects one missed day.",
        usedToast: "Streak Shield activated — your streak lives on",
      },
      deckStudio: {
        title: "Custom Deck Studio",
        sub: "Write inside jokes, team names, or family prompts that weave straight into your games.",
        newBtn: "New Custom Deck",
        saveBtn: "Save Deck",
        shareBtn: "Copy Share Link",
        importBtn: "Import Shared Deck",
        activeLabel: "Active",
        inactiveLabel: "Paused",
        templatesTitle: "Starter Templates",
        friendGenBtn: "Auto-Generate Friend Prompts",
        friendPlaceholder: "Enter names separated by commas",
        emptyState: "No custom decks yet. Start from a template or write your first inside joke.",
      },
      liveRoom: {
        title: "Live Room & TV Stage",
        qrCaption: "Scan to join instantly from any phone",
        copyJoin: "Copy Join Link",
        tvBtn: "Open TV Display",
        audienceBtn: "Join as Audience",
        playersLabel: "Seated Players",
        audienceLabel: "Audience Gallery",
        tvLabel: "Connected TVs",
        wsStatus: "Live WebSocket",
        localStatus: "Same-Browser Sync",
        offlineStatus: "Local Solo Table",
        voteNextTitle: "Vote Next Game",
        voteNextBtn: "Vote Next",
        voteCast: "Vote counted",
        eyesUpTitle: "Eyes Up on the Main Screen",
      },
      asyncRelay: {
        title: "Async Turn Relay",
        sub: "Take your move, copy one link, and pass the turn across any group chat.",
        createBtn: "Copy Turn Link",
        copied: "Turn link copied",
        waitingFor: "Waiting on {name}",
        turnBadge: "Turn {turn}",
        resumeCta: "Play Your Turn",
      },
      supporter: {
        title: "Supporter Atelier",
        sub: "All 100 games stay free forever. Supporters fund new handcrafted decks and worlds.",
        freeTitle: "Always Free",
        passTitle: "Atelier Patron Pass",
        openBtn: "Patron Notes",
        closeBtn: "Back to Table",
        thanksNote: "Thank you for helping keep CouchLobby ad-free and family-safe.",
      },
    },

    v11: {
      greeting: {
        morning: "Good morning — coffee is hot, puzzles are fresh.",
        afternoon: "Good afternoon — velvet tables are swept and ready.",
        evening: "Good evening — the parlor lamps are lit.",
        lateNight: "Late night at the parlor — pull up a quiet chair.",
      },
      parlor: {
        status: "Lamps Lit · 100 Tables Open",
      },
      table: {
        title: "The Grand Table",
        openSeat: "Open Seat",
        pullChair: "Pull up a chair",
        castTv: "Cast to Living-Room TV",
        balcony: "Balcony Spectators",
        joinOther: "Join Another Table",
      },
      maitre: {
        kicker: "Table Maître d'",
        deal: "Deal Tonight's 3-Game Night",
      },
      curtain: {
        enter: "Curtain Rising",
      },
      suspense: {
        hold: "Hold your breath…",
        drumroll: "Drumroll please…",
        unmask: "Unmasking…",
      },
      booth: {
        ambience: "Room Ambience (Vinyl & Hearth)",
        particles: "Live Lighting & Particles",
      },
    },
  };

  const zh = {
    hero: {
      kicker: "今晚主舞台 · 100 款原创聚会游戏",
      headline: "把任何房间，变成今晚的聚会主场。",
      subcopy: "免下载、不冷场、无需伺候房间。传一部手机，或直接投上客厅大屏，好戏随时开场。",
      ctaPrimary: "点亮今晚演出",
      ctaSecondary: "输入房间码入场",
      tourCta: "四步快速上手",
      slides: {
        lounge: {
          kicker: "今晚主舞台 · 100 款原创聚会游戏",
          title: "把任何房间，变成今晚的聚会主场。",
          subcopy: "一条浏览器链接，把客厅、教室与好友群聊变成丝绒帷幕下的派对剧场。",
          ctaPrimary: "点亮今晚演出",
          ctaSecondary: "输入房间码入场",
        },
        wordMole: {
          kicker: "主推推理 · 暗词博弈",
          title: "Word Mole 卧底词",
          subcopy: "全员闭眼。除了拿到干扰词的那位卧底，所有人共用同一暗词。发言要稳，小心众矢之的。",
          ctaPrimary: "开启证物桌",
          ctaSecondary: "玩法说明",
        },
        mindDial: {
          kicker: "主推电台 · 心灵刻度",
          title: "Mind Dial 心灵拨盘",
          subcopy: "一条线索横跨两个极端。读懂好友的脑回路，锁下黄铜指针，直击靶心红区。",
          ctaPrimary: "接管演播台",
          ctaSecondary: "玩法说明",
        },
        dailyStars: {
          kicker: "晨间刊物 · 每日逻辑",
          title: "Daily Stars 每日星阵",
          subcopy: "每行、每列、每个色块各落一颗星，彼此永不相邻。趁咖啡未凉，拿下今日首版通关。",
          ctaPrimary: "解开今日谜题",
          ctaSecondary: "浏览全部每日",
        },
        choiceWheel: {
          kicker: "主舞台压轴 · 主持神器",
          title: "Choice Wheel 破冰大转盘",
          subcopy: "装入惩罚、奖品或今晚加赛选项。搪瓷转盘一停，全场争议当场拍板。",
          ctaPrimary: "转动主舞台",
          ctaSecondary: "玩法说明",
        },
      },
    },

    nav: {
      games: "全部游戏",
      daily: "每日挑战",
      room: "房间",
      saved: "收藏",
      concierge: "今晚排片",
      tvMode: "大屏模式",
      focus: "专注视野",
      exitFocus: "显示边栏",
      exitTv: "退出大屏",
      language: "中文 / EN",
      searchPlaceholder: "搜索 100 款游戏、氛围或人数",
    },

    lineup: {
      title: "今晚演出单",
      streakTitle: "每日连胜",
      streakSub: "每日零点准时派发全新手工谜题。",
      streakCta: "挑战今日八题",
      conciergeTitle: "今晚玩什么",
      conciergeSub: "选好人数与氛围，立刻为你排好三场节奏紧凑的演出。",
      conciergeCta: "生成今晚片单",
      roomTitle: "实时派对房间",
      roomSub: "房间码已就绪，手机、平板与电视随开随联。",
      roomCta: "打开房间台",
    },

    shelves: {
      headliners: "今晚头条",
      moreLike: "喜欢《{game}》的牌桌还会爱上",
      crowd: "全场必嗨清单",
      words: "妙语与暗线",
      library: "100 款原创全库",
      playedLately: "重返牌桌",
      seeAll: "查看全部 100 款",
      moodHeading: "挑选今晚氛围",
    },

    moods: {
      laughs: {
        title: "爆笑与失控",
        sub: "大胆胡说、离谱配文，全场匿名投票一锤定音。",
      },
      brain: {
        title: "午夜解谜社",
        sub: "利落逻辑棋盘、每日连胜，享受安静又上头的胜利。",
      },
      bluff: {
        title: "只留扑克脸",
        sub: "秘密身份、火漆档案，步步惊心的眼神与话术对决。",
      },
      boards: {
        title: "丝绒桌游馆",
        sub: "复古纸牌、清脆骰盅，以及硬碰硬的双人棋局。",
      },
      quick: {
        title: "五分钟火花",
        sub: "毫秒抢答、极限快猜，零准备秒开暖场。",
      },
      host: {
        title: "主持道具箱",
        sub: "搪瓷转盘、对阵签表、计分牌与现成题卡。",
      },
    },

    announcer: {
      E01: {
        briefing: "全体闭眼。这张桌子上，有人正在撒谎。",
        seal: "启封密件",
        sealOpen: "档案已展开，守住你的暗词",
        sealAll: "重新封存全部密件",
        openFloor: "开庭对质",
        verdictWon: "结案 — 众人当场揪出卧底。",
        verdictLost: "卧底全身而退。",
        startTimer: "开始计时",
        addTime: "+30秒",
        peekedStatus: "已启封 {done} / {total} 份档案",
        accusationTitle: "最终指认",
        transcriptTitle: "证词笔录",
        suspectHeat: "怀疑热度",
      },
      E02: {
        billboardKicker: "主舞台题面",
        lockAnswer: "锁定答案",
        castVote: "投出选票",
        resultsTitle: "全场已有定论。",
        standingsTitle: "今晚积分榜",
      },
      E03: {
        easelKicker: "演播室画架",
        guessPrompt: "报出你的猜测",
        guessHit: "一猜即中 · +1",
        chatTitle: "实时猜词线",
      },
      E04: {
        bullseye: "读心成功！正中靶心 · +4",
        near: "距靶心 {deg}° · +{pts}",
        miss: "信号失联 — 这锅归出题人。",
        sendClue: "锁定线索",
        revealTarget: "揭开刻度计分",
        hideTarget: "合上幕帘",
        nextSpectrum: "下一组光谱",
        podiumTitle: "演播室领奖台",
        historyTitle: "往轮信号",
      },
      E05: {
        ready: "手指就位，准备抢答。",
        lockedIn: "{name} 抢先拍响全场。",
        awardPoint: "加 1 分",
        wrongPenalty: "答错 · −1",
        resetBuzzer: "重置抢答器",
        roundTitle: "现场竞速台",
      },
      E06: {
        activeClue: "桌面线索：{word} · {count}",
        trapLoss: "你踩中了陷阱牌。",
        spymasterOn: "显示总控密钥",
        spymasterOff: "隐藏总控密钥",
        clueHistory: "线索账本",
        scoreTower: "战情计数塔",
      },
      E07: {
        dealReady: "新局发牌完毕。",
        callBluff: "开牌验真",
        bustLine: "爆点 — 本轮筹码清零。",
        winHand: "{winner} 横扫全场。",
        feedTitle: "牌桌动态",
      },
      E08: {
        rematch: "再来一局",
        victory: "赛点已定 — {winner} 统治棋盘。",
        draw: "势均力敌 — 无人让步。",
        yourTurn: "轮到 {name} 落子",
        feedTitle: "对局记录",
      },
      E09: {
        solvedTitle: "首版通关 · {time}",
        solvedSub: "零冲突完美落位，比你的咖啡凉得还快。",
        copyTicket: "复制炫耀票据",
        copied: "已复制票据",
        checklistTitle: "版面校验",
        streakLabel: "当前连胜",
        calendarTitle: "十日题库",
      },
      E10: {
        wheelStop: "命运已落槌。",
        spinAgain: "再转一次",
        runItBack: "再来一局",
        removeAndSpin: "移出赢家并再转",
        podiumTitle: "赢家名录",
        presetTitle: "预设剧目",
      },
    },

    pavilion: {
      title: "每日仪式馆",
      sub: "八款精巧晨间谜题，每日零点准时焕新。",
      weeklyStreak: "本周连胜",
      daysSolved: "今日已完成 {done} / {total}",
      streakDays: "已连胜 {count} 天",
      gauntletTitle: "今日每日连闯",
      gauntletSub: "连续闯关今日精选晨题，一气呵成刷新纪录。",
      gauntletCta: "开启今日连闯",
      solvedSeal: "已通关",
      readyLabel: "今日新刊",
      dayLetters: ["一", "二", "三", "四", "五", "六", "日"],
    },

    houseRules: {
      title: "桌面规则",
      sub: "下一局发牌前，按你的牌桌节奏微调规则。",
      openCta: "桌面规则",
      applyCta: "保存并重新发牌",
      resetCta: "恢复默认",
      savedToast: "桌面规则已更新",
    },

    audioMixer: {
      title: "调音台",
      sub: "自由调节拟真音效与最后五秒心跳张力。",
      openCta: "音效",
      sfxVolume: "桌面拟音",
      tensionLabel: "最后 5 秒心跳",
      muteAll: "全部静音",
      unmuteAll: "开启音效",
      on: "开",
      off: "关",
    },

    victory: {
      recapKicker: "谢幕时刻",
      slideHeadline: "本局回顾",
      slideBreakdown: "高光拆解",
      slideStandings: "最终排名",
      superlativeLabel: "今晚专属称号",
      downloadBrag: "下载战绩海报 PNG",
      copyShare: "复制分享文案",
      shareCopied: "已复制分享文案",
      playAgain: "再来一局",
      nextGame: "下一款游戏",
      bragDownloaded: "战绩海报已保存",
      awards: {
        slickest: "最稳演技王",
        mindReader: "首席读心师",
        speedDemon: "闪电拍灯王",
        sharpest: "最强推理家",
        crowdFav: "全场人气王",
        unbroken: "零失误大师",
      },
    },

    cues: {
      houseLine: "卡壳了？借用一句锦囊台词",
      readReady: "看好了 — 点击继续",
      callLastCard: "快喊只剩一张！",
      liftCups: "开盅验骰！",
      finalSeconds: "最后倒计时",
      botThinking: "牌桌正在酝酿...",
      prestartKicker: "今日特刊",
      prestartCta: "开始解谜",
    },

    salon: {
      kicker: "第九典藏版 · 100 款原创免下载游戏",
      h1Line1: "牌桌已备好，",
      h1Line2: "选一局开场。",
      sub: "一部手机传着玩，或投屏到客厅电视。零下载、零登录墙，开局即开演。",
      ctaPrimary: "开启今晚牌局",
      joinCode: "房号",
      ledgerGames: "原创游戏",
      ledgerDaily: "免费每日题",
      ledgerWorlds: "独立质感舞台",
      liveBadge: "实机试玩",
      openFull: "进入完整舞台",
      demoDial: "心电拨盘",
      demoMole: "词海卧底",
      demoGroups: "每日四组",
      editionsKicker: "01 · 本季精选典藏",
      editionsTitle: "今晚主打典藏",
      dailyBandKicker: "02 · 晨报每日专栏",
      dailyBandTitle: "每日解谜仪式",
      openPavilion: "打开完整仪式馆",
      moodKicker: "03 · 氛围明信片",
      moodTitle: "选一个今晚氛围",
      mixtapeKicker: "04 · 午夜丝绒连播",
      mixtapeTitle: "三连派对歌单",
      mixtapeCustom: "定制专属歌单",
      mixtapePlay: "开启三连",
      mixtape1Title: "餐桌爆笑局",
      mixtape1Sub: "速写破冰、脑洞造梗、心电拨盘压轴收尾。",
      mixtape2Title: "谁在说谎夜",
      mixtape2Sub: "火漆密件、暗语词网、外加一轮吹牛骰盅对决。",
      mixtape3Title: "双人惬意对弈",
      mixtape3Sub: "胡桃木棋盘、默契刻度测试，轻松又上头。",
      catalogKicker: "05 · 完整目录",
      catalogTitle: "全部 100 款游戏目录",
      themeToVelvet: "暗夜",
      themeToSalon: "晴昼",
      footerTagline: "100 款原创全年龄浏览器派对游戏与免费每日解谜，为客厅、餐桌与共享屏幕而造。",
    },

    v10: {
      concierge: {
        title: "三秒匹配今晚局",
        sub: "点两下人数与氛围，立刻为你排好节奏最稳的三连演出单。",
        crowdLabel: "今晚几个人玩？",
        vibeLabel: "想要什么氛围？",
        cta: "生成三连片单",
        reroll: "换一组推荐",
        readyLabel: "极速匹配",
      },
      challenge: {
        sendBtn: "一键下战书",
        copied: "战书链接已复制",
        bannerTitle: "{sender} 向你发起挑战",
        bannerSub: "在完全相同的种子题面上刷新ta的成绩。",
        acceptCta: "迎战这局",
        dismiss: "暂不",
      },
      duel: {
        won: "挑战成功 — 你击败了 {sender}",
        lost: "{sender} 暂时守住王座",
        tied: "势均力敌 — 平分今晚荣誉",
        rematchBtn: "回敬一封战书",
        marginTime: "相差 {diff} 秒",
        marginScore: "相差 {diff} 分",
      },
      passport: {
        title: "派对护照",
        sub: "印章、连胜、解题速度分布与收藏头像框，全部安全保存在本地。",
        levelLabel: "等级 {level}",
        xpLabel: "{xp} 经验",
        badgesTitle: "印章收藏册",
        framesTitle: "典藏头像框",
        speedTitle: "每日用时分布",
        syncTitle: "便携同步码",
        exportBtn: "复制同步码",
        importBtn: "恢复记录",
        syncPlaceholder: "粘贴 CL1-... 同步码",
        syncOk: "派对护照已恢复",
        syncErr: "同步码无效",
      },
      streakFreeze: {
        label: "连胜护盾",
        count: "护盾 {count} / 3",
        hint: "每玩 5 局或连续解谜 3 天自动获赠 1 枚，断签一天自动守护。",
        usedToast: "连胜护盾已生效 — 你的连胜记录安然无恙",
      },
      deckStudio: {
        title: "自定义题库工坊",
        sub: "把老友梗、团队名字或家庭话题写成专属题卡，直接融入每一局。",
        newBtn: "新建题库",
        saveBtn: "保存题库",
        shareBtn: "复制分享链接",
        importBtn: "导入分享题库",
        activeLabel: "已启用",
        inactiveLabel: "已暂停",
        templatesTitle: "精选模板",
        friendGenBtn: "一键生成老友梗题",
        friendPlaceholder: "输入朋友名字，用逗号隔开",
        emptyState: "还没有自定义题库，先从模板开始或写下第一条独家老梗吧。",
      },
      liveRoom: {
        title: "联机大厅与大屏模式",
        qrCaption: "任意手机扫码即刻加入牌桌",
        copyJoin: "复制加入链接",
        tvBtn: "开启大屏视图",
        audienceBtn: "以观众席加入",
        playersLabel: "在座玩家",
        audienceLabel: "观众席",
        tvLabel: "已连大屏",
        wsStatus: "实时联机中",
        localStatus: "同浏览器同步",
        offlineStatus: "本地单机牌桌",
        voteNextTitle: "投票决定下一款",
        voteNextBtn: "投票下款",
        voteCast: "已完成投票",
        eyesUpTitle: "请抬头看主屏幕",
      },
      asyncRelay: {
        title: "异步回合接力",
        sub: "走完你的这一步，复制链接扔进群聊，随时随地继续对局。",
        createBtn: "复制回合链接",
        copied: "回合链接已复制",
        waitingFor: "等待 {name} 落子",
        turnBadge: "第 {turn} 手",
        resumeCta: "轮到你接力",
      },
      supporter: {
        title: "赞助工坊",
        sub: "全部 100 款游戏永久免费。支持者帮助我们持续打磨全新手写题库与质感舞台。",
        freeTitle: "永久免费",
        passTitle: "工坊赞助通行证",
        openBtn: "赞助说明",
        closeBtn: "返回牌桌",
        thanksNote: "感谢你一起守护无广告、全年龄友好的 CouchLobby。",
      },
    },

    v11: {
      greeting: {
        morning: "早安 — 咖啡正暖，今日新题已备妥。",
        afternoon: "午安 — 丝绒牌桌已拂拭如新。",
        evening: "晚上好 — 沙龙暖灯已经点亮。",
        lateNight: "深夜客厅 — 拉把椅子，再来一局吧。",
      },
      parlor: {
        status: "暖灯已亮 · 100 桌待开",
      },
      table: {
        title: "客厅大圆桌",
        openSeat: "空位待坐",
        pullChair: "拉把椅子入座",
        castTv: "投屏至客厅电视",
        balcony: "二楼观战席",
        joinOther: "加入其他牌桌",
      },
      maitre: {
        kicker: "桌边司仪",
        deal: "发牌今晚三连局",
      },
      curtain: {
        enter: "大幕正在拉开",
      },
      suspense: {
        hold: "屏住呼吸…",
        drumroll: "鼓点响起…",
        unmask: "即将揭晓…",
      },
      booth: {
        ambience: "环境底噪（黑胶与壁炉）",
        particles: "动态光影与粒子",
      },
    },
  };

  function resolvePath(obj, path) {
    if (!obj || typeof path !== "string") return undefined;
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length; i += 1) {
      if (cur == null || typeof cur !== "object") return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function interpolate(text, vars) {
    if (typeof text !== "string" || !vars || typeof vars !== "object") return text;
    return text.replace(/\{([a-zA-Z0-9_]+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) && vars[key] != null
        ? String(vars[key])
        : match;
    });
  }

  function get(path, lang, vars) {
    const activeLang = lang === "zh" || lang === "en" ? lang : root?.CL_STATE?.lang === "zh" ? "zh" : "en";
    const dict = activeLang === "zh" ? zh : en;
    let value = resolvePath(dict, path);
    if (value === undefined && activeLang !== "en") {
      value = resolvePath(en, path);
    }
    if (typeof value === "string") {
      return interpolate(value, vars);
    }
    return value !== undefined ? value : "";
  }

  const CL_VOICE = { en, zh, get };
  if (root) {
    root.CL_VOICE = CL_VOICE;
  }
})(typeof window !== "undefined" ? window : globalThis);
