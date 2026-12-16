(function(root) {
  'use strict';
  function mount(settings, read) {
    const native = root.Capacitor?.getPlatform?.() === 'android' ? root.Capacitor.Plugins?.WordWorldReminders : null;
    if (!native) return {sync:() => {}};

    const section = document.createElement('details');
    section.className = 'ww11-settings';
    section.innerHTML = `<summary>每日词汇提醒</summary>
      <label class="setting">系统通知<input type="checkbox" aria-label="启用每日任务提醒"></label>
      <label class="setting">提醒时间<input type="time" value="20:00"></label>
      <p class="caption" role="status">当天词汇任务完成后，跳过当天通知。</p>`;
    settings.append(section);
    const enabled = section.querySelector('input[type=checkbox]');
    const time = section.querySelector('input[type=time]');
    const status = section.querySelector('[role=status]');
    let previous;
    const format = n => [Math.floor(n / 60), n % 60].map(value => String(value).padStart(2, '0')).join(':');
    function present(value) {
      enabled.checked = value.enabled && value.allowed;
      time.value = format(value.minute);
      status.textContent = value.enabled && !value.allowed ? '请在 Android 设置允许 Word World 的通知。' :
        value.enabled ? '已开启。当天词汇任务完成后，跳过当天通知。' : '当天词汇任务完成后，跳过当天通知。';
    }
    async function configure() {
      const [hours, minutes] = (time.value || '20:00').split(':').map(Number);
      const requested = enabled.checked;
      enabled.disabled = time.disabled = true;
      try {
        const result = await native.configure({enabled:requested, minute:hours * 60 + minutes});
        present(result);
        if (requested && !result.allowed) status.textContent = '请在 Android 设置允许 Word World 的通知。';
        sync();
      } catch {
        status.textContent = '提醒设置未保存，请重试。';
      } finally {
        enabled.disabled = time.disabled = false;
      }
    }
    function sync(snapshot = read()) {
      const key = snapshot.day + '/' + snapshot.completed;
      if (key !== previous) {
        previous = key;
        native.setCompleted(snapshot).catch(() => { if (previous === key) previous = undefined; });
      }
    }
    function resume() {
      native.status().then(present).catch(() => {});
      previous = undefined;
      sync();
    }
    enabled.onchange = time.onchange = configure;
    document.addEventListener('visibilitychange', () => { if (!document.hidden) resume(); });
    Promise.resolve(root.Capacitor.Plugins?.App?.addListener?.('appStateChange', ({isActive}) => {
      if (isActive) resume();
    })).catch(() => {});
    resume();
    return {sync};
  }
  root.WordWorldDailyReminders = {mount};
})(window);
