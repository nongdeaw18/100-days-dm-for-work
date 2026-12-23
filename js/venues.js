// Index 0 is manual work at the beach. Higher unlocks are permanent per save.
const venueLabels=['ใต้ต้นมะพร้าว','ร้านคาราโอเกะ','ร้านเหล้าต่างจังหวัด','ร้านกินดื่มในเมือง','สปา','เลานจ์ไฮโซ','โรงแรม VVIP'];
const dailyPay=[0,900,1500,2300,3400,4600,6500];
function activeCustomVenues(){
 return (cfg?.customVenues||[]).filter(v=>v&&v.enabled!==false);
}
function allVenueCount(){
 return 7+activeCustomVenues().length;
}
function customVenueAt(i){
 return i>=7?activeCustomVenues()[i-7]||null:null;
}
function venueBg(i){
 const cv=customVenueAt(i);
 return cv?(cv.bg||''):(cfg?.venueMedia?.[i]?.bg||'');
}
function venueImg(i){
 const cv=customVenueAt(i);
 return cv?(cv.img||''):(cfg?.venueMedia?.[i]?.img||'');
}
function seatIncome(i){
 const cv=customVenueAt(i);
 const base=cv?Number(cv.pay||0):(cfg?.venuePay?.[i]??dailyPay[i]??0);
 return Math.round(base*(1+hasPair(6)/100));
}
function venueName(i){
 const cv=customVenueAt(i);
 if(cv)return cv.name||'สถานที่พิเศษ';
 const old=['ชายหาด','คาราโอเกะ','ร้านเหล้า','ร้านกินดื่ม','สปา','เลานจ์','โรงแรม VVIP']
 const name=cfg.places?.[i]
 return !name||name===old[i]?venueLabels[i]:name
}
function venueRules(){
 const jobs=(p.clients?.paid?.length||0)+(p.clients?.venuePaid?.length||0)
 const base=[
 [true,'เลือกงานจาก DM'],
 [jobs>=3||p.tier>=2,'รับงาน/ดูแลลูกค้า '+Math.min(jobs,3)+'/3 ครั้ง หรือคลาส 2'],
 [p.beauty>=45&&p.tier>=2,'สวย 45 • คลาส 2'],
 [p.beauty>=55&&p.iq>=35&&[0,1].includes(p.dress),'สวย 55 • ฉลาด 35 • สูทชมพูหรือชุดปาร์ตี้'],
 [p.beauty>=65&&p.energy>=50&&p.cash>=5000,'สวย 65 • อดทน 50 • มีเงิน 5,000 ฿'],
 [p.beauty>=75&&p.iq>=55&&p.dress===2,'สวย 75 • ฉลาด 55 • ชุดเจ้าหญิง'],
 [p.beauty>=85&&p.iq>=70&&[2,4].includes(p.dress)&&p.acc===8,'สวย 85 • ฉลาด 70 • ชุดผู้บริหารหรือเจ้าหญิง • สร้อยไข่มุก']
 ];
 activeCustomVenues().forEach(v=>{
  const ok=p.beauty>=(v.reqBeauty||0)&&p.iq>=(v.reqIq||0)&&p.energy>=(v.reqEnergy||0)&&p.cash>=(v.reqCash||0)&&p.tier>=(v.reqTier||1);
  const parts=[];
  if(v.reqBeauty)parts.push('สวย '+v.reqBeauty);
  if(v.reqIq)parts.push('ฉลาด '+v.reqIq);
  if(v.reqEnergy)parts.push('อดทน '+v.reqEnergy);
  if(v.reqCash)parts.push('มีเงิน '+num(v.reqCash)+' ฿');
  if((v.reqTier||1)>1)parts.push('คลาส '+v.reqTier);
  base.push([ok,parts.join(' • ')||'เข้าได้ทันที']);
 });
 return base;
}
function unlockVenues(){
 p.venue??=0;p.unlockedVenue??=0
 const tests=venueRules(),maxIdx=tests.length-1;
 if(p.venue>maxIdx)p.venue=0;
 if(p.unlockedVenue>maxIdx)p.unlockedVenue=maxIdx;
 if(p.lovers.some(j=>lv(j)>=6)&&p.unlockedVenue<1)p.unlockedVenue=1
 while(p.unlockedVenue<maxIdx&&tests[p.unlockedVenue+1]?.[0])p.unlockedVenue++
}
function hasDMIncome(){return !!p.clients?.paid.some(v=>v.day===p.day)}
function seatStatus(){
 if(noWork())return "พักรักษาตัว • งดค่าประจำร้าน"
 const stayed=p.day-(p.venueDay??1)
 const stayHint=p.venue&&stayed<1?' • ⏳ ต้องอยู่ร้านอย่างน้อย 1 วันถึงจะเจอเรื่องดีๆ':' • ✦ อยู่ครบ '+stayed+' วันแล้ว'
 if(hasDMIncome())return (p.day===100?'วันนี้รับเงิน DM แล้ว':'เริ่มรับเงินร้านวันพรุ่งนี้')+stayHint
 if(p.fainted)return 'พักฟื้น • งดรายได้ร้านวันนี้'+stayHint
 return 'เมื่อเปลี่ยนวัน +'+num(seatIncome(p.venue))+' ฿'+stayHint
}
function settleSeat(locked){
 if(noWork()||locked||!p.venue||p.ev==='jail'||p.fainted||p.energy<=0||hasDMIncome()||p.seatPaidDay===p.day)return 0
 const amount=seatIncome(p.venue)
 p.seatPaidDay=p.day;p.cash+=amount;p.seatTotal=(p.seatTotal||0)+amount
 return amount
}
function venueDressCheck(i){
 switch(i){
  case 1:return [p.dress!==5,'ห้ามใส่ชุดกีฬา'];
  case 2:return [p.dress!==5,'ห้ามใส่ชุดกีฬา'];
  case 3:return [[0,1].includes(p.dress),'ต้องใส่สูทชมพูหรือเดรสปาร์ตี้'];
  case 4:return [[0,1,3,4].includes(p.dress),'ต้องใส่ชุดสุภาพ/ลำลอง/ปาร์ตี้ (ห้ามชุดกีฬา/เจ้าหญิง)'];
  case 5:return [p.dress===2,'ต้องใส่ชุดเจ้าหญิง VIP'];
  case 6:return [[2,4].includes(p.dress)&&p.acc===8,'ต้องใส่สูทผู้บริหารหรือเจ้าหญิง VIP และสร้อยไข่มุก'];
  default:return [true,''];
 }
}
function enforceVenueDress(){
 if(!p||!p.venue)return false
 const [ok,reason]=venueDressCheck(p.venue)
 if(ok)return false
 const oldName=venueName(p.venue)
 p.venue=0;p.streak=0;p.venueDay=p.day
 if(p.rolls)p.rolls.cards={}
 p.note='🚫 โดนไล่ออกจาก'+oldName+' กลับมารับงาน DM ('+reason+')'
 return true
}
function travelCost(i){
 if(i===p.venue)return 0;
 const cv=customVenueAt(i);
 const base=cv?Number(cv.fare||0):(cfg?.venueFare?.[i]??(i===0?150:200+i*150));
 return base+(p.tier-1)*100;
}
function chooseSeat(i){
 if(catchUp())return render()
 unlockVenues()
 if(p.ev==='jail'||p.done||!Number.isInteger(i)||i<0||i>p.unlockedVenue)return
 const [dressOk,reason]=venueDressCheck(i)
 if(!dressOk){
  if(typeof gameNotice==='function')gameNotice('เข้า'+venueName(i)+'ไม่ได้: '+reason)
  return
 }
 const fare=travelCost(i)
 if(fare>0&&p.cash<fare){
  if(typeof gameNotice==='function')gameNotice('ค่าเดินทางไม่พอ (ต้องใช้ '+num(fare)+' ฿)')
  return
 }
 if(fare>0)p.cash-=fare
 if(p.venue!==i){p.streak=0;p.venueDay=p.day;if(p.rolls)p.rolls.cards={}}
 p.venue=i
 p.note=(i?'นั่งประจำ'+venueName(i)+' • ต้องอยู่ร้านอย่างน้อย 1 วันถึงจะเจอเรื่องดีๆ':'เลือกงานจาก DM ได้แล้ว')+(fare>0?' · ค่าเดินทาง −'+num(fare)+' ฿':'')
 render()
}
function workBar(){
 const closed=p.done||p.ev==='jail'
 const ready=p.unlockedVenue>=1
 const count=currentOffers().length
 const bizOn=typeof isBizMode==='function'&&isBizMode()
 html('workBar',button(typeof previewMode!=='undefined'&&previewMode?'☰ ฉากทดลอง':'☰ เมนู','menu(4)',closed)+
 button(bizOn?'กลับโหมด DM':'ทำธุรกิจ','toggleBusinessMode()',closed,bizOn?'queueOn':'')+
 (bizOn?button('เลือกธุรกิจ ('+(p.biz?.progress||0)+'%)','bizEntry()',closed,'queueOn'):
 button('📍 '+esc(venueName(p.venue))+' ▾','venues()',closed)+
 (p.venue?button('💬 กลับไปรับ DM','chooseSeat(0)',closed):
 button(ready?'รับทั้งหมดตามคิว ('+count+')':'🔒 รับทั้งหมดตามคิว',ready?'queuePreview()':'venues()',closed||(ready&&!count),ready?'queueOn':''))))
}
function queuePlan(){
 const jobs=[], eCost=p.loan?20:10
 let sum=0,risk=0
 for(const o of currentOffers()){
  if(p.energy-eCost*jobs.length<=eCost||p.risk+risk>=100)break
  jobs.push(o);sum+=workPay(o);risk+=o.risk
 }
 return {jobs,sum,risk}
}
function queuePreview(){
 if(catchUp())return render()
 if(!p.unlockedVenue||p.venue||!currentOffers().length)return
 focusedDM=null;drawDM()
 const {jobs,sum,risk}=queuePlan()
 const invite=jobs.map(privateInvite).filter(Boolean)
 $("scene").dataset.invite=invite.join(" • ")
 drawGauge(risk)
 $('dmAnswer').hidden=false
 $('dmAnswer').dataset.kind=jobs.some(o=>o.kind==='danger')?'danger':'normal'
 html('dmAnswer','<div class="dm-title">'+(invite.length?'✦ '+esc([...new Set(invite)].join(' • '))+'<br>':'')+'ตามคิว '+jobs.length+'/'+currentOffers().length+' งาน • +'+num(sum)+' ฿ • อดทน −'+jobs.length*(p.loan?20:10)+'</div><small>'+
 (!jobs.length?'ความอดทนไม่พอหรือความเสี่ยงเต็ม':p.risk+risk>=100?'⚠ ความเสี่ยงจะเต็ม • หยุดคิวทันทีที่เต็ม':jobs.length<currentOffers().length?'หยุดเมื่อความอดทนไม่พอ':jobs.some(o=>o.kind==='danger')?'⚠ รวมงานขอบแดงด้วย • ดูเงาบนเกจ':'ตรวจเงาความเสี่ยงบนเกจก่อนยืนยัน')+
 '</small><div>'+button('ยกเลิก','clientNotice()')+button('ยืนยันรับงาน','takeQueue('+p.day+')',!jobs.length)+'</div>')
}
function takeQueue(day){
 if(catchUp()||day!==p.day)return render()
 if(!p.unlockedVenue||p.venue||p.done||p.ev==='jail')return
 const {jobs}=queuePlan()
 let total=0,count=0,scams=[]
 for(const offer of jobs){
  if(p.done||p.ev==='jail'||p.energy<=(p.loan?20:10)||book().answers[offer.id])break
  decideDM(offer,true);
  if(p.lastScamPopup){scams.push(p.lastScamPopup);delete p.lastScamPopup}
  else total+=workPay(offer);
  count++
  if(p.ev!=='dm'&&!p.played)break
 }
 if(count&&!p.done&&p.ev==='dm'){p.note='รับตามคิว '+count+' งาน • +'+num(total)+' ฿'+(scams.length?' (โดนบิด '+scams.length+' งาน)':'')+(book().referral!=null?' • ได้งานแนะนำพรุ่งนี้':'');sound(scams.length?'alert':'coin')}
 render()
 if(scams.length&&p.ev==='dm'&&typeof gameNotice==='function'){
  gameNotice('💸 โดนลูกค้าบิดระหว่างรับคิว '+scams.length+' งาน!\n'+scams.map(s=>s.client+': '+s.msg).join('\n'))
 }
}
