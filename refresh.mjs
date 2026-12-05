#!/usr/bin/env node
// 刷新模型浏览器数据：调用本机 OpenCode 服务 API，把最新模型表注入 index.html
// 用法：node refresh.mjs   （或 ./refresh.sh）
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const templatePath = join(here, "template.html");
const htmlPath = join(here, "index.html");

function api(path) {
  // 优先用 opencode CLI（自动处理端口/鉴权），失败则退回 curl
  try {
    return JSON.parse(execFileSync("opencode", ["api", "GET", path], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 30000,
    }));
  } catch {
    return JSON.parse(execFileSync("curl", [
      "-s", "-u", `opencode:${process.env.OPENCODE_PASSWORD || passwordFromConfig()}`,
      `http://127.0.0.1:${portFromSsh()}/${path}`,
    ], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 30000 }));
  }
}

function passwordFromConfig() {
  try {
    const cfg = JSON.parse(readFileSync(process.env.HOME + "/.config/opencode/service.json", "utf8"));
    return cfg.password;
  } catch { return ""; }
}
function portFromSsh() {
  try {
    const out = execFileSync("ss", ["-tlnp"], { encoding: "utf8" });
    const m = out.match(/127\.0\.0\.1:(\d+)\s+.*opencode(?:exe)?/);
    return m ? m[1] : "4096";
  } catch { return "4096"; }
}

const models = api("/api/model").data || [];
const providers = api("/api/provider").data || [];
const nameById = Object.fromEntries(providers.map(p => [p.id, p.name]));

const pick = (m) => ({
  providerID: m.providerID,
  providerName: nameById[m.providerID] || m.providerID,
  modelID: m.modelID,
  id: m.id,
  name: m.name || m.modelID,
  type: m.type,
  variants: (m.variants || []).map(v => v.id),
  capabilities: m.capabilities || {},
  cost: (m.cost || []).map(c => ({ input: c.input, output: c.output })),
  released: m.time && m.time.released,
});

const data = models.map(pick);
writeFileSync(join(here, "models.json"), JSON.stringify(data, null, 1));

// 从模板生成 index.html（模板保持干净，仓库不存个人数据）
const template = readFileSync(templatePath, "utf8");
const lines = template.split("\n");
const idx = lines.findIndex(l => l.startsWith("const MODEL_DATA = "));
if (idx === -1) {
  console.error("template.html 中找不到 MODEL_DATA 声明，请检查文件是否完整");
  process.exit(1);
}
lines[idx] = `const MODEL_DATA = ${JSON.stringify(data)};`;
writeFileSync(htmlPath, lines.join("\n"));
console.log(`✓ 已刷新 ${data.length} 个模型（来自 ${Object.keys(nameById).length} 个供应商配置）。双击 index.html 查看，或运行 ./refresh.sh`);