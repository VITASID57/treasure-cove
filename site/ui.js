// 百宝湾页面共用的小工具：建元素、提示、复制、作品类型名。

export const KIND = { 'town-plugin': '插件', 'sticker-pack': '表情包', 'bubble-pack': '气泡包', 'remote-mcp': '工具连接', 'web-app': '网页小玩意', 'self-host': '需要部署', adapter: '适配包' };

export const $ = (id) => document.getElementById(id);

export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false && child !== ''));
  return node;
}

export function toast(text) {
  const t = $('toast'); (document.querySelector('dialog[open]') ?? document.body).append(t); // 打开的弹层在最上层，提示要跟进去
  t.textContent = text; t.classList.add('is-on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('is-on'), 1800);
}

export async function copy(text, done = '已复制') {
  try { await navigator.clipboard.writeText(text); toast(done); } catch { prompt('复制这个地址', text); }
}

export const isAssetPack = (entry) => entry.kind === 'sticker-pack' || entry.kind === 'bubble-pack';

/** 一件作品算不算某一类：按它实际能怎么用来算，比如带插件包的部署类作品也算插件。 */
export function matchesKind(entry, kind) {
  const i = entry.install;
  const available = { 'town-plugin': !isAssetPack(entry) && i.package, 'sticker-pack': entry.kind === 'sticker-pack',
    'bubble-pack': entry.kind === 'bubble-pack', 'remote-mcp': i.mcpUrl || i.mcpGuide, 'web-app': i.webUrl || i.webGuide };
  return kind === 'all' || entry.kind === kind || Boolean(available[kind]);
}

/** 投稿链接跟着仓库走：别人复制一份百宝湾时，按钮指向他自己的仓库。 */
export function repoHome() {
  return location.hostname.endsWith('github.io')
    ? `https://github.com/${location.hostname.split('.')[0]}/${location.pathname.split('/')[1] || ''}`
    : 'https://github.com/VITASID57/treasure-cove';
}
