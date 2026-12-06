(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./vocabulary-size-data.js'), require('./vocabulary-size-extra-data.js'), require('./vocabulary-size-legacy.js'), require('./vocabulary-size-estimator.js'));
  } else {
    root.WordWorldVocabularySize = factory(root.WordWorldVocabularySizeBank, root.WordWorldVocabularySizeExtraBank, root.WordWorldVocabularySizeLegacy, root.WordWorldVocabularySizeEstimator);
  }
})(typeof window === 'undefined' ? null : window, function (originalBank, extraBank, legacy, model) {
  'use strict';
  const VERSION = 'bnc-coca-20k-adaptive-2', MAX = 20000, PLACEMENT_LENGTH = 8;
  const PREVIOUS_ADAPTIVE = 'bnc-coca-20k-adaptive-1';
  const PREVIEW_VERSION = 'bnc-coca-adaptive-pilot-2';
  const RESPONSE_LIMIT_MS = 15000;
  const limits = { quick: { min: 28, max: 52, width: 3600 }, full: { min: 48, max: 100, width: 2700 } };
  const bank = [...originalBank, ...extraBank];
  const isAdaptiveReport = version => version === VERSION || version === PREVIOUS_ADAPTIVE;
  const byWord = new Map(bank.map(item => [item.word, item]));
  const noneItems = new Set([
    'really', 'cool', 'map', 'language', 'embrace', 'thorough', 'bubble', 'lyric', 'smuggle', 'nitrogen',
    'despise', 'dialect', 'vampire', 'duo', 'kayak', 'squirt', 'pare', 'helix', 'giraffe', 'extricate',
    'herbivore', 'raze', 'avarice', 'deface', 'frontispiece', 'vacuous', 'landlocked', 'octogenarian',
    'bifocal', 'abrogate', 'hansom', 'masseuse', 'southpaw', 'endotracheal', 'numerate', 'calendula',
    'tranship', 'cotyledon', 'goniometer', 'mentee'
  ]);
  const placementChoices = ['known', 'unknown', 'unsure'];
  const clamp = value => Math.min(MAX, Math.max(0, value));
  const fitted = new WeakMap();

  function shuffle(items, random) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.floor(random() * (i + 1)));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function seededRandom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function create(mode = 'quick', history = [], random = Math.random, now = new Date()) {
    const items = history[0]?.items;
    const priorWords = new Set(Array.isArray(items) ? items.map(item => item?.word) : []);
    const pool = shuffle(bank.map(item => item.word), random);
    pool.sort((a, b) => Number(priorWords.has(a)) - Number(priorWords.has(b)));
    const session = {
      version: VERSION, mode: mode === 'full' ? 'full' : 'quick', started: now.toISOString(),
      seed: Math.floor(random() * 4294967296) >>> 0, phase: 'placement', pool,
      placement: { words: [], answers: [] }, items: [], answers: [], cursor: 0,
      timing: { pendingMs: 0, firstResponses: [] }
    };
    nextPlacement(session);
    return session;
  }

  function placementTarget({ answers }) {
    const steps = [4, 3, 2, 2, 1, 1, 1, 1];
    return answers.reduce((target, choice, i) => {
      const shift = choice === 'known' ? steps[i] : choice === 'unknown' ? -steps[i] : 0;
      return Math.max(1, Math.min(20, target + shift));
    }, 6);
  }

  function nearBand(pool, target) {
    return pool.reduce((closest, word) => {
      const distance = Math.abs(byWord.get(word).band - target);
      return closest == null || distance < Math.abs(byWord.get(closest).band - target) ? word : closest;
    }, null);
  }

  function bandCounts(words) {
    const counts = Array(20).fill(0);
    for (const word of words) counts[byWord.get(word).band - 1]++;
    return counts;
  }

  function nextPlacement(session) {
    const used = new Set(session.placement.words);
    const counts = bandCounts(used);
    const pool = session.pool.filter(word => !used.has(word) && counts[byWord.get(word).band - 1] < 2);
    session.placement.words.push(nearBand(pool, placementTarget(session.placement)));
  }

  function startFormal(session, target) {
    session.phase = 'formal';
    const used = new Set(session.placement.words);
    addQuestion(session, nearBand(session.pool.filter(word => !used.has(word)), target));
  }

  function skipPlacement(session) {
    if (!validSession(session) || session.phase !== 'placement') return false;
    startFormal(session, 6);
    return true;
  }

  function answerPlacement(session, choice) {
    if (!validSession(session) || session.phase !== 'placement' || !placementChoices.includes(choice)) return false;
    session.placement.answers.push(choice);
    if (session.placement.answers.length === PLACEMENT_LENGTH) startFormal(session, placementTarget(session.placement));
    else nextPlacement(session);
    return true;
  }

  function answerKind(item, choice) {
    if (choice === -1) return 2;
    if (choice === -2) return 3;
    return item.order[choice] === 0 ? 0 : 1;
  }

  function fit(session) {
    const key = session.answers.join(',');
    const cached = fitted.get(session);
    if (cached?.key === key) return cached;
    const observations = session.answers.map((choice, i) => {
      const item = session.items[i];
      return [byWord.get(item.word).band - 1, answerKind(item, choice)];
    });
    const posterior = model.fit(observations);
    // Allow extra dispersion for this small, curated pilot bank.
    const margin = 1.96 * Math.sqrt(posterior.variance + .55 ** 2) * 1000;
    const point = posterior.mean * 1000;
    const range = [Math.floor(clamp(point - margin) / 100) * 100, Math.ceil(clamp(point + margin) / 100) * 100];
    const value = { key, point, range, gain: posterior.gain, flexibleWeight: posterior.flexibleWeight, observations };
    fitted.set(session, value);
    return value;
  }

  function estimate(session) {
    if (session?.version !== VERSION || !validSession(session) || !session.answers.length) return null;
    const { point, range } = fit(session);
    return { point: Math.round(point / 100) * 100, range: [...range] };
  }

  function addQuestion(session, word) {
    const random = seededRandom((session.seed ^ Math.imul(bank.indexOf(byWord.get(word)) + 1, 0x9e3779b1)) >>> 0);
    const none = noneItems.has(word) ? (random() < .25 ? 0 : 3) : -1;
    session.items.push({ word, none, order: shuffle([0, 1, 2, 3], random) });
  }

  function chooseNext(session, gain, flexibleWeight) {
    const words = session.items.map(item => item.word);
    const used = new Set([...session.placement.words, ...words]);
    const counts = bandCounts(words);
    const available = session.pool.filter(word => !used.has(word));
    const fewest = Math.min(...available.map(word => counts[byWord.get(word).band - 1]));
    // Cover all bands once, then regularly sample the least-tested bands.
    const balance = fewest === 0 || ((session.mode === 'full' || flexibleWeight > .5) && fewest < 2) || session.items.length % 3 === 2;
    let next = null, best = -Infinity;
    for (const word of available) {
      const band = byWord.get(word).band - 1;
      // Dense banks supply more items near the estimated level. Cap concentration
      // so a run of answers from that band cannot dominate the whole assessment.
      if (counts[band] >= fewest + 3 || (balance && counts[band] !== fewest)) continue;
      if (gain[band] > best) {
        next = word;
        best = gain[band];
      }
    }
    if (next) addQuestion(session, next);
  }

  function ensureNext(session) {
    if (session.items.length > session.answers.length) return;
    const mode = limits[session.mode];
    const count = session.answers.length;
    if (count >= mode.max) return;
    const { range, gain, flexibleWeight } = fit(session);
    if (count < mode.min || range[1] - range[0] > mode.width) chooseNext(session, gain, flexibleWeight);
  }

  const isChoice = choice => Number.isInteger(choice) && choice >= -2 && choice <= 3;
  const isTime = value => Number.isSafeInteger(value) && value >= 0;
  function validTiming(timing, count) {
    return timing == null || (isTime(timing.pendingMs) && Array.isArray(timing.firstResponses) &&
      timing.firstResponses.length === count && timing.firstResponses.every(
        entry => entry === null || (isTime(entry?.ms) && isChoice(entry.choice))));
  }

  function validSession(session) {
    if (session?.version === legacy.VERSION) return legacy.validSession(session);
    if (session?.version !== VERSION || !['quick', 'full'].includes(session.mode) || typeof session.started !== 'string' || !Number.isFinite(Date.parse(session.started)) ||
        !['placement', 'formal'].includes(session.phase) || !Number.isInteger(session.seed) || session.seed < 0 || session.seed > 4294967295) return false;
    const { items, answers, cursor, pool, placement } = session;
    if (!Array.isArray(pool) || pool.length !== bank.length || new Set(pool).size !== bank.length || !pool.every(word => byWord.has(word)) ||
        !Array.isArray(items) || !Array.isArray(answers) || !Number.isInteger(cursor) || cursor < 0 || cursor > answers.length ||
        items.length > limits[session.mode].max || answers.length > items.length || items.length > answers.length + 1 ||
        !answers.every(isChoice) || !validTiming(session.timing, answers.length) || !Array.isArray(placement?.words) || !Array.isArray(placement.answers) ||
        placement.words.length > PLACEMENT_LENGTH || placement.answers.length > placement.words.length ||
        placement.words.length - placement.answers.length > 1 || !placement.answers.every(choice => placementChoices.includes(choice))) return false;
    const used = new Set(placement.words);
    if (used.size !== placement.words.length || !placement.words.every(word => byWord.has(word)) ||
        bandCounts(used).some(count => count > 2)) return false;
    if (session.phase === 'placement') return items.length === 0 && placement.words.length === placement.answers.length + 1;
    if (!items.length) return false;
    return items.every(item => {
      if (!byWord.has(item?.word) || used.has(item.word)) return false;
      used.add(item.word);
      const none = noneItems.has(item.word) ? item.none === 0 || item.none === 3 : item.none === -1;
      return none && Array.isArray(item.order) && item.order.length === 4 && new Set(item.order).size === 4 &&
        item.order.every(index => Number.isInteger(index) && index >= 0 && index < 4);
    });
  }

  function question(session) {
    if (session?.version === legacy.VERSION) return legacy.question(session);
    if (!validSession(session)) return null;
    if (session.phase === 'placement') {
      return { stage: 'placement', word: session.placement.words.at(-1), index: session.placement.words.length, max: PLACEMENT_LENGTH };
    }
    const item = session.items[session.cursor];
    if (!item) return null;
    const { word, pos, options } = byWord.get(item.word);
    return {
      stage: 'formal', word, pos, options: item.order.map(i => i === item.none ? '没有正确答案' : options[i]),
      selected: session.answers[session.cursor], index: session.cursor + 1,
      max: limits[session.mode].max, previous: session.cursor > 0
    };
  }

  function answer(session, choice) {
    if (session?.version === legacy.VERSION) return legacy.answer(session, choice);
    if (!isChoice(choice) || !validSession(session) || session.phase !== 'formal' || !session.items[session.cursor]) return false;
    if (session.cursor === session.answers.length && session.timing) {
      const ms = session.timing.pendingMs;
      session.timing.firstResponses.push(ms ? { ms, choice } : null);
      session.timing.pendingMs = 0;
    }
    session.answers[session.cursor++] = choice;
    ensureNext(session);
    return true;
  }

  function goBack(session) {
    if (session?.version !== VERSION || !validSession(session) || session.phase !== 'formal' || !session.cursor) return false;
    session.cursor--;
    return true;
  }

  function elapsed(session) {
    return session.timing?.pendingMs ?? 0;
  }

  function recordElapsed(session, ms) {
    if (session?.version !== VERSION || !validSession(session) || session.phase !== 'formal' ||
        session.cursor !== session.answers.length || !session.items[session.cursor] || !isTime(ms)) return false;
    session.timing ??= { pendingMs: 0, firstResponses: Array(session.answers.length).fill(null) };
    session.timing.pendingMs = Math.max(ms, session.timing.pendingMs);
    return true;
  }

  function median(values) {
    if (!values.length) return null;
    values.sort((a, b) => a - b);
    return Math.round((values[Math.floor((values.length - 1) / 2)] + values[Math.floor(values.length / 2)]) / 2);
  }

  function timingSummary(session) {
    const first = session.timing?.firstResponses ?? [];
    const all = [], correct = [];
    for (const [index, entry] of first.entries()) {
      if (!entry) continue;
      all.push(entry.ms);
      if (answerKind(session.items[index], entry.choice) === 0) correct.push(entry.ms);
    }
    return all.length ? {
      timed: all.length, medianMs: median(all), correctMedianMs: median(correct),
      withinLimit: all.filter(ms => ms <= RESPONSE_LIMIT_MS).length
    } : null;
  }

  function score(session, now = new Date()) {
    if (session?.version === legacy.VERSION) return legacy.score(session, now);
    if (!validSession(session) || session.phase !== 'formal' || session.cursor !== session.items.length || session.answers.length !== session.items.length) return null;
    const { observations, range, point } = fit(session), total = observations.length;
    const mode = limits[session.mode];
    if (total < mode.min || (total < mode.max && range[1] - range[0] > mode.width)) return null;
    const outcomes = [0, 0, 0, 0];
    for (const [, kind] of observations) outcomes[kind]++;
    const [correct, wrong, unknown, unsure] = outcomes;
    const sections = model.sections.map(([lo, hi]) => {
      const selected = observations.filter(([band]) => band + 1 >= lo && band + 1 <= hi);
      return { lo, hi, n: selected.length, correct: selected.filter(([, kind]) => kind === 0).length };
    });
    return {
      version: VERSION, mode: session.mode, started: session.started, at: now.toISOString(),
      total, correct, wrong, unknown, unsure, estimate: Math.round(point / 100) * 100, range: [...range], sections,
      timing: timingSummary(session),
      answers: session.answers.slice(), items: session.items.map(item => ({ ...item, order: [...item.order] }))
    };
  }

  function review(result) {
    if (!isAdaptiveReport(result.version) || !Array.isArray(result.items) || !Array.isArray(result.answers)) return [];
    return result.items.slice(0, limits[result.mode].max).flatMap((item, index) => {
      const question = byWord.get(item?.word), answer = result.answers[index];
      if (!question || !Array.isArray(item.order) || !isChoice(answer)) return [];
      return [{
        word: question.word, pos: question.pos, meaning: question.options[0],
        answer: answer === -1 ? '不认识' : answer === -2 ? '不确定' :
          item.order[answer] === item.none ? '没有正确答案' : question.options[item.order[answer]],
        correct: answerKind(item, answer) === 0, none: item.none === 0
      }];
    });
  }

  function canExtend(session) {
    if (session?.version !== VERSION || session.mode !== 'quick') return false;
    const result = score(session);
    return Boolean(result && result.range[1] - result.range[0] > limits.full.width);
  }

  function extend(session) {
    if (!canExtend(session)) return false;
    session.mode = 'full';
    ensureNext(session);
    return true;
  }

  function normalize(value) {
    const rows = Array.isArray(value?.history) ? value.history : [];
    const history = rows.filter(row => (isAdaptiveReport(row?.version) || [legacy.VERSION, PREVIEW_VERSION].includes(row?.version)) && typeof row.at === 'string' && Number.isFinite(Date.parse(row.at)) &&
      Number.isFinite(row.estimate) && row.estimate >= 0 && row.estimate <= MAX && ['quick', 'full'].includes(row.mode) &&
      Array.isArray(row.sections) && row.sections.length === model.sections.length &&
      row.sections.every(section => Number.isFinite(section?.correct) && Number.isFinite(section.n) &&
        section.correct >= 0 && section.n >= section.correct && (section.n > 0 || row.version === PREVIEW_VERSION)) &&
      Array.isArray(row.range) && row.range.length === 2 && row.range.every(Number.isFinite)).slice(0, 30);
    let candidate = value?.session;
    if (candidate?.version === PREVIOUS_ADAPTIVE && Array.isArray(candidate.pool) &&
        candidate.pool.length === originalBank.length && Number.isInteger(candidate.seed)) {
      const extra = shuffle(extraBank.map(item => item.word), seededRandom(candidate.seed));
      candidate = { ...candidate, version: VERSION, pool: [...candidate.pool, ...extra] };
    }
    const session = validSession(candidate) ? candidate :
      legacy.validSession(value?.legacySession) ? value.legacySession : null;
    if (session?.version === VERSION && session.phase === 'formal') ensureNext(session);
    return { history, session };
  }

  function finish(data, now = new Date()) {
    const result = score(data.session, now);
    if (!result) return null;
    data.history = [result, ...data.history].slice(0, 30);
    data.session = null;
    return result;
  }

  return { VERSION, PREVIEW_VERSION, MAX, RESPONSE_LIMIT_MS, bank, limits, isAdaptiveReport, create, validSession, skipPlacement, answerPlacement, question, answer, goBack,
    elapsed, recordElapsed, estimate, score, review, canExtend, extend, normalize, finish };
});
