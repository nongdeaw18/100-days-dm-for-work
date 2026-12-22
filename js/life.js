// V17: story keys and the NPC/choice bindings live in seed-data.json.
const pathKey=n=>'life'+n
const chapter=()=>cfg.paths?.[p.ev]?Number(p.ev.slice(4)):0
const dual=n=>[9,11,13,16].includes(n)
const privateRoom=n=>[26,27,29,30,32].includes(n)
function life(){
 return p.life??={karma:0,lowest:0,proof:0,help:0,classes:0,lang:0,streak:0,school:[],wage:0,worked:0,actions:0,seen:{},queue:[],log:[],cast:[]}
}
function logLife(text){
 const s=life();s.log.unshift([p.day,text]);s.log.length=Math.min(80,s.log.length)
}
function changeK(v){
 const s=life();s.karma=Math.max(-100,Math.min(100,s.karma+v));s.lowest=Math.min(s.lowest,s.karma)
}
function moodPath(){
 const s=life(),k=s.karma
 return s.lowest<=-20&&k>=20?'ชีวิตยังเริ่มใหม่ได้เสมอ':k>=80?'ชีวิตรุ่งโรจน์':k>=40?'คนดีมีอนาคต':k>=10?'เริ่มสร้างตัว':k<=-80?'เส้นทางมืด':k<=-40?'ชีวิตตกต่ำ':k<=-10?'เริ่มถลำลึก':'ชีวิตทั่วไป'
}
function plan(n,delay,from=0){
 const s=life()
 if(!n||!cfg.events[pathKey(n)]?.[0]||s.queue.some(q=>q.n===n)||p.day+delay>100)return
 s.queue.push({n,due:p.day+delay,from})
}
function workStory(o){
 const s=life()
 s.actions++
 if(privateInvite(o)){s.private=true;plan([26,27,29][rand(3)],1)}
 else if(o.kind==='danger'){s.hazard=p.day;plan([8,25,28][rand(3)],2)}
 else if(o.kind==='gold')plan(50,3)
 else if(s.actions===1)plan(2,1)
}
function lifeMorning(locked){
 const s=life()
 if(s.lastStudy<p.day-1)s.streak=0
 if(s.house&&!locked)p.energy=clamp(p.energy+3)
 if(s.wage&&!locked&&!noWork()&&!p.fainted){
  p.cash+=s.wage;s.worked++;p.note+=' • งานประจำ +'+num(s.wage)+' ฿'
  if(s.worked%5===0)changeK(3)
  if(s.worked===3)plan(45,1)
  if(s.worked===5)plan(60,1)
 }
}
function greyLink(){return p.lovers.find(j=>career(j)?.grey)}
function eligible(n,queued=false){
 const s=life(), k=s.karma
 if(!cfg.events[pathKey(n)]?.[0])return false
 if(dual(n))return p.lovers.length>=2
 if(n===31)return greyLink()!=null
 if(n===60&&p.rose)return false
 if(n===37)return !s.seen[n]
 if(n>=38&&k<10)return false
 switch(n){
 case 1:case 6:case 25:return p.venue>0||queued
 case 12:case 14:return queued||p.lovers.length>0
 case 19:case 22:return queued||p.cash>=cfg.scamMin
 case 26:case 27:case 29:return queued||s.private||p.venue>=4||p.risk>=45
 case 15:case 20:case 23:case 24:case 30:case 32:case 36:return queued
 case 38:return s.actions>=3||p.streak>=3
 case 39:return s.lang>=3
 case 40:return s.cleared
 case 41:return k>=15
 case 42:return s.best>=7
 case 43:return s.lang>=10
 case 44:return p.iq>=50&&s.classes>=2&&!s.wage
 case 45:return s.worked>=3
 case 46:return s.worked>=1
 case 47:return !!(s.school[4]||s.school[6])
 case 48:return s.shop
 case 49:return s.help>0
 case 50:return k>=20
 case 51:return s.help>0||s.classes>=4
 case 52:return s.wage>0&&p.cash>=30000&&!s.house
 case 53:return p.lovers.length===1&&p.links[p.lovers[0]].kind==='lover'&&p.day-p.links[p.lovers[0]].start>=7
 case 54:return s.lang>=10&&k>=30
 case 55:return s.actions>=8||s.shop||s.cleared
 case 56:return s.shop&&p.cash>=2500
 case 57:return k>=40&&s.help>=2
 case 58:return s.classes>=10&&!!s.school[7]&&!s.degree
 case 59:return s.brand||s.shop&&s.worked>=4
 case 60:return p.day>=90&&k>=40&&s.wage>=600&&s.worked>=5&&!!s.degree&&p.lovers.length>=1
 default:return true
 }
}
function castLife(n,from=0){
 const s=life(),id=cfg.paths[pathKey(n)][0]
 s.cast=dual(n)?p.lovers.slice(0,2):n===31?[greyLink()]:n===53?[p.lovers[0]]:[100+id]
 if(n===36)s.cast.push(100+(cfg.paths[pathKey(from)]?.[0]||37))
 s.origin=from;s.seen[n]=p.day
 return pathKey(n)
}
function pickLife(){
 const s=life()
 if(p.played||noWork())return ''
 const open=n=>!cfg.events[pathKey(n)]?.[4]||p.day-p.last>1||p.risk>=cfg.stormRisk
 s.queue=s.queue.filter(q=>q.due>=p.day-10)
 const q=s.queue.find(v=>v.due<=p.day&&eligible(v.n,true)&&open(v.n))
 if(q){s.queue.splice(s.queue.indexOf(q),1);return castLife(q.n,q.from)}
 if(rand(100)>=Math.min(85,50+Math.abs(s.karma)*.35))return ''
 const choices=[]
 const roughMode=(typeof hasRoughPartner==="function"&&hasRoughPartner())||(p.roughJobs||0)>=2||!!p.onlyfans
 for(let n=1;n<=60;n++){
  if(!eligible(n)||!open(n)||s.seen[n]&&(n>=37||p.day-s.seen[n]<12))continue
  const bad=!!cfg.events[pathKey(n)]?.[4]
  let weight=bad?(roughMode?12:4):(p.luck>95?9:4)
  if(bad&&p.iq>=90)weight*=0.8
  if(bad&&p.armor)weight*=Math.max(0,1-cfg.armor/100)
  if(n>=25&&n<=32&&(roughMode||greyLink()!=null))weight*=3
  if([8,20,23,24].includes(n)&&roughMode)weight*=3
  if(s.seen[n])weight/=2
  choices.push([n,weight])
 }
 let x=Math.random()*choices.reduce((v,a)=>v+a[1],0)
 const selected=choices.find(a=>(x-=a[1])<0)
 return selected?castLife(selected[0]):''
}
function lifeAct(n,i){
 const s=life(),[delta,next,action]=cfg.paths[p.ev][1][i]
 changeK(delta)
 let msg=''
 if(action==='proof')s.proof++,msg='เก็บหลักฐานแล้ว'
 if(action==='help')s.help++,msg='มีคนจดจำความช่วยเหลือ'
 if(action==='study')p.iq=clamp(p.iq+4),msg='ฉลาด +4'
 if(action==='split'||action==='leave'){
  const id=s.cast[action==='split'?1:0]
  if(p.lovers.includes(id)){msg='แยกทางกับ '+p.links[id].name;removePartner(id)}
 }
 if(n===36)s.cleared=false;
 if(n===36&&i!==2){
  s.cleared=s.proof>0
  if(s.cleared){p.risk=clamp(p.risk-10);msg='หลักฐานช่วยยืนยันเรื่องราว • เสี่ยงลดอีก 10 จุด'}
  else {p.risk=clamp(p.risk+10);msg='หลักฐานไม่พอ • เสี่ยงเพิ่ม 10 จุด'}
 }
 if(action==='house')s.house=true,msg='มีบ้าน • เช้าวันใหม่ อดทน +3'
 if(action==='love')s.love=true,msg='วางแผนอนาคตร่วมกันแล้ว'
 if(action==='shop'||action==='brand')s.shop=true
 if(action==='brand')s.brand=true
 if(action==='degree')s.degree=true
 if(['shop','job','raise','brand','degree'].includes(action)){
  s.wage=Math.min(3000,Math.max(600,s.wage+({shop:300,job:300,raise:450,brand:700,degree:600})[action]))
  msg='รายได้ประจำ '+num(s.wage)+' ฿/วัน'
 }
 if(action==='retire'){
  if(p.day>=90){p.done=100;p.note='คุณได้พบกับชีวิตใหม่ บทเรียนนี้จะสอนให้คุณรู้ว่าชีวิตต้องใช้อย่างมีคุณค่า';s.retired=true}
  else{p.cash+=15000;p.risk=0;p.note='สำเร็จการศึกษาและงานมั่นคง (ต้องอยู่ถึงวันที่ 90+ จึงจะจบเส้นทางนี้ได้)'}
 }
 if(next&&(![40].includes(next)||s.cleared))plan(next,3+rand(3),n)
 if([26,29].includes(n)&&i===2&&!p.rose&&(p.day>=45||p.unlockedVenue>=4)&&rand(100)<15){p.rose=p.day;msg='กุหลาบดำ • ดูเมนูสุขภาพภายใน 19 วัน'}
 if(msg)p.note+=' • '+msg
 logLife((cfg.events[p.ev]?.[1]||p.ev)+' — '+p.note)
}
const courses=['การศึกษานอกระบบ','ภาษาอังกฤษ','ภาษาจีน','คอมพิวเตอร์','การตลาดออนไลน์','การเงินและบัญชี','บริหารธุรกิจ','มหาวิทยาลัย']
const fees=[2500,6000,10000,12000,20000,25000,50000,120000]
const dailyTuition=[300,600,900,1200,1800,2400,3500,6000]
function dailyStudyCost(){
 const s=life()
 if(!s.classes||s.degree)return 0
 let maxIdx=-1
 for(let i=0;i<courses.length;i++)if(s.school[i]>0)maxIdx=i
 const base=maxIdx>=0?dailyTuition[maxIdx]:0
 return (typeof hasAcademicPartner==='function'&&hasAcademicPartner())?Math.round(base*0.8):base
}
function courseRule(j){
 const s=life()
 switch(j){
  case 0:return [true,'']
  case 1:return [p.tier>=2||s.classes>=1,'ต้องคลาส 2 หรือเรียนแล้ว 1 ครั้ง']
  case 2:return [p.tier>=2&&((p.unlockedVenue||0)>=2||p.lovers.length>=1),'ต้องคลาส 2 และปลดล็อกด่าน 3 หรือมีแฟน/กิ๊ก']
  case 3:return [p.iq>=48,'ต้องฉลาด ≥ 48']
  case 4:return [(p.unlockedVenue||0)>=3||(p.contacts||0)>=8,'ต้องปลดล็อกด่าน 4 หรือคอนเนคชั่น ≥ 8']
  case 5:return [p.tier>=3&&(p.lovers.some(k=>(career(k)?.tier||0)>=3)||s.classes>=4),'ต้องคลาส 3 และมีคู่ระดับ 3+ หรือเรียน 4 ครั้ง']
  case 6:return [(p.unlockedVenue||0)>=4&&p.lovers.length>=1,'ต้องปลดล็อกด่าน 5 และมีแฟน/กิ๊กอย่างน้อย 1 คน']
  case 7:return [p.day>=90&&s.classes>=6&&p.lovers.some(k=>lv(k)>=4),'ต้องถึงวันที่ 90+, เรียน 6 ครั้ง และมีคู่เลเวล +4']
  default:return [true,'']
 }
}
function learn(j){
 if(catchUp())return render()
 const s=life(),feeList=cfg?.courseFees||fees,nameList=cfg?.courseNames||courses
 const cost=j===8?0:(feeList[j]??fees[j])
 const [unlocked]=courseRule(j)
 if(p.done||p.ev==='jail'||s.actionDay===p.day||p.energy<=6||cost>p.cash||cost==null||!unlocked)return
 p.energy-=6;p.cash-=cost;s.actionDay=p.day
 if(j===8){s.help++;changeK(8);p.note='ช่วยงานชุมชน';if(s.help===1)plan(49,4)}
 else{
  s.classes++;s.school[j]=(s.school[j]||0)+1
  s.streak=s.lastStudy===p.day-1?s.streak+1:1;s.lastStudy=p.day;s.best=Math.max(s.best||0,s.streak)
  p.iq=clamp(p.iq+(j===3?6:4));changeK(j===1||j===2?5:3)
  if(j===1||j===2)s.lang++
  p.note='เรียน'+(nameList[j]||courses[j])+' • ครั้งที่ '+s.school[j]
  if(s.lang===3)plan(39,1)
  if(s.lang===10)plan(43,1)
  if(s.streak===7)plan(42,1)
  if(j===4||j===6)plan(47,2)
  if(s.classes>=10&&s.school[7]&&!s.degree)plan(58,1)
  if(eligible(44))plan(44,2)
  if(j===5)p.risk=clamp(p.risk-6)
 }
 logLife(p.note);render();journal()
}
function journal(){
 const s=life(),feeList=cfg?.courseFees||fees,nameList=cfg?.courseNames||courses,studyCost=dailyStudyCost()
 const cm=cfg?.courseMedia||{}
 const banner=(cm.bg||cm.img)?'<div class="activityBanner"'+(cm.bg?' style="background-image:linear-gradient(rgba(12,18,36,.52),rgba(12,18,36,.84)),url('+esc(cm.bg)+')"':'')+'>'+(cm.img?'<img class="bannerArt" src="'+esc(cm.img)+'" alt="">':'')+'<div class="bannerMeta"><strong>📖 สมุดชีวิตและการเรียน</strong></div></div>':''
 const customBtns=(cfg?.customCourses||[]).filter(c=>c&&c.enabled!==false).map(c=>{
  const fee=Number(c.fee||0),eCost=Number(c.energyCost??6)
  const reqs=[]
  if((c.reqTier||1)>1&&p.tier<c.reqTier)reqs.push('คลาส '+c.reqTier)
  if((c.reqDay||1)>1&&p.day<c.reqDay)reqs.push('วันที่ '+c.reqDay+'+')
  if((c.reqClasses||0)>0&&s.classes<c.reqClasses)reqs.push('เรียน '+c.reqClasses+' ครั้ง')
  const ok=!reqs.length
  const stats=formatStatTags({iq:c.iq,beauty:c.beauty,luck:c.luck,risk:c.risk})
  return button((c.icon||'📚')+' '+esc(c.name)+' · '+(fee?num(fee)+' ฿':'ฟรี')+(stats?' ('+esc(stats)+')':'')+(ok?'':'<small>🔒 ต้อง '+esc(reqs.join(', '))+'</small>'),"learnCustomCourse('"+esc(c.id)+"')",p.done||s.actionDay===p.day||p.energy<=eCost||p.cash<fee||!ok)
 }).join('')
 show('📖 สมุดชีวิต', banner+'<div class="lifeSummary"><b>'+moodPath()+'</b> · วันที่ '+p.day+'<br>เรียน '+s.classes+' ครั้ง · ภาษา '+s.lang+'/10 · ต่อเนื่อง '+s.streak+'/7 วัน<br>หลักฐาน '+s.proof+' ชิ้น · รายได้ประจำ '+num(s.wage)+' ฿/วัน'+(studyCost?'<br>📚 ค่าเรียนรายวัน '+num(studyCost)+' ฿/วัน':'')+'<br>'+num(p.cash)+' ฿ • อดทน '+p.energy+'</div>'+
 '<p>'+(s.actionDay===p.day?'วันนี้ทำกิจกรรมแล้ว':p.energy<=6?'พักเพิ่มความอดทนก่อน':'เลือกได้วันละ 1 กิจกรรม • ใช้อดทน 6')+'</p>'+
 '<details open><summary>เรียนและทำกิจกรรม</summary>'+[...courses,'อาสาช่วยชุมชน'].map((label,i)=>{
  const title=i<8?(nameList[i]||label):label,cost=i<8?(feeList[i]??fees[i]):0
  const [ok,why]=courseRule(i)
  const sub=ok?(dailyTuition[i]?'<small>📚 ค่าเรียนรายวัน '+num(dailyTuition[i])+' ฿/วัน</small>':''):'<small>🔒 '+why+'</small>'
  return button(esc(title)+' · '+(cost?num(cost)+' ฿':'ฟรี')+sub,'learn('+i+')',p.done||s.actionDay===p.day||p.energy<=6||p.cash<cost||!ok)
 }).join('')+customBtns+'</details>'+
 '<p>เรียนภาษาช่วยเปิดงานล่าม เรียนการตลาดหรือบริหารเพื่อเริ่มร้านค้า เรียนครบ 10 ครั้งรวมมหาวิทยาลัยเพื่อรับโอกาสจบปริญญา</p><h3>บันทึกการตัดสินใจ</h3>'+s.log.map(([d,t])=>'<p>วันที่ '+d+' · '+esc(t)+'</p>').join(''))
 if(typeof modalToast==='function')modalToast('📚 ยิ่งเรียนมาก ยิ่งถูกหลอกยาก')
}
function migrateLife(c){
 if(!c?.events)return
 if(!c.paths){
  if(c.careers?.length>=77&&!c.careers.some(x=>x.id===80||x.id===81))c.careers.splice(77,0,...structuredClone(seed.careers.slice(77,79)))
  c.paths=structuredClone(seed.paths)
  for(const k of Object.keys(seed.paths))c.events[k]=structuredClone(seed.events[k])
 }
 for(const [k,v] of Object.entries(seed.paths)){
  const [npcID,opts]=c.paths[k]
  if(npcID!==v[0]||opts.length!==3||!opts.every(([delta,target,action],i)=>Number.isInteger(delta)&&Math.abs(delta)<=100&&Number.isInteger(target)&&target>=0&&target<=60&&v[1][i][2]===action))throw Error('Invalid path')
 }
}
function lifeDemo(n){
 if(!previewMode)return
 scenario(0)
 const s=life()
 if(dual(n)||n===53||n===31){
  p.lovers=dual(n)?[126,101]:[n===31?146:155]
  p.lovers.forEach((id,i)=>p.links[id]={name:i?'บาส':'นนท์',kind:i?'fling':'lover',slot:i,start:1,place:0})
 }
 if(n>=38)Object.assign(s,{karma:55,classes:10,lang:10,worked:7,wage:900,help:3,shop:true})
 if(n===36)s.proof=1
 p.ev=castLife(n);render()
}
function episodeList(group=0){
 if(!previewMode)return
 const sets=[1,9,17,25,33,41,51,61]
 const tabs=['หน้าร้าน','ความรัก','การเงิน','อิทธิพล','กระแส','โอกาส','อนาคต']
 show('ทดลองอีเวนต์ V17','<small>ไม่บันทึกผล • กด ☰ ข้างวันที่เพื่อเลือกเรื่องใหม่</small><div class="epTabs">'+tabs.map((s,i)=>button(s,'episodeList('+i+')',false,i===group?'gold':'')).join('')+'</div>'+
 Array.from({length:sets[group+1]-sets[group]},(_,i)=>{
  const n=sets[group]+i,k=pathKey(n)
  return button((n===36?eventGuest('host'):personIcon(100+(cfg.paths[k][0]||26)))+'<span>'+esc(cfg.events[k]?.[1]||k)+'</span>','lifeDemo('+n+')',!cfg.events[k]?.[0],'epRow')
 }).join('')+button('ย้อนกลับ','demoList()'))
}
function eventGuest(key){return '<div class="head artNPC" style="background-image:url('+portraitURL('assets/npcs/'+key+'.webp')+')"></div>'}
function showCast(){
 const n=chapter(),s=life(),e=cfg.events[p.ev]
 if(!e)return
 const cast=n?s.cast:p.ev==='collision'?bonds().pair:['pressure','milestone','adultery_suit'].includes(p.ev)&&p.source!=null?[p.source]:[{audit:156,jail:126,gift:113,lotto:122,scam:147,faith:153,danger:144,mule:146,share:122,adultery_suit:140}[p.ev]??p.lovers[0]??140]
 const mood=n===36?'live':n===9||n===16||p.ev==='collision'?'angry':privateRoom(n)||p.ev==='pressure'?'dark':e[4]?'alert':'happy'
 $('scene').dataset.emotion=mood
 const symbol={live:'● LIVE',angry:'💢',dark:'⚠',alert:'⁉',happy:'✦'}[mood]
 const names=cast.map(id=>p.links?.[id]?.name||career(id)?.name||cfg.jobs[id]||'แขก')
 html('bubble','<div class="npcArt">'+(n===36?eventGuest('host')+personIcon(cast[1]):cast.map(id=>personIcon(id)).join('')+([10,15].includes(n)?eventGuest('wife'):''))+'<b>'+symbol+'</b></div><div class="npcLine"><b>'+esc(n===36?'พิธีกร • วันนี้มีเรื่องมาเคลียร์':names.join(' · '))+'</b><br>'+esc(e[2])+'</div>')
 if(n===36)$('story').textContent=(s.origin&&cfg.events[pathKey(s.origin)]?'จากเรื่อง “'+cfg.events[pathKey(s.origin)][1]+'” • ':'')+$('story').textContent
 if(n===36)$('story').textContent+=' • หลักฐาน '+s.proof+' ชิ้น'
}

