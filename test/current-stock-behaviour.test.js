'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('selling the final sellable unit succeeds', () => {
  const products = [{ id: 6, name: 'A2 Gir Cow Ghee', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 6, qty: 1 }]), { ok: true });
});

test('selling the final sellable unit after reservations succeeds', () => {
  const products = [{ id: 11, name: 'Byadgi Chilli Powder', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 11, qty: 1 }]), { ok: true });
});

test('cancelling Pending Order #1007 restores physical stock and preserves reservations', () => {
  const db = {
    products: [
      { id: 6, name: 'A2 Gir Cow Ghee', stock: 1, reserved: 0 },
      { id: 4, name: 'Sunflower Oil', stock: 20, reserved: 4 }
    ],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'cash',
      total: 100,
      items: [{ id: 6, qty: 2 }, { id: 4, qty: 2 }]
    }]
  };

  const result = orders.cancel(db, 1007, 'Test cancellation');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(db.products.map((p) => ({ stock: p.stock, reserved: p.reserved })), [
    { stock: 3, reserved: 0 },
    { stock: 22, reserved: 4 }
  ]);
});

test('cancelling an already-cancelled order never restores stock twice', () => {
  const db = {
    products: [{ id: 6, name: 'A2 Gir Cow Ghee', stock: 1, reserved: 0 }],
    orders: [{
      id: 1007,
      status: 'pending',
      paymentMode: 'cash',
      total: 100,
      items: [{ id: 6, qty: 2 }]
    }]
  };

  const first = orders.cancel(db, 1007, 'Test cancellation');
  const second = orders.cancel(db, 1007, 'Repeated cancellation');

  assert.equal(first.ok, true);
  assert.equal(second.ok, false);
  assert.equal(second.error, 'Order #1007 is already cancelled');
  assert.equal(db.products[0].stock, 3);
});
