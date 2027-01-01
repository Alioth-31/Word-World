(function (root) {
  'use strict';
  const pluginName = 'WordWorldSpeech';
  const english = /^en(?:[-_]|$)/i;
  const american = /^en[-_]US$/i;

  const roles = { n: '名词', v: '动词', adj: '形容词', adv: '副词', 'n/adj': '名 / 形', 'v/adj': '动 / 形',
    'adj/adv': '形 / 副', present: '原形', past: '过去式', metal: '金属', guide: '引导' };

  function recordings(env, text) {
    const word = text.trim().replace(/’/g, "'").replace(/\s+/g, ' ');
    if (/^(?:Polish|US|IT|AI)$/.test(word)) return [];
    const key = word.toLowerCase();
    const words = env.WordWorldRecordings?.words;
    return words && Object.hasOwn(words, key) ? words[key] : [];
  }

  function choose(clips, pos, sense = '', roleHint) {
    if (roleHint) {
      const match = clips.find(clip => clip.role === roleHint);
      if (match) return match;
    }
    const role = /铅/.test(sense) ? 'metal' : String(pos || '').trim().toLowerCase().replace(/\.$/, '');
    return clips.find(item => item.role.split('/').includes(role)) || clips[0];
  }

  function clipUrl(env, clip) {
    const base = env.location?.pathname.endsWith('/preview.html') ? '../web/dist/' : './';
    return base + 'recordings/' + clip.id + '.ogg';
  }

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

    function playAudio(src, rate, notify, ended) {
      stop();
      const playback = { notify };
      active = playback;
      const fail = () => {
        if (active !== playback) return;
        playback.cancel?.();
        finish(playback, 'error', '录音未能播放，请重试。');
      };
      try {
        const player = new env.Audio(src);
        player.preservesPitch = true;
        player.playbackRate = rate;
        playback.cancel = () => {
          player.onerror = player.onended = player.onplaying = null;
          player.pause();
        };
        player.onended = () => {
          if (active !== playback) return;
          finish(playback, 'idle');
          ended?.();
        };
        player.onerror = fail;
        player.onplaying = () => env.clearTimeout(playback.timer);
        playback.timer = env.setTimeout(fail, 9000);
        notify('playing', '', player);
        player.play().catch(fail);
      } catch {
        fail();
      }
    }

    function play(text, rate, notify, clip = recordings(env, text)[0]) {
      const value = text.trim();
      if (!value) return;
      if (clip) {
        playAudio(clipUrl(env, clip), rate, notify);
        return;
      }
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

    return { play, playAudio, stop };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { createPlayback, recordings, choose, clipUrl, roles };
    return;
  }

  const playback = createPlayback(root);
  const element = (tag, text = '') => {
    const node = root.document.createElement(tag);
    node.textContent = text;
    return node;
  };

  function byContext(word, pos, sense, cueKey, clips = recordings(root, word)) {
    const hint = cueKey && root.WordWorldRecordings?.contexts?.[word.toLowerCase()]?.[cueKey];
    return choose(clips, pos, sense, hint);
  }

  function controls({ word, example, exampleLabel, pos, sense, cueKey }) {
    const host = element('div');
    host.className = 'ww-pronunciation';
    const feedback = element('p');
    feedback.className = 'ww-pronunciation-status';
    feedback.setAttribute('role', 'status');
    const clips = word ? recordings(root, word) : [];
    let selected = word && byContext(word, pos, sense, cueKey, clips);
    function pair(text, isWord) {
      const recorded = isWord && selected;
      const normal = recorded ? '真人发音' : isWord ? '系统朗读' : exampleLabel || (word ? '朗读例句' : '朗读');
      const caption = recorded || isWord ? normal : '系统' + normal;
      for (const rate of [1, recorded ? 0.78 : 0.72]) {
        const label = rate === 1 ? caption : '慢速';
        const title = (rate === 1 ? '' : '慢速') + caption + (isWord ? ' · ' + text : '');
        const button = element('button', label);
        button.type = 'button';
        button.dataset.speed = rate === 1 ? 'normal' : 'slow';
        button.dataset.source = recorded ? 'recording' : 'system';
        button.title = title;
        button.setAttribute('aria-label', title);
        button.onclick = () => {
          if (button.dataset.playing) { playback.stop(); return; }
          playback.play(text, rate, (status, message) => {
            const playing = status === 'playing';
            if (playing) button.dataset.playing = 'true';
            else delete button.dataset.playing;
            button.setAttribute('aria-label', playing ? '停止播放' : title);
            button.textContent = playing ? '停止' : label;
            feedback.textContent = status === 'error' ? message : '';
            feedback.dataset.state = status;
          }, isWord ? selected : null);
        };
        host.append(button);
      }
    }

    if (word?.trim()) pair(word, true);
    if (selected && root.WordWorldShadowing) {
      const mic = element('button', '跟读');
      mic.className = 'ww-shadow-open';
      mic.type = 'button';
      mic.setAttribute('aria-label', '跟读对照 · ' + word);
      mic.onclick = () => root.WordWorldShadowing.open(word, selected, roles[selected.role]);
      host.append(mic);
    }
    if (clips.length > 1) {
      const picker = element('select');
      picker.className = 'ww-voice-role';
      picker.setAttribute('aria-label', '选择读音 · ' + word);
      for (const clip of clips) {
        const option = element('option', roles[clip.role]);
        option.value = clip.role;
        option.selected = selected === clip;
        picker.append(option);
      }
      picker.onchange = () => {
        playback.stop();
        selected = clips[picker.selectedIndex];
        host.querySelector('button').click();
      };
      host.append(picker);
    }
    if (example?.trim()) pair(example, false);
    host.append(feedback);
    return host;
  }

  root.addEventListener('pagehide', playback.stop);
  root.document.addEventListener('visibilitychange', () => {
    if (root.document.hidden) playback.stop();
  });
  root.WordWorldPronunciation = {
    controls, stop: playback.stop, playAudio: playback.playAudio,
    recording: byContext,
    url: clip => clipUrl(root, clip), roles
  };
})(typeof window === 'object' ? window : globalThis);
