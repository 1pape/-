const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('./core');

test('validatePhone: 合法手机号', () => {
  assert.equal(core.validatePhone('13800138000'), true);
  assert.equal(core.validatePhone('19912345678'), true);
});

test('validatePhone: 非法手机号', () => {
  assert.equal(core.validatePhone('123'), false);
  assert.equal(core.validatePhone('12800138000'), false);
  assert.equal(core.validatePhone('1380013800'), false);
  assert.equal(core.validatePhone(''), false);
});

test('validatePayPassword: 6位数字通过', () => {
  assert.equal(core.validatePayPassword('123456'), true);
  assert.equal(core.validatePayPassword('000000'), true);
});

test('validatePayPassword: 非6位数字拒绝', () => {
  assert.equal(core.validatePayPassword('123'), false);
  assert.equal(core.validatePayPassword('abcdef'), false);
  assert.equal(core.validatePayPassword(''), false);
});

test('checkViewKey: 一级密钥验证', () => {
  assert.equal(core.checkViewKey('pet2026'), true);
  assert.equal(core.checkViewKey(' PET2026 '), false);
  assert.equal(core.checkViewKey('wrong'), false);
});

test('checkDeleteKey: 二级删除密码验证', () => {
  assert.equal(core.checkDeleteKey('del888'), true);
  assert.equal(core.checkDeleteKey(''), false);
  assert.equal(core.checkDeleteKey('pet2026'), false);
});

test('generateOrderNo: 订单号格式正确', () => {
  const no = core.generateOrderNo(1770000000123);
  assert.match(no, /^MZ\d{10}$/);
  assert.notEqual(no, core.generateOrderNo(1770000000124));
});

test('packagePrice: 套餐金额映射', () => {
  assert.equal(core.packagePrice('基础洗护'), 68);
  assert.equal(core.packagePrice('精致洗护'), 128);
  assert.equal(core.packagePrice('SPA 尊享'), 198);
  assert.equal(core.packagePrice('未知'), 0);
});

test('addOrder: 订单写入存储', () => {
  const store = core.createMemoryStore();
  const order = { orderNo: 'MZ0000000001', pet: '旺财', price: 68 };
  const count = core.addOrder(store, order);
  assert.equal(count, 1);
  const orders = JSON.parse(store.getItem('petOrders'));
  assert.equal(orders[0].orderNo, 'MZ0000000001');
});

test('deleteOrder: 删除存在的订单', () => {
  const store = core.createMemoryStore();
  core.addOrder(store, { orderNo: 'MZ0000000002', price: 128 });
  const ok = core.deleteOrder(store, 'MZ0000000002');
  assert.equal(ok, true);
  assert.equal(JSON.parse(store.getItem('petOrders')).length, 0);
});

test('deleteOrder: 删除不存在的订单返回 false', () => {
  const store = core.createMemoryStore();
  const ok = core.deleteOrder(store, 'NOTEXIST');
  assert.equal(ok, false);
});

test('findOrder: 按订单号检索', () => {
  const store = core.createMemoryStore();
  core.addOrder(store, { orderNo: 'MZ1111111111', pet: '旺财', status: '已支付' });
  assert.equal(core.findOrder(store, 'MZ1111111111').pet, '旺财');
  assert.equal(core.findOrder(store, 'MZ0000000000'), null);
});

test('filterMyOrders: 按登录用户过滤我的预约', () => {
  const store = core.createMemoryStore();
  core.addOrder(store, { orderNo: 'MZ0000000011', owner: 'admin' });
  core.addOrder(store, { orderNo: 'MZ0000000012', owner: 'guest' });
  assert.equal(core.filterMyOrders(store, 'admin').length, 1);
  assert.equal(core.filterMyOrders(store, 'admin')[0].orderNo, 'MZ0000000011');
  assert.equal(core.filterMyOrders(store, 'nobody').length, 0);
});

test('serviceTarget: 服务卡片点击目标分流', () => {
  assert.equal(core.serviceTarget('美容洗护'), 'grooming');
  assert.equal(core.serviceTarget('基础洗护'), 'grooming');
  assert.equal(core.serviceTarget('常规体检'), 'booking');
  assert.equal(core.serviceTarget('疫苗接种'), 'booking');
  assert.equal(core.serviceTarget(''), 'booking');
});

test('doctorBookingNote: 专家预约问题描述生成', () => {
  assert.equal(core.doctorBookingNote('林知夏'), '希望预约 林知夏 医生面诊，请协助安排时间');
  assert.equal(core.doctorBookingNote(' 陈默 '), '希望预约 陈默 医生面诊，请协助安排时间');
  assert.equal(core.doctorBookingNote(''), '希望预约  医生面诊，请协助安排时间');
});

test('hashPwd: 演示哈希非明文且稳定', () => {
  assert.notEqual(core.hashPwd('123456'), '123456');
  assert.equal(core.hashPwd('123456'), core.hashPwd('123456'));
  assert.notEqual(core.hashPwd('123456'), core.hashPwd('654321'));
});

test('verifyLogin: 登录鉴权正反例', () => {
  const users = { admin: core.hashPwd('123456') };
  assert.equal(core.verifyLogin(users, 'admin', '123456'), true);
  assert.equal(core.verifyLogin(users, 'admin', 'wrong'), false);
  assert.equal(core.verifyLogin(users, 'nobody', '123456'), false);
});

test('botReply: 关键词分类与兜底', () => {
  assert.equal(core.botReply('疫苗多久打一次'), 'vaccine');
  assert.equal(core.botReply('洗护多少钱'), 'grooming');
  assert.equal(core.botReply('营业时间'), 'hours');
  assert.equal(core.botReply('我要预约'), 'booking');
  assert.equal(core.botReply('查订单'), 'order');
  assert.equal(core.botReply('电话号码'), 'contact');
  assert.equal(core.botReply('您好'), 'greeting');
  assert.equal(core.botReply('天气怎么样'), 'fallback');
});
