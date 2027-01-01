(function (root) {
  'use strict';
  function envelope(samples) {
    const levels = [];
    let max = 0;
    for (let i = 0; i < 48; i++) {
      const from = Math.floor(i * samples.length / 48), to = Math.floor((i + 1) * samples.length / 48);
      let sum = 0;
      for (let j = from; j < to; j++) sum += samples[j] * samples[j];
      const level = Math.sqrt(sum / Math.max(1, to - from));
      levels.push(level);
      max = Math.max(max, level);
    }
    if (max < 0.003) return '';
    return levels.map(level => Math.round(35 * Math.sqrt(level / max)).toString(36)).join('');
  }

  function createCapture(env, onState, onTake) {
    let session;
    function release(take) {
      env.clearTimeout(take.timer);
      for (const track of take.stream?.getTracks() || []) track.stop();
    }

    function cancel() {
      const take = session;
      session = null;
      if (!take) return;
      if (take.recorder?.state === 'recording') take.recorder.stop();
      release(take);
    }

    function stop() {
      const take = session;
      if (!take?.recorder || take.recorder.state !== 'recording') return;
      onState('processing');
      take.recorder.stop();
      release(take);
    }

    async function start() {
      if (session) return;
      if (!env.navigator.mediaDevices?.getUserMedia || !env.MediaRecorder || !env.OfflineAudioContext) {
        onState('error', '当前设备无法录音，仍可听原声。');
        return;
      }
      const take = {};
      session = take;
      onState('pending');
      function fail(message) {
        if (session !== take) return;
        cancel();
        onState('error', message);
      }
      try {
        take.stream = await env.navigator.mediaDevices.getUserMedia({ audio: true });
        if (session !== take) { release(take); return; }
        const recorder = take.recorder = new env.MediaRecorder(take.stream);
        const chunks = [];
        recorder.ondataavailable = e => {
          if (session === take && e.data.size) chunks.push(e.data);
        };
        recorder.onerror = () => fail('录音中断了，请重试。');
        recorder.onstop = async () => {
          if (session !== take) return;
          release(take);
          try {
            const blob = new env.Blob(chunks, { type: recorder.mimeType });
            const ctx = new env.OfflineAudioContext(1, 1, 48000);
            const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
            if (session !== take) return;
            const bars = envelope(audio.getChannelData(0));
            if (!bars || audio.duration < 0.18) { fail('没听清，请靠近麦克风再读一次。'); return; }
            session = null;
            onTake(blob, { bars, ms: Math.round(audio.duration * 1000) });
          } catch {
            fail('录音太短或无法读取，请再试一次。');
          }
        };
        recorder.start();
        take.timer = env.setTimeout(stop, 8000);
        onState('recording');
      } catch (error) {
        fail(error.name === 'NotAllowedError'
          ? '麦克风未授权。可在应用权限中允许录音，也可以只听原声。'
          : '麦克风不可用，请检查是否被其他应用占用。');
      }
    }
    return { start, stop, cancel };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { envelope, createCapture };
    return;
  }
  const $ = id => root.document.getElementById(id);
  const audio = root.WordWorldPronunciation;
  const dialog = $('voice-compare'), record = $('voice-record'), pair = $('voice-pair');
  const status = $('voice-status'), original = $('voice-original'), own = $('voice-own');
  let mode, url, tick, model, user;

  function listenButton(label, src, { bars, ms }, feedback) {
    const button = root.document.createElement('button');
    button.type = 'button';
    button.className = 'voice-track';
    const text = root.document.createElement('span'), wave = root.document.createElement('span');
    const duration = root.document.createElement('small');
    text.textContent = label;
    duration.textContent = (ms / 1000).toFixed(1) + ' 秒';
    wave.className = 'voice-bars';
    wave.setAttribute('aria-hidden', 'true');
    for (const sample of bars) {
      const bar = root.document.createElement('i');
      bar.style.height = Math.max(5, parseInt(sample, 36) / 35 * 100) + '%';
      wave.append(bar);
    }
    button.append(text, wave, duration);
    let frame;
    function play(rate = 1, ended) {
      audio.playAudio(src, rate, (state, message, player) => {
        const playing = state === 'playing';
        button.setAttribute('aria-pressed', String(playing));
        text.textContent = playing ? '停止' : label;
        if (state === 'error') feedback.textContent = message;
        root.cancelAnimationFrame(frame);
        function paint() {
          const n = playing ? player.currentTime * 1000 / ms * bars.length : 0;
          for (let i = 0; i < bars.length; i++) wave.children[i].classList.toggle('played', i < n);
          if (playing) frame = root.requestAnimationFrame(paint);
        }
        paint();
      }, ended);
    }
    button.onclick = () => {
      if (button.getAttribute('aria-pressed') === 'true') audio.stop();
      else play();
    };
    return { button, play };
  }

  function setMode(next, message) {
    mode = next;
    root.clearInterval(tick);
    const busy = ['pending', 'recording', 'processing'].includes(mode);
    for (const b of dialog.querySelectorAll('.voice-model button, #voice-pair')) b.disabled = busy;
    record.disabled = next === 'processing';
    record.textContent = next === 'pending' ? '取消' : next === 'recording' ? '停止录音'
      : next === 'processing' ? '正在处理…' : url ? '重新录音' : '开始录音';
    record.classList.toggle('recording', next === 'recording');
    status.textContent = message || (next === 'pending' ? '正在请求麦克风权限…'
      : next === 'processing' ? '正在准备回放…' : '先听真人原声，再试着读一遍。');
    if (next === 'recording') {
      const start = Date.now();
      const update = () => { status.textContent = '正在录音 · ' + Math.max(0, 8 - Math.floor((Date.now() - start) / 1000)) + ' 秒后停止'; };
      update();
      tick = root.setInterval(update, 250);
    }
  }
  function dropTake() {
    if (url) root.URL.revokeObjectURL(url);
    url = user = null;
    own.replaceChildren();
    pair.hidden = true;
  }
  const capture = createCapture(root, setMode, (blob, shape) => {
    dropTake();
    url = root.URL.createObjectURL(blob);
    user = listenButton('我的', url, shape, status);
    own.append(user.button);
    pair.hidden = false;
    setMode('ready', '先听原声，再听自己的重音和停顿。');
  });
  record.onclick = () => {
    audio.stop();
    if (mode === 'recording') capture.stop();
    else if (mode === 'pending') { capture.cancel(); setMode('ready'); }
    else void capture.start();
  };
  pair.onclick = () => model.play(1, () => user?.play());

  function clear() {
    capture.cancel();
    audio.stop();
    root.clearInterval(tick);
    dropTake();
    original.replaceChildren();
    $('voice-word').textContent = $('voice-role').textContent = status.textContent = '';
    model = null;
  }
  function close() {
    if (!dialog.open) return;
    clear();
    dialog.close();
  }
  dialog.querySelector('.system-close').onclick = close;
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => { if (!dialog.open && model) clear(); });
  root.addEventListener('pagehide', close);
  root.document.addEventListener('visibilitychange', () => { if (root.document.hidden) close(); });
  root.WordWorldShadowing = {
    listenButton,
    open(word, clip, role) {
      audio.stop();
      $('voice-word').textContent = word;
      $('voice-role').textContent = role || '';
      model = listenButton('原声', audio.url(clip), clip, status);
      original.replaceChildren(model.button);
      setMode('ready');
      dialog.showModal();
      dialog.scrollTop = 0;
      model.play();
    }
  };
})(typeof window === 'object' ? window : globalThis);
