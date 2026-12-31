'use strict';
const PAGE = 24;
let ALL = [], filtered = [], shown = 0, current = null;
let CAT_ZH = {}, TAG_ZH = {};
const catZh = c => CAT_ZH[c] || c;
const tagZh = t => TAG_ZH[t] || catZh(t) || t;
const showTags = tags => (tags || []).filter(t => !/^(evidence:|stability:)/.test(t));
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HUES = [335, 25, 265, 200, 160, 45, 300, 190];
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % HUES.length; return HUES[h]; };

async function load() {
  const r = await fetch('data/index.json');
  const d = await r.json();
  const parts = await Promise.all(d.shards.map(s => fetch('data/' + s).then(x => x.json())));
  ALL = parts.flatMap(p => p.items);
  try {
    const covers = await fetch('data/covers.json').then(x => x.json());
    ALL.forEach(i => {
      if (!i.image && covers.real && covers.real[i.id]) i.image = covers.real[i.id];
      if (!i.image && covers.category && covers.category[i.id]) { i.image = covers.category[i.id]; i._catCover = true; }
    });
  } catch {}
  try {
    const zh = await fetch('data/category-zh.json').then(x => x.json());
    CAT_ZH = zh.category || {}; TAG_ZH = zh.tags || {};
  } catch {}
  try {
    const videos = await fetch('data/videos.json').then(x => x.json());
    ALL.forEach(i => { if (videos[i.id]) i.video = videos[i.id]; });
  } catch {}
  ALL.forEach(i => i._s = (i.title + ' ' + i.model + ' ' + i.category + ' ' + catZh(i.category) + ' ' + (i.tags || []).join(' ') + ' ' + (i.tags || []).map(tagZh).join(' ') + ' ' + i.content).toLowerCase());
  const m = d.meta;
  $('statsLine').textContent = `共 ${m.total} 条 · 可播放视频 ${m.withVideo || 0} 条 · 真实示例图 ${m.withRealImage || 0} 条 · 分类示例封面 ${m.withCategoryCover || 0} 条 · 一键复制直接用`;
  fillSelect('fModel', Object.keys(m.byModel));
  fillSelect('fCat', Object.keys(m.byCategory), catZh);
  fillSelect('fRatio', Object.keys(m.byRatio).filter(x => x !== '未标注'));
  const top = Object.entries(m.byCategory).slice(0, 10);
  $('catChips').innerHTML = top.map(([c, n]) =>
    `<button type="button" class="chip" data-cat="${esc(c)}">${esc(catZh(c))} ${n}</button>`).join('');
  document.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
    const on = ch.classList.contains('on');
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
    $('fCat').value = on ? '' : ch.dataset.cat;
    if (!on) ch.classList.add('on');
    apply();
  });
  apply();
}
function fillSelect(id, vals, label = v => v) {
  $(id).innerHTML += vals.map(v => `<option value="${esc(v)}">${esc(label(v))}</option>`).join('');
}
function apply() {
  const q = $('q').value.trim().toLowerCase();
  const model = $('fModel').value, kind = $('fKind').value,
        cat = $('fCat').value, ratio = $('fRatio').value, sort = $('fSort').value;
  filtered = ALL.filter(i =>
    (!model || i.model === model) && (!kind || i.kind === kind) &&
    (!cat || i.category === cat) && (!ratio || i.ratio === ratio) &&
    (!q || i._s.includes(q)));
  if (sort === 'default') filtered.sort((a, b) => ((b.video ? 2 : 0) + ((b.image && !b._catCover) ? 1 : 0)) - ((a.video ? 2 : 0) + ((a.image && !a._catCover) ? 1 : 0)));
  if (sort === 'title') filtered.sort((a, b) => a.title.localeCompare(b.title, 'zh'));
  if (sort === 'long') filtered.sort((a, b) => b.content.length - a.content.length);
  shown = 0;
  $('grid').innerHTML = '';
  $('resultLine').textContent = `找到 ${filtered.length} 条`;
  $('empty').hidden = filtered.length > 0;
  more();
}
function card(i) {
  const h = hue(i.category);
  const meta = [i.ratio, i.duration].filter(Boolean).join(' · ');
  return `<article class="card" data-card="${i.id}">
    <div class="cover" ${i.video ? `data-play="${i.id}" title="点击播放预览"` : `data-open="${i.id}" title="点击查看详情"`} style="background:linear-gradient(135deg,hsl(${h},65%,42%),hsl(${(h + 60) % 360},70%,30%))">
      ${i.image ? `<img src="${esc(i.image.startsWith('/posters/') ? 'https://raw.githubusercontent.com/SkyNotSilent/awesome-MiniMax-H3-cases/main/public' + i.image : i.image)}" alt="${esc(i.title)}效果图" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
      ${i.video ? '<span class="playbtn">▶</span>' : ''}
      <span class="kind">${i.kind === 'image' ? '🖼️' : '🎞️'}</span>
      ${i._catCover ? '<span class="meta">分类示例图</span>' : ''}
      ${meta ? `<span class="meta">${esc(meta)}</span>` : ''}
    </div>
    <div class="body">
      <h3 data-open="${i.id}" title="点击查看详情">${esc(i.title)}</h3>
      <p class="preview">${esc(i.content.slice(0, 160))}…</p>
      <div class="tags"><span class="tag">${esc(i.model)}</span><span class="tag">${esc(catZh(i.category))}</span>${showTags(i.tags).slice(0, 3).map(t => `<span class="tag">${esc(tagZh(t))}</span>`).join('')}</div>
      <div class="cardbtns">
        <button type="button" data-open="${i.id}">查看全文</button>
        <button type="button" class="copy" data-copy="${i.id}">复制提示词</button>
      </div>
    </div></article>`;
}
function more() {
  const slice = filtered.slice(shown, shown + PAGE);
  $('grid').insertAdjacentHTML('beforeend', slice.map(card).join(''));
  shown += slice.length;
  $('moreBtn').hidden = shown >= filtered.length;
  if (shown) $('resultLine').textContent = `找到 ${filtered.length} 条，已显示 ${shown} 条`;
}
const byId = id => ALL.find(i => i.id === id);
function openModal(id) {
  current = byId(id);
  $('mTitle').textContent = current.title;
  $('mBadges').innerHTML = [current.model, current.kind === 'image' ? '图片' : '视频', catZh(current.category), current.ratio, current.duration, ...showTags(current.tags).map(tagZh)]
    .filter(Boolean).map(t => `<span class="tag">${esc(t)}</span>`).join('');
  $('mContent').textContent = current.content;
  $('mSource').textContent = `来源：${current.source} · 许可：${current.license}` +
    (current.attribution ? ` · 署名：${current.attribution}` : '') +
    (current.upstreamCredit ? ` · 原作者：${current.upstreamCredit}` : '');
  const mv = $('mVideo'), tip = $('mVideoTip'), mi = $('mImg');
  tip.hidden = true;
  const imgSrc = current.image ? (current.image.startsWith('/posters/') ? 'https://raw.githubusercontent.com/SkyNotSilent/awesome-MiniMax-H3-cases/main/public' + current.image : current.image) : '';
  if (!current.video && imgSrc) { mi.src = imgSrc; mi.hidden = false; } else { mi.removeAttribute('src'); mi.hidden = true; }
  if (current.video) {
    mv.referrerPolicy = 'no-referrer';
    mv.src = current.video;
    if (current.image && !current.image.startsWith('/posters/')) mv.poster = current.image; else mv.removeAttribute('poster');
    mv.hidden = false;
    mv.load();
    clearTimeout(mv._t);
    mv._t = setTimeout(() => {
      if (mv.readyState < 2) { tip.textContent = '视频加载较慢或该来源暂时播不了，可点下方「查看原文」到原站观看。'; tip.hidden = false; }
    }, 12000);
    mv.onerror = () => { tip.textContent = '这条视频暂时播不了，可点下方「查看原文」到原站观看。'; tip.hidden = false; };
  } else { mv.pause(); mv.removeAttribute('src'); mv.load(); mv.hidden = true; }
  const a = $('srcLink');
  if (current.sourceUrl) { a.href = current.sourceUrl; a.hidden = false; } else a.hidden = true;
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeModal() { const mv = $('mVideo'); mv.pause(); $('modal').hidden = true; document.body.style.overflow = ''; }
function togglePreview(cover) {
  const i = byId(cover.dataset.play);
  let v = cover.querySelector('video');
  if (!v) {
    v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.referrerPolicy = 'no-referrer';
    v.setAttribute('webkit-playsinline', '');
    if (i.image && !i.image.startsWith('/posters/')) v.poster = i.image;
    v.src = i.video;
    v.addEventListener('playing', () => { cover.classList.remove('loading'); cover.classList.add('playing'); });
    v.addEventListener('error', () => {
      cover.classList.remove('loading', 'playing'); cover.classList.add('verror');
      const b = cover.querySelector('.playbtn'); if (b) b.textContent = '播不了·看原文';
    }, true);
    cover.prepend(v);
  }
  if (v.paused) {
    document.querySelectorAll('.cover video').forEach(x => { if (x !== v) x.pause(); });
    cover.classList.add('loading');
    v.play().catch(() => { cover.classList.remove('loading'); });
    clearTimeout(v._t);
    v._t = setTimeout(() => {
      if (v.readyState < 2) {
        cover.classList.remove('loading');
        const b = cover.querySelector('.playbtn'); if (b && !cover.classList.contains('playing')) b.textContent = '加载慢·再点重试';
      }
    }, 12000);
  }
  else { v.pause(); cover.classList.remove('playing', 'loading'); }
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  const t = $('toast'); t.hidden = false;
  setTimeout(() => t.hidden = true, 1600);
}
let qTimer;
$('q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(apply, 150); });
$('grid').addEventListener('click', e => {
  const c = e.target.closest('[data-copy]');
  if (c) { copyText(byId(c.dataset.copy).content); return; }
  const p = e.target.closest('[data-play]');
  if (p) { togglePreview(p); return; }
  const o = e.target.closest('[data-open]');
  if (o) { openModal(o.dataset.open); return; }
  const card = e.target.closest('[data-card]');
  if (card) openModal(card.dataset.card);
});
if (matchMedia('(hover:hover)').matches) {
  $('grid').addEventListener('mouseover', e => {
    const p = e.target.closest('[data-play]');
    if (p && !p.classList.contains('playing')) togglePreview(p);
  });
  $('grid').addEventListener('mouseout', e => {
    const p = e.target.closest('[data-play]');
    if (p && p.classList.contains('playing') && !p.contains(e.relatedTarget)) togglePreview(p);
  });
}
['fModel', 'fKind', 'fCat', 'fRatio', 'fSort'].forEach(id => $(id).addEventListener('change', apply));
$('moreBtn').onclick = more;
$('reset').onclick = () => {
  $('q').value = ''; ['fModel', 'fKind', 'fCat', 'fRatio', 'fSort'].forEach(id => $(id).value = id === 'fSort' ? 'default' : '');
  document.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
  apply();
};
$('modalClose').onclick = closeModal;
$('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('copyBtn').onclick = () => current && copyText(current.content);
load().catch(e => { $('statsLine').textContent = '数据加载失败：' + e.message; });
