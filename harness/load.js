// The three write paths of a part, and the money owed. Stubs: cut down from the real ones. Do not change.
import { partChangeRefusal, keepSupplierlessMarks } from '../lib/gate.js';
import { isOutsourcingNoSupplierPart } from '../lib/helpers.js';

const clone = (x) => JSON.parse(JSON.stringify(x));

// One part is updated with some fields. Returns the refusal, or null after the change was made.
export const updatePart = (record, partId, updates) => {
    const part = record.components.find(c => c.id === partId);
    const sent = clone(updates);
    if (!part.poNumber) { delete sent.poNumber; delete sent.sendPoId; } // a client never gives a part a PO number
    const refused = partChangeRefusal(record, [part], [{ ...part, ...sent }]);
    if (refused) return refused;
    Object.assign(part, sent);
    return null;
};

// The whole list of parts of a line is replaced by the list sent. Returns the refusal, or null after the change was made.
export const editLine = (record, sentParts) => {
    const sent = clone(sentParts);
    const refused = partChangeRefusal(record, record.components, sent);
    if (refused) return refused;
    record.components = sent;
    return null;
};

// A plain save of the whole record: never refused here; the sent parts are corrected, then stored.
export const saveRecord = (record, sentParts) => {
    const sent = clone(sentParts);
    for (const p of sent) { // status and supplier of a stored part stay as stored on a plain save
        const old = record.components.find(c => c.id === p.id);
        if (!old) continue;
        for (const f of ['status', 'supplierId', 'supplierName', 'poNumber']) {
            if (Object.prototype.hasOwnProperty.call(old, f)) p[f] = old[f]; else delete p[f];
        }
    }
    keepSupplierlessMarks(record, record.components, sent);
    record.components = sent;
    return null;
};

// The money owed to suppliers for the parts of a record.
export const owed = (record) => record.components
    .filter(c => c.source === 'PROCUREMENT' && !['CANCELLED', 'NEW', 'PENDING_OFFER', 'RFP_SENT', 'AWARDED'].includes(c.status) && !isOutsourcingNoSupplierPart(c))
    .reduce((sum, c) => sum + Math.round(c.quantity * c.unitCost * (1 + c.taxPercent / 100) * 100) / 100, 0);
