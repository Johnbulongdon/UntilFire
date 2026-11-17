/** All inputs in USD; valuation quality is carried separately from the amount. */
export function netWorthTotal(b: { retirement:number; brokerage:number; cash:number; home:number; crypto:number; otherDebt:number; mortgage:number; cards:number }) {
 return b.retirement+b.brokerage+b.cash+b.home+b.crypto-b.otherDebt-b.mortgage-b.cards;
}
export type CryptoValue = { connected:boolean; balance_usd:number|null; last_synced_at?:string|null; valuation_complete?:boolean; sync_error?:boolean; needs_reconnect?:boolean };
export function cryptoValueKnown(s: CryptoValue | null): boolean {
 return !!s && !s.sync_error && (!s.connected || (typeof s.balance_usd==='number' && Number.isFinite(s.balance_usd) && !!s.last_synced_at && s.valuation_complete !== false && !s.sync_error && !s.needs_reconnect));
}
export function cryptoValueAmount(s: CryptoValue | null): number | null {
 return s && !s.connected ? 0 : s && typeof s.balance_usd==='number' && Number.isFinite(s.balance_usd) && !!s.last_synced_at ? s.balance_usd : null;
}

/** Keep the last confirmed reading per UTC day, consistently across clients. */
export function netWorthHistoryPoints(rows: {net_worth:number;captured_at:string}[]) {
 const days=new Map<string,{value:number;at:string}>();
 for(const row of [...rows].sort((a,b)=>a.captured_at.localeCompare(b.captured_at))) {
  if(Number.isFinite(row.net_worth)) days.set(row.captured_at.slice(0,10),{value:row.net_worth,at:row.captured_at});
 }
 return [...days.values()];
}
