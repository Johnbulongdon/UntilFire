import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source=readFileSync('app/api/coinbase/route.ts','utf8');
function route({row=null,readError=null,refreshValue=0,refreshError=null,deleteError=null}={}) {
 const writes=[];
 const client={auth:{getUser:async()=>({data:{user:{id:'owner'}}})},from:()=>({
  select:()=>({eq:()=>({maybeSingle:async()=>({data:row,error:readError})})}),
  update:value=>({eq:async()=>{writes.push(value);return {error:null}}}),
  delete:()=>({eq:async()=>({error:deleteError})}),
 })};
 const exports={};
 const mocks={'next/server':{NextResponse:{json:(data,init)=>({data,status:init?.status??200})}},'@/lib/supabase-admin':{adminClient:()=>client},'@/lib/coinbase':{decryptKey:()=>({}),getPortfolioUsd:async()=>{if(refreshError)throw Error(refreshError);return refreshValue}}};
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,Date,Number,console:{error:()=>{}},require:id=>mocks[id]});
 return {exports,writes};
}
const req={headers:{get:()=> 'Bearer test'},nextUrl:{searchParams:{get:()=>null}}};
let r=route({readError:{message:'offline'}});assert.equal((await r.exports.GET(req)).status,503);assert.equal(r.writes.length,0);
r=route();assert.equal((await r.exports.GET(req)).data.connected,false);
const prior={balance_usd:1234,last_synced_at:'2020-01-01',last_error:null,key_ciphertext:'test'};
r=route({row:prior,refreshError:'incomplete_valuation'});let out=(await r.exports.GET(req)).data;
assert.equal(out.balance_usd,1234);assert.equal(out.valuation_complete,false);assert.equal(out.sync_error,true);assert.equal(r.writes[0].balance_usd,1234);
r=route({row:{...prior,balance_usd:0,last_synced_at:null},refreshError:'offline'});out=(await r.exports.GET(req)).data;assert.equal(out.balance_usd,null);assert.equal(out.valuation_complete,false);
r=route({row:prior,refreshValue:0});out=(await r.exports.GET(req)).data;assert.equal(out.balance_usd,0);assert.equal(out.valuation_complete,true);
r=route({deleteError:{message:'offline'}});assert.equal((await r.exports.DELETE(req)).status,503);
console.log('Coinbase route failure regressions: passed; no real services contacted');
