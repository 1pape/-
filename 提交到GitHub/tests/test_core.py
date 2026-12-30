"""核心逻辑单元测试（Python 版，与 tests/core.js 逻辑一致）
运行: python -m unittest discover -s tests -p "test_*.py" -v
"""
import unittest
import re
import json

DEMO_KEY = 'pet2026'
DELETE_KEY = 'del888'

def validate_phone(phone):
    return bool(re.fullmatch(r'1[3-9]\d{9}', str(phone).strip()))

def validate_pay_password(pwd):
    return bool(re.fullmatch(r'\d{6}', str(pwd)))

def check_view_key(inp):
    return str(inp).strip() == DEMO_KEY

def check_delete_key(inp):
    return str(inp or '').strip() == DELETE_KEY

def generate_order_no(ts):
    return 'MZ' + str(ts)[-10:]

def package_price(name):
    return {'基础洗护': 68, '精致洗护': 128, 'SPA 尊享': 198}.get(name, 0)

class MemoryStore:
    def __init__(self):
        self._d = {}
    def getItem(self, k):
        return self._d.get(k)
    def setItem(self, k, v):
        self._d[k] = str(v)

def add_order(store, order):
    orders = json.loads(store.getItem('petOrders') or '[]')
    orders.append(order)
    store.setItem('petOrders', json.dumps(orders))
    return len(orders)

def delete_order(store, order_no):
    orders = json.loads(store.getItem('petOrders') or '[]')
    for i, o in enumerate(orders):
        if o['orderNo'] == order_no:
            orders.pop(i)
            store.setItem('petOrders', json.dumps(orders))
            return True
    return False

def find_order(store, order_no):
    orders = json.loads(store.getItem('petOrders') or '[]')
    for o in orders:
        if o['orderNo'] == order_no:
            return o
    return None

def bot_reply(text):
    if re.search(r'疫苗|打针|免疫', text):
        return 'vaccine'
    if re.search(r'洗护|洗澡|美容|价格|多少钱|套餐', text):
        return 'grooming'
    if re.search(r'时间|营业|几点|开门', text):
        return 'hours'
    if re.search(r'预约|挂号|面诊|看病', text):
        return 'booking'
    if re.search(r'订单|查询|进度', text):
        return 'order'
    if re.search(r'电话|联系|地址', text):
        return 'contact'
    if re.search(r'你好|您好|hi|hello', text):
        return 'greeting'
    return 'fallback'

def filter_my_orders(store, user):
    orders = json.loads(store.getItem('petOrders') or '[]')
    return [o for o in orders if o.get('owner') == user]

def service_target(service):
    return 'grooming' if re.search(r'洗护|美容', str(service or '')) else 'booking'

def doctor_booking_note(doctor):
    return '希望预约 ' + str(doctor or '').strip() + ' 医生面诊，请协助安排时间'

def hash_pwd(s):
    h = 5381
    for ch in s:
        h = ((h << 5) + h) + ord(ch)
    return str(h & 0xffffffff)

def verify_login(users, name, pwd):
    return name in users and users[name] == hash_pwd(pwd)

class TestPhone(unittest.TestCase):
    def test_valid(self):
        self.assertTrue(validate_phone('13800138000'))
        self.assertTrue(validate_phone('19912345678'))
    def test_invalid(self):
        for x in ['123', '12800138000', '1380013800', '']:
            self.assertFalse(validate_phone(x))

class TestPayPassword(unittest.TestCase):
    def test_valid(self):
        self.assertTrue(validate_pay_password('123456'))
        self.assertTrue(validate_pay_password('000000'))
    def test_invalid(self):
        for x in ['123', 'abcdef', '']:
            self.assertFalse(validate_pay_password(x))

class TestKeys(unittest.TestCase):
    def test_view_key(self):
        self.assertTrue(check_view_key('pet2026'))
        self.assertFalse(check_view_key(' PET2026 '))
        self.assertFalse(check_view_key('wrong'))
    def test_delete_key(self):
        self.assertTrue(check_delete_key('del888'))
        self.assertFalse(check_delete_key(''))
        self.assertFalse(check_delete_key('pet2026'))

