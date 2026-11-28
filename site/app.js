// 百宝湾货架：读 index.json，搜索与分类，点一件打开详情。
import { setupDetail } from './detail.js';
import { $, KIND, el, isAssetPack } from './ui.js';

const state = { kind: 'all', deep: false, query: '', entries: [], loaded: false };
const openDetail = setupDetail();
const remembered = () => { try { return localStorage.getItem('cove-deep') === 'yes'; } catch { return false; } };
const remember = () => { try { localStorage.setItem('cove-deep', 'yes'); } catch { /* 无痕模式：下次再问 */ } };

function matchesKind(entry, kind) {
  const i = entry.install;
  const available = { 'town-plugin': !isAssetPack(entry) && i.package, 'sticker-pack': entry.kind === 'sticker-pack',
    'bubble-pack': entry.kind === 'bubble-pack', 'remote-mcp': i.mcpUrl || i.mcpGuide,
    'web-app': i.webUrl || i.webGuide, 'self-host': i.guide };
  return kind === 'all' || entry.kind === kind || Boolean(available[kind]);
}

const visible = () => state.entries.filter((entry) => state.deep || entry.rating !== 'adult');

function chips() {
  const box = $('kinds'); box.replaceChildren();
  const add = (label, pressed, onClick, extra = '', count = null) => {
    const b = el('button', { className: `chip${extra}`, type: 'button' }, label, count === null ? null : el('small', { textContent: String(count) }));
    b.setAttribute('aria-pressed', String(pressed)); b.onclick = onClick; box.append(b);
  };
  const pool = visible();
  add('全部', state.kind === 'all', () => { state.kind = 'all'; render(); }, '', pool.length);
  for (const [id, label] of Object.entries(KIND)) {
    const count = pool.filter((entry) => matchesKind(entry, id)).length;
    if (count || state.kind === id) add(label, state.kind === id, () => { state.kind = id; render(); }, '', count);
  }
  if (state.entries.some((entry) => entry.rating === 'adult')) add('深水区', state.deep, toggleDeep, ' chip--deep');
}

function toggleDeep() {
  if (state.deep) { state.deep = false; return render(); }
  if (remembered()) { state.deep = true; return render(); }
  $('deep-ask').showModal();
}
$('deep-no').onclick = () => $('deep-ask').close();
$('deep-yes').onclick = () => { remember(); state.deep = true; $('deep-ask').close(); render(); };

function item(entry, index) {
  const adult = entry.rating === 'adult';
  const thumb = el('span', { className: `thumb${adult ? ' thumb--deep' : ''}` },
    entry.screenshot ? el('img', { src: entry.screenshot, alt: '', loading: 'lazy' }) : el('b', { textContent: [...entry.name][0] }));
  const card = el('button', { className: 'item', type: 'button' }, thumb,
    el('span', { className: 'item__text' }, el('h2', { textContent: entry.name }), el('p', { textContent: entry.summary }),
      el('span', { className: 'kind', textContent: `${KIND[entry.kind] || entry.kind}${adult ? ' · 深水区' : ''} · ${entry.author.name}` })),
    el('span', { className: 'btn btn--small btn--primary get', textContent: '获取' }));
  card.style.animationDelay = `${Math.min(index, 8) * 0.06}s`;
  card.onclick = () => openDetail(entry, thumb);
  return card;
}

function render() {
  chips();
  const q = state.query.trim().toLowerCase();
  const shown = visible().filter((entry) => matchesKind(entry, state.kind)
    && (!q || [entry.name, entry.summary, ...(entry.tags || []), entry.author?.name].join(' ').toLowerCase().includes(q)));
  const empty = !state.loaded ? '正在退潮……' : state.entries.length ? '没找到，换个词试试。' : '这里还没有冲上岸的东西。';
  $('list').replaceChildren(...(shown.length ? shown.map(item) : [el('p', { className: 'empty', textContent: empty })]));
}

function splitChars() {
  for (const node of document.querySelectorAll('[data-chars]')) {
    node.classList.add('chars');
    node.replaceChildren(...[...node.textContent].map((ch, i) => el('span', { textContent: ch, style: `animation-delay:${0.2 + i * 0.1}s` })));
  }
}

function openFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const entry = id && state.entries.find((e) => e.id === id && (e.rating !== 'adult' || remembered()));
  if (entry) openDetail(entry);
}

$('q').addEventListener('input', (event) => { state.query = event.target.value; render(); });
fetch('index.json', { cache: 'no-cache' }).then((r) => r.json()).then((data) => {
  state.entries = data.entries || []; state.loaded = true; render(); openFromHash();
}).catch(() => { $('list').replaceChildren(el('p', { className: 'empty', textContent: '索引没有读到，稍后再来。' })); });
const repo = location.hostname.endsWith('github.io') ? `https://github.com/${location.hostname.split('.')[0]}/${location.pathname.split('/')[1] || ''}` : null;
if (repo) $('repo').href = repo;
splitChars();
render();
