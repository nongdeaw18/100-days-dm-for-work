let bizCatalog = null;
fetch("data/business-data.json").then((r) => r.ok ? r.json() : null).then((d) => { if (d) bizCatalog = d; }).catch(() => {});

const BIZ_FALLBACK = {
  guilds: [
    { id: "academic", name: "สายวิชาการและบริการเฉพาะทาง", desc: "เน้นความน่าเชื่อถือ ฐานลูกค้าระยะยาว และดีลภาครัฐ", minStats: { iq: 55 } },
    { id: "commerce", name: "สายพาณิชย์และการค้าดิจิทัล", desc: "เน้นความเร็ว สภาพคล่อง และการขยายสาขา", minStats: { cash: 20000, contacts: 6 } },
    { id: "underworld", name: "สายทุนใหญ่ อิทธิพล และสีเทา", desc: "เน้นฮุบกิจการ ต่อรองนอกระบบ และแรงปะทะ", minStats: { cash: 15000, riskMin: 25 } }
  ],
  businesses: [
    { id: "online_shop", name: "ร้านขายของออนไลน์", guild: "commerce", price: 12000, income: 1800, reqPartnerLv: 0, heat: 0, x: 14, y: 18, img: "assets/backgrounds/beach.webp" },
    { id: "tutor_hub", name: "สถาบันติวและคอร์สเฉพาะทาง", guild: "academic", price: 18000, income: 2600, reqPartnerLv: 1, heat: 0, x: 62, y: 16, img: "assets/backgrounds/rooms.webp" },
    { id: "cafe_studio", name: "คาเฟ่และสตูดิโอไลฟ์สด", guild: "commerce", price: 28000, income: 3900, reqPartnerLv: 2, heat: 1, x: 22, y: 42, img: "assets/backgrounds/karaoke.webp" },
    { id: "beauty_clinic", name: "คลินิกความงามครบวงจร", guild: "academic", price: 42000, income: 5600, reqPartnerLv: 3, heat: 1, x: 66, y: 40, img: "assets/backgrounds/rooms.webp" },
    { id: "night_lounge", name: "เลานจ์และคลับลับ VIP", guild: "underworld", price: 55000, income: 7800, reqPartnerLv: 4, heat: 5, x: 18, y: 68, img: "assets/backgrounds/special.webp" },
    { id: "logistics_hub", name: "ศูนย์กระจายสินค้าและขนส่ง", guild: "commerce", price: 68000, income: 9200, reqPartnerLv: 4, heat: 2, x: 58, y: 66, img: "assets/backgrounds/beach.webp" },
    { id: "grey_finance", name: "บริษัทสินเชื่อและฟอกทุน", guild: "underworld", price: 90000, income: 13500, reqPartnerLv: 6, heat: 8, x: 40, y: 82, img: "assets/backgrounds/special.webp" },
    { id: "boutique_hotel", name: "โรงแรมบูทีคและรีสอร์ท", guild: "academic", price: 120000, income: 16500, reqPartnerLv: 7, heat: 1, x: 42, y: 26, img: "assets/backgrounds/rooms.webp" }
  ],
  offers: [
    { id: 50001, npc: 7, name: "บาส · ไรเดอร์", ask: "แนะนำงานขายของออนไลน์ กำลังบูม", rate: 1800, risk: 2, guild: "commerce" },
    { id: 50002, npc: 1, "name": "นัท · ติวเตอร์", ask: "ชวนเปิดคลาสสอนพิเศษออนไลน์", rate: 2100, risk: 1, guild: "academic" },
    { id: 50003, npc: 12, name: "มิกซ์ · เน็ตไอดอล", ask: "ดีลรีวิวแบรนด์และปั้นช่องขายของ", rate: 2600, risk: 3, guild: "commerce" },
    { id: 50004, npc: 8, name: "เอ · สายเทา", ask: "แนะนำช่องทางปล่อยสินค้าล็อตพิเศษ", rate: 3800, risk: 9, guild: "underworld" },
    { id: 50005, npc: 0, name: "ภพ · ข้าราชการ", ask: "แนะนำช่องทางยื่นประมูลงานจัดซื้อ", rate: 3100, risk: 2, guild: "academic" },
    { id: 50006, npc: 10, name: "เสือ · อิทธิพล", ask: "ชวนถือหุ้นสายส่งสินค้าด่วนนอกระบบ", rate: 4200, risk: 11, guild: "underworld" }
  ]
};

