function valid(c) {
  try {
    const deleted = Array.isArray(c?.deletedEvents) ? c.deletedEvents : [];
    if(c?.events && typeof c.events==="object"){
      for(const k of ["audit","wife_hunt","bar_fight","gossip"])if(!c.events[k]&&!deleted.includes(k)&&seed.events[k])c.events[k]=structuredClone(seed.events[k]);
    }
    migrateLife(c);upgradeBond(c);if(!validBond(c))return false;
    if(c?.events && !c.careers)c.careers=structuredClone(seed.careers);
    if(!Array.isArray(c?.careers)||c.careers.length<seed.careers.length||!c.careers.every((v,i)=>
      Number.isInteger(v.id)&&v.id>0&&v.id<900 && typeof v.name==="string" && v.name.trim() && typeof v.enabled==="boolean" &&
      typeof v.track==="string" && Number.isInteger(v.tier)&&v.tier>=1&&v.tier<=7&&Number.isInteger(v.age)&&v.age>=20&&
      Number.isInteger(v.danger)&&v.danger>=0&&v.danger<=5&&["lover","fling"].every(k=>Number.isInteger(v.income[k])&&v.income[k]>=0)))return false;
    const positive = (x) => Number.isFinite(x) && x >= 0 && x < 1e9;
    const array = (a, n, fn) =>
      Array.isArray(a) && a.length === n && a.every(fn);
    const str = (s) => typeof s === "string" && s.length <= 250;
    return (
      c &&
      c.minutes >= 0.1 &&
      c.minutes <= 1440 &&
      ["startCash", "armor", "stormRisk", "scamMin", "minutes"].every((k) =>
        positive(c[k]),
      ) &&
      c.armor <= 100 &&
      c.stormRisk <= 100 &&
      array(c.items, 9, str) &&
      Array.isArray(c.jobs) && c.jobs.length>=14 && c.jobs.every(str) && (!c.names||array(c.names,c.jobs.length,str)) && (!c.requests||array(c.requests,6,a=>str(a[0])&&positive(a[1])&&positive(a[2]))) && (!c.rules||Object.entries(c.rules).every(([k,v])=>k==="pvp"?typeof v==="boolean":positive(v))) &&
      array(c.ends, 8, str) &&
      array(c.enabled, 8, (x) => typeof x === "boolean") &&
      array(c.prices, 9, positive) &&
      array(c.titles, 5, (a) => array(a, 5, str)) &&
      array(
        c.lawyers,
        4,
        (a) => array(a, 2, Number.isInteger) && a.every(positive),
      ) &&
      array(c.tickets, 3, positive) &&
      array(c.lottery, 5, (a) => array(a, 2, positive)) &&
      Math.abs(c.lottery.reduce((s, a) => s + a[0], 0) - 100) < 0.0001 &&
      Object.hasOwn(c.events, "dm") &&
      c.events.dm[0] &&
      (!c.deletedEvents || (Array.isArray(c.deletedEvents) && c.deletedEvents.every((k) => typeof k === "string" && /^[a-z0-9_]+$/.test(k)))) &&
      Object.entries(c.events).every(
        ([k, v]) =>
          /^[a-z0-9_]+$/.test(k) &&
          Array.isArray(v) &&
          typeof v[0] === "boolean" &&
          v.slice(1, 4).every(str) &&
          typeof v[4] === "boolean" &&
          [0, 1, 2, 3].includes(v[5]) &&
          array(
            v[6] ?? [],
            ["lotto", "jail"].includes(k) ? 0 : 3,
            (a) =>
              Array.isArray(a) &&
              a.length >= 4 &&
              a.length <= 9 &&
              str(a[0]) &&
              str(a[1]) &&
              a.slice(2).every(Number.isFinite) &&
              (!a[8] || (Number.isInteger(a[8]) && a[8] > 0 && a[8] <= 8)),
          ),
      )
    );
  } catch {
    return false;
  }
}
let draft, page;
function openAdminAuth(){
 show("⚙ ตั้งค่าแดชบอร์ด",'<form id="auth" autocomplete="off">'+
 (cloudEnabled?'<input name="owner" required placeholder="ชื่อบัญชีผู้ดูแล" maxlength="22"><input type="password" required name="secret" placeholder="รหัสบัญชีผู้ดูแล" autocomplete="off">':'')+
 '<input type="password" name="pin" required placeholder="รหัสแอดมิน" inputmode="numeric" maxlength="128" autocomplete="off"><button class="gold">เข้าสู่แดชบอร์ด</button></form>');
 const form=$("auth");
 form.onsubmit=async e=>{
  e.preventDefault();
  const input=new FormData(form);
  form.reset();form.querySelector('button').disabled=true;
  try{
   const ok=await access(input.get("pin"),input.get("owner")?.trim(),input.get("secret"));
   if(!modal.open||!form.isConnected){if(main.hidden)account=null;return;}
   if(ok){draft=structuredClone(cfg);dash(0);return}
  }catch{}
  form.querySelector('button').disabled=false;
  gameNotice('เข้าไม่ได้ กรุณาตรวจรหัสแอดมินและสิทธิ์บัญชี');
 };
}
$("admin").onclick=()=>{if($("welcome").offsetWidth)openAdminAuth()};
modal.addEventListener('close',()=>{if(!modal.open&&main.hidden){account=null;draft=null;panel.replaceChildren()}});
function field(label, path, val, locked = false) {
  let type =
    typeof val === "boolean"
      ? "checkbox"
      : typeof val === "number"
        ? "number"
        : "text";
  return (
    '<label class="row">' +
    esc(label) +
    '<input data-field="' +
    path +
    '" type="' +
    type +
    '" ' +
    (locked ? "disabled" : "") +
    " " +
    (type === "checkbox"
      ? val
        ? "checked"
        : ""
      : 'value="' + esc(val) + '"') +
    "></label>"
  );
}
panel.addEventListener("input", (e) => {
  let el = e.target;
  if (el.id === "json") {
    try {
      draft = JSON.parse(el.value);
      $("status").textContent = valid(draft) ? "✓ JSON" : "ข้อมูลไม่ครบ";
    } catch {
      $("status").textContent = "JSON ไม่ถูกต้อง";
    }
    return;
  }
  if (!el.dataset.field) return;
  let a = el.dataset.field.split("."),
    k = a.pop(),
    o = a.reduce((s, x) => s[x], draft);
  o[k] =
    el.type === "checkbox"
      ? el.checked
      : el.type === "number"
        ? el.valueAsNumber
        : el.value;
});
function dash(i) {
  if (page === 3 && $("json") && !readJson()) return;
  page = i;
  let d = draft,
    f = field,
    box = (name, s) =>
      '<div class="box"><b>' + esc(name) + "</b>" + s + "</div>",
    body = "";
  if (i === 0) {
    body =
      box(
        "🪙 ตั้งค่าลอตเตอรี่ (RNG)",
        d.lottery
          .map(
            ([w, m], j) =>
              f("โอกาส " + (j + 1) + " (%)", "lottery." + j + ".0", w) +
              f("ตัวคูณ", "lottery." + j + ".1", m),
          )
          .join(""),
      ) +
      box("สมุดชีวิต", "คะแนนความดี "+(p?.life?.karma||0)+" • จำนวนอีเวนต์ "+Object.keys(d.events).length)+box(
        "🚨 อีเวนต์",
        Object.entries(d.events)
          .map(([k, v]) => f(v[1], "events." + k + ".0", v[0], k === "dm"))
          .join(""),
      ) +
      box(
        "⚖️ ทนาย",
        d.lawyers
          .map(
            ([c, n], j) =>
              f("ระดับ " + (j + 1) + " ฿", "lawyers." + j + ".0", c) +
              f("ลดวัน", "lawyers." + j + ".1", n),
          )
          .join(""),
      ) +
      box(
        "⚠ Bad Endings",
        d.ends
          .map((s, j) =>
            f("BE-" + (j + 1) + " " + s, "enabled." + j, d.enabled[j]),
          )
          .join(""),
      );
  }
  if (i === 1)
    body =
      box(
        "Global Config",
        ["minutes", "startCash", "stormRisk", "armor", "scamMin"]
          .map((k, j) =>
            f(
              ["นาทีต่อวัน", "เงินตั้งต้น", "เสี่ยงมรสุมซ้ำ", "เกราะ %", "เงินขั้นต่ำโดนโกง"][
                j
              ],
              k,
              d[k],
            ),
          )
          .join("") +
          d.tickets
            .map((v, j) => f("สลาก " + (j + 1), "tickets." + j, v))
            .join(""),
      ) +
      box(
        "Market",
        d.items.map((s, j) => f(s, "prices." + j, d.prices[j])).join(""),
      );
  if (i === 2) {
    d.eventMedia ??= {};
    body = Object.entries(d.events)
      .map(([k, v]) => {
        d.eventMedia[k] ??= {};
        const m = d.eventMedia[k];
        return box(
          k + " · " + v[1],
          '<div class="evActions">' +
            button("▶ ทดลองอีเวนต์จริง", "testLiveEvent('" + k + "')") +
            (k !== "dm" ? button("🗑 ลบอีเวนต์", "deleteEvent('" + k + "')", false, "danger") : "") +
            "</div>" +
          f("เปิดใช้งาน","events."+k+".0",v[0],k==="dm")+f("เป็นเหตุร้าย (ไม่ติ๊ก=ดี)","events."+k+".4",v[4])+f("ชื่ออีเวนต์", "events." + k + ".1", v[1]) +
            f("ข้อความบับเบิ้ล", "events." + k + ".2", v[2]) +
            f("เนื้อเรื่อง", "events." + k + ".3", v[3]) +
            f("รูปภาพ (URL/Data)", "eventMedia." + k + ".img", m.img || "") +
            '<input type="file" accept="image/*" onchange="uploadMedia(this,\'eventMedia.'+k+'.img\',250)">' +
            f("พื้นหลัง (URL/Data)", "eventMedia." + k + ".bg", m.bg || "") +
            '<input type="file" accept="image/*" onchange="uploadMedia(this,\'eventMedia.'+k+'.bg\',250)">' +
            f("เสียงอีเวนต์ (URL/Data)", "eventMedia." + k + ".sound", m.sound || "") +
            '<input type="file" accept="audio/*" onchange="uploadMedia(this,\'eventMedia.'+k+'.sound\',350)">' +
            (v[6] || [])
              .map(
                (a, j) =>
                  f("ไอคอน " + (j + 1), "events." + k + ".6." + j + ".0", a[0]) +
                  f("ทางเลือก " + (j + 1), "events." + k + ".6." + j + ".1", a[1]) +
                  f("เงิน", "events." + k + ".6." + j + ".2", a[2]) +
                  f("เสี่ยง", "events." + k + ".6." + j + ".3", a[3]),
              )
              .join(""),
        );
      })
      .join("");
  }
  if(i>=4)body=toolsPage(i,d,f,box);
  if(i===2)body=box("อีเวนต์",button("＋ เพิ่มอีเวนต์","addEvent()")+button("Preview / Test Event","dash(20)"))+body;
  if (i === 3)
    body =
      '<div style="grid-column:1/-1"><textarea id="json">' +
      esc(JSON.stringify(d, null, 2)) +
      '</textarea><input id="import" type="file" accept=".json">' +
      button("Export JSON", "exportData()") +
      button("Reset", "resetData()") +
      "</div>";
  show(
    "แดชบอร์ดแอดมิน",
    '<div class="row"><small id="status">' +
      (online ? "Firebase" : "Local") +
      "</small>" +
      (!cloudEnabled||account?.admin?button("👥 จัดการผู้เล่น","managePlayers()"):"") +
      button("🧪 โหมดทดลองทุกอย่าง","dash(24)",false,"gold") +
      button("Import JSON","dash(3)") + button("Export JSON","exportData()") + button("💾 บันทึก", "commit()") +
      '</div><div class="dash"><select aria-label="หมวดตั้งค่า" onchange="dash(+this.value)">' +
      ["🏠 ภาพรวม", "⚙ ตั้งค่าหลัก", "📆 อีเวนต์", "🗂 ข้อมูล JSON",...toolsTabs]
        .map((s, j) =>
          `<option value="${j}" ${j===i?"selected":""}>${esc(s)}</option>`,
        )
        .join("") +
      '</select><div class="grid">' +
      body +
      "</div></div>",
    true,
  );
  if (i === 3)
    $("import").onchange = async (e) => {
      $("json").value = await e.target.files[0].text();
      $("json").dispatchEvent(new Event("input", { bubbles: true }));
    };
}
function readJson() {
  try {
    draft = JSON.parse($("json").value);
    if (valid(draft)) return true;
  } catch {}
  gameNotice("ตรวจสอบโครงสร้าง JSON และโอกาสรวม 100%");
  return false;
}
async function resetData() {
  if (await gameConfirm("คืนค่าเริ่มต้นในแบบร่าง?")) {
    draft = structuredClone(seed);
    page = 0;
    dash(3);
  }
}
function exportData() {
  if (page===3 && !readJson()) return;
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }),
  );
  a.download = "seed-data.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function commit() {
  if(previewMode)return gameNotice("บันทึกแอดมินได้ในเกมหลักเท่านั้น");
  if ((page === 3 && !readJson()) || !valid(draft))
    return gameNotice("ตรวจค่าอีกครั้ง · หวยต้องรวม 100%");
  let c = structuredClone(draft);
  for (let e of Object.values(c.events)) e[6] ??= [];
  if (cloudEnabled)
    try {
      await remote(c);
    } catch {
      online = false;
      return gameNotice("บันทึกไม่สำเร็จ · ตรวจสิทธิ์ Firebase");
    }
  try{localStorage.dmCfg = JSON.stringify(c)}catch{return gameNotice("พื้นที่ไม่พอ กรุณาลดขนาดรูป")}
  cfg = c;
  if(main.hidden){modal.close();account=null;draft=null;return gameNotice("บันทึกการตั้งค่าแล้ว")}
  if (typeof p !== "undefined" && p && !cfg.events[p.ev]?.[0] && !p.done) p.ev = "dm";
  catchUp();
  render();
}
const toolsTabs=['ตัวละคร','อาชีพ','ข้อความ DM','แฟน / กิ๊ก','เพิ่มเสน่ห์','คอนเนคชั่น','สถานที่ทำงาน','เสื้อผ้าและเครื่องประดับ','รูปลักษณ์','ฟิตเนส','ศัลยกรรม','รถไฟชนกัน','มินิเกม','ไอเทมช่วยเหลือ','คลาสและฉากจบ','ภาพและเสียง/อารมณ์','Preview / Test Event','สนาม PvP','คู่สัมพันธ์และการสุ่ม','ผลรายวันและสุขภาพ','🧪 โหมดทดลองทุกอย่าง']
const defaultsDM={income:100,plusPrice:500,plusIncome:30,connect:1,gym:5,clinic:1500,bonus:10,days:20,pvp:true}
function toolsPage(i,d,f,box){
 d.rules??={};d.names??=[...clientNames];d.places??=['ชายหาด','คาราโอเกะ','ร้านเหล้า','ร้านกินดื่ม','สปา','เลานจ์','โรงแรม VVIP']
 d.names=Array.from(d.jobs,(_,j)=>d.names[j]||clientNames[j]||'ลูกค้า')
 let fields=(...a)=>a.map(([k,l])=>f(l,'rules.'+k,d.rules[k]??defaultsDM[k])).join('')
 let list=(k,l)=>d[k].map((v,j)=>f(l+' '+(j+1),k+'.'+j,v)).join('')
 let val=''
 switch(i){
 case 24:return testAllMode(d,box)
 case 22:case 23:return bondAdmin(i,d,f,box)
 case 5:return button("＋ เพิ่มอาชีพในสล็อต","addCareer()")+d.careers.map((c,i)=>{
 const path="careers."+i+".";
 return box("#"+c.id+" "+c.name,careerIcon(c)+'<select aria-label="สาย" data-field="'+path+'track">'+circles.map(t=>'<option '+(t===c.track?'selected':'')+'>'+t+'</option>').join('')+'</select><small>รูป NPC ไม่เกิน 250 KB</small><input type="file" accept="image/png,image/jpeg,image/webp" onchange="uploadNPC('+i+',this)">'+button(i>=seed.careers.length&&i===d.careers.length-1?'ลบอาชีพใหม่':'ปิดอาชีพจากการสุ่ม','deleteCareer('+i+')')+f('มีแรงกดดัน',path+'grey',!!c.grey)+
 [["เปิดใช้","enabled",c.enabled],["อาชีพ","name",c.name],["สถานที่ 1–7","tier",c.tier],["เสี่ยง 0–5","danger",c.danger],["แฟน / วัน","income.lover",c.income.lover],["กิ๊ก / ครั้ง","income.fling",c.income.fling]].map(([l,k,v])=>f(l,path+k,v)).join(""))
 }).join("");
 case 4:return button('＋ เพิ่มตัวละคร / อาชีพ','addPerson()')+d.jobs.map((s,j)=>box(s,npc(j%14)+f('ชื่อ','names.'+j,d.names[j])+f('อาชีพ','jobs.'+j,s))).join('')
 case 6:d.requests??=structuredClone(requests);return d.requests.map((a,j)=>box('DM '+(j+1),a.map((v,n)=>f(['ข้อความ','ค่าจ้าง','ความเสี่ยง'][n],'requests.'+j+'.'+n,v)).join(''))).join('')
 case 7:val=fields(['income','รายได้พื้นฐานต่อวัน']);break
 case 8:val=fields(['plusPrice','ราคาต่อขั้น'],['plusIncome','รายได้เพิ่มต่อขั้น']);break
 case 9:val=fields(['connect','แต้มต่อการรับ DM']);break
 case 10:val=list('places','ระดับ');break
 case 11:d.itemMedia??={};return box('ไอเทมและราคา',list('items','ชื่อ')+list('prices','ราคา')+d.items.map((s,j)=>{d.itemMedia[j]??={};return f('เสียง '+s,'itemMedia.'+j+'.sound',d.itemMedia[j].sound||'')+'<input type="file" accept="audio/*" onchange="uploadMedia(this,\'itemMedia.'+j+'.sound\',250)">'}).join(''));
 case 12:val=button('ทดลองแต่งตัว','adminStyle()');break
 case 13:val=fields(['gym','อดทนเพิ่มต่อวันฝึก']);break
 case 14:val=fields(['clinic','ราคาในเกม'],['bonus','โบนัสความสวย']);break
 case 15:val=d.events.collision?f('เปิด','events.collision.0',d.events.collision[0])+f('เนื้อเรื่อง','events.collision.3',d.events.collision[3])+button('ทดสอบ','tryEvent(&quot;collision&quot;)'):'<small>อีเวนต์รถไฟชนกันถูกลบแล้ว</small>';break
 case 16:val=list('tickets','ราคาหวย')+button('ตั้งค่า RNG','dash(0)');break
 case 17:val=f('เกราะ %','armor',d.armor)+button('ตั้งค่าทนาย','dash(0)');break
 case 18:val=fields(['days','จำนวนวันต่อคลาส'])+list('ends','ตอนจบ');break
 case 19:
  d.moodMedia??={};d.charAudio??={};
  return box('ภาพแสดงอารมณ์ตัวละคร',['idle','happy','crisis','hurt'].map(m=>f('รูปอารมณ์ '+m,'moodMedia.'+m,d.moodMedia[m]||'')+'<input type="file" accept="image/*" onchange="uploadMedia(this,\'moodMedia.'+m+'\',250)">').join(''))+
   box('เสียงตัวละคร / เกม',['tap','coin','alert','siren','lottery','bgm_day','bgm_crisis'].map(s=>f('เสียง '+s,'charAudio.'+s,d.charAudio[s]||'')+'<input type="file" accept="audio/*" onchange="uploadMedia(this,\'charAudio.'+s+'\',350)">'+button('🔊 ทดลอง','testSound(&quot;'+s+'&quot;)')).join(''))+
   ['idle_office','alert_office','crisis_office','happy_office','walk_office'].map(k=>box(k,'<img width="150" src="assets/gifs/characters/'+k+'.gif">')).join('')
 case 20:return Object.entries(d.events).map(([k,e])=>box(e[1],button('Preview / Test Event','tryEvent(&quot;'+k+'&quot;)'))).join('')
 case 21:val=fields(['pvp','เปิดสนาม'])+'<p>1v1 • 2v2　4 / 30 / 60 วินาที</p>'+button('เปิดล็อบบี้','duels.open()');break
 }
 return box(toolsTabs[i-4],val)
}
function uploadMedia(input,path,maxKB=250){
 const file=input.files?.[0];
 if(!file)return;
 if(file.size>maxKB*1024){input.value='';return gameNotice('ไฟล์ต้องไม่เกิน '+maxKB+' KB');}
 const reader=new FileReader();
 reader.onload=()=>{
  const parts=path.split('.'),k=parts.pop();
  let o=draft;
  for(const x of parts){o[x]??={};o=o[x];}
  o[k]=reader.result;
  dash(page);
 };
 reader.readAsDataURL(file);
}
function testSound(name){
 const custom=draft?.charAudio?.[name];
 if(custom)playCustomSound(custom);
 else sound(name);
}
function testLiveEvent(k){
 if(!draft?.events?.[k])return;
 if(typeof p==='undefined'||!p){return gameNotice('กรุณาเข้าเล่นเกมก่อนทดสอบอีเวนต์จริง');}
 cfg=draft;
 p.ev=k;p.played=false;delete p.deferredEvent;
 modal.close();render();
}
function testAllMode(d,box){
 return box('⚡ ทดลองอีเวนต์จริง (ในหน้าเกม)',Object.entries(d.events).map(([k,e])=>button((e[4]?'🚨 ':'✨ ')+e[1],'testLiveEvent(&quot;'+k+'&quot;)')).join(''))+
  box('🔊 ทดลองเสียงทั้งหมด',['tap','coin','alert','siren','lottery'].map(s=>button('▶ '+s,'testSound(&quot;'+s+'&quot;)')).join(''))+
  box('🎭 ทดลองรูปลักษณ์ & สถานะ',button('🎨 สุ่มลุคตัวละคร','adminStyle()')+button('💰 เพิ่มเงิน +50,000 ฿','if(p){p.cash+=50000;render();dash(24)}')+button('❤️ เติมอดทน 100','if(p){p.energy=100;render();dash(24)}')+button('😫 ลดอดทนเหลือ 5 (ลองซื้อกาแฟ)','if(p){p.energy=5;render();dash(24)}')+button('✨ ลดพลังทั้งหมดเหลือ 20 (ลองบังคับเลือกแย่สุด)','if(p){p.beauty=20;p.energy=20;p.iq=20;p.luck=20;render();dash(24)}'));
}
function adminStyle(){
 show('ทดลองรูปลักษณ์','<canvas id="trial" width="480" height="480" style="width:100%"></canvas>'+button('สุ่มลุค','adminStyle()')+button('กลับ','dash(12)'))
 paint($('trial'),8,false,{...p,eyeStyle:rand(3),dress:rand(6),skin:rand(8),hair:rand(10),eye:rand(5),frame:rand(3)})
}
function addPerson(){draft.jobs.push('อาชีพใหม่');draft.names.push('ลูกค้าใหม่');dash(page)}
function addEvent(){
 let k='event_'+Date.now();draft.events={[k]:[true,'เหตุการณ์ใหม่','ข้อความ','เรื่องราว',false,0,structuredClone(seed.events.dm[6])],...draft.events};dash(2)
}
async function deleteEvent(k){
 if(!draft?.events?.[k]||k==='dm')return;
 const title=draft.events[k][1]||k;
 if(!await gameConfirm('ลบอีเวนต์ “'+title+'” ('+k+') ใช่ไหม?'))return;
 const top=modal.scrollTop;
 delete draft.events[k];
 if(draft.eventMedia)delete draft.eventMedia[k];
 if(Object.hasOwn(seed.events,k)||k==='adultery_suit'){
  draft.deletedEvents??=[];
  if(!draft.deletedEvents.includes(k))draft.deletedEvents.push(k);
 }
 dash(page);
 modal.scrollTop=top;
}
function tryEvent(k){
 let e=draft?.events?.[k]
 if(!e)return
 show(e[1],'<div class="box">'+esc(e[2])+'<p>'+esc(e[3])+'</p></div><div id="trialChoices"></div><p id="trialResult"></p>'+button('กลับไปแก้ไข','dash(2)'))
 const choices=e[6]||[]
 choices.forEach(a=>{let b=document.createElement('button');b.textContent=a[0]+' '+a[1];b.onclick=()=>$('trialResult').textContent='จำลอง • เงิน '+num(p.cash+a[2])+' บาท • เสี่ยง '+clamp(p.risk+a[3])+'%';$('trialChoices').append(b)})
 if(!choices.length)$('trialResult').textContent='ใช้กติกาเฉพาะของมินิเกม'
}
function rule(k){return cfg.rules?.[k]??defaultsDM[k]}
function sideAction(k){
 if(k==='gym'&&!p.trained){p.energy=clamp(p.energy+rule('gym'));p.trained=true}
 if(k==='clinic'&&p.cash>=rule('clinic')){p.cash-=rule('clinic');p.beauty=clamp(p.beauty+rule('bonus'))}
 if(typeof k==='number'&&p.lovers.includes(k)&&p.cash>=rule('plusPrice')){
 p.levels??={};if((p.levels[k]||0)<8){p.levels[k]=(p.levels[k]||0)+1;p.cash-=rule('plusPrice')}
 }
 render()
}
function incomeDM(j){if(career(j))return partnerIncome(j);return rule('income')+(j%4)*50+(p.levels?.[j]||0)*rule('plusIncome')}

