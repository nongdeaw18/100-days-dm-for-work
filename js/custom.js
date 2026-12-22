// Custom content, activity popups (Fitness/Surgery), Baccarat, custom mini-games,
// multi-story collision, custom venues/items/helpers/characters, and their Admin Dashboard builders.

function defaultGymPrograms(c = cfg) {
  const g = c?.rules?.gym ?? defaultsDM.gym;
  return [
    { id: "gym_basic", name: "ออกกำลังกายพื้นฐาน", icon: "🏃", price: 0, energy: g, beauty: 0, iq: 0, luck: 0, risk: 0, oncePerDay: true, img: "", enabled: true },
    { id: "gym_pt", name: "เทรนเนอร์ส่วนตัว VIP", icon: "💪", price: 800, energy: Math.max(12, g + 7), beauty: 4, iq: 0, luck: 0, risk: -2, oncePerDay: true, img: "", enabled: true },
  ];
}
function defaultClinicPrograms(c = cfg) {
  const price = c?.rules?.clinic ?? defaultsDM.clinic;
  const bonus = c?.rules?.bonus ?? defaultsDM.bonus;
  return [
    { id: "clinic_basic", name: "ดริปผิว / โบท็อกซ์", icon: "💉", price, beauty: bonus, energy: 0, iq: 0, luck: 0, risk: 0, img: "", enabled: true },
    { id: "clinic_vip", name: "ศัลยกรรมปรับรูปหน้า VIP", icon: "✨", price: Math.max(6000, price * 4), beauty: Math.max(25, bonus * 2.5), energy: -6, iq: 0, luck: 2, risk: 2, img: "", enabled: true },
  ];
}
function defaultCollisionStories(c = cfg) {
  return [
    {
      id: "col_default",
      title: c?.events?.collision?.[1] || "💥 โลกกลมเกินไป",
      bubble: c?.events?.collision?.[2] || "ทำไมมาด้วยกัน?",
      story: "{A} กับ {B} เจอกันโดยบังเอิญกลางร้าน! ทางเลือกสุดท้ายอาจจบเกม",
      img: "",
      bg: "",
      extraRisk: 0,
      enabled: true,
    },
  ];
}
function defaultBaccarat(c = cfg) {
  return {
    enabled: true,
    minBet: 500,
    maxBet: 50000,
    playerMult: 2,
    bankerMult: 1.95,
    tieMult: 8,
    energyCost: 2,
    riskPerPlay: 2,
    img: "",
    bg: "",
    ...(c?.baccarat || {}),
  };
}

function getGymPrograms(c = cfg) {
  return Array.isArray(c?.gymPrograms) && c.gymPrograms.length ? c.gymPrograms : defaultGymPrograms(c);
}
function getClinicPrograms(c = cfg) {
  return Array.isArray(c?.clinicPrograms) && c.clinicPrograms.length ? c.clinicPrograms : defaultClinicPrograms(c);
}
function getCollisionStories(c = cfg) {
  return Array.isArray(c?.collisionStories) && c.collisionStories.length ? c.collisionStories : defaultCollisionStories(c);
}
function activeCollisionStory() {
  const list = getCollisionStories(cfg).filter((s) => s.enabled !== false);
  if (!list.length) return null;
  if (p.collisionStoryKey !== p.day + ":" + (p.collisionStoryId || "")) {
    const picked = list[rand(list.length)];
    p.collisionStoryId = picked.id;
    p.collisionStoryKey = p.day + ":" + picked.id;
  }
  return list.find((s) => s.id === p.collisionStoryId) || list[0];
}
function formatStatTags(obj) {
  const pairs = [
    ["energy", "❤️ อดทน"],
    ["beauty", "✨ สวย"],
    ["iq", "🧠 ฉลาด"],
    ["luck", "🎲 ดวง"],
    ["risk", "⚠ เสี่ยง"],
    ["charges", "🛡 กันเตือน"],
    ["protection", "🛡 ถุงยาง"],
  ];
  return pairs
    .filter(([k]) => Number(obj?.[k] || 0) !== 0)
    .map(([k, lbl]) => {
      const v = Number(obj[k]);
      return lbl + " " + (v > 0 ? "+" : "") + v + (k === "risk" ? "%" : "");
    })
    .join(" · ");
}
function applyStatDelta(obj) {
  if (obj.energy) p.energy = clamp(p.energy + Number(obj.energy));
  if (obj.beauty) p.beauty = clamp(p.beauty + Number(obj.beauty));
  if (obj.iq) p.iq = clamp(p.iq + Number(obj.iq));
  if (obj.luck) p.luck = clamp(p.luck + Number(obj.luck));
  if (obj.risk) p.risk = clamp(p.risk + Number(obj.risk));
  if (obj.charges) p.charges = (p.charges || 0) + Number(obj.charges);
  if (obj.protection) p.protection = (p.protection || 0) + Number(obj.protection);
}

// ===== 1. FITNESS & SURGERY POPUPS =====
function openFitnessModal() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const media = cfg.activityMedia || {};
  const list = getGymPrograms(cfg).filter((x) => x.enabled !== false);
  const bgStyle = media.gymBg
    ? ' style="background-image:linear-gradient(rgba(10,18,34,.58),rgba(10,18,34,.84)),url(' + esc(media.gymBg) + ')"'
    : "";
  const cards = list
    .map((g, idx) => {
      const locked = (g.oncePerDay && p.trained) || p.cash < Number(g.price || 0);
      const stats = formatStatTags(g) || "เสริมพลังกาย";
      return (
        '<div class="actCard">' +
        (g.img ? '<img class="actThumb" src="' + esc(g.img) + '" alt="">' : '<div class="actIcon">' + esc(g.icon || "🏋️") + "</div>") +
        '<div class="actInfo"><strong>' +
        esc(g.name) +
        "</strong><small>" +
        esc(stats) +
        (g.oncePerDay ? " · วันละ 1 ครั้ง" : "") +
        "</small></div>" +
        button(Number(g.price || 0) > 0 ? num(g.price) + " ฿" : "ฟรี", "runGymProgram(" + idx + ")", locked, "gold") +
        "</div>"
      );
    })
    .join("");
  show(
    "🏋️ ฟิตเนสและออกกำลังกาย",
    '<div class="activityBanner gymBanner"' +
      bgStyle +
      ">" +
      (media.gymImg ? '<img class="bannerArt" src="' + esc(media.gymImg) + '" alt="">' : "") +
      '<div class="bannerMeta"><strong>❤️ อดทน ' +
      p.energy +
      " · ✨ สวย " +
      p.beauty +
      "</strong><small>💰 เงินสด " +
      num(p.cash) +
      " ฿ • " +
      (p.trained ? "✅ วันนี้ฝึกฟิตเนสแล้ว" : "พร้อมฝึกฟิตเนส") +
      "</small></div></div>" +
      '<div class="actList">' +
      (cards || "<small>ยังไม่มีคอร์สฟิตเนสที่เปิดใช้งาน</small>") +
      "</div>"
  );
}
function runGymProgram(idx) {
  if (catchUp()) return render();
  const list = getGymPrograms(cfg).filter((x) => x.enabled !== false);
  const g = list[idx];
  if (!g || p.done || p.ev === "jail") return;
  const cost = Number(g.price || 0);
  if ((g.oncePerDay && p.trained) || p.cash < cost) return;
  p.cash -= cost;
  applyStatDelta(g);
  if (g.oncePerDay) p.trained = true;
  p.note = (g.icon || "🏋️") + " " + g.name + (cost ? " −" + num(cost) + " ฿" : "") + (formatStatTags(g) ? " · " + formatStatTags(g) : "");
  sound("coin");
  check();
  render();
  if (!p.done) openFitnessModal();
}

function openClinicModal() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const media = cfg.activityMedia || {};
  const list = getClinicPrograms(cfg).filter((x) => x.enabled !== false);
  const bgStyle = media.clinicBg
    ? ' style="background-image:linear-gradient(rgba(18,12,34,.58),rgba(18,12,34,.84)),url(' + esc(media.clinicBg) + ')"'
    : "";
  const cards = list
    .map((g, idx) => {
      const cost = Number(g.price || 0);
      const locked = p.cash < cost;
      const stats = formatStatTags(g) || "เสริมความงาม";
      return (
        '<div class="actCard">' +
        (g.img ? '<img class="actThumb" src="' + esc(g.img) + '" alt="">' : '<div class="actIcon">' + esc(g.icon || "🏥") + "</div>") +
        '<div class="actInfo"><strong>' +
        esc(g.name) +
        "</strong><small>" +
        esc(stats) +
        "</small></div>" +
        button(cost > 0 ? num(cost) + " ฿" : "ฟรี", "runClinicProgram(" + idx + ")", locked, "gold") +
        "</div>"
      );
    })
    .join("");
  show(
    "🏥 คลินิกศัลยกรรมและความงาม",
    '<div class="activityBanner clinicBanner"' +
      bgStyle +
      ">" +
      (media.clinicImg ? '<img class="bannerArt" src="' + esc(media.clinicImg) + '" alt="">' : "") +
      '<div class="bannerMeta"><strong>✨ สวย ' +
      p.beauty +
      " · ❤️ อดทน " +
      p.energy +
      "</strong><small>💰 เงินสด " +
      num(p.cash) +
      " ฿ • ⚠ เสี่ยง " +
      p.risk +
      "%</small></div></div>" +
      '<div class="actList">' +
      (cards || "<small>ยังไม่มีคอร์สศัลยกรรมที่เปิดใช้งาน</small>") +
      "</div>"
  );
}
function runClinicProgram(idx) {
  if (catchUp()) return render();
  const list = getClinicPrograms(cfg).filter((x) => x.enabled !== false);
  const g = list[idx];
  if (!g || p.done || p.ev === "jail") return;
  const cost = Number(g.price || 0);
  if (p.cash < cost) return;
  p.cash -= cost;
  applyStatDelta(g);
  p.note = (g.icon || "🏥") + " " + g.name + (cost ? " −" + num(cost) + " ฿" : "") + (formatStatTags(g) ? " · " + formatStatTags(g) : "");
  sound("coin");
  check();
  render();
  if (!p.done) openClinicModal();
}

