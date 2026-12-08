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
  const cetScoring = ['官方计分', 'https://cet.neea.edu.cn/html1/folder/19081/5124-1.htm'];
  const cetSyllabus = ['官方样卷与大纲', 'https://cet.neea.edu.cn/xhtml1/folder/16113/1588-1.htm'];
  const examData = [
    {
      id: 'cet4', name: '大学英语四级', scale: 'CET-4 · 710 分制',
      guidance: '报道分按常模换算。用整卷记录听力、阅读、写作与翻译表现。',
      links: [cetScoring, cetSyllabus],
      study: {
        note: 'Wang 与 Du（2014）按真实四级成绩分组，每组 30 名软件专业学生。右列是各组双语词汇测验均值上下各一个标准差，按百位外取整。',
        link: ['四级样本研究 · 表 2', 'https://ccsenet.org/journal/index.php/ijel/article/download/40678/23318#page=3'],
        rows: [['350–425', 4200, 6100], ['490–510', 5200, 7800], ['580–660', 6000, 8800]]
      }
    },
    {
      id: 'cet6', name: '大学英语六级', scale: 'CET-6 · 710 分制',
      guidance: '徐继明（2020）调查 208 名此前未通过六级的研一学生，六级平均 410.5 分。样本接受性词汇量均值为 4,220 个，采用该研究的词汇层级测试口径。',
      links: [cetScoring, cetSyllabus, [
        '六级样本研究',
        'https://bkqksj.oss-cn-beijing.aliyuncs.com/document/%E6%96%87%E6%B8%8A%28%E9%AB%98%E4%B8%AD%E7%89%88%29/202005/9a41d37e4c01587318430e9152207428.pdf#page=2'
      ]]
    },
    {
      id: 'english-i', name: '考研英语一', scale: '201 英语（一） · 100 分制',
      guidance: '阅读 A 共 20 题，每题 2 分，可用真题正确题数核算这 40 分。总分还需按整卷核对其他题型。',
      links: [
        ['教育部考试科目规定', 'https://www.moe.gov.cn/srcsite/A15/moe_778/s3261/202609/t20260923_1451734.html'],
        ['英语一真题与答案', 'https://kaoyan.eol.cn/shiti/yingyu/202312/t20231226_2551123.shtml']
      ]
    },
    {
      id: 'ielts', name: '雅思', scale: 'IELTS · 0–9 分制',
      guidance: '总分取听读写说四科平均后按半分档报告。学术类阅读答对 23 或 30 题时，官方给出的平均对应档为 6 或 7 分。',
      links: [
        ['官方评分说明', 'https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail'],
        ['官方练习', 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions']
      ],
      study: {
        note: '伦敦国王学院预科生样本按雅思总分分组。右列为词汇测验均值上下各一个标准差，按百位外取整。8.5 分组的样本只有 5 人。',
        link: ['雅思样本研究 · 图 4', 'https://www.reading.ac.uk/inform/-/media/project/functions/inform/documents/inform-issue18-2018.pdf#page=9'],
        rows: [
          ['5.5', 4500, 7300], ['6.0', 4900, 8300], ['6.5', 5500, 8300], ['7.0', 6100, 10300],
          ['7.5', 7700, 11300], ['8.0', 9200, 11800], ['8.5', 10200, 12000]
        ]
      }
    }
  ];

  function examReferences(range) {
    const validRange = Array.isArray(range) && range.length === 2 && range.every(Number.isFinite) &&
      range[0] >= 0 && range[0] <= range[1] && range[1] <= MAX;
    return examData.map(({ study, ...exam }) => {
      if (!study) return exam;
      const rows = study.rows.map(([score, low, high]) => ({
        score, range: [low, high], overlaps: validRange && range[0] <= high && low <= range[1]
      }));
      return { ...exam, study: { ...study, rows } };
    });
  }

  function readingAScore(records, library, scoreGroup) {
    if (!records || !Array.isArray(library?.years) || typeof library.groups !== 'function' || typeof scoreGroup !== 'function') return null;
    for (const year of library.years) {
      if (year < 2010) continue;
      const reading = library.groups(year).filter(group => group.type === 'reading');
      if (reading.length !== 4) continue;
      const scores = reading.map(group => {
        const record = records[group.key];
        return record?.checked === true ? scoreGroup(group, record.answers ?? {}) : null;
      });
      if (scores.every(score => score?.total === 5 && score.answered === 5)) {
        return { year, points: 2 * scores.reduce((sum, score) => sum + score.correct, 0) };
      }
    }
    return null;
  }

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
    const { gain, flexibleWeight, bandMastery } = posterior;
    const value = { key, point, range, gain, flexibleWeight, bandMastery, observations };
    fitted.set(session, value);
    return value;
  }

  function estimate(session) {
    if (session?.version !== VERSION || !validSession(session) || !session.answers.length) return null;
    const { point, range } = fit(session);
    return { point: Math.round(point), range: [...range] };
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

  function validItem(item) {
    if (!byWord.has(item?.word)) return false;
    const none = noneItems.has(item.word) ? item.none === 0 || item.none === 3 : item.none === -1;
    return none && Array.isArray(item.order) && item.order.length === 4 && new Set(item.order).size === 4 &&
      item.order.every(index => Number.isInteger(index) && index >= 0 && index < 4);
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
      if (!validItem(item) || used.has(item.word)) return false;
      used.add(item.word);
      return true;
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
    const { observations, range, point, bandMastery } = fit(session), total = observations.length;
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
      total, correct, wrong, unknown, unsure, estimate: Math.round(point), range: [...range], sections,
      bandMastery: [...bandMastery],
      timing: timingSummary(session),
      answers: session.answers.slice(), items: session.items.map(item => ({ ...item, order: [...item.order] }))
    };
  }

  function review(result) {
    if (!isAdaptiveReport(result?.version) || !['quick', 'full'].includes(result.mode) ||
        !Array.isArray(result.items) || !Array.isArray(result.answers)) return [];
    return result.items.slice(0, limits[result.mode].max).flatMap((item, index) => {
      const answer = result.answers[index];
      if (!validItem(item) || !isChoice(answer)) return [];
      const question = byWord.get(item.word);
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
    elapsed, recordElapsed, estimate, score, review, canExtend, extend, normalize, finish, examReferences, readingAScore };
});
