# AI 视频提示词库

DX STUDIO 式提示词站（只参考形态，不使用其数据）：卡片墙、按模型/类型/分类/画幅筛选、关键词搜全文、详情弹窗、一键复制、加载更多、手机端适配。纯静态站，零构建。

## 数据（337 条，2026-12-30 构建）

| 来源 | 条数 | 许可 |
|---|---|---|
| 自有精选库（提示词精选-318条.json） | 318 | 自有数据 |
| Awesome Muse Prompts（github.com/museaigen/awesome-muse-prompts）新增 | 19 | MIT |
| 合计 | **337**（视频 323 / 图片 14，27 个分类） | |

构建过程：自有自定义 6 条中 3 条为【缺失标注】占位（跳过）、3 条与精选库重复（去重）；GitHub 源共 151 条，其中 132 条与自有精选库重复（标题/正文去重），实际新增 19 条。每条保留来源与许可标注，GitHub 条目带原文链接。**媒体（视频/封面图）未搬运、未热链**，卡片封面为纯色渐变占位。

MIT 许可要求保留版权声明：Copyright (c) 2026 Muse AI Generator (https://www.museaigen.com)，已标注在站脚与本文件。

数据文件：`data/prompts.json`（meta + items）、`data/stats.json`（统计）。重建数据：

```bash
python3 tools/build_data.py <精选318.json> <getstate.json> <github的data/prompts.json> data
```

手动加新提示词：直接往 `data/prompts.json` 的 `items` 数组加一条（字段：id/title/content/category/kind/model/ratio/tags/duration/source/sourceUrl/license），并同步改 `meta` 统计；或改源数据后跑上面的构建脚本。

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

## Altare 部署步骤（免费版 1 个应用，替换旧羊毛站）

Altare 支持三种：Docker 镜像（Docker Hub/GHCR 等任意注册表）、GitHub 仓库、Edge Function。本站走 Docker 镜像最稳（官方文档 altare.gg/en/products/docker-apps）：

1. 构建并推送镜像到公开注册表（需 linux/amd64）：
   ```bash
   docker build --platform linux/amd64 -t ghcr.io/<你的GitHub名>/prompt-site:latest .
   docker push ghcr.io/<你的GitHub名>/prompt-site:latest
   ```
2. 两种换法，任选：
   - **原地换镜像（保留原地址 yangmao-v5s2.go.altare.global）**：Altare 控制台打开旧羊毛站应用 → Settings → Image → 换成新镜像、端口填 8080 → 部署。新镜像装不上会自动回滚旧镜像。CLI 等价：`altr docker set <应用名> --image ghcr.io/<名>/prompt-site:latest --port 8080`
   - **删旧建新（新地址）**：先删旧应用腾出免费版唯一的服务器位，再 Apps → Create app → Docker image → 填镜像 Check → 端口 8080、名字 prompt-site、区域选原区域 → Create。CLI：`altr docker create prompt-site ghcr.io/<名>/prompt-site:latest --port 8080`
3. 打开分配的 `*.go.altare.global` HTTPS 地址验收：首页条数、搜索、筛选、复制。
4. 可选：开启 Update automatically，以后推新镜像 tag 后 15 分钟内自动部署；绑自有域名在应用 Domains 里加 CNAME。

注意：Altare 不支持直接上传静态文件/zip，镜像必须先推到注册表；私有镜像需在控制台填注册表账号+token。

## 验收

`验收/功能测试.mjs`（Node DOM 桩跑真逻辑）+ `验收/功能测试.log`：首页统计、首屏 24 卡、搜索、空状态、模型/分类/画幅筛选、加载更多、来源许可字段，全部 PASS。本地 HTTP 服务五路径均 200。无头浏览器不可用，未做截图；手机端靠 CSS 媒体查询（≤480px 两列、筛选换行），上线后需真机看一眼。
