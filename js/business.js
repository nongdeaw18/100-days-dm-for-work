let bizCatalog = null;
fetch("data/business-data.json").then((r) => r.ok ? r.json() : null).then((d) => { if (d) bizCatalog = d; }).catch(() => {});

const BIZ_FALLBACK = {
  businesses: [
    { id: "amulet_shop", name: "สำนักสายมูและวัตถุมงคล", track: "ธุรกิจความเชื่อ", price: 15000, income: 2200, reqPartnerLv: 0, heat: 0, img: "assets/businesses/amulet_shop.jpg" },
    { id: "tutor_hub", name: "สถาบันติวและคอร์สเฉพาะทาง", track: "ธุรกิจวิชาการ", price: 18000, income: 2600, reqPartnerLv: 1, heat: 0, img: "assets/businesses/tutor_hub.jpg" },
    { id: "cafe_studio", name: "คาเฟ่และสตูดิโอไลฟ์สด", track: "ธุรกิจบันเทิง", price: 22000, income: 3200, reqPartnerLv: 1, heat: 1, img: "assets/businesses/cafe_studio.jpg" },
    { id: "online_shop", name: "เครือข่ายค้าส่งและขนส่งสีเทา", track: "ธุรกิจสีเทา", price: 35000, income: 4800, reqPartnerLv: 2, heat: 3, img: "assets/businesses/online_shop.jpg" },
    { id: "beauty_clinic", name: "คลินิกและศูนย์วิจัยความงาม", track: "ธุรกิจวิชาการ", price: 42000, income: 5600, reqPartnerLv: 3, heat: 1, img: "assets/businesses/beauty_clinic.jpg" },
    { id: "media_agency", name: "ค่ายสื่อและปั้นอินฟลูเอนเซอร์", track: "ธุรกิจบันเทิง", price: 48000, income: 6800, reqPartnerLv: 3, heat: 2, img: "assets/businesses/media_agency.jpg" },
    { id: "fortune_pavilion", name: "ศาลเจ้าและตำหนักพยากรณ์ใหญ่", track: "ธุรกิจความเชื่อ", price: 52000, income: 7200, reqPartnerLv: 4, heat: 1, img: "assets/businesses/fortune_pavilion.jpg" },
    { id: "night_lounge", name: "เลานจ์และคลับลับ VIP", track: "ธุรกิจมืด", price: 58000, income: 8400, reqPartnerLv: 4, heat: 5, img: "assets/businesses/night_lounge.jpg" },
    { id: "grey_finance", name: "บริษัทสินเชื่อและเคลียร์บัญชี", track: "ธุรกิจสีเทา", price: 78000, income: 11200, reqPartnerLv: 5, heat: 7, img: "assets/businesses/grey_finance.jpg" },
    { id: "underground_casino", name: "บ่อนและเครือข่ายใต้ดินครบวงจร", track: "ธุรกิจมืด", price: 110000, income: 16000, reqPartnerLv: 6, heat: 10, img: "assets/businesses/underground_casino.jpg" }
  ],
  offers: [
    { id: 50001, npc: 7, name: "บาส · สายบันเทิง", ask: "ชวนปั้นช่องไลฟ์สดและขายของออนไลน์", rate: 1800, risk: 2, track: "ธุรกิจบันเทิง" },
    { id: 50002, npc: 1, name: "นัท · ติวเตอร์", ask: "ชวนเปิดคลาสสอนพิเศษและคอร์สวิชาการ", rate: 2100, risk: 1, track: "ธุรกิจวิชาการ" },
    { id: 50003, npc: 12, name: "มิกซ์ · สายมู", ask: "ดีลเปิดเพจดูดวงและปล่อยวัตถุมงคล", rate: 2400, risk: 2, track: "ธุรกิจความเชื่อ" },
    { id: 50004, npc: 8, name: "เอ · สายสีเทา", ask: "แนะนำช่องทางปล่อยสินค้าล็อตพิเศษ", rate: 3800, risk: 9, track: "ธุรกิจสีเทา" },
    { id: 50005, npc: 0, name: "ภพ · วิชาการ", ask: "แนะนำช่องทางยื่นประมูลงานที่ปรึกษา", rate: 3100, risk: 2, track: "ธุรกิจวิชาการ" },
    { id: 50006, npc: 10, name: "เสือ · ธุรกิจมืด", ask: "ชวนถือหุ้นสายส่งของลับนอกระบบ", rate: 4200, risk: 11, track: "ธุรกิจมืด" }
  ]
};

const MAX_OWNED_BIZ = 5;
const bizData = () => bizCatalog || BIZ_FALLBACK;
let focusedBizOffer = null;