const bizData = () => bizCatalog || BIZ_FALLBACK;
let focusedBizOffer = null;

function bizState() {
  p.biz ??= {
    active: false,
    guild: "",
    owned: [],
    spies: {},
    discounts: {},
    heat: 0,
    govFavor: 0,
    rouletteDay: 0,
    rouletteLeft: 0,
    date: 0,
    offers: [],
    answers: {},
    paid: [],
  };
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
  p.note = b.active ? "เข้าสู่โหมดทำธุรกิจแล้ว" : "กลับสู่โหมดรับงาน DM แล้ว";
  render();
}

function maxPartnerLevel() {
  if (!p.lovers?.length) return 0;
  return Math.max(0, ...p.lovers.map((j) => (typeof lv === "function" ? lv(j) : 0)));
}

function canCrossGuild(guildId) {
  const b = bizState();
  if (!b.guild || b.guild === guildId) return [true, ""];
  const g = bizData().guilds.find((x) => x.id === guildId);
  if (!g) return [true, ""];
  const m = g.minStats || {};
  if (m.iq && p.iq < m.iq) return [false, "ต้องฉลาด >= " + m.iq];
  if (m.cash && p.cash < m.cash) return [false, "ต้องมีเงินสด " + num(m.cash) + " ฿"];
  if (m.contacts && (p.contacts || 0) < m.contacts) return [false, "ต้องมีคอนเนคชั่น >= " + m.contacts];
  if (m.riskMin && p.risk < m.riskMin && !(typeof hasRoughPartner === "function" && hasRoughPartner())) {
    return [false, "ต้องมีความเสี่ยง >= " + m.riskMin + "% หรือมีคู่สายลุย/อิทธิพล"];
  }
  return [true, ""];
}

