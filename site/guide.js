// 怎么装进小镇：四种接入方式的示意图解。按钮名字必须和小镇里一字不差，小镇改了这里要跟着改。
import { $, copy, el } from './ui.js';

export const repoUrl = () => new URL('index.json', location.href).href;

// 每个画面：标题、说明、画面里的元素。元素写成「类型:文字」，前面带 * 的是要点的那一下。
const s = (title, caption, ...parts) => ({ title, caption, parts });
const CENTER = (tap) => ['ghost:能接入什么', ...['功能插件', '社区扩展源', '连接工具 (MCP)', '网页 App'].map((name) => `${name === tap ? '*' : ''}row:${name}`)];

const GUIDES = {
  plugin: {
    label: '插件',
    lede: '最常见的一种。手机上推荐复制链接，不用去文件夹里翻。',
    steps: [
      s('百宝湾', '在作品详情里点「复制链接」', 'card:作品名', 'line', 'line:short', 'ghost:怎么用', '*btn:复制链接', 'quiet:下载插件文件'),
      s('插件中心', '打开小镇的「插件中心」，点「功能插件」', ...CENTER('功能插件')),
      s('功能插件', '在「从插件链接获取」里粘贴，点「获取并预览」', 'ghost:从本地文件安装', 'quiet:选择文件', 'ghost:从插件链接获取', 'field:插件包链接（https://...）|https://…/作品.mimi-app.json', '*btn:获取并预览'),
      s('功能插件', '核对名字和它要的权限，点「安装插件」', 'ghost:安装预览', 'card:作品名', 'line', 'line:short', '*btn:安装插件'),
      s('插件中心', '装好了，在「已安装」里点开就能用', 'ghost:已安装', '*row:作品名', 'ghost:能接入什么', 'row:功能插件', 'row:社区扩展源'),
    ],
    note: '电脑上也可以下载插件文件，在「功能插件 → 从本地文件安装」里选择它。',
  },
  repo: {
    label: '扩展源',
    lede: '把整个百宝湾订进小镇，以后在小镇里直接逛、直接装，上新了点一下就能看到。',
    actions: () => [Object.assign(el('button', { className: 'btn btn--primary', type: 'button', textContent: '复制扩展源地址' }),
      { onclick: () => copy(repoUrl(), '扩展源地址已复制') })],
    steps: [
      s('百宝湾', '点这里的「复制扩展源地址」', 'ghost:怎么装进小镇', 'ghost:扩展源', '*btn:复制扩展源地址', 'line', 'line:short'),
      s('插件中心', '打开「插件中心」，点「社区扩展源」', ...CENTER('社区扩展源')),
      s('社区扩展源', '粘贴地址，点「添加并拉取」', 'ghost:添加社区扩展源', 'field:扩展源目录链接（https://...）|https://…/index.json', '*btn:添加并拉取'),
      s('社区扩展源', '百宝湾的作品都在这里了，点「预览并安装」', 'ghost:百宝湾', 'card:作品名', '*btn:预览并安装', 'card:表情包', 'quiet:导入表情包'),
    ],
    note: '要贴的是扩展源地址（结尾是 index.json），不是百宝湾的网页地址。表情包、气泡包在这里点「导入表情包」「导入气泡包」。',
  },
  pack: {
    label: '表情与气泡',
    lede: '表情包和气泡包都在茶馆里用。',
    steps: [
      s('百宝湾', '在表情包详情里点「复制导入链接」', 'card:表情包名', 'line', 'ghost:怎么用', '*btn:复制导入链接', 'quiet:下载表情包'),
      s('茶馆设置', '在茶馆里打开「茶馆设置」，点「我的表情」', '*row:我的表情', 'row:气泡样式', 'line', 'line:short'),
      s('我的表情', '点「从链接导入表情包」', 'ghost:收藏', 'line', 'quiet:导入表情包文件', '*btn:从链接导入表情包'),
      s('我的表情', '粘贴链接，点「导入」', 'field:表情包 JSON 链接（HTTPS）|https://…/表情.mimi-stickers.json', '*btn:导入'),
    ],
    note: '气泡包最省事的办法是先添加扩展源，再点「导入气泡包」；也可以下载文件，在「茶馆设置 → 气泡样式 → 整理与打包 → 导入气泡包」里选择。',
  },
  mcp: {
    label: '工具连接',
    lede: '远程 MCP 是给居民用的工具，连好以后，居民聊天时需要就会自己调用。',
    steps: [
      s('百宝湾', '在作品详情里点「复制 MCP 地址」', 'card:作品名', 'line', 'ghost:怎么用', '*btn:复制 MCP 地址'),
      s('插件中心', '打开「插件中心」，点「连接工具 (MCP)」', ...CENTER('连接工具 (MCP)')),
      s('连接工具', '粘贴到「地址或配置」，按提示选登录方式就连好了', '*field:地址或配置|https://…/mcp', 'ghost:登录方式', 'quiet:自动判断', 'line', 'line:short'),
    ],
    note: '',
  },
};

function part(spec) {
  const tap = spec.startsWith('*'); const [type, rest = ''] = (tap ? spec.slice(1) : spec).split(/:(.*)/su);
  let node;
  if (type === 'ghost') node = el('div', { className: 'mock__ghost', textContent: rest });
  else if (type === 'row') node = el('div', { className: 'mock__row', textContent: rest });
  else if (type === 'card') node = el('div', { className: 'mock__card', textContent: rest });
  else if (type === 'btn' || type === 'quiet') node = el('div', { className: `mock__btn${type === 'quiet' ? ' mock__btn--quiet' : ''}`, textContent: rest });
  else if (type === 'field') { const [label, value] = rest.split('|'); node = el('div', { className: 'mock__field' }, label, el('span', { textContent: value })); }
  else node = el('div', { className: `mock__line${rest === 'short' ? ' mock__line--short' : ''}` });
  if (tap) node.classList.add('is-tap');
  return node;
}

function panel(key) {
  const guide = GUIDES[key];
  return el('div', { className: 'guide-panel', role: 'tabpanel' },
    el('p', { className: 'guide-panel__lede', textContent: guide.lede }),
    guide.actions ? el('div', { className: 'guide-panel__actions' }, guide.actions()) : null,
    el('ol', { className: 'strip' }, guide.steps.map((step, i) => el('li', {},
      el('div', { className: 'mock', 'aria-hidden': 'true' }, el('div', { className: 'mock__screen' },
        el('div', { className: 'mock__bar' }, el('i'), step.title), step.parts.map(part))),
      el('p', { className: 'strip__cap' }, el('b', { textContent: String(i + 1) }), el('span', { textContent: step.caption }))))),
    guide.note ? el('p', { className: 'guide-note', textContent: guide.note }) : null);
}

export function setupGuide() {
  let current = 'plugin';
  const show = (key) => {
    current = key;
    $('guide-tabs').replaceChildren(...Object.entries(GUIDES).map(([id, guide]) => {
      const b = el('button', { className: 'chip', type: 'button', textContent: guide.label, role: 'tab' });
      b.setAttribute('aria-pressed', String(id === current)); b.onclick = () => show(id); return b;
    }));
    $('guide-body').replaceChildren(panel(current));
  };
  show(current);
  // 详情里的「看图解」：关掉详情，切到对应的一种，滚过去。
  addEventListener('cove:guide', (event) => {
    document.querySelector('dialog[open]')?.close();
    show(GUIDES[event.detail] ? event.detail : 'plugin');
    $('guide').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}