function bizState() {
  p.biz ??= {
    active: false,
    owned: [],
    levels: {},
    spies: {},
    discounts: {},
    progress: 0,
    heat: 0,
    govFavor: 0,
    rouletteDay: 0,
    rouletteLeft: 0,
    date: 0,
    offers: [],
    answers: {},
    paid: [],
  };
  p.biz.progress ??= 0;
  p.biz.levels ??= {};
  p.biz.bubbleCount ??= 0;
  if (p.biz.date !== p.day) {
    p.biz.date = p.day;
    p.biz.answers = {};
    const pool = typeof shuffleArray === "function" ? shuffleArray(bizData().offers) : [...bizData().offers];
    p.biz.offers = pool.slice(0, 4).map((o) => ({
      ...o,
      rate: Math.round((o.rate * (0.9 + rand(25) / 100)) / 50) * 50,
    }));
  }
  return p.biz;
}

function isBizMode() {
  return !!(p?.biz?.active);
}

function toggleBusinessMode() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const b = bizState();
  b.active = !b.active;
  focusedDM = null;
  focusedLoan = false;
  focusedBizOffer = null;
  p.note = b.active ? "เข้าสู่โหมดทำธุรกิจ · รับงาน Bubble เพื่อสะสม % เข้าซื้อกิจการ" : "กลับสู่โหมดรับงาน DM แล้ว";
  render();
}

const BIZ_TRACK_ALIAS = {
  "สายลุย": "ธุรกิจมืด",
  "ท้องถิ่นและอิทธิพล": "ธุรกิจสีเทา",
  "ธุรกิจและบันเทิง": "ธุรกิจบันเทิง",
  "วิชาการ": "ธุรกิจวิชาการ",
  "มูและความเชื่อ": "ธุรกิจความเชื่อ",
};

function normalizeBizTrack(track) {
  return BIZ_TRACK_ALIAS[track] || track;
}

function bizPartnerInfo(track, reqLv) {
  const norm = normalizeBizTrack(track);
  const matches = (p.lovers || [])
    .filter((j) => !p.links?.[j]?.away)
    .map((j) => ({ j, c: typeof career === "function" ? career(j) : null, lv: typeof lv === "function" ? lv(j) : 0 }))
    .filter((x) => x.c && normalizeBizTrack(x.c.track) === norm);
  const bestLv = matches.length ? Math.max(...matches.map((x) => x.lv)) : -1;
  const ok = matches.length > 0 && bestLv >= reqLv;
  return { ok, track: norm, hasTrack: matches.length > 0, bestLv, count: matches.length };
}

function hasMaxPoliceLover() {
  return (p.lovers || []).some((j) => {
    const l = p.links?.[j];
    const c = typeof career === "function" ? career(j) : null;
    const lvl = typeof lv === "function" ? lv(j) : 0;
    return l && !l.away && l.kind === "lover" && c && /ตำรวจ/.test(c.name || "") && lvl >= 8;
  });
}

function bizUpgradeReqLv(curLvl) {
  return Math.min(8, curLvl * 2);
}

function greyDarkPartnerBestLv() {
  const matches = (p.lovers || [])
    .filter((j) => !p.links?.[j]?.away)
    .map((j) => ({ c: typeof career === "function" ? career(j) : null, lv: typeof lv === "function" ? lv(j) : 0 }))
    .filter((x) => x.c && ["ธุรกิจสีเทา", "ธุรกิจมืด"].includes(normalizeBizTrack(x.c.track)));
  return matches.length ? Math.max(...matches.map((x) => x.lv)) : -1;
}

const RISK_BROKER_TIERS = [
  { name: "1. จ่ายส่วยเคลียร์พื้นที่", desc: "ยื่นซองให้คนคุมพื้นที่ ช่วยปิดตาข้างหนึ่งและกลบข่าวเงียบ", cost: 1500, reqLv: 1, riskDrop: 12, heatDrop: 5 },
  { name: "2. ดีลลับกับรัฐบาล", desc: "วิ่งเต้นผ่านสายในรัฐ ช่วยลบชื่อออกจากบัญชีเฝ้าระวัง", cost: 4000, reqLv: 3, riskDrop: 25, heatDrop: 12 },
  { name: "3. แบล็กเมลผู้มีอำนาจ", desc: "ใช้ข้อมูลลับบีบฝ่ายตรงข้ามให้ถอยและหยุดขุดคุ้ยเรื่องของคุณ", cost: 8500, reqLv: 5, riskDrop: 45, heatDrop: 22 },
  { name: "4. ล้างประวัติระดับสูง", desc: "ดีลลับระดับบิ๊ก เคลียร์แฟ้มข้อมูลและร่องรอยทั้งหมดให้สะอาด", cost: 15000, reqLv: 7, riskDrop: 75, heatDrop: 35 },
];