function drawBizDM() {
  const b = bizState();
  const offers = (b.offers || []).filter((o) => !b.answers[o.id]);
  const selected = offers.find((o) => o.id === focusedBizOffer);
  $("scene").dataset.invite = "";
  drawGauge(selected?.risk || 0);
  $("dmAnswer").dataset.kind = selected?.guild === "underworld" ? "danger" : "normal";
  $("receipt").hidden = true;
  $("dmAnswer").hidden = !selected;
  $("dmList").classList?.toggle("picked", !!selected);
  html(
    "dmList",
    offers
      .map((o, i) => {
        const active = selected === o;
        return (
          '<button class="msg slot' +
          i +
          " dm-" +
          (o.guild === "underworld" ? "danger" : "normal") +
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
          num(o.rate) +
          " บาท</b></span></button>"
        );
      })
      .join(""),
  );
  if (selected) {
    html(
      "dmAnswer",
      '<div class="dm-title"><span>' +
        esc(selected.name) +
        "</span><br>" +
        esc(selected.ask) +
        " · <b>+" +
        num(selected.rate) +
        " ฿</b></div><small>ช่องทางแนะนำธุรกิจ · อดทน −" +
        (p.loan ? 20 : 10) +
        " · ความเสี่ยง +" +
        selected.risk +
        "%</small><div>" +
        button("ไม่ทำ", "answerBizOffer(" + selected.id + ",false)") +
        button("ทำตามคำแนะนำ", "answerBizOffer(" + selected.id + ",true)", p.energy <= (p.loan ? 20 : 10)) +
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
    p.cash += offer.rate;
    p.energy -= eCost;
    p.risk = clamp(p.risk + offer.risk);
    p.contacts = (p.contacts || 0) + 1;
    if (offer.guild === "underworld") b.heat = clamp(b.heat + 6);
    if (offer.guild === "academic") b.govFavor = clamp(b.govFavor + 4);
    b.paid.push({ day: p.day, id, amount: offer.rate });
    p.note = offer.name + " · รับรายได้ธุรกิจ +" + num(offer.rate) + " ฿";
    sound("coin");
  } else {
    p.note = "ปฏิเสธคำแนะนำของ" + offer.name;
  }
  focusedBizOffer = null;
  check();
  render();
}

function spinBizRoulette() {
  if (catchUp()) return render();
  const b = bizState();
  if (b.rouletteDay === p.day) return;
  b.rouletteDay = p.day;
  b.rouletteLeft = rand(7); // 0 to 6
  p.note = "หมุนรูเล็ตสิทธิ์ดีลธุรกิจได้ " + b.rouletteLeft + " สิทธิ์";
  render();
  bizMap();
}

function bizPrice(biz) {
  const b = bizState();
  const disc = b.discounts?.[biz.id] || 0;
  return Math.max(1000, Math.round(biz.price * (1 - disc / 100)));
}

function bizMap() {
  const b = bizState();
  const list = bizData().businesses;
  const maxLv = maxPartnerLevel();
  const guildObj = bizData().guilds.find((g) => g.id === b.guild);
  const guildHtml = !b.guild
    ? '<div class="bizGuildPick"><strong>เลือกกิลด์ตั้งต้นของคุณ:</strong><div class="row">' +
      bizData().guilds.map((g) => button(g.name, "pickBizGuild('" + g.id + "')", false, "gold")).join("") +
      "</div></div>"
    : '<div class="lifeSummary"><b>กิลด์: ' + esc(guildObj?.name || b.guild) + '</b><br>' +
      'Police Heat: ' + b.heat + '% · สัมพันธ์รัฐ: ' + b.govFavor + '% · คู่สูงสุด: +' + maxLv + '<br>' +
      'สิทธิ์รูเล็ตวันนี้: ' + (b.rouletteDay === p.day ? b.rouletteLeft + ' สิทธิ์' : 'ยังไม่ได้หมุน') +
      (b.rouletteDay !== p.day ? " " + button("หมุนรูเล็ต (0-6)", "spinBizRoulette()", false, "gold") : "") +
      "</div>";

  const mapPins = list
    .map((biz) => {
      const owned = b.owned.includes(biz.id);
      const cls = owned ? "bizPin owned" : maxLv >= biz.reqPartnerLv ? "bizPin ready" : "bizPin locked";
      return (
        '<button type="button" class="' +
        cls +
        '" style="left:' +
        biz.x +
        "%;top:" +
        biz.y +
        '%" onclick="bizDetail(\'' +
        biz.id +
        '\')">' +
        '<img src="' +
        esc(biz.img) +
        '" alt=""><span><b>' +
        esc(biz.name) +
        "</b><small>" +
        (owned ? "เป็นเจ้าของแล้ว" : num(bizPrice(biz)) + " ฿ · คู่ +" + biz.reqPartnerLv) +
        "</small></span></button>"
      );
    })
    .join("");

  show(
    "แผนที่เลือกธุรกิจ",
    guildHtml +
      '<div class="bizMapBoard" style="background-image:url(assets/backgrounds/special.webp)">' +
      mapPins +
      "</div><small>กดที่กิจการบนแผนที่เพื่อดูเงื่อนไขและช่องทางเข้าซื้อ</small>",
  );
}

function pickBizGuild(id) {
  const b = bizState();
  b.guild = id;
  render();
  bizMap();
}

function bizDetail(bizId) {
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz) return;
  const owned = b.owned.includes(biz.id);
  const price = bizPrice(biz);
  const maxLv = maxPartnerLevel();
  const lvOk = maxLv >= biz.reqPartnerLv;
  const [guildOk, guildWhy] = canCrossGuild(biz.guild);
  const guildName = bizData().guilds.find((g) => g.id === biz.guild)?.name || biz.guild;
  const canDeal = !owned && lvOk && guildOk && !p.done && p.ev !== "jail";

  show(
    biz.name,
    '<div class="bizCardHead"><img src="' +
      esc(biz.img) +
      '" alt=""><div><b>' +
      esc(guildName) +
      "</b><br>รายได้: +" +
      num(biz.income) +
      " ฿/วัน<br>ราคาตลาด: " +
      num(price) +
      " ฿" +
      (b.discounts?.[biz.id] ? " (ลด " + b.discounts[biz.id] + "%)" : "") +
      "<br>เงื่อนไขคู่: แฟน/กิ๊ก เลเวล +" +
      biz.reqPartnerLv +
      " (ของคุณ +" +
      maxLv +
      ")" +
      (guildOk ? "" : "<br>ข้ามสาย: " + esc(guildWhy)) +
      "</div></div>" +
      (owned
        ? "<p>คุณเป็นเจ้าของกิจการนี้แล้ว (รับเงินอัตโนมัติทุกวัน +" + num(biz.income) + " ฿/วัน)</p>"
        : button("1. ซื้อตรง (" + num(price) + " ฿)", "acquireBiz('" + biz.id + "','direct')", !canDeal || p.cash < price, "gold") +
          button("2. เสี่ยงทายรูเล็ต (ลุ้นลด 50%)", "acquireBiz('" + biz.id + "','roulette')", !canDeal || (b.rouletteDay === p.day && b.rouletteLeft <= 0) || p.cash < Math.round(price * 0.5)) +
          button("3. ส่งสปาย / บ่อนทำลาย (3,000 ฿ ลดราคา 25%)", "acquireBiz('" + biz.id + "','spy')", !guildOk || owned || p.cash < 3000) +
          button("4. จ่ายส่วย / ดีลสีเทา (" + num(Math.round(price * 0.75)) + " ฿ · Heat +12)", "acquireBiz('" + biz.id + "','bribe')", !canDeal || p.cash < Math.round(price * 0.75)) +
          button("5. ใช้ดีลรัฐบาล / จ้างเจ้าหน้าที่ (" + num(Math.round(price * 0.8)) + " ฿ · ต้องรัฐ >= 10%)", "acquireBiz('" + biz.id + "','gov')", !canDeal || b.govFavor < 10 || p.cash < Math.round(price * 0.8)) +
          button("6. เอาตัวเข้าแลก (" + num(Math.round(price * 0.7)) + " ฿ · สวย >= 70, อดทน -20)", "acquireBiz('" + biz.id + "','body')", !guildOk || owned || p.beauty < 70 || p.energy <= 20 || p.cash < Math.round(price * 0.7)) +
          button("7. แบล็กเมล (" + num(Math.round(price * 0.55)) + " ฿ · Heat +18)", "acquireBiz('" + biz.id + "','blackmail')", !canDeal || p.cash < Math.round(price * 0.55))) +
      button("กลับแผนที่", "bizMap()"),
  );
}