// ===== 2. MINIGAME HUB, BACCARAT & CUSTOM MINIGAMES =====
let _bacBet = 1000, _bacLast = null;
function openMinigameHub() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const bac = defaultBaccarat(cfg);
  const customs = (cfg.customMinigames || []).filter((m) => m.enabled !== false);
  const lottoMedia = cfg.minigameMedia || {};
  let cards = "";
  if (cfg.events.lotto?.[0]) {
    cards +=
      '<div class="actCard">' +
      (lottoMedia.lottoImg ? '<img class="actThumb" src="' + esc(lottoMedia.lottoImg) + '" alt="">' : '<div class="actIcon">🎟️</div>') +
      '<div class="actInfo"><strong>หวยลุ้นโชค</strong><small>' +
      (p.ticket ? "ซื้อสลากวันนี้แล้ว" : "ลุ้นรางวัลสูงสุด ×" + Math.max(...cfg.lottery.map((a) => a[1]))) +
      "</small></div>" +
      button("เล่นหวย", "lotto()", p.ticket, "gold") +
      "</div>";
  }
  if (bac.enabled) {
    cards +=
      '<div class="actCard">' +
      (bac.img ? '<img class="actThumb" src="' + esc(bac.img) + '" alt="">' : '<div class="actIcon">🃏</div>') +
      '<div class="actInfo"><strong>บาคาร่า (Baccarat)</strong><small>เดิมพัน ' +
      num(bac.minBet) +
      "–" +
      num(bac.maxBet) +
      " ฿ · ผู้เล่น ×" +
      bac.playerMult +
      " · เจ้ามือ ×" +
      bac.bankerMult +
      " · เสมอ ×" +
      bac.tieMult +
      "</small></div>" +
      button("เล่นบาคาร่า", "openBaccarat()", false, "gold") +
      "</div>";
  }
  customs.forEach((m, idx) => {
    cards +=
      '<div class="actCard">' +
      (m.img ? '<img class="actThumb" src="' + esc(m.img) + '" alt="">' : '<div class="actIcon">' + esc(m.icon || "🎮") + "</div>") +
      '<div class="actInfo"><strong>' +
      esc(m.name) +
      "</strong><small>" +
      esc(m.desc || ("ค่าเล่น " + num(m.cost) + " ฿ · โอกาสชนะ " + m.winChance + "% · ชนะ ×" + m.winMult)) +
      "</small></div>" +
      button("เปิดเกม", "openCustomMinigame('" + esc(m.id) + "')", false, "gold") +
      "</div>";
  });
  show(
    "🎮 โซนมินิเกม",
    '<div class="meet">💰 เงินสด ' +
      num(p.cash) +
      " ฿ · 🎲 ดวง " +
      p.luck +
      " · ❤️ อดทน " +
      p.energy +
      "</div>" +
      '<div class="actList">' +
      (cards || "<small>ยังไม่มีมินิเกมที่เปิดใช้งาน</small>") +
      "</div>"
  );
}

function drawCardObj() {
  const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const suits = ["♠", "♥", "♦", "♣"];
  const ri = rand(13), si = rand(4);
  const val = ri === 0 ? 1 : ri >= 9 ? 0 : ri + 1;
  return { rank: ranks[ri], suit: suits[si], red: si === 1 || si === 2, val };
}
function bacScore(cards) {
  return cards.reduce((s, c) => s + c.val, 0) % 10;
}
function renderPlayingCard(c) {
  return '<span class="playCard' + (c.red ? " red" : "") + '"><b>' + c.rank + "</b><i>" + c.suit + "</i></span>";
}
function setBacBet(v) {
  const bac = defaultBaccarat(cfg);
  _bacBet = Math.max(bac.minBet, Math.min(bac.maxBet, Math.floor(Number(v) || bac.minBet)));
  openBaccarat();
}
function openBaccarat() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const bac = defaultBaccarat(cfg);
  if (!bac.enabled) return gameNotice("มินิเกมบาคาร่าถูกปิดอยู่");
  _bacBet = Math.max(bac.minBet, Math.min(bac.maxBet, _bacBet || bac.minBet));
  const bgStyle = bac.bg
    ? ' style="background-image:linear-gradient(rgba(6,28,20,.65),rgba(6,18,16,.88)),url(' + esc(bac.bg) + ')"'
    : "";
  const chips = [...new Set([bac.minBet, Math.min(bac.maxBet, bac.minBet * 2), Math.min(bac.maxBet, bac.minBet * 5), Math.min(bac.maxBet, bac.minBet * 10), bac.maxBet])]
    .filter((v) => v >= bac.minBet && v <= bac.maxBet)
    .slice(0, 5);
  const tableHtml = _bacLast
    ? '<div class="bacHands">' +
      '<div class="bacSide"><b>🔵 ผู้เล่น (' + _bacLast.pScore + ')</b><div class="cardRow">' + _bacLast.pCards.map(renderPlayingCard).join("") + "</div></div>" +
      '<div class="bacSide"><b>🔴 เจ้ามือ (' + _bacLast.bScore + ')</b><div class="cardRow">' + _bacLast.bCards.map(renderPlayingCard).join("") + "</div></div>" +
      "</div>" +
      '<div class="bacOutcome ' + (_bacLast.won ? "win" : "lose") + '">' + esc(_bacLast.msg) + "</div>"
    : '<div class="bacPlaceholder">' + (bac.img ? '<img class="bannerArt" src="' + esc(bac.img) + '" alt="">' : "🃏") + "<p>เลือกฝั่งและยอดเดิมพันเพื่อแจกไพ่</p></div>";
  const cantPlay = p.cash < _bacBet || p.energy <= bac.energyCost;
  show(
    "🃏 บาคาร่า (Baccarat)",
    '<div class="bacTable"' +
      bgStyle +
      ">" +
      '<div class="bacStatus">💰 ' + num(p.cash) + " ฿ · ❤️ อดทน " + p.energy + " · 🎲 ดวง " + p.luck + "</div>" +
      tableHtml +
      "</div>" +
      '<div class="chipRow">' +
      chips.map((v) => button(num(v) + " ฿", "setBacBet(" + v + ")", false, _bacBet === v ? "gold" : "")).join("") +
      "</div>" +
      '<label class="row">ยอดเดิมพัน (' + num(bac.minBet) + "–" + num(bac.maxBet) + ' ฿)<input type="number" min="' + bac.minBet + '" max="' + bac.maxBet + '" value="' + _bacBet + '" onchange="setBacBet(this.value)"></label>' +
      '<div class="bacActions">' +
      button("🔵 ผู้เล่น<small>×" + bac.playerMult + "</small>", "playBaccarat('player')", cantPlay, "bacBlue") +
      button("🟢 เสมอ<small>×" + bac.tieMult + "</small>", "playBaccarat('tie')", cantPlay, "bacGreen") +
      button("🔴 เจ้ามือ<small>×" + bac.bankerMult + "</small>", "playBaccarat('banker')", cantPlay, "bacRed") +
      "</div>" +
      '<small>ใช้ ❤️ อดทน ' + bac.energyCost + " · ⚠ เสี่ยง +" + bac.riskPerPlay + "% ต่อรอบ</small>" +
      button("‹ กลับโซนมินิเกม", "openMinigameHub()")
  );
}
function playBaccarat(pick) {
  if (catchUp()) return render();
  const bac = defaultBaccarat(cfg);
  if (!bac.enabled || p.done || p.ev === "jail") return;
  const bet = Math.max(bac.minBet, Math.min(bac.maxBet, _bacBet));
  if (p.cash < bet || p.energy <= bac.energyCost) return;
  p.cash -= bet;
  p.energy = clamp(p.energy - Number(bac.energyCost || 0));
  p.risk = clamp(p.risk + Number(bac.riskPerPlay || 0));
  const pCards = [drawCardObj(), drawCardObj()];
  const bCards = [drawCardObj(), drawCardObj()];
  let pScore = bacScore(pCards), bScore = bacScore(bCards);
  if (pScore < 8 && bScore < 8) {
    let pThird = null;
    if (pScore <= 5) {
      pThird = drawCardObj();
      pCards.push(pThird);
      pScore = bacScore(pCards);
    }
    if (pThird === null) {
      if (bScore <= 5) {
        bCards.push(drawCardObj());
        bScore = bacScore(bCards);
      }
    } else {
      const v = pThird.val;
      const drawB =
        bScore <= 2 ||
        (bScore === 3 && v !== 8) ||
        (bScore === 4 && v >= 2 && v <= 7) ||
        (bScore === 5 && v >= 4 && v <= 7) ||
        (bScore === 6 && (v === 6 || v === 7));
      if (drawB) {
        bCards.push(drawCardObj());
        bScore = bacScore(bCards);
      }
    }
  }
  const winner = pScore > bScore ? "player" : bScore > pScore ? "banker" : "tie";
  let payout = 0, won = false;
  if (pick === winner) {
    const mult = pick === "player" ? bac.playerMult : pick === "banker" ? bac.bankerMult : bac.tieMult;
    payout = Math.round(bet * mult);
    p.cash += payout;
    p.luck = clamp(p.luck + 1);
    won = true;
  } else if (winner === "tie" && pick !== "tie") {
    payout = bet;
    p.cash += bet;
  }
  const sideLabel = { player: "ผู้เล่น", banker: "เจ้ามือ", tie: "เสมอ" };
  const msg = won
    ? "🎉 ชนะ! ออก" + sideLabel[winner] + " รับ +" + num(payout) + " ฿ (กำไร " + num(payout - bet) + " ฿)"
    : winner === "tie" && pick !== "tie"
      ? "🤝 ออกเสมอ! คืนทุน " + num(bet) + " ฿"
      : "💸 แพ้! ออก" + sideLabel[winner] + " เสีย −" + num(bet) + " ฿";
  _bacLast = { pCards, bCards, pScore, bScore, winner, won, msg };
  p.note = "🃏 บาคาร่า · " + msg;
  sound(won ? "lottery" : "alert");
  check();
  render();
  if (!p.done && p.ev !== "jail") openBaccarat();
}