function riskBrokerModal() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const bestLv = greyDarkPartnerBestLv();
  const statusLine = bestLv >= 0
    ? "คู่สายธุรกิจสีเทา/ธุรกิจมืดสูงสุดของคุณ: +" + bestLv
    : "ยังไม่มีแฟนหรือกิ๊กสายธุรกิจสีเทา/ธุรกิจมืด";
  show(
    "🕶️ นายหน้าเคลียร์ความเสี่ยง",
    '<div class="lifeSummary"><b>บริการลดความเสี่ยงแบบขั้นบันได</b><br>' +
      esc(statusLine) +
      "<br><small>ความเสี่ยงปัจจุบัน: " +
      p.risk +
      "% · ธุรกิจมืด: " +
      (bizState().heat || 0) +
      "%</small></div>" +
      RISK_BROKER_TIERS.map((t, i) => {
        const disabled = bestLv < t.reqLv || p.cash < t.cost || (p.risk <= 0 && (bizState().heat || 0) <= 0);
        return button(
          t.name + " · " + num(t.cost) + " ฿ (เสี่ยง −" + t.riskDrop + "%, มืด −" + t.heatDrop + "% · ต้องมีคู่สีเทา/มืด +" + t.reqLv + ")<small>" + esc(t.desc) + "</small>",
          "buyRiskService(" + i + ")",
          disabled,
          i === 3 ? "gold" : "",
        );
      }).join("") +
      button("ปิด", "modal.close()"),
  );
}

function buyRiskService(idx) {
  if (catchUp()) return render();
  const t = RISK_BROKER_TIERS[idx];
  if (!t || p.done || p.ev === "jail") return;
  if (greyDarkPartnerBestLv() < t.reqLv || p.cash < t.cost) return;
  p.cash -= t.cost;
  p.risk = clamp(p.risk - t.riskDrop);
  const b = bizState();
  b.heat = clamp((b.heat || 0) - t.heatDrop);
  p.note = "🕶️ " + t.name + " (−" + num(t.cost) + " ฿ · ความเสี่ยง −" + t.riskDrop + "%, ธุรกิจมืด −" + t.heatDrop + "%)";
  sound("coin");
  render();
  riskBrokerModal();
}

function bizLevel(bizId) {
  return Math.max(1, bizState().levels?.[bizId] || 1);
}

function bizDailyIncome(biz) {
  return Math.round(biz.income * (1 + (bizLevel(biz.id) - 1) * 0.35));
}

function bizUpgradeCost(biz) {
  return Math.round(biz.price * 0.5 * bizLevel(biz.id));
}

function bizSellValue(biz) {
  return Math.round(biz.price * 0.7 + (bizLevel(biz.id) - 1) * biz.price * 0.35);
}

function bizOwnedTracks() {
  const b = bizState();
  const tracks = [];
  for (const id of b.owned) {
    const biz = bizData().businesses.find((x) => x.id === id);
    if (biz && !tracks.includes(biz.track)) tracks.push(biz.track);
  }
  return tracks;
}

function bizEntry() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const b = bizState();
  const spun = b.rouletteDay === p.day;
  const left = spun ? b.rouletteLeft : 0;
  const resultHtml = spun
    ? '<div class="bizFateResult"><span>ผลการเสี่ยงโชคและพลิกชะตาวันนี้</span><strong>ได้เลข ' +
      left +
      (left === 0
        ? " · วันนี้ไม่มีสิทธิ์ซื้อกิจการ (เข้าชมแผนที่ได้)"
        : " · ได้สิทธิ์เข้ายึดกิจการ " + left + " ครั้ง") +
      "</strong></div>"
    : "";
  const actionHtml = !spun
    ? button("จงเสี่ยงโชคและพลิกชะตา", "spinBizRoulette()", false, "gold")
    : button("เข้าสู่แผนที่เลือกกิจการ", "bizMap()", false, "gold");
  screen(
    "bizFatePage",
    '<h2 class="ribbon">เสี่ยงโชคและพลิกชะตา</h2>' +
      '<div class="bizFateCard">' +
      '<img class="bizFateArt" src="assets/backgrounds/special.webp" alt="">' +
      '<p class="bizFateQuote">“นอกจากเงิน อำนาจ ความฉลาด เจ้ายังต้องมีโชคชะตาถึงจะประสบผลสำเร็จได้”</p>' +
      resultHtml +
      '<div class="bizFateActions">' +
      actionHtml +
      button("กลับไป DM", "render()") +
      "</div>" +
      "</div>",
    "render()",
  );
}

function bizRouletteModal(result = null) {
  const b = bizState();
  const spun = b.rouletteDay === p.day;
  const left = spun ? b.rouletteLeft : 0;
  show(
    "เสี่ยงโชคและพลิกชะตา",
    '<div class="lifeSummary"><b>นอกจากเงิน อำนาจ ความฉลาด เจ้ายังต้องมีโชคชะตาถึงจะประสบผลสำเร็จได้</b><br>' +
    '<small>ต้องมีทั้ง: 1) สิทธิ์เสี่ยงโชค > 0 · 2) เงินถึง · 3) มีแฟนหรือกิ๊กตรงสาย</small></div>' +
    (result !== null
      ? '<div class="restCard"><div>ผลการเสี่ยงโชควันนี้</div><strong>ได้เลข ' + result + (result === 0 ? " (วันนี้ไม่มีสิทธิ์ซื้อกิจการ)" : " · ได้สิทธิ์ " + result + " ครั้ง") + "</strong></div>"
      : spun
        ? '<div class="restCard"><div>สิทธิ์เสี่ยงโชควันนี้</div><strong>เหลือ ' + left + " สิทธิ์</strong></div>"
        : "") +
    (!spun
      ? button("จงเสี่ยงโชคและพลิกชะตา", "spinBizRoulette(true)", false, "gold")
      : button("เข้าสู่แผนที่เลือกกิจการ", "bizMap()", false, "gold")) +
    button("กลับไป DM", "modal.close()"),
  );
}