class TestOrder(unittest.TestCase):
    def test_order_no_format(self):
        self.assertRegex(generate_order_no(1770000000123), r'^MZ\d{10}$')
    def test_package_price(self):
        self.assertEqual(package_price('基础洗护'), 68)
        self.assertEqual(package_price('精致洗护'), 128)
        self.assertEqual(package_price('SPA 尊享'), 198)
        self.assertEqual(package_price('未知'), 0)
    def test_add_order(self):
        s = MemoryStore()
        n = add_order(s, {'orderNo': 'MZ0000000001', 'pet': '旺财'})
        self.assertEqual(n, 1)
        self.assertEqual(json.loads(s.getItem('petOrders'))[0]['orderNo'], 'MZ0000000001')
    def test_delete_order(self):
        s = MemoryStore()
        add_order(s, {'orderNo': 'MZ0000000002'})
        self.assertTrue(delete_order(s, 'MZ0000000002'))
        self.assertEqual(len(json.loads(s.getItem('petOrders'))), 0)
    def test_delete_missing(self):
        s = MemoryStore()
        self.assertFalse(delete_order(s, 'NOTEXIST'))

class TestNewFeatures(unittest.TestCase):
    def test_find_order(self):
        s = MemoryStore()
        add_order(s, {'orderNo': 'MZ1111111111', 'pet': '旺财', 'status': '已支付'})
        found = find_order(s, 'MZ1111111111')
        self.assertIsNotNone(found)
        self.assertEqual(found['pet'], '旺财')
        self.assertIsNone(find_order(s, 'MZ0000000000'))

    def test_bot_reply_keywords(self):
        self.assertEqual(bot_reply('疫苗多久打一次'), 'vaccine')
        self.assertEqual(bot_reply('洗护多少钱'), 'grooming')
        self.assertEqual(bot_reply('营业时间'), 'hours')
        self.assertEqual(bot_reply('我要预约'), 'booking')
        self.assertEqual(bot_reply('查订单'), 'order')
        self.assertEqual(bot_reply('电话号码'), 'contact')
        self.assertEqual(bot_reply('您好'), 'greeting')
        self.assertEqual(bot_reply('天气怎么样'), 'fallback')

    def test_filter_my_orders(self):
        s = MemoryStore()
        add_order(s, {'orderNo': 'MZ0000000011', 'owner': 'admin'})
        add_order(s, {'orderNo': 'MZ0000000012', 'owner': 'guest'})
        mine = filter_my_orders(s, 'admin')
        self.assertEqual(len(mine), 1)
        self.assertEqual(mine[0]['orderNo'], 'MZ0000000011')
        self.assertEqual(len(filter_my_orders(s, 'nobody')), 0)

    def test_service_target(self):
        self.assertEqual(service_target('美容洗护'), 'grooming')
        self.assertEqual(service_target('基础洗护'), 'grooming')
        self.assertEqual(service_target('常规体检'), 'booking')
        self.assertEqual(service_target('疫苗接种'), 'booking')
        self.assertEqual(service_target(''), 'booking')

    def test_doctor_booking_note(self):
        self.assertEqual(doctor_booking_note('林知夏'), '希望预约 林知夏 医生面诊，请协助安排时间')
        self.assertEqual(doctor_booking_note(' 陈默 '), '希望预约 陈默 医生面诊，请协助安排时间')

    def test_hash_and_login(self):
        users = {'admin': hash_pwd('123456')}
        self.assertTrue(verify_login(users, 'admin', '123456'))
        self.assertFalse(verify_login(users, 'admin', 'wrong'))
        self.assertFalse(verify_login(users, 'nobody', '123456'))
        self.assertNotEqual(hash_pwd('123456'), '123456')

if __name__ == '__main__':
    unittest.main()
