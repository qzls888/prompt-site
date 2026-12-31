# AI 视频提示词库

DX STUDIO 式提示词站（只参考形态，不使用其数据）：卡片墙、按模型/类型/分类/画幅筛选、关键词搜全文、详情弹窗、一键复制、加载更多、手机端适配。纯静态站，零构建。

## 数据（2953 条，2026-12-30 扩量构建）

| 来源 | 条数 | 许可 |
|---|---|---|
| 自有精选库（提示词精选-318条.json） | 318 | 自有数据 |
| Awesome Muse Prompts（github.com/museaigen/awesome-muse-prompts）新增 | 19 | MIT |
| Awesome AI Video Prompts 手写精选（12 场景 × 9 模型） | 108 | MIT |
| Awesome AI Video Prompts 导入库（10 个 MIT 合集，去重后） | 2508 | MIT |
| 合计 | **2953**（视频 2939 / 图片 14，123 个分类，37 个模型） | |

构建过程：首批 337 条同前（自有自定义 3 条占位跳过、3 条重复；Muse GitHub 源 151 条中 132 条重复，新增 19）。扩量源 FreeCreateApp/awesome-ai-video-prompts 共 2617 条（108 手写精选 + 2509 导入，条数与仓库 README 一致，LICENSE 为 MIT），按正文规范化与现有数据去重 1 条，实际新增 2616 条。每条保留来源、许可、署名与原文链接（导入条目保留上游 attribution/upstreamCredit/upstreamTier）。**媒体（视频/封面图）未搬运、未热链**，卡片封面为纯色渐变占位。

MIT 许可要求保留版权声明：Copyright (c) 2026 Muse AI Generator (https://www.museaigen.com)；Copyright (c) 2026 FreeCreate (https://freecreate.app)，已标注在站脚与本文件。

扩量导入：`python3 tools/import_freecreate.py data/prompts.json <仓库>/prompts/generated.json <仓库>/prompts/library.json <输出目录>`（外部 JSON 建议沙箱解析）。

数据文件（线上分片版，2026-12-30 上线）：`data/index.json`（meta + 分片清单）+ `data/prompts-1.json` 至 `prompts-6.json`（6 片合计 2953 条）+ `data/stats.json`（统计）。前端 `assets/app.js` 先读 index.json 再并行合并 6 分片。本地另保留合并版 `data/prompts.json` 作构建源，不上线（单文件 8.3MB 超推送接口限制）。重建数据：

```bash
python3 tools/build_data.py <精选318.json> <getstate.json> <github的data/prompts.json> data
```

手动加新提示词：往本地 `data/prompts.json` 的 `items` 数组加一条（字段：id/title/content/category/kind/model/ratio/tags/duration/source/sourceUrl/license），同步改 `meta` 统计，再重新拆 6 分片并更新 `data/index.json` 后推送；或改源数据后跑上面的构建脚本。

## 本地运行

```bash
cd prompt-site && python3 -m http.server 8080
# 打开 http://127.0.0.1:8080
```

## Docker 部署

```bash
docker build -t prompt-site .
docker run -p 8080:8080 prompt-site
# 端口可改：docker run -e PORT=80 -p 80:80 prompt-site
```

## 线上部署（现行：GitHub Pages）

线上地址：https://qzls888.github.io/prompt-site/ （仓库 qzls888/prompt-site，main 分支，2026-12-30 上线亲验 2953 条）。更新方式：改本地文件后推到仓库 main，Pages 自动重新发布，推完打开线上地址验条数与搜索。

历史说明：原计划部署到 Altare 替换旧羊毛站，旧羊毛站已删除；Altare 新建应用被其 Matador 账号关联要求挡住（该账号从未注册、备份中无此账号），故改走 GitHub Pages。Altare 上留有一个未启动的空应用，不要与线上版混淆。

## 验收

`验收/功能测试.mjs`（Node DOM 桩跑真逻辑）+ `验收/功能测试.log`：首页统计、首屏 24 卡、搜索、空状态、模型/分类/画幅筛选、加载更多、来源许可字段，全部 PASS。本地 HTTP 服务五路径均 200。无头浏览器不可用，未做截图；手机端靠 CSS 媒体查询（≤480px 两列、筛选换行），上线后需真机看一眼。