function maxPartnerLevel() {
  if (!p.lovers?.length) return 0;
  return Math.max(0, ...p.lovers.map((j) => (typeof lv === "function" ? lv(j) : 0)));
}

function bizOfferPayInfo(offer) {
  const offerTrack = normalizeBizTrack(offer.track || "");
  let bestSameLv = -1;
  let bestEnemyLv = -1;
  for (const j of p.lovers || []) {
    if (p.links?.[j]?.away) continue;
    const c = typeof career === "function" ? career(j) : null;
    if (!c) continue;
    const pt = normalizeBizTrack(c.track);
    const lvl = typeof lv === "function" ? lv(j) : 0;
    if (pt === offerTrack) {
      bestSameLv = Math.max(bestSameLv, lvl);
    } else if (typeof trackMatchup === "function" && (trackMatchup(offerTrack, pt) < 0 || trackMatchup(pt, offerTrack) < 0)) {
      bestEnemyLv = Math.max(bestEnemyLv, lvl);
    }
  }
  let mult = 1;
  const tags = [];
  if (bestSameLv >= 0) {
    const sameMult = 2 + bestSameLv * 0.15;
    mult *= sameMult;
    tags.push("เกื้อหนุน +" + Math.round((sameMult - 1) * 100) + "%");
  }
  if (bestEnemyLv >= 0) {
    const enemyMult = Math.max(0.35, 0.75 - bestEnemyLv * 0.05);
    mult *= enemyMult;
    tags.push("ศัตรู " + Math.round(enemyMult * 100) + "%");
  }
  const rate = Math.max(100, Math.round((offer.rate * mult) / 50) * 50);
  const tone = bestEnemyLv >= 0 && bestSameLv < 0 ? "enemy" : bestSameLv >= 0 ? "support" : "";
  return { rate, mult, tag: tags.join(" · "), tone, hasSame: bestSameLv >= 0, hasEnemy: bestEnemyLv >= 0 };
}

function drawBizDM() {
  const b = bizState();
  const offers = (b.offers || []).filter((o) => !b.answers[o.id]);
  const selected = offers.find((o) => o.id === focusedBizOffer);
  const selPay = selected ? bizOfferPayInfo(selected) : null;
  $("scene").dataset.invite = "";
  drawGauge(selected?.risk || 0);
  $("dmAnswer").dataset.kind = selPay?.tone === "enemy" ? "danger" : selPay?.tone === "support" ? "support" : "normal";
  $("receipt").hidden = true;
  $("dmAnswer").hidden = !selected;
  $("dmList").classList?.toggle("picked", !!selected);
  html(
    "dmList",
    offers
      .map((o, i) => {
        const active = selected === o;
        const pay = bizOfferPayInfo(o);
        const clsTone = pay.tone === "enemy" ? "danger bizEnemy" : pay.tone === "support" ? "normal bizSupport" : "normal";
        return (
          '<button class="msg slot' +
          i +
          " dm-" +
          clsTone +
          (active ? " active" : "") +
          '" onclick="selectBizOffer(' +
          o.id +
          ')">' +
          npc(o.npc % 14) +
          "<span><strong>" +
          esc(o.name) +
          "</strong><span>" +
          esc(o.ask) +
          "</span><b>+" +
          num(pay.rate) +
          " บาท" +
          (pay.tag ? "<br>(" + esc(pay.tag) + ")" : "") +
          "</b></span></button>"
        );
      })
      .join(""),
  );
  if (selected) {
    const pay = selPay;
    html(
      "dmAnswer",
      '<div class="dm-title"><span>' +
        esc(selected.name) +
        "</span><br>" +
        esc(selected.ask) +
        '<br><b class="' +
        (pay.tone === "support" ? "bizSupportTxt" : pay.tone === "enemy" ? "bizEnemyTxt" : "") +
        '">+' +
        num(pay.rate) +
        " ฿</b></div><small>ช่องทางแนะนำธุรกิจ · อดทน −" +
        (p.loan ? 20 : 10) +
        " · ความเสี่ยง +" +
        selected.risk +
        "%" +
        (pay.tag ? '<br><span class="' + (pay.tone === "support" ? "bizSupportTxt" : pay.tone === "enemy" ? "bizEnemyTxt" : "") + '">' + esc(pay.tag) + "</span>" : "") +
        "</small><div>" +
        button("ไม่ทำงาน", "answerBizOffer(" + selected.id + ",false)") +
        button("ทำงาน", "answerBizOffer(" + selected.id + ",true)", p.energy <= (p.loan ? 20 : 10)) +
        "</div>",
    );
  } else html("dmAnswer", "");
}

