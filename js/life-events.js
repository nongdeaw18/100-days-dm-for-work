const CHILD_EVENTS = [
  {
    id: "child_ipad",
    npcIdx: 11,
    speech: "ลูก · แม่คะ เพื่อนที่ห้องมีไอแพดใช้เรียนกันหมดแล้ว ขอซื้อสักเครื่องได้ไหม?",
    title: "ลูกขอซื้อไอแพด",
    desc: "ลูกอยากได้ไอแพดไว้ใช้เรียนและทำการบ้านกับเพื่อนๆ",
    choices: [
      { label: "ซื้อเครื่องใหม่ให้ลูก", sub: "−15,000 ฿ · ดวง +2", cash: -15000, luck: 2 },
      { label: "ซื้อมือสองสภาพดี", sub: "−6,500 ฿", cash: -6500 },
      { label: "อธิบายให้รอก่อน", sub: "ไม่เสียเงิน · เสี่ยง +2%", risk: 2 },
    ],
  },
  {
    id: "child_tutor",
    npcIdx: 1,
    speech: "ลูก · แม่ครับ ใกล้สอบแล้ว เพื่อนๆ ลงคอร์สติวกันหมด ขอค่าเรียนพิเศษหน่อยนะ",
    title: "ลูกขอเรียนพิเศษ",
    desc: "ใกล้ช่วงสอบสำคัญ ลูกอยากลงคอร์สติวเข้มเหมือนเพื่อนร่วมชั้น",
    choices: [
      { label: "ลงคอร์สติวเต็มรูปแบบ", sub: "−8,000 ฿ · ฉลาด +1", cash: -8000, iq: 1 },
      { label: "ซื้อหนังสือมาติวให้เอง", sub: "−1,500 ฿ · อดทน −10", cash: -1500, energy: -10 },
      { label: "ให้อ่านทบทวนเองที่บ้าน", sub: "ไม่เสียเงิน", cash: 0 },
    ],
  },
  {
    id: "child_snack",
    npcIdx: 7,
    speech: "ลูก · แม่ขา ค่าขนมอาทิตย์นี้ไม่พอเลย ขอเพิ่มอีกหน่อยนะ",
    title: "ลูกขอเงินซื้อค่าขนม",
    desc: "ลูกมาอ้อนขอค่าขนมและค่าเครื่องดื่มเพิ่มระหว่างไปโรงเรียน",
    choices: [
      { label: "ให้ค่าขนมเพิ่มตามขอ", sub: "−1,500 ฿", cash: -1500 },
      { label: "ให้พอดีมื้อกลางวัน", sub: "−500 ฿", cash: -500 },
      { label: "สอนให้รู้จักประหยัด", sub: "ไม่เสียเงิน", cash: 0 },
    ],
  },
  {
    id: "child_clothes",
    npcIdx: 12,
    speech: "ลูก · ชุดเดิมคับหมดแล้วแม่ เพื่อนแซวว่าใส่แต่ชุดเก่า ขอซื้อชุดใหม่หน่อย",
    title: "ลูกขอซื้อเสื้อผ้าใหม่",
    desc: "ลูกโตไวขึ้นจนเสื้อผ้าเดิมเริ่มคับ ต้องหาซื้อชุดใหม่ให้ใส่ไปข้างนอก",
    choices: [
      { label: "พาไปซื้อชุดใหม่ในห้าง", sub: "−4,500 ฿ · สวย +1", cash: -4500, beauty: 1 },
      { label: "ซื้อเสื้อผ้าคุ้มค่าตลาดนัด", sub: "−1,500 ฿", cash: -1500 },
      { label: "ใส่ชุดเดิมไปก่อน", sub: "ไม่เสียเงิน · เสี่ยง +1%", risk: 1 },
    ],
  },
  {
    id: "child_date",
    npcIdx: 5,
    speech: "ลูก · แม่... ช่วงนี้หนูมีคนคุยแล้ว ขอเงินไปเดทดูหนังกินข้าวหน่อยนะ",
    title: "ลูกเริ่มมีแฟนเลยขอเงินไปเดท",
    desc: "ลูกเริ่มโตและมีคนคุยคนแรก เลยมาขอเงินไปดูหนังและทานข้าว",
    choices: [
      { label: "ให้เงินไปเดทเต็มที่", sub: "−3,000 ฿ · ดวง +1", cash: -3000, luck: 1 },
      { label: "ให้พอดีค่าตั๋วหนัง", sub: "−1,200 ฿", cash: -1200 },
      { label: "สอนเรื่องความรักและให้งด", sub: "ไม่เสียเงิน", cash: 0 },
    ],
  },
];

