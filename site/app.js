// 百宝湾：读 index.json，搜索与分类，点一件打开详情；图解和「收什么」各自一块。
import { setupDetail } from './detail.js';
import { setupGuide } from './guide.js';
import { renderKinds } from './kinds.js';
import { $, KIND, el, matchesKind, repoHome } from './ui.js';

const KIND_CHIPS = ['town-plugin', 'sticker-pack', 'bubble-pack', 'remote-mcp', 'web-app', 'adapter'];
const state = { kind: 'all', deep: false, query: '', entries: [], loaded: false };
const submitUrl = `${repoHome()}/issues/new?template=submit.yml`;
const openDetail = setupDetail();
const remembered = () => { try { return localStorage.getItem('cove-deep') === 'yes'; } catch { return false; } };
const remember = () => { try { localStorage.setItem('cove-deep', 'yes'); } catch { /* 无痕模式：下次再问 */ } };
const visible = () => state.entries.filter((entry) => state.deep || entry.rating !== 'adult');

/** 只放真能筛出东西的分类：件数和「全部」一样的不显示。只剩「全部」时整排不显示。 */
function chips() {
  const pool = visible(); const box = $('kinds');
  const add = (label, pressed, onClick, extra = '', count = null) => {
    const b = el('button', { className: `chip${extra}`, type: 'button' }, label, count === null ? null : el('small', { textContent: String(count) }));
    b.setAttribute('aria-pressed', String(pressed)); b.onclick = onClick; return b;
  };
  const kinds = KIND_CHIPS.map((id) => [id, pool.filter((entry) => matchesKind(entry, id)).length])
    .filter(([id, count]) => (count > 0 && count < pool.length) || state.kind === id)
    .map(([id, count]) => add(KIND[id], state.kind === id, () => { state.kind = id; render(); }, '', count));
  const deep = state.entries.some((entry) => entry.rating === 'adult') ? add('深水区', state.deep, toggleDeep, ' chip--deep') : null;
  box.replaceChildren(...(kinds.length || deep ? [add('全部', state.kind === 'all', () => { state.kind = 'all'; render(); }, '', pool.length), ...kinds, deep].filter(Boolean) : []));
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
  const meta = [KIND[entry.kind] || entry.kind, adult ? '深水区' : null, entry.author.name].filter(Boolean).join(' · ');
  const card = el('button', { className: 'item glass', type: 'button' }, thumb,
    el('span', { className: 'item__text' }, el('h2', { textContent: entry.name }), el('p', { textContent: entry.summary }),
      el('span', { className: 'kind', textContent: meta })),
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
  renderKinds(visible(), { submitUrl, onPick: (id) => { state.kind = id; render(); $('shelf').scrollIntoView({ behavior: 'smooth' }); } });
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
document.querySelector('[data-submit]').href = submitUrl;
document.querySelector('[data-rules]').href = `${repoHome()}#投稿须知`;
fetch('index.json', { cache: 'no-cache' }).then((r) => r.json()).then((data) => {
  state.entries = data.entries || []; state.loaded = true; render(); openFromHash();
}).catch(() => { $('list').replaceChildren(el('p', { className: 'empty', textContent: '索引没有读到，稍后再来。' })); });
splitChars();
setupGuide();
render();
