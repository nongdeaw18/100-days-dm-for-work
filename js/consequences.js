const healthNames=['ปกติ','รอตรวจ','เจ็บป่วย','ต้องรักษา','พักฟื้น']
const noWork=()=>p.health>=2||!!p.rose&&roseDay()>=15
const hasMystic=()=>p.lovers?.some(j=>career(j)?.track===circles[4]&&!p.links[j].away)
const hasRoughPartner=()=>p.lovers?.some(j=>[circles[0],circles[1]].includes(career(j)?.track)&&!p.links?.[j]?.away)
const roughPartnerCount=()=>p.lovers?.filter(j=>[circles[0],circles[1]].includes(career(j)?.track)&&!p.links?.[j]?.away).length||0
const strongMystic=()=>p.lovers?.some(j=>career(j)?.track===circles[4]&&lv(j)===8&&!p.links[j].away)
function careItems(){
 const cost=Math.floor(B().therapy*(p.insured?.5:1)*(1-hasPair(9)/100))
 return [
 ['ถุงยาง • มี '+(p.protection||0)+' ชิ้น',B().protection,false,()=>p.protection=(p.protection||0)+1],
 ['ตรวจสุขภาพ',B().test,p.health!==1,()=>{p.health=p.infected?2:0}],
 ['ประกัน • ลดค่ารักษาครั้งต่อไป 50%',B().insurance,!!p.insured,()=>p.insured=true],
 ['เข้ารักษา',cost,![2,3].includes(p.health),()=>{p.health=4;p.infected=false;p.insured=false}],
 ['แพ็กเกจพักฟื้นทันที',B().recovery,p.health!==4,()=>p.health=0]
 ]
}
function healthShop(){
 show('🩺 สุขภาพและการป้องกัน','<div class="meet">สถานะ • '+healthNames[p.health||0]+'<br>เงินสด '+num(p.cash)+' ฿<small>'+(noWork()?'งดงานและรายได้ร้านชั่วคราว':'ถุงยางใช้ได้ 1 ชิ้นต่อครั้ง')+'</small></div>'+careItems().map(([name,cost,off],i)=>button(name+' · '+num(cost)+' ฿','careBuy('+i+')',off||p.cash<cost)).join('')+
 roseMenu()+(p.health>=2&&p.cash<careItems()[3][1]&&p.health!==4?button('ใช้สิทธิ์ช่วยเหลือ • พักฟื้นฟรี','freeCare()'):'')+'<small>สถานะและโอกาสทั้งหมดเป็นกติกาสมมุติในเกม</small>')
}
function freeCare(){if([2,3].includes(p.health)&&p.cash<careItems()[3][1]){p.health=4;p.infected=false;render();healthShop()}}
function careBuy(i){
 if(catchUp())return render()
 const [,cost,off,buy]=careItems()[i]
 if(off||p.cash<cost||p.done)return
 p.cash-=cost;buy();render();healthShop()
}
function healthDay(){
 if(p.health===4){p.health=0;p.note+=' • พักฟื้นครบแล้ว'}
 else if(p.health===1){p.health=p.infected?2:0;p.note+=' • ผลตรวจ '+healthNames[p.health]}
 else if(p.health===2)p.health=3
 if(noWork()){
  p.beauty=clamp(p.beauty-6);p.energy=clamp(p.energy-6);p.risk=clamp(p.risk+14)
  p.note+=' • งดงาน ไปที่ร้านค้า › สุขภาพ'
 }
}
const pressureText=['ฝากของที่ไม่ทราบที่มา','ขอใช้บัญชีของคุณ','บังคับให้ไปส่งของผิดกฎหมาย','กดดันให้รับผิดแทน','ข่มขู่ให้เปิดบัญชีม้า','บังคับให้ไปขายยา']
function nextStory(){
 if(p.played)return 'dm'
 const e=cfg.events
 const roughBoost=roughPartnerCount()*12+Math.min(20,(p.roughJobs||0)*3)
 if(e.collision?.[0]&&rand(100)<bonds().chance)return 'collision'
 const j=[...p.lovers].sort((a,b)=>(influence(b)+([circles[0],circles[1]].includes(career(b)?.track)?20:0))-(influence(a)+([circles[0],circles[1]].includes(career(a)?.track)?20:0)))[0]
 const roughPressure=j!=null&&[circles[0],circles[1]].includes(career(j)?.track)?18:0
 if(j!=null&&e.pressure?.[0]&&rand(100)<Math.min(75,influence(j)+roughPressure+Math.min(15,(p.roughJobs||0)*2))){
  p.source=j
  const index=B().control.reduce((v,n,i)=>influence(j)>=n?i:v,0)
  p.threat=Math.min(5,Math.max(index===2||index===3?2+rand(2):index, roughPressure?1+rand(3):0))
  return 'pressure'
 }
 const hero=p.lovers.find(k=>lv(k)===8&&!p.links[k].rewarded)
 if(hero!=null&&e.milestone?.[0]){p.source=hero;return 'milestone'}
 const highPartners=p.lovers.filter(k=>!p.links?.[k]?.away&&((career(k)?.tier||0)>=5||lv(k)>=6))
 const highEvs=['adultery_suit','wife_hunt'].filter(k=>e[k]?.[0])
 if(highPartners.length&&highEvs.length&&p.day>20&&rand(100)<10+highPartners.length*6){
  p.source=highPartners[rand(highPartners.length)]
  return highEvs[rand(highEvs.length)]
 }
 if(e.exposure?.[0]&&!p.health&&rand(100)<B().healthChance+Math.floor(roughBoost/2))return 'exposure'
 if(!p.rose&&(p.day>=45||p.unlockedVenue>=4)&&(hasRoughPartner()||(p.roughJobs||0)>=2)&&rand(100)<12+roughPartnerCount()*8+Math.min(15,(p.roughJobs||0)*3)){
  p.rose=p.day;p.note=(p.note?p.note+' · ':'')+'🥀 กุหลาบดำ (จากความเสี่ยงสายลุย/อิทธิพล) • ดูเมนูสุขภาพภายใน 19 วัน'
 }
 if(e.faith?.[0]&&hasMystic()&&rand(100)<6)return 'faith'
 return ''
}
function removePartner(j){p.lovers=p.lovers.filter(k=>k!==j);syncPartners()}
function staleStory(){
 return (['pressure','milestone'].includes(p.ev)&&!p.lovers.includes(p.source))||(p.ev==='collision'&&bonds().pair.length<2)
}
function storyText(){
 const j=p.source
 if(p.ev==='collision'){
  const names=bonds().pair.map(k=>p.links[k].name+' ('+(career(k)?.name||cfg.jobs[k])+')')
  const cs=typeof activeCollisionStory==='function'?activeCollisionStory():null
  if(cs?.story){
   const a=names[0]||'คนรักคนที่ 1',b=names[1]||'คนรักคนที่ 2'
   return cs.story.includes('{A}')||cs.story.includes('{B}')?cs.story.replaceAll('{A}',a).replaceAll('{B}',b):names.join(' กับ ')+' • '+cs.story
  }
  return names.join(' กับ ')+' เจอกันแล้ว! ทางเลือกสุดท้ายอาจจบเกม'
 }
 if(p.ev==='pressure')return p.links[j].name+' • '+pressureText[p.threat]+' • อิทธิพล '+influence(j)+'%'+(p.threat>=4?' ยอมทำตามอาจจบเกม':'')
 if(p.ev==='milestone')return p.links[j].name+' • '+({13:'ยื่นข้อเสนอร่วมเปิดกิจการ',67:'แนะนำทุนเรียนต่อ',53:'ช่วยเตือนเรื่องความเสี่ยง'}[career(j)?.id]||'พร้อมสนับสนุนอนาคตของคุณ')
 if(p.ev==='adultery_suit'){
  const name=p.links?.[j]?.name||'คนรักระดับสูง'
  return name+' ('+(career(j)?.name||'ระดับสูง')+') • ครอบครัวอีกฝ่ายส่งหมายศาลฟ้องชู้และขู่เอาเรื่อง!'
 }
 if(p.ev==='exposure')return (cfg.events.exposure?.[3]||'')+' • มีถุงยาง '+(p.protection||0)+' ชิ้น'
 return cfg.events[p.ev]?.[3]||''
}
function storyEffects(i){
 if(p.ev==='exposure'&&i!==1){
  if(i===0)p.protection--
  else{p.health=1;p.infected=rand(100)<B().infection;p.note+=' • รอตรวจสุขภาพ'}
 }
 if(p.ev==='pressure'){
  if(i===0)removePartner(p.source)
  if(i===2&&p.threat>=4)finish(p.threat===4?6:8)
 }
 if(p.ev==='adultery_suit'&&i===1&&p.source!=null){removePartner(p.source);p.note+=' • ยอมความและเลิกคบเพื่อจบคดี'}
 if(p.ev==='milestone'){p.links[p.source].rewarded=true;p.future=career(p.source)?.name||'คนรัก'}
}
function clash(i){
 const pair=bonds().pair
 const cs=typeof activeCollisionStory==='function'?activeCollisionStory():null
 if(cs?.extraRisk)p.risk=clamp(p.risk+Number(cs.extraRisk))
 if(i===0){removePartner(pair[0]);removePartner(pair[1]);p.note+=' • พูดความจริง ทั้งคู่บอกเลิก';return}
 if(i===1){removePartner(pair[1]);p.note+=' • เลิกคบคนที่สอง';return}
 const leaver=pair[rand(2)]
 const name=p.links[leaver]?.name||'คนรัก'
 removePartner(leaver)
 p.note+=' • ขอตัวออกไป '+name+' บอกเลิก'
}
function upgradeBond(c){
 if(!c?.events)return
 if(!c.bond){
  c.bond=structuredClone(seed.bond)
  c.careers=seed.careers.map(v=>{
   const old=c.careers?.find(x=>x.id===v.id)
   return old?{...v,...old,track:v.track,grey:v.grey,...([53,54].includes(v.id)?{tier:v.tier,income:v.income}:{})}:structuredClone(v)
  })
  for(const k of ['collision','pressure','exposure','faith','milestone'])c.events[k]=structuredClone(seed.events[k])
 }
}
function validBond(c){
 const b=c.bond
 const tracks=typeof trackList==='function'?trackList(c):circles
 if(!Array.isArray(tracks)||!tracks.length||!tracks.every(s=>typeof s==='string'&&s.trim()&&s.length<=60)||new Set(tracks.map(s=>s.trim())).size!==tracks.length)return false
 if(c.tracks&&(!Array.isArray(c.tracks)||c.tracks.length<1))return false
 if(c.trackIcons&&(!Array.isArray(c.trackIcons)||!c.trackIcons.every(s=>typeof s==='string'&&s.length<=12)))return false
 if(c.trackCounters&&(typeof c.trackCounters!=='object'||Array.isArray(c.trackCounters)||!Object.entries(c.trackCounters).every(([k,arr])=>tracks.includes(k)&&Array.isArray(arr)&&arr.every(x=>tracks.includes(x)&&x!==k))))return false
 const checks=(v,base)=>Array.isArray(base)?Array.isArray(v)&&v.length===base.length&&base.every((x,i)=>checks(v[i],x)):typeof base==='number'?Number.isInteger(v)&&Math.abs(v)<=1000000:typeof v===typeof base
 const checkBuffs=b&&Array.isArray(b.buffs)&&b.buffs.length>=tracks.length&&b.buffs.every(row=>checks(row,seed.bond.buffs[0]))
 return b&&checkBuffs&&Object.entries(seed.bond).every(([k,v])=>k==='buffs'||checks(b[k],v))&&b.limit>0&&b.limit<=10&&b.cap>=0&&b.cap<=90&&
 ['healthChance','infection'].every(k=>b[k]>=0&&b[k]<=100)&&['protection','test','insurance','therapy','recovery'].every(k=>b[k]>=0)&&
 b.tiers.every(row=>row.every(n=>n>=0)&&row[0]>0&&row.reduce((x,y)=>x+y,0)===100)&&
 b.combos.every(row=>row[3]>=0&&row[3]<=100)&&
 c.careers.every((v,i)=>tracks.includes(v.track)&&(!v.photo||/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(v.photo))&&(!seed.careers[i]||v.id===seed.careers[i].id))&&new Set(c.careers.map(c=>c.id)).size===c.careers.length
}
function bondAdmin(i,d,f,box){
 const b=d.bond,field=(k,l)=>f(l,'bond.'+k,k.split('.').reduce((s,n)=>s[n],b))
 const names=id=>d.careers.find(c=>c.id===id)?.name||'#'+id
 if(i===22)return box('สุ่มและความเสี่ยง',Object.entries({limit:'สิทธิ์ต่อวัน (1–10)',cap:'เพดาน % (0–90)',cross:'ต่อสายเพิ่ม',same:'อาชีพซ้ำ',place:'ที่เดียวกัน'}).map(([k,l])=>field(k,l)).join('')+b.base.slice(2).map((_,n)=>field('base.'+(n+2),'คบ '+(n+2)+' คน')).join(''))+
 b.tiers.map((a,k)=>box(['ปกติ','ประจำร้าน','ประจำ 3 วัน'][k]+' • รวม 100%',a.map((v,n)=>field('tiers.'+k+'.'+n,['ระดับเดียวกัน','ต่ำกว่า','สูงกว่า'][n])).join(''))).join('')+
 b.enemies.map(([x,y],n)=>box(names(x)+' × '+names(y),[2,3,4].map((m,k)=>field('enemies.'+n+'.'+m,['ล็อกแฟนคู่','แฟนคู่ %','มีกิ๊ก %'][k])).join(''))).join('')+
 b.combos.map(([x,y,title],n)=>box(names(x)+' × '+names(y),field('combos.'+n+'.3',title))).join('')
 if(i===23){
  const tracks=typeof trackList==='function'?trackList(d):circles
  while(b.buffs.length<tracks.length)b.buffs.push([[0,0,0,0],[0,0,0,0]])
  return tracks.map((name,t)=>box((typeof trackIcon==='function'?trackIcon(name,d)+' ':'')+name,b.buffs[t].map((a,n)=>a.map((_,k)=>field('buffs.'+t+'.'+n+'.'+k,(n?'กิ๊ก ':'แฟน ')+['อดทน','ฉลาด','ดวง','สวย'][k])).join('')).join(''))).join('')+
  box('รายได้เพิ่ม %',b.plus.map((_,n)=>field('plus.'+n,'+'+n)).join(''))+
  box('แรงกดดัน %',b.control.map((_,n)=>field('control.'+n,['1–3','4–7','8–14','15–21','22–30','31+'][n]+' วัน')).join(''))+
  box('สุขภาพ',Object.entries({healthChance:'โอกาสพบงาน %',infection:'โอกาสป่วยในเกม %',protection:'ถุงยาง',test:'ตรวจ',therapy:'รักษา',insurance:'ประกัน',recovery:'พักฟื้น'}).map(([k,l])=>field(k,l)).join(''))
 }
}
function addCareer(){
 const id=Math.max(...draft.careers.map(c=>c.id))+1
 if(id>=900)return
 draft.careers.push({...structuredClone(seed.careers[1]),name:'อาชีพใหม่',portrait:'',id})
 dash(5);modal.scrollTop=modal.scrollHeight
}
function deleteCareer(i){
 const c=draft.careers[i]
 if(!c)return
 if(i>=seed.careers.length&&i===draft.careers.length-1&&!p.lovers.some(j=>career(j)?.id===c.id))draft.careers.pop()
 else c.enabled=false
 dash(5)
}
function uploadNPC(i,input){
 const file=input.files[0],c=draft.careers[i]
 if(!file)return
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>250000)return gameNotice('ใช้ PNG, JPG หรือ WebP ไม่เกิน 250 KB')
 const reader=new FileReader()
 reader.onload=()=>{c.photo=reader.result;input.previousElementSibling.textContent='✓ รอการบันทึก'}
 reader.readAsDataURL(file)
}
const previewMode=new URLSearchParams(location.search).has("demo")||location.hash==="#demo"
function scenario(n){
 p={...fresh("ทดลองเล่น"),tier:3,day:15,unlockedVenue:6,cash:50000,links:{},streak:0,venue:0}
 upgrade=false
 const add=(id,name,kind="lover")=>{
  p.links[id]={slot:p.lovers.length,name,kind,start:1,place:0}
  p.lovers.push(id)
 }
 if(n===1){add(126,'นนท์');rollState().cards[1]={id:1,j:101,name:'บาส',place:0};p.rolls.used=1}
 if(n===2){add(126,'นนท์');add(101,'บาส','fling');p.ev='collision'}
 if(n===3){p.ev='exposure';p.protection=1}
 if(n===4){add(146,'เจ');p.ev='pressure';p.source=146;p.threat=4}
 if(n===5){add(153,'ภพ');add(170,'วิน');p.venue=1}
 if(n===6){p.health=2;p.infected=true}
 render()
 if(n===1)relationships(1)
 if(n===5)relationships(0)
 if(n===6)healthShop()
}
function demoList(){
 show('ทดลองเล่น V17',button('✦ เลือกอีเวนต์ใหม่ 60 เรื่อง','episodeList()',false,'gold')+button('🥀 ทดลองกุหลาบดำ','roseDemo()')+button('📖 สมุดชีวิตและการเรียน','journal()')+'<small>เซฟทดลองแยกจากเกมหลัก • เลือกฉากเพื่อเริ่มใหม่</small>'+['สุ่ม 10 ครั้งที่ชายหาด','ตำรวจ × เด็กแว้น','รถไฟชนกัน','ข้อเสนอเสี่ยงสูง','ถูกกดดันให้เปิดบัญชีม้า','คอมโบสายมู','รักษาและพักฟื้น'].map((s,i)=>button(s,'scenario('+i+')',false,i===1?'gold':'')).join('')+button("เข้าเกมหลัก","location.assign(location.href.split('?')[0].split('#')[0])"))
}
