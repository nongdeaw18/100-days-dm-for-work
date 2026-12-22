// Save JSON as a string to preserve sparse event arrays, literal nulls and custom keys in RTDB.
const cloudEnabled=!!(FIREBASE.apiKey && FIREBASE.databaseURL && FIREBASE.accountsURL);
let online=false, account=null, rtdbAccount=null, rtdbUseBoard=false, etag='', pendingSave='',lastSave='',saving=false,conflict=false, retryTimer;
const rtdbOrigin=()=>{
 if(!FIREBASE.databaseURL)return '';
 try{
  const u=new URL(FIREBASE.databaseURL);
  if(u.protocol!=='https:'||!/(\.firebaseio\.com|\.firebasedatabase\.app)$/.test(u.hostname))return '';
  return u.origin;
 }catch{return ''}
};
const rtdbSaveEnabled=!cloudEnabled && !!rtdbOrigin();
const endpoint=()=> {
 const u=new URL(FIREBASE.databaseURL);
 if(u.protocol!=='https:'||!/(\.firebaseio\.com|\.firebasedatabase\.app)$/.test(u.hostname)||u.pathname!=='/'||u.search||u.hash)throw Error('databaseURL');
 return u.origin;
};
async function request(url,opts={}){
 const res=await fetch(url,{signal:AbortSignal.timeout(12000),...opts});
 if(!res.ok)throw Error(res.status===412?'conflict':(await res.json().catch(()=>({}))).error?.message||String(res.status));
 return res;
}
async function api(data){
 const u=new URL(FIREBASE.accountsURL);
 if(u.protocol!=='https:'||!/(\.cloudfunctions\.net|\.run\.app)$/.test(u.hostname))throw Error("URL");
 const headers={'Content-Type':'application/json'};
 if(data.action!=='login')headers.Authorization='Bearer '+decodeURIComponent(await idToken());
 return (await request(u.href,{method:'POST',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(35000)})).json();
}
async function identify(name,password,pin=null){
 const result=await api({action:'login',name,password,reauth:pin!==null,pin});
 const response=await request('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key='+encodeURIComponent(FIREBASE.apiKey),{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:result.token,returnSecureToken:true})
 });
 const a=await response.json();
 if(!a.idToken)throw Error('Auth');
 const part=a.idToken.split('.')[1].replaceAll('-','+').replaceAll('_','/');
 const uid=JSON.parse(atob(part)).sub;
 if(!uid||!/^[a-zA-Z0-9_-]+$/.test(uid))throw Error('Auth');
 return {uid,name:result.name,admin:result.admin,id:a.idToken,refresh:a.refreshToken,until:Date.now()+Number(a.expiresIn)*1000};
}
async function idToken(){
 if(Date.now()>account.until-90000){
  const r=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(FIREBASE.apiKey),{
   method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:account.refresh})
  });
  const t=await r.json();
  if(t.user_id!==account.uid||!t.id_token)throw Error('Auth');
  Object.assign(account,{id:t.id_token,refresh:t.refresh_token,until:Date.now()+Number(t.expires_in)*1000});
 }
 return encodeURIComponent(account.id);
}
function parseConfigPayload(value){
 if(!value)return null;
 if(typeof value==='string')return JSON.parse(value);
 if(typeof value==='object'&&typeof value.data==='string')return JSON.parse(value.data);
 return value;
}
async function remote(data){
 if(cloudEnabled){
  const base=endpoint()+'/gameConfig.json';
  const r=data?await request(base+'?auth='+await idToken(),{method:'PUT',body:JSON.stringify(JSON.stringify(data))}):await request(base,{cache:'no-store'});
  online=true;
  return parseConfigPayload(await r.json());
 }
 if(!rtdbSaveEnabled)return;
 const base=rtdbOrigin()+'/gameConfig.json';
 if(data){
  const r=await request(base,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(JSON.stringify(data))});
  online=true;
  return parseConfigPayload(await r.json());
 }
 const r=await fetch(base,{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!r.ok)return null;
 online=true;
 return parseConfigPayload(await r.json());
}
function randomGuestName(){
 const prefixes=['น้องเดียร์','พิมพา','มินนี่','ข้าวปั้น','ใบเฟิร์น','น้ำหวาน','แอลลี่','ไอริน','โมจิ','ยูริ'];
 return prefixes[Math.floor(Math.random()*prefixes.length)]+String(Math.floor(10+Math.random()*90));
}
function prepareLogin(){
 $('user').autocomplete='username';
 $('pass').autocomplete='current-password';
 if(cloudEnabled){
  $('pass').hidden=false;
  $('pass').required=true;
 }else if(rtdbSaveEnabled){
  $('pass').hidden=false;
  $('pass').required=false;
  $('pass').minLength=0;
  $('pass').placeholder='รหัสผ่าน (ไม่บังคับ)';
  if(!$('user').value.trim())$('user').value=localStorage.getItem('lastPlayer')||randomGuestName();
  document.querySelector('.hint').textContent='บันทึกออนไลน์ฟรี (Firebase) • ใช้ชื่อเดิมเพื่อเล่นต่อข้ามเครื่องได้';
 }else{
  $('pass').hidden=true;
  $('pass').required=false;
  if(!$('user').value.trim())$('user').value=localStorage.getItem('lastPlayer')||randomGuestName();
  document.querySelector('.hint').textContent='เล่นในเครื่อง • สุ่มชื่อให้อัตโนมัติ (แก้ชื่อได้) • ไม่ต้องใส่รหัสผ่าน';
 }
}
async function hashPass(pass,salt){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
 return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:600000},k,256))).join('.');
}
function rtdbPlayerKey(name){
 return encodeURIComponent(name.normalize('NFC').toLowerCase().replace(/[.#$\[\]/]/g,'_'));
}
function rtdbPlayerURL(name, forceBoard=rtdbUseBoard){
 const k=rtdbPlayerKey(name);
 return rtdbOrigin()+(forceBoard?'/leaderboard/'+k+'/save.json':'/players/'+k+'.json');
}
async function enterRTDB(n,pass){
 const id='DmLocal:'+n.normalize('NFC').toLowerCase();
 key=id+':save';
 const localSaved=JSON.parse(localStorage.getItem(key)||'null');
 try{
  let res=await fetch(rtdbPlayerURL(n,false),{cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(res.status===401||res.status===403){
   rtdbUseBoard=true;
   res=await fetch(rtdbPlayerURL(n,true),{cache:'no-store',signal:AbortSignal.timeout(8000)});
  }
  if(res.ok){
   const rec=await res.json();
   if(rec&&typeof rec==='object'){
    if(rec.passHash){
     if(!pass||await hashPass(pass,rec.salt||'')!==rec.passHash)throw Error('DENIED');
    }
    const cloudSaved=typeof rec.data==='string'?JSON.parse(rec.data):rec.data;
    rtdbAccount={name:rec.name||n,salt:rec.salt||'',passHash:rec.passHash||''};
    if(cloudSaved&&typeof cloudSaved.day==='number'){
     if(localSaved&&localSaved.day>cloudSaved.day)return localSaved;
     return cloudSaved;
    }
   }
  }
 }catch(e){
  if(e?.message==='DENIED')throw e;
 }
 if(pass&&!await localLogin(n,pass))throw Error('DENIED');
 const salt=pass?(localStorage.getItem(id+':salt')||crypto.randomUUID()):'';
 const passHash=pass?await hashPass(pass,salt):'';
 rtdbAccount={name:n,salt,passHash};
 return localSaved;
}
async function localLogin(n,pass){
 const id='DmLocal:'+n.normalize('NFC').toLowerCase(),salt=localStorage.getItem(id+':salt')||crypto.randomUUID();
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
 const hash=Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:600000},k,256))).join('.');
 const prev=localStorage.getItem(id+':hash');
 if(prev&&prev!==hash)return false;
 localStorage.setItem(id+':salt',salt);localStorage.setItem(id+':hash',hash);key=id+':save';return true;
}
async function playerURL(){return endpoint()+'/players/'+encodeURIComponent(account.uid)+'.json?auth='+await idToken()}
async function enterCloud(name,password){
 endpoint();
 if(!FIREBASE.apiKey)throw Error('apiKey');
 account=await identify(name,password);
 const r=await request(await playerURL(),{cache:'no-store',headers:{'X-Firebase-ETag':'true'}});
 etag=r.headers.get('ETag');
 if(!etag)throw Error('ETag');
 const raw=await r.json();
 const saved=raw===null?null:JSON.parse(raw);
 if(raw!==null&&(!saved||typeof saved.name!=='string'||!Number.isInteger(saved.day)||!Array.isArray(saved.lovers)))throw Error('save');
 key='DmWork17:'+account.uid;
 lastSave=raw||'';
 const backup=JSON.parse(localStorage.getItem(key+':pending')||'null');
 if(backup&&backup.etag===etag&&backup.data!==raw&&await gameConfirm('พบเซฟในเครื่องที่ยังส่งไม่สำเร็จ ใช้เซฟนี้แทนเซฟบนคลาวด์ไหม?'))return JSON.parse(backup.data);
 if(backup&&backup.data!==raw)localStorage.setItem(key+':archive',JSON.stringify(backup));
 localStorage.removeItem(key+':pending');
 return saved;
}
function statusCloud(text){
 const b=$('cloudState');b.hidden=!text;b.textContent=text;
}
function queueCloud(data){
 if(rtdbSaveEnabled&&rtdbAccount){
  if(data===lastSave&&!pendingSave&&!saving)return;
  pendingSave=data;
  statusCloud('☁ กำลังบันทึก');
  clearTimeout(retryTimer);
  retryTimer=setTimeout(syncNow,600);
  return;
 }
 if(!account||key!=='DmWork17:'+account.uid||!etag)return;
 if(data===lastSave&&!pendingSave&&!saving)return;
 pendingSave=data;
 localStorage.setItem(key+':pending',JSON.stringify({etag,data}));
 if(!conflict){statusCloud('☁ กำลังบันทึก');clearTimeout(retryTimer);retryTimer=setTimeout(syncNow,350)}
}
async function syncNow(){
 if(saving||!pendingSave)return;
 if(rtdbSaveEnabled&&rtdbAccount){
  saving=true;
  try{
   while(pendingSave){
    const sent=pendingSave;
    const payload={name:rtdbAccount.name,salt:rtdbAccount.salt||'',passHash:rtdbAccount.passHash||'',updatedAt:Date.now(),data:sent};
    try{
     await request(rtdbPlayerURL(rtdbAccount.name),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    }catch(err){
     if(!rtdbUseBoard){
      rtdbUseBoard=true;
      await request(rtdbPlayerURL(rtdbAccount.name,true),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
     }else throw err;
    }
    lastSave=sent;
    if(pendingSave===sent)pendingSave='';
   }
   statusCloud('');
  }catch{
   statusCloud('☁ บันทึกออนไลน์ไม่สำเร็จ • แตะลองใหม่');
  }finally{saving=false}
  return;
 }
 if(conflict)return gameNotice('เซฟถูกเปลี่ยนจากอีกหน้าต่าง กรุณาเปิดใหม่เพื่อโหลดเซฟหลัก สำเนาล่าสุดอยู่ในเครื่อง');
 saving=true;
 try{
  while(pendingSave){
   const sent=pendingSave;
   const r=await request(await playerURL(),{method:'PUT',headers:{'if-match':etag,'X-Firebase-ETag':'true'},body:JSON.stringify(sent)});
   const next=r.headers.get('ETag');
   if(!next)throw Error('ETag');
   etag=next;lastSave=sent;
   if(pendingSave===sent){pendingSave='';localStorage.removeItem(key+':pending')}
   else localStorage.setItem(key+':pending',JSON.stringify({etag,data:pendingSave}));
  }
  statusCloud('');
 }catch(e){
  conflict=e.message==='conflict';
  statusCloud(conflict?'เซฟชนกัน • ดูรายละเอียด':'☁ บันทึกไม่สำเร็จ • แตะลองใหม่');
 }finally{saving=false}
}
async function leaveGame(){
 await syncNow();
 if(!pendingSave||await gameConfirm('ยังไม่ได้บันทึกขึ้นคลาวด์ ต้องการออกโดยเก็บสำเนาในเครื่องหรือไม่?'))location.reload();
}
window.addEventListener('online',syncNow);
document.addEventListener('visibilitychange',()=>{if(document.hidden)syncNow()});
window.addEventListener('beforeunload',e=>{if(pendingSave){e.preventDefault();e.returnValue=''}});

async function access(pin,name,password){
 if(cloudEnabled){
  const result=await identify(name,password,pin);
  if(!result.admin)return false;
  account=result;
  return true;
 }
 return String(pin??'').trim()==='12345';
}
