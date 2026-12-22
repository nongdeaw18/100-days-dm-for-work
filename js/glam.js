// Art windows sample the original concept sheets. Labels, prices and controls use live game data.
const view=$("pageView");
function artTile(sheet,x,y,w,h){
 const W=sheet==="start"?1671:1672,H=sheet==="start"?705:941;if(sheet==="start"){y-=236;sheet="entry"}
 return '<div class="tile" style="aspect-ratio:'+w+'/'+h+';background-image:url(assets/'+sheet+'.png);background-size:'+100*W/w+'% '+100*H/h+'%;background-position:'+100*x/(W-w)+'% '+100*y/(H-h)+'%"></div>'
}
function screen(name,content,close="render()"){
 modal.close();view.className=name;view.hidden=false;
 view.innerHTML=(close?button("×",close,false,"back"):"")+content;
 view.scrollTop=0;
}
let draftLook;
function creator(step=0){
 if(!step)draftLook={frame:1,tint:0,eyeStyle:1,...p};
 const d=draftLook, body=step===2;
 function row(label,k,opts,names){
   return '<div class="styles '+k+'"><strong>'+label+'</strong><div>'+opts.map((o,j)=>'<button type="button" aria-label="'+names[j]+'" title="'+names[j]+'" aria-pressed="'+(d[k]===j)+'" class="'+(d[k]===j?'on':'')+'" onclick="changeStyle(\''+k+'\','+j+')">'+o+'</button>').join("")+'</div></div>'
 }
 const colors=a=>a.map(x=>'<div class="swatch" style="background-color:#'+x+'"></div>');
 const frames=['ตัวเล็ก','ปกติ','อวบ'];
 const hairChoices=heads.map(([x,y,r,b,ex,ey,fx,fy,chin,n])=>{
   const top=Math.max(y,chin-278);
   return '<div class="cut" style="background-position:'+100*(n-131)/(1774-262)+'% '+100*top/(887-278)+'%"></div>';
 });
 screen('creator '+(body?'bodyStep':''),'<h2 class="ribbon">✦ '+(body?'ปรับรูปร่าง':'สร้างตัวละคร')+' ✦</h2><canvas id="model"></canvas>'+
 (body?'<div class="bodyPanel">'+row('รูปร่าง','frame',frames.map((name,i)=>artTile("start",1389+94*i,418,69,82)+name),frames)+
 row("สีผิว","skin",colors(complexions),complexions.map((_,i)=>'โทนผิว '+(i+1)))+'</div>':
 '<div class="stylists">'+row("ทรงผม","hair",hairChoices,hairNames)+
 row("สีผม","tint",colors(hairPalette),['น้ำตาล','น้ำตาลเข้ม','ดำ','ทอง','แดง'])+
 row("สีดวงตา","eye",[0,4,3,2,1].map(i=>artTile("start",698+80*i,754,59,58)),["น้ำตาล","ฟ้า","เขียว","ม่วง","เทา"])+'</div>')+
 '<div class="actions">'+button(body?"‹ กลับ":"🎲 สุ่ม",body?"creator(1)":"shuffleStyle()",false,"purple")+button(body?"ยืนยันลุคนี้ ›":"ปรับรูปร่าง ›",body?"applyStyle()":"creator(2)",false,"sun")+'</div>',"applyStyle(true)");
 $("dock").inert=true;
 paint($("model"),8,false,d)
}
function changeStyle(k,v){
 draftLook[k]=v;
 view.querySelectorAll('.styles.'+k+' button').forEach((b,i)=>{b.classList.toggle('on',i===v);b.setAttribute('aria-pressed',i===v)});
 paint($("model"),8,false,draftLook)
}
function shuffleStyle(){
 Object.assign(draftLook,{hair:rand(10),tint:rand(5),skin:rand(8),eye:rand(5),eyeStyle:rand(3),frame:rand(3)});creator(1)
}
function applyStyle(cancel){
 if(!cancel)for(const k of ["hair","eye","skin","tint","frame","eyeStyle"])p[k]=draftLook[k];
 render()
}
function venues(i=p.venue){
 if(catchUp())return render();
 unlockVenues();
 screen("travel",'<h2>🌴 เลือกสถานที่ทำงาน</h2><div class="places">'+dailyPay.map((v,j)=>{
 const locked=j>p.unlockedVenue;
 return button((j<2?'<div class="tile venueArt '+(j?"karaoke":"beach")+'"></div>':artTile("map",1320,226+j*79,262,59))+'<strong><b>'+(j+1)+'</b> '+esc(j?venueName(j):"ชายหาด")+'</strong><span>'+(locked?'🔒':j===i?'✅':num(v)+' ฿')+'</span>',"venues("+j+")",false,i===j?"chosen":"")
 }).join("")+'</div><div class="caption">'+esc(i>p.unlockedVenue?(i>p.unlockedVenue+1?"ผ่านระดับก่อนหน้า • ":"")+venueRules()[i][1]:!venueDressCheck(i)[0]?"👗 ชุดไม่ตรงกติกา: "+venueDressCheck(i)[1]:i?"นั่งประจำ "+num(seatIncome(i))+" ฿/วัน • วันที่รับเงิน DM งดค่าประจำร้าน":"เลือกรับงานจาก DM")+(p.unlockedVenue>0?'<br>🛡️ ถอยกลับด่านเก่าได้ เพื่อลดความรุนแรงของเหตุการณ์อันตราย':'')+'</div>'+button(travelCost(i)?"➤ เดินทาง · "+num(travelCost(i))+" ฿":"อยู่ที่นี่แล้ว","chooseSeat("+i+")",i>p.unlockedVenue||!venueDressCheck(i)[0]||p.cash<travelCost(i)||i===p.venue,"sun"))
}
const COFFEE_PRICE=1500,COFFEE_ENERGY=20,COFFEE_BEAUTY_LOSS=8;
function buyCoffee(tab=0){
 if(p.done||p.energy>=10||p.cash<COFFEE_PRICE)return;
 p.cash-=COFFEE_PRICE;
 p.coffee=(p.coffee||0)+1;
 p.beauty=clamp(p.beauty-COFFEE_BEAUTY_LOSS);
 p.note="☕ ซื้อกาแฟ 1 แก้ว · สวย −"+COFFEE_BEAUTY_LOSS+" · เหลือ "+p.coffee+" แก้ว";
 sound("coin");
 render();
 shop(tab);
}
function drinkCoffee(tab=0){
 if(p.done||!(p.coffee>0)||p.energy>=100)return;
 const before=p.energy;
 p.coffee--;
 p.energy=clamp(p.energy+COFFEE_ENERGY);
 p.note="☕ ดื่มกาแฟ · ความอดทน +"+(p.energy-before)+" (เหลือ "+p.coffee+" แก้ว)";
 sound("tap");
 render();
 shop(tab);
}
const shopTabs=tab=>'<div class="tabs">'+["🛒 ร้านค้า","📦 คลัง","👗 แต่งตัว"].map((n,j)=>button(n,"shop("+j+")",false,tab===j?"sun":"")).join("")+'</div>';
function services(){
 return '<div class="services">'+
 button("📖 สมุดชีวิต • เรียนและทำงาน","journal()",false,"gold")+button("🩺 สุขภาพ • "+(p.rose?"กุหลาบดำ":healthNames[p.health||0]),"healthShop()")+button("💞 คู่สัมพันธ์","relationships()")+button("🪞 ปรับลุค","creator()")+
 button("🎟️ มินิเกมหวย","lotto()",p.ticket||!cfg.events.lotto?.[0]||p.ev==="jail")+
 button("🏋️ ฟิตเนส +"+rule("gym"),"sideAction('gym')",p.trained)+
 button("🏥 คลินิก "+num(rule("clinic"))+" ฿","sideAction('clinic')",p.cash<rule("clinic"))+
 button("☕ ซื้อกาแฟ "+num(COFFEE_PRICE)+" ฿ (อดทน<10 • สวย−"+COFFEE_BEAUTY_LOSS+")","buyCoffee(0)",p.energy>=10||p.cash<COFFEE_PRICE)+
 button("☕ ดื่มกาแฟ +"+COFFEE_ENERGY+" อดทน ("+(p.coffee||0)+")","drinkCoffee(0)",!(p.coffee>0)||p.energy>=100)+
 button("📸 ดาว OnlyFans"+(p.onlyfans?" (เปิดอยู่)":""),"onlyfansMenu()",false,"gold")+
 button("💸 กู้นอกระบบ"+(p.loan?" (ค้าง "+num(p.loan.debt)+" ฿)":""),"loanMenu()")+"</div>"
}
function shop(tab=0,group=0){
 const items=cfg.items.map((s,j)=>{
 const owned=p.owned.includes(j),active=p.dress===j||p.acc===j||j===7&&p.armor,buy=!owned||j===6&&!p.charges;
 if(tab===1&&!owned||tab===0&&(group===0?j>=6:j<6))return "";
 const photo=j<6?artTile("fashion",579+179*(j%3),216+309*Math.floor(j/3),159,170):'<div class="item" style="background-position:'+((j%3)*50)+'% 100%"></div>';
 return button(photo+'<strong>'+esc(s)+'</strong><small>'+(j<6?(owned?"มีแล้ว":"💰 "+num(cfg.prices[j])+" บาท"):["กันเตือน 3 ครั้ง","ลดเหตุร้าย "+cfg.armor+"%","ความสวย +10"][j-6])+'</small><b>'+(buy?(j<6?"🛒 ซื้อ":num(cfg.prices[j])+" ฿"):active?(j<6?"สวมอยู่":"ถอด"):"สวมใส่")+'</b>',"equip("+j+","+tab+")",buy&&p.cash<cfg.prices[j],"product")
 }).join("");
 if(tab===2)return wardrobe(p.dress);
 screen("boutique",shopTabs(tab)+(tab===0?services():"")+(tab===1?'<div class="ownedLook"><canvas id="inventoryFace" width="480" height="480"></canvas><div>✦ ชุดที่สวมอยู่<h2>'+esc(cfg.items[p.dress])+'</h2>'+button("เปลี่ยนชุด","shop(2)",false,"sun")+'</div></div><div class="caption">☕ กาแฟเสริมพลัง • มี '+(p.coffee||0)+' แก้ว '+button("ดื่มกาแฟ +"+COFFEE_ENERGY+" อดทน","drinkCoffee(1)",!(p.coffee>0)||p.energy>=100,"sun")+'</div>':"")+(tab===0?'<div class="groups">'+button("ชุดแฟชั่น","shop(0)",false,!group?"sun":"")+button("เครื่องประดับ","shop(0,1)",false,group?"sun":"")+button("ตัวช่วย","helpers()")+'</div>':'<div class="caption">เครื่องประดับ • '+esc(cfg.items[p.acc]||"ว่าง")+'　กันเตือน '+p.charges+' ครั้ง</div>')+'<div class="shelf">'+items+'</div>');if(tab===1)paint($('inventoryFace'),7)
}
function wardrobe(j){
 const owned=p.owned.filter(x=>x<6),i=owned.indexOf(j);
 screen("closet",shopTabs(2)+'<canvas width="480" height="480" id="model"></canvas><div class="rack">'+owned.map(x=>button(artTile("fashion",579+179*(x%3),216+309*Math.floor(x/3),159,170),"wardrobe("+x+")",false,j===x?"chosen":"")).join("")+'</div><div class="actions">'+button("❮","wardrobe("+owned[(i+owned.length-1)%owned.length]+")")+button("บันทึก • "+esc(cfg.items[j]),"wear("+j+")",false,"sun")+button("❯","wardrobe("+owned[(i+1)%owned.length]+")")+'</div>');
 paint($("model"),8,false,{...p,dress:j})
}
function wear(j){if(p.owned.includes(j))p.dress=j;if(typeof enforceVenueDress==="function")enforceVenueDress();render()}
function lotto(){
 screen("raffle",artTile("luck",1,137,552,497)+'<div class="slip"><strong>🎟 เลือกราคาสลาก</strong>'+cfg.tickets.map((v,j)=>button(num(v)+" ฿","draw("+j+")",p.cash<v||p.ticket,"green")).join("")+button("ดูโอกาสถูกรางวัล","lottoDetails()")+'</div>')
}
function helpers(){
 screen("helpers",'<h2>🛡 ตัวช่วยลดความเสี่ยง</h2>'+["ทนายความ","สำนักงานบัญชี","บอดี้การ์ด"].map((n,i)=>'<div class="helper">'+artTile("luck",575,272+191*i,237,158)+'<div><strong>'+n+'</strong><small>'+["ลดวันขัง • จ้างเมื่อถูกจับ","ลดเสี่ยง 15 จุด • ยื่นเอกสารให้สรรพากรฟรี 1 ครั้ง","ลดอีเวนต์ร้าย "+cfg.armor+"%"][i]+'</small>'+button([ "ดู 4 ระดับ",p.accountant?"จ้างแล้ว":"จ้าง 25,000 ฿",p.armor?"ใช้เกราะแล้ว":p.owned.includes(7)?"เปิดเกราะ":num(cfg.prices[7])+" ฿"][i],["lawInfo()","accountHelp()","equip(7,1)"][i],i===1?(p.cash<25000||p.accountant):i===2&&(p.armor||!p.owned.includes(7)&&p.cash<cfg.prices[7]),"green")+'</div></div>').join(""))
}
function lawInfo(){show("⚖ ทนายความ",cfg.lawyers.map(([c,d],i)=>'<p>ระดับ '+(i+1)+' • '+num(c)+' ฿ • ลด '+d+' วัน</p>').join(""))}
function accountHelp(){if(p.cash>=25000&&!p.accountant&&p.ev!=="jail"){p.accountant=true;p.cash-=25000;p.risk=clamp(p.risk-15);p.note="สำนักงานบัญชี • ความเสี่ยงเหลือ "+p.risk+"%";render()}}
