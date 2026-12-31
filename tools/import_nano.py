#!/usr/bin/env python3
"""导入 Nano Banana Pro 图片提示词（xianyu110/awesome-nanobananapro-prompts, MIT）。
只读 JSON 数据，不执行外部代码。用法: import_nano.py <cases.json>
"""
import json, hashlib, re, collections, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG_BASE = "https://raw.githubusercontent.com/xianyu110/awesome-nanobananapro-prompts/main/gpt4o-image-prompts-master/"

# 关键词 -> 现有分类（优先中文分类名/已汉化英文键）
RULES = [
    (r"ppt|slides|幻灯|演示文稿|信息图|infographic|图表|diagram|流程图|思维导图", "education-science"),
    (r"海报|poster|广告|advertis|宣传|banner|封面设计|logo|标志|品牌", "advertising"),
    (r"产品|product|商品|电商|包装|packaging|瓶|香水|手表|鞋|sneaker|耳机", "product-commercial"),
    (r"手办|figure|玩偶|娃娃|盲盒|3d|三维|黏土|clay|乐高|lego", "animation"),
    (r"动漫|anime|漫画|manga|二次元|插画|illustration|水彩|油画|绘画|painting|素描|sketch", "anime-manga"),
    (r"古风|汉服|武侠|仙侠|中国风|水墨|唐装|旗袍|宫廷", "古风历史"),
    (r"科幻|sci-fi|赛博|cyberpunk|机器人|robot|未来|太空|宇宙|星球", "fantasy-scifi"),
    (r"建筑|architecture|室内|装修|interior|房间|客厅|卧室|城市|街道|city|街景", "architecture"),
    (r"风景|landscape|自然|nature|山|海滩|森林|湖|日落|天空|花园|动物|猫|狗|pet|cat|dog", "nature"),
    (r"时尚|fashion|穿搭|服装|outfit|模特|model|试衣|裙|西装|街拍", "时尚人像"),
    (r"自拍|selfie|vlog|镜面|mirror", "自拍Vlog"),
    (r"人像|portrait|肖像|写真|女孩|女生|女性|男人|男生|人物|person|woman|girl|man\b|脸|face", "portrait"),
    (r"食物|food|美食|餐厅|咖啡|coffee|蛋糕|饮品|食谱", "ugc-food-travel"),
    (r"游戏|game|像素|pixel", "creative"),
    (r"搞笑|funny|meme|梗|幽默", "comedy"),
    (r"修复|restore|老照片|上色|colorize|抠图|换背景|background|编辑|edit|修改|替换|replace", "workflow"),
]

def classify(title, prompt, orig_cat):
    if orig_cat == "PPT/Slides":
        return "education-science"
    text = (title + " " + prompt[:600]).lower()
    for pat, cat in RULES:
        if re.search(pat, text):
            return cat
    return "creative"

def norm(s):
    return re.sub(r"\s+", "", (s or "")).lower()

def main():
    cases = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))["cases"]
    idx = json.loads((ROOT / "data/index.json").read_text(encoding="utf-8"))
    existing = []
    for shard in idx["shards"]:
        existing += json.loads((ROOT / "data" / shard).read_text(encoding="utf-8"))["items"]
    seen_title = {norm(i["title"]) for i in existing}
    seen_content = {norm(i["content"])[:400] for i in existing}
    seen_id = {i["id"] for i in existing}

    new, stats = [], collections.Counter()
    for c in cases:
        title = (c.get("title") or "").strip()
        content = (c.get("prompt") or "").strip()
        if not title or len(content) < 10:
            stats["skipped_short"] += 1
            continue
        if norm(title) in seen_title or norm(content)[:400] in seen_content:
            stats["dup"] += 1
            continue
        seen_title.add(norm(title)); seen_content.add(norm(content)[:400])
        img = (c.get("image") or "").strip()
        if img and not img.startswith("http"):
            img = IMG_BASE + img.lstrip("/")
        ratio_m = re.search(r"\b(9:16|16:9|1:1|3:4|4:3|2:3|3:2|4:5|5:4|21:9)\b", content)
        item = {
            "title": title,
            "content": content,
            "category": classify(title, content, c.get("category") or ""),
            "kind": "image",
            "model": "Nano Banana Pro",
            "ratio": ratio_m.group(1) if ratio_m else "",
            "tags": ["Nano Banana", "图片提示词"] + [t for t in (c.get("tags") or []) if isinstance(t, str)][:3],
            "source": "Awesome Nano Banana Pro Prompts (GitHub)",
            "sourceUrl": c.get("url") or "https://github.com/xianyu110/awesome-nanobananapro-prompts",
            "license": "MIT",
            "attribution": (c.get("author") or "").strip(),
            "duration": "",
        }
        if img:
            item["image"] = img
        item["id"] = hashlib.sha1((title + content[:200]).encode()).hexdigest()[:12]
        if item["id"] in seen_id:
            stats["dup_id"] += 1
            continue
        seen_id.add(item["id"])
        new.append(item)
        stats["added"] += 1
        stats["with_image" if img else "no_image"] += 1

    # 新分片：每片约 1.3MB
    shards, buf, size = [], [], 0
    n = len(idx["shards"]) + 1
    for item in new:
        s = len(json.dumps(item, ensure_ascii=False).encode())
        if buf and size + s > 1_300_000:
            name = f"prompts-{n}.json"; n += 1
            (ROOT / "data" / name).write_text(json.dumps({"items": buf}, ensure_ascii=False), encoding="utf-8")
            shards.append(name); buf, size = [], 0
        buf.append(item); size += s
    if buf:
        name = f"prompts-{n}.json"
        (ROOT / "data" / name).write_text(json.dumps({"items": buf}, ensure_ascii=False), encoding="utf-8")
        shards.append(name)

    all_items = existing + new
    covers = json.loads((ROOT / "data/covers.json").read_text(encoding="utf-8"))
    real_ids = {i["id"] for i in all_items if i.get("image")} | set(covers.get("real", {}))
    cat_ids = set(covers.get("category", {})) - real_ids
    meta = idx["meta"]
    meta.update({
        "total": len(all_items),
        "bySource": dict(collections.Counter(i["source"] for i in all_items).most_common()),
        "byModel": dict(collections.Counter(i["model"] for i in all_items).most_common()),
        "byKind": dict(collections.Counter(i["kind"] for i in all_items)),
        "byCategory": dict(collections.Counter(i["category"] for i in all_items).most_common()),
        "byRatio": dict(collections.Counter(i.get("ratio") or "未标注" for i in all_items).most_common()),
        "withImage": len(real_ids | cat_ids),
        "withRealImage": len(real_ids),
        "withCategoryCover": len(cat_ids),
    })
    idx["shards"] = idx["shards"] + shards
    (ROOT / "data/index.json").write_text(json.dumps(idx, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"stats": dict(stats), "new_shards": shards,
                      "total": meta["total"], "byKind": meta["byKind"],
                      "withRealImage": meta["withRealImage"], "withCategoryCover": meta["withCategoryCover"],
                      "new_categories": dict(collections.Counter(i["category"] for i in new).most_common())},
                     ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main()