const FAMILY_EVENTS = [
  {
    id: "fam_dad_sick",
    npcIdx: 3,
    speech: "ที่บ้าน · พ่อไม่สบายหนักมาก ต้องรีบพาไปหาหมอที่โรงพยาบาลด่วน!",
    title: "พ่อป่วยต้องใช้ค่ารักษา",
    desc: "ทางบ้านโทรมาแจ้งว่าพ่ออาการทรุดลง ต้องรีบตรวจและจ่ายค่ายาด่วน",
    choices: [
      { label: "จ่ายค่ารักษาเต็มจำนวน", sub: "−12,000 ฿ · ดวง +2", cash: -12000, luck: 2 },
      { label: "ช่วยจ่ายค่ารักษาบางส่วน", sub: "−4,500 ฿", cash: -4500 },
      { label: "ส่งยาและเงินติดตัวเล็กน้อย", sub: "−1,500 ฿ · อดทน −8", cash: -1500, energy: -8 },
    ],
  },
  {
    id: "fam_mom_sick",
    npcIdx: 6,
    speech: "ที่บ้าน · แม่เวียนหัวความดันขึ้น ต้องตรวจละเอียดและรับยาต่อเนื่อง",
    title: "แม่ป่วยต้องดูแลต่อเนื่อง",
    desc: "แม่มีอาการหน้ามืดและความดันสูง ทางบ้านขอให้ช่วยค่าตรวจและค่ายา",
    choices: [
      { label: "พาเข้าคลินิกและจ่ายเต็ม", sub: "−10,000 ฿ · ดวง +2", cash: -10000, luck: 2 },
      { label: "จ่ายค่ายาตามอาการ", sub: "−3,500 ฿", cash: -3500 },
      { label: "ดูแลเบื้องต้นที่บ้าน", sub: "−1,000 ฿ · อดทน −8", cash: -1000, energy: -8 },
    ],
  },
  {
    id: "fam_sibling_study",
    npcIdx: 2,
    speech: "ที่บ้าน · น้องใกล้เปิดเทอมแล้ว ยังขาดค่าเทอมและค่าหนังสือเรียนเลย",
    title: "น้องต้องใช้เงินเรียนหนังสือ",
    desc: "ทางบ้านทักมาขอให้ช่วยค่าเทอมและอุปกรณ์การเรียนของน้อง",
    choices: [
      { label: "ช่วยค่าเรียนเต็มจำนวน", sub: "−7,500 ฿ · ฉลาด +1", cash: -7500, iq: 1 },
      { label: "ช่วยสมทบครึ่งหนึ่ง", sub: "−3,500 ฿", cash: -3500 },
      { label: "ขอเลื่อนไปเดือนหน้า", sub: "ไม่เสียเงิน · เสี่ยง +2%", risk: 2 },
    ],
  },
];

let activeLifeEvent = null;

function findGreyMarryPartner() {
  for (const j of p.lovers || []) {
    const l = p.links?.[j];
    const c = typeof career === "function" ? career(j) : null;
    if (!l || l.away || !c) continue;
    const t = typeof normalizeBizTrack === "function" ? normalizeBizTrack(c.track) : c.track;
    if ((t === "ธุรกิจสีเทา" || t === "ธุรกิจมืด" || t === "ท้องถิ่นและอิทธิพล" || t === "สายลุย") && p.day - (l.start || 1) > 5) {
      return j;
    }
  }
  return null;
}

function maybeScheduleLifeEventOnAdvance() {
  if (p.done || p.ev === "jail") return;
  if (!p.greyMarryDone && p.day >= 22) {
    const partnerJ = findGreyMarryPartner();
    if (partnerJ !== null) {
      activeLifeEvent = { kind: "grey_marry", partnerJ };
      return;
    }
  }
  if (p.singleMom) {
    p.nextChildEvDay ??= p.day + 5 + rand(4);
    if (p.day >= p.nextChildEvDay) {
      const count = 1 + rand(2); // 1 to 2 events per 3-7 day window
      p.childQueue = (p.childQueue || 0) + count;
      p.nextChildEvDay = p.day + 5 + rand(4);
    }
    if ((p.childQueue || 0) > 0) {
      p.childQueue--;
      const ev = CHILD_EVENTS[rand(CHILD_EVENTS.length)];
      activeLifeEvent = { kind: "child", ev };
      return;
    }
  }
  if (p.day >= 5 && rand(100) < 12) {
    const ev = FAMILY_EVENTS[rand(FAMILY_EVENTS.length)];
    activeLifeEvent = { kind: "family", ev };
  }
}

