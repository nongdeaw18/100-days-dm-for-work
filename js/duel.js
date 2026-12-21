function fighter(name,i,auto,title,track=''){
 return {name,team:i%2,x:i%2?72+i*3:28-i*3,hp:100,sp:40,auto,title,track,dir:i%2?-1:1,j:0,cd:0,guard:0,hit:0,pose:0,move:0}
}
function advanceFight(r,now){
 if(!r.start||r.end!=null)return
 const a=r.players
 while(r.next<=now && r.end==null){
  let t=r.next;r.next+=50
  const hits=[]
  for(let [i,f] of a.entries()){
   if(!f.hp)continue
   let b=a.filter(g=>g.team!==f.team&&g.hp).sort((u,v)=>Math.abs(f.x-u.x)-Math.abs(f.x-v.x))[0]
   if(!b)continue
   const d=Math.abs(b.x-f.x)
   f.dir=Math.sign(b.x-f.x)||f.dir
   for(let k of ['cd','guard','hit','j','pose'])f[k]=Math.max(0,f[k]-1)
   f.sp=Math.min(100,f.sp+0.52)
   let move=f.move
   if(f.auto){
    move=d>10?f.dir:0
    if(!f.cd&&d<14)f.act=Math.random()<.19?'block':f.sp>=40?'skill':'atk'
   }
   if(f.jump&&!f.j)f.j=14
   f.jump=false
   if(!f.guard)f.x=Math.min(92,Math.max(8,f.x+move*1.42))
   if(f.act&&!f.cd){
    const act=f.act;f.act=''
    if(act==='block'){f.guard=11;f.cd=12}
    else{
     let big=act==='skill'&&f.sp>=40
     if(big)f.sp-=40
     f.pose=6;f.big=big;f.cd=big?20:12
     const baseDmg=big?21:10
     const m=f.track&&b.track&&typeof trackMatchup==='function'?trackMatchup(f.track,b.track):0
     const dmg=m>0?Math.round(baseDmg*1.25):m<0?Math.round(baseDmg*0.8):baseDmg
     if(d<(big?26:16)&&Math.abs(f.j-b.j)<6)hits.push([f,b,dmg])
    }
   }
  }
  for(let [f,b,n] of hits){
   b.dmg=b.guard?Math.floor(n*.2):n;b.hit=6;b.hp=Math.max(0,b.hp-b.dmg)
   b.x=Math.max(8,Math.min(92,b.x+f.dir*(b.guard?1:4)))
  }
  let totals=[0,0];for(let f of a)totals[f.team]+=f.hp
  if(!totals[0]||!totals[1]||r.next>=r.start+r.seconds*1000)
   r.end=totals[0]===totals[1]?-1:totals[0]>totals[1]?0:1
 }
}
function inputFight(f,b){
 f.auto=!!b.auto; f.move=[1,-1].includes(b.move)?b.move:0
 if(b.jump)f.jump=true
 if(['atk','skill','block'].includes(b.act))f.act=b.act
}
