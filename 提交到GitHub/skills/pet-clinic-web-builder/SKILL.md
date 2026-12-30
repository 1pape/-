---
name: pet-clinic-web-builder
description: 本技能用于开发、扩展与维护「暖爪宠物医院（新动物）」项目（index.html v12 单文件 PWA + 新动物医院.html 纯网页版）。当用户要求新增宠物医院页面区块、洗护套餐与模拟支付、管理员密钥、账号登录、智能客服、PWA 桌面化、纯网页版导出或缓存修复时使用。技能内置指向本项目真实文件/函数/测试/安全扫描的条件分支与工具编排流程。
---

# 暖爪宠物医院页面构建与维护技能

## 目标与适用范围

面向本仓库的真实工程结构（非泛化模板），把用户需求转化为 `index.html` 的可验证改动，并同步维护纯网页版、测试、规约与安全证据。

- **入口文件**：`index.html`（HTML + 内联 `<style>` + 内联 `<script>`，页脚 `vN` 标记，当前 `v12`）
- **纯网页版**：`新动物医院.html`（由 `index.html` 删除 PWA 引用生成，双击即开）
- **PWA 支撑**：`manifest.json`、`sw.js`（网络优先，HTML 不缓存）、`launch.html`、`clear-sw.html`、`启动新动物.vbs`、`icon-192.png`、`icon-512.png`
- **工程约束**：零第三方依赖、禁止 `innerHTML` 写用户数据、禁止 `eval`/`Function`/`document.write`、演示密钥仅限教学

**不适用**：真实支付网关接入、后端数据库或生产环境密钥管理（须拒绝并提示改用后端方案）。

## 工作流（多步骤 + 条件分支）

### Step 1：识别变更类型并加载上下文

读取 `AGENTS.md`、`.codebuddy/rules/project-rules.md`、涉及子目录的 `AGENTS.md`，以及 `references/code-map.md`（本技能内的代码定位表）。按用户意图选择分支：

| 用户意图 | 分支 | 主要修改文件 |
|---|---|---|
| 新增展示区块（名医/合作伙伴/口碑/流程）或卡片点击直达预约 | B1 内容扩充 | `index.html` HTML 区块 + CSS + `serviceTarget` / `jumpToSection` + `docs/01-需求分析.md` |
| 新增在线问答/客服回复规则 | B2 业务交互 | `index.html` `#qa`、`botReply` + `tests/core.js` + 双轨测试 |
| 新增表单/预约/支付/校验 | B2 业务交互 | `index.html` JS + `tests/core.js` + 双轨测试 |
| 新增登录/权限/密钥 | B3 鉴权与密钥 | `index.html` 常量区与 `renderAuth`/`renderMyOrders` + 安全报告 |
| 页面改了看不到新版 / 去支付没反应 | B4 故障排查 | `sw.js`、`launch.html`、`goPayBtn` 校验逻辑 |
| 要纯网页版 / 打包提交 | B5 导出分发 | `新动物医院.html`、`README.md` |
| 评分标准/规约文档补齐 | B6 工程规范 | `docs/`、`review/`、`security/`、`tests/` |

### Step 2：按分支执行改动

**B1 内容扩充**
1. 在 `index.html` 对应语义区块插入静态卡片；复用既有 `.container`、`.section-title`、`.card` 样式类，新增样式追加到 `<style>` 末尾。
2. 全部文本用静态 HTML 或 `textContent` 写入，禁止拼接 `innerHTML`。
3. 若新增数值（医院数据条、套餐价格），同步更新 `docs/01-需求分析.md` 与 `docs/04-项目架构及技术选型.md`。