let _customMgResult = {};
function openCustomMinigame(id) {
  if (catchUp()) return render();
  const m = (cfg.customMinigames || []).find((x) => x.id === id && x.enabled !== false);
  if (!m || p.done || p.ev === "jail") return;
  const bgStyle = m.bg
    ? ' style="background-image:linear-gradient(rgba(14,12,30,.62),rgba(14,12,30,.88)),url(' + esc(m.bg) + ')"'
    : "";
  const cost = Number(m.cost || 0);
  const res = _customMgResult[id];
  const winStats = formatStatTags({ energy: m.winEnergy, beauty: m.winBeauty, iq: m.winIq, luck: m.winLuck, risk: m.winRisk });
  const loseStats = formatStatTags({ energy: m.loseEnergy, risk: m.loseRisk });
  show(
    (m.icon || "🎮") + " " + m.name,
    '<div class="activityBanner"' +
      bgStyle +
      ">" +
      (m.img ? '<img class="bannerArt" src="' + esc(m.img) + '" alt="">' : '<div class="actIcon lg">' + esc(m.icon || "🎮") + "</div>") +
      '<div class="bannerMeta"><strong>' + esc(m.name) + "</strong><small>" + esc(m.desc || "") + "</small></div></div>" +
      '<div class="meet">💰 เงินสด ' + num(p.cash) + " ฿ · ค่าเล่น " + (cost ? num(cost) + " ฿" : "ฟรี") + "<br>" +
      "🎯 โอกาสชนะ " + Number(m.winChance || 0) + "% · รางวัลเงิน ×" + Number(m.winMult || 0) +
      (winStats ? "<br>🏆 ชนะ: " + esc(winStats) : "") +
      (loseStats ? "<br>💥 แพ้: " + esc(loseStats) : "") +
      "</div>" +
      (res ? '<div class="bacOutcome ' + (res.won ? "win" : "lose") + '">' + esc(res.msg) + "</div>" : "") +
      button("🎲 เล่นเลย" + (cost ? " · " + num(cost) + " ฿" : ""), "playCustomMinigame('" + esc(id) + "')", p.cash < cost, "gold") +
      button("‹ กลับโซนมินิเกม", "openMinigameHub()")
  );
}
function playCustomMinigame(id) {
  if (catchUp()) return render();
  const m = (cfg.customMinigames || []).find((x) => x.id === id && x.enabled !== false);
  if (!m || p.done || p.ev === "jail") return;
  const cost = Number(m.cost || 0);
  if (p.cash < cost) return;
  p.cash -= cost;
  const chance = Math.max(0, Math.min(100, Number(m.winChance || 0)));
  const won = Math.random() * 100 < chance;
  let msg = "";
  if (won) {
    const prize = Math.round(cost * Number(m.winMult || 0));
    p.cash += prize;
    applyStatDelta({ energy: m.winEnergy, beauty: m.winBeauty, iq: m.winIq, luck: m.winLuck, risk: m.winRisk });
    msg = "🎉 ชนะ " + m.name + "!" + (prize ? " รับ +" + num(prize) + " ฿" : "");
  } else {
    applyStatDelta({ energy: m.loseEnergy, risk: m.loseRisk });
    msg = "😅 พลาดโอกาสใน " + m.name + (cost ? " เสีย −" + num(cost) + " ฿" : "");
  }
  _customMgResult[id] = { won, msg };
  p.note = (m.icon || "🎮") + " " + msg;
  sound(won ? "lottery" : "alert");
  check();
  render();
  if (!p.done && p.ev !== "jail") openCustomMinigame(id);
}

// ===== 3. CUSTOM ITEMS (OUTFITS/ACCESSORIES), HELPERS & CHARACTERS =====
function equipCustomItem(id, tab = 0) {
  if (p.done) return;
  const item = (cfg.customItems || []).find((x) => x.id === id && x.enabled !== false);
  if (!item) return;
  p.customOwned ??= [];
  const owned = p.customOwned.includes(id);
  if (!owned) {
    const price = Number(item.price || 0);
    if (p.cash < price) return;
    p.cash -= price;
    p.customOwned.push(id);
    applyStatDelta(item);
    p.note = "🛍 ซื้อ " + item.name + (formatStatTags(item) ? " · " + formatStatTags(item) : "");
    if (item.sound) playCustomSound(item.sound);
    else sound("coin");
  }
  if (item.kind === "dress") {
    p.customDress = p.customDress === id && owned ? "" : id;
  } else {
    p.customAcc = p.customAcc === id && owned ? "" : id;
  }
  check();
  render();
  shop(tab, item.kind === "acc" ? 1 : 0);
}
function buyCustomHelper(id) {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const h = (cfg.customHelpers || []).find((x) => x.id === id && x.enabled !== false);
  if (!h) return;
  p.usedHelpers ??= [];
  if (!h.repeatable && p.usedHelpers.includes(id)) return;
  const price = Number(h.price || 0);
  if (p.cash < price) return;
  p.cash -= price;
  if (!h.repeatable) p.usedHelpers.push(id);
  applyStatDelta(h);
  p.note = "🛡 ใช้ " + h.name + (formatStatTags(h) ? " · " + formatStatTags(h) : "");
  sound("coin");
  check();
  render();
  if (!p.done) helpers();
}
function selectCustomChar(id) {
  if (!draftLook) return;
  draftLook.customChar = id || "";
  if (id) {
    const ch = (cfg.customChars || []).find((x) => x.id === id);
    if (ch && ch.img) {
      const m = $("model");
      const preview = $("customCharPreview");
      if (preview) {
        preview.src = ch.img;
        preview.hidden = false;
      }
      if (m) m.hidden = true;
    }
  } else {
    const m = $("model");
    const preview = $("customCharPreview");
    if (preview) preview.hidden = true;
    if (m) {
      m.hidden = false;
      paint(m, 8, false, draftLook);
    }
  }
  view.querySelectorAll(".styles.customChar button").forEach((b) => {
    b.classList.toggle("on", (b.dataset.cid || "") === (id || ""));
  });
}

// ===== 4. COMPRESSED IMAGE UPLOADER FOR DASHBOARD =====
function uploadMedia(input, path, maxKB = 250) {
  const file = input.files?.[0];
  if (!file) return;
  const finishSave = (dataUrl) => {
    const parts = path.split("."), k = parts.pop();
    let o = draft;
    for (const x of parts) {
      if (o[x] == null) o[x] = /^\d+$/.test(x) ? [] : {};
      o = o[x];
    }
    o[k] = dataUrl;
    const top = modal.scrollTop;
    dash(page);
    modal.scrollTop = top;
  };
  if (file.type.startsWith("image/") && file.type !== "image/gif" && file.size > maxKB * 1024) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 760;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(img.width * scale));
      cv.height = Math.max(1, Math.round(img.height * scale));
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      let out = cv.toDataURL("image/webp", 0.78);
      if (out.length > maxKB * 1400) out = cv.toDataURL("image/jpeg", 0.68);
      finishSave(out);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      input.value = "";
      gameNotice("อ่านไฟล์รูปไม่สำเร็จ");
    };
    img.src = url;
    return;
  }
  if (file.size > maxKB * 1024) {
    input.value = "";
    return gameNotice("ไฟล์ต้องไม่เกิน " + maxKB + " KB");
  }
  const reader = new FileReader();
  reader.onload = () => finishSave(reader.result);
  reader.readAsDataURL(file);
}

function imgField(label, path, val, maxKB = 260) {
  return (
    field(label, path, val || "") +
    (val ? '<img class="dashPreview" src="' + esc(val) + '" alt="">' : "") +
    '<input type="file" accept="image/*" onchange="uploadMedia(this,\'' + path + "'," + maxKB + ')">'
  );
}

