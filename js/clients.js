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
  ["ชั่วคราวไหม?", 1400, 4],
  ["ค้างคืนได้ไหม?", 3200, 13],
  ["ออกคู่ได้ไหม?", 2400, 8],
  ["ออกเดี่ยวไหม?", 1200, 3],
  ["มีแบบสวิงไหม?", 4100, 18],
  ["มีแบบ SM ไหม?", 4500, 21],
  ["คืนนี้ว่างไหม?", 1600, 5],
  ["ไปทานข้าวไหม?", 1500, 3],
  ["งานเลี้ยงส่วนตัว", 2600, 9],
  ["นั่งคุยเป็นเพื่อน", 1300, 3],
  ["จองคิว 2 ชม.", 1800, 6],
  ["ไปต่างจังหวัดไหม?", 3600, 14],
];
let focusedDM = null;
let focusedLoan = false;
const riskyDM = [
  ["เอ · ทรงเอ", "ไปงานดึกไหม?", 7000, 26, 8],
  ["บิ๊ก · เด็กแว้น", "ไปซิ่งกันไหม?", 6200, 24, 7],
  ["เสือ · นักเลง", "ไปคุมงานไหม?", 8500, 32, 10],
  ["นักการเมืองระดับสูง", "งานเลี้ยงส่วนตัว", 9500, 28, 14],
  ["เจ๊มด · เจ้ามือ", "รับแขกในบ่อน", 7800, 29, 9],
  ["แม็ก · สายซิ่ง", "ทริปดึกนอกเมือง", 6800, 25, 6],
];
const goldenDM = [
  ["ริน · โปรดิวเซอร์", "ถ่ายโฆษณา", 5600, 2, 12],
  ["ภพ · เจ้าของแบรนด์", "เปิดตัวสินค้า", 6000, 1, 0],
  ["วิน · ผู้จัดงาน", "พิธีกรงาน VIP", 5200, 2, 2],
  ["แพร · ครีเอทีฟ", "ถ่ายแบบนิตยสาร", 5800, 2, 5],
];
const referralsDM = [
  ["ฟ้า · เอเจนซี", "ถ่ายแคมเปญ", 4800, 3, 13],
  ["เก้า · ผู้จัดการ", "พรีเซนเตอร์", 5400, 3, 5],
  ["ลิน · อีเวนต์", "พิธีกรงานใหม่", 4600, 2, 1],
  ["นัท · ออร์แกไนซ์", "ต้อนรับแขก VIP", 5100, 2, 4],
];
const sugarDM = [
  ["เสี่ยอสังหาฯ · เพนต์เฮาส์", "คืนนี้ไปดูห้องใหม่กันไหม เดี๋ยวเสี่ยโอนค่าดูแลให้", 18000, 10, "assets/npcs/sugar_daddy_1.jpg"],
  ["เสี่ยเจ้าของคลับ · ดินเนอร์ VIP", "แต่งตัวสวยๆ ไปนั่งข้างเสี่ยคืนนี้ มีทิปหนักให้แน่นอน", 22000, 12, "assets/npcs/sugar_daddy_2.jpg"],
  ["เสี่ยนำเข้าสินค้า · เปย์ไม่อั้น", "อยากได้อะไรเดี๋ยวเสี่ยรูดให้ ขอแค่แวะมาเจอกันตามนัด", 15000, 8, "assets/npcs/sugar_daddy_3.jpg"],
  ["เสี่ยสายเทา · เรือยอชต์ส่วนตัว", "คืนนี้ลงเรือยอชต์กับเสี่ยไหม เงินสดวางรออยู่บนโต๊ะแล้ว", 28000, 16, "assets/npcs/sugar_daddy_1.jpg"],
  ["เสี่ยผู้มีอิทธิพล · ส่งเสียเต็มตัว", "ไม่ต้องเหนื่อยแล้ว มาอยู่ในการดูแลของเสี่ย เดี๋ยวดูแลให้ทั้งหมด", 35000, 20, "assets/npcs/sugar_daddy_2.jpg"],
];
function specialDM(ledger,kind,index,options) {
  const [name,ask,rate,risk,portrait]=options[index];
  const id=({danger:10000,gold:20000,referral:30000,sugar:35000})[kind]+index;
  const slot=rand(ledger.offers.length+1);
  const isImg=typeof portrait==="string";
  ledger.offers.splice(slot,0,{id,kind:kind==="sugar"?"gold":kind,index,name,ask,rate,risk,portrait:isImg?0:portrait,img:isImg?portrait:""});
}
function scheduleDM(ledger) {
  // Roll once per day. Keep pre-update offers and all saved answers intact.
  const playable=!p.done && p.ev!=="jail";
  if(playable && (p.day===1 || rand(100)<60))
    specialDM(ledger,"danger",rand(riskyDM.length),riskyDM);
  if(playable && ledger.referral!=null) {
    specialDM(ledger,"referral",ledger.referral,referralsDM);
    delete ledger.referral;
  } else if(playable && p.day-(ledger.lastGold??-99)>=4 && rand(100)<8+(p.luck>95?20:0)+(p.lovers?.length?(hasMystic()?4:0)+hasPair(8):0)) {
    specialDM(ledger,"gold",rand(goldenDM.length),goldenDM);
    ledger.lastGold=p.day;
  }
  if(playable && p.beauty>=80 && p.luck>=80 && rand(100)<30) {
    specialDM(ledger,"sugar",rand(sugarDM.length),sugarDM);
  }
}
function kindLabel(o) {
  return o.kind==="danger"?"⚠ งานเสี่ยงสูง":o.kind==="gold"?"✦ งานทอง • มีคนแนะนำงานต่อ":o.kind==="referral"?"◆ งานจากคนแนะนำ":"";
}
function makeVenueOffers() {
  const pool = typeof meetPool === "function" ? meetPool() : (cfg.careers || []).filter((c) => c.enabled);
  const trackCounts = typeof partnerTrackCounts === "function" ? partnerTrackCounts() : {};
  const acadBonus = typeof academicPull === "function" ? academicPull() : 0;
  const weightedPool = pool.flatMap((c) => Array(1 + (trackCounts[c.track] || 0) * 2 + (c.track === "วิชาการ" ? acadBonus : 0)).fill(c));
  const ids = typeof shuffleArray === "function"
    ? shuffleArray(Array.from({ length: 14 }, (_, k) => k))
    : Array.from({ length: 14 }, (_, k) => k);
  const reqs = typeof shuffleArray === "function" ? shuffleArray(venueRequests) : venueRequests;
  const extra = p.pulledAllNighter ? 2 : 0;
  return Array.from({ length: 4 + extra }, (_, i) => {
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
    const targetOffers = Math.max(3, Math.min(6, 4 + rand(3) + (p.pulledAllNighter ? 2 : 0) + (typeof currentTheme === "function" && currentTheme().id === "quiet" ? -1 : 0)));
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
 if(o.img)return '<img class="head" src="'+esc(o.img)+'" alt="" style="object-fit:cover">'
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
  if (typeof isBizMode === "function" && isBizMode()) return drawBizDM();
  const offers = currentOffers(),
    selected = offers.find((o) => o.id === focusedDM);
  const invite=privateInvite(selected);
  $("scene").dataset.invite=invite;
  drawGauge(selected?.risk || 0);
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, triggerCash: 5000 };
  const showLoan = !p.done && p.ev !== "jail" && (!!p.loan || (lc.enabled !== false && p.cash < Number(lc.triggerCash ?? 5000)));
  if (!showLoan) focusedLoan = false;
  const lenderObj = showLoan && typeof currentLenderObj === "function" ? currentLenderObj() : { name: "💸 เจ้าหนี้นอกระบบ", img: "" };
  const lender = lenderObj.name;
  const loanArt = lenderObj.img ? '<img class="head" src="' + esc(lenderObj.img) + '" alt="" style="object-fit:cover">' : npc(14);
  const loanHtml = showLoan ? (
    '<button type="button" class="msg loan-msg' + (focusedLoan ? " active" : "") + '" onclick="selectLoanBubble()">' +
    loanArt + (p.loan
      ? '<span><strong>' + esc(lender) + '</strong><span>ทวงหนี้ · เหลือ ' + Math.max(0, p.loan.dueDay - p.day) + ' วัน</span><b>−' + num(p.loan.debt) + ' บาท</b></span>'
      : '<span><strong>' + esc(lender) + '</strong><span>ขาดเงิน? กู้ด่วนไหม</span><b>+' + num(lc.amount || 20000) + ' บาท</b></span>') + '</button>'
  ) : "";
  $("dmAnswer").dataset.kind=focusedLoan?"loan":(selected?.kind||"normal");
  $("receipt").hidden = true;
  $("dmAnswer").hidden = !selected && !focusedLoan;
  $("dmList").classList?.toggle("picked",!!selected||focusedLoan);
  html(
    "dmList",
    loanHtml + offers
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
  if (focusedLoan) {
    loanBubble();
  } else if (selected) {
    html(
      "dmAnswer",
      (invite?'<div class="privateTitle">✦ อีเวนต์พิเศษ · '+esc(invite)+'</div>':'') +
      '<div class="dm-title">' +
        esc(clientName(selected.id)) +
        " · " +
        esc(selected.ask) +
        "<br><b>+" +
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
  focusedLoan = false;
  focusedDM = focusedDM === id ? null : id;
  drawDM();
}
function selectLoanBubble() {
  if (catchUp()) return render();
  focusedDM = null;
  focusedLoan = !focusedLoan;
  drawDM();
}
function answerDM(id, day, accept) {
  if (catchUp() || day !== p.day) return render();
  const offer = currentOffers().find((o) => o.id === id);
  const eCost = p.loan ? 20 : 10;
  if (!offer || focusedDM !== id || (accept && p.energy <= eCost)) return;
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
    const baseScamChance = (offer.kind === "gold" || offer.kind === "referral") ? 0 : (offer.kind === "danger" ? 24 : offer.kind === "venue" ? 18 : 15);
    const scamChance = p.iq >= 90 ? Math.round(baseScamChance * 0.6) : baseScamChance;
    const cheated = scamChance > 0 && rand(100) < scamChance;
    const payAmount = cheated ? 0 : workPay(offer);
    p.contacts=(p.contacts||0)+rule("connect");p.cash += payAmount;
    p.energy -= (p.loan ? 20 : 10);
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
    if(offer.kind==="danger" || [circles[0],circles[1]].includes(offer.track)){
      p.roughJobs = (p.roughJobs || 0) + 1;
    }
    p.totalJobs = (p.totalJobs || 0) + 1;
    const hitMilestone = [4, 6, 8].includes(p.totalJobs);
    p.workBurst = (p.workBurst || 0) + 1;
    p.workBurstTarget ??= 2 + rand(2);
    if ((hitMilestone || p.workBurst >= p.workBurstTarget) && !p.done && p.ev !== "jail" && typeof triggerWorkEvent === "function") {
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
