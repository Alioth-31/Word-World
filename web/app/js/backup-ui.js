(function(root) {
    'use strict';
    function mount({migration, writer, read, day, storage, blocked, migrated, inspect, validateSaved}) {
        const get = id => document.getElementById(id);
        const status = get('backup-status');
        const choose = get('backup-import');
        const input = get('backup-file');
        const dialog = document.createElement('dialog');
        dialog.id = 'backup-preview';
        dialog.className = 'ww-backup-preview system-sheet';
        dialog.setAttribute('aria-labelledby', 'backup-preview-title');
        dialog.innerHTML = `<header><span class="system-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8.5 8.5 0 1 1 .3 7M4 3v6h6M12 8v5l3 2"/></svg></span><h2 id="backup-preview-title">恢复学习记录</h2></header>
          <p id="backup-preview-summary"></p><p class="backup-note">替换后会使用备份里的学习记录。可先导出当前记录。</p><p id="backup-preview-status" class="system-status" role="status"></p>
          <div class="ww-backup-actions">
            <button type="button" data-action="export">导出现有备份</button>
            <button type="button" data-action="cancel" autofocus>取消</button>
            <button type="button" data-action="replace">替换本机记录</button>
          </div>`;
        document.querySelector('.app').append(dialog);
        const summary = get('backup-preview-summary');
        const message = get('backup-preview-status');
        const replace = dialog.querySelector('[data-action=replace]');
        const cancel = dialog.querySelector('[data-action=cancel]');
        let pending, expected, busy = false;

        async function saveFile(content, name) {
            const cap = root.Capacitor, plugins = cap?.Plugins || {};
            if (cap?.isNativePlatform?.() && plugins.Filesystem && plugins.Share) {
                const bytes = new TextEncoder().encode(content);
                let binary = '';
                for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i+8192));
                await plugins.Filesystem.writeFile({path:name, data:btoa(binary), directory:'CACHE'});
                const uri = await plugins.Filesystem.getUri({path:name, directory:'CACHE'});
                await plugins.Share.share({title:'Word World 学习记录',files:[uri.uri],dialogTitle:'保存备份'});
            } else {
                const url = URL.createObjectURL(new Blob([content], {type:'application/json'}));
                const link = document.createElement('a');
                link.href = url;
                link.download = name;
                document.body.append(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
        }

        async function exportBackup() {
            const target = dialog.open ? message : status;
            try {
                const live = writer.read();
                let state = read();
                if (live&&!writer.isCurrent(live)) {
                    try { state = migration.current(JSON.parse(live)); } catch { /* Raw export remains available. */ }
                }
                const contents = migration.encode(state, storage.getItem(migration.LEGACY_KEY));
                await saveFile(JSON.stringify(contents, null, 2), 'word-world-'+day()+'.wordworld-backup.json');
                target.textContent = '备份已生成。';
            } catch { target.textContent = '备份导出失败，请检查设备存储权限。'; }
        }

        function showSummary() {
            expected = writer.read();
            let existing = read();
            if (expected) {
                try { existing = migration.readCurrent(expected,validateSaved); }
                catch { existing = null; }
            }
            const after = pending.summary;
            const before = migration.counts(existing);
            summary.textContent = existing
                ? `已学词汇 ${before.words} → ${after.words} 个，收藏 ${before.saved} → ${after.saved} 个。`
                : `本机记录无法读取。导入后将有 ${after.words} 个已学词汇、${after.saved} 个收藏。原始内容会随备份保留。`;
            const previousDrafts = Object.keys(existing?.backTranslation || {}).length;
            const importedDrafts = Object.keys(pending.state.backTranslation || {}).length;
            if (previousDrafts || importedDrafts) {
                summary.textContent += existing
                    ? ` 回译记录 ${previousDrafts} → ${importedDrafts} 句，含草稿和笔记。`
                    : ` 包含 ${importedDrafts} 句回译记录。`;
            }
            for (const [field, label] of [['wordRecall', '真题填词'], ['dictation', '听音拼写']]) {
                const before = existing?.[field], after = pending.state[field];
                if (!before && !after) continue;
                const describe = value => Object.keys(value?.records || {}).length + ' 词' + (value?.round ? '（含当前组）' : '');
                summary.textContent += ' ' + label + ' ' + (existing ? describe(before) + ' → ' : '') + describe(after) + '。';
            }
            if (pending.legacy) summary.textContent += ' 备份包含旧版归档，导入会保留已有的旧档。';
        }

        if (blocked) {
            status.textContent = '原有存档读取失败。请导出原始记录或用有效备份恢复。';
            get('status').textContent = status.textContent;
            const raw = document.createElement('button');
            raw.type = 'button';
            raw.textContent = '导出原始记录';
            raw.onclick = async () => {
                try {
                    const contents = writer.read() ?? storage.getItem(migration.LEGACY_KEY);
                    if (contents === null) throw new Error('Missing original record');
                    await saveFile(contents, 'word-world-'+day()+'-raw.json');
                } catch { status.textContent = '无法读取原始记录，请保留当前浏览器数据。'; }
            };
            get('backup-export').after(raw);
        } else if (migrated) status.textContent = '旧版记录已迁移，原始旧档随备份保留。';
        get('backup-export').onclick = exportBackup;
        choose.onclick = () => input.click();
        dialog.querySelector('[data-action=export]').onclick = exportBackup;
        cancel.onclick = () => dialog.close();
        dialog.addEventListener('cancel', event => {if (busy) event.preventDefault();});
        dialog.addEventListener('close', () => { pending = null; choose.focus(); });
        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            try {
                if (file.size > 20*1024*1024) throw new Error('备份文件超过 20 MiB。');
                pending = inspect(await file.text());
                if (!pending.ok) throw new Error(pending.issues.join('；'));
                showSummary();
                status.textContent = '';
                message.textContent = '';
                dialog.showModal();
            } catch (error) { status.textContent = '未完成导入。' + error.message; }
            finally { input.value = ''; }
        };
        replace.onclick = async () => {
            if (!pending?.ok || busy) return;
            busy = replace.disabled = cancel.disabled = true;
            try {
                await writer.write(before => migration.serializeImport(before, pending, validateSaved), {expected, exclusive:true});
                location.reload();
            } catch (error) {
                if (error.code === 'STALE') {
                    showSummary();
                    message.textContent = '本机学习记录刚刚更新，已重新计算，请确认新的覆盖范围。';
                } else if (error.code === 'NO_LOCK') message.textContent = error.message;
                else message.textContent = '未能保存备份，请检查设备剩余空间后重试。原有记录保持不变。';
            } finally { busy = replace.disabled = cancel.disabled = false; }
        };
    }
    root.WordWorldBackupUI = {mount};
})(window);