// ===== 5. ADMIN DASHBOARD BUILDERS FOR EVERY MODE =====
function venuesAdmin(d, f, box) {
  d.places ??= ["ใต้ต้นมะพร้าว", "ร้านคาราโอเกะ", "ร้านเหล้าต่างจังหวัด", "ร้านกินดื่มในเมือง", "สปา", "เลานจ์ไฮโซ", "โรงแรม VVIP"];
  d.venuePay ??= [...dailyPay];
  d.venueFare ??= [150, 350, 500, 650, 800, 950, 1100];
  d.venueMedia ??= {};
  d.customVenues ??= [];
  const header = box(
    "🌴 จัดการสถานที่ทำงาน",
    "<small>แก้ไขสถานที่เดิม 7 แห่ง หรือเพิ่มสถานที่ใหม่พร้อมรูปการ์ด พื้นหลังฉาก ค่าประจำร้าน และเงื่อนไขปลดล็อก</small>" +
      button("＋ เพิ่มสถานที่ใหม่", "addCustomVenue()", false, "gold")
  );
  const baseCards = d.places
    .slice(0, 7)
    .map((name, j) => {
      d.venueMedia[j] ??= {};
      const m = d.venueMedia[j];
      return box(
        "ระดับ " + (j + 1) + " · " + name,
        f("ชื่อสถานที่", "places." + j, name) +
          f("ค่าประจำร้าน/วัน (฿)", "venuePay." + j, d.venuePay[j] ?? dailyPay[j]) +
          f("ค่าเดินทางพื้นฐาน (฿)", "venueFare." + j, d.venueFare[j] ?? (j === 0 ? 150 : 200 + j * 150)) +
          imgField("รูปการ์ดสถานที่ (URL/อัปโหลด)", "venueMedia." + j + ".img", m.img) +
          imgField("รูปพื้นหลังฉาก (URL/อัปโหลด)", "venueMedia." + j + ".bg", m.bg)
      );
    })
    .join("");
  const customCards = d.customVenues
    .map((v, j) => {
      const pfx = "customVenues." + j + ".";
      return box(
        "ระดับ " + (8 + j) + " (เพิ่มเอง) · " + v.name,
        button("🗑 ลบสถานที่", "deleteCustomVenue(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", v.enabled !== false) +
          f("ชื่อสถานที่", pfx + "name", v.name) +
          f("ค่าประจำร้าน/วัน (฿)", pfx + "pay", v.pay) +
          f("ค่าเดินทาง (฿)", pfx + "fare", v.fare) +
          f("สวยขั้นต่ำ", pfx + "reqBeauty", v.reqBeauty) +
          f("ฉลาดขั้นต่ำ", pfx + "reqIq", v.reqIq) +
          f("อดทนขั้นต่ำ", pfx + "reqEnergy", v.reqEnergy) +
          f("เงินขั้นต่ำ (฿)", pfx + "reqCash", v.reqCash) +
          f("คลาสขั้นต่ำ (1–5)", pfx + "reqTier", v.reqTier) +
          imgField("รูปการ์ดสถานที่ (URL/อัปโหลด)", pfx + "img", v.img) +
          imgField("รูปพื้นหลังฉาก (URL/อัปโหลด)", pfx + "bg", v.bg)
      );
    })
    .join("");
  return header + baseCards + customCards;
}
function addCustomVenue() {
  draft.customVenues ??= [];
  draft.customVenues.push({
    id: "venue_" + Date.now(),
    name: "สถานที่ใหม่ " + (draft.customVenues.length + 1),
    pay: 8500,
    fare: 1200,
    reqBeauty: 70,
    reqIq: 50,
    reqEnergy: 40,
    reqCash: 5000,
    reqTier: 2,
    img: "",
    bg: "",
    enabled: true,
  });
  dash(10);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteCustomVenue(j) {
  const v = draft.customVenues?.[j];
  if (!v || !(await gameConfirm('ลบสถานที่ “' + v.name + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.customVenues.splice(j, 1);
  dash(10);
  modal.scrollTop = top;
}

function itemsAdmin(d, f, box) {
  d.itemMedia ??= {};
  d.customItems ??= [];
  const header = box(
    "👗 เสื้อผ้าและเครื่องประดับ",
    "<small>แก้ไขรูป/ราคา/เสียงของไอเทมเดิม หรือเพิ่มชุดแฟชั่นและเครื่องประดับใหม่พร้อมค่าสถานะ</small>" +
      '<div class="evActions">' +
      button("＋ เพิ่มชุดแฟชั่น", "addCustomItem('dress')", false, "gold") +
      button("＋ เพิ่มเครื่องประดับ", "addCustomItem('acc')", false, "gold") +
      "</div>"
  );
  const customCards = d.customItems
    .map((it, j) => {
      const pfx = "customItems." + j + ".";
      return box(
        (it.kind === "acc" ? "💍 เครื่องประดับ" : "👗 ชุดแฟชั่น") + " · " + it.name,
        button("🗑 ลบรายการ", "deleteCustomItem(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", it.enabled !== false) +
          '<label class="row">ประเภท<select data-field="' + pfx + 'kind"><option value="dress" ' + (it.kind !== "acc" ? "selected" : "") + '>ชุดแฟชั่น</option><option value="acc" ' + (it.kind === "acc" ? "selected" : "") + ">เครื่องประดับ</option></select></label>" +
          f("ชื่อ", pfx + "name", it.name) +
          f("คำอธิบาย", pfx + "desc", it.desc || "") +
          f("ราคา (฿)", pfx + "price", it.price) +
          f("✨ สวย +/-", pfx + "beauty", it.beauty || 0) +
          f("❤️ อดทน +/-", pfx + "energy", it.energy || 0) +
          f("🧠 ฉลาด +/-", pfx + "iq", it.iq || 0) +
          f("🎲 ดวง +/-", pfx + "luck", it.luck || 0) +
          f("⚠ เสี่ยง +/-", pfx + "risk", it.risk || 0) +
          imgField("รูปสินค้า (URL/อัปโหลด)", pfx + "img", it.img) +
          (it.kind !== "acc" ? imgField("รูปตัวละครเมื่อสวมชุดนี้ (ไม่บังคับ)", pfx + "charImg", it.charImg) : "") +
          f("เสียงตอนซื้อ (URL/Data)", pfx + "sound", it.sound || "") +
          '<input type="file" accept="audio/*" onchange="uploadMedia(this,\'' + pfx + "sound',250)\">"
      );
    })
    .join("");
  const baseCards = d.items
    .map((s, j) => {
      d.itemMedia[j] ??= {};
      const m = d.itemMedia[j];
      return box(
        (j < 6 ? "👗 " : "💍 ") + s,
        f("ชื่อ", "items." + j, s) +
          f("ราคา (฿)", "prices." + j, d.prices[j]) +
          imgField("รูปสินค้า (URL/อัปโหลด)", "itemMedia." + j + ".img", m.img) +
          (j < 6 ? imgField("รูปตัวละครเมื่อสวมชุดนี้ (ไม่บังคับ)", "itemMedia." + j + ".charImg", m.charImg) : "") +
          f("เสียงตอนซื้อ (URL/Data)", "itemMedia." + j + ".sound", m.sound || "") +
          '<input type="file" accept="audio/*" onchange="uploadMedia(this,\'itemMedia.' + j + ".sound',250)\">"
      );
    })
    .join("");
  return header + customCards + baseCards;
}
function addCustomItem(kind = "dress") {
  draft.customItems ??= [];
  draft.customItems.push({
    id: "item_" + Date.now(),
    kind,
    name: kind === "acc" ? "เครื่องประดับใหม่" : "ชุดแฟชั่นใหม่",
    desc: "เสริมเสน่ห์และสถานะพิเศษ",
    price: 12000,
    beauty: 10,
    energy: 0,
    iq: 0,
    luck: 5,
    risk: 0,
    img: "",
    charImg: "",
    sound: "",
    enabled: true,
  });
  dash(11);
}
async function deleteCustomItem(j) {
  const it = draft.customItems?.[j];
  if (!it || !(await gameConfirm('ลบรายการ “' + it.name + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.customItems.splice(j, 1);
  dash(11);
  modal.scrollTop = top;
}

function charactersAdmin(d, f, box) {
  d.customChars ??= [];
  const header = box(
    "🪞 รูปลักษณ์ & รูปภาพตัวละคร",
    "<small>เพิ่มรูปภาพตัวละคร (สกิน/ลุคพิเศษ) เพื่อให้ผู้เล่นเลือกใช้ในหน้าปรับลุคได้</small>" +
      '<div class="evActions">' +
      button("＋ เพิ่มรูปตัวละคร", "addCustomChar()", false, "gold") +
      button("🎲 ทดลองแต่งตัว", "adminStyle()") +
      "</div>"
  );
  const cards = d.customChars
    .map((ch, j) => {
      const pfx = "customChars." + j + ".";
      return box(
        "รูปตัวละคร #" + (j + 1) + " · " + ch.name,
        button("🗑 ลบรูปตัวละคร", "deleteCustomChar(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", ch.enabled !== false) +
          f("ชื่อลุค / ตัวละคร", pfx + "name", ch.name) +
          imgField("รูปภาพตัวละคร (URL/อัปโหลด)", pfx + "img", ch.img)
      );
    })
    .join("");
  return header + cards;
}
function addCustomChar() {
  draft.customChars ??= [];
  draft.customChars.push({
    id: "char_" + Date.now(),
    name: "ลุคพิเศษ " + (draft.customChars.length + 1),
    img: "",
    enabled: true,
  });
  dash(12);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteCustomChar(j) {
  const ch = draft.customChars?.[j];
  if (!ch || !(await gameConfirm('ลบรูปตัวละคร “' + ch.name + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.customChars.splice(j, 1);
  dash(12);
  modal.scrollTop = top;
}

function gymAdmin(d, f, box) {
  d.activityMedia ??= {};
  if (!Array.isArray(d.gymPrograms) || !d.gymPrograms.length) d.gymPrograms = defaultGymPrograms(d);
  const header = box(
    "🏋️ ตั้งค่ากิจกรรมฟิตเนส",
    "<small>ตั้งรูปพื้นหลังและคอร์สในหน้าต่างฟิตเนส (กดปุ่มฟิตเนสในร้านค้าเพื่อเปิดหน้าต่างนี้)</small>" +
      '<div class="evActions">' +
      button("＋ เพิ่มคอร์สฟิตเนส", "addGymProgram()", false, "gold") +
      button("▶ เปิดดูหน้าต่างฟิตเนส", "previewActivity('gym')") +
      "</div>" +
      f("อดทนพื้นฐาน (ค่าเริ่มต้น)", "rules.gym", d.rules?.gym ?? defaultsDM.gym) +
      imgField("รูปพื้นหลังหน้าต่างฟิตเนส", "activityMedia.gymBg", d.activityMedia.gymBg) +
      imgField("รูปประกอบฟิตเนส (ไม่บังคับ)", "activityMedia.gymImg", d.activityMedia.gymImg)
  );
  const cards = d.gymPrograms
    .map((g, j) => {
      const pfx = "gymPrograms." + j + ".";
      return box(
        (g.icon || "🏋️") + " " + g.name,
        button("🗑 ลบคอร์ส", "deleteGymProgram(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", g.enabled !== false) +
          f("ชื่อคอร์ส", pfx + "name", g.name) +
          f("ไอคอน", pfx + "icon", g.icon || "🏋️") +
          f("ราคา (฿)", pfx + "price", g.price || 0) +
          f("จำกัดวันละ 1 ครั้ง", pfx + "oncePerDay", !!g.oncePerDay) +
          f("❤️ อดทน +/-", pfx + "energy", g.energy || 0) +
          f("✨ สวย +/-", pfx + "beauty", g.beauty || 0) +
          f("🧠 ฉลาด +/-", pfx + "iq", g.iq || 0) +
          f("🎲 ดวง +/-", pfx + "luck", g.luck || 0) +
          f("⚠ เสี่ยง +/-", pfx + "risk", g.risk || 0) +
          imgField("รูปคอร์ส (ไม่บังคับ)", pfx + "img", g.img)
      );
    })
    .join("");
  return header + cards;
}
function addGymProgram() {
  if (!Array.isArray(draft.gymPrograms)) draft.gymPrograms = defaultGymPrograms(draft);
  draft.gymPrograms.push({
    id: "gym_" + Date.now(),
    name: "คอร์สฟิตเนสใหม่",
    icon: "🏋️",
    price: 500,
    energy: 10,
    beauty: 3,
    iq: 0,
    luck: 0,
    risk: 0,
    oncePerDay: true,
    img: "",
    enabled: true,
  });
  dash(13);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteGymProgram(j) {
  const g = draft.gymPrograms?.[j];
  if (!g || !(await gameConfirm('ลบคอร์สฟิตเนส “' + g.name + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.gymPrograms.splice(j, 1);
  dash(13);
  modal.scrollTop = top;
}

function clinicAdmin(d, f, box) {
  d.activityMedia ??= {};
  if (!Array.isArray(d.clinicPrograms) || !d.clinicPrograms.length) d.clinicPrograms = defaultClinicPrograms(d);
  const header = box(
    "🏥 ตั้งค่ากิจกรรมศัลยกรรม / คลินิก",
    "<small>ตั้งรูปพื้นหลังและแพ็กเกจในหน้าต่างศัลยกรรม (กดปุ่มคลินิกในร้านค้าเพื่อเปิดหน้าต่างนี้)</small>" +
      '<div class="evActions">' +
      button("＋ เพิ่มคอร์สศัลยกรรม", "addClinicProgram()", false, "gold") +
      button("▶ เปิดดูหน้าต่างศัลยกรรม", "previewActivity('clinic')") +
      "</div>" +
      f("ราคาพื้นฐาน", "rules.clinic", d.rules?.clinic ?? defaultsDM.clinic) +
      f("โบนัสความสวยพื้นฐาน", "rules.bonus", d.rules?.bonus ?? defaultsDM.bonus) +
      imgField("รูปพื้นหลังหน้าต่างศัลยกรรม", "activityMedia.clinicBg", d.activityMedia.clinicBg) +
      imgField("รูปประกอบศัลยกรรม (ไม่บังคับ)", "activityMedia.clinicImg", d.activityMedia.clinicImg)
  );
  const cards = d.clinicPrograms
    .map((g, j) => {
      const pfx = "clinicPrograms." + j + ".";
      return box(
        (g.icon || "🏥") + " " + g.name,
        button("🗑 ลบคอร์ส", "deleteClinicProgram(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", g.enabled !== false) +
          f("ชื่อแพ็กเกจ", pfx + "name", g.name) +
          f("ไอคอน", pfx + "icon", g.icon || "🏥") +
          f("ราคา (฿)", pfx + "price", g.price || 0) +
          f("✨ สวย +/-", pfx + "beauty", g.beauty || 0) +
          f("❤️ อดทน +/-", pfx + "energy", g.energy || 0) +
          f("🧠 ฉลาด +/-", pfx + "iq", g.iq || 0) +
          f("🎲 ดวง +/-", pfx + "luck", g.luck || 0) +
          f("⚠ เสี่ยง +/-", pfx + "risk", g.risk || 0) +
          imgField("รูปแพ็กเกจ (ไม่บังคับ)", pfx + "img", g.img)
      );
    })
    .join("");
  return header + cards;
}
function addClinicProgram() {
  if (!Array.isArray(draft.clinicPrograms)) draft.clinicPrograms = defaultClinicPrograms(draft);
  draft.clinicPrograms.push({
    id: "clinic_" + Date.now(),
    name: "แพ็กเกจความงามใหม่",
    icon: "💉",
    price: 3000,
    beauty: 15,
    energy: -2,
    iq: 0,
    luck: 0,
    risk: 0,
    img: "",
    enabled: true,
  });
  dash(14);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteClinicProgram(j) {
  const g = draft.clinicPrograms?.[j];
  if (!g || !(await gameConfirm('ลบแพ็กเกจ “' + g.name + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.clinicPrograms.splice(j, 1);
  dash(14);
  modal.scrollTop = top;
}
function previewActivity(kind) {
  if (typeof p === "undefined" || !p) return gameNotice("กรุณาเข้าเล่นเกมก่อนเปิดดูหน้าต่างกิจกรรม");
  cfg = draft;
  if (kind === "gym") openFitnessModal();
  else if (kind === "clinic") openClinicModal();
  else if (kind === "baccarat") openBaccarat();
}

function collisionAdmin(d, f, box) {
  if (!Array.isArray(d.collisionStories) || !d.collisionStories.length) d.collisionStories = defaultCollisionStories(d);
  const base = box(
    "💥 รถไฟชนกัน (เพิ่มได้หลายเรื่องราว)",
    "<small>ใช้ {A} และ {B} ในเนื้อเรื่องเพื่อแทนชื่อคนรักสองคนที่มาเจอกัน ระบบจะสุ่มจากเรื่องที่เปิดใช้งาน</small>" +
      (d.events.collision
        ? f("เปิดใช้งานอีเวนต์รถไฟชนกัน", "events.collision.0", d.events.collision[0])
        : "<small>อีเวนต์รถไฟชนกันถูกลบแล้ว</small>") +
      '<div class="evActions">' +
      button("＋ เพิ่มเรื่องราวรถไฟชนกัน", "addCollisionStory()", false, "gold") +
      (d.events.collision ? button("▶ ทดลองอีเวนต์", "tryEvent('collision')") : "") +
      "</div>"
  );
  const cards = d.collisionStories
    .map((s, j) => {
      const pfx = "collisionStories." + j + ".";
      return box(
        "เรื่อง #" + (j + 1) + " · " + s.title,
        '<div class="evActions">' +
          button("▶ ทดลองเรื่องนี้", "testCollisionStory(" + j + ")") +
          (d.collisionStories.length > 1 ? button("🗑 ลบเรื่องราว", "deleteCollisionStory(" + j + ")", false, "danger") : "") +
          "</div>" +
          f("เปิดใช้งาน", pfx + "enabled", s.enabled !== false) +
          f("ชื่อเรื่อง", pfx + "title", s.title) +
          f("ข้อความบับเบิ้ล", pfx + "bubble", s.bubble) +
          f("เนื้อเรื่อง (ใช้ {A} {B})", pfx + "story", s.story) +
          f("ความเสี่ยงเพิ่มเติม (%)", pfx + "extraRisk", s.extraRisk || 0) +
          imgField("รูปภาพประกอบ", pfx + "img", s.img) +
          imgField("รูปพื้นหลังเหตุการณ์", pfx + "bg", s.bg)
      );
    })
    .join("");
  return base + cards;
}
function addCollisionStory() {
  if (!Array.isArray(draft.collisionStories)) draft.collisionStories = defaultCollisionStories(draft);
  draft.collisionStories.push({
    id: "col_" + Date.now(),
    title: "💥 รถไฟชนกันตอนใหม่",
    bubble: "นี่ใครกัน?! อธิบายมาเดี๋ยวนี้!",
    story: "{A} กับ {B} บังเอิญเจอกันกลางห้างและถือของขวัญเหมือนกันเป๊ะ!",
    img: "",
    bg: "",
    extraRisk: 0,
    enabled: true,
  });
  dash(15);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteCollisionStory(j) {
  const s = draft.collisionStories?.[j];
  if (!s || draft.collisionStories.length <= 1) return;
  if (!(await gameConfirm('ลบเรื่องราว “' + s.title + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.collisionStories.splice(j, 1);
  dash(15);
  modal.scrollTop = top;
}
function testCollisionStory(j) {
  if (typeof p === "undefined" || !p) return gameNotice("กรุณาเข้าเล่นเกมก่อนทดสอบ");
  const s = draft.collisionStories?.[j];
  if (!s) return;
  cfg = draft;
  p.collisionStoryId = s.id;
  p.collisionStoryKey = p.day + ":" + s.id;
  p.ev = "collision";
  p.played = false;
  delete p.deferredEvent;
  modal.close();
  render();
}

function minigamesAdmin(d, f, box) {
  d.minigameMedia ??= {};
  d.baccarat = defaultBaccarat(d);
  d.customMinigames ??= [];
  const lottoBox = box(
    "🎟️ มินิเกมหวยลุ้นโชค",
    d.tickets.map((v, j) => f("ราคาสลาก " + (j + 1) + " (฿)", "tickets." + j, v)).join("") +
      imgField("รูปประกอบหวย", "minigameMedia.lottoImg", d.minigameMedia.lottoImg) +
      imgField("พื้นหลังหน้าหวย", "minigameMedia.lottoBg", d.minigameMedia.lottoBg) +
      button("ตั้งค่าโอกาส RNG", "dash(0)")
  );
  const bacBox = box(
    "🃏 มินิเกมบาคาร่า (Baccarat)",
    button("▶ ทดลองเล่นบาคาร่า", "previewActivity('baccarat')", false, "gold") +
      f("เปิดใช้งานบาคาร่า", "baccarat.enabled", d.baccarat.enabled !== false) +
      f("เดิมพันขั้นต่ำ (฿)", "baccarat.minBet", d.baccarat.minBet) +
      f("เดิมพันสูงสุด (฿)", "baccarat.maxBet", d.baccarat.maxBet) +
      f("ตัวคูณฝั่งผู้เล่น (Player)", "baccarat.playerMult", d.baccarat.playerMult) +
      f("ตัวคูณฝั่งเจ้ามือ (Banker)", "baccarat.bankerMult", d.baccarat.bankerMult) +
      f("ตัวคูณออกเสมอ (Tie)", "baccarat.tieMult", d.baccarat.tieMult) +
      f("ใช้อดทนต่อรอบ", "baccarat.energyCost", d.baccarat.energyCost) +
      f("เพิ่มเสี่ยงต่อรอบ (%)", "baccarat.riskPerPlay", d.baccarat.riskPerPlay) +
      imgField("รูปประกอบบาคาร่า", "baccarat.img", d.baccarat.img) +
      imgField("รูปพื้นหลังโต๊ะบาคาร่า", "baccarat.bg", d.baccarat.bg)
  );
  const customHeader = box(
    "🎮 เพิ่มมินิเกมอื่นๆ เองได้",
    "<small>สร้างมินิเกมเสี่ยงโชคหรือกิจกรรมลุ้นรางวัลเพิ่มได้ไม่จำกัด พร้อมรูปภาพ พื้นหลัง โอกาสชนะ และสถานะ</small>" +
      button("＋ เพิ่มมินิเกมใหม่", "addCustomMinigame()", false, "gold")
  );
  const customCards = d.customMinigames
    .map((m, j) => {
      const pfx = "customMinigames." + j + ".";
      return box(
        (m.icon || "🎮") + " " + m.name,
        '<div class="evActions">' +
          button("▶ ทดลองเล่น", "testCustomMinigame('" + esc(m.id) + "')") +
          button("🗑 ลบมินิเกม", "deleteCustomMinigame(" + j + ")", false, "danger") +
          "</div>" +
          f("เปิดใช้งาน", pfx + "enabled", m.enabled !== false) +
          f("ชื่อมินิเกม", pfx + "name", m.name) +
          f("ไอคอน", pfx + "icon", m.icon || "🎮") +
          f("คำอธิบาย", pfx + "desc", m.desc || "") +
          f("ค่าเข้าเล่น (฿)", pfx + "cost", m.cost || 0) +
          f("โอกาสชนะ (%)", pfx + "winChance", m.winChance || 0) +
          f("ตัวคูณเงินเมื่อชนะ", pfx + "winMult", m.winMult || 0) +
          f("ชนะ: ❤️ อดทน +/-", pfx + "winEnergy", m.winEnergy || 0) +
          f("ชนะ: ✨ สวย +/-", pfx + "winBeauty", m.winBeauty || 0) +
          f("ชนะ: 🧠 ฉลาด +/-", pfx + "winIq", m.winIq || 0) +
          f("ชนะ: 🎲 ดวง +/-", pfx + "winLuck", m.winLuck || 0) +
          f("ชนะ: ⚠ เสี่ยง +/-", pfx + "winRisk", m.winRisk || 0) +
          f("แพ้: ❤️ อดทน +/-", pfx + "loseEnergy", m.loseEnergy || 0) +
          f("แพ้: ⚠ เสี่ยง +/-", pfx + "loseRisk", m.loseRisk || 0) +
          imgField("รูปภาพมินิเกม", pfx + "img", m.img) +
          imgField("รูปพื้นหลังมินิเกม", pfx + "bg", m.bg)
      );
    })
    .join("");
  return lottoBox + bacBox + customHeader + customCards;
}
function addCustomMinigame() {
  draft.customMinigames ??= [];
  draft.customMinigames.push({
    id: "mg_" + Date.now(),
    name: "วงล้อเสี่ยงโชค",
    icon: "🎡",
    desc: "หมุนวงล้อลุ้นรับรางวัลและโบนัสดวง",
    img: "",
    bg: "",
    cost: 1000,
    winChance: 45,
    winMult: 2.2,
    winEnergy: 0,
    winBeauty: 0,
    winIq: 0,
    winLuck: 3,
    winRisk: -2,
    loseEnergy: -2,
    loseRisk: 4,
    enabled: true,
  });
  dash(16);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteCustomMinigame(j) {
  const m = draft.customMinigames?.[j];
  if (!m || !(await gameConfirm('ลบมินิเกม “' + m.name + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.customMinigames.splice(j, 1);
  dash(16);
  modal.scrollTop = top;
}
function testCustomMinigame(id) {
  if (typeof p === "undefined" || !p) return gameNotice("กรุณาเข้าเล่นเกมก่อนทดสอบ");
  cfg = draft;
  openCustomMinigame(id);
}

function helpersAdmin(d, f, box) {
  d.helperMedia ??= {};
  d.customHelpers ??= [];
  const baseBox = box(
    "🛡 ไอเทมช่วยเหลือพื้นฐาน",
    f("เกราะบอดี้การ์ดลดเหตุร้าย (%)", "armor", d.armor) +
      f("ค่าจ้างสำนักงานบัญชี (฿)", "rules.accountantPrice", d.rules?.accountantPrice ?? 25000) +
      f("สำนักงานบัญชีลดเสี่ยง (%)", "rules.accountantRisk", d.rules?.accountantRisk ?? 15) +
      imgField("รูปทนายความ", "helperMedia.0", d.helperMedia[0]) +
      imgField("รูปสำนักงานบัญชี", "helperMedia.1", d.helperMedia[1]) +
      imgField("รูปบอดี้การ์ด", "helperMedia.2", d.helperMedia[2]) +
      '<div class="evActions">' +
      button("＋ เพิ่มไอเทมช่วยเหลือใหม่", "addCustomHelper()", false, "gold") +
      button("ตั้งค่าทนาย", "dash(0)") +
      "</div>"
  );
  const customCards = d.customHelpers
    .map((h, j) => {
      const pfx = "customHelpers." + j + ".";
      return box(
        "🛡 " + h.name,
        button("🗑 ลบไอเทมช่วยเหลือ", "deleteCustomHelper(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", h.enabled !== false) +
          f("ชื่อไอเทม", pfx + "name", h.name) +
          f("คำอธิบาย", pfx + "desc", h.desc || "") +
          f("ราคา (฿)", pfx + "price", h.price || 0) +
          f("ซื้อซ้ำได้", pfx + "repeatable", !!h.repeatable) +
          f("❤️ อดทน +/-", pfx + "energy", h.energy || 0) +
          f("✨ สวย +/-", pfx + "beauty", h.beauty || 0) +
          f("🧠 ฉลาด +/-", pfx + "iq", h.iq || 0) +
          f("🎲 ดวง +/-", pfx + "luck", h.luck || 0) +
          f("⚠ เสี่ยง +/-", pfx + "risk", h.risk || 0) +
          f("🛡 กันเตือน +", pfx + "charges", h.charges || 0) +
          f("🛡 ถุงยาง +", pfx + "protection", h.protection || 0) +
          imgField("รูปไอเทมช่วยเหลือ", pfx + "img", h.img)
      );
    })
    .join("");
  return baseBox + customCards;
}
function addCustomHelper() {
  draft.customHelpers ??= [];
  draft.customHelpers.push({
    id: "help_" + Date.now(),
    name: "ไอเทมช่วยเหลือใหม่",
    desc: "ช่วยฟื้นฟูพลังและลดความเสี่ยงทันที",
    img: "",
    price: 3500,
    energy: 20,
    beauty: 5,
    iq: 0,
    luck: 5,
    risk: -12,
    charges: 0,
    protection: 0,
    repeatable: true,
    enabled: true,
  });
  dash(17);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteCustomHelper(j) {
  const h = draft.customHelpers?.[j];
  if (!h || !(await gameConfirm('ลบไอเทมช่วยเหลือ “' + h.name + '” ใช่ไหม?'))) return;
  const top = modal.scrollTop;
  draft.customHelpers.splice(j, 1);
  dash(17);
  modal.scrollTop = top;
}

function addDMRequest() {
  draft.requests ??= structuredClone(requests);
  draft.requests.push(["ลูกค้าใหม่ทักมาชวนออกงาน", 2500, 10]);
  dash(6);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteDMRequest(j) {
  if (!draft.requests || draft.requests.length <= 1) return;
  if (!(await gameConfirm("ลบข้อความ DM #" + (j + 1) + " ใช่ไหม?"))) return;
  draft.requests.splice(j, 1);
  dash(6);
}
async function deletePerson(j) {
  if (j < 14 || !draft.jobs?.[j]) return;
  if (!(await gameConfirm('ลบตัวละคร “' + draft.jobs[j] + '” ใช่ไหม?'))) return;
  draft.jobs.splice(j, 1);
  draft.names?.splice(j, 1);
  dash(4);
}


// ===== 6. SLEEP ACTIVITIES, COURSES, LOAN/ONLYFANS, REDEEM CODES & LOGIN THEME =====
function defaultLoanConfig(c = cfg) {
  const base = {
    enabled: true,
    amount: 20000,
    repay: 28000,
    days: 7,
    dailyRisk: 4,
    triggerCash: 5000,
    bg: "",
    gangs: [
      { name: "🏍️ แก๊งหมวกกันน็อก", img: "" },
      { name: "🛻 กระบะเก็บหนี้", img: "" },
      { name: "🕶️ มาเฟียประจำถิ่น", img: "" },
      { name: "💋 ทรงซ้อลายล้น", img: "" },
    ],
  };
  const cur = c?.loanConfig;
  if (!cur || typeof cur !== "object") return base;
  return {
    ...base,
    ...cur,
    gangs: Array.isArray(cur.gangs) && cur.gangs.length ? cur.gangs : base.gangs,
  };
}
function defaultOnlyfansConfig(c = cfg) {
  return {
    enabled: true,
    baseDaily: 1500,
    perSubRate: 28,
    postMin: 3500,
    postMax: 7000,
    postEnergy: 10,
    postRisk: 6,
    liveMin: 6500,
    liveMax: 12000,
    liveEnergy: 15,
    liveRisk: 12,
    bg: "",
    img: "",
    ...(c?.onlyfansConfig || {}),
  };
}

function runCustomSleep(id) {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const act = (cfg.customSleepActions || []).find((x) => x && x.id === id && x.enabled !== false);
  if (!act) return;
  p.sleepDone ??= {};
  if (act.oncePerDay && p.sleepDone[id] === p.day) return;
  const cost = Number(act.price || 0);
  if (p.cash < cost) return;
  p.cash -= cost;
  applyStatDelta(act);
  if (act.oncePerDay) p.sleepDone[id] = p.day;
  p.note = (act.icon || "🌙") + " " + act.name + (cost ? " −" + num(cost) + " ฿" : "") + (formatStatTags(act) ? " · " + formatStatTags(act) : "");
  sound("coin");
  check();
  render();
  if (!p.done && p.ev !== "jail") menu(3);
}

function learnCustomCourse(id) {
  if (catchUp()) return render();
  const c = (cfg.customCourses || []).find((x) => x && x.id === id && x.enabled !== false);
  if (!c || p.done || p.ev === "jail") return;
  const s = life();
  const fee = Number(c.fee || 0), eCost = Number(c.energyCost ?? 6);
  const ok = p.tier >= (c.reqTier || 1) && p.day >= (c.reqDay || 1) && s.classes >= (c.reqClasses || 0);
  if (!ok || s.actionDay === p.day || p.energy <= eCost || p.cash < fee) return;
  p.cash -= fee;
  p.energy = clamp(p.energy - eCost);
  s.actionDay = p.day;
  s.classes++;
  s.streak = s.lastStudy === p.day - 1 ? s.streak + 1 : 1;
  s.lastStudy = p.day;
  s.best = Math.max(s.best || 0, s.streak);
  applyStatDelta({ iq: c.iq, beauty: c.beauty, luck: c.luck, risk: c.risk });
  if (c.karma) changeK(Number(c.karma));
  p.note = (c.icon || "📚") + " เรียน" + c.name + (formatStatTags({ iq: c.iq, beauty: c.beauty, luck: c.luck, risk: c.risk }) ? " · " + formatStatTags({ iq: c.iq, beauty: c.beauty, luck: c.luck, risk: c.risk }) : "");
  logLife(p.note);
  sound("coin");
  check();
  render();
  if (!p.done) journal();
}

function openRedeemModal() {
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  const used = p.redeemedCodes || [];
  show(
    "🎁 กรอกโค้ดแจกรางวัล",
    '<form id="redeemForm" autocomplete="off"><input id="redeemInput" required maxlength="40" placeholder="พิมพ์โค้ดรางวัล เช่น WELCOME100"><button class="gold">🎁 รับรางวัล</button></form>' +
      (used.length ? '<div class="lifeSummary"><strong>โค้ดที่ใช้แล้ว (' + used.length + ")</strong><br><small>" + esc(used.join(", ")) + "</small></div>" : "<small>กรอกโค้ดที่ได้รับจากแอดมินเพื่อรับเงินหรือสถานะพิเศษ</small>")
  );
  $("redeemForm").onsubmit = (e) => {
    e.preventDefault();
    submitRedeemCode($("redeemInput").value);
  };
}
function submitRedeemCode(raw) {
  const code = String(raw || "").trim().toUpperCase();
  if (!code) return;
  const list = (cfg.redeemCodes || []).filter((x) => x && x.enabled !== false);
  const found = list.find((x) => String(x.code || "").trim().toUpperCase() === code);
  if (!found) return gameNotice("❌ ไม่พบโค้ดนี้ หรือโค้ดถูกปิดใช้งานแล้ว");
  p.redeemedCodes ??= [];
  if (p.redeemedCodes.includes(code)) return gameNotice("⚠ คุณใช้โค้ด “" + code + "” ไปแล้ว");
  p.redeemedCodes.push(code);
  const cashAdd = Number(found.cash || 0);
  if (cashAdd) p.cash += cashAdd;
  applyStatDelta(found);
  const rewardText = [cashAdd ? "💰 +" + num(cashAdd) + " ฿" : "", formatStatTags(found)].filter(Boolean).join(" · ") || "รางวัลพิเศษ";
  p.note = "🎁 รับโค้ด " + code + " · " + rewardText;
  sound("lottery");
  check();
  render();
  gameNotice("🎉 ใช้โค้ด “" + code + "” สำเร็จ!\n" + (found.desc ? found.desc + "\n" : "") + rewardText);
}

function applyLoginTheme(c = cfg) {
  const wel = $("welcome");
  if (!wel) return;
  const t = c?.loginTheme || {};
  if (t.bg) {
    wel.style.backgroundImage = "linear-gradient(rgba(10,16,32,.35),rgba(10,16,32,.65)),url(" + t.bg + ")";
    wel.style.backgroundSize = "cover";
    wel.style.backgroundPosition = "center";
  } else {
    wel.style.backgroundImage = "";
  }
  const brand = wel.querySelector(".brand");
  if (!brand) return;
  if (t.logoImg) {
    brand.innerHTML = '<img class="customLoginLogo" src="' + esc(t.logoImg) + '" alt="' + esc((t.title1 || "100 days") + " " + (t.title2 || "Dm") + " " + (t.title3 || "for Work")) + '">';
  } else {
    brand.innerHTML = "<span>" + esc(t.title1 || "100 days") + "</span> <b>" + esc(t.title2 || "Dm") + "</b> <em>" + esc(t.title3 || "for Work") + "</em>";
  }
}

// ===== DASHBOARD BUILDERS FOR TABS 26..30 =====
function sleepAdmin(d, f, box) {
  d.sleepMedia ??= {};
  d.customSleepActions ??= [];
  const header = box(
    "🌙 ตั้งค่ากิจกรรมก่อนนอน",
    "<small>ตั้งรูปพื้นหลังหน้าต่างเข้านอน และเพิ่มกิจกรรมก่อนนอนเองได้ (จะแสดงในหน้า 🌙 เข้านอน)</small>" +
      button("＋ เพิ่มกิจกรรมก่อนนอน", "addSleepAction()", false, "gold") +
      imgField("รูปพื้นหลังหน้าต่างเข้านอน", "sleepMedia.bg", d.sleepMedia.bg) +
      imgField("รูปประกอบหน้าต่างเข้านอน", "sleepMedia.img", d.sleepMedia.img)
  );
  const cards = d.customSleepActions
    .map((a, j) => {
      const pfx = "customSleepActions." + j + ".";
      return box(
        (a.icon || "🌙") + " " + a.name,
        button("🗑 ลบกิจกรรม", "deleteSleepAction(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", a.enabled !== false) +
          f("ชื่อกิจกรรม", pfx + "name", a.name) +
          f("ไอคอน", pfx + "icon", a.icon || "🌙") +
          f("ค่าใช้จ่าย (฿)", pfx + "price", a.price || 0) +
          f("จำกัดวันละ 1 ครั้ง", pfx + "oncePerDay", a.oncePerDay !== false) +
          f("❤️ อดทน +/-", pfx + "energy", a.energy || 0) +
          f("✨ สวย +/-", pfx + "beauty", a.beauty || 0) +
          f("🧠 ฉลาด +/-", pfx + "iq", a.iq || 0) +
          f("🎲 ดวง +/-", pfx + "luck", a.luck || 0) +
          f("⚠ เสี่ยง +/-", pfx + "risk", a.risk || 0)
      );
    })
    .join("");
  return header + cards;
}
function addSleepAction() {
  draft.customSleepActions ??= [];
  draft.customSleepActions.push({
    id: "sleep_" + Date.now(),
    name: "มาส์กหน้าผ่อนคลาย",
    icon: "🧖‍♀️",
    price: 300,
    energy: 8,
    beauty: 8,
    iq: 0,
    luck: 0,
    risk: -3,
    oncePerDay: true,
    enabled: true,
  });
  dash(26);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteSleepAction(j) {
  const a = draft.customSleepActions?.[j];
  if (!a || !(await gameConfirm('ลบกิจกรรม “' + a.name + '” ใช่ไหม?'))) return;
  draft.customSleepActions.splice(j, 1);
  dash(26);
}

function coursesAdmin(d, f, box) {
  d.courseMedia ??= {};
  d.courseNames ??= [...courses];
  d.courseFees ??= [...fees];
  d.customCourses ??= [];
  const header = box(
    "📖 ตั้งค่าคอร์สเรียน (สมุดชีวิต)",
    "<small>แก้ไขชื่อ/ค่าเรียนของ 8 วิชาหลัก หรือเพิ่มคอร์สเรียนใหม่พร้อมเงื่อนไขและสถานะ</small>" +
      button("＋ เพิ่มคอร์สเรียนใหม่", "addCustomCourse()", false, "gold") +
      imgField("รูปพื้นหลังสมุดชีวิต", "courseMedia.bg", d.courseMedia.bg) +
      imgField("รูปประกอบสมุดชีวิต", "courseMedia.img", d.courseMedia.img)
  );
  const baseBox = box(
    "📚 วิชาหลักทั้ง 8 วิชา",
    courses
      .map(
        (name, j) =>
          f("ชื่อวิชา #" + (j + 1), "courseNames." + j, d.courseNames[j] ?? name) +
          f("ค่าเรียน #" + (j + 1) + " (฿)", "courseFees." + j, d.courseFees[j] ?? fees[j])
      )
      .join("")
  );
  const customCards = d.customCourses
    .map((c, j) => {
      const pfx = "customCourses." + j + ".";
      return box(
        (c.icon || "📚") + " " + c.name,
        button("🗑 ลบคอร์สเรียน", "deleteCustomCourse(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", c.enabled !== false) +
          f("ชื่อคอร์ส", pfx + "name", c.name) +
          f("ไอคอน", pfx + "icon", c.icon || "📚") +
          f("ค่าเรียน (฿)", pfx + "fee", c.fee || 0) +
          f("ใช้อดทน", pfx + "energyCost", c.energyCost ?? 6) +
          f("🧠 ฉลาด +", pfx + "iq", c.iq || 0) +
          f("✨ สวย +/-", pfx + "beauty", c.beauty || 0) +
          f("🎲 ดวง +/-", pfx + "luck", c.luck || 0) +
          f("⚠ เสี่ยง +/-", pfx + "risk", c.risk || 0) +
          f("😇 ความดี (Karma) +", pfx + "karma", c.karma || 0) +
          f("ปลดล็อก: คลาสขั้นต่ำ", pfx + "reqTier", c.reqTier || 1) +
          f("ปลดล็อก: วันที่ขั้นต่ำ", pfx + "reqDay", c.reqDay || 1) +
          f("ปลดล็อก: เรียนมาแล้ว (ครั้ง)", pfx + "reqClasses", c.reqClasses || 0)
      );
    })
    .join("");
  return header + customCards + baseBox;
}
function addCustomCourse() {
  draft.customCourses ??= [];
  draft.customCourses.push({
    id: "course_" + Date.now(),
    name: "คอร์สการลงทุน & สร้างแบรนด์",
    icon: "📈",
    fee: 8000,
    energyCost: 6,
    iq: 8,
    beauty: 0,
    luck: 3,
    risk: -4,
    karma: 5,
    reqTier: 1,
    reqDay: 1,
    reqClasses: 0,
    enabled: true,
  });
  dash(27);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteCustomCourse(j) {
  const c = draft.customCourses?.[j];
  if (!c || !(await gameConfirm('ลบคอร์สเรียน “' + c.name + '” ใช่ไหม?'))) return;
  draft.customCourses.splice(j, 1);
  dash(27);
}

function loanOfAdmin(d, f, box) {
  d.loanConfig = defaultLoanConfig(d);
  d.onlyfansConfig = defaultOnlyfansConfig(d);
  const loanBox = box(
    "💸 ตั้งค่ากู้นอกระบบ & แก๊งทวงหนี้",
    f("เปิดระบบกู้นอกระบบ", "loanConfig.enabled", d.loanConfig.enabled !== false) +
      f("ยอดเงินที่กู้ได้ (฿)", "loanConfig.amount", d.loanConfig.amount) +
      f("ยอดเงินที่ต้องคืน (฿)", "loanConfig.repay", d.loanConfig.repay) +
      f("จำนวนวันครบกำหนดคืน", "loanConfig.days", d.loanConfig.days) +
      f("ความเสี่ยงเพิ่มต่อวัน (%)", "loanConfig.dailyRisk", d.loanConfig.dailyRisk) +
      f("เตือนเมื่อเงินต่ำกว่า (฿)", "loanConfig.triggerCash", d.loanConfig.triggerCash) +
      imgField("รูปพื้นหลังหน้ากู้นอกระบบ", "loanConfig.bg", d.loanConfig.bg) +
      button("＋ เพิ่มแก๊งทวงหนี้ใหม่", "addLoanGang()", false, "gold")
  );
  const gangCards = d.loanConfig.gangs
    .map((g, j) => {
      const pfx = "loanConfig.gangs." + j + ".";
      return box(
        "แก๊ง #" + (j + 1) + " · " + g.name,
        (d.loanConfig.gangs.length > 1 ? button("🗑 ลบแก๊ง", "deleteLoanGang(" + j + ")", false, "danger") : "") +
          f("ชื่อแก๊ง", pfx + "name", g.name) +
          imgField("รูปแก๊ง (URL/อัปโหลด)", pfx + "img", g.img)
      );
    })
    .join("");
  const ofBox = box(
    "📸 ตั้งค่าโหมดดาว OnlyFans",
    f("เปิดโหมดดาว OnlyFans", "onlyfansConfig.enabled", d.onlyfansConfig.enabled !== false) +
      f("รายได้พื้นฐานต่อวัน (฿)", "onlyfansConfig.baseDaily", d.onlyfansConfig.baseDaily) +
      f("รายได้ต่อผู้ติดตาม 1 คน (฿)", "onlyfansConfig.perSubRate", d.onlyfansConfig.perSubRate) +
      f("โพสต์: รายได้ขั้นต่ำ (฿)", "onlyfansConfig.postMin", d.onlyfansConfig.postMin) +
      f("โพสต์: รายได้สูงสุด (฿)", "onlyfansConfig.postMax", d.onlyfansConfig.postMax) +
      f("โพสต์: ใช้อดทน", "onlyfansConfig.postEnergy", d.onlyfansConfig.postEnergy) +
      f("โพสต์: เพิ่มเสี่ยง (%)", "onlyfansConfig.postRisk", d.onlyfansConfig.postRisk) +
      f("ไลฟ์สด: รายได้ขั้นต่ำ (฿)", "onlyfansConfig.liveMin", d.onlyfansConfig.liveMin) +
      f("ไลฟ์สด: รายได้สูงสุด (฿)", "onlyfansConfig.liveMax", d.onlyfansConfig.liveMax) +
      f("ไลฟ์สด: ใช้อดทน", "onlyfansConfig.liveEnergy", d.onlyfansConfig.liveEnergy) +
      f("ไลฟ์สด: เพิ่มเสี่ยง (%)", "onlyfansConfig.liveRisk", d.onlyfansConfig.liveRisk) +
      imgField("รูปประกอบ OnlyFans", "onlyfansConfig.img", d.onlyfansConfig.img) +
      imgField("รูปพื้นหลังหน้า OnlyFans", "onlyfansConfig.bg", d.onlyfansConfig.bg)
  );
  return loanBox + gangCards + ofBox;
}
function addLoanGang() {
  draft.loanConfig = defaultLoanConfig(draft);
  draft.loanConfig.gangs.push({ name: "🕶️ แก๊งทวงหนี้ใหม่", img: "" });
  dash(28);
}
async function deleteLoanGang(j) {
  draft.loanConfig = defaultLoanConfig(draft);
  if (draft.loanConfig.gangs.length <= 1) return;
  const g = draft.loanConfig.gangs[j];
  if (!g || !(await gameConfirm('ลบแก๊ง “' + g.name + '” ใช่ไหม?'))) return;
  draft.loanConfig.gangs.splice(j, 1);
  dash(28);
}

function redeemAdmin(d, f, box) {
  d.redeemCodes ??= [];
  const header = box(
    "🎁 ระบบโค้ดแจกรางวัล (Redeem Codes)",
    "<small>สร้างโค้ดแจกเงินหรือสถานะให้ผู้เล่นกรอกรับได้ในเมนูเกมหรือร้านค้า (ซิงก์ทุกเครื่องเมื่อกดบันทึก)</small>" +
      button("＋ เพิ่มโค้ดรางวัลใหม่", "addRedeemCode()", false, "gold")
  );
  const cards = d.redeemCodes
    .map((rc, j) => {
      const pfx = "redeemCodes." + j + ".";
      return box(
        "🎁 " + (rc.code || "CODE"),
        button("🗑 ลบโค้ด", "deleteRedeemCode(" + j + ")", false, "danger") +
          f("เปิดใช้งาน", pfx + "enabled", rc.enabled !== false) +
          f("รหัสโค้ด (ตัวพิมพ์ใหญ่)", pfx + "code", rc.code) +
          f("คำอธิบายรางวัล", pfx + "desc", rc.desc || "") +
          f("💰 แจกเงิน (฿)", pfx + "cash", rc.cash || 0) +
          f("❤️ อดทน +/-", pfx + "energy", rc.energy || 0) +
          f("✨ สวย +/-", pfx + "beauty", rc.beauty || 0) +
          f("🧠 ฉลาด +/-", pfx + "iq", rc.iq || 0) +
          f("🎲 ดวง +/-", pfx + "luck", rc.luck || 0) +
          f("⚠ เสี่ยง +/-", pfx + "risk", rc.risk || 0) +
          f("🛡 กันเตือน +", pfx + "charges", rc.charges || 0)
      );
    })
    .join("");
  return header + cards;
}
function addRedeemCode() {
  draft.redeemCodes ??= [];
  draft.redeemCodes.push({
    code: "GIFT" + (100 + draft.redeemCodes.length),
    desc: "ของขวัญพิเศษจากแอดมิน",
    cash: 10000,
    energy: 20,
    beauty: 5,
    iq: 0,
    luck: 5,
    risk: -10,
    charges: 0,
    enabled: true,
  });
  dash(29);
  modal.scrollTop = modal.scrollHeight;
}
async function deleteRedeemCode(j) {
  const rc = draft.redeemCodes?.[j];
  if (!rc || !(await gameConfirm('ลบโค้ด “' + rc.code + '” ใช่ไหม?'))) return;
  draft.redeemCodes.splice(j, 1);
  dash(29);
}

function themeBgmAdmin(d, f, box) {
  d.loginTheme ??= { title1: "100 days", title2: "Dm", title3: "for Work", bg: "", logoImg: "" };
  d.venueBgm ??= {};
  const loginBox = box(
    "🎨 ธีมหน้าล็อกอิน",
    "<small>ปรับภาพพื้นหลัง โลโก้ หรือข้อความชื่อเกมบนหน้าล็อกอิน</small>" +
      f("ข้อความบรรทัดบน", "loginTheme.title1", d.loginTheme.title1 || "100 days") +
      f("ข้อความหลักตรงกลาง", "loginTheme.title2", d.loginTheme.title2 || "Dm") +
      f("ข้อความแถบด้านล่าง", "loginTheme.title3", d.loginTheme.title3 || "for Work") +
      imgField("รูปพื้นหลังหน้าล็อกอิน", "loginTheme.bg", d.loginTheme.bg) +
      imgField("รูปโลโก้แทนข้อความแบรนด์ (ไม่บังคับ)", "loginTheme.logoImg", d.loginTheme.logoImg)
  );
  const totalV = 7 + (d.customVenues?.length || 0);
  const bgmRows = Array.from({ length: totalV }, (_, j) => {
    const vName = j < 7 ? (d.places?.[j] || venueLabels[j]) : (d.customVenues[j - 7]?.name || "สถานที่ " + (j + 1));
    return (
      f("🎵 BGM " + (j + 1) + " · " + vName, "venueBgm." + j, d.venueBgm[j] || "") +
      '<input type="file" accept="audio/*" onchange="uploadMedia(this,\'venueBgm.' + j + "',350)\">" +
      (d.venueBgm[j] ? button("🔊 ทดลองฟัง", "playCustomSound(draft.venueBgm[" + j + "])") : "")
    );
  }).join("");
  const bgmBox = box("🎵 เพลงประกอบ (BGM) แยกตามสถานที่", bgmRows);
  return loginBox + bgmBox;
}