function acquireBiz(bizId, method) {
  if (catchUp()) return render();
  const b = bizState();
  const biz = bizData().businesses.find((x) => x.id === bizId);
  if (!biz || b.owned.includes(biz.id) || p.done || p.ev === "jail") return;
  const price = bizPrice(biz);

  if (method === "spy") {
    if (p.cash < 3000) return;
    p.cash -= 3000;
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
    if (rand(100) < 55) {
      const half = Math.round(price * 0.5);
      if (p.cash < half) return;
      p.cash -= half;
      b.owned.push(biz.id);
      p.note = "รูเล็ตเข้าเป้า! ซื้อ " + biz.name + " ในราคา " + num(half) + " ฿";
      sound("coin");
      render();
      return bizMap();
    }
    p.cash = Math.max(0, p.cash - 2000);
    p.note = "พลาดดีลรูเล็ต " + biz.name + " เสียมัดจำ 2,000 ฿";
    render();
    return bizDetail(biz.id);
  }

  const costMap = {
    direct: price,
    bribe: Math.round(price * 0.75),
    gov: Math.round(price * 0.8),
    body: Math.round(price * 0.7),
    blackmail: Math.round(price * 0.55),
  };
  const cost = costMap[method] ?? price;
  if (p.cash < cost) return;
  p.cash -= cost;
  if (method === "bribe") b.heat = clamp(b.heat + 12);
  if (method === "gov") { b.govFavor = clamp(b.govFavor - 10); b.heat = clamp(b.heat - 8); }
  if (method === "body") { p.energy = clamp(p.energy - 20); p.risk = clamp(p.risk + 8); }
  if (method === "blackmail") { b.heat = clamp(b.heat + 18); p.risk = clamp(p.risk + 12); }
  b.owned.push(biz.id);
  p.note = "เข้าซื้อ " + biz.name + " สำเร็จ! (+" + num(biz.income) + " ฿/วัน)";
  sound("coin");
  check();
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
    income += biz.income;
    heatAdd += biz.heat || 0;
  }
  p.cash += income;
  b.heat = clamp(b.heat + heatAdd - 2);
  if (income > 0) p.note += (p.note ? " · " : "") + "รายได้กิจการ +" + num(income) + " ฿";
}
