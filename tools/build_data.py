#!/usr/bin/env python3
"""合并提示词数据：自有精选 + 自有自定义 + GitHub 开源合集(MIT)。
用法: build_data.py <精选318.json> <getstate.json> <github-prompts.json> <输出目录>
只读 JSON 文本，不执行任何外部代码。媒体链接(封面/视频)一律不导入。
"""
import json, sys, hashlib, re, collections, pathlib, ast

def norm_tags(t):
    if isinstance(t, str):
        try: t = ast.literal_eval(t)
        except Exception: t = [t]
    return [str(x) for x in (t or []) if not str(x).startswith('@')]

own_path, custom_path, gh_path, out_dir = sys.argv[1:5]
out = pathlib.Path(out_dir)

def norm(s):
    return re.sub(r'\s+', '', (s or '')).lower()

items, seen_title, seen_content = [], set(), set()
stats = collections.Counter()

def add(item, source_key):
    t, c = norm(item['title']), norm(item['content'])[:400]
    if not item['title'] or len(item['content'].strip()) < 10:
        stats[source_key + '_skipped_short'] += 1
        return
    if t in seen_title or c in seen_content:
        stats[source_key + '_dup'] += 1
        return
    seen_title.add(t); seen_content.add(c)
    item['id'] = hashlib.sha1((item['title'] + item['content'][:200]).encode()).hexdigest()[:12]
    items.append(item)
    stats[source_key + '_added'] += 1

# 1) 自有精选 318
own = json.loads(pathlib.Path(own_path).read_text(encoding='utf-8'))
for x in own:
    add({
        'title': x.get('title', '').strip(),
        'content': x.get('content', '').strip(),
        'category': x.get('category') or '未分类',
        'kind': x.get('kind') or 'video',
        'model': 'Muse Video' if x.get('kind') != 'image' else 'Muse Image',
        'ratio': x.get('ratio') or '',
        'tags': norm_tags(x.get('tags')),
        'source': '自有精选库',
        'sourceUrl': '',
        'license': '自有数据',
    }, 'own')

# 2) 自有自定义 6（跳过【缺失标注】占位条，全文由 GitHub 源补）
customs = json.loads(pathlib.Path(custom_path).read_text(encoding='utf-8')).get('customs', [])
for x in customs:
    if x.get('content', '').startswith('【缺失标注】'):
        stats['custom_placeholder_skipped'] += 1
        continue
    add({
        'title': x.get('title', '').strip(),
        'content': x.get('content', '').strip(),
        'category': x.get('category') or '未分类',
        'kind': x.get('kind') or 'video',
        'model': 'Muse Video' if x.get('kind') != 'image' else 'Muse Image',
        'ratio': x.get('ratio') or '',
        'tags': norm_tags(x.get('tags')),
        'source': '自有自定义',
        'sourceUrl': '',
        'license': '自有数据',
    }, 'custom')

# 3) GitHub museaigen/awesome-muse-prompts (MIT)
gh = json.loads(pathlib.Path(gh_path).read_text(encoding='utf-8'))
topic_zh = {t['slug']: t.get('titleZh') or t['slug'] for t in gh.get('topics', [])}
for x in gh.get('prompts', []):
    content = (x.get('promptZh') or x.get('promptEn') or '').strip()
    add({
        'title': (x.get('titleZh') or x.get('titleEn') or '').strip(),
        'content': content,
        'category': topic_zh.get(x.get('topicSlug'), '未分类'),
        'kind': x.get('kind') or 'video',
        'model': x.get('modelName') or 'Muse Video',
        'ratio': x.get('ratio') or '',
        'tags': norm_tags(x.get('tagsZh')),
        'source': 'Awesome Muse Prompts (GitHub)',
        'sourceUrl': x.get('sourceUrl') or 'https://github.com/museaigen/awesome-muse-prompts',
        'license': 'MIT',
    }, 'github')

for i in items:  # 时长：从正文开头提取（如 9.40秒 / 10s），提取不到留空不编造
    m = re.search(r'(?:时长[^\d]{0,6})?(\d+(?:\.\d+)?)\s*(?:秒|s\b)', i['content'][:300])
    i['duration'] = (m.group(1).rstrip('0').rstrip('.') + '秒') if m and 1 <= float(m.group(1)) <= 120 else ''

meta = {
    'total': len(items),
    'bySource': dict(collections.Counter(i['source'] for i in items)),
    'byModel': dict(collections.Counter(i['model'] for i in items)),
    'byKind': dict(collections.Counter(i['kind'] for i in items)),
    'byCategory': dict(collections.Counter(i['category'] for i in items).most_common()),
    'byRatio': dict(collections.Counter(i['ratio'] or '未标注' for i in items)),
    'buildStats': dict(stats),
    'githubCounts': gh.get('counts'),
    'githubGeneratedAt': gh.get('generatedAt'),
}
(out / 'prompts.json').write_text(json.dumps({'meta': meta, 'items': items}, ensure_ascii=False), encoding='utf-8')
(out / 'stats.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(meta, ensure_ascii=False, indent=2))