function selectBizOffer(id) {
  if (catchUp()) return render();
  focusedBizOffer = focusedBizOffer === id ? null : id;
  drawBizDM();
}

function answerBizOffer(id, accept) {
  if (catchUp()) return render();
  const b = bizState();
  const offer = (b.offers || []).find((o) => o.id === id);
  const eCost = p.loan ? 20 : 10;
  if (!offer || focusedBizOffer !== id || (accept && p.energy <= eCost)) return;
  b.answers[id] = accept ? "accepted" : "declined";
  if (accept) {
    const pay = bizOfferPayInfo(offer);
    p.cash += pay.rate;
    p.energy -= eCost;
    p.risk = clamp(p.risk + offer.risk);
    p.contacts = (p.contacts || 0) + 1;
    const progGain = offer.track === "ธุรกิจมืด" || offer.track === "ธุรกิจสีเทา" ? 35 : 25;
    b.progress = clamp((b.progress || 0) + progGain);
    if (offer.track === "ธุรกิจมืด" || offer.track === "ธุรกิจสีเทา") b.heat = clamp(b.heat + 6);
    if (offer.track === "ธุรกิจวิชาการ") b.govFavor = clamp(b.govFavor + 4);
    b.paid.push({ day: p.day, id, amount: pay.rate });
    p.note = offer.name + " · +" + num(pay.rate) + " ฿" + (pay.tag ? " (" + pay.tag + ")" : "") + " · ความพร้อมธุรกิจ +" + progGain + "% (รวม " + b.progress + "%)";
    sound("coin");
  } else {
    p.note = "ปฏิเสธคำแนะนำของ" + offer.name;
  }
  focusedBizOffer = null;
  check();
  render();
  if (accept && typeof maybeTriggerBizEvent === "function") maybeTriggerBizEvent("bubble", offer);
}

function spinBizRoulette(stayInModal = false) {
  if (catchUp()) return render();
  const b = bizState();
  if (b.rouletteDay === p.day) return;
  b.rouletteDay = p.day;
  b.rouletteLeft = rand(7); // 0 to 6
  p.note = "เสี่ยงโชคและพลิกชะตาได้เลข " + b.rouletteLeft + (b.rouletteLeft > 0 ? " (" + b.rouletteLeft + " สิทธิ์)" : "");
  render();
  if (stayInModal) bizRouletteModal(b.rouletteLeft);
  else bizEntry();
}

function bizPrice(biz) {
  const b = bizState();
  const disc = b.discounts?.[biz.id] || 0;
  const ofMult = typeof onlyfansPriceMult === "function" ? onlyfansPriceMult() : 1;
  return Math.max(1000, Math.round(biz.price * ofMult * (1 - disc / 100)));
}

