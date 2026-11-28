// 百宝湾收什么：六种东西常驻展示。有作品的点了就筛出来，还没有的点了去投稿。
import { $, el, matchesKind } from './ui.js';

const svg = (d) => { const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); node.setAttribute('viewBox', '0 0 24 24');
  node.setAttribute('aria-hidden', 'true'); node.innerHTML = d; return node; };

const TILES = [
  { id: 'town-plugin', name: '插件', text: '装进插件中心的新页面和小玩法', icon: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13.5v6M13.5 16.5h6"/>' },
  { id: 'sticker-pack', name: '表情包', text: '在茶馆聊天里发的表情', icon: '<circle cx="12" cy="12" r="8"/><path d="M8.5 14c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2"/><path d="M9 10h.01M15 10h.01"/>' },
  { id: 'bubble-pack', name: '气泡包', text: '换一套聊天气泡的样子', icon: '<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 4v-4h0A2 2 0 0 1 5 13z"/>' },
  { id: 'remote-mcp', name: '工具连接', text: '居民聊天时能调用的远程 MCP', icon: '<path d="M9 7V4M15 7V4M7 7h10v4a5 5 0 0 1-10 0z"/><path d="M12 16v4"/>' },
  { id: 'web-app', name: '网页小玩意', text: '打开网页就能玩的小东西', icon: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.4 2.4 2.4 13.6 0 16M12 4c-2.4 2.4-2.4 13.6 0 16"/>' },
  { id: 'adapter', name: '适配包', text: '让别人的作品也能接进小镇', icon: '<path d="M10 14a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.1 1.1"/><path d="M14 10a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.1-1.1"/>' },
];

export function renderKinds(entries, { onPick, submitUrl }) {
  $('kind-tiles').replaceChildren(...TILES.map((tile) => {
    const count = entries.filter((entry) => matchesKind(entry, tile.id)).length;
    const button = el('button', { className: 'kind-tile glass', type: 'button' }, svg(tile.icon),
      el('span', {}, el('h3', { textContent: tile.name }), el('p', { textContent: tile.text })),
      el('span', { className: `kind-tile__count${count ? '' : ' kind-tile__count--open'}`, textContent: count ? `${count} 件` : '等你来放第一件' }));
    button.onclick = () => (count ? onPick(tile.id) : open(submitUrl, '_blank', 'noopener'));
    return button;
  }));
}
