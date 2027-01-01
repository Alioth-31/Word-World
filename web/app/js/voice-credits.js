(function () {
  'use strict';
  const panel = document.getElementById('voice-credits');
  const field = panel.querySelector('input');
  const list = panel.querySelector('ul');
  const { words, sources, licenses } = window.WordWorldRecordings;
  const terms = Object.keys(words);
  const roles = window.WordWorldPronunciation.roles;
  function link(text, url) {
    const a = document.createElement('a');
    a.href = url;
    a.textContent = text;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function update() {
    const prefix = field.value.trim().replace(/’/g, "'").toLowerCase();
    list.replaceChildren();
    if (!prefix) return;
    const matches = terms.filter(word => word.startsWith(prefix));
    for (const term of matches.slice(0, 8)) {
      for (const { id, source, role, title } of words[term]) {
        const [author, license, collection] = sources[source];
        const page = collection === 'Shtooka'
          ? 'https://www.yojik.eu/audiocollections/detailled/eng-balm-emmanuel/ogg/' + title
          : 'https://commons.wikimedia.org/?curid=' + id;
        const item = document.createElement('li');
        const head = document.createElement('strong');
        head.textContent = role ? term + ' · ' + roles[role] : term;
        item.append(head, author + ' · ' + collection + ' · ',
          licenses[license] ? link(license, licenses[license]) : license, link(title, page));
        list.append(item);
      }
    }
    if (!matches.length) list.textContent = '没有匹配的录音';
    if (matches.length > 8) list.append('仅列出前 8 个词条，可继续输入。');
  }
  field.addEventListener('input', update);
})();