function bizMap() {
  const b = bizState();
  const list = bizData().businesses;
  const maxLv = maxPartnerLevel();
  const ownedTracks = bizOwnedTracks();
  const trackLabel = ownedTracks.length
    ? "คุณคือเจ้าตลาด" + ownedTracks.join(" · ")
    : "คุณคือเจ้าตลาด: ยังไม่มีกิจการ (ระบบจะกำหนดสายให้อัตโนมัติเมื่อซื้อ)";

  const ownedCards = b.owned.length
    ? b.owned
        .map((id) => {
          const biz = list.find((x) => x.id === id);
          if (!biz) return "";
          const lvl = bizLevel(biz.id);
          return (
            '<button type="button" class="bizOwnedCard" onclick="bizDetail(\'' +
            biz.id +
            '\')">' +
            '<img src="' +
            esc(biz.img) +
            '" alt=""><span><b>' +
            esc(biz.name) +
            " (Lv." +
            lvl +
            ")</b><small>" +
            esc(biz.track) +
            " · +" +
            num(bizDailyIncome(biz)) +
            " ฿/วัน</small></span></button>"
          );
        })
        .join("")
    : '<div class="bizEmptyNote">ยังไม่มีกิจการในครอบครอง (เลือกซื้อได้สูงสุด ' + MAX_OWNED_BIZ + " กิจการจากแผนที่ด้านล่าง)</div>";

  const ownedSection =
    '<div class="bizSection">' +
    '<div class="bizSectionHead"><strong>กิจการของเรา (' +
    b.owned.length +
    "/" +
    MAX_OWNED_BIZ +
    ")</strong><span>" +
    esc(trackLabel) +
    "</span></div>" +
    '<div class="bizOwnedGrid">' +
    ownedCards +
    "</div>" +
    '<div class="bizHudLine">เงินสด: ' +
    num(p.cash) +
    " ฿ · ธุรกิจมืด: " +
    (b.heat || 0) +
    "% · สิทธิ์วันนี้: " +
    (b.rouletteDay === p.day ? b.rouletteLeft + " ครั้ง" : "ยังไม่เสี่ยงโชค") +
    " · ความพร้อม: " +
    (b.progress || 0) +
    "% · คู่สูงสุด: +" +
    maxLv +
    "</div></div>";

  const mapPins = list
    .map((biz, idx) => {
      const owned = b.owned.includes(biz.id);
      const gp = bizPartnerInfo(biz.track, biz.reqPartnerLv);
      const canBuy = !owned && (b.progress || 0) >= 25 && b.rouletteDay === p.day && b.rouletteLeft > 0 && gp.ok && p.cash >= bizPrice(biz) && b.owned.length < MAX_OWNED_BIZ;
      const cls = owned ? "bizPin owned" : canBuy ? "bizPin ready" : "bizPin locked";
      const colX = idx % 2 === 0 ? 26 : 74;
      const rowY = 10 + Math.floor(idx / 2) * 20;
      return (
        '<button type="button" class="' +
        cls +
        '" style="left:' +
        colX +
        "%;top:" +
        rowY +
        '%" onclick="bizDetail(\'' +
        biz.id +
        '\')">' +
        '<img src="' +
        esc(biz.img) +
        '" alt=""><span><b>' +
        esc(biz.name) +
        "</b><small>" +
        (owned ? "เป็นเจ้าของ Lv." + bizLevel(biz.id) : num(bizPrice(biz)) + " ฿ · " + esc(biz.track) + " +" + biz.reqPartnerLv) +
        "</small></span></button>"
      );
    })
    .join("");

  const pastBanner = typeof onlyfansPastBanner === "function" ? onlyfansPastBanner() : "";
  screen(
    "bizMapPage",
    '<h2 class="ribbon">แผนที่เลือกกิจการ</h2>' +
      pastBanner +
      ownedSection +
      '<div class="bizSectionHead"><strong>แผนที่เลือกกิจการ</strong><span>กดที่กิจการเพื่อดูเงื่อนไข ซื้อ อัปเกรด หรือขาย</span></div>' +
      '<div class="bizMapBoard" style="background-image:url(assets/backgrounds/special.webp)">' +
      mapPins +
      "</div>",
    "render()",
  );
}

