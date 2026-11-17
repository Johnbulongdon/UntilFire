import assert from 'node:assert/strict';
import { paysBill, paidByName, settleBill, type Bill } from '../lib/spend-forecast.ts';
const b: Bill = { id:'bilt', description:'BILT PAYMENT', category:'housing', usd:1380.01, due:'2026-11-01', recurrence:'monthly' };
const t = { id:'import', description:'BILT PAYMENT', date:'2026-11-03', usd:1493.33, category:'housing' };
assert.deepEqual(settleBill(b,[t],'2026-11-17'),{due_date:'2026-12-01'});
assert.equal(settleBill({...b,due:'2026-12-01'},[t],'2026-11-17'),null);
for(const date of ['2026-10-25','2026-11-08']) assert.ok(paysBill(b,b.due,{...t,date},'2026-11-17'));
for(const date of ['2026-10-24','2026-11-09']) assert.ok(!paysBill(b,b.due,{...t,date},'2026-11-17'));
for(const usd of [1104.01,1656.01]) assert.ok(paysBill(b,b.due,{...t,usd},'2026-11-17'));
for(const usd of [1104,1656.02,0,-1493.33,NaN,Infinity]) assert.ok(!paysBill(b,b.due,{...t,usd},'2026-11-17'));
assert.ok(!paysBill(b,b.due,{...t,description:'OTHER PAYMENT'},'2026-11-17'));
assert.equal(settleBill(b,[t,{...t,id:'second'}],'2026-11-17'),null);
assert.equal(paidByName([t],[b,{...b,id:'other'}],'2026-11-17').size,0);
assert.equal(settleBill(b,[t],'2026-11-17',[b,{...b,id:'other'}]),null);
assert.deepEqual(settleBill({...b,recurrence:'none'},[t],'2026-11-17'),{completed_at:'2026-11-17'});
assert.equal(settleBill({...b,completed:true},[t],'2026-11-17'),null);


// Imported rent must count even though Bilt also issues a credit card.
import { looksLikeCardPayment } from '../lib/spend-range.ts';
assert.equal(looksLikeCardPayment({description:'BILT PAYMENT',transaction_type:'expense',category:'housing',sub_category:'rent'}),false);
assert.equal(looksLikeCardPayment({description:'BILT PAYMENT',transaction_type:'expense',category:'transfer'}),true);
assert.equal(looksLikeCardPayment({description:'BILT PAYMENT',transaction_type:'expense'}),true);
const weekly={...b,recurrence:'weekly' as const};
assert.ok(!paysBill(weekly,b.due,{...t,date:'2026-10-25'},'2026-11-17'));
assert.ok(paysBill(weekly,b.due,{...t,date:'2026-10-25'},'2026-11-17',true));
assert.equal(settleBill(b,[{...t,date:'2026-11-18'}],'2026-11-01'),null);
assert.equal(settleBill(b,[t],'2026-11-17',[b,{...b,id:'second',due:'2026-12-01'}]),null);

assert.equal(settleBill(b,[{...t,usd:4000}],'2026-11-17'),null,'date proximity never overrides the amount check');
assert.ok(paysBill(b,b.due,{...t,description:'bilt autopay payment'},'2026-11-17'),'normalized merchant');
assert.equal(paidByName([t,{...t,id:'second'}],[b],'2026-11-17').size,0,'multiple transactions require review');
assert.equal(paidByName([t],[b],'2026-11-01').size,0,'future transactions never settle');
assert.equal(b.usd,1380.01,'expected amount remains unchanged');
console.log('recurring matching: passed');
