/* Order school moves. Filled by the ticket "School moves, batch 1".
   - Moves go into MV below, ids prefixed 'or_' so schools never clash (fields: see data/moves.js).
   - New statuses for this school go into STATUS below (fields: see data/statuses.js).
   - SC_LEARN.order is the learnset, [[level, moveId], ...] on the 155 scale, weakest first.
     While it is empty, Order creatures use their old element pool. */
Object.assign(MV,{
});
Object.assign(STATUS,{
});
SC_LEARN.order=[];
