#!/usr/bin/env python3
"""每次发布前运行：同步升 index.html 与 assets/app.js 的版本号，破浏览器缓存。
用法: python3 tools/bump_version.py [版本号]  不传则用当前时间 YYYYMMDDHHMM
"""
import re, sys, datetime, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
v = sys.argv[1] if len(sys.argv) > 1 else datetime.datetime.now().strftime('%Y%m%d%H%M')
idx = root / 'index.html'; s = idx.read_text()
s = re.sub(r'\?v=\d+', '?v=' + v, s); idx.write_text(s)
app = root / 'assets/app.js'; s = app.read_text()
s = re.sub(r"const DATA_V = '\d+'", f"const DATA_V = '{v}'", s); app.write_text(s)
print('version ->', v)
