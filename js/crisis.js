function finish(n = 0) {
  if (n && !cfg.enabled[n - 1]) return false;
  p.done = n || 100;
  p.note = n ? cfg.ends[n - 1] : "ครบ 100 วัน";
  return true;
}
function check() {
  if (p.done) return;
  if (
    (p.cash < 0 && finish(3)) ||
    (p.energy <= 0 && finish(1)) ||
    (p.strikes >= 3 && finish(4))
  )
    return;
  if (p.strikes >= 3) p.strikes = 0;
  if (p.risk >= 100 && cfg.events.jail[0]) {
    p.ev = "jail";
    p.played = false;
  }
}
function release(days, cost, risk = 35) {
  if (p.done || p.ev !== "jail" || p.cash < cost) return;
  p.cash -= cost;
  p.risk = risk;
  p.played = true;
  p.ev = "dm";
  p.note = "พ้นการควบคุม · ข้าม " + days + " วัน";
  if (p.day + days > 100 && finish(5)) return render();
  for (let i = 0; i < days && !p.done; i++) advance(false, true);
  if (!p.done) p.note = "พ้นการควบคุม · ข้าม " + days + " วัน";
  p.next = Date.now() + period();
  render();
}
function escapeCase(fake) {
  let cost = fake ? 65000 : 95000;
  if (p.cash < cost || p.done || p.ev !== "jail") return;
  p.lovers = fake ? p.lovers.slice(Math.ceil(p.lovers.length * 0.6)) : [];
  if(typeof syncPartners==="function")syncPartners();
  if (!fake) p.penalty = 0.65;
  release(0, cost, 0);
}
