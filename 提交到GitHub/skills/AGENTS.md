# skills/ 目录规约

本目录存放**本项目自编**的 CodeBuddy 技能，用于复现与扩展暖爪宠物医院的开发流程。

## 文件结构
- `<skill-name>/SKILL.md` — 技能主文件，必须含 YAML frontmatter（`name`、`description`）
- `<skill-name>/assets/` — 可复用模板与静态资源
- `<skill-name>/references/` — 场景化参考文档
- `<skill-name>/scripts/` — 可选辅助脚本

## 内容要求
- 技能内容必须与本项目实际文件、函数、密钥边界、测试命令一致
- 禁止放入从第三方技能市场直接拷贝的文件（第三方拷贝不计入自编技能评分）
- 工作流需包含多步骤、条件分支与工具编排说明，避免泛化模板

## 维护规则
- 修改 `index.html` 结构或关键函数后，同步更新 `pet-clinic-web-builder/SKILL.md` 中的映射表
- 新增技能前先在 `docs/02-开发计划.md` 记录任务，并在 `review/` 按规范自检
