'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('./kit.js');

const MAX = Number.MAX_SAFE_INTEGER;
const money = value => value + ' UZS';
const screen = (key, price) => ({
  id: 'monitor-' + key, name: 'Monitor ' + key.toUpperCase(), category: 'monitor', price, specs: ['27"', '2560x1440', '180 Hz', 'IPS']
});
const fixture = () => ({
  product: {
    id: 'build-demo', name: 'Demo PC', category: 'pc', specs: ['a', 'b', 'c', 'd', 'e'], price: 8300000,
    photo: { src: 'demo.webp', note: 'internal-note' },
    kit: {
      tower: [{ name: 'Case', price: 500000 }, { name: 'CPU', price: 2000000 }, { name: 'GPU', price: 4000000 }],
      extras: [{ name: 'Mouse', price: 100000 }, { name: 'Keyboard', price: 200000 }],
      monitor: 'monitor-a'
    }
  },
  monitors: [screen('a', 1500000), screen('b', 1200000), screen('c', 1800000), screen('d', 2500000), screen('e', 1500000)]
});
const freeze = value => {
  if (value && typeof value === 'object') Object.values(Object.freeze(value)).forEach(freeze);
  return value;
};
const fails = (run, message = /^Kit: /) => assert.throws(run, { message });

test('five monitors give ordered variants with exact replacement prices', () => {
  const { product, monitors } = fixture();
  const list = Kit.options(product, monitors);
  assert.deepEqual(list.map(item => item.id), ['build-demo', 'build-demo--tower', 'build-demo--monitor-b',
    'build-demo--monitor-c', 'build-demo--monitor-d', 'build-demo--monitor-e']);
  assert.deepEqual(list.map(item => item.price), [8300000, 6500000, 8000000, 8600000, 9300000, 8300000]);
  for (const item of list) {
    assert.equal(item.price, item.lines.reduce((total, line) => total + line.price, 0));
    assert.equal(item.price, item.towerPrice + item.extrasPrice + (item.display ? item.display.price : 0));
    assert.equal(item.lines.filter(line => line.name.startsWith('Monitor')).length, item.towerOnly ? 0 : 1);
    assert.equal(item.baseId, 'build-demo');
    for (const key of ['name', 'category', 'specs', 'photo', 'kit']) assert.deepEqual(item[key], product[key]);
  }
  assert.deepEqual(list[2].display, monitors[1]);
  assert.deepEqual(list[2].lines, [...product.kit.tower, ...product.kit.extras, { name: 'Monitor B', price: 1200000 }]);
});

test('tower-only has no extras or display', () => {
  const { product, monitors } = fixture();
  const tower = Kit.options(product, monitors)[1];
  assert.deepEqual([tower.towerOnly, tower.extrasPrice, tower.display], [true, 0, null]);
  assert.deepEqual(tower.lines, product.kit.tower);
});

test('default monitor position and a single monitor are handled', () => {
  const { product, monitors } = fixture();
  const list = Kit.options(product, [...monitors].reverse());
  assert.equal(list[0].display.id, 'monitor-a');
  assert.equal(list[2].id, 'build-demo--monitor-e');
  assert.equal(Kit.options(product, [monitors[0]]).length, 2);
});

test('inputs stay immutable and clones are independent', () => {
  const { product, monitors } = freeze(fixture());
  const list = Kit.options(product, monitors);
  list[0].specs.push('x');
  list[0].lines[0].price = 1;
  list[0].display.price = 1;
  list[0].kit.tower[0].price = 1;
  assert.deepEqual({ product, monitors }, fixture());
  assert.deepEqual(list[1].lines, product.kit.tower);
});

test('default clone can be reopened, other variants cannot', () => {
  const { product, monitors } = fixture();
  const list = Kit.options(product, monitors);
  assert.deepEqual(Kit.options(list[0], monitors), list);
  fails(() => Kit.options(list[5], monitors), /already a variant/);
});

test('invalid configurations are rejected', () => {
  const cases = [
    p => { p.kit = null; }, p => { p.id = 'Bad ID'; }, p => { p.kit.tower = []; }, p => { p.kit.extras = []; },
    p => { p.kit.tower[0].name = ' '; }, p => { p.kit.tower[0] = null; }, p => { p.kit.monitor = 'monitor-none'; },
    p => { p.price += 1; }, p => { p.price = '8300000'; }, (p, m) => { m.length = 0; },
    (p, m) => { m[1].id = m[0].id; }, (p, m) => { m[1].id = 'tower'; }, (p, m) => { m[1].category = 'pc'; },
    (p, m) => { m[1] = null; }, p => { p.kit.tower[0].price = MAX; }, (p, m) => { m[1].price = MAX; }
  ];
  for (const bad of [0, -1, 1.5, NaN, Infinity, MAX + 1, '100', null, undefined]) {
    cases.push(p => { p.kit.tower[0].price = bad; }, p => { p.kit.extras[1].price = bad; }, (p, m) => { m[4].price = bad; });
  }
  for (const change of cases) {
    const { product, monitors } = fixture();
    change(product, monitors);
    fails(() => Kit.options(product, monitors));
  }
  fails(() => Kit.options(null, []));
  fails(() => Kit.options(fixture().product, null));
});

