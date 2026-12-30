# tests/ 目录规约

本目录存放测试代码。

## 文件结构
- `core.js` — 从 index.html 抽取的核心纯逻辑（Node 环境）
- `core.test.js` — Node 测试（node:test）
- `test_core.py` — Python 测试（unittest，当前环境必跑）
- `coverage_report.py` — 静态覆盖率统计脚本（由工具输出 `coverage_report.md`）
- `coverage_report.md` — 覆盖率报告（禁止手工编造）

## 测试规范
- 每个功能点必须有正例和反例
- 覆盖：手机号校验、支付密码、密钥验证、订单号、套餐金额、订单增删/查询、客服关键词、登录哈希
- 新增逻辑时同步补充 `core.js`、`core.test.js`、`test_core.py` 三处用例

## 运行方式
```
python -m unittest discover -s tests -p "test_*.py" -v
```

## 维护规则
- 测试失败时禁止合入新功能
- 覆盖率目标 > 50%
