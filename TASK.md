# Task (CRITICAL): while the review is not finished, taking the outsourcing marks off a bought part must not create money owed

## The fault
An outsourcing part with no supplier and no PO number is owed to nobody only while it carries an outsourcing mark
(`noRfpNeeded: true`, a `contractNumber`, `isOutsourcingRequest: true`, or status RUNNING_OUTSOURCING_CONTRACT; see
`isOutsourcingNoSupplierPart` in lib/helpers.js). While buying is closed, `partChangeRefusal` (lib/gate.js) does not look at
those marks, so on a bought part (for example status WAITING_CONTRACT_START or ORDERED) sending
`{ noRfpNeeded: false, contractNumber: '' }` is accepted and `owed()` goes from 0 to 114. A plain save does the same.

## What to do (lib/gate.js only)
1. `partChangeRefusal`, while buying is closed: refuse (existing refusal object) when a sent part in a bought status has a stored
   part with the same id for which `isOutsourcingNoSupplierPart` is true, and the sent part for which it is false.
   A field left out of a whole part that is sent counts as taken away.
2. Write `keepSupplierlessMarks(order, storedParts, sentParts)`: while buying is closed, for each sent part that rule 1 would
   refuse for this reason, set `noRfpNeeded`, `contractNumber` and `isOutsourcingRequest` back to the stored values (a field the
   stored part does not have is removed from the sent part). It changes only the sent parts, never the stored ones, and returns
   the number of parts put back. It never refuses. When buying is open it changes nothing and returns 0.

Add your check in `partChangeRefusal` as its own statement directly after the `buyingClosed` line; leave the existing lines
of `unchanged` and the `return` as they are (another change edits them).

## Still accepted (must not change)
- a new contract number in place of the old one, or one mark removed while another still holds;
- any mark change on a part that has a supplier or a PO number, or that already counted as owed;
- parts not in a bought status (`boughtStatus` returns null); quantity, unit cost and description edits;
- a running part (status RUNNING_OUTSOURCING_CONTRACT): its status is a mark by itself;
- everything once buying is open.

## Keep
- No record is rewritten or filled in beyond rule 2. No supplier is asked for or invented.
- Keep every export and signature; do not change the other functions, lib/helpers.js or harness/. The import line of
  lib/gate.js stays as it is.

## Success
`node --test` passes. Add your own tests under test/ (at least 5 scenarios: marks removed by updatePart, by editLine and by
saveRecord; a change that stays accepted; after the review). Hidden tests check the same rules on made-up data.
