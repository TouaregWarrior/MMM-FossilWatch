const DAY=86400000, DEFAULT_INTERVAL=30*DAY;
function interval(value){const n=Number(value);return Number.isFinite(n)&&n>0?Math.max(7*DAY,n):DEFAULT_INTERVAL;}
function retryDelay(error,now){
  const raw=error?.retryAfter;
  const retry=raw==null?0:/^\d+$/.test(String(raw))?Number(raw)*1000:Math.max(0,Date.parse(raw)-now)||0;
  return Math.max(retry,error?.status===403?7*DAY:DAY);
}
module.exports={DAY,interval,retryDelay};
