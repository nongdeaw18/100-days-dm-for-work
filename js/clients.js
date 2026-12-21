// One decision per adult client per game day. Keep existing installment ledgers.
const clientNames = [
  "ภพ",
  "นัท",
  "วิน",
  "นนท์",
  "ต้น",
  "เจ",
  "ก้อง",
  "บาส",
  "เอก",
  "บอย",
  "เคน",
  "พีท",
  "มิกซ์",
  "ซัน",
];
const venueRequests = [
  ["ไปนั่งดื่มกับเสี่ยไหม?", 850, 5],
  ["ไปกินเหล้าด้วยกันไหม?", 700, 4],
  ["ขอชนแก้วหน่อยนะ", 450, 2],
  ["ขอกอดหน่อยได้ไหม?", 600, 4],
  ["ขอหอมแก้มทีนะ", 750, 6],
  ["ขอจกหน่อยได้ไหม?", 900, 8],
  ["ขอจับมือคุยข้างๆ นะ", 400, 2],
  ["ขอโอบเอวถ่ายรูปหน่อย", 550, 4],
  ["ขอซบไหล่หน่อยนะ", 500, 3],
  ["ขอป้อนเครื่องดื่มให้หน่อย", 550, 3],
  ["ขอกระซิบใกล้ๆ หูหน่อย", 600, 4],
  ["ขอจับแก้มเล่นหน่อยนะ", 500, 3],
  ["ขอลูบผมหน่อยได้ไหม?", 450, 3],
  ["ขอโอบไหล่ชวนคุยนะ", 550, 4],
  ["ขอนั่งเบียดข้างๆ นะ", 650, 5],
  ["ขอลูบมือหน่อยนะ", 500, 3],
  ["ขอดึงมานั่งตักหน่อย", 850, 7],
  ["ขอจับเอวตอนรินเหล้านะ", 700, 5],
  ["ขอคลอเคลียใกล้ๆ หน่อย", 800, 6],
  ["ขอป้อนผลไม้ปากต่อปากนะ", 750, 6],
  ["ให้ทิปหนักแลกจับขาได้ไหม?", 950, 8],
  ["ขอให้คล้องคอถ่ายคลิปหน่อย", 800, 7],
  ["ขอกอดจากด้านหลังนะ", 750, 6],
  ["ขอจุ๊บมือหน่อยนะ", 550, 4],
  ["ขอพิงหลังตอนร้องเพลงนะ", 600, 4],
];
const requests = [
  ["ชั่วคราวไหม? ขอแบบรีบๆ นัดเจอกันได้เลย", 1400, 4],
  ["ค้างคืนได้ไหม? เดี๋ยวจ่ายเพิ่มให้พิเศษเลย", 3200, 13],
  ["ออกคู่ได้ไหม? เพื่อนอยากไปด้วยอีกคน", 2400, 8],
  ["ออกเดี่ยวไหม? นัดคุยเงียบๆ สองต่อสอง", 1200, 3],
  ["มีแบบสวิงไหม? คืนนี้รวมกลุ่มปาร์ตี้กัน", 4100, 18],
  ["มีแบบ SM ไหม? ขอจัดเต็มตามใจหน่อย", 4500, 21],
  ["ทักมาดึกหน่อย คืนนี้ว่างรับงานไหมครับ?", 1600, 5],
  ["อยากชวนไปทานข้าวเป็นเพื่อนคืนนี้ สนใจไหม?", 1500, 3],
  ["มีงานเลี้ยงส่วนตัว อยากให้ไปช่วยรับรองแขก", 2600, 9],
  ["คืนนี้เหงาๆ แวะมานั่งคุยเป็นเพื่อนหน่อยได้ไหม", 1300, 3],
  ["ขอจองคิวด่วน 2 ชั่วโมง ตอนนี้สะดวกไหม?", 1800, 6],
  ["พรุ่งนี้มีทริปสั้นๆ ไปต่างจังหวัดด้วยกันไหม?", 3600, 14],
  ["เพื่อนจัดปาร์ตี้บนดาดฟ้า ขาดคนช่วยเอนเตอร์เทน", 2800, 10],
  ["ขอแบบคุยสุภาพ ไม่วุ่นวาย จ่ายสดหน้างาน", 1700, 4],
  ["นัดเจอโรงแรมแถวสุขุมวิทคืนนี้ คิดเรทยังไง?", 2200, 7],
  ["อยากได้คนไปเดินควงออกงานสังคมเย็นนี้ครับ", 2500, 6],
  ["รับงานนอกสถานที่ช่วงบ่ายไหม เดี๋ยวส่งรถไปรับ", 1900, 6],
  ["คืนนี้ขอค้างยาวถึงเช้าเลยนะ มีทิปให้ต่างหาก", 3500, 14],
  ["มีนัดกินดื่มกับลูกค้า VIP อยากให้ช่วยดูแลหน่อย", 2900, 11],
  ["ถ้าตกลงตอนนี้โอนมัดจำให้ครึ่งนึงเลย สะดวกไหม?", 2100, 7],
  ["ขอแบบส่วนตัวสุดๆ ไม่ถ่ายรูป ไม่ถามเรื่องส่วนตัว", 2300, 8],
  ["คืนนี้มีงานด่วนแถวทองหล่อ ว่างรับไหมครับ?", 2000, 6],
  ["อยากนัดเจอกาแฟบ่ายนี้ คุยถูกคอมีงานยาวให้", 1350, 3],
  ["มีเพื่อนต่างชาติมาเที่ยว อยากให้ช่วยต้อนรับหน่อย", 3000, 10],
];
let focusedDM = null;
const riskyDM = [
  ["เอ · ทรงเอ", "ไปงานดึกไหม? มีปาร์ตี้ลับหลังร้าน", 7000, 26, 8],
  ["บิ๊ก · เด็กแว้น", "ไปซิ่งกันไหม? คืนนี้รวมแก๊งใหญ่", 6200, 24, 7],
  ["เสือ · นักเลง", "ไปคุมงานไหม? เงินดีแต่ต้องใจถึง", 8500, 32, 10],
  ["นักการเมืองระดับสูง", "งานเลี้ยงส่วนตัว ห้ามพูดต่อเด็ดขาด", 9500, 28, 14],
  ["เจ๊มด · เจ้ามือ", "คืนนี้ขาดคนรับแขกในบ่อน สนใจไหม?", 7800, 29, 9],
  ["แม็ก · สายซิ่ง", "มีทริปดึกนอกเมือง จ่ายหนักแต่เสี่ยงหน่อย", 6800, 25, 6],
  ["เฮียตง · ทุนสีเทา", "งานปิดห้อง VIP คืนนี้ ขอคนไว้ใจได้", 9000, 30, 11],
  ["บอส · วงใน", "มีงานพิเศษด่วนมาก จ่ายสดทันทีหลังจบ", 8200, 27, 13],
];
const goldenDM = [
  ["ริน · โปรดิวเซอร์", "ถ่ายโฆษณาตัวใหม่ สนใจมาแคสไหม?", 5600, 2, 12],
  ["ภพ · เจ้าของแบรนด์", "เปิดตัวสินค้าพรีเมียม อยากได้ร่วมงาน", 6000, 1, 0],
  ["วิน · ผู้จัดงาน", "พิธีกรงาน VIP สัปดาห์นี้ว่างไหม?", 5200, 2, 2],
  ["แพร · ครีเอทีฟ", "ถ่ายแบบแฟชั่นขึ้นปกนิตยสาร สนใจไหม?", 5800, 2, 5],
  ["ต้น · ผู้กำกับ", "มีบทรับเชิญในซีรีส์สั้น ค่าตัวดีมาก", 6200, 1, 3],
  ["มายด์ · เอเจนซี่ใหญ่", "พรีเซนเตอร์แคมเปญใหญ่ ปลอดภัย 100%", 6400, 1, 1],
];
const referralsDM = [
  ["ฟ้า · เอเจนซี", "ถ่ายแคมเปญใหญ่ คนรู้จักแนะนำมา", 4800, 3, 13],
  ["เก้า · ผู้จัดการ", "งานพรีเซนเตอร์แบรนด์ใหม่ มีคนฝากมา", 5400, 3, 5],
  ["ลิน · อีเวนต์", "พิธีกรงานเปิดตัว ได้คอนเนคชั่นแนะนำมา", 4600, 2, 1],
  ["นัท · ออร์แกไนซ์", "งานต้อนรับแขกต่างชาติ เพื่อนแนะนำให้ทัก", 5100, 2, 4],
  ["คิว · พีอาร์", "งานรีวิวสินค้าไลฟ์สไตล์ ทีมงานแนะนำมา", 4900, 2, 7],
  ["เจมส์ · สตูดิโอ", "ถ่ายโปรโมทคอลเลกชันใหม่ ค่าตัวดี", 5300, 3, 6],
];
function specialDM(ledger,kind,index,options) {
  const [name,ask,rate,risk,portrait]=options[index];
  const id=({danger:10000,gold:20000,referral:30000})[kind]+index;
  const slot=rand(ledger.offers.length+1);
  ledger.offers.splice(slot,0,{id,kind,index,name,ask,rate,risk,portrait});
}
function scheduleDM(ledger) {
  // Roll once per day. Keep pre-update offers and all saved answers intact.
  const playable=!p.done && p.ev!=="jail";
  if(playable && (p.day===1 || rand(100)<60))
    specialDM(ledger,"danger",rand(riskyDM.length),riskyDM);
  if(playable && ledger.referral!=null) {
    specialDM(ledger,"referral",ledger.referral,referralsDM);
    delete ledger.referral;
  } else if(playable && p.day-(ledger.lastGold??-99)>=4 && rand(100)<8+(p.lovers?.length?(hasMystic()?4:0)+hasPair(8):0)) {
    specialDM(ledger,"gold",rand(goldenDM.length),goldenDM);
    ledger.lastGold=p.day;
  }
}
function kindLabel(o) {
  return o.kind==="danger"?"⚠ งานเสี่ยงสูง":o.kind==="gold"?"✦ งานทอง • มีคนแนะนำงานต่อ":o.kind==="referral"?"◆ งานจากคนแนะนำ":"";
}
function makeVenueOffers() {
  const pool = typeof meetPool === "function" ? meetPool() : (cfg.careers || []).filter((c) => c.enabled);
  const trackCounts = typeof partnerTrackCounts === "function" ? partnerTrackCounts() : {};
  const weightedPool = pool.flatMap((c) => Array(1 + (trackCounts[c.track] || 0) * 2).fill(c));
  const ids = typeof shuffleArray === "function"
    ? shuffleArray(Array.from({ length: 14 }, (_, k) => k))
    : Array.from({ length: 14 }, (_, k) => k);
  const reqs = typeof shuffleArray === "function" ? shuffleArray(venueRequests) : venueRequests;
  return Array.from({ length: 4 }, (_, i) => {
    const [ask, baseRate, baseRisk] = reqs[i % reqs.length];
    const cid = ids[i % ids.length];
    const cname = cfg.names?.[cid] || clientNames[cid] || "แขก";
    const c = weightedPool.length ? weightedPool[rand(weightedPool.length)] : null;
    const prefix = ask.includes("เสี่ย") ? "เสี่ย" : "";
    const jobTitle = c ? c.name : (cfg.jobs?.[cid] || "ขาประจำ");
    const rate = Math.max(300, Math.round(baseRate * (0.85 + rand(36) / 100) / 50) * 50);
    const risk = Math.max(1, Math.round(baseRisk * (0.85 + rand(36) / 100)));
    return {
      id: 40000 + i,
      kind: "venue",
      name: prefix + cname + " · " + jobTitle,
      ask,
      rate,
      risk,
      portrait: cid,
      careerId: c?.id,
      track: c?.track || "",
    };
  });
}
function book() {
  if (!p.clients) p.clients = { jobs: [], paid: [] };
  const ledger = p.clients;
  if (ledger.date !== p.day) {
    ledger.date = p.day;
    ledger.answers = {};
    ledger.venueAnswers = {};
    ledger.offers = [];
    ledger.venueOffers = makeVenueOffers();
    scheduleDM(ledger);
    const specialCount=ledger.offers.length;
    const rawOrder = [4, 3, 2, 7, 0, 9, 12, 5, 1, 8, 13, 11, 10, 6,...cfg.jobs.slice(14).map((_,i)=>i+14)];
    const order = typeof shuffleArray === "function" ? shuffleArray(rawOrder) : rawOrder;
    const reqList = cfg.requests || requests;
    const targetOffers = Math.max(3, Math.min(order.length, 4 + rand(3) + (typeof currentTheme === "function" && currentTheme().id === "quiet" ? -1 : 0)));
    for (let i = 0; i < order.length && ledger.offers.length < targetOffers; i++) {
      const id = order[i];
      if (ledger.jobs.some((j) => j.id === id && j.until >= p.day)) continue;
      const [ask, baseRate, baseRisk] =
        id === 11
          ? ["ช่วยติวไหม?", 850, 1]
          : reqList[rand(reqList.length)];
      const rate = Math.max(200, Math.round(baseRate * (0.85 + rand(36) / 100) / 50) * 50);
      const risk = Math.max(1, Math.round(baseRisk * (0.85 + rand(36) / 100)));
      ledger.offers.push({ id, ask, rate, risk });
    }
    if(p.rose&&roseDay()>=7)ledger.offers=ledger.offers.slice(0,roseDay()>=15?0:roseDay()>=11?1:2)
    if(specialCount){
      for(let j=ledger.offers.length-1;j>0;j--){
        const k=rand(j+1);
        [ledger.offers[k],ledger.offers[j]]=[ledger.offers[j],ledger.offers[k]];
      }
    }
  }
  return ledger;
}
function clientDay(locked) {
  const ledger = book();
  ledger.jobs = ledger.jobs.filter((job) => job.until >= p.day);
  if (noWork() || locked || p.played || p.energy <= 0 || p.ev === "jail") return;
  for (const job of ledger.jobs) {
    if (job.last >= p.day) continue;
    job.last = p.day;
    p.cash += job.rate;
    ledger.paid.push({ day: p.day, id: job.id, amount: job.rate });
  }
}
function todayPay() {
  return book()
    .paid.filter((r) => r.day === p.day)
    .reduce((total, r) => total + r.amount, 0);
}
function clientIcon(o){
 if(o.kind==="venue"&&o.careerId)return personIcon(o.careerId+100)
 const id=({danger:[1101,101,124,120],gold:[142,147,131],referral:[139,140,131]})[o.kind]?.[o.index]
 if(id)return personIcon(id)
 return npc(o.portrait??(o.id%14))
}
function clientName(id) {
  const special=(p.clients.offers.find(o=>o.id===id)||p.clients.venueOffers?.find(o=>o.id===id))?.name;
  if(special)return special;
  return (
    (cfg.names?.[id]||clientNames[id]||"ลูกค้า") +
    " · " +
    (id === 2 && cfg.jobs[id] === "หมอ" ? "หมอ" : cfg.jobs[id])
  );
}
function workPay(o){
 const themeMult=typeof currentTheme==="function"?currentTheme().payMult:1;
 return Math.floor(o.rate*(1+(p.lovers?.length?hasPair(5):0)/100)*themeMult)
}
function currentOffers() {
  if (noWork() || p.done || p.ev === "jail") return [];
  const ledger = book();
  if (p.venue) {
    ledger.venueAnswers ??= {};
    ledger.venueOffers ??= makeVenueOffers();
    return ledger.venueOffers.filter((o) => !ledger.venueAnswers[o.id]);
  }
  return ledger.offers.filter((o) => !ledger.answers[o.id]);
}
function drawGauge(delta = 0) {
  const gain = Math.min(100 - p.risk, delta);
  html(
    "risk",
    "<span>⚠ ความเสี่ยง " +
      p.risk +
      '%</span><div class="track" role="meter" aria-label="ความเสี่ยง" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      p.risk +
      '"><div class="risk-now" style="width:' +
      p.risk +
      '%"></div><div class="risk-ghost" style="left:' +
      p.risk +
      "%;width:" +
      gain +
      '%"></div></div>',
  );
}
function privateInvite(o){
  if(!o)return "";
  const details=[o.name||cfg.jobs[o.id],o.ask].join(" ");
  if(/นักการเมืองระดับสูง|รัฐมนตรี|นักการเมืองชั้นนำ/.test(details))return "งานรับรองนักการเมืองระดับสูง";
  return /(?:^|[^a-z])s\s*(?:&|and)?\s*m(?![a-z])|เอสเอ็ม/i.test(details)?"คำเชิญงาน S&M":"";
}
function drawDM() {
  const offers = currentOffers(),
    selected = offers.find((o) => o.id === focusedDM);
  const invite=privateInvite(selected);
  $("scene").dataset.invite=invite;
  drawGauge(selected?.risk || 0);
  $("dmAnswer").dataset.kind=selected?.kind||"normal";
  $("receipt").hidden = true;
  $("dmAnswer").hidden = !selected;
  $("dmList").classList?.toggle("picked",!!selected);
  html(
    "dmList",
    offers
      .map((o) => {
        const pos = (o.kind === "venue" ? book().venueOffers : book().offers).indexOf(o),
          active = selected === o;
        return (
          '<button class="msg slot' +
          pos + " dm-"+(o.kind||"normal") +
          (clientName(o.id).length > 14 ? " long-name" : "") +
          (active ? " active" : "") +
          '" aria-pressed="' +
          active +
          '" onclick="selectDM(' +
          o.id +
          ')">' +
          clientIcon(o) +
          "<span><strong>" +
          esc(clientName(o.id)) +
          "</strong><span>" +
          esc(p.rose&&roseDay()>=4&&pos===0?"สุขภาพเป็นไงบ้าง?":o.ask) +
          "</span><b>" +
          (o.kind==="danger"?"⚠ ":o.kind==="gold"?"✦ ":o.kind==="referral"?"◆ ":"") + num(workPay(o)) +
          " บาท</b></span></button>"
        );
      })
      .join(""),
  );
  if (selected) {
    html(
      "dmAnswer",
      (invite?'<div class="privateTitle">✦ อีเวนต์พิเศษ · '+esc(invite)+'</div>':'') +
      '<div class="dm-title">' +
        esc(clientName(selected.id)) +
        " · " +
        esc(selected.ask) +
        " <b>+" +
        num(workPay(selected)) +
        " ฿</b></div><small>" +
        (p.energy <= 10
          ? "ความอดทนไม่พอ"
          : p.risk + selected.risk >= 100
            ? "⚠ รับแล้วความเสี่ยงเต็มเกจ"
            : (selected.kind==="gold"&&p.day===100?"✦ งานทอง • คอนเนคชั่น +2":kindLabel(selected))||"เงาบนเกจคือความเสี่ยงที่จะเพิ่ม") +
        " · อดทน −10</small><div>" +
        (invite?button("พักไว้","clientNotice()"):"")+
        button("ไม่รับ", "answerDM(" + selected.id + "," + p.day + ",false)") +
        button(
          "✓ รับงาน",
          "answerDM(" + selected.id + "," + p.day + ",true)",
          p.energy <= 10,
        ) +
        "</div>",
    );
  } else html("dmAnswer", "");
  const dock = $("dock").firstElementChild;
  if(dock&&p.venue&&!p.done)dock.innerHTML="<span>📍</span>ร้าน";
  else if (dock && !p.done) dock.innerHTML = "<span>💼</span>รับงาน";
}
function clientNotice() {
  focusedDM = null;
  drawDM();
}
function selectDM(id) {
  if (catchUp()) return render();
  focusedDM = focusedDM === id ? null : id;
  drawDM();
}
function answerDM(id, day, accept) {
  if (catchUp() || day !== p.day) return render();
  const offer = currentOffers().find((o) => o.id === id);
  if (!offer || focusedDM !== id || (accept && p.energy <= 10)) return;
  decideDM(offer,accept);
  if(accept)sound(p.lastScamPopup?"alert":"coin");
  render();
  if(p.lastScamPopup && p.ev==="dm"){
    const sc=p.lastScamPopup;
    delete p.lastScamPopup;
    if(typeof gameNotice==="function")gameNotice("💸 โดนลูกค้าบิด! ("+sc.client+")\n"+sc.msg+"\nอดได้ "+num(sc.lost)+" ฿");
  }
  delete p.lastScamPopup;
}
const scamLines = [
  "ลูกค้าบิดหนีไปแล้ว! กดรับงานเสร็จหายเข้ากลีบเมฆ",
  "โดนลูกค้าเหลี่ยมใส่! อ้างว่าโอนแล้วแต่ยอดไม่เข้า",
  "ลูกค้าชิ่ง! บอกขอไปเข้าห้องน้ำแล้วหายตัวไปเลย",
  "เจอสายเท! รับงานปุ๊บ บล็อกแชทหนีปั๊บ",
  "ลูกค้าเนียนไม่จ่าย! บอกลืมกระเป๋าตังค์ไว้บนรถ",
  "โดนแกงหม้อใหญ่! ส่งสลิปปลอมมาให้ดูแล้วชิ่ง",
  "ลูกค้าหัวหมอ! ติงานสารพัดแล้วไม่ยอมควักเงินจ่าย",
  "โดนเทกลางอากาศ! นัดดิบดีสุดท้ายเบี้ยวไม่โอน",
  "ลูกค้าสายเปย์เก๊! โม้ไว้เยอะพอจบงานหายกริบ",
  "เจอลูกค้าตึงจัด! บอกเดี๋ยวพรุ่งนี้โอน แล้วปิดเครื่องหนี",
  "ลูกค้าแอบหนีออกประตูหลัง! ทิ้งบิลไว้ให้ดูต่างหน้า",
  "โดนเบี้ยวค่าตัว! อ้างว่าแอพธนาคารล่มแล้วชิ่งเลย",
  "ลูกค้าขี้จุ๊! บอกมีคนจ่ายแทน สุดท้ายไม่มีใครจ่าย",
  "เจอสายบิดระดับตำนาน! ทำงานฟรีไปหนึ่งกรุบ",
  "ลูกค้าตีมึน! ทำเป็นหลับแล้วแอบย่องหนีไปเฉย",
  "โดนหลอกใช้แรงงาน! จบงานปุ๊บกดยกเลิกนัดปั๊บ",
  "ลูกค้าปั่นประสาท! อ้างว่างานไม่ตรงปกเลยขอไม่จ่าย",
  "เจอคนเหลี่ยม! หนีหายไปในความมืดไม่จ่ายสักบาท",
  "ลูกค้าสายมั่ว! โอนมา 1 บาทแล้วบอกโอนครบแล้ว",
  "โดนเบี้ยวเต็มๆ! อ้างว่าติดธุระด่วนแล้วชิ่งหนีทันที",
  "ลูกค้าเหลี่ยมจัด! ทิ้งเบอร์ปลอมไว้แล้วหายตัวไร้ร่องรอย",
  "เจอสายชิ่งตัวพ่อ! พูดจาดีสุดท้ายบิดค่าจ้างหน้าตาเฉย",
];
function decideDM(offer,accept) {
  const id=offer.id;
  const ledger = book();
  if (offer.kind === "venue") {
    ledger.venueAnswers ??= {};
    ledger.venueAnswers[id] = accept ? "accepted" : "declined";
  } else {
    ledger.answers[id] = accept ? "accepted" : "declined";
  }
  if (accept) {
    if(offer.kind!=="venue"&&typeof workStory==="function")workStory(offer);
    const scamChance = (offer.kind === "gold" || offer.kind === "referral") ? 0 : (offer.kind === "danger" ? 24 : offer.kind === "venue" ? 18 : 15);
    const cheated = scamChance > 0 && rand(100) < scamChance;
    const payAmount = cheated ? 0 : workPay(offer);
    p.contacts=(p.contacts||0)+rule("connect");p.cash += payAmount;
    p.energy -= 10;
    const themeRiskMult = typeof currentTheme === "function" ? currentTheme().riskMult : 1;
    p.risk = clamp(p.risk + Math.max(1, Math.round(offer.risk * themeRiskMult)));
    if (offer.kind === "venue") {
      ledger.venuePaid ??= [];
      ledger.venuePaid.push({ day: p.day, id, amount: payAmount, careerId: offer.careerId, track: offer.track });
      if (offer.track) {
        p.venueTracks ??= {};
        p.venueTracks[offer.track] = (p.venueTracks[offer.track] || 0) + 1;
      }
      if (offer.careerId) p.lastVenueCareer = offer.careerId + 100;
      p.venueBonusEvents = (p.venueBonusEvents || 0) + 1;
    } else {
      ledger.paid.push({ day: p.day, id, amount: payAmount });
    }
    if(!cheated && offer.kind==="gold" && p.day<100)ledger.referral=offer.index;
    if(!cheated && (offer.kind==="gold" || offer.kind==="referral"))p.contacts+=2;
    if (cheated) {
      const scamMsg = typeof drawFromBag === "function" ? drawFromBag("scamLines", scamLines) : scamLines[rand(scamLines.length)];
      p.lastScamPopup = { client: clientName(id), msg: scamMsg, lost: workPay(offer) };
      p.note = "💸 " + clientName(id) + " · " + scamMsg + " (อดได้ " + num(workPay(offer)) + " ฿)";
    } else {
      p.note =
        clientName(id) +
        " จ่ายแล้ว +" +
        num(payAmount) +
        " ฿" + (offer.kind==="venue" ? " • งานนั่งร้าน" : " · งานวันนี้ " + num(todayPay()) + " ฿" + (offer.kind==="gold" ? (p.day<100?" • ได้งานแนะนำวันถัดไป":" • คอนเนคชั่น +2"):""));
    }
    p.workBurst = (p.workBurst || 0) + 1;
    p.workBurstTarget ??= 2 + rand(2);
    if (p.workBurst >= p.workBurstTarget && !p.done && p.ev !== "jail" && typeof triggerWorkEvent === "function") {
      p.workBurst = 0;
      p.workBurstTarget = 2 + rand(2);
      triggerWorkEvent(offer);
    }
    check();
  } else p.note = "ปฏิเสธคำชวนของ" + clientName(id) + " แล้ว";
}
function dmInbox() {
  if(p.venue)return venues();
  const offers = currentOffers();
  if (offers.length) {
    const i = offers.findIndex((o) => o.id === focusedDM);
    focusedDM = offers[(i + 1) % offers.length].id;
    drawDM();
  } else {
    p.note = "ตอบครบแล้ว · รายได้จากงานวันนี้ " + num(todayPay()) + " บาท";
    render();
  }
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && focusedDM !== null && !modal.open) {
    focusedDM = null;
    drawDM();
  }
});
