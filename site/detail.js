// 作品详情：截图、要点、按类型写好的「怎么用」步骤，以及收起来的作者、许可、指纹。
import { $, KIND, copy, el, isAssetPack } from './ui.js';

const path = (text) => el('span', { className: 'path', textContent: text });
const link = (label, href) => el('a', { className: 'btn btn--small', href, target: '_blank', rel: 'noopener', textContent: label });
const download = (label, href) => el('a', { className: 'btn btn--small', href, download: '', textContent: label });
function copyButton(label, text, done) {
  const button = el('button', { className: 'btn btn--small', type: 'button', textContent: label });
  button.onclick = () => copy(text, done);
  return button;
}

function packSteps(entry, add) {
  const i = entry.install; const url = new URL(i.package, location.href).href;
  if (entry.kind === 'sticker-pack') {
    add(['复制导入链接。'], copyButton('复制导入链接', url, '导入链接已复制'));
    add(['在茶馆打开 ', path('茶馆设置 → 我的表情 → 从链接导入表情包'), '，粘贴后点「导入」。']);
    return ['也可以下载文件，在「我的表情 → 导入表情包文件」里选择。', [download('下载表情包', i.package), i.pluginGuide && link('使用说明', i.pluginGuide)]];
  }
  add(['下载气泡包。'], download('下载气泡包', i.package));
  add(['在 ', path('茶馆设置 → 气泡样式 → 整理与打包 → 导入气泡包'), ' 里选择刚下载的文件。']);
  return ['添加了百宝湾扩展源的话，在扩展源里点「导入气泡包」更省事。', [i.pluginGuide && link('使用说明', i.pluginGuide)]];
}

function pluginSteps(entry, add, alongside) {
  const i = entry.install; const url = new URL(i.package, location.href).href;
  if (alongside) {
    add(['想在小镇里用：复制配套插件的链接，在 ', path('插件中心 → 功能插件'), ' 的「从插件链接获取」粘贴安装。'],
      copyButton('复制插件链接', url, '插件链接已复制'), i.pluginGuide && link('插件使用说明', i.pluginGuide));
    return ['电脑上也可以下载文件安装。', [download('下载插件文件', i.package)]];
  }
  add(['复制插件链接。'], copyButton('复制链接', url, '插件链接已复制'));
  add(['打开小镇 ', path('插件中心 → 功能插件'), '，在「从插件链接获取」粘贴，点「获取并预览」。']);
  add(['核对后点「安装插件」，装好就在「已安装」里。']);
  return ['电脑上也可以下载文件，在「从本地文件安装」里选择。', [download('下载插件文件', i.package), i.pluginGuide && link('插件使用说明', i.pluginGuide)]];
}

/** 看图解：对应 guide.js 里的一种接法。 */
function guideKey(entry) {
  if (isAssetPack(entry)) return 'pack';
  if (entry.install.package) return 'plugin';
  return entry.install.mcpUrl ? 'mcp' : null;
}

/** 按作品实际提供的入口排出步骤；第一个按钮是主按钮。 */
function steps(entry) {
  const i = entry.install; const list = [];
  const add = (text, ...actions) => list.push({ text, actions: actions.filter(Boolean) });
  let tip = [];
  if (i.webUrl) add(['直接打开网页就能用。'], link('打开网页', i.webUrl));
  if (i.guide) add(['先照部署说明，把它装到自己的服务器上。'], link('部署说明', i.guide));
  if (i.webGuide) add(['部署好后，用浏览器打开自己的那一份。'], link('网页使用说明', i.webGuide));
  if (i.mcpUrl) {
    add(['复制 MCP 地址。'], copyButton('复制 MCP 地址', i.mcpUrl, 'MCP 地址已复制'));
    add(['打开小镇 ', path('插件中心 → 连接工具 (MCP)'), '，粘贴到「地址或配置」。'], i.mcpGuide && link('MCP 接入说明', i.mcpGuide));
  } else if (i.mcpGuide) add(['照说明连接自己的 MCP 地址。'], link('MCP 接入说明', i.mcpGuide));
  if (i.package && isAssetPack(entry)) tip = packSteps(entry, add);
  else if (i.package) tip = pluginSteps(entry, add, list.length > 0);
  const first = list.find((step) => step.actions.length)?.actions[0];
  if (first) first.classList.add('btn--primary');
  return { list, tip: tip.flat().filter(Boolean) };
}

