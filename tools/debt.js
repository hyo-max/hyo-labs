// Shared payoff simulation (same rules as the Debt Payoff Planner spreadsheet).
// Each month: interest = balance * APR/12; pay every minimum (capped at what's owed);
// the rest of the fixed monthly budget (all minimums + extra) goes to the first open debt in priority order.
function simulate(debts, extra, method){
  const ds=debts.filter(d=>d.bal>0).map((d,i)=>({...d,i}));
  const order=[...ds].sort((a,b)=>method==="snowball"?(a.bal-b.bal||a.i-b.i):(b.apr-a.apr||a.i-b.i));
  const budget=ds.reduce((s,d)=>s+d.min,0)+extra;
  let bal=order.map(d=>d.bal), interest=0, month=0; const done=order.map(()=>0);
  while(bal.some(b=>b>0.005)&&month<600){
    month++;
    const owed=bal.map((b,k)=>b>0?b*(1+order[k].apr/100/12):0);
    owed.forEach((o,k)=>{interest+=o-bal[k]});
    const pay=owed.map((o,k)=>Math.min(order[k].min,o));
    let left=budget-pay.reduce((s,x)=>s+x,0);
    for(let k=0;k<owed.length;k++){const e=Math.max(0,Math.min(owed[k]-pay[k],left));pay[k]+=e;left-=e}
    bal=owed.map((o,k)=>{const n=o-pay[k];if(n<=0.005&&bal[k]>0&&!done[k])done[k]=month;return n>0.005?n:0});
  }
  return {months:month, interest, order:order.map((d,k)=>({name:d.name,month:done[k]})), stuck:month>=600};
}
if(typeof module!=="undefined")module.exports={simulate};
