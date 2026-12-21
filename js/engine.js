const $ = (id) => document.getElementById(id),
  num = (n) => n.toLocaleString("en-US"),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;"),
  rand = (n) => Math.floor(Math.random() * n),
  clamp = (n) => Math.max(0, Math.min(100, n));
let cfg,
  seed,
  p,
  key,
  upgrade = false;
const period = () => cfg.minutes * 60000,
  slots = () => 5,
  score = () =>
    Math.floor(
      (p.day * 8 + (p.life?.karma||0)*3 + (p.life?.degree?150:0) + (p.life?.love?70:0) + (p.life?.house?100:0) +
        p.cash / 300 +
        p.energy +
        p.iq +
        p.luck +
        p.beauty +
        p.lovers.length * 60 -
        p.risk * 2) *
        p.penalty,
    );
function rank() {
  let n = score(),
    i = [1800, 1350, 950, 550, -Infinity].findIndex((x) => n >= x);
  return "SABCD"[i] + " · " + cfg.titles[i][Math.abs(n) % 5];
}
function save() {
  if(typeof previewMode!=="undefined"&&previewMode)return;
  localStorage.setItem(key, JSON.stringify(p));
  if(typeof queueCloud==="function")queueCloud(JSON.stringify(p));
  const entry = { name: p.name, points: score(), rank: rank(), updatedAt: Date.now() };
  let list = JSON.parse(localStorage.dmBoard || "[]").filter(
    (x) => x.name !== p.name,
  );
  list.push(entry);
  localStorage.dmBoard = JSON.stringify(
    list.sort((a, b) => b.points - a.points).slice(0, 50),
  );
  if(typeof syncLeaderboard==="function")syncLeaderboard(entry);
}
let _lbTimer, _lbLast = 0;
function syncLeaderboard(entry) {
  const base = typeof rtdbOrigin === "function" ? rtdbOrigin() : "";
  if (!base || !entry?.name) return;
  const sendEntry = () => {
    _lbLast = Date.now();
    const k = encodeURIComponent(entry.name.normalize("NFC").toLowerCase().replace(/[.#$\[\]/]/g, "_"));
    fetch(base + "/leaderboard/" + k + ".json", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    }).catch(() => {});
  };
  clearTimeout(_lbTimer);
  if (p.done || Date.now() - _lbLast > 4000) sendEntry();
  else _lbTimer = setTimeout(sendEntry, 2500);
}
function fresh(name) {
  return {
    name,
    day: 1,
    next: Date.now() + period(),
    rate: period(),
    energy: 85,
    iq: 42,
    luck: 35,
    beauty: 78,
    risk: 15,
    cash: cfg.startCash,
    ev: "dm",
    played: false,
    note: "",
    tier: 1,
    venue: 0,
    venueDay: 1,
    lovers: [],
    owned: [0],
    dress: 0,
    acc: -1,
    charges: 0,
    armor: false,
    strikes: 0,
    last: -1,
    penalty: 1,
    hair: 0,
    eye: 0,
    eyeStyle: 1,
    skin: 0,
    done: 0,
  };
}
function specialStatReq() {
  const v = p.venue || 0;
  return {
    beauty: Math.min(85, 50 + v * 5),
    energy: Math.min(75, 35 + v * 5),
    iq: Math.min(80, 45 + v * 5),
    luck: Math.min(75, 40 + v * 5),
  };
}
function forcedWorstChoice() {
  if (p.ev === "dm" || p.ev === "jail" || p.ev === "lotto") return -1;
  const options = eventOptions();
  if (!options || options.length < 2) return -1;
  const req = specialStatReq();
  const lack = p.beauty < req.beauty || p.energy < req.energy || p.iq < req.iq || p.luck < req.luck;
  if (!lack) return -1;
  const risks = options.map((a) => Number(a[3] || 0));
  const maxR = Math.max(...risks), minR = Math.min(...risks);
  let worstIdx = 0;
  options.forEach((a, i) => {
    const cur = options[worstIdx];
    const rA = Number(a[3] || 0), rC = Number(cur[3] || 0);
    const mA = Number(a[2] || 0), mC = Number(cur[2] || 0);
    if (rA > rC || (rA === rC && mA < mC)) worstIdx = i;
  });
  if (maxR === minR && Number(options[worstIdx][2] || 0) >= 0) return -1;
  return worstIdx;
}
function hasInfluencerForVenue() {
  const reqTier = (p.venue || 0) + 1;
  return (p.lovers || []).some((j) => {
    const c = typeof career === "function" ? career(j) : null;
    return c && c.track === "ท้องถิ่นและอิทธิพล" && !p.links?.[j]?.away && c.tier >= reqTier;
  });
}
function canGuardWifeHunt() {
  return !!p.armor || hasInfluencerForVenue();
}
function wifeHuntLawyerCost() {
  const base = 6000 + (p.venue || 0) * 2000;
  return typeof legalFee === "function" ? legalFee(base) : base;
}
function eventOptions(){
 const choices=cfg.events[p.ev][6];
 if(p.ev==="wife_hunt"){
  const cost=wifeHuntLawyerCost();
  return [
   [choices[0][0], choices[0][1]+(p.armor?" (มีบอดี้การ์ด)":hasInfluencerForVenue()?" (มีผู้มีอิทธิพล)":" (ต้องมีบอดี้การ์ด/ผู้มีอิทธิพล ระดับ "+((p.venue||0)+1)+"+)"), 0, ...choices[0].slice(3)],
   [choices[1][0], choices[1][1]+" ("+num(cost)+" ฿)", -cost, ...choices[1].slice(3)],
   choices[2]
  ];
 }
 if(p.ev!=="audit"||!p.accountant)return choices;
 const [icon,label,,...effects]=choices[0];
 return [[icon,label+" (จ้างแล้ว)",0,...effects],...choices.slice(1)]
}
function incomingCustomerCareer() {
  const activePartners = (p.lovers || [])
    .filter((j) => !p.links?.[j]?.away)
    .map((j) => ({
      c: typeof career === "function" ? career(j) : null,
      label: (p.links?.[j]?.kind === "fling" ? "กิ๊ก " : "แฟน ") + (p.links?.[j]?.name || ""),
      here: p.links?.[j]?.place === p.venue,
    }))
    .filter((x) => x.c);
  const herePartners = activePartners.filter((x) => x.here);
  if (herePartners.length) return herePartners[rand(herePartners.length)];
  if (activePartners.length && rand(100) < 60) return activePartners[rand(activePartners.length)];
  const offerCareerIds = (p.clients?.offers || [])
    .map((o) => ({ danger: [1101, 101, 124, 120], gold: [142, 147, 131], referral: [139, 140, 131] })[o.kind]?.[o.index])
    .filter(Boolean);
  const venueOfferIds = (p.clients?.venueOffers || []).map((o) => o.careerId ? o.careerId + 100 : 0).filter(Boolean);
  const cardIds = Object.values(p.rolls?.cards || {}).map((x) => x?.j).filter(Boolean);
  const pool = [...(p.lastVenueCareer ? [p.lastVenueCareer] : []), ...venueOfferIds, ...offerCareerIds, ...cardIds]
    .map((j) => ({ c: typeof career === "function" ? career(j) : null, label: "" }))
    .filter((x) => x.c);
  if (pool.length) return pool[rand(pool.length)];
  const venuePool = typeof meetPool === "function" ? meetPool() : [];
  const highPool = venuePool.filter((c) => c.tier >= (p.venue || 0) + 1);
  const pickFrom = highPool.length && (p.venue || 0) >= 2 ? highPool : venuePool;
  return pickFrom.length ? { c: pickFrom[rand(pickFrom.length)], label: "" } : null;
}
function pickVenueCareerEvent(specials) {
  const stayedDays = p.day - (p.venueDay ?? 1);
  if (stayedDays < 1 || !specials.length) return "";
  const v = p.venue || 0;
  const info = incomingCustomerCareer();
  const c = info?.c;
  const track = c?.track || "";
  const venuePrefs = {
    0: ["lotto", "mule", "storm", "ponzi"],
    1: ["danger", "lotto", "mule", "ponzi"],
    2: ["danger", "mule", "scam", "ponzi"],
    3: ["gift", "scam", "ponzi", "danger"],
    4: ["gift", "audit", "scam", "cross"],
    5: ["gift", "danger", "audit", "scam"],
    6: ["gift", "audit", "danger", "cross"],
  }[v] || [];
  const trackPrefs = {
    "สายลุย": ["danger", "mule", "lotto", "storm"],
    "ท้องถิ่นและอิทธิพล": ["danger", "storm", "mule", "scam"],
    "ธุรกิจและบันเทิง": ["gift", "scam", "ponzi", "audit"],
    "วิชาการ": ["audit", "gift", "cross", "scam"],
    "มูและความเชื่อ": ["lotto", "gift", "cross", "storm"],
  }[track] || [];
  const weighted = specials.map((k) => {
    let w = 1;
    if (venuePrefs.includes(k)) w += 3;
    if (trackPrefs.includes(k)) w += 3;
    if (v > 0 && ["wife_hunt", "bar_fight", "gossip"].includes(k)) w += 6;
    if (cfg.events[k]?.[4]) w += 5;
    if ((cfg.events[k]?.[6] || []).some((a) => Number(a[2] || 0) < 0)) w += 4;
    if (c?.tier >= 5 && ["gift", "audit", "scam"].includes(k)) w += 2;
    return [k, w];
  });
  let total = weighted.reduce((s, [, w]) => s + w, 0);
  let r = rand(total);
  const picked = weighted.find(([, w]) => (r -= w) < 0)?.[0] || specials[0];
  if (c && typeof venueName === "function") {
    const who = info.label ? info.label + " (" + c.name + ")" : c.name;
    p.note += (p.note ? " · " : "") + "เหตุการณ์จาก" + who + " ที่" + venueName(v);
  }
  return picked;
}
function chooseEvent() {
  const special=nextStory() || (typeof pickLife==="function"?pickLife():"")
  let pool = Object.keys(cfg.events).filter((k) => {
    let [on, , , , bad] = cfg.events[k];
    return (
      on && !cfg.paths?.[k] && !["pressure","milestone","faith","collision","exposure"].includes(k) &&
      (k !== "audit" || p.cash >= 4000) &&
      (!["wife_hunt", "bar_fight", "gossip"].includes(k) || p.venue > 0) &&
      k !== "jail" &&
      (!bad || !p.armor || rand(100) >= cfg.armor) &&
      (k !== "collision" || p.lovers.filter((j) => p.links?.[j]?.kind !== "fling").length >= 2) &&
      (k !== "cross" || new Set(p.lovers.map((j) => career(j)?.track??j%4)).size > 1) &&
      (k !== "scam" || p.cash >= Math.min(cfg.scamMin, 3000))
    );
  });
  const specials=pool.filter(k=>k!=="dm");
  const stayedDays = p.day - (p.venueDay ?? 1);
  const venueBoost = p.venue > 0 ? Math.min(25, (p.venueBonusEvents || 0) * 10) : 0;
  const specialChance = p.venue > 0 ? Math.min(92, (stayedDays <= 3 ? 80 : 65) + venueBoost) : 60;
  p.ev = special || (!p.played && stayedDays >= 1 && specials.length && rand(100)<specialChance ? pickVenueCareerEvent(specials) : "dm");
  if (p.ev !== "dm") p.venueBonusEvents = 0;
  if(!special&&cfg.events[p.ev][4]&&strongMystic()&&rand(100)<30){p.note+=" • มีคนเตือนล่วงหน้า";p.ev="dm"}
  delete p.deferredEvent;
  if (cfg.events[p.ev][4]) p.last = p.day;
}
const restedRisk = () => clamp(p.risk - 10);
function advance(awake = false, locked = false) {
  if (p.done) return;
  const salary=settleSeat(locked);
  if (p.day >= 100) {
    finish(p.ev === "jail" && cfg.enabled[4] ? 5 : 0);
    return;
  }
  const beforeRest = p.risk;
  if (!awake && !locked && p.ev !== "jail") p.risk = restedRisk();
  p.streak=p.venue&&!locked?(p.streak||0)+1:0;
  p.day++;
  p.next += period();
  p.played = false;

  p.trained=false;p.date = false;
  p.ticket = false;
  p.care = false;
  p.ritual = false;
  p.readNight = false;
  p.fainted=false;
  p.note = salary ? "รับค่าประจำร้าน +"+num(salary)+" ฿" : "";
  if (beforeRest > p.risk) p.note += (p.note ? " · " : "") + "พักผ่อน ลดความเสี่ยง " + beforeRest + "% → " + p.risk + "%";
  p.beauty = clamp(p.beauty - 3 - rand(3) - (awake ? 8 + rand(5) : 0));
  const beforeEnergy = p.energy;
  p.energy = clamp(p.energy + (awake ? -8 - rand(5) : 15));
  if (!awake && p.energy > beforeEnergy) {
    p.note += (p.note ? " · " : "") + "ความอดทน +" + (p.energy - beforeEnergy);
  }
  if (awake && rand(100) < 30) {
    p.fainted=true;
    p.energy = clamp(p.energy - 20);
    p.played = true;
    p.note = "อดนอนจนสลบ พลาดอีเวนต์วันนี้";
  }
  healthDay();
  if(p.rose){roseTick();if(p.done)return}
  if(typeof lifeMorning==="function")lifeMorning(locked);
  if(p.lovers.length)partnerDay();
  p.cash += Math.floor(
    p.lovers.reduce((s, j) => s + incomeDM(j), 0) *
      (1 + 0.075 * (p.tier - 1))*(1+hasPair(7)/100),
  );
  clientDay(locked);
  if (!locked && p.ev !== "jail") chooseEvent();
  if (!locked && p.day % Math.max(1,rule("days")) === 0 && p.tier < 5) {
    p.tier++;
    p.iq = clamp(p.iq + 5);
    p.luck = clamp(p.luck + 3);
    upgrade = true;
  }
  unlockVenues();
  check();
}
function catchUp() {
  if (p.rate !== period()) {
    p.next = Date.now() + ((p.next - Date.now()) * period()) / p.rate;
    p.rate = period();
  }
  const previous=p.seatTotal||0;
  let n = 0;
  while (!p.done && Date.now() >= p.next && n < 100) {
    advance();
    n++;
  }
  if (n && !p.done) p.note = "ผ่านไป " + n + " วัน · " + p.note;
  if(n>1&&!p.done&&p.seatTotal>previous)p.note="ผ่านไป "+n+" วัน • ค่าประจำร้าน +"+num(p.seatTotal-previous)+" ฿";
  return n;
}
function strike() {
  if (p.acc === 6 && p.charges > 0) {
    p.charges--;
    p.note += " · กำไลกันเตือน";
  } else {
    p.strikes++;
    p.note += " · ผิดชุด " + p.strikes + "/3";
  }
}
function act(i) {
  if (p.done || p.played || p.ev === "jail") return;
  if (p.ev === "lotto") return draw(i);
  const forced = forcedWorstChoice();
  if (forced >= 0 && i !== forced) return;
  if(forced < 0 && cfg.paths?.[p.ev] && (p.cash+eventOptions()[i][2]<0||!eventVisible()))return;
  if(staleStory()||(forced < 0 && p.ev==="exposure"&&(i===0&&!p.protection||i!==1&&noWork())))return;
  let [, label, m, r, a = 0, b = 0, c = 0, d = 0, end] = eventOptions()[i];
  if(p.ev==="wife_hunt"&&forced<0){
    if(i===0&&!canGuardWifeHunt())return;
    if(i===1&&p.cash<wifeHuntLawyerCost())return;
  }
  if(p.ev==="audit"){
    if(forced < 0 && p.cash+m<0)return;
    if(i===0)p.accountant=false;
  }
  p.played = true;
  p.cash += m;
  p.risk = clamp(p.risk + r);
  p.note = label + " · " + (m >= 0 ? "+" : "") + num(m) + " บาท";
  [a, b, c, d].forEach((v, j) => {
    let k = ["energy", "iq", "luck", "beauty"][j];
    p[k] = clamp(p[k] + v);
  });
  if(cfg.paths?.[p.ev])lifeAct(chapter(),i);
  storyEffects(i);
  if (p.ev === "collision") clash(i);
  if (p.ev === "danger" && ![1, 2].includes(p.dress)) strike();
  if (end) finish(end);
  check();
  render();
  sound(m > 0 ? "coin" : "alert");
}
function draw(i) {
  let cost = cfg.tickets[i];
  if (p.ticket || p.cash < cost || p.done || p.ev === "jail") return;
  let x = Math.random() * (hasMystic()?98:100),
    win = cfg.lottery.find(([w]) => (x -= w) < 0)?.[1] || 0;
  p.ticket = true;
  p.cash += cost * (win - 1);
  p.luck = clamp(p.luck + 2);
  if (p.ev === "lotto") p.played = true;
  p.note =
    "🎟️ " +
    (win
      ? "ถูกรางวัล ×" + win + " รับ " + num(cost * win) + " บาท"
      : "ไม่ถูกรางวัล") +
    " · ค่าสลาก " +
    cost;
  render();
  sound("lottery");
  show("🎟️ ผลรางวัล", "<h2>" + p.note + "</h2>");
}