function bizDetail(bizId) {
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz) return;
  const owned = b.owned.includes(biz.id);
  const fullSlots = b.owned.length >= MAX_OWNED_BIZ;
  const price = bizPrice(biz);
  const gp = bizPartnerInfo(biz.track, biz.reqPartnerLv);
  const hasSpin = b.rouletteDay === p.day && b.rouletteLeft > 0;
  const progOk = (b.progress || 0) >= 25;
  const canDeal = !owned && !fullSlots && progOk && hasSpin && gp.ok && !p.done && p.ev !== "jail";
  const hasTwoTrackPartners = gp.count >= 2;
  const hasPoliceMax = hasMaxPoliceLover();
  const lvl = bizLevel(biz.id);
  const reqUpLv = bizUpgradeReqLv(lvl);
  const canUpgrade = gp.hasTrack && gp.bestLv >= reqUpLv;
  const curIncome = bizDailyIncome(biz);
  const upCost = bizUpgradeCost(biz);
  const sellVal = bizSellValue(biz);

  show(
    biz.name,
    '<div class="bizCardHead"><img src="' +
      esc(biz.img) +
      '" alt=""><div><b>สาย: ' +
      esc(biz.track) +
      "</b><br>รายได้: +" +
      num(curIncome) +
      " ฿/วัน" +
      (owned ? " (Lv." + lvl + "/5)" : "") +
      "<br>ราคาตลาด: " +
      num(price) +
      " ฿" +
      (b.discounts?.[biz.id] ? " (ลด " + b.discounts[biz.id] + "%)" : "") +
      "<br>เงื่อนไขคู่: แฟน/กิ๊กสาย " +
      esc(biz.track) +
      " เลเวล +" +
      biz.reqPartnerLv +
      (gp.hasTrack ? " (มี " + gp.count + " คน · สูงสุด +" + gp.bestLv + ")" : " (ยังไม่มีคู่สายนี้)") +
      "<br>ความพร้อมซื้อกิจการ: " +
      (b.progress || 0) +
      "% (ต้อง >= 25% จากงาน Bubble)" +
      "<br>สิทธิ์เสี่ยงโชค: " +
      (b.rouletteDay === p.day ? b.rouletteLeft + " ครั้ง" : "ยังไม่เสี่ยงโชค") +
      "</div></div>" +
      (owned
        ? "<p>คุณเป็นเจ้าของกิจการนี้ (Lv." + lvl + "/5 · +" + num(curIncome) + " ฿/วัน)</p>" +
          (lvl < 5
            ? (!canUpgrade ? "<p>⚠ ต้องมีแฟน/กิ๊กสาย " + esc(biz.track) + " ตีบวกอย่างน้อย +" + reqUpLv + " จึงจะอัปเกรดกิจการนี้ได้</p>" : "") +
              button("อัปเกรดเป็น Lv." + (lvl + 1) + " (" + num(upCost) + " ฿ · รายได้ +35% · ต้องมีคู่สาย " + esc(biz.track) + " +" + reqUpLv + ")", "upgradeBiz('" + biz.id + "')", !canUpgrade || p.cash < upCost, "gold")
            : "<p>อัปเกรดถึงระดับสูงสุด (Lv.5) แล้ว</p>") +
          button("ขายกิจการทิ้ง (รับเงินคืน " + num(sellVal) + " ฿)", "sellBiz('" + biz.id + "')")
        : (fullSlots ? "<p>ถือครองครบ " + MAX_OWNED_BIZ + " กิจการแล้ว (ต้องขายกิจการเดิมออกก่อนจึงจะซื้อเพิ่มได้)</p>" : "") +
          (b.rouletteDay !== p.day ? button("จงเสี่ยงโชคและพลิกชะตา", "spinBizRoulette(true)", false, "gold") : "") +
          button("1. ซื้อตรง (" + num(price) + " ฿)", "previewAcquireBiz('" + biz.id + "','direct')", !canDeal || p.cash < price, "gold") +
          button("2. ใช้ดวง / เสี่ยงทายรูเล็ต (ลุ้นลด 50%)", "previewAcquireBiz('" + biz.id + "','roulette')", !canDeal || p.cash < Math.round(price * 0.5)) +
          button("3. บ่อนทำลาย (3,000 ฿ ลดราคา 25% · ต้องมีคู่สาย " + esc(biz.track) + " >= 2 คน)", "previewAcquireBiz('" + biz.id + "','spy')", !hasSpin || fullSlots || owned || !hasTwoTrackPartners || p.cash < 3000) +
          button("4. จ่ายส่วย (" + num(Math.round(price * 0.75)) + " ฿ · ธุรกิจมืด +12 · ต้องมีคู่สาย " + esc(biz.track) + " >= 2 คน)", "previewAcquireBiz('" + biz.id + "','bribe')", !canDeal || !hasTwoTrackPartners || p.cash < Math.round(price * 0.75)) +
          button("5. ใช้ดีลลับรัฐบาล (" + num(Math.round(price * 0.8)) + " ฿ · ต้องรัฐ >= 10% และคู่สาย " + esc(biz.track) + " >= 2 คน)", "previewAcquireBiz('" + biz.id + "','gov')", !canDeal || !hasTwoTrackPartners || b.govFavor < 10 || p.cash < Math.round(price * 0.8)) +
          button("6. เอาตัวเข้าแลก (" + num(Math.round(price * 0.7)) + " ฿ · สวย >= 70, อดทน -20 และคู่สาย " + esc(biz.track) + " >= 2 คน)", "previewAcquireBiz('" + biz.id + "','body')", !hasSpin || fullSlots || owned || !hasTwoTrackPartners || p.beauty < 70 || p.energy <= 20 || p.cash < Math.round(price * 0.7)) +
          button("7. แบล็กเมล์ (" + num(Math.round(price * 0.55)) + " ฿ · ธุรกิจมืด +18 และคู่สาย " + esc(biz.track) + " >= 2 คน)", "previewAcquireBiz('" + biz.id + "','blackmail')", !canDeal || !hasTwoTrackPartners || p.cash < Math.round(price * 0.55)) +
          button("8. ยึดกิจการขั้นเด็ดขาด (เสี่ยง 90–98% · ต้องมีแฟนตำรวจตีบวกสูงสุด +8)", "previewAcquireBiz('" + biz.id + "','takeover')", !hasSpin || fullSlots || owned || !hasPoliceMax)) +
      button("กลับแผนที่", "bizMap()"),
  );
}

function upgradeBiz(bizId) {
  if (catchUp()) return render();
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz || !b.owned.includes(bizId)) return;
  const lvl = bizLevel(bizId);
  const gp = bizPartnerInfo(biz.track, bizUpgradeReqLv(lvl));
  const cost = bizUpgradeCost(biz);
  if (lvl >= 5 || !gp.ok || p.cash < cost) return;
  p.cash -= cost;
  b.levels[bizId] = lvl + 1;
  p.note = "อัปเกรด " + biz.name + " เป็น Lv." + (lvl + 1) + " (+" + num(bizDailyIncome(biz)) + " ฿/วัน)";
  sound("coin");
  render();
  bizDetail(bizId);
}

function sellBiz(bizId) {
  if (catchUp()) return render();
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz || !b.owned.includes(bizId)) return;
  const val = bizSellValue(biz);
  p.cash += val;
  b.owned = b.owned.filter((id) => id !== bizId);
  delete b.levels[bizId];
  p.note = "ขาย " + biz.name + " ได้รับเงิน " + num(val) + " ฿";
  sound("coin");
  render();
  bizMap();
}

