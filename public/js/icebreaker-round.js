// Pure game state. Only the host's tab holds custom text, history and time.
/** @param {number} seed */
function randomSource(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

/** @param {string[]} items @param {() => number} random */
function shuffle(items, random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export class Deck {
  /** @param {string[]} presets */
  constructor(presets) {
    this.presets = presets;
    /** @type {string[]} */
    this.custom = [];
    /** @type {Set<string>} */
    this.seen = new Set();
    /** @type {Set<string>} */
    this.pending = new Set();
  }

  get questions() { return [...this.custom, ...this.presets]; }

  /** @param {string} input */
  add(input) {
    const question = input.normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!question || question.length > 160 || /[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/u.test(question)) {
      return 'Enter a question of 1–160 characters without control characters.';
    }
    if (this.questions.some(q => q.toLowerCase() === question.toLowerCase())) return 'That question is already in this deck.';
    if (this.custom.length >= 8) return 'Remove a custom question before adding another.';
    this.custom.push(question);
    this.pending.add(question);
    return '';
  }

  /** @param {string} question */
  remove(question) {
    this.custom = this.custom.filter(q => q !== question);
    this.seen.delete(question);
    this.pending.delete(question);
  }
}

export class Round {
  /** @param {Deck} deck @param {boolean} unique @param {number} seed @param {number} now */
  constructor(deck, unique, seed, now) {
    this.deck = deck;
    this.unique = unique;
    this.random = randomSource(seed);
    this.start = now;
    this.elapsed = 0;
    this.turn = 1;
    this.skipped = false;
    /** @type {'playing'|'paused'|'finished'|'ended'} */
    this.state = 'playing';
    /** @type {string[]} */
    this.history = [];
    /** @type {string[]} */
    this.bag = [];
    this.draw();
  }

  get seconds() { return Math.ceil((90000 - this.elapsed) / 1000); }
  get question() { return this.history[this.history.length - 1]; }

  draw() {
    const { questions, seen, pending } = this.deck;
    let question = pending.values().next().value;
    if (!question && this.unique) {
      if (!this.bag.length) {
        // A round draws at most six of 16+ prompts. At a cycle boundary,
        // defer this round's earlier picks without marking them used in the new cycle.
        if (seen.size === questions.length) seen.clear();
        this.bag = shuffle(questions.filter(q => !seen.has(q) && !this.history.includes(q)), this.random);
      }
      question = this.bag.shift();
    }
    question ??= questions[Math.floor(this.random() * questions.length)];
    pending.delete(question);
    seen.add(question);
    this.history.push(question);
  }

  /** @param {number} now @param {'tick'|'pause'|'resume'|'skip'|'end'} [action] */
  update(now, action = 'tick') {
    if (this.state === 'finished' || this.state === 'ended') return;
    if (this.state === 'playing') {
      this.elapsed = Math.min(90000, now - this.start);
      while (this.turn < 3 && this.elapsed >= this.turn * 30000) {
        this.turn++;
        this.skipped = false;
        this.draw();
      }
      if (this.elapsed === 90000) {
        this.state = 'finished';
        return;
      }
      if (action === 'skip' && !this.skipped) {
        this.draw();
        this.skipped = true;
      }
      if (action === 'pause') this.state = 'paused';
    } else if (action === 'resume') {
      this.start = now - this.elapsed;
      this.state = 'playing';
    }
    if (action === 'end') this.state = 'ended';
  }
}

// Sectors are centered on 12 o’clock, increasing clockwise. Never re-draw on animation events.
/** @param {number} previous @param {number} index @param {number} size */
export function spinAngle(previous, index, size) {
  return previous + 360 + (360 - (previous + index * 360 / size) % 360) % 360;
}
