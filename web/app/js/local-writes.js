(function(root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.WordWorldLocalWrites = api;
})(typeof window === 'undefined' ? null : window, function() {
    'use strict';
    function failure(code, message) {
        return Object.assign(new Error(message), {code});
    }
    function createWriter({storage, key, locks, singleInstance = false}) {
        const read = () => storage.getItem(key);
        let last;
        try { last = read(); } catch { /* Surface unavailable storage when trying to save. */ }

        async function write(prepare, {expected, exclusive = false, apply} = {}) {
            function commit() {
                const before = read();
                if (before !== (expected === undefined ? last : expected)) {
                    throw failure('STALE', '此设备的记录已在另一个页面更新。');
                }
                const bytes = prepare(before);
                if (bytes === undefined) return;
                if (bytes !== before) {
                    try { storage.setItem(key, bytes); }
                    catch (error) {
                        if (error.name === 'QuotaExceededError' && read() === before) {
                            throw failure('QUOTA_UNCHANGED', '设备空间不足，记录未写入。');
                        }
                        throw error;
                    }
                }
                if (exclusive && read() !== bytes) throw failure('STALE', '记录刚刚被其他页面更新。');
                last = bytes;
                apply?.();
            }
            if (locks?.request) return locks.request('word-world:' + key, commit);
            if (exclusive && !singleInstance) {
                throw failure('NO_LOCK', '当前浏览器无法安全协调多个页面，请在应用内或支持本地锁的浏览器恢复。');
            }
            commit();
        }
        return {read, write, isCurrent:bytes=>last===bytes};
    }
    return {createWriter};
});
