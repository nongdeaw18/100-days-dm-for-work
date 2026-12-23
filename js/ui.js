const main = document.querySelector("main"),
  modal = $("modal"),
  panel = $("panel"),
  html = (id, v) => ($(id).innerHTML = v);
const button = (label, action, disabled = false, cls = "") =>
  '<button class="' +
  cls +
  '" onclick="' +
  action +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  label +
  "</button>";
const originalIcon = (j) =>
  '<div class="head" style="background-position:' +
  ((j % 4) * 100) / 3 +
  "% " +
  (Math.floor(j / 4) * 100) / 3 +
  '%"></div>';
function npc(j){
 const customPhoto=typeof cfg!=="undefined"?cfg?.personPhotos?.[j]:"";
 if(customPhoto)return '<img class="head" src="'+esc(customPhoto)+'" alt="" style="object-fit:cover">';
 const id=[16,51,80,26,0,55,21,4,12,8,11,50,35,36,13,26][j%16]
 const c=id&&career(100+id)
 return c?careerIcon(c):originalIcon(j%16)
}
function gameNotice(message, ask=false){
  const dialog=document.createElement("dialog");
  dialog.className="notice";
  dialog.innerHTML='<h2>'+(ask?"ยืนยันการเลือก":"แจ้งเตือน")+'</h2><p></p><form method="dialog">'+
    (ask?'<button value="cancel" autofocus>ยกเลิก</button>':'')+
    '<button class="gold" value="yes">'+(ask?"ยืนยัน":"ตกลง")+'</button></form>';
  dialog.querySelector("p").textContent=message;
  document.body.append(dialog);
  return new Promise(resolve=>{
    dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==="yes")};
    dialog.showModal();
  });
}
const gameConfirm=message=>gameNotice(message,true);
function show(title, body, wide = false) {
  modal.className = wide ? "wide" : "";
  panel.innerHTML =
    button("×", "modal.close()", false, "close") +
    "<h2>" +
    esc(title) +
    "</h2>" +
    body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const music = new Audio();
music.loop = true;
music.volume = 0.18;
function playCustomSound(src) {
  if (localStorage.quiet === "1" || !src) return;
  const a = new Audio(src);
  a.volume = 0.32;
  a.play().catch(() => {});
}
function sound(name) {
  if (localStorage.quiet !== "1") {
    const custom = typeof cfg !== "undefined" ? cfg?.charAudio?.[name] : "";
    let a = new Audio(custom || ("assets/audio/sfx/" + name + ".mp3"));
    a.volume = 0.28;
    a.play().catch(() => {});
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest("button")) sound("tap");
});
function bgm() {
  const isCrisis = eventVisible() && cfg.events[p.ev]?.[4];
  const venueTrack = !isCrisis && typeof cfg !== "undefined" ? cfg?.venueBgm?.[p?.venue] : "";
  const custom = venueTrack || (typeof cfg !== "undefined" ? cfg?.charAudio?.[isCrisis ? "bgm_crisis" : "bgm_day"] : "");
  let file = custom || ("assets/audio/bgm/bgm_" + (isCrisis ? "crisis" : "day") + ".mp3");
  if (!music.src.endsWith(file) && music.src !== file) music.src = file;
  if (localStorage.quiet === "1") music.pause();
  else music.play().catch(() => {});
}
function blink() {
  if (
    p &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.hidden &&
    !modal.open &&
    $("gif").hidden
  ) {
    let c = $("face");
    paint(c, +c.dataset.pose, true);
    setTimeout(() => paint(c, +c.dataset.pose), 115);
  }
  setTimeout(blink, 2400 + rand(3800));
}
function art() {
  main.dataset.mode=eventVisible()?p.ev:p.venue===1?"karaoke":p.venue?"venue":"beach";
  let k = eventVisible() ? p.ev : "dm",
    e = cfg.events[k] || cfg.events.dm,
    bad = e[4],
    happy =
      (chapter()&&!bad)||k === "gift" || upgrade || (p.played && p.note.includes("+") && !bad);
  let pose = p.rose&&roseDay()>=4?6:happy ? 7 : bad ? 6 : 8,
    area = p.venue&&k==="dm"?1:e[5],
    file = ["day", "night", "jail", "closet"][area];
  const customVenueBg = !eventVisible() && typeof venueBg === "function" ? venueBg(p.venue) : "";
  if (customVenueBg) {
    $("room").style.backgroundImage = "url(" + customVenueBg + ")";
    $("room").style.backgroundSize = "cover";
    $("room").style.backgroundPosition = "center";
  } else {
    $("room").style.backgroundPosition =
      (area % 2) * 100 + "% " + Math.floor(area / 2) * 100 + "%";
    $("room").style.backgroundImage = "url(assets/backgrounds/rooms.webp)";
    $("room").style.backgroundSize = "200% 200%";
  }
  let bg = new Image();
  bg.onload = () => {
    if ((eventVisible()?p.ev:"dm") === k && !customVenueBg) {
      $("room").style.backgroundImage = "url(" + bg.src + ")";
      $("room").style.backgroundSize = "cover";
    }
  };
  if(window.useCustomBackgrounds && !customVenueBg) bg.src = "assets/backgrounds/bg_" + file + ".png";
  const moodKey = k === "jail" ? "hurt" : happy ? "happy" : bad ? "crisis" : "idle";
  const customMood = cfg?.moodMedia?.[moodKey];
  const dressCharImg = p.customDress
    ? (cfg?.customItems || []).find((x) => x.id === p.customDress)?.charImg
    : cfg?.itemMedia?.[p.dress]?.charImg;
  const selectedCharImg = p.customChar
    ? (cfg?.customChars || []).find((x) => x.id === p.customChar && x.enabled !== false)?.img
    : "";
  const stageImg = customMood || dressCharImg || selectedCharImg;
  if (stageImg) {
    $("gif").src = stageImg;
    $("gif").hidden = false;
  } else {
    $("gif").hidden = true;
    paint($("face"), pose);
  }
  $("actor").style.animation =
    "breathe 4s ease-in-out infinite, " +
    (bad
      ? "shake .13s 4"
      : happy
        ? "win .5s 2"
        : "pace 14s ease-in-out infinite");
  if (k === "jail") sound("siren");
}
let changingDay=false;
function tick() {
  if(changingDay)return;
  if (!$("ring").hidden) return;
  if (!p || p.done) return;
  if (catchUp()) return render();
  let t = Math.ceil((p.next - Date.now()) / 1000);
  $("clock").textContent =
    "อีก " +
    [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
      .map((x) => ("0" + x).slice(-2))
      .join(":");
}
function card(a, i, fn = "act", disabled = false) {
  let [icon, label, m, r, en, iq, luck, beauty, end] = a;
  let info =
    typeof m === "string"
      ? m
      : [m, r, en, iq, luck, beauty]
          .map((v, j) =>
            v
              ? ["฿ ", "เสี่ยง ", "อดทน ", "ฉลาด ", "ดวง ", "สวย "][j] +
                (v > 0 ? "+" : "") +
                num(v) +
                (j === 1 ? "%" : "")
              : "",
          )
          .filter(Boolean)
          .join(" · ") || "ไม่มีค่าใช้จ่าย";
  return button(
    "<em>" +
      icon +
      "</em><strong>" +
      esc(label) +
      "</strong><small class='" + (end?"fatal":"") + "'>" +
      esc(end ? "จบเกมทันที" : info) +
      "</small>",
    fn + "(" + i + ")",
    disabled,
  );
}
function pendingSpecial(){
  return !p.done && (p.ev==="jail" || (!p.played && p.ev!=="dm" && cfg.events[p.ev]?.[0]));
}
function eventVisible(){
  return pendingSpecial() && (p.ev==="jail" || p.deferredEvent!==p.day+":"+p.ev);
}
function laterEvent(){
  if(["jail","pressure","collision"].includes(p.ev) || forcedWorstChoice()>=0 || !eventVisible())return;
  p.deferredEvent=p.day+":"+p.ev;
  render();
}
function resumeEvent(){
  delete p.deferredEvent;
  render();
}
let receiptTimer,lastReceipt;
function drawSpecial(){
  const pop=$("eventPop"),jail=p.ev==="jail",visible=!!eventVisible();
  pop.hidden=!visible;
  $("scene").dataset.emotion="";
  pop.classList.toggle("lifeStage",visible&&!jail);
  pop.classList.toggle("purpleRoom",!!chapter()&&privateRoom(chapter()));
  pop.querySelector(".episode").scrollTop=0;
  $("resume").hidden=visible||!pendingSpecial();
  $("receipt").hidden=true;
  $("dmList").hidden=visible;
  for(const id of ["workBar","dock","fight"])$(id).inert=visible;
  $("seatInfo").hidden=!p.venue || visible || !!p.done;
  $("seatInfo").textContent=p.venue?seatStatus():"";
  for(const id of ["tag","story","bubble","cards"])html(id,"");
  clearTimeout(receiptTimer);
  const stamp=p.day+":"+p.note;
  if(!visible){
    if(typeof drawBizSpecial==="function"&&drawBizSpecial())return;
    if(typeof drawLifeSpecial==="function"&&drawLifeSpecial())return;
    if(!p.done && p.note && stamp!==lastReceipt){
      $("receipt").textContent=p.note;
      $("receipt").hidden=false;
      receiptTimer=setTimeout(()=>$("receipt").hidden=true,3100);
      lastReceipt=stamp;
    }
    return;
  }
  const e=cfg.events[p.ev];
  if(!e)return;
  const colStory=p.ev==="collision"&&typeof activeCollisionStory==="function"?activeCollisionStory():null;
  const baseMedia=cfg.eventMedia?.[p.ev]||{};
  const media={...baseMedia,img:colStory?.img||baseMedia.img,bg:colStory?.bg||baseMedia.bg};
  const forced=forcedWorstChoice();
  const req=specialStatReq();
  pop.dataset.tone=media.bubbleTone||(e[4]||forced>=0?"bad":"good");
  if(media.bg){
    pop.style.backgroundImage='linear-gradient(rgba(14,10,24,.72),rgba(14,10,24,.88)), url('+media.bg+')';
    pop.style.backgroundSize='cover';
    pop.style.backgroundPosition='center';
  }else if(["wife_hunt","bar_fight","gossip"].includes(p.ev)){
    const bgMap={wife_hunt:'radial-gradient(circle at 20% 20%,rgba(220,38,38,.45),rgba(20,10,32,.92))',bar_fight:'radial-gradient(circle at 80% 20%,rgba(234,88,12,.45),rgba(18,12,28,.92))',gossip:'radial-gradient(circle at 50% 20%,rgba(168,85,247,.4),rgba(18,12,28,.92))'};
    pop.style.backgroundImage=bgMap[p.ev]+', url(assets/backgrounds/'+(p.venue===1?'karaoke':'special')+'.webp)';
    pop.style.backgroundSize='cover';
    pop.style.backgroundPosition='center';
  }else{
    pop.style.backgroundImage='';
  }
  $("later").hidden=jail||["pressure","collision"].includes(p.ev)||forced>=0;
  $("tag").textContent=colStory?.title||e[1];
  const evArt=media.img?'<img class="head" src="'+esc(media.img)+'" alt="" style="object-fit:cover">':(p.ev==="audit"?"":(p.ev==="collision"?bonds().pair.map(personIcon).join(""):(["wife_hunt","bar_fight","gossip"].includes(p.ev)?'<img class="head" src="assets/gifs/characters/'+(p.ev==="wife_hunt"?"crisis_office":p.ev==="bar_fight"?"alert_office":"idle_office")+'.gif" alt="">':(jail||p.ev==="gift"||!p.lovers.length?npc(jail?15:p.ev==="gift"?14:p.day%14):personIcon(p.lovers[0])))));
  html("bubble", evArt+esc(colStory?.bubble||e[2]));
  if(media.sound)playCustomSound(media.sound);
  const courtRound = jail && p.arrests === 5;
  const tm = typeof eventTrackMod === "function" ? eventTrackMod() : 1;
  const trackHint = !jail && p.eventTrack && tm !== 1 ? (tm < 1 ? " • 🛡️ แฟน/กิ๊กชนะทางสาย" + p.eventTrack + " (-28%)" : " • ⚡ แพ้ทางสาย" + p.eventTrack + " (+25%)") : "";
  $("story").textContent=(courtRound?"⚖️ คุณต้องไปขึ้นศาลและเคลียร์คดี (โดนจับครบ 5 ครั้ง เสีย 10 วันโดยไม่มีเงื่อนไข)":storyText()+(jail?" • ⚖️ โดนจับ "+((p.arrests||0)>5?(p.arrests-5)+"/5 (รอบที่ 2/2)":(p.arrests||0)+"/5 (รอบที่ 1/2)"):"")+trackHint)+(forced>=0?" • ⚠ ค่าพลังไม่พอ (ต้อง สวย "+req.beauty+" · อดทน "+req.energy+" · ฉลาด "+req.iq+" · ดวง "+req.luck+") บังคับเลือกทางที่เสี่ยงที่สุด!":"");
  if(!jail)showCast();
  const options=courtRound?[["⚖️","คุณต้องไปขึ้นศาลและเคลียร์คดี","เสีย 10 วัน (ไม่มีเงื่อนไข)"]]:jail?[["⚖️","จ้างทนาย","เลือก 4 ระดับ"],["💸","ประกันตัว",num(legalFee(15000))+" ฿ · ฉลาด ≥40"],["🔒","รอปล่อยตัว","ข้าม 8 วัน"]]:
    p.ev==="lotto"?cfg.tickets.map(n=>["🎟️","ซื้อสลาก",num(n)+" ฿"]):eventOptions();
  html("cards",options.map((a,i)=>card(a,i,jail?"jailChoice":"act",
     forced>=0 ? i!==forced : ((chapter()&&p.cash+a[2]<0)||(p.ev==="wife_hunt"&&((i===0&&!canGuardWifeHunt())||(i===1&&p.cash<wifeHuntLawyerCost())))||(p.ev==="exposure"&&i===0&&!p.protection)||(p.ev==="audit"&&p.cash+a[2]<0)||(jail&&i===1&&(p.iq<40||p.cash<legalFee(15000)))||(p.ev==="lotto"&&p.cash<cfg.tickets[i])))).join(""));
}
function render() {
  modal.close();
  $("pageView").hidden=true;
  if(previewMode)$("demoMenu").hidden=false;
  book();
  unlockVenues();
  save();
  soundState();
  workBar();
  bgm();
  if (typeof enforceVenueDress === "function") enforceVenueDress();
  if (!cfg.events[p.ev]) p.ev = "dm";
  let k = p.ev,
    e = cfg.events[k],
    jail = k === "jail";
  if (!p.done && staleStory() && !p.played) {
    p.ev = "dm";
    return render();
  }
  const themeInfo = typeof currentTheme === "function" && currentTheme().id !== "normal" ? "<small>" + esc(currentTheme().label) + "</small>" : "";
  const arrestInfo = (p.arrests || 0) > 0 ? "<small>⚖️ จับ " + (p.arrests >= 5 ? (p.arrests - 5) + "/5 รอบ 2" : p.arrests + "/5") + "</small>" : "";
  html("day", p.day + " <small>/ 100</small>" + themeInfo + arrestInfo);
  $("fight").hidden=previewMode||!rule("pvp")||!!p.done;$("fight").innerHTML="⚔ PvP"+(p.badge?"<small>"+esc(p.badge)+"</small>":"");
  html("cash", num(p.cash) + " บาท");
  drawGauge();
  html(
    "stats",
    [
      "❤️ อดทน " + p.energy,
      "🧠 ฉลาด " + p.iq,
      "🎲 ดวง " + p.luck,
      "✨ สวย " + p.beauty,
    ]
      .map((s) => "<div>" + s + "</div>")
      .join(""),
  );
  clientNotice();
  drawSpecial();
  html(
    "dock",
    [
      p.rose?"🥀 สุขภาพ":p.health?"🩺 "+healthNames[p.health]:"💼 รับงาน",
      "❤️ แฟน/กิ๊ก",
      (typeof isBizMode==="function"&&isBizMode())?"✦ เลือกธุรกิจ":"👗 ร้านค้า",
      "🌙 เข้านอน",

    ]
      .map((s, i) =>
        button(
          "<span>" + s.split(" ")[0] + "</span>" + s.slice(s.indexOf(" ") + 1),
          "menu(" + i + ")",
          jail && i < 4,
        ),
      )
      .join(""),
  );
  art();
  if (p.done) {
    upgrade = false;
    $("clock").textContent = "จบเกม";

    return ending();
  }
  if (upgrade) {
    upgrade = false;
    show(
      "👑 เลื่อนคลาส · Tier " + p.tier,
      '<div class="fit"><canvas width="480" height="480" id="up"></canvas></div><h2>ปลดล็อก ' +
        slots() +
        " ช่อง</h2>ฉลาด +5 · ดวง +3 · รายได้เพิ่ม " +
        (p.tier - 1) * 7.5 +
        "%" +
        button("เล่นต่อ", "modal.close()", false, "gold"),
    );
    paint($("up"), 7);
  }
  if (p.singleMomPopup && !p.done && !modal.open) {
    delete p.singleMomPopup;
    if (typeof gameNotice === "function") {
      gameNotice("👶 สุดท้ายเราก็เป็นแม่เลี้ยงเดี่ยว\nต้องทำงานหาเงินเลี้ยงลูกต่อไป! (ค่าเลี้ยงดูลูกเพิ่ม +50% ของค่าใช้จ่ายปกติ)");
    }
  }
  tick();
}
function ending() {
  const endImg = p.done > 0 && p.done <= 8 ? cfg.endingMedia?.[p.done - 1] : "";
  show(
    "บทสรุป · วันที่ " + p.day,
    (endImg ? '<img class="dashPreview" src="' + esc(endImg) + '" alt="" style="max-height:220px;margin:0 auto 10px">' : "") +
    "<h2>" +
      esc(p.note) + " • "+moodPath() +
      "</h2>"+(p.done===100&&p.future?"เส้นทางใหม่กับ"+esc(p.future)+"<br>":"") +
      esc(rank()) +
      " · " +
      score() +
      " คะแนน" +
      button("กลับหน้าล็อกอิน", "leaveGame()", false, "gold") +
      button("เริ่มรอบใหม่", "restart()"),
  );
}
async function restart() {
  if (await gameConfirm("เริ่มรอบใหม่แทนเซฟนี้?")) {
    p = {...fresh(p.name),badge:p.badge};
    render();creator();
  }
}
function jailChoice(i) {
  if (p.arrests === 5) return release(10, 0);
  if (i === 2) return release(8, 0);
  if (i === 1 && p.iq >= 40) return release(2, legalFee(15000));
  show(
    "⚖️ เลือกทนาย",
    cfg.lawyers
      .map(([c,n])=>[legalFee(c),n]).map(([cost, n], j) =>
        button(
          "ระดับ " +
            (j + 1) +
            " · " +
            cost +
            " ฿ · เหลือ " +
            Math.max(0, 8 - n) +
            " วัน",
          "release(" + Math.max(0, 8 - n) + "," + cost + ")",
          p.cash < cost,
          "gold",
        ),
      )
      .join("") +
      "<p>ทางเลือกฉุกเฉินในเกม" + (p.escaped ? " (ใช้สิทธิ์แล้ว)" : " (ใช้ได้ 1 ครั้งตลอดเกม)") + "</p>" +
      button(
        "ใบมรณบัตรปลอม · 65,000 ฿ เสียคู่ 60%",
        "escapeCase(true)",
        p.escaped || p.cash < 65000,
      ) +
      button(
        "หนีออกนอกประเทศ · 95,000 ฿ เสียคู่ทั้งหมด คะแนน −35%",
        "escapeCase(false)",
        p.escaped || p.cash < 95000,
      ),
  );
}
function restPreview() {
  const after = restedRisk(), drop = p.risk - after;
  return `<div class="restCard">
    <div>🌙 ความเสี่ยงหลังพักผ่อน <b>${drop ? "ลด " + drop + " จุด" : "ต่ำสุดแล้ว"}</b></div>
    <strong>${p.risk}%　→　<em>${after}%</em></strong>
    <div class="restTrack"><div style="width:${after}%"></div><i style="width:${drop}%"></i></div>
  </div>`;
}
const careCost = () => 500 + (p.tier - 1) * 500 + (p.unlockedVenue || 0) * 250;
function rest(i) {
  if(changingDay || p.ev==="jail" || p.done)return;
  if(catchUp())return render();
  if (i === 1) {
    const cost = careCost();
    if (p.care || p.cash < cost) return;
    p.care = true;
    p.cash -= cost;
    p.beauty = clamp(p.beauty + 12);
    p.note = "ดูแลตัวเองแล้ว";
    render();
    return menu(3);
  }
  if (i === 3) {
    if (p.ritual) return;
    p.ritual = true;
    p.luck = clamp(p.luck + 8);
    p.iq = clamp(p.iq - 4);
    p.note = "🔮 บูชาสายมู · ดวง +8 · ฉลาด −4";
    render();
    return menu(3);
  }
  if (i === 4) {
    if (p.readNight || p.energy <= 5) return;
    p.readNight = true;
    p.iq = clamp(p.iq + 8);
    p.energy = clamp(p.energy - 5);
    p.beauty = clamp(p.beauty - 4);
    p.note = "📖 อ่านหนังสือก่อนนอน · ฉลาด +8 · อดทน −5 · สวย −4";
    render();
    return menu(3);
  }
  return nightfall(i);
}
async function nightfall(i){
  const before=p.risk;
  changingDay=true;
  modal.close();
  main.inert=true;
  const shade=document.createElement("div");
  shade.id="nightfall";
  shade.setAttribute("role","status");
  document.body.append(shade);
  const short=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade=async(a,b,ms)=>{
    shade.style.opacity=b;
    if(shade.animate)await shade.animate([{opacity:a},{opacity:b}],{duration:short?70:ms,easing:"ease-in-out"}).finished.catch(()=>{});
  };
  try{
    await fade(0,1,520);
    advance(i===2);
    p.next=Date.now()+period();
    render();
    if(modal.open){
      modal.inert=true;
      modal.append(shade);
    }
    shade.innerHTML='<div>✦<br><strong>'+(p.done?'สิ้นสุดการเดินทาง':'วันที่ '+p.day)+'</strong><br>'+(p.done?'':i===2?'ผ่านคืนที่ไม่ได้นอน':'เช้าวันใหม่')+(p.lastDailyCosts?'<br><small style="font-size:.78em;opacity:.9">'+esc(p.lastDailyCosts)+'</small>':'')+'</div>';
    await new Promise(resolve=>setTimeout(resolve,short?220:700));
    await fade(1,0,650);
  }finally{
    shade.remove();
    modal.inert=main.inert=changingDay=false;
    if (p.singleMomPopup && !p.done && !modal.open) {
    delete p.singleMomPopup;
    if (typeof gameNotice === "function") {
      gameNotice("👶 สุดท้ายเราก็เป็นแม่เลี้ยงเดี่ยว\nต้องทำงานหาเงินเลี้ยงลูกต่อไป! (ค่าเลี้ยงดูลูกเพิ่ม +50% ของค่าใช้จ่ายปกติ)");
    }
  }
  if (p.ofForgottenCutscene && !p.done && !modal.open) {
    delete p.ofForgottenCutscene;
    show(
      "อดีตของฉันทุกคนได้ลืมไปหมดแล้ว",
      '<div class="bizFateCard"><img class="bizFateArt" src="assets/backgrounds/rooms.webp" alt="">' +
        '<p class="bizFateQuote">“อดีตของฉันทุกคนได้ลืมไปหมดแล้ว”</p>' +
        '<div class="lifeSummary">ครบ 20 วันแล้ว — ราคาสินค้า กิจการ และค่ากินอยู่กลับมาเป็นราคาปกติ (×1.0)</div>' +
        button("ก้าวเดินต่อไป", "modal.close()", false, "gold") +
        "</div>",
    );
  }
  tick();
  }
  if (i === 0 && before > p.risk && !p.done && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("risk").querySelector(".risk-now")?.animate(
      [{width:before+"%"},{width:p.risk+"%"}],{duration:1150,easing:"ease-out"});
    $("risk").querySelector("span")?.animate([{color:"#71ffcc"},{color:"#71ffcc"},{color:"#ffad94"}],2500);
  }
}
function menu(i) {
  $("pageView").hidden=true;
  if (p.done) return ending();
  if(previewMode&&i===4)return demoList();
  if (i === 0) return p.health||p.rose?healthShop():dmInbox();
  if(i===1)return relationships();
  if (i === 2) return (typeof isBizMode === "function" && isBizMode()) ? bizEntry() : shop(0);
  if (i === 3) {
    const sm = cfg.sleepMedia || {};
    const sleepBanner = (sm.bg || sm.img)
      ? '<div class="activityBanner"' + (sm.bg ? ' style="background-image:linear-gradient(rgba(12,16,36,.52),rgba(12,16,36,.84)),url(' + esc(sm.bg) + ')"' : '') + '>' + (sm.img ? '<img class="bannerArt" src="' + esc(sm.img) + '" alt="">' : '') + '<div class="bannerMeta"><strong>🌙 พักผ่อนก่อนจบวัน</strong></div></div>'
      : '';
    const customSleepHtml = (cfg.customSleepActions || []).filter((a) => a && a.enabled !== false).map((a) => {
      const done = a.oncePerDay && p.sleepDone?.[a.id] === p.day;
      const cost = Number(a.price || 0);
      const stats = formatStatTags(a);
      return button((a.icon || "🌙") + " " + esc(a.name) + (cost ? " · " + num(cost) + " ฿" : "") + (stats ? " · " + esc(stats) : ""), "runCustomSleep('" + esc(a.id) + "')", done || p.cash < cost);
    }).join("");
    return show(
      "🌙 เข้านอน",
      sleepBanner +
      (p.venue?esc(venueName(p.venue))+" • "+seatStatus()+"<br>":"")+"<div>เมื่อเปลี่ยนวัน อีเวนต์ที่ค้างอยู่จะถูกข้าม</div>" +
        (p.lovers.length?"<p>💔 โอกาสรถไฟชนกัน "+bonds().chance+"% • เปลี่ยนวันแล้วสุ่มได้อีก "+B().limit+" ครั้ง</p>":"")+
        button("ดูแลตัวเอง · " + num(careCost()) + " ฿ สวย +12", "rest(1)", p.care || p.cash<careCost()) +
        button("🔮 บูชาสายมู · ดวง +8 ฉลาด −4", "rest(3)", p.ritual) +
        button("📖 อ่านหนังสือก่อนนอน · ฉลาด +8 อดทน −5 สวย −4", "rest(4)", p.readNight || p.energy<=5) +
        customSleepHtml +
      restPreview() + '<p style="font-size:.82em;margin:.25em 0">💸 จบวันจ่าย: ' + (!p.life?.house ? '🏠 ค่าหอพัก ' + num(dailyDormCost()) + ' ฿ · ' : '') + '🍱 ค่ากินอยู่ ' + num(dailyPersonalCost()) + ' ฿' + (p.singleMom ? ' · 👶 ค่าเลี้ยงดูลูก ' + num(dailyChildCost()) + ' ฿' : '') + (typeof dailyStudyCost === 'function' && dailyStudyCost() > 0 ? ' · 📚 ค่าเรียนรายวัน ' + num(dailyStudyCost()) + ' ฿' : '') + '</p>' + button("เข้านอน (จบวัน) · อดทน +15", "rest(0)", false, "gold") +
        button("อดนอน · ลูกค้าเพิ่ม +2 · เสี่ยงสลบ 30% · ไม่ลดความเสี่ยง", "rest(2)"),
    );
  }
  show(
    "เมนูเกม",
    button("📖 สมุดชีวิต • การเรียน","journal()",false,"gold")+'<div class="profile"><canvas width="480" height="480" id="profileArt"></canvas></div><h3>'+esc(p.name)+'</h3><p>' +
      esc(rank()) +
      " · " +
      score() +
      ' คะแนน</p><div class="grid">' +
      button("ออกจากเกม", "leaveGame()",false,"gold") +
      button("เริ่มรอบใหม่", "restart()") +
      button("⚙ แดชบอร์ดแอดมิน", "openAdminAuth()") +
      "</div>",
  );
  paint($("profileArt"),7);
}
const loanGangs = ["🏍️ แก๊งหมวกกันน็อก", "🛻 กระบะเก็บหนี้", "🕶️ มาเฟียประจำถิ่น", "💋 ทรงซ้อลายล้น"];
function activeLoanGangs(){
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : null;
  return lc?.gangs?.length ? lc.gangs : loanGangs.map((name) => ({ name, img: "" }));
}
function currentLenderObj(){
  const list = activeLoanGangs();
  const names = list.map((g) => g.name);
  if (p.loan?.lender) return list.find((g) => g.name === p.loan.lender) || { name: p.loan.lender, img: "" };
  if (!p.loanOfferName || !names.includes(p.loanOfferName)) {
    p.loanOfferName = typeof drawFromBag === "function" ? drawFromBag("lenders", names) : names[rand(names.length)];
  }
  return list.find((g) => g.name === p.loanOfferName) || list[0];
}
function currentLender(){
  return currentLenderObj().name;
}
function loanBubble(){
  const box = $("dmAnswer");
  if (!box) return loanMenu(true);
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { amount: 20000, repay: 28000, days: 7, triggerCash: 5000 };
  const lender = currentLender();
  box.hidden = false;
  box.dataset.kind = "loan";
  if (p.loan) {
    const daysLeft = Math.max(0, p.loan.dueDay - p.day);
    html("dmAnswer",
      '<div class="dm-title"><b>' + esc(lender) + ' · ทวงหนี้ ' + num(p.loan.debt) + ' ฿</b><br>เหลือเวลาคืน ' + daysLeft + ' วัน (ครบกำหนดวันที่ ' + p.loan.dueDay + ')</div>' +
      '<small>ระหว่างเป็นหนี้: ทำงานหนักขึ้น 2 เท่า • คืนไม่ทันอาจโดนขายไต!</small>' +
      '<div>' + button("ยังไม่คืน", "focusedLoan=false;drawDM()") + button("💳 คืนหนี้ " + num(p.loan.debt) + " ฿", "focusedLoan=false;repayLoan()", p.cash < p.loan.debt) + '</div>'
    );
    return;
  }
  html("dmAnswer",
    '<div class="dm-title"><b>' + esc(lender) + ' · กู้นอกระบบ +' + num(lc.amount) + ' ฿</b><br>เงินสดเหลือ ' + num(p.cash) + ' ฿ (ต่ำกว่า ' + num(lc.triggerCash) + ' ฿)</div>' +
    '<small>คืน ' + num(lc.repay) + ' ฿ ภายใน ' + lc.days + ' วัน · ทำงานหนักขึ้น 2 เท่า · คืนไม่ทันอาจโดนขายไต!</small>' +
    '<div>' + button("ไม่เอา", "focusedLoan=false;drawDM()") + button("เอาเงิน +" + num(lc.amount) + " ฿", "focusedLoan=false;takeLoan()") + '</div>'
  );
}
function loanMenu(fromWarn = false){
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, repay: 28000, days: 7, triggerCash: 5000, bg: "" };
  if (lc.enabled === false && !p.loan) return gameNotice("ระบบกู้นอกระบบถูกปิดอยู่");
  const l = p.loan;
  const gObj = currentLenderObj();
  const lender = gObj.name;
  const daysLeft = l ? Math.max(0, l.dueDay - p.day) : 0;
  const banner = (lc.bg || gObj.img)
    ? '<div class="activityBanner"' + (lc.bg ? ' style="background-image:linear-gradient(rgba(16,12,20,.58),rgba(16,12,20,.88)),url(' + esc(lc.bg) + ')"' : '') + '>' + (gObj.img ? '<img class="bannerArt" src="' + esc(gObj.img) + '" alt="">' : '') + '<div class="bannerMeta"><strong>' + esc(lender) + '</strong></div></div>'
    : '';
  show(
    l ? lender + " · ทวงหนี้" : (fromWarn ? "⚠️ เงินสดต่ำกว่า " + num(lc.triggerCash) + " ฿ · " + lender : "💸 กู้นอกระบบ (" + lender + ")"),
    banner + '<div class="lifeSummary">' +
    (l
      ? '<b>⚠ ติดหนี้' + esc(lender) + ' ' + num(l.debt) + ' ฿</b><br>เหลือเวลาคืน <b>' + daysLeft + ' วัน</b> (ครบกำหนดวันที่ ' + l.dueDay + ')<br><small>ระหว่างเป็นหนี้: ทำงานหนักขึ้น 2 เท่า (อดทน −20/งาน) • ถ้าคืนไม่ทันอาจโดนจับไปขายไต!</small>'
      : '<b>' + esc(lender) + ' · เงินสดตอนนี้ ' + num(p.cash) + ' ฿</b><br><small>กู้ด่วน +' + num(lc.amount) + ' ฿ (ยอดคืน ' + num(lc.repay) + ' ฿ ภายใน ' + lc.days + ' วัน)<br>⚠ ระหว่างเป็นหนี้ต้องทำงานหนักขึ้น 2 เท่า และหากคืนไม่ทันอาจโดนขายไต!</small>') +
    '</div>' +
    (l
      ? button("💳 คืนหนี้ทั้งหมด · " + num(l.debt) + " ฿", "repayLoan()", p.done || p.cash < l.debt, "gold")
      : button("💸 กู้กับ" + esc(lender) + " +" + num(lc.amount) + " ฿", "takeLoan()", p.done || p.ev === "jail", "gold") +
        button(fromWarn ? "ไม่เอา (หาเงินเอง)" : "ปิด", "modal.close()"))
  );
}
function takeLoan(){
  if (catchUp()) return render();
  const lc = typeof defaultLoanConfig === "function" ? defaultLoanConfig(cfg) : { enabled: true, amount: 20000, repay: 28000, days: 7 };
  if (lc.enabled === false || p.done || p.ev === "jail" || p.loan) return;
  const lender = currentLender();
  p.cash += Number(lc.amount || 20000);
  p.loan = { lender, debt: Number(lc.repay || 28000), dueDay: p.day + Math.max(1, Number(lc.days || 7)) };
  delete p.loanOfferName;
  p.note = lender + " โอนแล้ว +" + num(lc.amount) + " ฿ (คืน " + num(p.loan.debt) + " ฿ ภายในวันที่ " + p.loan.dueDay + " · ทำงานหนักขึ้น 2 เท่า)";
  sound("coin");
  render();
}
function repayLoan(){
  if (catchUp()) return render();
  if (!p.loan || p.cash < p.loan.debt || p.done) return;
  const paid = p.loan.debt, lender = p.loan.lender || "เจ้าหนี้นอกระบบ";
  p.cash -= paid;
  delete p.loan;
  p.note = "✅ คืนหนี้" + lender + " ครบ " + num(paid) + " ฿ แล้ว";
  sound("coin");
  render();
}
function ofDailyIncome(){
  const roll = rand(100);
  let donate;
  if (roll < 65) donate = 50000 + rand(30001);
  else if (roll < 85) donate = 10000 + rand(40000);
  else donate = 80001 + rand(70000);
  return Math.round(donate / 100) * 100;
}
function onlyfansMenu(){
  const oc = typeof defaultOnlyfansConfig === "function" ? defaultOnlyfansConfig(cfg) : { enabled: true, postMin: 3500, postMax: 7000, postEnergy: 10, postRisk: 6, liveMin: 6500, liveMax: 12000, liveEnergy: 15, liveRisk: 12, bg: "", img: "" };
  if (oc.enabled === false && !p.onlyfans) return gameNotice("โหมดดาว OnlyFans ถูกปิดอยู่");
  const active = !!p.onlyfans;
  const banner = (oc.bg || oc.img)
    ? '<div class="activityBanner"' + (oc.bg ? ' style="background-image:linear-gradient(rgba(20,10,34,.52),rgba(20,10,34,.86)),url(' + esc(oc.bg) + ')"' : '') + '>' + (oc.img ? '<img class="bannerArt" src="' + esc(oc.img) + '" alt="">' : '') + '<div class="bannerMeta"><strong>📸 โหมดดาว OnlyFans</strong></div></div>'
    : '';
  show(
    "📸 โหมดดาว OnlyFans",
    banner + '<div class="lifeSummary"><b>' + (active ? "⭐ สถานะ: ดาว OnlyFans (เปิดช่องแล้ว)" : "ยังไม่เปิดช่อง OnlyFans") + "</b><br>" +
    (active ? "ผู้ติดตาม " + num(p.ofSubs || 0) + " คน · รายได้ประจำวัน " + num(ofDailyIncome()) + " ฿/วัน<br>" : "") +
    "<small>กติกา: รายได้สูงมาก แต่เกิดอีเวนต์ไม่ดีบ่อยขึ้น • มีแฟนได้แค่ 1 คน (ยกเว้นข้าราชการ/พยาบาล) และห้ามมีกิ๊ก</small></div>" +
    (!active
      ? button("⭐ สมัครเป็นดาว OnlyFans", "onlyfansToggle(true)", p.done || p.ev === "jail", "gold")
      : button("📸 โพสต์คอนเทนต์วันนี้ · +" + num(oc.postMin) + "~" + num(oc.postMax) + " ฿ (อดทน −" + oc.postEnergy + " · เสี่ยง +" + oc.postRisk + ")", "onlyfansAct(0)", p.done || p.ev === "jail" || p.ofPosted || p.energy <= oc.postEnergy, "gold") +
        button("🔴 ไลฟ์สดพิเศษ · +" + num(oc.liveMin) + "~" + num(oc.liveMax) + " ฿ (อดทน −" + oc.liveEnergy + " · เสี่ยง +" + oc.liveRisk + ")", "onlyfansAct(1)", p.done || p.ev === "jail" || p.ofPosted || p.energy <= oc.liveEnergy) +
        button("ปิดโหมดดาว OnlyFans", "onlyfansToggle(false)"))
  );
}
function onlyfansPastLeft(){
  if (p?.onlyfans) return 20;
  if (!p?.ofPastStart || p?.ofPastDone) return 0;
  return Math.max(0, 20 - (p.day - p.ofPastStart));
}
function onlyfansPriceMult(){
  const left = onlyfansPastLeft();
  if (left <= 0) return 1;
  return Number((1 + 4 * (left / 20)).toFixed(2));
}
function onlyfansPastBanner(){
  const left = onlyfansPastLeft();
  if (left <= 0) return "";
  if (p?.onlyfans) return '<div class="bizPastBanner">⏳ กำลังเป็นดาว OnlyFans · ของทุกชิ้นและค่ากินอยู่ ×5.0 เท่า (เริ่มนับถอยหลัง 20 วันเมื่อปิดโหมด)</div>';
  return '<div class="bizPastBanner">⏳ ประวัติดาว OnlyFans · เหลืออีก ' + left + ' วัน กว่าทุกคนจะลืมอดีต (ราคา ×' + onlyfansPriceMult().toFixed(1) + ' เท่า)</div>';
}
function onlyfansToggle(on){
  if (catchUp()) return render();
  if (p.done || p.ev === "jail") return;
  p.onlyfans = !!on;
  p.ofSubs ??= 25;
  if (on) {
    p.ofPastDone = false;
    delete p.ofPastStart;
  } else {
    p.ofPastStart = p.day;
    p.ofPastDone = false;
  }
  p.note = on ? "⭐ เข้าสู่โหมดดาว OnlyFans แล้ว! (ของทุกชิ้นและค่ากินอยู่ ×5 เท่า)" : "ออกจากโหมดดาว OnlyFans แล้ว · เริ่มนับถอยหลัง 20 วัน";
  render();
  onlyfansMenu();
}
function onlyfansAct(mode){
  if (catchUp()) return render();
  const oc = typeof defaultOnlyfansConfig === "function" ? defaultOnlyfansConfig(cfg) : { postMin: 3500, postMax: 7000, postEnergy: 10, postRisk: 6, liveMin: 6500, liveMax: 12000, liveEnergy: 15, liveRisk: 12 };
  const cost = Number(mode ? oc.liveEnergy : oc.postEnergy);
  if (!p.onlyfans || p.ofPosted || p.done || p.ev === "jail" || p.energy <= cost) return;
  p.ofPosted = true;
  p.energy = clamp(p.energy - cost);
  const subs = mode ? 50 + rand(51) : 25 + rand(31);
  const lo = Number(mode ? oc.liveMin : oc.postMin), hi = Math.max(lo, Number(mode ? oc.liveMax : oc.postMax));
  const pay = lo + rand(hi - lo + 1);
  const riskAdd = Number(mode ? oc.liveRisk : oc.postRisk);
  p.ofSubs = (p.ofSubs || 0) + subs;
  p.cash += pay;
  p.risk = clamp(p.risk + riskAdd);
  p.note = "📸 " + (mode ? "ไลฟ์สด OnlyFans" : "โพสต์คอนเทนต์ OnlyFans") + " +" + num(pay) + " ฿ · ผู้ติดตาม +" + subs;
  sound("coin");
  check();
  render();
  if (!p.done && p.ev === "dm") onlyfansMenu();
}
function audioToggle() {
  localStorage.quiet = localStorage.quiet === "1" ? "0" : "1";
  bgm();
  soundState();
}
function soundState(){
 const on=localStorage.quiet!=="1",btn=$("soundToggle");
 btn.textContent=on?"🔊":"🔇";
 btn.title=on?"ปิดเสียง":"เปิดเสียง";
 btn.setAttribute("aria-label",btn.title);
}
let _toastTimer;
function modalToast(msg){
  const host = $("panel");
  if (!host) return;
  host.querySelectorAll(".modalToast").forEach((el) => el.remove());
  const el = document.createElement("div");
  el.className = "modalToast";
  el.textContent = msg;
  host.prepend(el);
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.remove(), 2850);
}
function lottoDetails() {
  show(
    "🎟️ ลุ้นโชคประจำวัน",
    '<div class="lottery"><strong>แผงหวยป้าศรี</strong><div class="balls">' +
      [(p.day * 7) % 10, (p.day + 2) % 10, (p.day * 3 + 1) % 10]
        .map((n) => "<b>" + n + "</b>")
        .join("") +
      "</div><small>เลขประจำวัน · ใช้ตกแต่งเท่านั้น</small></div><p>เลือกสลาก 1 ใบ · โอกาสเท่ากันทุกใบ</p>" +
      cfg.lottery
        .map(([w, m]) => '<div class="row">×' + m + "<b>" + w + "%</b></div>")
        .join("") +
      cfg.tickets
        .map((n, j) =>
          button("🎫 " + num(n) + " ฿", "draw(" + j + ")", p.cash < n, "gold"),
        )
        .join(""),
  );
  modalToast("🔮 ยิ่งบูชา จะนำพาโชค");
}
function equip(j, tab) {
  if (p.done) return;
  const mult = typeof onlyfansPriceMult === "function" ? onlyfansPriceMult() : 1;
  const price = Math.round(cfg.prices[j] * mult);
  if (!p.owned.includes(j) || (j === 6 && !p.charges)) {
    if (p.cash < price) return;
    p.cash -= price;
    if (!p.owned.includes(j)) p.owned.push(j);
    if (j === 6) {
      p.charges = 3;
      p.acc = p.acc === 6 ? -1 : p.acc;
    }
    if(cfg.itemMedia?.[j]?.sound)playCustomSound(cfg.itemMedia[j].sound);
    else sound("coin");
  }
  if (j < 6) {
    p.dress = j;
    p.customDress = "";
  }
  else if (j === 7) p.armor = !p.armor;
  else {
    if (p.acc === 8) p.beauty = clamp(p.beauty - p.bonus);
    p.acc = p.acc === j ? -1 : j;
    if (p.acc === 8) {
      p.bonus = Math.min(10, 100 - p.beauty);
      p.beauty += p.bonus;
    }
  }
  render();
  shop(tab,j>=6?1:0);
}
async function init() {
  $("login").onsubmit = (e) => e.preventDefault();
  prepareLogin();
  const submit=document.querySelector('#login button');
  submit.disabled=true;
  seed = window.seedFallback;
  if (location.protocol !== "file:") {
    try {
      seed = await (await fetch("data/seed-data.json")).json();
    } catch {}
  }
  cfg = seed;
  try {
    let c = cloudEnabled?null:JSON.parse(localStorage.dmCfg || "null");
    if (valid(c)) cfg = c;
  } catch {}
  try {
    let c = previewMode?null:await remote();
    if (valid(c)) {
      for (let e of Object.values(c.events)) e[6] ??= [];
      cfg = c;
      if(!cloudEnabled)localStorage.dmCfg = JSON.stringify(c);
    }
  } catch {}
  if (typeof syncTrackGlobals === "function") syncTrackGlobals(cfg);
  if (typeof applyLoginTheme === "function") applyLoginTheme(cfg);
  paint($("cover"), 7, false, { dress: 0 });
  const renderBoard = (rows) =>
    html(
      "board",
      (rows || [])
        .slice(0, 5)
        .map(
          (x, i) =>
            "<p><span>" +
            (i + 1) +
            "　" +
            esc(x.name) +
            "<small>" +
            esc(x.rank) +
            "</small></span><b>" +
            x.points +
            "</b></p>",
        )
        .join("") || "",
    );
  renderBoard(JSON.parse(localStorage.dmBoard || "[]"));
  const lbBase = typeof rtdbOrigin === "function" ? rtdbOrigin() : "";
  if (lbBase && !previewMode) {
    fetch(lbBase + '/leaderboard.json?orderBy="points"&limitToLast=5', { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data !== "object") return;
        const rows = Object.values(data)
          .filter((x) => x && typeof x.name === "string" && typeof x.points === "number")
          .sort((a, b) => b.points - a.points);
        if (rows.length) renderBoard(rows);
      })
      .catch(() => {});
  }
  if(previewMode){$("welcome").classList.remove("loading");$("welcome").hidden=true;main.hidden=false;scenario(0);demoList();setInterval(tick,1000);blink();return}
  $('admin').disabled=false;submit.disabled=false;
  $("welcome").classList.remove("loading");
  $("login").onsubmit = async (e) => {
    e.preventDefault();
    if(submit.disabled)return;
    let n = $("user").value.trim(),isNew;
    if (!cfg) return gameNotice("กำลังโหลดข้อมูล");
    const pass=$("pass").value;
    if(!n||!/^[\p{L}\p{M}\p{N}_. -]{1,22}$/u.test(n)||(cloudEnabled&&pass.length<6))return gameNotice(cloudEnabled?"ใช้ชื่อ 1–22 ตัวอักษรและรหัสผ่านอย่างน้อย 6 ตัว":"ใช้ชื่อ 1–22 ตัวอักษร");
    const hint=document.querySelector('.hint'),original=hint.textContent;
    submit.disabled=true;hint.textContent='กำลังเข้าเกม…';
    try{
      if(cloudEnabled){
        const saved=await enterCloud(n,pass);
        isNew=!saved;
        p=saved||fresh(account.name);

      }else if(rtdbSaveEnabled){
        const saved=await enterRTDB(n,pass);
        isNew=!saved;
        p=saved||fresh(n);
      }else{
        if(pass&&!await localLogin(n,pass))return gameNotice('ชื่อนี้มีผู้ใช้แล้วและรหัสผ่านไม่ตรงกัน');
        if(!pass)key='DmLocal:'+n.normalize('NFC').toLowerCase()+':save';
        isNew=!localStorage.getItem(key);
        p=JSON.parse(localStorage.getItem(key)||'null')||fresh(n);
      }
    }catch(err){
      return gameNotice(({DENIED:'ชื่อนี้มีผู้ใช้แล้วและรหัสผ่านไม่ตรงกัน หากลืมรหัสให้ใช้ชื่อใหม่',SLOW:'ลองใหม่อีกครั้งในหนึ่งนาที',RETRY:'กรุณาลองอีกครั้ง'})[err.message]||'เข้าเกมไม่ได้ โปรดตรวจการเชื่อมต่อและการตั้งค่า Firebase');
    }finally{submit.disabled=false;hint.textContent=original}
    delete p.look; delete p.stature; p.frame??=1; p.tint??=0;
    if(![0,1,2].includes(p.eyeStyle))p.eyeStyle=1;
    $("pass").value = "";
    localStorage.lastPlayer = n;
    $("welcome").hidden = true;
    main.hidden = false;
    syncPartners();
    if(!cfg.events[p.ev]?.[0])p.ev="dm";
    catchUp();
    render();
    if(isNew)creator();
    if(p.match)duels.open();
    setInterval(tick, 1000);
    blink();
  };
}
init();
