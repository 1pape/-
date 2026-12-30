# AGENTS.md — 项目规约

本文件定义 CodeBuddy AI 代理在本项目中必须遵守的规约。所有代理处理本项目任务前必须先读取本文件，再读取涉及目录的 `AGENTS.md`（详见 `.codebuddy/rules/project-rules.md`）。规约与代码实际结构矛盾时以实际代码为准并同步修正规约。

## 项目概述

- **项目名称**：暖爪宠物医院（新动物）
- **类型**：纯前端静态单页应用 + PWA，另提供可直接打开的纯网页版
- **主文件**：`index.html`（HTML + 内联 CSS + 内联 JS，当前页脚 `v12`）
- **纯网页版**：`新动物医院.html`（从 `index.html` 去除 PWA 引用生成）

## 目录结构规约

```
./
├── README.md           # 项目全貌与快速上手（五要素齐全）
├── AGENTS.md           # 本文件：根目录项目规约
├── index.html          # 主页面（唯一入口）
├── 新动物医院.html      # 纯网页版
├── manifest.json       # PWA 应用清单
├── sw.js               # Service Worker（网络优先）
├── launch.html         # 启动页（清缓存后跳转）
├── clear-sw.html       # 独立清缓存页
├── 启动新动物.vbs       # Windows 桌面启动脚本
├── icon-*.png          # 图标资源
├── 实验报告-使用与创建技能.docx / 实验-使用与创建技能skill.docx / 提交作业指南.md
│                       # 课程实验材料（非网站运行依赖）
├── docs/               # 规格文档（见 docs/AGENTS.md）
├── tests/              # 测试代码与覆盖率报告（见 tests/AGENTS.md）
├── review/             # 分模块评审规范（见 review/AGENTS.md）
├── security/           # 安全扫描脚本与报告（见 security/AGENTS.md）
├── skills/             # 本项目自编技能（见 skills/AGENTS.md）
├── assets/             # 静态资源（见 assets/AGENTS.md）
├── .codebuddy/rules/   # CodeBuddy 代理配置
└── .github/workflows/  # CI 自动化测试配置
```

新增一级目录时必须同步建立该目录的 `AGENTS.md` 并更新本结构树。

## 编码规约

1. **单文件优先**：页面逻辑集中在 `index.html`，CSS 用 `<style>` 内联，JS 用 `<script>` 内联；`新动物医院.html` 由 `index.html` 去除 PWA 引用同步生成。
2. **命名规范**：HTML id 用 camelCase（如 `goPayBtn`、`confirmPay`），CSS class 用短横线（如 `package-card`）。
3. **安全写入 DOM**：禁止用 `innerHTML` 写入用户可控数据，统一用 `textContent` + `createElement`。
4. **版本标记**：每次修改 `index.html` 后，同步递增页脚 `vN` 版本号并告知用户新版本号。
5. **PWA 约束**：`sw.js` 对 HTML 页面永久走网络，不缓存，避免用户看到旧版本。
6. **注释语言**：代码注释使用简体中文。

## 密钥与验证规约

- 演示密钥（`pet2026` 查看、`del888` 删除）与演示账号（`admin` / `123456`）仅用于教学，写在 `index.html` 顶部常量区并明确标注"演示"。
- 任何真实密钥**禁止**出现在前端代码、仓库文件或对话记录中；遇到真实密钥需求必须拒绝并提示改用后端。
- 新增敏感操作必须走二级验证（如管理员删除订单先校验 `DELETE_KEY`），不得直接执行。

## 测试规约

- 所有新增 JS 纯逻辑需在 `tests/core.js` 同步抽取，并在 `tests/core.test.js` 与 `tests/test_core.py` 补充正例和反例。
- 测试框架（双轨，零第三方依赖）：Node.js 内置 `node:test`；Python 标准库 `unittest`（当前环境必跑）。
- 运行命令：
  - `python -m unittest discover -s tests -p "test_*.py" -v`
  - `node --test tests/core.test.js`（需 Node.js 18+）
- 静态覆盖率目标 ≥ 50%，由 `tests/coverage_report.py` 生成 `tests/coverage_report.md`。

## 文档规约

- 需求、计划、部署、架构文档放 `docs/`，新增需求须先更新 `docs/01-需求分析.md` 再编码。
- 任何架构决策需同步更新 `docs/04-项目架构及技术选型.md`。
- 评审标准见 `review/00-索引.md`，提交前按索引按需加载对应规范。

## 安全规约

- 每次功能变更后重新运行 `python security/scan.py`，并由工具输出更新 `security/安全扫描报告.md`。
- 扫描必须覆盖 SAST、SCA、密钥扫描、提示词注入四项，报告须含工具名、时间、扫描范围与告警明细。

## 禁止事项

- 不得引入外部 CDN 或第三方 JS（保持零依赖）。
- 不得使用 `eval`、`Function`、`document.write`。
- 不得在前端存储真实用户敏感数据（仅 `localStorage` 演示）。
- 不得手工编造安全扫描结果或测试覆盖率数据，所有证据须由工具真实输出。
