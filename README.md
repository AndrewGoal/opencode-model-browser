# model-browser · OpenCode 模型浏览器

一个本地小应用，**查询并一键复制 OpenCode 里所有可用模型的完整名字**（含供应商前缀，如 `openrouter/openai/gpt-6-luna`），方便直接粘贴到对话里切换模型、或粘进配置文件。

零依赖、单文件网页（模板 + 数据注入），数据来自本机 OpenCode 服务，**不联网、不上传**。

## 使用

**方式一：一键刷新 + 打开（推荐）**

```bash
./refresh.sh
```

从本机 OpenCode 服务拉取最新模型表（新加模型后运行一次即可），并自动打开页面。

**方式二：直接打开（数据已内置，离线可用）**

双击 `index.html`，或在终端运行：

```bash
xdg-open index.html     # Linux
open index.html         # macOS
```

**方式三：系统菜单（Omarchy）**

菜单 → Personal → **模型浏览器**（或直接按 `Super+Space` 搜「模型」），一键刷新并打开。

## 功能

- 🔍 **搜索**：按模型名或完整 ID 模糊匹配
- 📋 **点击任意一行**：复制完整模型名（`供应商/模型ID`）
- 📋 **复制全部**：一键复制当前筛选结果的所有模型名（每行一个）
- 🏷 **筛选**：按供应商下拉过滤；☑ 免费 只看 0 计价模型
- 🌓 **主题**：深色/浅色自动跟随系统，可手动切换
- 每个模型显示：变体数、能力徽章（🔧工具 / 🖼看图 / 🎬视频 / 🎙音频）、价格（免费 / $输入/$输出）

## 原理

`refresh.mjs` 通过 `opencode api GET /api/model` 获取本机 OpenCode 已配置的全部模型（含供应商、能力、价格），转换成紧凑 JSON 注入 `template.html` 生成 `index.html`。因此页面本身零依赖、零网络请求。

## Omarchy 菜单集成

在 `~/.config/omarchy/extensions/omarchy-menu.jsonc` 中加一行（菜单文件支持热加载，无需重启）：

```jsonc
"personal.model-browser": {
  "icon": "🧠",
  "label": "模型浏览器",
  "description": "OpenCode 可用模型全表（一键复制完整模型名）",
  "aliases": ["模型", "models", "model browser", "模型列表"],
  "action": "~/.local/bin/model-browser"
}
```

启动脚本（随意放在 PATH 里）：

```bash
#!/usr/bin/env bash
set -euo pipefail
DIR="$HOME/model-browser"   # 改成你的实际路径
node "$DIR/refresh.mjs"
xdg-open "$DIR/index.html" || open "$DIR/index.html"
```

## 目录结构

```
model-browser/
├── template.html       # 界面模板（占位符，干净可入库）
├── refresh.mjs         # 刷新脚本：调用 opencode api 注入数据生成 index.html
├── refresh.sh          # 一键入口：刷新 + 打开浏览器
├── index.html          # 本地生成文件（含个人模型数据，已 gitignore）
├── models.json         # 本地生成的数据快照（已 gitignore）
└── README.md
```

## 环境要求

- Node.js 18+（用内置 fetch / child_process，零 npm 依赖）
- 本机运行中的 OpenCode 服务（`opencode api` 可用即可）

## License

MIT