const Kit = (() => {
  'use strict';
  const ID = /^[a-z0-9][a-z0-9-]*$/;
  const TEXT = [
    { tower: 'Системный блок', mouse: 'Мышь', keyboard: 'Клавиатура', monitor: 'Монитор', vat: 'Корпус и оперативная память вошли в этот итог без НДС.', full: 'Итого за один комплект', only: 'Итого за один системный блок' },
    { tower: 'Tizim bloki', mouse: 'Sichqoncha', keyboard: 'Klaviatura', monitor: 'Monitor', vat: 'Bu jami summaga korpus va tezkor xotira QQSsiz kiritilgan.', full: 'Bitta to‘plam uchun jami', only: 'Bitta tizim bloki uchun jami' }
  ];
  // Matched by model name, so the order of extras does not matter. Unknown models keep a plain name.
  const DEVICES = new Map([['Logitech G402 Hyperion Fury', 'mouse'], ['Bloody B120N', 'keyboard']]);
  const check = (ok, message) => { if (!ok) throw new TypeError('Kit: ' + message); };
  const isKit = product => product != null && product.kit != null;
  const clone = value => Array.isArray(value) ? value.map(clone)
    : value && typeof value === 'object'
      ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]))
      : value;
  const checkIds = list => {
    const seen = new Set();
    for (const item of list) {
      check(item && typeof item.id === 'string' && ID.test(item.id), 'invalid id');
      check(!seen.has(item.id), 'duplicate id ' + item.id);
      seen.add(item.id);
    }
  };
  const checkPrice = (price, label) => check(Number.isSafeInteger(price) && price > 0, 'invalid price in ' + label);
  const checkItems = (list, label) => {
    check(Array.isArray(list) && list.length > 0, label + ' must be a nonempty list');
    for (const item of list) {
      check(item && typeof item.name === 'string' && item.name.trim() !== '', 'invalid name in ' + label);
      checkPrice(item.price, label);
    }
  };
  const sum = list => list.reduce((total, item) => {
    const next = total + item.price;
    check(Number.isSafeInteger(next), 'total overflow');
    return next;
  }, 0);

  function options(product, monitors) {
    check(isKit(product), 'product has no kit');
    checkIds([product]);
    // The default clone may be passed again, other variants may not.
    check(product.baseId === undefined || product.baseId === product.id, 'product is already a variant');
    const { tower, extras, monitor: defaultId } = product.kit;
    checkItems(tower, 'tower');
    checkItems(extras, 'extras');
    checkItems(monitors, 'monitors');
    checkIds(monitors);
    check(monitors.every(item => item.category === 'monitor'), 'invalid monitor category');
    const main = monitors.find(item => item.id === defaultId);
    check(main, 'default monitor not found');
    const build = (id, display) => {
      const lines = display ? [...tower, ...extras, { name: display.name, price: display.price }] : tower;
      return {
        ...clone(product), id, price: sum(lines), baseId: product.id, towerOnly: !display,
        towerPrice: sum(tower), extrasPrice: display ? sum(extras) : 0,
        display: clone(display), lines: clone(lines)
      };
    };
    const first = build(product.id, main);
    checkPrice(product.price, 'product');
    check(product.price === first.price, 'product price does not match the full kit');
    const others = monitors.filter(item => item !== main);
    const result = [first, build(product.id + '--tower', null),
      ...others.map(item => build(product.id + '--' + item.id, item))];
    checkIds(result);
    return result;
  }

  function expand(inventory) {
    check(Array.isArray(inventory), 'inventory must be a list');
    checkIds(inventory);
    const monitors = inventory.filter(item => item.category === 'monitor');
    const result = inventory.flatMap(item => isKit(item) ? options(item, monitors) : [item]);
    checkIds(result);
    return result;
  }

  function deviceName(item, lang) {
    const key = item.category === 'monitor' ? 'monitor' : DEVICES.get(item.name);
    return key ? TEXT[lang][key] + ' ' + item.name : item.name;
  }

  function describe(product, lang, money) {
    if (!isKit(product)) return '';
    check(lang === 0 || lang === 1, 'invalid language');
    check(typeof money === 'function', 'money must be a function');
    check(Array.isArray(product.lines), 'expand the kit before describing it');
    const text = TEXT[lang];
    const row = (name, price) => name + ' — ' + money(price);
    const labeled = item => row(deviceName(item, lang), item.price);
    const { tower, extras } = product.kit;
    const devices = product.towerOnly ? []
      : [...extras.map(labeled), labeled(product.display)];
    return [...tower.map(item => row(item.name, item.price)), row(text.tower, product.towerPrice),
      ...devices, row(product.towerOnly ? text.only : text.full, product.price), text.vat].join('\n');
  }

  return Object.freeze({ options, expand, describe, deviceName });
})();
if (typeof module !== 'undefined') module.exports = Kit;
