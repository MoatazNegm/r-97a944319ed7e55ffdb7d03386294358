import test from 'node:test';
import assert from 'node:assert';
import { updatePart, owed } from '../harness/load.js';

const part = () => ({ id: 'p1', quantity: 2, unitCost: 50, taxPercent: 14, source: 'PROCUREMENT', status: 'WAITING_CONTRACT_START', noRfpNeeded: true });

test('a quantity edit is allowed while the review is not finished', () => {
    const r = { status: 'TECHNICAL_REVIEW', components: [part()] };
    assert.equal(updatePart(r, 'p1', { quantity: 3 }), null);
    assert.equal(owed(r), 0);
});

test('after the review a mark can be taken away', () => {
    const r = { status: 'WAITING_SUPPLIERS', components: [part()] };
    assert.equal(updatePart(r, 'p1', { noRfpNeeded: false }), null);
    assert.equal(owed(r), 114);
});
