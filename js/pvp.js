const duels=(()=>{
const el=$('ring'),titles=['ดาวตกประจำซอย','มือไวใจบาง','ราชินีโดนสวน','สายบวกพักก่อน','นักสู้สายมู','ตัวตึงยามค่ำ']
let r,me=0,practice,busy=false,stage='',control={},timer,gen=0,auto=false
const option=(x,i)=>'<option value="'+i+'">'+esc(x)+'</option>'
const myPvpTrack=()=>((p.lovers||[]).filter(j=>!p.links?.[j]?.away).map(j=>typeof career==='function'?career(j)?.track:'').find(Boolean))||''
function open(){
 if(p.done&&!p.match)return
 modal.close();el.hidden=false;stage='';practice=false;control={};r=null
 if(cfg?.pvpMedia?.bg){el.style.backgroundImage='linear-gradient(rgba(10,14,26,.55),rgba(10,14,26,.82)),url('+cfg.pvpMedia.bg+')';el.style.backgroundSize='cover';el.style.backgroundPosition='center'}
 else el.style.backgroundImage=''
 if(p.match){waitRoom();poll();return}
 lobby()
}
function lobby(){
 stage='lobby'
 el.innerHTML=`<div class="entry"><div class="brand">⚔　DM ARENA　⚔</div>
 <h2>ดวลสับรางชิงทรัพย์</h2>
 <div>💰 ${num(p.cash)} บาท　·　${esc(p.badge||p.name)}</div>
 <div class="selects"><label>ทีม<select id="size"><option value="2">1 ต่อ 1</option><option value="4">2 ต่อ 2</option></select></label>
 <label>เวลา<select id="secs"><option>30</option><option>60</option><option>4</option></select></label>
 <label>ควบคุม<select id="mode"><option>เล่นเอง</option><option>ออโต้</option></select></label></div>
 <label>ชิงรางวัล<select id="bet"><option value="0">ฉายาเท่านั้น</option>${[500,1000,3000,10000].map(x=>option(num(x)+' บาท',x)).join('')}<option value="-1">ชุด 1 ชิ้น</option></select></label>
 <label id="gear" hidden>ชุดที่ยอมเสีย<select id="item">${p.owned.filter(i=>i>0&&i<6&&i!==p.dress).map(i=>option(cfg.items[i],i)).join('')}</select></label>
 <label>ตั้งฉายาให้คู่แข่งถ้าชนะ<select id="nick">${titles.map(option).join('')}</select></label>
 <small>ใช้เงินในเกมหรือชุดที่ไม่ได้สวม • ฉายาล็อกถึงจบ PvP ครั้งถัดไป</small>
 <div class="duorow"><button id="createRoom" class="gold">เปิดห้อง</button><button id="train">ซ้อมฟรีกับบอต</button></div>
 <div class="duorow"><input id="pin" maxlength="4" inputmode="numeric" placeholder="รหัส 4 หลัก"><button id="joinRoom">เข้าห้อง</button></div>
 <div id="warning"></div><button id="back">กลับเกม</button></div>`
 $('back').onclick=close
 $('bet').onchange=()=>{$('gear').hidden=$('bet').value!='-1'}
 $('train').onclick=()=>start('bot')
 $('createRoom').onclick=()=>start('create')
 $('joinRoom').onclick=()=>start('join')
}
function close(){
 gen++;clearTimeout(timer);el.hidden=true;el.innerHTML='';practice=false;stage='';catchUp();render()
}
async function rtdbReq(path,method='GET',body=null){
 const base=typeof rtdbOrigin==='function'?rtdbOrigin():'';
 if(!base)return null;
 const opts={method,cache:'no-store',signal:AbortSignal.timeout(6000)};
 if(body!==null){opts.headers={'Content-Type':'application/json'};opts.body=JSON.stringify(body)}
 const res=await fetch(base+path,opts);
 if(!res.ok)throw Error('เชื่อมต่อห้องไม่สำเร็จ ('+res.status+')');
 return res.json();
}
async function send(b){
 const base=typeof rtdbOrigin==='function'?rtdbOrigin():'';
 if(base)return sendRTDB(b);
 let res=await fetch('/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),signal:AbortSignal.timeout(6000)})
 if(!res.headers.get('content-type')?.includes('json'))throw Error('ออนไลน์ต้องใช้เซิร์ฟเวอร์เกม')
 let j=await res.json();if(j.error&&!j.gone)throw Error(j.error);return j
}
async function sendRTDB(b){
 const expired=d=>!d||(Date.now()-(d.createdAt||0)>180000&&!d.start)||d.end!=null;
 if(b.op==='look'){
  const d=await rtdbReq('/duels/'+b.code+'.json');
  if(!d||(!d.start&&Date.now()-(d.createdAt||0)>180000)||d.end!=null)return {gone:true};
  if(!Array.isArray(d.players)||d.players.length>=d.size||d.start)return {closed:true};
  return {stake:d.stake,size:d.size,seconds:d.seconds};
 }
 if(b.op==='create'){
  let code='';
  for(let i=0;i<6;i++){
   const c=String(Math.floor(1000+Math.random()*9000));
   const cur=await rtdbReq('/duels/'+c+'.json');
   if(expired(cur)){code=c;break}
  }
  if(!code)throw Error('สร้างห้องไม่สำเร็จ ลองใหม่อีกครั้ง');
  const room={code,size:b.size,seconds:b.seconds,stake:b.stake,createdAt:Date.now(),start:0,next:0,end:null,players:[{...fighter(b.name,0,b.auto,b.title,b.track||''),token:b.token,item:b.item}]};
  await rtdbReq('/duels/'+code+'.json','PUT',room);
  return {...room,me:0,now:Date.now()};
 }
 if(b.op==='join'){
  const d=await rtdbReq('/duels/'+b.code+'.json');
  if(!d||(!d.start&&Date.now()-(d.createdAt||0)>180000)||d.end!=null)return {gone:true};
  if(!Array.isArray(d.players)||d.players.length>=d.size||d.start)throw Error('ห้องไม่ว่าง');
  const idx=d.players.length;
  d.players.push({...fighter(b.name,idx,b.auto,b.title,b.track||''),token:b.token,item:b.item});
  if(d.players.length===d.size){d.start=Date.now()+2500;d.next=d.start}
  await rtdbReq('/duels/'+b.code+'.json','PUT',d);
  return {...d,me:idx,now:Date.now()};
 }
 const d=await rtdbReq('/duels/'+b.code+'.json');
 if(!d||!Array.isArray(d.players))return {gone:true};
 const meIdx=d.players.findIndex(x=>x.token===b.token);
 if(meIdx<0)return {gone:true};
 if(b.op==='leave'){
  if(!d.start)d.end=-1;
  else if(d.end==null)d.end=(meIdx%2)?0:1;
  await rtdbReq('/duels/'+b.code+'.json','PATCH',{end:d.end});
  return {...d,me:meIdx,now:Date.now()};
 }
 if(meIdx===0){
  if(!d.start&&Date.now()-(d.createdAt||0)>180000){
   d.end=-1;await rtdbReq('/duels/'+b.code+'.json','PATCH',{end:-1});
   return {...d,me:0,now:Date.now()};
  }
  inputFight(d.players[0],b);
  if(d.inputs){
   for(const [k,inp] of Object.entries(d.inputs)){
    const idx=+k;if(idx>0&&inp&&d.players[idx])inputFight(d.players[idx],inp);
   }
  }
  if(d.start&&d.end==null)advanceFight(d,Date.now());
  await rtdbReq('/duels/'+b.code+'.json','PATCH',{players:d.players,next:d.next||0,end:d.end??null});
  return {...d,me:0,now:Date.now()};
 }
 await rtdbReq('/duels/'+b.code+'/inputs/'+meIdx+'.json','PUT',{move:b.move||0,jump:!!b.jump,act:b.act||'',auto:!!b.auto,ts:Date.now()});
 return {...d,me:meIdx,now:Date.now()};
}
async function start(op){
 if(busy)return; $("back").disabled=true
 busy=true
 try{
 auto=$('mode').selectedIndex===1
 let b={op,code:$('pin').value,token:crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(18)),n=>n.toString(16).padStart(2,"0")).join(""),name:p.name,size:+$('size').value,seconds:+$('secs').value,stake:+$('bet').value,item:+$('item').value,auto,title:+$('nick').value,track:myPvpTrack()}
 if(op==='bot'){
 practice=true;me=0
 let start=Date.now()+3200
 const botPool=typeof circles!=='undefined'?circles:[];
 r={size:b.size,seconds:b.seconds,start,next:start,stake:0,players:Array.from({length:b.size},(_,i)=>fighter(i?'BOT '+i:p.name,i,i?true:auto,0,i?(botPool[rand(botPool.length)]||''):b.track))}
 }else{
 if(op==='join'){
 if(!/^\d{4}$/.test(b.code))throw Error('ใส่รหัสห้อง 4 หลัก')
 let info=await send({...b,op:'look'})
 if(info.gone||info.closed)throw Error('ห้องไม่ว่าง')
 Object.assign(b,info);$('bet').value=b.stake;$('bet').onchange()
 }
 if(b.stake>p.cash)throw Error('เงินไม่พอ')
 if(b.stake<0&&!b.item)throw Error('ต้องมีชุดสำรองที่ไม่ได้สวม')
 if(!await gameConfirm(b.size/2+'v'+b.size/2+' • '+b.seconds+' วินาที\nหากแพ้หรือออกกลางเกม จะได้รับฉายา'+(b.stake<0?' และเสีย '+cfg.items[b.item]:b.stake?' และเสีย '+b.stake+' บาท':'')+'\nตกลงเข้าร่วมไหม?'))return
 $('back').disabled=true
 r=await send(b)
 if(r.gone)throw Error('ห้องหมดเวลา')
 me=r.me
 p.match={code:r.code,token:b.token,item:b.item,stake:b.stake,auto}
 if(b.stake>0)p.cash-=b.stake
 if(b.stake<0)p.owned=p.owned.filter(x=>x!==b.item)
 save();waitRoom()
 }
 poll()
 }catch(e){if($('warning')){$('warning').textContent=e.message;$('back').disabled=false}}
 finally{busy=false;if($("back"))$("back").disabled=false}
}
function waitRoom(){
 stage='wait';auto=p.match.auto
 el.innerHTML='<div class="entry"><h2>รหัสห้อง</h2><div class="pin">'+p.match.code+'</div><p id="members">กำลังเชื่อมต่อ…</p><small>ส่งรหัสให้เพื่อนที่เข้าเว็บได้ • รอสูงสุด 3 นาที</small><button id="quit">ยกเลิกห้อง</button></div>'
 $('quit').onclick=()=>control.leave=true
}
function arena(){
 stage='arena'
 el.innerHTML=`<div id="field"><div id="bars"></div><div id="timebox"></div>${r.players.map((f,i)=>'<div class="pawn" id="u'+i+'"><b></b><div></div><em></em></div>').join('')}
 <div id="help">ลาก ◀ ▶ เพื่อเดิน　↑ กระโดด<br>แตะโจมตี • กดค้างเพื่อใช้สกิล 40 SP<br>กดโล่เพื่อป้องกัน</div>
 <div id="pad"><span>▲</span><i></i></div><button id="def">🛡<small>ป้องกัน</small></button><button id="atk">👊<small>โจมตี</small></button>
 <div id="opts"><button id="autoBtn"></button><button id="leave">ยอมแพ้</button></div><div id="lag"></div></div>`
 let stick=$('pad'),pressed
 function drag(e){
 let z=stick.getBoundingClientRect(),x=(e.clientX-z.left)/z.width-.5,y=(e.clientY-z.top)/z.height-.5
 control.move=Math.abs(x)>.12?Math.sign(x):0
 if(y<-.24)control.jump=true
 stick.lastChild.style.transform='translate('+Math.max(-72,Math.min(72,x*160))+'%,'+Math.max(-72,Math.min(72,y*160))+'%)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);drag(e)}
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))drag(e)}
 stick.onlostpointercapture=()=>{control.move=0;stick.lastChild.style.transform=''}
 function down(){if(pressed)return;pressed=setTimeout(()=>{control.act='skill';pressed=-1},420)}
 function up(){if(pressed&&pressed!==-1)control.act='atk';clearTimeout(pressed);pressed=0}
 $('atk').onpointerdown=e=>{$('atk').setPointerCapture(e.pointerId);down()}
 $('atk').onlostpointercapture=up
 $('def').onpointerdown=()=>control.act='block'
 $('autoBtn').onclick=()=>auto=!auto
 $('leave').onclick=async()=>{if(await gameConfirm('ยอมแพ้ทั้งทีม?')&&stage==='arena')control.leave=true}
 el.keys=(k,d)=>{if(k==='ArrowUp'&&d)control.jump=true;if(k==='ArrowLeft'||k==='ArrowRight')control.move=d?(k==='ArrowLeft'?-1:1):0;if(k===' ')(d?down:up)();if(k==='Shift'&&d)control.act='block'}
}
for(let ev of ['keydown','keyup'])addEventListener(ev,e=>{if(stage==='arena'&&!document.querySelector('dialog[open]')&&!e.repeat){el.keys(e.key,ev==='keydown');e.preventDefault()}})
function paintRing(){
 if(stage!=="arena")arena()
 let left=r.start-(practice?Date.now():r.now)
 $('help').hidden=left<=0
 $('timebox').innerHTML='<strong>'+Math.ceil(Math.max(0,r.seconds+Math.min(0,left)/1000))+'</strong><small>'+(practice?'ซ้อม':r.stake<0?'ชิงชุด':r.stake?num(r.stake)+' ฿':'ชิงฉายา')+'</small>'
 $('autoBtn').textContent=auto?'ออโต้ ✓':'เล่นเอง'
 $('bars').innerHTML=r.players.map((f,i)=>`<div style="grid-column:${f.team+1};grid-row:${1+Math.floor(i/2)}">${i===me?'★ ':''}${esc(f.name)}　${f.hp} HP<i style="width:${f.hp}%"></i><i style="width:${f.sp}%"></i></div>`).join('')
 r.players.forEach((f,i)=>{
 let u=$('u'+i)
 u.style.left=f.x+'%';u.style.bottom=(33+(i>=2?11:0)+Math.sin(f.j*Math.PI/14)*13)+'%'
 u.style.opacity=f.hp?1:.18;u.style.zIndex=i==me?3:1
 u.children[0].textContent=(i===me?'★ ':'')+f.name
 let s=u.children[1];s.style.backgroundPosition=(f.guard?100:f.pose?50:0)+'% '+(f.team*100)+'%'
 s.style.transform='scaleX('+f.dir+')';s.style.filter='hue-rotate('+(i>=2?110:0)+'deg) brightness('+(f.hit?1.55:1)+')'
 u.lastChild.textContent=f.hit?'−'+f.dmg:f.pose&&f.big?'✦ SKILL':''
 })
}
function finish(){
 let tie=r.end===-1,win=r.end===me%2,other=r.players[me^1],desc='ซ้อมฟรี • ไม่มีผลต่อเซฟ'
 if(!practice){
 let m=p.match
 desc=tie?'คืนเดิมพันแล้ว':''
 if(m.stake>0){p.cash+=m.stake*(tie?1:win?2:0);if(!tie)desc=(win?'+':'−')+num(m.stake)+' บาท'}
 if(m.stake<0){
 if(win||tie)p.owned.push(m.item)
 if(win){if(p.owned.includes(other.item)){let v=Math.floor(cfg.prices[other.item]/2);p.cash+=v;desc='ชุดซ้ำ +'+v+' บาท'}else{p.owned.push(other.item);desc='ได้ '+cfg.items[other.item]}}
 if(!tie&&!win)desc='เสีย '+cfg.items[m.item]
 }
 p.badge=tie?(r.start?'':p.badge):win?'แชมป์สังเวียน':titles[other.title]
 delete p.match;save()
 }
 stage='result'
 el.innerHTML='<div class="entry"><div class="brand">DM ARENA</div><h2>'+(tie?'เสมอ / ยกเลิก':win?'🏆 ชนะแล้ว!':'พ่ายแพ้')+'</h2><p>'+esc(desc)+'</p><b>'+esc(practice?'':p.badge||'')+'</b><button class="gold" id="again">กลับล็อบบี้</button><button id="back">กลับเกม</button></div>'
 $('again').onclick=open;$('back').onclick=close
}
async function poll(){
 const id=gen
 let b={...control,auto,op:control.leave?'leave':'sync'}
 control={move:control.move}
 try{
 if(practice){inputFight(r.players[0],b);advanceFight(r,Date.now());if(b.leave)r.end=1}
 else{
 r=await send({...p.match,...b});if(id!==gen)return
 if(r.gone)r={end:-1,players:[],me:0}
 me=r.me
 }
 if(r.end!=null)return finish()
 if(r.start)paintRing()
 else $('members').textContent=r.players.map(f=>f.name).join(' • ')+' ('+r.players.length+'/'+r.size+')'
 if($('lag'))$('lag').textContent=''
 }catch(e){let n=$('lag')||$('members');if(n)n.textContent='กำลังเชื่อมต่อใหม่…';if(b.leave)control.leave=true}
 timer=setTimeout(poll,practice?40:stage==='wait'?600:105)
}
return {open}
})()
