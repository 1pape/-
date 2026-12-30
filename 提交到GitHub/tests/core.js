// 从 index.html 抽取的核心纯逻辑，便于 Node 环境测试
const DEMO_KEY = 'pet2026';
const DELETE_KEY = 'del888';

function validatePhone(phone) {
  return /^1[3-9]\d{9}$/.test(String(phone).trim());
}

function validatePayPassword(pwd) {
  return /^\d{6}$/.test(String(pwd));
}

function checkViewKey(input) {
  return String(input).trim() === DEMO_KEY;
}

function checkDeleteKey(input) {
  return String(input || '').trim() === DELETE_KEY;
}

function generateOrderNo(timestamp) {
  return 'MZ' + String(timestamp).slice(-10);
}

function packagePrice(name) {
  const prices = { '基础洗护': 68, '精致洗护': 128, 'SPA 尊享': 198 };
  return prices[name] || 0;
}

function addOrder(store, order) {
  const orders = JSON.parse(store.getItem('petOrders') || '[]');
  orders.push(order);
  store.setItem('petOrders', JSON.stringify(orders));
  return orders.length;
}

function deleteOrder(store, orderNo) {
  const orders = JSON.parse(store.getItem('petOrders') || '[]');
  const idx = orders.findIndex(o => o.orderNo === orderNo);
  if (idx === -1) return false;
  orders.splice(idx, 1);
  store.setItem('petOrders', JSON.stringify(orders));
  return true;
}

function findOrder(store, orderNo) {
  const orders = JSON.parse(store.getItem('petOrders') || '[]');
  return orders.find(o => o.orderNo === orderNo) || null;
}

function filterMyOrders(store, user) {
  const orders = JSON.parse(store.getItem('petOrders') || '[]');
  return orders.filter(o => o.owner === user);
}

// 服务卡片点击目标：洗护/美容直达洗护预约订单，其余直达预约挂号
function serviceTarget(service) {
  return /洗护|美容/.test(String(service || '')) ? 'grooming' : 'booking';
}

function doctorBookingNote(doctor) {
  return '希望预约 ' + String(doctor || '').trim() + ' 医生面诊，请协助安排时间';
}

function hashPwd(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i);
  return String(h >>> 0);
}

function verifyLogin(users, name, pwd) {
  return Object.prototype.hasOwnProperty.call(users, name) && users[name] === hashPwd(pwd);
}

// 与 index.html botReply 关键词分支保持一致；返回分类标识便于断言
function botReply(text) {
  if (/疫苗|打针|免疫/.test(text)) return 'vaccine';
  if (/洗护|洗澡|美容|价格|多少钱|套餐/.test(text)) return 'grooming';
  if (/时间|营业|几点|开门/.test(text)) return 'hours';
  if (/预约|挂号|面诊|看病/.test(text)) return 'booking';
  if (/订单|查询|进度/.test(text)) return 'order';
  if (/电话|联系|地址/.test(text)) return 'contact';
  if (/你好|您好|hi|hello/.test(text)) return 'greeting';
  return 'fallback';
}

// 简易内存 storage，模拟 localStorage
function createMemoryStore() {
  const data = {};
  return {
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    clear: () => { for (const k in data) delete data[k]; }
  };
}

module.exports = {
  DEMO_KEY, DELETE_KEY, validatePhone, validatePayPassword,
  checkViewKey, checkDeleteKey, generateOrderNo, packagePrice,
  addOrder, deleteOrder, findOrder, filterMyOrders,
  serviceTarget, doctorBookingNote,
  hashPwd, verifyLogin, botReply, createMemoryStore
};
