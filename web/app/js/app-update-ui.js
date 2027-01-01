(function (root) {
  'use strict';
  root.WordWorldUpdateUI = { mount(settings) {
    const $ = id => document.getElementById(id);
    settings.append($('app-update-about-template').content.cloneNode(true));
    const U = root.WordWorldUpdate;
    const cap = root.Capacitor;
    const android = cap?.getPlatform?.() === 'android';
    const app = android ? cap.Plugins?.App : null;
    const native = android ? cap.Plugins?.WordWorldUpdater : null;
    const dialog = $('app-update-dialog'), banner = $('app-update-reminder');
    const version = $('app-update-version'), status = $('app-update-status');
    const progress = $('app-update-progress'), action = $('app-update-action');
    const cancel = $('app-update-cancel'), later = $('app-update-later'), link = $('app-update-link');
    const signals = [document.querySelector('.sheet-launchers [data-view=profile]'), $('sheet-settings-tab'), $('app-update-check')]
      .filter(Boolean).map(control => {
        const dot = document.createElement('span');
        dot.className = 'app-update-dot';
        dot.hidden = true;
        dot.setAttribute('aria-hidden', 'true');
        const label = control.getAttribute('aria-label') || control.textContent.trim();
        control.append(dot);
        control.classList.add('app-update-indicator');
        return {control,dot,label};
      });
    function indicate(candidate) {
      const available = !!candidate?.downloadUrls.length;
      for (const {control,dot,label} of signals) {
        dot.hidden = !available;
        control.setAttribute('aria-label', available ? label + '，有版本更新' : label);
      }
    }
    let release, downloading = false, ready = false, installing = false, checking = false, restoring = false, remind = false;
    const checker = (async () => {
      let currentVersion = version.textContent.trim(), currentVersionCode = 0;
      try {
        const info = await app?.getInfo?.();
        if (info?.version) {
          U.compareVersions(info.version, currentVersion);
          currentVersion = info.version;
          currentVersionCode = Number(info.build) || 0;
          version.textContent = currentVersion;
          $('app-update-current').textContent = currentVersion;
        }
      } catch { /* Use bundled metadata if native app info is unavailable. */ }
      let storage;
      try { storage = root.localStorage; } catch { /* File previews can have no storage. */ }
      return U.createChecker({ currentVersion, currentVersionCode, storage });
    })();

    function showBanner() {
      banner.hidden = dialog.open || !release || !(remind || downloading);
      if (banner.hidden) return;
      $('app-update-remind-later').hidden = downloading;
      $('app-update-details').textContent = downloading ? '正在下载更新 · ' + progress.value + '%' :
        ready ? 'Word World ' + release.version + ' 可安装' : 'Word World ' + release.version + ' 可更新';
    }

    function setAction(label, handler) {
      action.textContent = label;
      action.onclick = handler;
      action.hidden = !label;
      action.disabled = false;
    }

    async function showRelease(candidate, offline = false) {
      release = candidate;
      const label = `发现正式版 ${release.version}${offline ? ' · 上次检查结果' : ''}`;
      status.textContent = label;
      $('app-update-release').hidden = false;
      $('app-update-size').textContent = release.size ? `APK ${(release.size / 1048576).toFixed(1)} MB` : '';
      $('app-update-notes-panel').hidden = !release.changelog;
      $('app-update-notes').textContent = release.changelog;
      link.href = release.releaseUrl;
      link.hidden = android;
      later.hidden = false;
      if (android && !release.downloadUrls.length) status.textContent += '。暂缺可校验的安装包。';
      if (android && !native) status.textContent += '。此构建缺少下载组件。';
      if (native?.restoreDownload && release.downloadUrls.length) {
        restoring = true;
        setAction('', null);
        status.textContent = '正在检查已下载的安装包…';
        try {
          const { version, versionCode, size, sha256 } = candidate;
          ready = (await native.restoreDownload({ version, versionCode, size, sha256 })).ready === true;
        } catch { ready = false; }
        restoring = false;
        status.textContent = ready ? '安装包已校验，准备安装。' : label;
        if (ready) {
          later.hidden = true;
          setAction('安装更新', install);
          return;
        }
      }
      setAction(native && release.downloadUrls.length ? '下载更新' : '', download);
    }

    async function checkNow() {
      if (ready || downloading || installing || checking || restoring) return;
      checking = true;
      release = null;
      remind = false;
      banner.hidden = true;
      $('app-update-release').hidden = true;
      later.hidden = link.hidden = true;
      setAction('', null);
      status.textContent = '正在检查更新…';
      const result = await (await checker).check(true);
      checking = false;
      indicate(result.release);
      if (result.release) {
        showRelease(result.release, result.status === 'error');
        return;
      }
      status.textContent = result.status === 'current' ? '当前已是最新正式版。' : '暂时无法检查更新，请检查网络后重试。';
      if (result.status === 'error') setAction('重试', checkNow);
    }

    async function checkInBackground() {
      if (document.hidden || checking || downloading || ready || installing || restoring) return;
      const controller = await checker;
      const result = await controller.check();
      if (dialog.open || checking || downloading || ready || installing || restoring) return;
      indicate(result.release);
      if (!result.release?.downloadUrls.length || !controller.shouldRemind(result.release)) {
        remind = false;
        banner.hidden = true;
        return;
      }
      release = result.release;
      remind = true;
      showBanner();
    }

    async function defer() {
      if (release) (await checker).defer(release);
      remind = false;
      banner.hidden = true;
      dialog.close();
    }

    async function download() {
      if (downloading || checking || !release) return;
      const requested = release;
      checking = true;
      status.textContent = '正在确认正式版本…';
      setAction('', null);
      const verified = await (await checker).check(true);
      checking = false;
      if (verified.status === 'error') {
        status.textContent = '暂时无法确认正式版本，请检查网络后重试。';
        setAction('重新下载', download);
        return;
      }
      if (verified.status !== 'available') {
        release = null;
        remind = false;
        indicate();
        banner.hidden = true;
        later.hidden = link.hidden = true;
        $('app-update-release').hidden = true;
        status.textContent = '该更新已停止分发。';
        return;
      }
      if (verified.release.versionCode !== requested.versionCode || verified.release.sha256 !== requested.sha256) {
        await showRelease(verified.release);
        return;
      }
      release = verified.release;
      downloading = true;
      status.textContent = '正在下载安装包…';
      progress.value = 0;
      progress.hidden = false;
      $('app-update-bytes').hidden = false;
      $('app-update-bytes').textContent = '0%';
      cancel.hidden = false;
      cancel.disabled = false;
      later.hidden = true;
      setAction('', null);
      try {
        const { version, versionCode, size, sha256, downloadUrls } = release;
        await native.download({ version, versionCode, size, sha256, url: downloadUrls[0] });
        ready = true;
        status.textContent = '安装包已校验，准备安装。';
        setAction('安装更新', install);
      } catch (error) {
        const messages = {
          CANCELED: '下载已取消。', INTEGRITY: '安装包大小或文件摘要校验失败。',
          PACKAGE: '安装包的包名或签名与当前应用不符。', VERSION: '安装包版本无法覆盖升级。',
          STORAGE: '无法保存安装包，请检查设备可用空间。', SOURCE: '无法验证安装包的下载来源。'
        };
        status.textContent = messages[error?.code] || '下载失败，请检查网络后重试。';
        later.hidden = false;
        setAction('重新下载', download);
      } finally {
        downloading = false;
        if (!dialog.open && ready) remind = true;
        $('app-update-bytes').hidden = progress.hidden = cancel.hidden = true;
        showBanner();
      }
    }

    async function install() {
      if (!ready || installing) return;
      installing = true;
      action.disabled = true;
      try {
        const result = await native.install();
        status.textContent = result.status === 'permission'
          ? '请在系统设置允许 Word World 安装应用，返回后点「安装更新」。'
          : '请在 Android 安装器确认更新。';
      } catch (error) {
        if (error?.code === 'MISSING') {
          ready = false;
          status.textContent = '安装包已被清理，请重新下载。';
          setAction('重新下载', download);
          later.hidden = false;
        } else status.textContent = '无法打开 Android 安装器，请重试。';
      } finally {
        installing = false;
        action.disabled = false;
      }
    }

    $('app-update-check').onclick = () => { dialog.showModal(); checkNow(); };
    $('app-update-details').onclick = () => {
      if (!release) return;
      dialog.showModal();
      if (!downloading && !ready && !installing && !restoring && !checking) showRelease(release);
    };
    $('app-update-close').onclick = () => dialog.close();
    cancel.onclick = async () => {
      cancel.disabled = true;
      try { await native.cancelDownload(); } catch { if (downloading) cancel.disabled = false; }
    };
    later.onclick = $('app-update-remind-later').onclick = defer;
    dialog.addEventListener('close', showBanner);
    if (android) {
      const onProgress = event => {
        if (!downloading) return;
        if (!(event.total > 0) || !(event.received >= 0)) return;
        progress.value = Math.min(100, Math.floor(100 * event.received / event.total));
        const mb = bytes => (bytes / 1048576).toFixed(1);
        $('app-update-bytes').textContent = progress.value + '% · ' + mb(event.received) + ' / ' + mb(event.total) + ' MB';
        showBanner();
        if (event.received === event.total) status.textContent = '正在校验安装包…';
      };
      Promise.resolve().then(() => native?.addListener('downloadProgress', onProgress)).catch(() => {});
      Promise.resolve().then(async () => {
        if (!app?.addListener) throw new Error('No app lifecycle bridge');
        await app.addListener('appStateChange', ({ isActive }) => { if (isActive) checkInBackground(); });
      }).catch(() => document.addEventListener('visibilitychange', checkInBackground));
      setTimeout(checkInBackground, 0);
    }
  } };
})(window);
