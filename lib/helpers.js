// Stub for the code around the module. Do not change. The signature is the real one; the body is cut down.
const canon = (v) => (typeof v === 'string' && v.trim()) ? v.trim().toUpperCase().replace(/[\s-]+/g, '_') : null;

// May this action be done on a record in status `from`? null = yes; else { status: 400, error, errorAr }.
// who = { roles, noRole, views }. 'send-rfp-batch' (the first buying action) is refused exactly while the review is not finished.
export const actionRefusal = (who, action, payload, from, order) => {
    const was = canon(from) ?? 'LOGGED';
    const stage = was === 'IN_HOLD' ? canon(order?.statusBeforeHold) : was;
    if (action === 'send-rfp-batch' && (stage === 'LOGGED' || stage === 'TECHNICAL_REVIEW')) {
        return { status: 400, error: `Refused: ${action} is not possible in status ${was}.`, errorAr: 'مرفوض.' };
    }
    return null;
};

// Stub. A bought outsourcing part that is owed to nobody: not from stock, no supplier, no PO number, and at least one outsourcing mark.
const txt = (v) => (typeof v === 'string' ? v.trim() : (typeof v === 'number' && Number.isFinite(v) ? String(v) : ''));
export const isOutsourcingNoSupplierPart = (c) => Boolean(c) && typeof c === 'object' && c.source !== 'STOCK' &&
    !txt(c.supplierId) && !txt(c.supplierName) && !txt(c.poNumber) &&
    (c.noRfpNeeded === true || c.status === 'RUNNING_OUTSOURCING_CONTRACT' || c.isOutsourcingRequest === true || Boolean(txt(c.contractNumber)));