function acquireBiz(bizId, method) {
  if (catchUp()) return render();
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz || b.owned.includes(biz.id) || b.owned.length >= MAX_OWNED_BIZ || p.done || p.ev === "jail") return;
  const price = bizPrice(biz);

  if (method === "spy") {
    if (p.cash < 3000 || b.rouletteDay !== p.day || b.rouletteLeft <= 0) return;
    p.cash -= 3000;
    b.rouletteLeft--;
    b.discounts[biz.id] = Math.min(45, (b.discounts[biz.id] || 0) + 25);
    b.heat = clamp(b.heat + 5);
    p.note = "ส่งสปายแทรกซึม " + biz.name + " สำเร็จ (ลดราคา " + b.discounts[biz.id] + "%)";
    render();
    return bizDetail(biz.id);
  }
  if (method === "roulette") {
    if (b.rouletteDay !== p.day) spinBizRoulette();
    if (b.rouletteLeft <= 0) return;
    b.rouletteLeft--;
    const rouletteOdds = Math.min(85, 45 + Math.floor((b.progress || 0) * 0.4));
    if (rand(100) < rouletteOdds) {
      const half = Math.round(price * 0.5);
      if (p.cash < half) return;
      p.cash -= half;
      b.owned.push(biz.id);
      p.note = "รูเล็ตเข้าเป้า! ซื้อ " + biz.name + " ในราคา " + num(half) + " ฿";
      sound("coin");
      if (typeof maybeTriggerBizEvent === "function" && maybeTriggerBizEvent("buy", biz)) {
        render();
        return;
      }
      render();
      return bizMap();
    }
    p.cash = Math.max(0, p.cash - 2000);
    p.note = "พลาดดีลรูเล็ต " + biz.name + " เสียมัดจำ 2,000 ฿";
    render();
    return bizDetail(biz.id);
  }

  if (method === "takeover") {
    if (!hasMaxPoliceLover() || b.rouletteDay !== p.day || b.rouletteLeft <= 0) return;
    b.rouletteLeft--;
    const ownedTracks = bizOwnedTracks();
    let targetRisk = 90 + rand(9); // 90% - 98%
    if (ownedTracks.includes("ธุรกิจสีเทา")) targetRisk -= 10;
    if (ownedTracks.includes("ธุรกิจมืด")) targetRisk -= 10;
    targetRisk = Math.max(90, Math.min(98, targetRisk));
    p.risk = Math.max(90, Math.min(98, Math.max(p.risk, targetRisk)));
    b.heat = clamp((b.heat || 0) + 25);
    b.owned.push(biz.id);
    p.note = "ยึดกิจการ " + biz.name + " สำเร็จ! (ความเสี่ยงพุ่งเป็น " + p.risk + "%)";
    sound("coin");
    check();
    if (typeof maybeTriggerBizEvent === "function" && maybeTriggerBizEvent("buy", biz)) {
      render();
      return;
    }
    render();
    return bizMap();
  }

  const costMap = {
    direct: price,
    bribe: Math.round(price * 0.75),
    gov: Math.round(price * 0.8),
    body: Math.round(price * 0.7),
    blackmail: Math.round(price * 0.55),
  };
  const cost = costMap[method] ?? price;
  if (p.cash < cost || b.rouletteDay !== p.day || b.rouletteLeft <= 0) return;
  p.cash -= cost;
  b.rouletteLeft--;
  if (method === "bribe") b.heat = clamp(b.heat + 12);
  if (method === "gov") { b.govFavor = clamp(b.govFavor - 10); b.heat = clamp(b.heat - 8); }
  if (method === "body") { p.energy = clamp(p.energy - 20); p.risk = clamp(p.risk + 8); }
  if (method === "blackmail") { b.heat = clamp(b.heat + 18); p.risk = clamp(p.risk + 12); }
  b.owned.push(biz.id);
  p.note = "เข้าซื้อ " + biz.name + " สำเร็จ! (+" + num(biz.income) + " ฿/วัน)";
  sound("coin");
  check();
  if (typeof maybeTriggerBizEvent === "function" && maybeTriggerBizEvent("buy", biz)) {
    render();
    return;
  }
  render();
  bizMap();
}

function bizDay(locked) {
  const b = bizState();
  if (locked || !b.owned.length) return;
  let income = 0, heatAdd = 0;
  for (const id of b.owned) {
    const biz = bizData().businesses.find((x) => x.id === id);
    if (!biz) continue;
    income += bizDailyIncome(biz);
    heatAdd += biz.heat || 0;
  }
  p.cash += income;
  b.heat = clamp(b.heat + heatAdd - 2);
  if (income > 0) p.note += (p.note ? " · " : "") + "รายได้กิจการ +" + num(income) + " ฿";
}
