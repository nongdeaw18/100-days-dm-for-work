// IDs 0–99 are reserved for previous saves. The new IDs use the original art brief numbers +100.
function career(j){return cfg.careers?.find(c=>c.id+100===j%1000)}
const nicknames="นัท วิน ซัน บาส นนท์ ต้น เจมส์ คิว มิกซ์ ธีร์ โอม เป้ ฟิวส์ ปาล์ม ไนท์ บอย อาร์ม ภพ ท็อป เจ".split(" ");
const DEFAULT_CIRCLES=["ธุรกิจมืด","ธุรกิจสีเทา","ธุรกิจบันเทิง","ธุรกิจวิชาการ","ธุรกิจความเชื่อ"];
const DEFAULT_TRACK_ICONS=["🛵","🏙️","🎤","📚","🔮"];
const circles=[...DEFAULT_CIRCLES];
function trackList(c=typeof cfg!=="undefined"?cfg:null){
 return Array.isArray(c?.tracks)&&c.tracks.length?c.tracks:DEFAULT_CIRCLES;
}
function trackIcon(track,c=typeof cfg!=="undefined"?cfg:null){
 const list=trackList(c),idx=list.indexOf(track);
 const icons=Array.isArray(c?.trackIcons)?c.trackIcons:DEFAULT_TRACK_ICONS;
 return (idx>=0&&icons[idx])||DEFAULT_TRACK_ICONS[idx]||"✦";
}
function defaultTrackCounters(tracks=DEFAULT_CIRCLES){
 const out={};
 tracks.forEach(t=>{out[t]=[]});
 if(tracks.length>=5){
  out[tracks[0]]=[tracks[1]];
  out[tracks[1]]=[tracks[3]];
  out[tracks[3]]=[tracks[2]];
  out[tracks[2]]=[tracks[4]];
  out[tracks[4]]=[tracks[0]];
 }
 return out;
}
function getTrackCounters(c=typeof cfg!=="undefined"?cfg:null){
 if(c?.trackCounters&&typeof c.trackCounters==="object")return c.trackCounters;
 return defaultTrackCounters(trackList(c));
}
function syncTrackGlobals(c=typeof cfg!=="undefined"?cfg:null){
 circles.splice(0,circles.length,...trackList(c));
}
function trackMatchup(trackA,trackB){
 if(!trackA||!trackB||trackA===trackB)return 0;
 const map=getTrackCounters();
 const aLoses=Array.isArray(map[trackA])&&map[trackA].includes(trackB);
 const bLoses=Array.isArray(map[trackB])&&map[trackB].includes(trackA);
 if(aLoses&&!bLoses)return -1;
 if(bLoses&&!aLoses)return 1;
 return 0;
}
function careerIcon(c,variant=0){
 const base=seed.careers.find(a=>a.id===c.id)

 const src=(/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(c.photo)?c.photo:null)||(variant%2&&base?.alternate)||base?.portrait
 return src?'<div class="head artNPC" style="background-image:url('+(typeof portraitURL==='function'?portraitURL(src):src)+')"></div>':'<div class="head markNPC">'+esc(trackIcon(c.track))+'</div>'
}
function personIcon(j){return career(j)?careerIcon(career(j),Math.floor(j/1000)):npc(j%14)}
function syncPartners(){
 p.links??={}
 for(const j of Object.keys(p.links))if(!p.lovers.includes(+j)){delete p.links[j];if(p.levels)delete p.levels[j]}
 for(const j of p.lovers)if(!p.links[j]){
  const used=Object.values(p.links).map(v=>v.slot)
  p.links[j]={name:cfg.names?.[j]||clientNames[j]||"คนคุ้นเคย",kind:"lover",slot:[0,1,2,3,4].find(i=>!used.includes(i))}
 }
}
function legalFee(cost){return Math.round(cost*(1-hasPair(2)/100))}
const B=()=>cfg.bond, lv=j=>p.levels?.[j]||0
function partnerIncome(j){
 const l=p.links[j]
 return l.away?0:Math.floor(career(j).income[l.kind]*(1+B().plus[lv(j)]/100))
}
function matchRow(rows,a,b){return rows.find(([x,y])=>x===a&&y===b||x===b&&y===a)}
function duo(j,k,kind=p.links[k]?.kind){
 const a=career(j),b=career(k)
 if(!a||!b)return {risk:0}
 const e=matchRow(B().enemies,a.id,b.id),combo=matchRow(B().combos,a.id,b.id)
 const both=p.links[j]?.kind==='lover'&&kind==='lover'
 const counter=trackMatchup(a.track,b.track)
 return {combo,blocked:both&&e?.[2],risk:(e?e[both?3:4]:a.id===b.id?B().same:0)+(counter?8:0),counter}
}
function hasPair(n){
 const [x,y,,,]=B().combos[n]
 return [x,y].every(id=>p.lovers.some(j=>career(j)?.id===id&&!p.links?.[j]?.away))?B().combos[n][3]:0
}
function bonds(){
 const serious=p.lovers.filter(j=>p.links?.[j]?.kind!=='fling')
 let score=B().base[serious.length]||0,worst=-1,pair=[],notes=[]
 if(serious.length<2)return {chance:0,pair,notes}
 const tracks=new Set(serious.map(j=>career(j)?.track))
 score+=(tracks.size-1)*B().cross+Math.floor(serious.reduce((s,j)=>s+lv(j),0)/2)-Math.floor(p.iq/40)
 for(let i=0;i<serious.length;i++)for(let k of serious.slice(i+1)){
  const j=serious[i],d=duo(j,k),a=p.links[j],b=p.links[k]
  const extra=d.risk+(a.place!=null&&a.place===b.place?B().place:0)
  score+=extra
  if(extra>worst){worst=extra;pair=[j,k]}
  if(d.risk)notes.push("⚠ "+a.name+" × "+b.name+" +"+d.risk+"%")
  if(d.counter)notes.push("⚡ "+(d.counter<0?a.name+" แพ้ทาง "+b.name:b.name+" แพ้ทาง "+a.name))
  if(d.combo)notes.push("✦ "+d.combo[2]+(a.away||b.away?" (พัก)":""))
 }
 return {chance:cfg.events.collision?.[0]?Math.min(B().cap,Math.max(1,score)):0,pair,notes}
}
function influence(j){
 const l=p.links[j]
 if(!career(j)?.grey)return 0
 const days=p.day-(l.start??p.day)+1
 return clamp(B().control[[3,7,14,21,30,Infinity].findIndex(n=>days<=n)]+lv(j)*2)
}
function buffs(j,kind){
 const c=career(j)
 if(!c)return [0,0,0,0]
 const t=trackList().indexOf(c.track)
 if(t<0||!B().buffs[t])return [0,0,0,0]
 const arr=[...B().buffs[t][kind==='lover'?0:1]]
 if(t===4)arr[2]=Math.round(arr[2]*({70:2,71:2,53:3,72:3,73:4,74:4,75:5,76:5,54:6,77:7,78:8,79:10}[c.id]||5)/5)
 return arr.map(x=>lv(j)>=4?Math.round(x*1.5):x)
}
function effect(j,k){return buffs(j,k).map((v,i)=>v?['อดทน','ฉลาด','ดวง','สวย'][i]+(v>0?' +':' ')+v:'').filter(Boolean).join(' · ')}
function academicPull(){
 return p.iq>=85?4:p.iq>=65||(p.life?.classes||0)>=3?2:0
}
function hasAcademicPartner(){
 return (p.lovers||[]).some(j=>!p.links?.[j]?.away&&career(j)?.track===circles[3])
}
function partnerDay(){
 syncPartners()
 const delta=[hasPair(0),hasPair(3),hasPair(1),0]
 for(const j of p.lovers){
  const l=p.links[j],c=career(j)
  if(!c)continue
  l.start??=p.day-1
  l.away=l.kind==='fling'&&rand(100)<40
  if(l.away)continue
  buffs(j,l.kind).forEach((v,i)=>{
   const countered=v>0&&p.lovers.some(k=>k!==j&&!p.links?.[k]?.away&&trackMatchup(c.track,career(k)?.track)===-1)
   delta[i]+=countered?Math.floor(v*.5):v
  })
  if(c.track===circles[3]&&(p.iq>=65||(p.life?.classes||0)>=3)){
   delta[1]+=2
   p.cash+=500
  }
  if(rand(100)<(l.kind==='lover'?55:25)+(lv(j)>=2?10:0))p.contacts=(p.contacts||0)+c.tier
  if(lv(j)&&rand(100)<15){p.cash+=100*lv(j);if(lv(j)>=7)p.charges=(p.charges||0)+1}
  if(lv(j)>=5&&rand(100)<12)book().referral=rand(3)
 }
 ;['energy','iq','luck','beauty'].forEach((k,i)=>p[k]=clamp(p[k]+delta[i]))
 p.lastBuff=delta
 const buffSummary=['อดทน','ฉลาด','ดวง','สวย'].map((lbl,i)=>delta[i]?lbl+(delta[i]>0?' +':' ')+delta[i]:'').filter(Boolean).join(' · ')
 if(buffSummary)p.note=(p.note?p.note+' · ':'')+'แฟน/กิ๊ก: '+buffSummary
}
function rollState(){
 if(p.rolls?.day!==p.day)p.rolls={day:p.day,used:0,cards:{}}
 return p.rolls
}
function meetPool(){
 if(!p.venue)return cfg.careers.filter(c=>c.enabled)
 const tier=p.venue+1
 return cfg.careers.filter(c=>c.enabled&&(c.tier===tier||c.tier===tier+1))
}
function rollNPC(slot){
 if(catchUp())return render()
 const r=rollState()
 if(p.done||p.ev==='jail'||slot>=slots()||p.lovers.some(j=>p.links[j].slot===slot)||r.used>=B().limit)return
 const pool=meetPool()
 const groups=p.venue?[p.venue+1,p.venue+2].map((tier,i)=>({list:pool.filter(c=>c.tier===tier),w:[75,25][i]})).filter(g=>g.list.length&&g.w):[{list:pool,w:100}].filter(g=>g.list.length)
 if(!groups.length)return gameNotice("ไม่มีอาชีพที่เปิดใช้ในสถานที่นี้")
 let x=rand(groups.reduce((s,g)=>s+g.w,0)),list=groups.find(g=>(x-=g.w)<0).list
 const old=r.cards[slot]
 if(list.length>1)list=list.filter(c=>c.id!==old?.id)
 const trackPull=typeof partnerTrackCounts==='function'?partnerTrackCounts():{}
 const acadBonus=academicPull()
 const weightedList=list.flatMap(c=>Array(1+Math.min(3,p.venueTracks?.[c.track]||0)+(trackPull[c.track]||0)*2+(c.track===circles[3]?acadBonus:0)).fill(c))
 const c=weightedList[rand(weightedList.length)]
 let id=c.id+100
 while(p.lovers.includes(id))id+=1000
 const names=nicknames.filter(n=>n!==old?.name&&!p.lovers.some(j=>p.links[j].name===n))
 r.cards[slot]={id:c.id,j:id,name:names[rand(names.length)],place:p.venue}
 r.used++;save();relationships(slot,true)
}
function isOnlyFansAllowedTrack(j){
 const c=career(j);
 if(!c)return false;
 const t=typeof normalizeBizTrack==="function"?normalizeBizTrack(c.track):c.track;
 return t==="ธุรกิจสีเทา"||t==="ธุรกิจมืด"||t==="ท้องถิ่นและอิทธิพล"||t==="สายลุย";
}
function onlyFansBlocked(j,kind='lover'){
 if(!p.onlyfans)return false;
 if(!isOnlyFansAllowedTrack(j))return true;
 const count=p.lovers.filter(v=>(p.links?.[v]?.kind||'lover')===kind).length;
 return count>=1;
}
function relationships(slot=0,animate=false){
 syncPartners()
 if(p.done||p.ev==='jail')return
 const r=rollState(),b=bonds(),j=p.lovers.find(v=>p.links[v].slot===slot)
 const tab=Array.from({length:slots()},(_,i)=>{
 const n=p.lovers.find(v=>p.links[v].slot===i)
 return button(n===undefined?"＋ "+(i+1):personIcon(n),"relationships("+i+")",false,i===slot?"selected":"")
 }).join("")
 const loveCls=b.chance>=46?"loveDanger":b.chance>=21?"loveWarn":"loveSafe"
 show("แฟน / กิ๊ก　"+p.lovers.length+" / "+slots(),'<div class="matchTabs">'+tab+'</div><div class="where">📍 '+esc(venueName(p.venue))+' · 🎲 เหลือ '+Math.max(0,B().limit-r.used)+'/'+B().limit+(p.onlyfans?' · ⭐ ดาว OnlyFans (แฟน 1 · กิ๊ก 1 · เฉพาะสายธุรกิจสีเทา/ธุรกิจมืด)':'')+'</div><div class="loveBar '+loveCls+'"><div>💔 รถไฟชนกัน '+b.chance+'% ต่อวัน</div><progress max="100" value="'+b.chance+'"></progress><br>'+esc(b.notes.join(" • ")||"ไม่มีคู่ขัดแย้ง")+'<br>คอนเนคชั่น '+(p.contacts||0)+' · นั่งประจำ '+(p.streak||0)+' วัน<br>ยิ่งคบหลายสาย ยิ่งเสี่ยงถูกจับได้</div><div id="matchBody"></div>')
 if(j!==undefined)return showLink(j)
 const a=r.cards[slot],c=a&&career(a.j),left=B().limit-r.used
 let content='<div class="meet emptyMatch"><strong>✦ ช่องที่ '+(slot+1)+'</strong><p>กดสุ่มเพื่อพบคนใหม่</p><small>ใช้สิทธิ์ร่วมกันทุกช่องและทุกสถานที่<br>สิทธิ์จะกลับมาเมื่อเริ่มวันใหม่</small></div>'
 if(c?.enabled&&a.place===p.venue){
  const options=['lover','fling'].map(kind=>{
   const ds=p.lovers.map(v=>({...duo(v,a.j,kind),v}))
   const ofLock=onlyFansBlocked(a.j,kind)
   const block=ds.find(d=>d.blocked),risk=ds.reduce((s,d)=>s+d.risk,0)
   const ofReason=!isOnlyFansAllowedTrack(a.j)?'⭐ ดาว OnlyFans คบได้เฉพาะสายธุรกิจสีเทาและธุรกิจมืด':(kind==='fling'?'⭐ ดาว OnlyFans มีกิ๊กได้สูงสุด 1 คน':'⭐ ดาว OnlyFans มีแฟนได้สูงสุด 1 คน')
   const info=ofLock?ofReason:block?'🔒 ขัดแย้งกับช่อง '+(p.links[block.v].slot+1):effect(a.j,kind)+(risk?' • คู่เสี่ยง +'+risk+'%':'')+(ds.some(d=>d.counter)?' · ⚡ แพ้ทาง':'')+ds.map(d=>d.combo?' ✦ '+esc(d.combo[2]):'').join('')
   return button((kind==='lover'?'❤️ แฟน ':'💕 กิ๊ก ')+num(c.income[kind])+(kind==='lover'?' ฿/วัน':' ฿/ครั้ง')+'<small>'+info+'</small>',"bindNPC("+slot+",'"+kind+"')",ofLock||!!block||p.date,kind==='lover'?'gold':'')
  }).join('')
  content='<div class="meet '+(animate?'spinIn':'')+'">'+personIcon(a.j)+'<div><h3>'+a.name+' · '+c.age+' ปี</h3><b>'+esc(c.name)+'</b><small>'+esc(c.track)+(c.grey?' • ⚠ เสี่ยงถูกกดดัน':'')+'</small></div></div><div class="matchActions">'+options+'</div><div class="flingRedBox">'+(p.date?'วันนี้คบคนใหม่แล้ว':'กิ๊กมีโอกาสมา 60% ต่อวัน')+'</div>'
 }
 html('matchBody',content+button(left?'🎲 สุ่มคนใหม่ · ใช้ 1 สิทธิ์':'สิทธิ์หมดแล้ววันนี้','rollNPC('+slot+')',!left,'nextNPC'))
}
function bindNPC(slot,kind){
 if(catchUp())return render()
 const a=rollState().cards[slot]
 if(!a||a.place!==p.venue||p.date||p.done||slot>=slots()||!career(a.j)?.enabled||onlyFansBlocked(a.j,kind)||p.lovers.some(j=>p.links[j].slot===slot||duo(j,a.j,kind).blocked))return
 p.lovers.push(a.j);p.links[a.j]={slot,kind,name:a.name,start:p.day,place:p.venue}
 p.date=true;p.rolls.cards={};save();relationships(slot)
}
function showLink(j){
 const c=career(j),l=p.links[j],level=p.levels?.[j]||0
 const canBaby=c&&[circles[0],circles[1]].includes(c.track)&&level>=6&&!l.away
 const kindLabel=l.kind==="lover"?"❤️ แฟน ":"💕 กิ๊ก "
 const talkSub=effect(j,l.kind)+(l.talk===p.day?" · คุยแล้ววันนี้":"")
 html("matchBody",'<div class="meet">'+personIcon(j)+'<div><h3>'+esc(l.name)+' · '+(l.kind==="lover"?"แฟน":"กิ๊ก")+' +'+level+'</h3><b>'+esc(c?.name||cfg.jobs[j])+'</b><small>'+esc(c?.track||"")+(l.away?" · ไม่มาวันนี้":" · "+num(incomeDM(j))+" ฿/วัน")+(influence(j)?' · ⚠ อิทธิพล '+influence(j)+'%':'')+'</small></div></div><div class="matchActions">'+
 (c?button(kindLabel+(l.away?"ไม่มาวันนี้":num(incomeDM(j))+" ฿/วัน")+'<small>'+talkSub+'</small>',"linkStory("+j+")",l.talk===p.day||l.away,"gold"):"")+
 button("เพิ่มเสน่ห์ · "+rule("plusPrice")+" ฿<small>เพิ่มเสน่ห์ +1 (ปัจจุบัน +"+level+")</small>","sideAction("+j+")",level>=8||p.cash<rule("plusPrice"))+
 "</div>"+
 (canBaby?button("👶 ขอมีลูกด้วย","haveBaby("+j+")",false,"gold"):"")+
 button("เลิกคุย","unlinkNPC("+j+")",false,"nextNPC"))
}
async function haveBaby(j){
 if(catchUp())return render()
 const c=career(j),l=p.links[j],level=p.levels?.[j]||0
 if(!c||!l||![circles[0],circles[1]].includes(c.track)||level<6||l.away||p.done||p.singleMom)return
 if(!await gameConfirm("ตัดสินใจขอมีลูกกับ "+l.name+" ("+c.name+") ใช่ไหม?"))return
 p.singleMom=true
 p.singleMomPending=true
 removePartner(j)
 p.note="👶 กำลังจะกลายเป็นแม่เลี้ยงเดี่ยว (เมื่อจบวันนี้)"
 render()
}
async function unlinkNPC(j){
 if(!await gameConfirm("เลิกคุยกับ"+p.links[j].name+" และคืนช่องนี้ให้ว่าง?")||!p.lovers.includes(j))return
 const slot=p.links[j].slot
 p.lovers=p.lovers.filter(x=>x!==j);syncPartners();render();relationships(slot)
}
function linkStory(j){
 const c=career(j),l=p.links[j]
 const ask=["ช่วยจัดงานแข่งรถการกุศลไหม?","ไปช่วยงานชุมชนด้วยกันไหม?","มีงานเปิดตัวคืนนี้ สนใจมาช่วยไหม?","ไปเวิร์กช็อปด้วยกันไหม?","ไปงานพยากรณ์กันไหม?"][trackList().indexOf(c.track)]
 const msg=({80:"วันนี้ไปช่วยคลินิกชุมชนด้วยกันไหม?",81:"ช่วยเตรียมของเยี่ยมคนไข้ไหม?",1:"คืนนี้ไปเจอเพื่อนที่สนามแข่งไหม?",2:"ร้านจัดงานเลี้ยง ช่วยดูแลแขกได้ไหม?",3:"ร้านล้างรถจัดโปร ช่วยดูคิวหน่อยไหม?",4:"ช่วยจัดเส้นทางส่งของหน่อยไหม?",13:"ไปเจอทีมโครงการใหม่ด้วยกันไหม?"})[c.id]||ask||"สนใจออกไปทำกิจกรรมพิเศษด้วยกันไหม?"
 show("ข้อความจาก"+l.name,'<div class="meet">'+personIcon(j)+'<h3>'+esc(c.name)+'</h3>'+esc(msg)+'</div>'+
 button("ไปด้วย · ลุ้นรายได้และคอนเนคชั่น<br><small>โอกาสเสียเงินและเพิ่มความเสี่ยง "+linkOdds(j)+"%</small>","linkPick("+j+",0)",false,"gold")+
 button("ช่วยวางแผน · ฉลาด +"+(2+hasPair(4))+" อดทน −3","linkPick("+j+",1)",p.energy<=3)+
 button("ขอพัก · เสี่ยง −2","linkPick("+j+",2)"))
}
function linkOdds(j){
 const c=career(j)
 return Math.min(90,Math.max(5,10+c.danger*10+Math.floor(p.risk/5)-(p.levels?.[j]||0)*2))
}
function linkPick(j,i){
 if(catchUp())return render()
 const l=p.links[j],c=career(j)
 if(!l||l.talk===p.day||l.away||p.done||p.ev==="jail")return
 l.talk=p.day
 if(i===0){
  if(rand(100)<linkOdds(j)){
   const cost=Math.min(p.cash,150*c.tier)
   p.cash-=cost;p.risk=clamp(p.risk+4+c.danger);p.note="งานมีปัญหา เสีย "+num(cost)+" ฿ • เสี่ยง +"+(4+c.danger)
  }else{
   const n=c.tier*(l.kind==="lover"?2:1)
   p.contacts=(p.contacts||0)+n;p.cash+=c.income[l.kind]*2;p.note="งานสำเร็จ +"+num(c.income[l.kind]*2)+" ฿ • คอนเนคชั่น +"+n
  }
 }else if(i===1){p.iq=clamp(p.iq+2+hasPair(4));p.energy=clamp(p.energy-3);p.note="ช่วยวางแผน • ฉลาด +"+(2+hasPair(4))+" อดทน −3"}
 else{p.risk=clamp(p.risk-2);p.note="พักหนึ่งวัน • เสี่ยง −2"}
 check();render()
}