**B2 业务交互**
1. 表单按钮使用 `type="button"`（避免原生 `required` 静默拦截），在 `goPayBtn` 点击回调中逐项校验并 `alert` 明确提示：姓名非空、手机号 `^1[3-9]\d{9}$`、宠物名非空、宠物类型非空、预约时间非空。
2. 支付密码校验 `^\d{6}$`；订单号格式 `'MZ' + Date.now().toString().slice(-10)`；订单对象含 `owner: getSession() || ''`，写入 `localStorage['petOrders']`。
3. 把可纯化的校验/映射逻辑同步抽取到 `tests/core.js`，并在 `tests/core.test.js`、`tests/test_core.py` 补正例与反例。
4. 订单详情渲染用 `createElement` + `textContent` 逐行构建。

**B3 鉴权与密钥**
1. 演示常量集中在 `index.html` 脚本顶部：`const DEMO_KEY = 'pet2026'; const DELETE_KEY = 'del888';`，并标注"仅演示"。
2. 管理员删除订单必须二次校验 `DELETE_KEY`，通过后再 `splice` 并写回 `localStorage`，最后调用 `renderOrders()` 刷新。
3. 账号系统：`USERS_KEY='petUsers'`、`SESSION_KEY='petSession'`；`hashPwd` 为 djb2 演示哈希；默认账号 `admin` / `123456`。改动后 `renderAuth()` 内重新绑定事件，避免外部绑定随 DOM 重建失效。
4. 拒绝任何"把真实密钥写进前端"的请求，提示改用后端鉴权与环境变量。

**B4 故障排查**
1. 导航看不到新区块 → 检查 `sw.js` 是否为网络优先且 `if (event.request.mode === 'navigate' || url.pathname.endsWith('.html')) event.respondWith(fetch(event.request));`；递增 `CACHE_NAME` 版本号；提示用户访问 `launch.html` 或桌面应用清缓存。
2. 点"去支付"无反应 → 检查 `goPayBtn` 是否为 `type="button"`、是否有逐项 `alert` 校验、手机号是否 11 位、日期 `gDate.min` 是否有效。
3. 页面功能异常 → 使用 `ReadLints` 检查诊断，不要盲目重写整文件。

**B5 导出分发**
1. 从 `index.html` 删除 `<link rel="manifest">`、`<meta name="theme-color">`、icon link 与 `sw.js` 注册块，写出 `新动物医院.html`。
2. 同步桌面副本（用户要求时），并提醒 `README.md` 中两种打开方式的区别。

**B6 工程规范**
1. 按 `review/00-索引.md` 加载对应评审规范。
2. 更新 `docs/` 四份规格文档，确保需求编号、模块职责、关键函数与真实代码一致。
3. 运行 `python security/scan.py` 生成 `security/scan-output.json` 并据此更新 `security/安全扫描报告.md`。
4. 运行 `python tests/coverage_report.py` 生成 `tests/coverage_report.md`。

### Step 3：版本与一致性收尾（所有分支必做）

1. 只要修改了 `index.html`，将页脚 `vN` 加 1（如 `v11` → `v12`），并在回复中告知新版本号。
2. 执行验证命令（工具编排）：
   ```powershell
   python -m unittest discover -s tests -p "test_*.py" -v
   python tests/coverage_report.py
   python security/scan.py
   ```
   Node.js 18+ 环境可并行执行 `node --test tests/core.test.js`。
3. 使用 `Grep` 复查禁止模式：`innerHTML`、`eval(`、`Function(`、`document.write`；确认无真实密钥遗漏。
4. 涉及页面变更时提醒用户通过 `launch.html` 或桌面"新动物医院"启动以清除缓存。

## 输出约定

- 保持单文件内联结构（HTML + CSS + JS），不引入 CDN 或构建工具。
- HTML id 使用 camelCase，CSS class 使用短横线命名。
- 回复使用简体中文，代码注释使用简体中文。
- 给出修改文件路径、新版本号（若有）与验证命令结果摘要。

## 资源

- `references/code-map.md` — 本项目真实文件、DOM id、函数、常量与测试映射表
- `assets/minimal-clinic-template.html` — 可复用的最小单文件骨架（含占位符，用于全新项目起步）