async function managePlayers(query='',start=0){
 if(cloudEnabled&&!account?.admin)return;
 show('จัดการผู้เล่น',button('‹ กลับแดชบอร์ด','dash(0)')+
 '<form id="findUser"><input aria-label="ชื่อผู้เล่น" placeholder="ค้นหาบางส่วนของชื่อ" maxlength="22"><button class="gold">ค้นหา</button></form><small>'+(cloudEnabled?'รหัสผ่านถูกปกป้องและเปิดดูไม่ได้':'จัดการบัญชีในเครื่อง (localStorage) และกระดานคะแนนออนไลน์')+'</small><div id="results">กำลังโหลด…</div>');
 const form=$('findUser'),box=$('results');
 form.elements[0].value=query;
 form.onsubmit=e=>{e.preventDefault();managePlayers(form.elements[0].value)};
 const add=(node,text,fn)=>{
  const btn=document.createElement('button');btn.textContent=text;btn.onclick=fn;node.append(btn);
 };
 if(!cloudEnabled){
  try{
   const q=query.trim().toLowerCase();
   const map=new Map();
   for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(!k||!k.startsWith('DmLocal:')||!k.endsWith(':save'))continue;
    try{
     const s=JSON.parse(localStorage.getItem(k)||'null');
     if(!s?.name)continue;
     const norm=k.slice(8,-5);
     map.set(norm,{norm,name:s.name,day:s.day||1,cash:s.cash||0,local:true,board:false});
    }catch{}
   }
   const lbBase=typeof rtdbOrigin==='function'?rtdbOrigin():'';
   if(lbBase){
    try{
     const pData=await (await fetch(lbBase+'/players.json',{cache:'no-store'})).json();
     if(pData&&typeof pData==='object'){
      for(const [rtdbKey,v] of Object.entries(pData)){
       if(!v?.name)continue;
       const norm=v.name.normalize('NFC').toLowerCase();
       let savedDay=1;
       try{const parsed=typeof v.data==='string'?JSON.parse(v.data):v.data;if(parsed?.day)savedDay=parsed.day}catch{}
       const cur=map.get(norm)||{norm,name:v.name,local:false};
       cur.cloud=true;cur.playerKey=rtdbKey;cur.day=Math.max(cur.day||1,savedDay);cur.updatedAt=v.updatedAt||cur.updatedAt;
       map.set(norm,cur);
      }
     }
    }catch{}
    try{
     const data=await (await fetch(lbBase+'/leaderboard.json',{cache:'no-store'})).json();
     if(data&&typeof data==='object'){
      for(const [rtdbKey,v] of Object.entries(data)){
       if(!v?.name)continue;
       const norm=v.name.normalize('NFC').toLowerCase();
       const cur=map.get(norm)||{norm,name:v.name,local:false};
       if(v.save?.data){
        try{const parsed=typeof v.save.data==='string'?JSON.parse(v.save.data):v.save.data;if(parsed?.day){cur.cloud=true;cur.day=Math.max(cur.day||1,parsed.day)}}catch{}
       }
       cur.board=true;cur.rtdbKey=rtdbKey;cur.points=v.points;cur.updatedAt=cur.updatedAt||v.updatedAt;
       map.set(norm,cur);
      }
     }
    }catch{}
   }
   const list=[...map.values()].filter(u=>!q||u.name.toLowerCase().includes(q));
   box.textContent='พบ '+list.length+' ยูสเซอร์';
   list.slice(start,start+20).forEach(x=>{
    const row=document.createElement('section');
    const info=[x.cloud?'ออนไลน์ (วันที่ '+x.day+')':'',x.local?'ในเครื่อง (วันที่ '+x.day+')':'',x.board?'กระดานคะแนน ('+(x.points??0)+' คะแนน)':''].filter(Boolean).join(' • ');
    row.innerHTML='<strong>'+esc(x.name)+'</strong><small>'+esc(info)+(x.updatedAt?' • '+new Date(x.updatedAt).toLocaleString('th-TH'):'')+'</small>';
    add(row,'ลบยูสเซอร์',async()=>{
     if(!await gameConfirm('ลบยูสเซอร์ “'+x.name+'” และข้อมูลเซฟทั้งหมดถาวรใช่ไหม?'))return;
     if(x.local){
      localStorage.removeItem('DmLocal:'+x.norm+':save');
      localStorage.removeItem('DmLocal:'+x.norm+':salt');
      localStorage.removeItem('DmLocal:'+x.norm+':hash');
      if((localStorage.getItem('lastPlayer')||'').normalize('NFC').toLowerCase()===x.norm)localStorage.removeItem('lastPlayer');
     }
     const board=JSON.parse(localStorage.dmBoard||'[]').filter(b=>b.name.normalize('NFC').toLowerCase()!==x.norm);
     localStorage.dmBoard=JSON.stringify(board);
     if(lbBase){
      const pk=x.playerKey||encodeURIComponent(x.norm.replace(/[.#$\[\]/]/g,'_'));
      const lk=x.rtdbKey||pk;
      await Promise.all([
       fetch(lbBase+'/players/'+pk+'.json',{method:'DELETE'}).catch(()=>{}),
       fetch(lbBase+'/leaderboard/'+lk+'.json',{method:'DELETE'}).catch(()=>{}),
      ]);
     }
     managePlayers(query,0);
    });
    box.append(row);
   });
   if(start)add(box,'ก่อนหน้า',()=>managePlayers(query,start-20));
   if(start+20<list.length)add(box,'ถัดไป',()=>managePlayers(query,start+20));
  }catch{box.textContent='อ่านรายชื่อผู้เล่นไม่สำเร็จ'}
  return;
 }
 try{
  const {total,users}=await api({action:'search',query,start});
  box.textContent='พบ '+total+' บัญชี';
  users.forEach(x=>{
   const row=document.createElement('section');
   row.innerHTML='<strong>'+esc(x.name)+'</strong><small>เข้าเล่นล่าสุด '+new Date(x.last).toLocaleString('th-TH')+'</small>';
   if(x.self)row.append('บัญชีผู้ดูแล');
   else add(row,'ลบบัญชี',async()=>{
    if(!await gameConfirm('ลบบัญชีและเซฟของ “'+x.name+'” ถาวรใช่ไหม? การลบนี้ย้อนกลับไม่ได้'))return;
    try{
     await api({action:'delete',uid:x.uid,name:x.name});
     managePlayers(query,0);
    }catch{gameNotice('ลบไม่สำเร็จ โปรดค้นหาอีกครั้งแล้วตรวจสอบสิทธิ์')}
   });
   box.append(row);
  });
  if(start)add(box,'ก่อนหน้า',()=>managePlayers(query,start-20));
  if(start+20<total)add(box,'ถัดไป',()=>managePlayers(query,start+20));
 }catch{box.textContent='อ่านรายชื่อไม่ได้ ตรวจสอบสิทธิ์ผู้ดูแลและ Cloud Functions'}
}
