(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WordWorldClubAppearance = api;
})(typeof window === 'undefined' ? null : window, function() {
  'use strict';
  const IMAGE_MIME = /^(image\/(png|jpeg|webp))$/;
  const IMAGE_EXTENSION = /\.(png|jpe?g|webp)$/i;
  const IMAGE_LIMIT = 8 * 1024 * 1024;
  const LOGO_SIZE = 256;
  const color = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : '';
  const pngHeader = '\u0089PNG\r\n\u001a\n';

  function validLogo(logo) {
    const prefix = 'data:image/png;base64,';
    if (typeof logo !== 'string' || logo.length > 360000 ||
        !/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(logo)) return false;
    if (logo.length < prefix.length + 32 || (logo.length - prefix.length) % 4) return false;
    const header = atob(logo.slice(prefix.length,prefix.length+32));
    if (header.slice(12,16) !== 'IHDR') return false;
    const size = new DataView(Uint8Array.from(header, char => char.charCodeAt(0)).buffer);
    return [size.getUint32(16),size.getUint32(20)].every(n => n > 0 && n <= LOGO_SIZE);
  }

  function normalize(value) {
    const name = typeof value?.name === 'string'
      ? value.name.replace(/\s+/gu, ' ').replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, '').trim()
      : '';
    const logo = value?.logo;
    return {
      name:[...name].slice(0,24).join(''),
      logo:validLogo(logo) ? logo : '',
      primary:color(value?.primary),
      secondary:color(value?.secondary)
    };
  }

  async function readLogo(file) {
    if (file.type ? !IMAGE_MIME.test(file.type) : !IMAGE_EXTENSION.test(file.name)) {
      throw Error('请选择 PNG、JPG 或 WebP 图片。');
    }
    if (file.size > IMAGE_LIMIT) throw Error('队徽图片最大为 8 MB。');
    const header = String.fromCharCode(...new Uint8Array(await file.slice(0,12).arrayBuffer()));
    if (!header.startsWith(pngHeader) && !header.startsWith('\u00ff\u00d8\u00ff') &&
        !(header.startsWith('RIFF') && header.slice(8,12) === 'WEBP')) throw Error('无法读取队徽图片，请换一张。');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const scale = Math.min(1, LOGO_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const logo = normalize({logo:canvas.toDataURL('image/png')}).logo;
      if (!logo) throw Error();
      return logo;
    } catch {
      throw Error('无法读取队徽图片，请换一张。');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function mount({read, save, kit, setKit}) {
    const $ = id => document.getElementById(id);
    const dialog = $('fc-appearance'), form = $('fc-appearance-form');
    const name = $('fc-team-name'), photo = $('fc-team-photo'), remove = $('fc-team-remove');
    const primary = $('fc-team-primary'), secondary = $('fc-team-secondary');
    const submit = $('fc-team-save'), status = $('fc-team-status');
    const presetButtons = [...dialog.querySelectorAll('[data-fc-kit]')];
    const appearances = ['fc-home','my-club','my-football-workspace','record-football-panel','fc-dialog'].map($);
    let previous, previousKit, opener, draft, importId = 0;

    function paint(container, appearance, palette) {
      container.dataset.kit = palette.id;
      container.style.setProperty('--fc-kit-primary',appearance.primary || palette.primary);
      container.style.setProperty('--fc-kit-secondary',appearance.secondary || palette.secondary);
      for (const label of container.querySelectorAll('[data-club-name]')) {
        label.textContent = appearance.name || label.dataset.clubName || 'Word FC';
      }
      for (const logo of container.querySelectorAll('[data-club-logo]')) {
        if (appearance.logo && logo.getAttribute('src') !== appearance.logo) logo.src = appearance.logo;
        if (!appearance.logo) logo.removeAttribute('src');
        logo.hidden = !appearance.logo;
        logo.previousElementSibling.toggleAttribute('hidden',!!appearance.logo);
      }
    }

    function render() {
      const state = read(), appearance = state.appearance, palette = kit(state.kit);
      if (appearance === previous && palette.id === previousKit) return;
      previous = appearance;
      previousKit = palette.id;
      for (const container of appearances) paint(container,appearance,palette);
    }

    function preview() {
      const palette = kit(read().kit);
      paint(dialog,draft,palette);
      const styles = {home:'主场款式',away:'客场款式',third:'第三球衣'};
      $('fc-preview-kit-name').textContent = draft.primary || draft.secondary ? `${styles[palette.id]} · 自定义配色` : palette.label;
      for (const button of presetButtons) button.setAttribute('aria-pressed',String(button.dataset.fcKit === palette.id));
      $('fc-team-photo-label').textContent = draft.logo ? '更换图片' : '选择图片';
      remove.hidden = !draft.logo;
      for (const pair of paletteBar.children) {
        pair.setAttribute('aria-pressed',String(pair.dataset.primary === draft.primary && pair.dataset.secondary === draft.secondary));
      }
    }

    function fill() {
      const palette = kit(read().kit);
      name.value = draft.name;
      primary.value = draft.primary || palette.primary;
      secondary.value = draft.secondary || palette.secondary;
      preview();
    }

    const body = dialog.querySelector('.club-appearance-body');
    const compact = dialog.querySelector('.club-draft');
    const observer = new IntersectionObserver(([entry]) => {
      compact.hidden = !dialog.open || entry.intersectionRatio > .35;
    }, {root:body, threshold:.35});
    observer.observe(dialog.querySelector('.club-preview'));

    function open(event) {
      if (dialog.open) return;
      opener = event.currentTarget;
      draft = {...read().appearance};
      clearImport();
      fill();
      compact.hidden = true;
      dialog.showModal();
      body.scrollTop = 0;
      $('fc-appearance-title').focus({preventScroll:true});
    }

    for (const id of ['fc-appearance-open','fc-appearance-edit']) $(id).addEventListener('click',open);
    $('fc-appearance-close').onclick = () => dialog.close();
    dialog.addEventListener('close',() => {
      if (dialog.open) return;
      clearImport();
      draft = null;
      if (opener?.getClientRects().length) opener.focus({preventScroll:true});
    });
    let saving = false;
    dialog.addEventListener('cancel',event => { if (saving) event.preventDefault(); });

    async function persist(patch) {
      const state = read(), old = {kit:state.kit, appearance:state.appearance};
      Object.assign(state,patch);
      saving = dialog.inert = true;
      try {
        if (!await save()) throw new Error('Unwritten club preferences');
        status.textContent = '';
        render();
        return true;
      } catch {
        Object.assign(state,old);
        status.textContent = '未能保存球队外观，请重试。';
        return false;
      } finally {
        saving = dialog.inert = false;
      }
    }

    for (const button of presetButtons) button.onclick = async () => {
      const next = {kit:read().kit};
      if (saving || !setKit(next,button.dataset.fcKit)) return;
      if (await persist(next)) fill();
    };
    const pairs = [['松绿','#126752','#d7eddc'],['海蓝','#184a83','#b8e2ff'],['酒红','#892a48','#ffd7ac'],['炭黑','#242a33','#ffc43d']];
    const paletteBar = document.createElement('div');
    paletteBar.className = 'club-palettes';
    paletteBar.setAttribute('role','group');
    paletteBar.setAttribute('aria-label','推荐配色');
    for (const [label,a,b] of pairs) {
      const option = document.createElement('button');
      option.type = 'button';
      option.setAttribute('aria-label',label+'配色');
      option.style.setProperty('--primary',a);
      option.style.setProperty('--secondary',b);
      option.dataset.primary = a;
      option.dataset.secondary = b;
      option.onclick = () => {
        draft.primary = a;
        draft.secondary = b;
        fill();
      };
      paletteBar.append(option);
    }
    form.querySelector('.club-color-edit').before(paletteBar);
    function updateName(event) {
      if (event.isComposing) return;
      const letters = [...name.value];
      if (letters.length > 24) name.value = letters.slice(0,24).join('');
      draft.name = normalize({name:name.value}).name;
      preview();
    }
    name.oninput = name.oncompositionend = updateName;
    primary.oninput = () => { draft.primary = primary.value; preview(); };
    secondary.oninput = () => { draft.secondary = secondary.value; preview(); };
    photo.onchange = async () => {
      const file = photo.files[0];
      if (!file) return;
      const request = ++importId;
      submit.disabled = true;
      status.textContent = '正在读取图片…';
      try {
        const logo = await readLogo(file);
        if (request !== importId) return;
        draft.logo = logo;
        status.textContent = '';
        preview();
      } catch (error) {
        if (request === importId) status.textContent = error.message;
      } finally {
        if (request === importId) { photo.value = ''; submit.disabled = false; }
      }
    };
    function clearImport() {
      importId++;
      photo.value = '';
      submit.disabled = false;
      status.textContent = '';
    }
    remove.onclick = () => { clearImport(); draft.logo = ''; preview(); };
    $('fc-team-reset').onclick = () => { clearImport(); draft = normalize(); fill(); };
    form.onsubmit = async event => {
      event.preventDefault();
      if (saving || submit.disabled) return;
      if (await persist({appearance:normalize(draft)})) dialog.close();
    };
    return {render};
  }

  return {normalize,mount};
});
