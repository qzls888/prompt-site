'use strict';
const PAGE = 24;
let ALL = [], filtered = [], shown = 0, current = null;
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
  ALL.forEach(i => i._s = (i.title + ' ' + i.model + ' ' + i.category + ' ' + (i.tags || []).join(' ') + ' ' + i.content).toLowerCase());
  const m = d.meta;
  $('statsLine').textContent = `共 ${m.total} 条 · 真实示例图 ${m.withRealImage || 0} 条 · 分类示例封面 ${m.withCategoryCover || 0} 条 · 视频 ${m.byKind.video || 0} · 图片 ${m.byKind.image || 0} · 一键复制直接用`;
  fillSelect('fModel', Object.keys(m.byModel));
  fillSelect('fCat', Object.keys(m.byCategory));
  fillSelect('fRatio', Object.keys(m.byRatio).filter(x => x !== '未标注'));
  const top = Object.entries(m.byCategory).slice(0, 10);
  $('catChips').innerHTML = top.map(([c, n]) =>
    `<button type="button" class="chip" data-cat="${esc(c)}">${esc(c)} ${n}</button>`).join('');
  document.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
    const on = ch.classList.contains('on');
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('on'));
    $('fCat').value = on ? '' : ch.dataset.cat;
    if (!on) ch.classList.add('on');
    apply();
  });
  apply();
}
function fillSelect(id, vals) {
  $(id).innerHTML += vals.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
}
function apply() {
  const q = $('q').value.trim().toLowerCase();
  const model = $('fModel').value, kind = $('fKind').value,
        cat = $('fCat').value, ratio = $('fRatio').value, sort = $('fSort').value;
  filtered = ALL.filter(i =>
    (!model || i.model === model) && (!kind || i.kind === kind) &&
    (!cat || i.category === cat) && (!ratio || i.ratio === ratio) &&
    (!q || i._s.includes(q)));
  if (sort === 'default') filtered.sort((a, b) => ((b.image && !b._catCover) ? 1 : 0) - ((a.image && !a._catCover) ? 1 : 0));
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
  return `<article class="card">
    <div class="cover" style="background:linear-gradient(135deg,hsl(${h},65%,42%),hsl(${(h + 60) % 360},70%,30%))">
      ${i.image ? `<img src="${esc(i.image.startsWith('/posters/') ? 'https://raw.githubusercontent.com/SkyNotSilent/awesome-MiniMax-H3-cases/main/public' + i.image : i.image)}" alt="${esc(i.title)}效果图" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
      <span class="kind">${i.kind === 'image' ? '🖼️' : '🎞️'}</span>
      ${i._catCover ? '<span class="meta">分类示例图</span>' : ''}
      ${meta ? `<span class="meta">${esc(meta)}</span>` : ''}
    </div>
    <div class="body">
      <h3>${esc(i.title)}</h3>
      <p class="preview">${esc(i.content.slice(0, 160))}…</p>
      <div class="tags"><span class="tag">${esc(i.model)}</span><span class="tag">${esc(i.category)}</span>${(i.tags || []).slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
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
  $('mBadges').innerHTML = [current.model, current.kind === 'image' ? '图片' : '视频', current.category, current.ratio, current.duration, ...(current.tags || [])]
    .filter(Boolean).map(t => `<span class="tag">${esc(t)}</span>`).join('');
  $('mContent').textContent = current.content;
  $('mSource').textContent = `来源：${current.source} · 许可：${current.license}` +
    (current.attribution ? ` · 署名：${current.attribution}` : '') +
    (current.upstreamCredit ? ` · 原作者：${current.upstreamCredit}` : '');
  const a = $('srcLink');
  if (current.sourceUrl) { a.href = current.sourceUrl; a.hidden = false; } else a.hidden = true;
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeModal() { $('modal').hidden = true; document.body.style.overflow = ''; }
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
  const o = e.target.closest('[data-open]'), c = e.target.closest('[data-copy]');
  if (o) openModal(o.dataset.open);
  if (c) copyText(byId(c.dataset.copy).content);
});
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
