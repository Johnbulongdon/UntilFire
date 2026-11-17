import assert from 'node:assert/strict';
import { cryptoValueAmount, cryptoValueKnown, netWorthTotal, netWorthHistoryPoints } from '../lib/net-worth-total.ts';
assert.equal(cryptoValueAmount(null),null);
assert.equal(cryptoValueKnown(null),false);
const healthy={connected:true,balance_usd:1000,last_synced_at:'2026-11-17',valuation_complete:true};
assert.equal(cryptoValueAmount(healthy),1000);
assert.equal(cryptoValueKnown(healthy),true);
const failed={...healthy,sync_error:true,valuation_complete:false};
assert.equal(cryptoValueAmount(failed),1000,'preserve last known balance');
assert.equal(cryptoValueKnown(failed),false,'cannot write a snapshot');
assert.equal(cryptoValueKnown({...healthy,balance_usd:0}),true,'genuine zero is valid');
assert.equal(cryptoValueAmount({...healthy,last_synced_at:null,balance_usd:0}),null,'never-synced zero is unknown');
assert.equal(cryptoValueKnown({connected:false,balance_usd:0}),true);
assert.equal(netWorthTotal({retirement:100,brokerage:-30,cash:50,home:200,crypto:20,otherDebt:10,mortgage:100,cards:5}),225);
console.log('net worth audit regressions: passed');

assert.equal(cryptoValueKnown({connected:false,balance_usd:0,sync_error:true}),false);
const history=netWorthHistoryPoints([{net_worth:100,captured_at:'2026-11-17T01:00:00Z'},{net_worth:120,captured_at:'2026-11-17T02:00:00Z'},{net_worth:90,captured_at:'2026-11-16T01:00:00Z'}]);
assert.deepEqual(history.map(p=>p.value),[90,120]);