function howto(entry) {
  const { list, tip } = steps(entry); const key = guideKey(entry);
  const guide = key ? el('button', { className: 'howto__guide', type: 'button', textContent: '看图解' }) : null;
  if (guide) guide.onclick = () => dispatchEvent(new CustomEvent('cove:guide', { detail: key }));
  const notes = tip.filter((part) => typeof part === 'string'); const buttons = tip.filter((part) => typeof part !== 'string');
  return el('section', { className: 'howto' }, el('div', { className: 'howto__head' }, el('h3', { textContent: '怎么用' }), guide),
    el('ol', {}, list.map((step) => el('li', {}, el('div', {}, el('p', {}, step.text),
      step.actions.length ? el('div', { className: 'howto__actions' }, step.actions) : null)))),
    notes.length || buttons.length ? el('div', { className: 'howto__tip' }, notes.map((text) => el('p', { textContent: text })),
      buttons.length ? el('div', { className: 'howto__actions' }, buttons) : null) : null);
}

function more(entry) {
  const row = (term, value) => value ? [el('dt', { textContent: term }), el('dd', {}, value)] : [];
  const repost = entry.origin === 'repost' || entry.kind === 'adapter';
  return el('details', { className: 'more' }, el('summary', { textContent: '作者、许可与指纹' }), el('dl', {},
    row(repost ? '原作' : '作者', entry.author?.url ? el('a', { href: entry.author.url, target: '_blank', rel: 'noopener', textContent: entry.author.name }) : entry.author?.name),
    row(entry.kind === 'adapter' ? '适配' : '投稿', entry.submitter),
    row('许可', entry.license === 'none' ? '原作未写许可，仅收录链接' : entry.license),
    row('版本', `${entry.version} · ${entry.updated}`),
    row('源码', el('a', { href: entry.source, target: '_blank', rel: 'noopener', textContent: '查看源码' })),
    row('复制版', entry.forkOf && `原版在 ${entry.forkOf}`),
    row('指纹', entry.install?.sha256 && el('span', { className: 'mono', textContent: entry.install.sha256 }))));
}

function caption(entry) {
  if (isAssetPack(entry)) return '预览图 · 导入后在茶馆内使用';
  if (entry.kind === 'town-plugin' || entry.install?.package) return '插件界面示意图 · 安装后在小镇内操作';
  return '界面示意图';
}

function body(entry) {
  const adult = entry.rating === 'adult';
  const shot = entry.screenshot ? el('figure', { className: 'shot' }, el('img', { src: entry.screenshot, alt: '' }),
    el('figcaption', { textContent: caption(entry) })) : null;
  const info = el('div', { className: 'info' },
    el('div', { className: 'info__head' },
      el('p', { className: 'info__kind' }, KIND[entry.kind] || entry.kind, adult ? el('span', { className: 'deep', textContent: ' · 深水区' }) : null),
      el('h2', { textContent: entry.name }), el('p', { className: 'info__summary', textContent: entry.summary })),
    entry.highlights?.length ? el('ul', { className: 'points' }, entry.highlights.map((item) => el('li', { textContent: item }))) : null,
    howto(entry), more(entry));
  return el('div', { className: `sheet__body${shot ? '' : ' sheet__body--plain'}` }, shot, info);
}

export function setupDetail() {
  const sheet = $('detail');
  const close = () => sheet.close();
  sheet.addEventListener('click', (event) => { if (event.target === sheet) close(); });
  sheet.addEventListener('close', () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); });
  return function open(entry, thumb) {
    const fill = () => {
      const closeButton = el('button', { className: 'btn sheet__close', type: 'button', textContent: '关闭' });
      closeButton.onclick = close;
      sheet.replaceChildren(closeButton, el('div', { className: 'sheet__scroll' }, body(entry)));
      history.replaceState(null, '', `#${entry.id}`);
      if (!sheet.open) sheet.showModal();
    };
    const img = thumb?.querySelector('img');
    if (!img || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return fill();
    // 缩略图连续放大成详情里的截图。
    img.style.viewTransitionName = 'cove-shot';
    document.startViewTransition(() => {
      img.style.viewTransitionName = ''; fill();
      sheet.querySelector('.shot img').style.viewTransitionName = 'cove-shot';
    }).finished.finally(() => { const big = sheet.querySelector('.shot img'); if (big) big.style.viewTransitionName = ''; });
  };
}