function drawLifeSpecial() {
  if (!activeLifeEvent) return false;
  const pop = $("eventPop");
  pop.hidden = false;
  pop.classList.toggle("lifeStage", true);
  pop.classList.toggle("purpleRoom", false);
  pop.querySelector(".episode").scrollTop = 0;
  $("resume").hidden = true;
  $("receipt").hidden = true;
  $("dmList").hidden = true;
  $("dmAnswer").hidden = true;
  $("seatInfo").hidden = true;
  $("later").hidden = true;
  for (const id of ["workBar", "dock", "fight"]) $(id).inert = true;
  pop.style.backgroundImage = "";
  if (typeof showCast === "function") showCast();

  if (activeLifeEvent.kind === "grey_marry") {
    const j = activeLifeEvent.partnerJ;
    const l = p.links?.[j];
    const smartEnough = p.iq >= 80;
    pop.dataset.tone = "bad";
    $("tag").textContent = "ความสัมพันธ์สายสีเทา · ข้อเสนอแต่งงาน";
    html("bubble", personIcon(j) + esc((l?.name || "คนรัก") + " · ฉันรักเธอที่สุด... อยากแต่งงานด้วยจริง ๆ นะ"));
    $("story").textContent = smartEnough
      ? "อีกฝ่ายขอแต่งงานพร้อมข้อเสนอเงินก้อน 350,000 ฿ (ฉลาด >= 80 ทำให้คุณรู้ทันและเลือกทางอื่นได้)"
      : "⚠ ความฉลาดน้อยกว่า 80! คุณหลงเชื่อคำหวานและถูกบังคับให้ต้องเลือกตกลงแต่งงาน";
    html(
      "cards",
      [
        card(["", "1. ตกลงแต่งงาน", "+350,000 ฿ · เป็นแม่เลี้ยงเดี่ยว (+10,000 ฿/วัน เพิ่มขั้นบันไดจนจบเกม)"], 0, "resolveLifeEvent", false),
        card(["", "2. ปฏิเสธแบบรู้ทัน", "ต้อง ฉลาด >= 80 · ไม่เป็นแม่เลี้ยงเดี่ยว · เสี่ยง −4%"], 1, "resolveLifeEvent", !smartEnough),
        card(["", "3. ซ้อนแผนตลบหลัง", "ต้อง ฉลาด >= 80 · +25,000 ฿ · ความเสี่ยง +30% · ธุรกิจมืด +6%"], 2, "resolveLifeEvent", !smartEnough),
      ].join(""),
    );
    return true;
  }

  const { ev } = activeLifeEvent;
  pop.dataset.tone = "bad";
  $("tag").textContent = ev.title;
  html("bubble", npc(ev.npcIdx % 14) + esc(ev.speech));
  $("story").textContent = ev.desc;
  html(
    "cards",
    ev.choices
      .map((ch, i) => {
        const cost = ch.cash < 0 ? Math.abs(ch.cash) : 0;
        const disabled = (cost > 0 && p.cash < cost) || (ch.energy && p.energy <= Math.abs(ch.energy));
        return card(["", ch.label, ch.sub], i, "resolveLifeEvent", disabled);
      })
      .join(""),
  );
  return true;
}

function resolveLifeEvent(i) {
  if (!activeLifeEvent) return;
  if (activeLifeEvent.kind === "grey_marry") {
    if (i > 0 && p.iq < 80) return;
    p.greyMarryDone = true;
    if (i === 0) {
      p.cash += 350000;
      p.singleMom = true;
      p.singleMomFixed = true;
      p.singleMomDay = p.day;
      p.nextChildEvDay = p.day + 5 + rand(4);
      p.note = "💍 ตกลงแต่งงาน (+350,000 ฿) · กลายเป็นแม่เลี้ยงเดี่ยว (ค่าเลี้ยงดูลูกเริ่มต้น 10,000 ฿/วัน)";
      sound("coin");
    } else if (i === 1) {
      p.risk = clamp(p.risk - 4);
      p.note = "ปฏิเสธคำขอแต่งงานได้ทัน · ความเสี่ยง −4%";
    } else {
      p.cash += 25000;
      p.risk = clamp(p.risk + 30);
      if (typeof bizState === "function") {
        const b = bizState();
        b.heat = clamp((b.heat || 0) + 6);
      }
      p.note = "ซ้อนแผนตลบหลัง (+25,000 ฿ · ความเสี่ยง +30% · ธุรกิจมืด +6%)";
      sound("coin");
    }
    activeLifeEvent = null;
    for (const id of ["workBar", "dock", "fight"]) $(id).inert = false;
    check();
    render();
    return;
  }

  const ch = activeLifeEvent.ev.choices[i];
  if (!ch) return;
  if (ch.cash) p.cash = Math.max(0, p.cash + ch.cash);
  if (ch.energy) p.energy = clamp(p.energy + ch.energy);
  if (ch.iq) p.iq = clamp(p.iq + ch.iq);
  if (ch.luck) p.luck = clamp(p.luck + ch.luck);
  if (ch.beauty) p.beauty = clamp(p.beauty + ch.beauty);
  if (ch.risk) p.risk = clamp(p.risk + ch.risk);
  p.note = activeLifeEvent.ev.title + " · " + ch.label + " (" + ch.sub + ")";
  activeLifeEvent = null;
  for (const id of ["workBar", "dock", "fight"]) $(id).inert = false;
  check();
  render();
}
