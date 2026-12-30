# 暖爪宠物医院代码定位表（对应 index.html v12）

## 关键常量与存储键

| 名称 | 位置 | 用途 |
|---|---|---|
| `DEMO_KEY = 'pet2026'` | `index.html` 管理员区块 | 一级查看密钥（演示） |
| `DELETE_KEY = 'del888'` | `index.html` 管理员区块 | 二级删除密码（演示） |
| `USERS_KEY = 'petUsers'` | `index.html` 登录区块 | 账号字典（演示哈希） |
| `SESSION_KEY = 'petSession'` | `index.html` 登录区块 | 当前登录会话用户名 |
| `localStorage['petOrders']` | 支付/管理员/订单查询/我的预约 | 订单数组持久化 |

## DOM id 速查

| 分组 | id |
|---|---|
| 预约表单 | `gName`、`gPhone`、`gPet`、`gPetType`、`gDate`、`gTime`、`goPayBtn`、`groomingForm` |
| 支付弹窗 | `payModal`、`payStep1`、`payStep2`、`payOrderInfo`、`payAmount`、`payPwd`、`confirmPay`、`closeModal`、`payTotal`、`orderInfo` |
| 管理员 | `adminKey`、`unlockBtn`、`keyMsg`、`adminPanel`、`orderList` |
| 订单查询 | `trackInput`、`trackBtn`、`trackResult` |
| 智能客服 | `chatFab`、`chatPanel`、`chatBody`、`chatInput`、`chatSend` |
| 账号登录 | `authArea`、`authModal`、`authMsg`、`authSubmit`、`authClose`、`tabLogin`、`tabRegister`、`authUser`、`authPwd`、`myOrders`、`myOrdersBox` |
| 在线问答 | `qa`、`qaQuick`、`qaInput`、`qaAskBtn`、`qaClear`、`qaList` |
| 其他 | `faqList`、`toTop` |

## 函数与纯逻辑映射

| index.html 函数 / 逻辑 | 纯逻辑测试副本 | 测试用例文件 |
|---|---|---|
| `hashPwd(str)` | `tests/core.js#hashPwd` / `tests/test_core.py#hash_pwd` | `core.test.js`、`test_core.py` |
| `botReply(text)` | `tests/core.js#botReply` / `tests/test_core.py#bot_reply` | `core.test.js`、`test_core.py` |
| `renderOrders()` 删除逻辑 | `deleteOrder(store, orderNo)` / `delete_order` | `core.test.js`、`test_core.py` |
| `confirmPay` 写订单 | `addOrder(store, order)` / `add_order` | `core.test.js`、`test_core.py` |
| 手机号正则校验 | `validatePhone` / `validate_phone` | `core.test.js`、`test_core.py` |
| 支付密码正则校验 | `validatePayPassword` / `validate_pay_password` | `core.test.js`、`test_core.py` |
| `unlockBtn` 密钥校验 | `checkViewKey` / `check_view_key` | `core.test.js`、`test_core.py` |
| 删除二级密码校验 | `checkDeleteKey` / `check_delete_key` | `core.test.js`、`test_core.py` |
| 订单号生成 | `generateOrderNo` / `generate_order_no` | `core.test.js`、`test_core.py` |
| 套餐金额映射 | `packagePrice` / `package_price` | `core.test.js`、`test_core.py` |
| `trackBtn` 订单检索 | `findOrder` / `find_order` | `core.test.js`、`test_core.py` |
| `renderAuth` 登录鉴权 | `verifyLogin` / `verify_login` | `core.test.js`、`test_core.py` |
| 服务卡分流 | `serviceTarget` / `service_target` | `core.test.js`、`test_core.py` |
| 专家卡预约说明 | `doctorBookingNote` / `doctor_booking_note` | `core.test.js`、`test_core.py` |
| `askQuestion` / `addQaItem` 在线问答 | `botReply` / `bot_reply` | `core.test.js`、`test_core.py` |

## 规格与证据文件

- 需求：`docs/01-需求分析.md`（FR-01 ~ FR-13，用户故事与需求追溯矩阵）
- 计划：`docs/02-开发计划.md`（里程碑、任务拆解、甘特图）
- 部署：`docs/03-运行环境及部署步骤.md`
- 架构：`docs/04-项目架构及技术选型.md`
- 评审：`review/00-索引.md` 及分模块规范
- 安全：`security/scan.py` → `security/scan-output.json` → `security/安全扫描报告.md`
- 覆盖率：`tests/coverage_report.py` → `tests/coverage_report.md`
