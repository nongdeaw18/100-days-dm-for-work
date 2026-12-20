// Hairline and jaw boundaries per cut, in the head atlas coordinate system.
const contours=[
'M128 157 Q145 150 159 166 Q191 159 225 105 Q241 85 264 97 Q298 88 301 167 L282 237 239 276 165 220 134 203Z',
'M464 208 L485 200 502 218 510 190 643 191 623 287 578 327 502 264 467 250Z',
'M816 199 L839 191 849 210 Q880 187 913 138 Q953 114 984 143 L1000 178 988 260 943 321 863 277 820 237Z',
'M1157 219 L1192 207 Q1225 191 1259 141 Q1329 125 1340 173 L1336 267 1273 333 1198 290 1161 260Z',
'M1514 192 L1544 207 1553 181 1676 186 1674 257 1623 322 1557 297 1510 249Z',
'M104 662 L149 665 Q182 659 219 601 Q243 573 279 602 L288 653 268 730 221 779 143 740 103 695Z',
'M449 663 L492 660 Q519 635 553 594 Q621 565 631 652 L603 746 563 777 489 720 451 697Z',
'M789 648 Q840 627 878 566 Q915 539 959 566 L977 637 949 701 910 741 837 701Z',
'M1142 667 L1178 643 Q1233 631 1259 579 Q1300 557 1323 602 L1315 707 1261 760 1188 725Z',
'M1509 640 L1546 644 Q1569 642 1611 578 Q1680 547 1688 628 L1662 705 1628 754 1541 708 1511 682Z'
];
// Each frame uses its own illustrated outfit sheet, not a resize of another frame.
const hairNames=['ลอนยาว','บ๊อบหน้าม้า','หางม้าสูง','มวยสูง','ตรงหน้าม้า','พิกซี่','มวยคู่','เปียข้าง','บ๊อบลอน','ครึ่งหัวผูกโบ'];
const complexions=['ffdec9','f5c1a3','dfa07c','c88663','ac6b50','94573f','78422f','603324'];
const irisPalette=['753a1c','277fc4','4b8838','8057aa','44414a'];
const hairPalette=['79472f','47291e','24202a','d79b52','923231'];
const rgb=hex=>hex.match(/../g).map(c=>parseInt(c,16));
// Bounds, left iris, right iris, chin and horizontal neck anchor in original atlas pixels.
const heads=[
 [12,10,359,459,213,177,279,187,272,191],
 [390,47,680,350,549,225,617,235,324,530],
 [709,9,1030,448,907,219,975,229,318,887],
 [1089,10,1376,390,1248,226,1318,235,326,1228],
 [1425,42,1738,442,1590,220,1657,229,318,1572],
 [42,487,325,790,192,675,261,684,774,173],
 [370,480,686,834,538,674,606,682,772,520],
 [727,472,1014,883,880,640,949,649,736,861],
 [1044,480,1384,790,1229,656,1298,665,755,1210],
 [1406,452,1746,883,1596,653,1663,662,749,1577]
];
const artCache=new Map(),layers=new Map();
function atlas(name){
 if(!artCache.has(name)){
  let im=new Image();im.src=window.inlineArt?.[name]||'assets/'+name+'.png';
  artCache.set(name,im.decode().then(()=>im));
 }
 return artCache.get(name)
}
function surface(w,h){
 let c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function layer(key,src,x0,y0,w,h,model,isHead){
 if(layers.has(key))return layers.get(key);
 let c=surface(w,h),g=c.getContext('2d');
 g.drawImage(src,x0,y0,w,h,0,0,w,h);
 let pixels=g.getImageData(0,0,w,h),a=pixels.data;
 let mask;
 if(isHead){
   const ctx=surface(w,h).getContext("2d");
   ctx.translate(-x0,-y0);ctx.fill(new Path2D(contours[model.hair]));
   mask=ctx.getImageData(0,0,w,h).data;
 }
 const skin=rgb(complexions[model.skin||0]),hair=rgb(hairPalette[model.tint||0]),iris=rgb(irisPalette[model.eye||0]);
 const [,,,,ex,ey,fx,fy,chin,neck]=heads[model.hair||0];
 // Clear only the connected background, preserving white shoes, shirt and jewelry.
 const exterior=new Uint8Array(w*h),queue=new Int32Array(w*h);
 let count=0;
 function add(n){
  if(n<0||n>=w*h||exterior[n])return;
  const z=n*4;
  if(Math.min(a[z],a[z+1],a[z+2])>218){
    exterior[n]=1;queue[count++]=n
  }
 }
 for(let n=0;n<w;n++){add(n);add(w*(h-1)+n)}
 for(let n=0;n<h;n++){add(n*w);add(n*w+w-1)}
 for(let q=0;q<count;q++){const n=queue[q];add(n-1);add(n+1);add(n-w);add(n+w)}
 for(let i=0;i<w*h;i++){
  if(exterior[i]){a[i*4+3]=0;continue}
  const z=i*4,r=a[z],b=a[z+2],v=a[z+1],x=x0+i%w,y=y0+Math.floor(i/w);
  const white=Math.min(r,b,v);
  if(!isHead){
   const xx=x-[226,619,1011][model.dress%3],yy=y-y0;
   const cloth=yy>39 && yy<220 && Math.abs(xx-12)<(model.dress===3?74:44);
   const shoes=yy>534&&xx>-86&&xx<56;
   // Skin is cyan-keyed at source. Restrict to blue-green, never navy electronics or forest fabric.
   const skinZone=yy<190 || yy>=500 || model.dress===1;
   const keyStrength=Math.min(v,b)-r;
   if(skinZone && keyStrength>24 && Math.abs(b-v)<40 && v>116 && b>117 && (model.dress!==5 || keyStrength>45)){
    const val=Math.max(.36,1+((v+b)/2-236)*.005);
    for(let k=0;k<3;k++)a[z+k]=skin[k]*val;
   }else if(skinZone && keyStrength>24 && Math.abs(b-v)<32 && (model.dress!==5 || keyStrength>43)){
    a[z+1]=r*.85;a[z+2]=r*.8;
   }else if(white>230 && !cloth && !shoes){
    a[z+3]=Math.max(0,(249-white)*17)
   }
   continue
  }
  const inEye=((x-ex)/23)**2+((y-ey)/13)**2<1 || ((x-fx)/16)**2+((y-fy)/13)**2<1;
  const inIris=((x-ex)/10)**2+((y-ey)/11)**2<1 || ((x-fx)/8)**2+((y-fy)/10)**2<1;
  const lips=((x-(ex+29))/19)**2+((y-(chin-35))/8)**2<1;
  const faceZone=mask[z+3]>90;
  const bow=model.hair===9 && y<ey-64 && r-v>20 && b>v-18;
  if(white>232 && !inEye && !bow && !faceZone){
   a[z+3]=Math.max(0,(249-white)*17);continue
  }
  if(inEye && (r-v<13 || r<145 || inIris)){
   if(inIris && model.eye && r<215 && r>35){
    for(let k=0;k<3;k++)a[z+k]=iris[k]*(r/108);
   }
   continue
  }
  if(bow)continue;
  const edge=x>neck-74 && x<fx+25 && y>ey-89 && y<chin+2 && r>221 && v>156 && v-b<38 && b>132;
  const isSkin=(faceZone||edge) && r>143 && v/r>.54 && v-b<44 && b/r>.43 && r-b>3;
  if(isSkin){
    const brightness=1+((r*.32+v*.5+b*.18)-224)*.006;
    if(lips && r-v>60){
     for(let k=0;k<3;k++)a[z+k]=a[z+k]*.46+skin[k]*.46;
     continue
    }
    for(let k=0;k<3;k++)a[z+k]=Math.max(0,skin[k]*brightness+(r-v-29)*(k===0?.16:-.08));
  }else if(model.tint && !lips && r>v && v>=b && r<249){
    for(let k=0;k<3;k++)a[z+k]=hair[k]*(r/141)+Math.max(0,r-149)*.32
  }
 }
 g.putImageData(pixels,0,0);
 if(layers.size>=32)layers.delete(layers.keys().next().value);
 layers.set(key,c);return c
}
async function paint(canvas,pose,blink=false,model=p){
 if(!canvas||canvas.id==='cover')return;
 const m={frame:1,skin:0,hair:0,dress:0,tint:0,eye:0,...model};
 const ticket=canvas.job=(canvas.job||0)+1;
 canvas.dataset.pose=pose;
 const [im,bodySheet]=await Promise.all([atlas('heads'),atlas(['slim','normal','curve'][m.frame])]);
 if(ticket!==canvas.job||!canvas.isConnected)return;
 const [x,y,end,bottom,ex,ey,fx,fy,chin,neck]=heads[m.hair];
 const head=layer('h/'+[m.hair,m.skin,m.tint,m.eye].join('/'),im,x,y,end-x,bottom-y,m,true);
 const j=m.dress,base=[0,418,826][j%3],cx=[226,619,1011][j%3];
 const body=layer('b/'+[m.frame,j,m.skin].join('/'),bodySheet,base,j<3?0:627,[418,408,428][j%3],627,m,false);
 const full=canvas.id==='model'&&(view.classList.contains('bodyStep')||view.classList.contains('closet'));
 const stage=canvas.id==='face';
 const W=full?424:stage?352:305,H=full?785:stage?466:305;
 canvas.width=W*2;canvas.height=H*2;
 const g=canvas.getContext('2d');g.scale(2,2);g.translate(W/2,151);
 // Long locks sit behind the shoulders. Chin and earrings render above the neck.
 function drawHead(front){
  g.save();g.translate(0,32);
  g.rotate(pose===6?-.095:pose===7?.055:0);
  g.scale(.46,.46);g.translate(-neck,-chin);
  if(front){
   g.beginPath();g.rect(neck-88,ey-58,201,chin-ey+59);g.clip()
  }
  g.drawImage(head,x,y);
  if(front){
   if(m.rose&&m.day-m.rose>=3){
    g.fillStyle="#bb30438c";
    for(const [u,v] of [[ex-15,ey+33],[ex+1,ey+41],[fx-8,fy+32],[ex-20,ey+47],[fx-13,fy+42]].slice(0,m.day-m.rose>=6?5:2)){
     g.beginPath();g.arc(u,v,5,0,Math.PI*2);g.fill()
    }
   }
   drawEyes(g,m,blink||pose===7,ex,ey,fx,fy);
   if(pose===6){
    g.fillStyle='#'+complexions[m.skin];g.beginPath();g.ellipse(ex+29,chin-35,23,12,.12,0,7);g.fill();
    g.fillStyle='#953b3c';g.beginPath();g.ellipse(ex+29,chin-34,10,9,.12,0,7);g.fill()
   }
  }
  g.restore()
 }
 drawHead(false);g.drawImage(body,base-cx,0);drawHead(true);
}
// Local coordinates point outwards from the nose. Both irises have a common gaze.
function drawEyes(g,m,closed,ex,ey,fx,fy){
 const shape=[0,1,2].includes(m.eyeStyle)?m.eyeStyle:1;
 const [w,top,bottom,corner,r,lash]=[[18.5,5.8,3.6,-1.5,7.8,2.5],[18,9.5,7.2,-1,9.2,2.8],[19,12.8,11,0,11.4,2.8]][shape];
 for(const [u,v,side] of [[ex,ey,-1],[fx,fy,1]]){
  g.save();g.translate(u-(side===1?2.5:0),v+(side===1?.3:0));g.rotate(.125);g.scale(side*(side===1?.68:1),side===1?.94:1);
  const base=complexions[m.skin||0];
  g.save();g.scale(1,.69);
  const mr=side===1?22:27,mx=side===1?-3:0;
  const mask=g.createRadialGradient(mx,0,mr*.48,mx,0,mr);
  mask.addColorStop(0,'#'+base);mask.addColorStop(.75,'#'+base);mask.addColorStop(1,'#'+base+'00');
  g.fillStyle=mask;g.fillRect(mx-mr,-mr,mr*2-(side===1?4:0),mr*2);g.restore();
  function line(path,color,width){
   g.strokeStyle=color;g.lineWidth=width;g.stroke(path);
  }
  g.lineCap='round';
  if(closed){
   line(new Path2D('M-18 -2 Q0 11 21 -4 L25 -6'),'#482028',3);
   g.restore();continue;
  }
  const arch=new Path2D();
  arch.moveTo(-w,2);arch.bezierCurveTo(-w*.47,-top*1.18,w*.49,-top*1.52,w,corner);
  const aperture=new Path2D(arch);
  aperture.bezierCurveTo(w*.6,bottom*1.35,-w*.48,bottom*1.22,-w,2);
  aperture.closePath();
  g.save();g.translate(0,-4.4);line(arch,'#ac55543d',1.05);g.restore();
  g.save();g.clip(aperture);
  const white=g.createLinearGradient(0,-top,0,bottom);
  white.addColorStop(0,'#d2acb1');white.addColorStop(.45,'#fff9f6');white.addColorStop(1,'#fffaf6');
  g.fillStyle=white;g.fillRect(-28,-22,56,45);
  const cx=-side*1.4,cy=shape===0?-.35:-1;
  const color=irisPalette[m.eye||0];
  function dot(x,y,size,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,size,0,7);g.fill()}
  const iris=g.createLinearGradient(0,cy-r,0,cy+r);
  iris.addColorStop(0,'#22101c');iris.addColorStop(.38,'#321c29');iris.addColorStop(.71,'#'+color);
  iris.addColorStop(1,['#ecad60','#9ae9ff','#c2ec83','#e3baff','#ebe4ed'][m.eye||0]);
  dot(cx,cy,r+1.15,'#411f26');dot(cx,cy,r,iris);
  for(let i=0;i<11;i++){
   const a=.4+i*.236;
   dot(cx+Math.cos(a)*r*.8,cy+Math.sin(a)*r*.8,.48,'#fff4cc80');
  }
  dot(cx,cy,r*.52,'#210f19');
  dot(cx-side*r*.39,cy-r*.32,r*.244,'#fffcf5');
  dot(cx+side*r*.46,cy+r*.32,r*.115,'#fff6db');
  g.restore();
  line(arch,'#412027',lash);
  const wing=side===1?3.5:5.5;
  g.fillStyle='#42212a';g.beginPath();g.moveTo(w-7,corner-top*.51);g.quadraticCurveTo(w+1,corner,w+wing,corner-4.5);g.quadraticCurveTo(w+1.5,corner+1,w-1,corner+2);g.fill();
  for(let i=0;i<shape+1;i++){
   const t=.88-i*.105,s=1-t;
   const x=-w*s*s*s-3*w*.47*s*s*t+3*w*.49*s*t*t+w*t*t*t;
   const y=2*s*s*s-3*top*1.18*s*s*t-3*top*1.52*s*t*t+corner*t*t*t;
   g.beginPath();g.moveTo(x-1.6,y);g.quadraticCurveTo(x+2,y-2,x+3.5-i,y-5);g.lineTo(x+.8,y);g.fill();
  }
  const lower=new Path2D();lower.moveTo(w,corner);lower.quadraticCurveTo(w*.79,bottom*.89,4,bottom*.94);
  line(lower,'#773e42ba',1.15);
  g.restore();
 }
}
