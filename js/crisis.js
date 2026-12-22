function finish(n = 0) {
  if (n && p.day <= 20) return false;
  if (n && !cfg.enabled[n - 1]) return false;
  p.done = n || 100;
  p.note = n ? cfg.ends[n - 1] : "คุณได้พบกับชีวิตใหม่ บทเรียนนี้จะสอนให้คุณรู้ว่าชีวิตต้องใช้อย่างมีคุณค่า";
  return true;
}
function check() {
  if (p.done) return;
  if (p.day <= 20) {
    if (p.cash < 0) p.cash = 0;
    if (p.energy <= 0) p.energy = 1;
    if (p.strikes >= 3) p.strikes = 2;
  }
  if (
    (p.cash < 0 && finish(3)) ||
    (p.energy <= 0 && finish(1)) ||
    (p.strikes >= 3 && finish(4))
  )
    return;
  if (p.strikes >= 3) p.strikes = 0;
  if (p.risk >= 100 && cfg.events.jail?.[0]) {
    if (p.ev !== "jail") {
      p.arrests = (p.arrests || 0) + 1;
      if (p.arrests >= 10 && p.day > 20) {
        p.done = 5;
        p.note = "โดนจับครบ 10 ครั้ง (รอบที่ 2) · คุณต้องไปขึ้นศาลและไม่สามารถเล่นต่อได้";
        return;
      }
      if (p.arrests >= 10 && p.day <= 20) p.arrests = 9;
    }
    p.ev = "jail";
    p.played = false;
  }
}
function release(days, cost, risk = 35) {
  if (p.done || p.ev !== "jail" || p.cash < cost) return;
  const mustCourt = p.arrests === 5;
  const actualDays = mustCourt ? Math.max(10, days) : days;
  p.cash -= cost;
  p.risk = risk;
  p.played = true;
  p.ev = "dm";
  p.note = (mustCourt ? "คุณต้องไปขึ้นศาลและเคลียร์คดี · เสีย " : "พ้นการควบคุม · ข้าม ") + actualDays + " วัน";
  if (p.day + actualDays > 100 && finish(5)) return render();
  for (let i = 0; i < actualDays && !p.done; i++) advance(false, true);
  if (!p.done) p.note = (mustCourt ? "คุณต้องไปขึ้นศาลและเคลียร์คดี · เสีย " : "พ้นการควบคุม · ข้าม ") + actualDays + " วัน";
  p.next = Date.now() + period();
  render();
}
function escapeCase(fake) {
  let cost = fake ? 65000 : 95000;
  if (p.escaped || p.cash < cost || p.done || p.ev !== "jail") return;
  p.escaped = true;
  p.lovers = fake ? p.lovers.slice(Math.ceil(p.lovers.length * 0.6)) : [];
  if(typeof syncPartners==="function")syncPartners();
  if (!fake) p.penalty = 0.65;
  release(0, cost, 0);
}
