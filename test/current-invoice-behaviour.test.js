'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

function riceLine(price, qty) {
  return {
    id: 1,
    sku: 'GRN-001',
    name: 'Rice',
    hsn: '1006',
    price,
    qty
  };
}

test('invoice uses the same HSN GST slab and totals as the billed order', () => {
  const items = [riceLine(640, 1)];
  const billed = pricing.computeTotals(items, '');
  const invoiceFigures = invoice.computeInvoiceFigures({ items, coupon: '' });

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax, cgst: invoiceFigures.cgst, sgst: invoiceFigures.sgst, total: invoiceFigures.total, rowGstPercent: invoiceFigures.rows[0].gstPercent },
    { subtotal: billed.subtotal, discount: billed.discount, tax: billed.tax, cgst: billed.cgst, sgst: billed.sgst, total: billed.total, rowGstPercent: 5 }
  );
});

test('invoice uses the billed discount cap and post-discount tax calculation', () => {
  const items = [riceLine(2000, 1)];
  const billed = pricing.computeTotals(items, 'SAVE10');
  const invoiceFigures = invoice.computeInvoiceFigures({ items, coupon: 'SAVE10' });

  assert.deepEqual(
    { subtotal: invoiceFigures.subtotal, discount: invoiceFigures.discount, tax: invoiceFigures.tax, total: invoiceFigures.total },
    { subtotal: billed.subtotal, discount: billed.discount, tax: billed.tax, total: billed.total }
  );
});

test('GST reconciliation matches an in-memory order when invoice figures follow billing calculation', () => {
  const items = [riceLine(640, 1)];
  const billed = pricing.computeTotals(items, '');
  const order = {
    id: 9001,
    date: '29/11/2026',
    customer: 'In-memory customer',
    coupon: '',
    status: 'completed',
    items,
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    total: billed.total
  };
  const reconciliation = reports.getGstReconciliation({ orders: [order] });

  assert.equal(reconciliation.totalChecked, 1);
  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.totalDelta, 0);
  assert.deepEqual(
    {
      ledgerTax: reconciliation.rows[0].ledgerTax,
      invoiceTax: reconciliation.rows[0].invoiceTax,
      ledgerTotal: reconciliation.rows[0].ledgerTotal,
      invoiceTotal: reconciliation.rows[0].invoiceTotal,
      delta: reconciliation.rows[0].delta,
      matched: reconciliation.rows[0].matched
    },
    { ledgerTax: 32, invoiceTax: 32, ledgerTotal: 672, invoiceTotal: 672, delta: 0, matched: true }
  );
});
