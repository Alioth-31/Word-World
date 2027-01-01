(function (root) {
  'use strict';
  root.WordWorldVocabularySizeUI = { mount({ read, save, onComplete = () => {} }) {
    const V = root.WordWorldVocabularySize, $ = id => document.getElementById(id);
    const dialog = $('vocab-size-dialog'), body = $('vocab-size-body');
    const entry = $('vocab-size-open'), summary = $('vocab-size-summary');
    const header = $('vocab-size-step'), progress = $('vocab-size-progress');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const data = () => read().vocabularySize;
    const fmt = n => Number(n).toLocaleString('zh-CN');
    const interval = range => `${fmt(range[0])}–${fmt(range[1])} 词族`;
    let timer, clock, clockTick, appActive = true;

    function node(tag, text, className) {
      const element = document.createElement(tag);
      if (text !== undefined) element.textContent = text;
      if (className) element.className = className;
      return element;
    }

    function button(text, handler, className = 'vs-choice') {
      const element = node('button', text, className);
      element.type = 'button';
      element.onclick = handler;
      return element;
    }

    function sessionLabel(session) {
      if (session.version !== V.VERSION) return `${session.answers.length}/${session.items.length}`;
      if (session.phase === 'placement') return `预检测 ${session.placement.answers.length}/8`;
      return `已答 ${session.answers.length} 题`;
    }

    function refresh() {
      const { session, history } = data();
      const latest = history[0];
      summary.textContent = session ? `继续检测 · ${sessionLabel(session)}` :
        latest ? `最近约 ${fmt(latest.estimate)} 词族 · ${latest.at.slice(0, 10)}` : '通用英语 · 自适应检测';
    }

    function clear(step = '', fraction = 0) {
      pauseClock(true);
      clock = undefined;
      body.replaceChildren();
      body.dataset.page = step ? 'session' : 'intro';
      body.scrollTop = 0;
      header.textContent = step;
      progress.style.setProperty('--vs-progress', `${100 * fraction}%`);
      progress.hidden = !step;
    }

    function intro() {
      clear();
      const state = data();
      const introCard = node('section', undefined, 'vs-intro-card');
      introCard.append(node('p', '通用英语 · 20 个词频段', 'vs-kicker'),
        node('h2', '你的词汇量', 'vs-title'), node('p', '先用 8 题找到起点，再按词义作答。', 'vs-copy'));
      const bars = node('div', undefined, 'vs-art');
      bars.setAttribute('aria-hidden', 'true');
      for (let n = 0; n < 5; n++) bars.append(node('i'));
      introCard.append(bars);
      body.append(introCard);
      if (state.session) {
        body.append(button(`继续检测 · ${sessionLabel(state.session)}`, show, 'vs-primary'),
          button('放弃未完成检测', event => {
            const cancel = button('保留进度', () => {
              intro();
              body.querySelector('.vs-primary').focus();
            }, 'vs-quiet');
            const discard = button('确认放弃', () => {
              state.session = null;
              save();
              refresh();
              intro();
            }, 'vs-discard');
            const panel = node('div', undefined, 'vs-confirm');
            panel.append(node('p', '放弃后，本次作答无法恢复。已完成的检测报告会保留。'), cancel, discard);
            event.currentTarget.replaceWith(panel);
            cancel.focus();
          }, 'vs-quiet'));
      } else {
        for (const [mode, title] of [['quick', '快速检测'], ['full', '深入检测']]) {
          const option = button('', () => {
            state.session = V.create(mode, state.history);
            save();
            refresh();
            show();
          }, 'vs-mode');
          const { min, max } = V.limits[mode];
          option.append(node('strong', title), node('small', `${min}–${max} 道正式题`), node('span', '›', 'vs-arrow'));
          body.append(option);
        }
      }
      if (state.history.length) {
        const history = node('section', undefined, 'vs-history');
        history.append(node('h3', '历次检测'));
        for (const record of state.history.slice(0, 8)) {
          const option = button('', () => result(record), 'vs-history-row');
          const mode = record.mode === 'quick' ? '快速' : V.isAdaptiveReport(record.version) || record.version === V.PREVIEW_VERSION ? '深入' : '完整';
          option.append(node('strong', `约 ${fmt(record.estimate)} 词族`),
            node('small', `${record.at.slice(0, 10)} · ${mode}检测`), node('span', '›', 'vs-arrow'));
          history.append(option);
        }
        body.append(history);
      }
      body.append(node('p', '预检测可以跳过。正式题每题计时 15 秒，超时后仍可作答。请凭记忆选择，报告会显示首答用时。', 'vs-note'),
        node('p', '词频分层源自 Paul Nation 的 BNC/COCA 词族表（CC BY-SA 4.0）。', 'vs-note'));
    }

    function elapsedNow() {
      return Math.round(clock.elapsed + (clock.since == null ? 0 : performance.now() - clock.since));
    }

    function saveElapsed(ms) {
      if (!V.recordElapsed(clock.session, ms)) return false;
      clock.saved = ms;
      return true;
    }

    function paintClock() {
      const ms = elapsedNow(), remaining = V.RESPONSE_LIMIT_MS - ms;
      const overtime = remaining <= 0;
      const seconds = overtime ? Math.floor(-remaining / 1000) : Math.ceil(remaining / 1000);
      const stamp = `${overtime ? '+' : ''}${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      const label = overtime ? '超时用时' : '倒计时';
      if (clock.value.textContent !== stamp) {
        clock.value.textContent = stamp;
        clock.value.setAttribute('aria-label', `${label} ${stamp}`);
      }
      if (clock.label.textContent !== label) clock.label.textContent = label;
      clock.element.classList.toggle('vs-overtime', overtime);
      clock.element.classList.toggle('vs-urgent', !overtime && remaining <= 5000);
      clock.element.style.setProperty('--vs-clock-fill', `${Math.max(0, remaining) * 100 / V.RESPONSE_LIMIT_MS}%`);
      if (ms - clock.saved >= 5000 && saveElapsed(ms)) save();
    }

    function pauseClock(persist) {
      clearInterval(clockTick);
      clockTick = undefined;
      if (!clock || clock.since == null) return;
      clock.elapsed = elapsedNow();
      clock.since = null;
      if (saveElapsed(clock.elapsed) && persist) save();
    }

    function syncClock() {
      if (!clock) return;
      if (!dialog.open || document.hidden || !appActive) {
        pauseClock(true);
      } else if (clock.since == null) {
        clock.since = performance.now();
        paintClock();
        clockTick = setInterval(paintClock, 125);
      }
    }

    function questionMeta(session) {
      const meta = node('div', undefined, 'vs-question-meta');
      const live = session.answers.length >= 12 ? V.estimate(session) : null;
      if (live) {
        const estimate = node('div', undefined, 'vs-live-estimate');
        const figure = node('strong', fmt(live.point));
        figure.append(node('small', '词族'));
        estimate.append(node('p', '当前估计', 'vs-metric-label'), figure,
          node('p', `估计范围 ${interval(live.range)}`, 'vs-range'));
        meta.append(estimate);
      } else {
        const sampling = node('div', undefined, 'vs-sampling');
        sampling.append(node('p', '收集作答样本', 'vs-metric-label'),
          node('strong', '已答 ' + session.answers.length + ' 题'));
        meta.append(sampling);
      }
      if (session.cursor < session.answers.length) {
        meta.append(node('p', '修改作答', 'vs-reviewing'));
      } else {
        const element = node('div', undefined, 'vs-clock');
        const label = node('span', '倒计时');
        const value = node('span', undefined, 'vs-clock-value');
        value.setAttribute('role', 'timer');
        element.append(label, value);
        meta.append(element);
        const elapsed = V.elapsed(session);
        clock = { session, element, label, value, elapsed, saved: elapsed, since: null };
      }
      body.append(meta);
      if (clock) {
        paintClock();
        syncClock();
      }
    }

    function prompt(word, label, pos) {
      const section = node('section', undefined, 'vs-prompt');
      const title = node('h2', word, 'vs-word');
      title.lang = 'en';
      if (word.length > 11) title.classList.add('vs-long');
      title.tabIndex = -1;
      section.append(node('p', label, 'vs-kicker'), title);
      if (pos) section.append(node('p', pos, 'vs-pos'));
      body.append(section);
      title.focus({ preventScroll: true });
    }

    function advance(commit, chosen) {
      if (timer !== undefined) return;
      pauseClock(false);
      if (!commit()) {
        syncClock();
        return;
      }
      clock = undefined;
      if (chosen) chosen.setAttribute('aria-pressed', 'true');
      save();
      refresh();
      for (const control of body.querySelectorAll('button')) control.disabled = true;
      timer = setTimeout(() => {
        timer = undefined;
        if (dialog.open) show();
      }, reducedMotion.matches ? 0 : 110);
    }

    function showPlacement(session, question) {
      clear(`预检测 ${question.index}/${question.max}`, (question.index - 1) / question.max);
      const steps = node('div', undefined, 'vs-steps');
      steps.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < question.max; i++) {
        steps.append(node('i', undefined, i < question.index - 1 ? 'done' : i === question.index - 1 ? 'current' : ''));
      }
      body.append(steps);
      prompt(question.word, '你认识这个词吗？');
      const choices = node('div', undefined, 'vs-options');
      for (const [choice, label] of [['known', '认识'], ['unknown', '不认识'], ['unsure', '不确定']]) {
        choices.append(button(label, event => advance(() => V.answerPlacement(session, choice), event.currentTarget)));
      }
      body.append(choices, button('跳过预检测', () => advance(() => V.skipPlacement(session)), 'vs-quiet'));
    }

    function showQuestion(session, question) {
      const legacy = session.version !== V.VERSION;
      const index = legacy ? session.answers.length + 1 : question.index;
      const max = legacy ? session.items.length : question.max;
      clear(legacy ? `${index} / ${max}` : `第 ${index} 题`, (index - 1) / max);
      if (!legacy) questionMeta(session);
      prompt(question.word, '选择最符合的词义', question.pos);
      function response(text, choice, className) {
        const option = button(text, event => advance(() => V.answer(session, choice), event.currentTarget), className);
        option.setAttribute('aria-pressed', String(question.selected === choice));
        return option;
      }
      const choices = node('div', undefined, 'vs-options');
      question.options.forEach((text, index) => choices.append(response(text, index, 'vs-choice')));
      body.append(choices);
      if (legacy) {
        body.append(response('不认识 / 不确定', -1, 'vs-unknown'));
      } else {
        const alternatives = node('div', undefined, question.previous ? 'vs-alternatives vs-with-previous' : 'vs-alternatives');
        if (question.previous) alternatives.append(button('‹ 上一题', () => advance(() => V.goBack(session)), 'vs-previous'));
        alternatives.append(response('不认识', -1, 'vs-unknown'), response('不确定', -2, 'vs-unsure'));
        body.append(alternatives);
      }
    }

    function show() {
      const session = data().session;
      if (!session) return intro();
      const question = V.question(session);
      if (question?.stage === 'placement') return showPlacement(session, question);
      if (question) return showQuestion(session, question);
      const report = V.score(session);
      if (!report) return intro();
      function submit() {
        const record = V.finish(data());
        if (!record) return;
        save();
        refresh();
        result(record);
        onComplete(record);
      }
      if (session.version !== V.VERSION) return submit();
      clear('完成', 1);
      body.append(node('h2', '作答完成', 'vs-title'),
        node('p', `已答 ${report.total} 题 · 预计 ${interval(report.range)}`, 'vs-copy'),
        button('查看检测报告', submit, 'vs-primary'));
      if (V.canExtend(session)) {
        body.append(button('继续加测，缩小范围', () => advance(() => V.extend(session)), 'vs-quiet'));
      }
      body.append(button('‹ 上一题', () => advance(() => V.goBack(session)), 'vs-previous'));
    }

    function referenceLink([label, url]) {
      const link = node('a', label);
      link.href = url;
      if (!root.Capacitor?.isNativePlatform?.()) link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }

    function examPanel(range) {
      const panel = node('section', undefined, 'vs-exams');
      const readingA = V.readingAScore(read().paperPractice, root.WordWorldExamLibrary, root.WordWorldExamWords?.score);
      panel.append(node('h3', '考试分数参考'),
        node('p', '各项成绩以对应考试或完整模考为准。词汇研究采用不同的测验，样本范围供对照。', 'vs-copy'));
      for (const exam of V.examReferences(range)) {
        const card = node('section', undefined, 'vs-exam');
        card.append(node('h4', exam.name), node('p', exam.scale, 'vs-exam-scale'),
          node('p', exam.guidance, 'vs-exam-guide'));
        if (exam.id === 'english-i' && readingA) {
          card.append(node('p', `${readingA.year} 年 · 已核对真题 · 阅读 A ${readingA.points}/40 分`, 'vs-exam-measured'));
        }
        if (exam.study) {
          const { rows, note, link } = exam.study;
          const scores = rows.filter(row => row.overlaps).map(row => row.score);
          const details = node('details', undefined, 'vs-exam-study');
          const table = node('table');
          const header = table.createTHead().insertRow();
          for (const heading of ['样本总分', '词族范围']) {
            const cell = node('th', heading);
            cell.scope = 'col';
            header.append(cell);
          }
          const entries = table.createTBody();
          for (const row of rows) {
            const entry = entries.insertRow();
            if (row.overlaps) entry.dataset.overlaps = 'true';
            entry.append(node('td', row.score), node('td', interval(row.range)));
          }
          if (scores.length) card.append(node('p', `重叠样本的总分档 · ${scores.join('、')}`, 'vs-exam-overlap'));
          else card.append(node('p', '本次词族范围位于研究分组区间之外。', 'vs-exam-overlap'));
          details.append(node('summary', '查看研究分组'), node('p', note, 'vs-exam-guide'), table, referenceLink(link));
          card.append(details);
        }
        const links = node('div', undefined, 'vs-exam-links');
        links.append(...exam.links.map(referenceLink));
        card.append(links);
        panel.append(card);
      }
      return panel;
    }

    function result(record) {
      clear();
      body.dataset.page = 'result';
      const adaptive = V.isAdaptiveReport(record.version);
      const modelRange = adaptive || record.version === V.PREVIEW_VERSION;
      const overview = node('section', undefined, 'vs-result-overview');
      const figure = node('h2', fmt(record.estimate), 'vs-score');
      figure.append(node('small', '词族'));
      const scale = node('div', undefined, 'vs-result-scale'), segment = node('span'), point = node('i');
      const position = n => `${Math.max(0, Math.min(100, n / V.MAX * 100))}%`;
      segment.style.insetInlineStart = position(record.range[0]);
      segment.style.insetInlineEnd = position(V.MAX - record.range[1]);
      point.style.insetInlineStart = position(record.estimate);
      scale.setAttribute('aria-hidden', 'true');
      scale.append(segment, point);
      const axis = node('div', undefined, 'vs-result-axis');
      axis.setAttribute('aria-hidden', 'true');
      axis.append(node('span', '0'), node('span', fmt(V.MAX)));
      overview.append(node('p', '估计词汇量', 'vs-metric-label'), figure,
        node('p', `${modelRange ? '模型估计范围' : '抽样参考范围'} ${interval(record.range)}`, 'vs-range'), scale, axis);
      if (record.bandMastery?.length === 20) overview.append(node('p', '点估计按个位显示，以百位取整的范围表示不确定性。', 'vs-note'));
      body.append(overview, node('p', `${record.total} 题 · 正确 ${record.correct} · 错误 ${record.wrong} · ${adaptive ? '不认识' : '跳过'} ${record.unknown}${adaptive ? ` · 不确定 ${record.unsure}` : ''}`, 'vs-copy'), examPanel(record.range));
      if (record.timing?.timed > 0) {
        const { medianMs, correctMedianMs, timed, withinLimit } = record.timing;
        const time = ms => Number.isFinite(ms) ? `${(ms / 1000).toFixed(1)} 秒` : '—';
        const section = node('section', undefined, 'vs-timing');
        const metrics = node('dl');
        for (const [label, value] of [
          ['首答中位用时', time(medianMs)], ['首答正确题中位用时', time(correctMedianMs)],
          ['15 秒内首答', `${withinLimit} / ${timed} 题`]
        ]) {
          const metric = node('div');
          metric.append(node('dt', label), node('dd', value));
          metrics.append(metric);
        }
        section.append(node('h3', '作答用时'), metrics);
        body.insertBefore(section, body.querySelector('.vs-exams'));
      }
      const chart = node('section', undefined, 'vs-chart');
      chart.append(node('h3', '词频层级作答'));
      for (const section of record.sections) {
        const row = node('div', undefined, 'vs-band'), bar = node('div', undefined, 'vs-bar'), fill = node('i');
        fill.style.width = section.n ? `${100 * section.correct / section.n}%` : '0%';
        bar.append(fill);
        row.append(node('span', `${section.lo}–${section.hi}K`), bar, node('b', section.n ? `${section.correct}/${section.n}` : '—'));
        chart.append(row);
      }
      body.insertBefore(chart, body.querySelector('.vs-exams'));
      const [basic] = record.sections;
      body.append(node('h3', '学习建议', 'vs-section-title'),
        node('p', !basic.n ? '可以用本次词频层级作答回顾需要巩固的义项。' :
          basic.correct / basic.n < .8 ? '可以先巩固高频词的常见义项。' : '可以结合陌生语境和搭配，检查自己对高频词的理解。', 'vs-copy'),
        node('p', record.version === V.VERSION ? `本次从 ${V.bank.length} 道题中抽样。估计范围仍待真实作答校准。` :
          '本报告保留当时的测评结果。复测可能遇到已见题目。', 'vs-note'));
      const answers = V.review(record);
      if (answers.length) {
        const details = node('details', undefined, 'vs-review'), list = node('ol');
        for (const item of answers) {
          const row = node('li'), word = node('strong', item.word);
          word.lang = 'en';
          row.append(word, node('p', `${item.pos} ${item.meaning}`),
            node('p', `作答 ${item.answer}${item.none ? ' · 本题正确选项为「没有正确答案」' : ''}`, 'vs-note'));
          list.append(row);
        }
        details.append(node('summary', '查看答案'), list);
        body.insertBefore(details, body.querySelector('.vs-exams'));
      }
      body.append(button('返回检测记录', intro, 'vs-primary'));
    }

    entry.onclick = () => { intro(); dialog.showModal(); };
    function back() {
      const keep = body.querySelector('.vs-confirm .vs-quiet');
      if (keep) keep.click();
      else if (body.dataset.page === 'result') intro();
      else dialog.close();
    }
    $('vocab-size-close').onclick = back;
    dialog.addEventListener('cancel', event => { event.preventDefault(); back(); });
    dialog.addEventListener('close', () => {
      pauseClock(true);
      clock = undefined;
      clearTimeout(timer);
      timer = undefined;
      refresh();
      entry.focus({ preventScroll: true });
    });
    document.addEventListener('visibilitychange', syncClock);
    root.addEventListener('pagehide', () => pauseClock(true));
    root.addEventListener('pageshow', syncClock);
    const app = root.Capacitor?.Plugins?.App;
    if (app?.addListener) Promise.resolve().then(() => app.addListener('appStateChange', ({ isActive }) => {
      appActive = isActive;
      syncClock();
    })).catch(() => {});
    refresh();
    return { refresh };
  } };
})(window);
