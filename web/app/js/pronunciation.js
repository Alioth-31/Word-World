(function (root) {
  'use strict';
  const pluginName = 'WordWorldSpeech';
  const english = /^en(?:[-_]|$)/i;
  const american = /^en[-_]US$/i;

  function createPlayback(env) {
    let active;

    function finish(playback, status, message = '') {
      if (playback !== active) return;
      active = undefined;
      env.clearTimeout?.(playback.timer);
      playback.notify(status, message);
    }

    function stop() {
      if (!active) return;
      const playback = active;
      finish(playback, 'idle');
      playback.cancel?.();
    }

    function play(text, rate, notify) {
      const value = text.trim();
      if (!value) return;
      stop();
      const playback = { notify };
      active = playback;
      notify('playing', '正在朗读…');
      const cap = env.Capacitor;
      const android = cap?.getPlatform?.() === 'android';
      const native = android && cap.isPluginAvailable?.(pluginName) && cap.Plugins[pluginName];

      function fallback(nativeError) {
        if (active !== playback) return;
        const synthesis = env.speechSynthesis;
        const Utterance = env.SpeechSynthesisUtterance;
        const unavailable = android
          ? '语音引擎不可用。请在系统设置的文字转语音选项中启用引擎并安装英语语音。'
          : '这个浏览器暂不能朗读。请使用支持语音合成的浏览器。';
        const missingVoice = '没有可用的英语语音。请在系统设置中安装英语语音。';
        const failed = '朗读失败，请检查系统语音设置后重试。';
        const nativeMessage = nativeError?.code === 'voice' ? missingVoice
          : nativeError?.code === 'engine' ? unavailable : failed;
        const fail = message => finish(playback, 'error', nativeError ? nativeMessage : message);
        if (!synthesis || !Utterance) { fail(unavailable); return; }

        try {
          const voices = synthesis.getVoices();
          const available = voices.filter(voice => english.test(voice.lang));
          const local = available.filter(voice => voice.localService);
          const voice = local.find(item => american.test(item.lang)) || local[0]
            || available.find(item => american.test(item.lang)) || available[0];
          if (voices.length && !voice) { fail(missingVoice); return; }
          const utterance = new Utterance(value);
          utterance.lang = voice?.lang || 'en-US';
          if (voice) utterance.voice = voice;
          utterance.rate = rate;
          utterance.onstart = () => env.clearTimeout(playback.timer);
          utterance.onend = () => finish(playback, 'idle');
          utterance.onerror = event => {
            if (['canceled', 'interrupted'].includes(event.error)) finish(playback, 'idle');
            else fail(['language-unavailable', 'voice-unavailable'].includes(event.error) ? missingVoice : failed);
          };
          playback.cancel = () => synthesis.cancel();
          playback.timer = env.setTimeout(() => { fail(failed); synthesis.cancel(); }, 10000);
          synthesis.speak(utterance);
        } catch {
          fail(failed);
        }
      }

      if (native) {
        playback.cancel = () => { void native.stop().catch(() => {}); };
        native.speak({ text: value, rate }).then(() => finish(playback, 'idle'), fallback);
      } else {
        fallback();
      }
    }

    return { play, stop };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { createPlayback };
    return;
  }

  const playback = createPlayback(root);
  function controls({ word, example }) {
    const host = root.document.createElement('div');
    host.className = 'ww-pronunciation';
    const feedback = root.document.createElement('p');
    feedback.className = 'ww-pronunciation-status';
    feedback.setAttribute('role', 'status');
    for (const [text, noun] of [[word, '单词'], [example, '例句']]) {
      if (!text?.trim()) continue;
      for (const [verb, rate] of [['朗读', 1], ['慢读', 0.72]]) {
        const button = root.document.createElement('button');
        const label = verb + noun;
        button.type = 'button';
        button.textContent = label;
        button.onclick = () => {
          if (button.dataset.playing) { playback.stop(); return; }
          playback.play(text, rate, (status, message) => {
            if (status === 'playing') button.dataset.playing = 'true';
            else delete button.dataset.playing;
            button.textContent = status === 'playing' ? '停止朗读' : label;
            feedback.textContent = message;
            feedback.dataset.state = status;
          });
        };
        host.append(button);
      }
    }
    host.append(feedback);
    return host;
  }

  root.addEventListener('pagehide', playback.stop);
  root.document.addEventListener('visibilitychange', () => {
    if (root.document.hidden) playback.stop();
  });
  root.WordWorldPronunciation = { controls, stop: playback.stop };
})(typeof window === 'object' ? window : globalThis);