// Fictional time-limited story. No link to any actual illness.
function roseDay(){return p.rose?p.day-p.rose+1:0}
function healer(){return p.lovers.find(j=>[80,81].includes(career(j)?.id)&&p.links[j]?.kind==='lover'&&lv(j)===8)}
function roseTick(){
 const day=roseDay()
 if(!day)return
 if(day>=4)p.beauty=clamp(p.beauty-(day<7?5:day<11?8:15))
 p.note+=' • กุหลาบดำ เหลือ '+Math.max(0,20-day)+' วัน'
 if(day>=20){p.done=9;p.note='วันที่ไม่มีใครทักมาอีกแล้ว • กุหลาบดำ'}
}
function roseMenu(){
 const day=roseDay()
 return '<div class="lifeSummary"><b>🥀 กุหลาบดำ • โรคสมมุติในเกม</b><br>'+(day?'วันที่ '+day+'/20 · '+(day>=15?'งดงาน':day>=7?'ลูกค้าลดลง':day>=4?'เริ่มมีผื่น':'ยังไม่มีผื่น'):'ยังไม่พบกุหลาบดำ')+'<br>ต้องมีแฟนหมอหรือพยาบาล +8 และยาสารพัดนึก 1 ชิ้นก่อนถึงวันที่ 20</div>'+
 button(p.panacea?'มียาสารพัดนึกแล้ว':'ยาสารพัดนึก · 150,000 ฿','roseCare(false)',!!p.panacea||p.cash<150000)+
 (day?button('รักษากุหลาบดำ '+(healer()!=null?'• มีแฟนที่ช่วยรักษาได้':'• ขาดแฟนสายแพทย์ +8'),'roseCare(true)',!p.panacea||healer()==null,'gold'):'')
}
function roseCare(cure){
 if(catchUp())return render()
 if(p.done||p.ev==='jail')return
 if(cure){
  if(!p.rose||!p.panacea||healer()==null)return
  p.rose=0;p.panacea=false;p.note='หายจากกุหลาบดำแล้ว'
 }else{
  if(p.panacea||p.cash<150000)return
  p.cash-=150000;p.panacea=true;p.note='ได้รับยาสารพัดนึก'
 }
 logLife(p.note);render();healthShop()
}
function roseDemo(){
 if(!previewMode)return
 scenario(0);p.rose=5;p.cash=180000;p.lovers=[181];p.links[181]={slot:0,kind:'lover',name:'นัท',start:1,place:0};p.levels={181:8}
 render();healthShop()
}
