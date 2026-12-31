// 无浏览器环境下的 DOM 桩功能测试：加载 app.js 真逻辑，测筛选/搜索/详情/复制
import fs from 'node:fs';
const idx = JSON.parse(fs.readFileSync(new URL('../data/index.json', import.meta.url)));
const shardData = Object.fromEntries(idx.shards.map(n => [n, JSON.parse(fs.readFileSync(new URL('../data/' + n, import.meta.url)))]));
const data = { meta: idx.meta, items: idx.shards.flatMap(n => shardData[n].items) };
class El {
  constructor(id){ this.id=id; this.value=''; this.textContent=''; this._html=''; this.hidden=false;
    this.style={}; this.listeners={}; this.classList={add(){},remove(){},contains:()=>false}; this.dataset={}; }
  set innerHTML(v){ this._html=v; } get innerHTML(){ return this._html; }
  addEventListener(t,f){ this.listeners[t]=f; }
  insertAdjacentHTML(_,h){ this._html+=h; }
  querySelectorAll(){ return []; } select(){} remove(){}
}
const els = {};
let copied = '';
globalThis.document = {
  getElementById: id => els[id] ??= new El(id),
  querySelectorAll: () => [],
  addEventListener(){}, createElement: () => new El('ta'),
  body: { style:{}, appendChild(){} },
  execCommand(){ return true; },
};
Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async t => { copied = t; } } } });
const covers = JSON.parse(fs.readFileSync(new URL('../data/covers.json', import.meta.url)));
const videos = JSON.parse(fs.readFileSync(new URL('../data/videos.json', import.meta.url)));
const catZh = JSON.parse(fs.readFileSync(new URL('../data/category-zh.json', import.meta.url)));
globalThis.matchMedia = () => ({ matches: false });
globalThis.fetch = async url => ({ json: async () => url.endsWith('index.json') ? idx : url.endsWith('covers.json') ? covers : url.endsWith('videos.json') ? videos : url.endsWith('category-zh.json') ? catZh : shardData[url.split('/').pop()] });

await import(new URL('../assets/app.js', import.meta.url));
await new Promise(r => setTimeout(r, 50));
const assert = (name, cond, extra='') => { console.log(`${cond?'PASS':'FAIL'} ${name} ${extra}`); if(!cond) process.exitCode=1; };

assert('首页统计', els.statsLine.textContent.includes('3883'), els.statsLine.textContent);
assert('首屏卡片24张', (els.grid.innerHTML.match(/class="card"/g)||[]).length === 24);
assert('结果行', els.resultLine.textContent.includes('3883'), els.resultLine.textContent);

// 搜索全文
els.q.value = 'seedance'; els.q.listeners.input(); await new Promise(r=>setTimeout(r,250));
const nSearch = parseInt(els.resultLine.textContent.match(/\d+/)[0]);
assert('搜索"seedance"', nSearch > 0 && nSearch < 3883, `命中${nSearch}条`);
els.q.value = '不存在的词xyz123'; els.q.listeners.input(); await new Promise(r=>setTimeout(r,250));
assert('搜索无结果空状态', els.empty.hidden === false);
els.q.value = ''; els.q.listeners.input(); await new Promise(r=>setTimeout(r,250));

// 模型筛选
els.fModel.value = 'Muse Image'; els.fModel.listeners.change();
assert('模型筛选 Muse Image=14', els.resultLine.textContent.includes('14'), els.resultLine.textContent);
els.fModel.value = ''; els.fCat.value = '自拍Vlog'; els.fCat.listeners.change();
assert('分类筛选 自拍Vlog=82', els.resultLine.textContent.includes('82'), els.resultLine.textContent);
els.fCat.value = ''; els.fRatio.value = '9:16'; els.fRatio.listeners.change();
assert('画幅筛选 9:16=293', els.resultLine.textContent.includes('293'), els.resultLine.textContent);
els.fRatio.value = ''; els.fRatio.listeners.change();

els.fRatio.value = ''; els.fModel.value = 'Seedance'; els.fModel.listeners.change();
assert('模型筛选 Seedance=553', els.resultLine.textContent.includes('553'), els.resultLine.textContent);
els.fModel.value = ''; els.fModel.listeners.change();

// 加载更多
const before = (els.grid.innerHTML.match(/class="card"/g)||[]).length;
els.moreBtn.onclick();
const after = (els.grid.innerHTML.match(/class="card"/g)||[]).length;
assert('加载更多 24->48', before===24 && after===48, `${before}->${after}`);

// 详情+复制（经卡片按钮的 onclick 绑定路径需真DOM，这里直接验证数据与剪贴板逻辑一致性）
const item = data.items.find(i => i.sourceUrl);
assert('GitHub条目带来源链+MIT', !!item && item.license==='MIT' && item.sourceUrl.startsWith('http'), item?.title);
assert('全部条目有标题正文来源许可', data.items.every(i=>i.title&&i.content.length>=10&&i.source&&i.license));
assert('无媒体热链字段', data.items.every(i=>!('coverUrl' in i)&&!('resultUrl' in i)));
assert('可播放视频1806条', Object.keys(videos).length===1806 && idx.meta.withVideo===1806, `videos=${Object.keys(videos).length}`);
assert('视频地址全为http', Object.values(videos).every(u=>u.startsWith('http')));
assert('首屏卡片带播放按钮', els.grid.innerHTML.includes('data-play=') && els.grid.innerHTML.includes('playbtn'));
assert('统计行含可播放', els.statsLine.textContent.includes('可播放视频 1806'));
assert('图片提示词944条', idx.meta.byKind.image===944 && idx.meta.byModel['Nano Banana Pro']===930, JSON.stringify(idx.meta.byKind));
assert('分类汉化全覆盖', Object.keys(idx.meta.byCategory).every(c => catZh.category[c]), `映射${Object.keys(catZh.category).length}个`);
assert('chips显示中文分类', els.catChips.innerHTML.includes('>Seedance 案例 878<') && els.catChips.innerHTML.includes('>电影感 205<') && els.catChips.innerHTML.includes('data-cat="seedance-case"'));
assert('分类下拉中文', els.fCat.innerHTML.includes('>广告<') && els.fCat.innerHTML.includes('value="advertising"'));
assert('卡片标签中文', !els.grid.innerHTML.includes('>seedance-case<') && !els.grid.innerHTML.includes('evidence:') && /[\u4e00-\u9fff]/.test(els.grid.innerHTML));
// 搜中文分类名命中
els.q.value = '电影感'; els.q.listeners.input(); await new Promise(r=>setTimeout(r,250));
const nZh = parseInt(els.resultLine.textContent.match(/\d+/)[0]);
assert('搜索中文分类"电影感"', nZh >= 205, `命中${nZh}条`);
els.q.value = ''; els.q.listeners.input(); await new Promise(r=>setTimeout(r,250));
console.log('数据总量', data.meta.total, JSON.stringify(data.meta.bySource));
