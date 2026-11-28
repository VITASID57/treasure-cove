// 百宝湾页面共用的小工具：建元素、提示、复制、作品类型名。

export const KIND = { 'town-plugin': '小镇插件', 'sticker-pack': '表情包', 'bubble-pack': '气泡包', 'remote-mcp': '远程 MCP', 'web-app': '网页小玩意', 'self-host': '需要自己部署', adapter: '适配包' };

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
