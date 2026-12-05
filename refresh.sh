#!/usr/bin/env bash
# 一键刷新模型浏览器数据并打开
set -euo pipefail
cd "$(dirname "$0")"
node refresh.mjs
if command -v xdg-open >/dev/null 2>&1; then xdg-open index.html >/dev/null 2>&1 || true
elif command -v open >/dev/null 2>&1; then open index.html || true
fi