test('sum overflow is reported for the default and alternative kits', () => {
  for (const change of [f => { f.product.kit.tower[0].price = MAX; }, f => { f.monitors[1].price = MAX; }]) {
    const data = fixture();
    change(data);
    fails(() => Kit.options(data.product, data.monitors), /overflow/);
  }
});

test('expand replaces the kit in place and keeps ordinary products', () => {
  const { product, monitors } = fixture();
  const cable = { id: 'cable-1', name: 'Cable', category: 'other', price: 50000 };
  const inventory = freeze([cable, product, ...monitors]);
  const shop = Kit.expand(inventory);
  assert.equal(shop.length, 12);
  assert.equal(shop[0], cable);
  assert.deepEqual(shop.slice(1, 7), Kit.options(product, monitors));
  monitors.forEach((item, index) => assert.equal(shop[7 + index], item));
  const byId = new Map(shop.map(item => [item.id, item]));
  assert.equal(byId.size, shop.length);
  assert.equal(byId.get('build-demo--monitor-b').price * 2 + byId.get('build-demo--tower').price, 22500000);
  assert.deepEqual(Kit.expand([]), []);
});

test('expand rejects collisions and bad inventory', () => {
  const { product, monitors } = fixture();
  const clash = { id: 'build-demo--tower', name: 'Other', category: 'other', price: 1 };
  fails(() => Kit.expand([product, ...monitors, clash]), /duplicate id/);
  fails(() => Kit.expand([product, product, ...monitors]), /duplicate id/);
  fails(() => Kit.expand([product]), /monitors/);
  fails(() => Kit.expand([null]));
  fails(() => Kit.expand(null));
});

test('describe lists a full kit in Russian and a tower in both languages', () => {
  const { product, monitors } = fixture();
  const [full, tower] = Kit.options(product, monitors);
  const parts = ['Case — 500000 UZS', 'CPU — 2000000 UZS', 'GPU — 4000000 UZS'];
  const ru = [...parts, 'Системный блок — 6500000 UZS'];
  const uz = [...parts, 'Tizim bloki — 6500000 UZS'];
  const rest = ['Mouse — 100000 UZS', 'Keyboard — 200000 UZS'];
  const vat = ['Корпус и оперативная память вошли в этот итог без НДС.', 'Bu jami summaga korpus va tezkor xotira QQSsiz kiritilgan.'];
  assert.equal(Kit.describe(full, 0, money), [...ru, ...rest, 'Монитор Monitor A — 1500000 UZS', 'Итого за один комплект — 8300000 UZS', vat[0]].join('\n'));
  assert.equal(Kit.describe(full, 1, money), [...uz, ...rest, 'Monitor Monitor A — 1500000 UZS', 'Bitta to‘plam uchun jami — 8300000 UZS', vat[1]].join('\n'));
  assert.equal(Kit.describe(tower, 0, money), [...ru, 'Итого за один системный блок — 6500000 UZS', vat[0]].join('\n'));
  assert.equal(Kit.describe(tower, 1, money), [...uz, 'Bitta tizim bloki uchun jami — 6500000 UZS', vat[1]].join('\n'));
});

test('describe labels the real devices with every monitor and in any order', () => {
  const inventory = require('./data.js');
  const product = inventory.find(item => item.id === 'build-hero');
  const monitors = inventory.filter(item => item.category === 'monitor');
  const reversed = { ...product, kit: { ...product.kit, extras: [...product.kit.extras].reverse() } };
  const labels = [['Мышь', 'Клавиатура', 'Монитор'], ['Sichqoncha', 'Klaviatura', 'Monitor']];
  for (const source of [product, reversed]) for (const item of Kit.options(source, monitors)) {
    labels.forEach(([mouse, keyboard, monitor], lang) => {
      const lines = Kit.describe(item, lang, money).split('\n');
      const devices = [mouse + ' Logitech G402 Hyperion Fury — 538000 UZS', keyboard + ' Bloody B120N — 289000 UZS'];
      for (const line of devices) assert.equal(lines.includes(line), !item.towerOnly);
      if (item.display) assert.ok(lines.includes(monitor + ' ' + item.display.name + ' — ' + money(item.display.price)));
    });
  }
});

test('describe is pure, leaks no metadata and rejects bad arguments', () => {
  const { product, monitors } = fixture();
  const list = freeze(Kit.options(product, monitors));
  for (const item of list) for (const lang of [0, 1]) {
    const text = Kit.describe(item, lang, money);
    assert.equal(text, Kit.describe(item, lang, money));
    assert.doesNotMatch(text, /:|internal-note|demo\.webp|build-demo|undefined|NaN/);
  }
  assert.equal(Kit.describe(monitors[0], 0, money), '');
  assert.equal(Kit.describe(null, 1, money), '');
  fails(() => Kit.describe(list[0], 2, money), /language/);
  fails(() => Kit.describe(list[0], 0), /money/);
  fails(() => Kit.describe(product, 0, money), /expand/);
});
