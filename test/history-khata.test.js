'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

function orderFixture() {
  return {
    orders: [
      { id: 1004, date: '30/01/2022' },
      { id: 1001, date: '28/12/2021' },
      { id: 1008, date: '15/03/2022' },
      { id: 1002, date: '05/01/2022' },
      { id: 1003, date: '14/01/2022' },
      { id: 1005, date: '02/02/2022' },
      { id: 1006, date: '18/02/2022' },
      { id: 1007, date: '04/03/2022' }
    ]
  };
}

function khataFixture() {
  return {
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200
    }],
    settlements: [],
    nextSettlementId: 501
  };
}

test('Order History sorts DD/MM/YYYY dates newest first chronologically', () => {
  assert.deepEqual(
    orders.list(orderFixture(), {}).map((order) => order.id),
    [1008, 1007, 1006, 1005, 1004, 1003, 1002, 1001]
  );
});

test('Order History date range includes the chronological inclusive range', () => {
  assert.deepEqual(
    orders.list(orderFixture(), { from: '2022-01-01', to: '2022-03-15' }).map((order) => order.id),
    [1008, 1007, 1006, 1005, 1004, 1003, 1002]
  );
});

test('Order History range with identical endpoints includes that date', () => {
  assert.deepEqual(
    orders.list(orderFixture(), { from: '2022-01-14', to: '2022-01-14' }).map((order) => order.id),
    [1003]
  );
});

test('a numeric-string settlement updates Meera’s totals as numbers', () => {
  const db = khataFixture();

  const result = ledger.recordSettlement(db, 1, '500', 'upi', 'part payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('a non-numeric settlement amount is rejected without changing the ledger', () => {
  const db = khataFixture();
  const result = ledger.recordSettlement(db, 1, 'not-a-number', 'upi', 'invalid');

  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.settlements.length, 0);
  assert.equal(db.nextSettlementId, 501);
});

test('a negative settlement amount is rejected without changing the ledger', () => {
  const db = khataFixture();
  const result = ledger.recordSettlement(db, 1, -1, 'upi', 'invalid');

  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.settlements.length, 0);
});

test('a settlement larger than the outstanding balance is rejected', () => {
  const db = khataFixture();
  const result = ledger.recordSettlement(db, 1, 1232.02, 'upi', 'overpayment');

  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.settlements.length, 0);
});
