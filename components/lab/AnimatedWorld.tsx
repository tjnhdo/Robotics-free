// AnimatedWorld: ve toan bo the gioi dong bang Canvas - khong dung hinh tinh.
// Moi frame: nguoi di bo (chan tay dua theo walkPhase), banh xe quay, quat quay, nap mo, cua mo, nuoc roi, den nhap nhay.
export type WorldState={
  sim:string; time:number;
  personX:number; personY:number; walkPhase:number; personDir:number; personCarrying:boolean; personTarget:number;
  lightLevel:number; isDark:boolean; fanAngle:number; fanSpeed:number; temp:number;
  lidAngle:number; doorAngle:number; soil:number; pumpOn:boolean; drops:{x:number;y:number;vy:number}[]; plantGrowth:number;
  traffic:string; trafficCars:{x:number;y:number;dir:number;speed:number;color:string}[]; buttonPressed:boolean; pedX:number; pedCrossing:boolean;
  carX:number; carY:number; carAng:number; wheelRot:number; broken:boolean; trail:{x:number;y:number}[]; showTrail:boolean; showRays:boolean; sensorDist:number;
  obstacleType:string; lineCarX:number; lineCarY:number; lineCarAng:number;
  buzzer:boolean; headlight:boolean;
};
export function drawPerson(ctx:any,x:number,y:number,phase:number,dir:number,opts:any={}){
  const legSwing=Math.sin(phase)*10; const armSwing=Math.sin(phase)*8;
  const shirt=opts.shirt||'#2563EB'; const pants=opts.pants||'#0F172A'; const skin=opts.skin||'#FBBF24';
  ctx.save(); ctx.translate(x,y); ctx.scale(dir,1);
  ctx.fillStyle='rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(0,0,18,5,0,0,Math.PI*2); ctx.fill();
  // chan
  ctx.strokeStyle=pants; ctx.lineWidth=6; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(0,-22); ctx.lineTo(-6+legSwing*0.4,0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-22); ctx.lineTo(6-legSwing*0.4,0); ctx.stroke();
  // tay
  ctx.strokeStyle=skin; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(0,-52); ctx.lineTo(-10-armSwing*0.4,-32); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-52); ctx.lineTo(10+armSwing*0.4,-32); ctx.stroke();
  // than
  ctx.fillStyle=shirt; ctx.beginPath(); (ctx as any).roundRect(-11,-58,22,38,8); ctx.fill();
  // dau
  ctx.fillStyle=skin; ctx.beginPath(); ctx.arc(0,-72,12,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#0F172A'; ctx.beginPath(); ctx.arc(0,-74,12,0,Math.PI,Math.PI*2); ctx.fill();
  ctx.fillStyle='#0F172A'; ctx.font='700 10px sans-serif'; ctx.textAlign='center'; ctx.fillText(opts.label||'',0,-88);
  if(opts.carrying){ ctx.fillStyle='#475569'; ctx.beginPath(); (ctx as any).roundRect(12,-20,16,18,4); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='12px serif'; ctx.fillText('🗑',14,-6); }
  ctx.restore();
}
export function drawCarTop(ctx:any,x:number,y:number,ang:number,wheelRot:number,color:string,broken:boolean,showRays:boolean,sensorPx:number){
  if(showRays&&!broken){ ctx.save(); ctx.translate(x,y); ctx.rotate(ang); const g=ctx.createLinearGradient(30,0,30+sensorPx,0); g.addColorStop(0,'rgba(250,204,21,.5)'); g.addColorStop(1,'rgba(250,204,21,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(30,0); ctx.lineTo(30+sensorPx,-50); ctx.lineTo(30+sensorPx,50); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
  ctx.fillStyle='#0F172A'; const wy=[-20,20];
  wy.forEach(dy=>{ ctx.save(); ctx.translate(-18,dy); ctx.rotate(wheelRot); ctx.fillRect(-8,-3,16,6); ctx.restore(); ctx.save(); ctx.translate(18,dy); ctx.rotate(wheelRot); ctx.fillRect(-8,-3,16,6); ctx.restore(); });
  ctx.fillStyle=broken?'#475569':color; ctx.beginPath(); (ctx as any).roundRect(-32,-22,64,44,12); ctx.fill();
  ctx.fillStyle='#fff'; ctx.fillRect(-18,-22,36,6); ctx.fillRect(-18,16,36,6);
  ctx.fillStyle=broken?'#FEE2E2':'#FEF9C3'; ctx.beginPath(); ctx.arc(20,0,11,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#0F172A'; ctx.font='700 14px sans-serif'; ctx.textAlign='center'; ctx.fillText(broken?'✕ ✕':'◉ ◉',20,4); ctx.textAlign='left';
  ctx.fillStyle=broken?'#FCA5A5':'#fff'; ctx.font='700 11px sans-serif'; ctx.fillText('ROBOT',-28,4);
  ctx.restore();
  if(broken){ ctx.font='28px serif'; ctx.fillText('💥',x-14,y-42); ctx.fillText('💨',x+18,y-38); }
}
function drawFan(ctx:any,cx:number,cy:number,angle:number,speed:number){
  ctx.save(); ctx.translate(cx,cy);
  ctx.fillStyle='#0F172A'; ctx.fillRect(-4,0,8,90); ctx.fillRect(-30,86,68,10);
  ctx.strokeStyle='#94A3B8'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,0,48,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle=speed>0?'#06B6D4':'#CBD5E1';
  for(let i=0;i<3;i++){ ctx.save(); ctx.rotate(angle+i*Math.PI*2/3); ctx.beginPath(); ctx.ellipse(0,-26,12,24,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  ctx.fillStyle='#0F172A'; ctx.beginPath(); ctx.arc(0,0,10,0,Math.PI*2); ctx.fill();
  ctx.restore();
  if(speed>0){ ctx.strokeStyle='rgba(6,182,212,.5)'; ctx.lineWidth=2; for(let i=0;i<3;i++){ const yy=cy-20+i*20; const off=Math.sin(Date.now()/200+i)*8; ctx.beginPath(); ctx.moveTo(cx+55,yy); ctx.quadraticCurveTo(cx+80,yy+off,cx+105,yy); ctx.stroke(); } }
}
function drawTrafficPole(ctx:any,x:number,y:number,active:string){
  ctx.fillStyle='#0F172A'; ctx.fillRect(x+12,y+60,8,90);
  ctx.fillStyle='#1E293B'; ctx.beginPath(); (ctx as any).roundRect(x,y,32,72,8); ctx.fill();
  const cols=['#EF4444','#F59E0B','#22C55E']; const keys=['DO','VANG','XANH'];
  keys.forEach((k,i)=>{ const on=active===k; ctx.fillStyle=on?cols[i]:'#475569'; ctx.beginPath(); ctx.arc(x+16,y+12+i*22,9,0,Math.PI*2); ctx.fill(); if(on){ ctx.fillStyle=cols[i]+'55'; ctx.beginPath(); ctx.arc(x+16,y+12+i*22,14,0,Math.PI*2); ctx.fill(); } });
}
export function drawScene(ctx:any,s:WorldState){
  ctx.clearRect(0,0,1200,600);
  const t=s.time;
  if(s.sim==='car'){
    ctx.fillStyle='#E2E8F0'; ctx.fillRect(0,0,1200,600);
    ctx.fillStyle='#F8FAFC'; ctx.fillRect(0,0,1200,140); ctx.fillRect(0,460,1200,140); ctx.fillRect(0,140,220,320); ctx.fillRect(980,140,220,320);
    const houses=[{x:20,y:20,w:180,h:100,c:'#FDE68A',e:'🏠',n:'Nhà'},{x:240,y:20,w:180,h:100,c:'#BFDBFE',e:'🏫',n:'Trường'},{x:460,y:20,w:180,h:100,c:'#FBCFE8',e:'🏪',n:'Shop'},{x:680,y:20,w:180,h:100,c:'#BBF7D0',e:'🏥',n:'Bệnh viện'},{x:900,y:20,w:180,h:100,c:'#DDD6FE',e:'🏢',n:'Tòa nhà'},{x:20,y:480,w:180,h:100,c:'#FDE68A',e:'🏠',n:'Nhà'},{x:240,y:480,w:180,h:100,c:'#BFDBFE',e:'🏫',n:'Trường'},{x:460,y:480,w:180,h:100,c:'#FBCFE8',e:'🏪',n:'Shop'},{x:680,y:480,w:180,h:100,c:'#BBF7D0',e:'🏥',n:'Bệnh viện'},{x:900,y:480,w:180,h:100,c:'#DDD6FE',e:'🏢',n:'Tòa nhà'}];
    houses.forEach(h=>{ctx.fillStyle=h.c; ctx.fillRect(h.x,h.y,h.w,h.h); ctx.strokeStyle='#94A3B8'; ctx.lineWidth=2; ctx.strokeRect(h.x,h.y,h.w,h.h); ctx.font='36px serif'; ctx.fillText(h.e,h.x+70,h.y+65); ctx.fillStyle='#0F172A'; ctx.font='700 11px sans-serif'; ctx.fillText(h.n,h.x+10,h.y+16);});
    ctx.fillStyle='#3B4A5A'; ctx.fillRect(0,260,1200,80); ctx.fillRect(560,140,80,320);
    ctx.fillStyle='#E2E8F0'; ctx.fillRect(0,240,1200,20); ctx.fillRect(0,340,1200,20); ctx.fillRect(540,140,20,320); ctx.fillRect(640,140,20,320);
    ctx.strokeStyle='#FACC15'; ctx.lineWidth=3; ctx.setLineDash([20,16]); ctx.beginPath(); ctx.moveTo(0,300); ctx.lineTo(1200,300); ctx.stroke(); ctx.beginPath(); ctx.moveTo(600,140); ctx.lineTo(600,460); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#0F172A'; ctx.font='800 13px sans-serif'; ctx.fillText('🏙️ KHU PHỐ — Đường màu xám đậm mới là đường xe chạy',20,24);
    // Den giao thong dong: nhap nhay theo time
    const lightCycle=(t%9); const light=lightCycle<4?'XANH':lightCycle<5.5?'VANG':'DO';
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText('🚦 ĐÈN',700,180);
    drawTrafficPole(ctx,660,185,light);
    // Nguoi di bo qua duong - DONG: di len xuong o vach qua duong
    const pedY=260+ (Math.sin(t*0.6)*60+60);
    drawPerson(ctx,600,pedY,s.walkPhase,1,{shirt:'#EC4899',label:'Người đi bộ'});
    ctx.fillStyle='#fff'; for(let i=0;i<6;i++){ctx.fillRect(580,250+i*18,40,10);}
    // Vat can tren duong
    const obsEmoji=s.obstacleType==='NGUOI'?'🚶':s.obstacleType==='XE'?'🚗':'📦';
    [{x:380,y:272,label:'Vật cản 1'},{x:790,y:272,label:'Vật cản 2'},{x:572,y:170,label:'Vật cản 3'}].forEach(b=>{ctx.fillStyle='#D6B48A'; ctx.fillRect(b.x,b.y,56,56); ctx.strokeStyle='#92400E'; ctx.lineWidth=2; ctx.strokeRect(b.x,b.y,56,56); ctx.font='26px serif'; ctx.fillText(obsEmoji,b.x+16,b.y+42); ctx.fillStyle='#0F172A'; ctx.font='700 11px sans-serif'; ctx.fillText(b.label,b.x-10,b.y-6);});
    ctx.font='700 12px sans-serif'; ctx.fillStyle='#0F172A'; ctx.fillText('🏁 ĐÍCH →',1100,280);
    if(s.showTrail&&s.trail.length>1){ctx.strokeStyle='rgba(6,182,212,.55)'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.beginPath(); s.trail.forEach((p,i)=>{if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y);}); ctx.stroke();}
    drawCarTop(ctx,s.carX,s.carY,s.carAng,s.wheelRot,'#2563EB',s.broken,s.showRays,Math.min(s.sensorDist*4,220));
    ctx.font='22px serif'; ctx.fillText('🚩',68,264);
    return;
  }
  if(s.sim==='line'){
    ctx.fillStyle='#DCFCE7'; ctx.fillRect(0,0,1200,600);
    ctx.fillStyle='#0F172A'; ctx.font='800 16px sans-serif'; ctx.fillText('〰️ ĐƯỜNG ĐUA VẠCH ĐEN — Xe phải đi theo vạch đen',20,28);
    ctx.fillStyle='#F8FAFC'; ctx.fillRect(40,60,1120,480);
    // Vach den uon luon - dong
    ctx.strokeStyle='#0F172A'; ctx.lineWidth=16; ctx.lineCap='round'; ctx.beginPath();
    for(let x=80;x<=1120;x+=10){ const y=300+120*Math.sin((x-80)/180); if(x===80) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.setLineDash([10,10]); ctx.beginPath(); for(let x=80;x<=1120;x+=10){ const y=300+120*Math.sin((x-80)/180); if(x===80) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText('🏁 ĐÍCH',1060,120);
    for(let i=0;i<6;i++) for(let j=0;j<3;j++){ctx.fillStyle=(i+j)%2===0?'#0F172A':'#fff'; ctx.fillRect(1060+i*12,140+j*12,12,12);}
    // IR rays duoi xe
    ctx.fillStyle=s.sensorDist<30?'#22C55E':'#EF4444'; ctx.beginPath(); ctx.arc(s.lineCarX, s.lineCarY+28, 8,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(s.sensorDist<30?'IR: THẤY VẠCH ✅':'IR: LẠC VẠCH ❌ — Rẽ để tìm lại!',s.lineCarX-60,s.lineCarY+60);
    if(s.showTrail&&s.trail.length>1){ctx.strokeStyle='rgba(139,92,246,.5)'; ctx.lineWidth=4; ctx.beginPath(); s.trail.forEach((p,i)=>{if(i===0) ctx.moveTo(p.x,p.y); else ctx.lineTo(p.x,p.y);}); ctx.stroke();}
    drawCarTop(ctx,s.lineCarX,s.lineCarY,s.lineCarAng,s.wheelRot,'#8B5CF6',s.broken,false,0);
    return;
  }
  if(s.sim==='smart-home'){
    const night=s.isDark;
    ctx.fillStyle=night?'#0F172A':'#FEF3C7'; ctx.fillRect(0,0,1200,600);
    // Cua so: mat troi / mat trang dong
    ctx.fillStyle=night?'#1E293B':'#BFDBFE'; ctx.fillRect(80,60,180,120);
    // V3 FIX: Trang (toi) mau TRANG XAM, khong phai VANG nhu Mat troi — de be phan biet ngay. Mat troi mau CAM.
    if(night){ ctx.fillStyle='#E2E8F0'; ctx.beginPath(); ctx.arc(170,110,26,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#94A3B8'; ctx.beginPath(); ctx.arc(162,104,6,0,Math.PI*2); ctx.arc(176,116,4,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#FDE68A'; for(let i=0;i<12;i++){const a=i/12*Math.PI*2; ctx.fillRect(170+Math.cos(a)*36-2,110+Math.sin(a)*36-2,4,4);} }
    else { ctx.fillStyle='#F59E0B'; ctx.beginPath(); ctx.arc(170,110,26,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#F59E0B'; for(let i=0;i<8;i++){const a=i/8*Math.PI*2; ctx.beginPath(); ctx.moveTo(170+Math.cos(a)*32,110+Math.sin(a)*32); ctx.lineTo(170+Math.cos(a)*44,110+Math.sin(a)*44); ctx.stroke();} }
    ctx.fillStyle='#fff'; ctx.font='700 13px sans-serif'; ctx.fillText(night?'🌙 TRỜI TỐI':'☀️ TRỜI SÁNG',90,200);
    // Phong
    ctx.fillStyle='#F8FAFC'; ctx.fillRect(320,60,760,460);
    ctx.fillStyle='#E2E8F0'; ctx.fillRect(320,480,760,40);
    ctx.strokeStyle='#94A3B8'; ctx.strokeRect(320,60,760,460);
    ctx.font='700 14px sans-serif'; ctx.fillStyle='#0F172A'; ctx.fillText('🏠 PHÒNG KHÁCH — Có người + Trời tối → Đèn bật',340,84);
    // FIX LOGIC: Den chi sang khi headlight==true (batDen), tat khi tatDen.
    // Truoc day dung lightLevel (do sang phong) nen troi sang van hien DEN BAT — SAI.
    const lampOn=!!s.headlight;
    const glow=lampOn?1:0;
    ctx.fillStyle='#0F172A'; ctx.fillRect(690,60,6,60);
    ctx.fillStyle=lampOn?'#FDE68A':'#CBD5E1'; ctx.beginPath(); ctx.ellipse(693,140,44,18,0,0,Math.PI*2); ctx.fill();
    if(lampOn){ const g=ctx.createRadialGradient(693,150,10,693,150,180); g.addColorStop(0,`rgba(253,230,138,${0.6*glow})`); g.addColorStop(1,'rgba(253,230,138,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(693,220,180,140,0,0,Math.PI*2); ctx.fill(); }
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(lampOn?'💡 ĐÈN ĐANG BẬT':'💡 ĐÈN ĐANG TẮT',650,190);
    // Bang kiem tra logic cho be 8 tuoi: dieu kien -> ket qua phai la
    const hasPerson=s.personX>320&&s.personX<1080;
    const mustOn=hasPerson && s.isDark;
    ctx.fillStyle='rgba(255,255,255,.92)'; ctx.fillRect(340,430,360,70);
    ctx.strokeStyle='#94A3B8'; ctx.strokeRect(340,430,360,70);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif';
    ctx.fillText(`🔍 Có người? ${hasPerson?'CÓ ✅':'KHÔNG'} • Trời tối? ${s.isDark?'TỐI ✅':'SÁNG'}`,350,452);
    ctx.fillText(`→ Đèn PHẢI: ${mustOn?'BẬT':'TẮT'} • Đèn ĐANG: ${lampOn?'BẬT':'TẮT'} ${mustOn===lampOn?'✅ ĐÚNG':'❌ SAI — đang tự chạy'}`,350,478);
    // Ban ghe, giuong
    ctx.fillStyle='#FBCFE8'; ctx.fillRect(380,320,180,100); ctx.fillStyle='#0F172A'; ctx.font='24px serif'; ctx.fillText('🛋️',440,380);
    ctx.fillStyle='#BFDBFE'; ctx.fillRect(880,320,160,100); ctx.font='24px serif'; ctx.fillText('🛏️',940,380);
    // PIR tren tuong: tia quet dong
    ctx.fillStyle='#EC4899'; ctx.beginPath(); (ctx as any).roundRect(340,110,60,36,8); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='700 11px sans-serif'; ctx.fillText('PIR',352,132);
    const personInRoom=s.personX>320&&s.personX<1080;
    if(personInRoom){ ctx.strokeStyle='rgba(236,72,153,.6)'; ctx.setLineDash([8,6]); ctx.beginPath(); ctx.moveTo(400,128); ctx.lineTo(s.personX, s.personY-60); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='#EC4899'; ctx.font='700 12px sans-serif'; ctx.fillText('PIR thấy người!',430,110); }
    // Nguoi dong
    drawPerson(ctx,s.personX,s.personY,s.walkPhase,s.personDir,{shirt:'#F59E0B',label:'Bé'});
    // LDR
    ctx.fillStyle='#fff'; ctx.strokeStyle='#94A3B8'; ctx.fillRect(980,90,80,50); ctx.fillStyle='#0F172A'; ctx.font='700 11px sans-serif'; ctx.fillText('LDR',1000,110); ctx.font='20px serif'; ctx.fillText(night?'🌙':'☀️',1000,132);
    return;
  }
  if(s.sim==='fan'){
    ctx.fillStyle='#EFF6FF'; ctx.fillRect(0,0,1200,600);
    ctx.fillStyle='#fff'; ctx.fillRect(60,60,1080,460); ctx.strokeStyle='#94A3B8'; ctx.strokeRect(60,60,1080,460);
    ctx.fillStyle='#0F172A'; ctx.font='800 16px sans-serif'; ctx.fillText(`🌀 PHÒNG — Nhiệt độ ${s.temp.toFixed(1)}°C — Nóng thì quạt quay nhanh`,80,88);
    // Nhiet ke dong
    ctx.fillStyle='#E2E8F0'; ctx.beginPath(); (ctx as any).roundRect(100,140,28,220,14); ctx.fill();
    const h=Math.min(1,Math.max(0,(s.temp-20)/20)); ctx.fillStyle=s.temp>30?'#EF4444':s.temp>27?'#F59E0B':'#22C55E'; ctx.beginPath(); (ctx as any).roundRect(100,140+(1-h)*220,28,h*220,14); ctx.fill();
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(`${s.temp.toFixed(0)}°C`,92,390);
    // Quat dong
    drawFan(ctx,560,300,s.fanAngle,s.fanSpeed);
    ctx.fillStyle='#0F172A'; ctx.font='700 13px sans-serif'; ctx.fillText(s.fanSpeed===0?'Quạt: TẮT 💤':s.fanSpeed===1?'Quạt: CHẬM 🍃':s.fanSpeed===2?'Quạt: VỪA 🌬️':'Quạt: NHANH 💨💨',500,430);
    // Nguoi ngoi quat
    drawPerson(ctx,880,440,Math.sin(t*2)*2, -1,{shirt:'#06B6D4',label:'Bé đang nóng'});
    // Gio dong
    if(s.fanSpeed>0){ ctx.strokeStyle='rgba(6,182,212,.4)'; for(let i=0;i<4;i++){ const yy=260+i*30; const off=Math.sin(t*6+i)*10; ctx.beginPath(); ctx.moveTo(620,yy); ctx.quadraticCurveTo(700,yy+off,780,yy); ctx.stroke(); } }
    // LCD
    ctx.fillStyle='#0F172A'; ctx.beginPath(); (ctx as any).roundRect(100,420,240,60,10); ctx.fill(); ctx.fillStyle='#4ADE80'; ctx.font='700 14px monospace'; ctx.fillText(`Temp: ${s.temp.toFixed(1)} C`,120,448); ctx.fillText(`Fan: ${s.fanSpeed===0?'OFF':s.fanSpeed}`,120,470);
    return;
  }
  if(s.sim==='bin'){
    ctx.fillStyle='#DCFCE7'; ctx.fillRect(0,0,1200,600);
    ctx.fillStyle='#A7F3D0'; ctx.fillRect(0,440,1200,160);
    ctx.fillStyle='#0F172A'; ctx.font='800 16px sans-serif'; ctx.fillText('🗑️ SÂN — Thùng rác tự mở nắp khi có người đưa rác tới gần',20,28);
    // Thung rac: nap quay theo lidAngle
    const bx=700, by=320;
    ctx.fillStyle='#475569'; ctx.beginPath(); ctx.moveTo(bx-70,by); ctx.lineTo(bx+70,by); ctx.lineTo(bx+55,by+140); ctx.lineTo(bx-55,by+140); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='700 14px sans-serif'; ctx.fillText('THÙNG RÁC',bx-48,by+80);
    ctx.save(); ctx.translate(bx-70,by); ctx.rotate(-s.lidAngle*Math.PI/180); ctx.fillStyle='#0F172A'; ctx.fillRect(0,-14,140,18); ctx.restore();
    // V8 FIX: Nắp label tách ra dưới thùng, không đè lên HC-SR04 (lỗi ảnh: Nắp: Đ... đè HC-SR...)
    ctx.fillStyle='rgba(255,255,255,.92)'; ctx.fillRect(bx-75,by+148,150,22);
    ctx.strokeStyle='#94A3B8'; ctx.strokeRect(bx-75,by+148,150,22);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(s.lidAngle>45?'Nắp: ĐANG MỞ ✅':'Nắp: ĐANG ĐÓNG',bx-68,by+163);
    // Bang kiem tra: nguoi gan (<15cm) thi nap PHAI mo
    const binDist=Math.round(Math.abs(s.personX-bx)/4);
    ctx.fillStyle='rgba(255,255,255,.92)'; ctx.fillRect(80,120,300,64); ctx.strokeStyle='#94A3B8'; ctx.strokeRect(80,120,300,64);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(`🔍 Người cách thùng: ${binDist}cm ${binDist<15?'(GẦN ✅)':'(XA)'}`,90,142);
    ctx.fillText(`→ Nắp PHẢI: ${binDist<15?'MỞ':'ĐÓNG'} • ĐANG: ${s.lidAngle>45?'MỞ':'ĐÓNG'} ${ (binDist<15)===(s.lidAngle>45)?'✅':'❌'}`,90,166);
    // Cam bien sieu am tren thung
    ctx.fillStyle='#2563EB'; ctx.beginPath(); (ctx as any).roundRect(bx-20,by-64,40,24,6); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='700 10px sans-serif'; ctx.fillText('HC-SR04',bx-16,by-48);
    const dist=Math.abs(s.personX-bx);
    ctx.strokeStyle='rgba(37,99,235,.5)'; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.moveTo(bx,by-40); ctx.lineTo(s.personX,s.personY-60); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(`Siêu âm: ~${Math.round(dist/4)}cm`,bx-52,by-84);
    // Nguoi mang rac dong
    drawPerson(ctx,s.personX,s.personY,s.walkPhase,s.personDir,{shirt:'#22C55E',label:'Bé mang rác',carrying:true});
    // Rac roi vao thung khi nap mo
    if(s.lidAngle>60 && s.drops.length===0 && dist<120){ /* drops handled in engine */ }
    s.drops.forEach(d=>{ ctx.fillStyle='#475569'; ctx.beginPath(); ctx.arc(d.x,d.y,6,0,Math.PI*2); ctx.fill(); });
    return;
  }
  if(s.sim==='water'){
    ctx.fillStyle='#FEF3C7'; ctx.fillRect(0,0,1200,600);
    ctx.fillStyle='#0F172A'; ctx.font='800 16px sans-serif'; ctx.fillText(`🌱 VƯỜN — Độ ẩm đất ${Math.round(s.soil)}% — Khô < 30% thì bơm tưới`,20,28);
    // Chau cay
    const soilColor=s.soil<30?'#A16207':s.soil<60?'#92400E':'#78350F';
    ctx.fillStyle=soilColor; ctx.fillRect(400,380,320,120);
    ctx.fillStyle='#B45309'; ctx.beginPath(); ctx.moveTo(380,380); ctx.lineTo(740,380); ctx.lineTo(710,500); ctx.lineTo(410,500); ctx.closePath(); ctx.fill();
    // Cay lon theo do am
    const g=0.6+s.soil/100*0.8;
    ctx.strokeStyle='#166534'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(560,380); ctx.lineTo(560,380-90*g); ctx.stroke();
    ctx.fillStyle=s.soil<30?'#FBBF24':'#22C55E';
    for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; const lx=560+Math.cos(a)*44*g; const ly=380-110*g+Math.sin(a)*22; ctx.beginPath(); ctx.ellipse(lx,ly,26*g,14*g,a,0,Math.PI*2); ctx.fill(); }
    ctx.font='28px serif'; ctx.fillText(s.soil<30?'🥀':'🌸',540,380-140*g);
    // Binh nuoc + bom + ong
    ctx.fillStyle='#BFDBFE'; ctx.beginPath(); (ctx as any).roundRect(80,280,140,220,12); ctx.fill(); ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText('BÌNH NƯỚC',100,300);
    ctx.fillStyle='#2563EB'; ctx.beginPath(); (ctx as any).roundRect(260,360,80,50,10); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='700 12px sans-serif'; ctx.fillText(s.pumpOn?'BƠM: ĐANG TƯỚI 💧':'BƠM: TẮT',240,390);
    ctx.strokeStyle='#2563EB'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(340,360); ctx.lineTo(560,360); ctx.lineTo(560,380); ctx.stroke();
    // Giot nuoc dong roi
    s.drops.forEach(d=>{ ctx.fillStyle='#38BDF8'; ctx.beginPath(); ctx.ellipse(d.x,d.y,5,9,0,0,Math.PI*2); ctx.fill(); });
    // Thanh do am
    ctx.fillStyle='#E2E8F0'; ctx.beginPath(); (ctx as any).roundRect(900,120,60,280,12); ctx.fill();
    ctx.fillStyle=s.soil<30?'#EF4444':'#22C55E'; ctx.beginPath(); (ctx as any).roundRect(900,120+(1-s.soil/100)*280,60,(s.soil/100)*280,12); ctx.fill();
    ctx.fillStyle='#0F172A'; ctx.font='700 13px sans-serif'; ctx.fillText('Độ ẩm đất',880,430); ctx.fillText(`${Math.round(s.soil)}%`,900,450);
    ctx.font='700 12px sans-serif'; ctx.fillText(s.soil<30?'⚠️ ĐẤT KHÔ — Cần tưới!':'✅ ĐẤT ĐỦ ẨM',880,470);
    ctx.fillStyle='rgba(255,255,255,.92)'; ctx.fillRect(80,120,240,64); ctx.strokeStyle='#94A3B8'; ctx.strokeRect(80,120,240,64);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(`🔍 Đất <30%? ${s.soil<30?'KHÔ ✅':'ĐỦ ẨM'}`,90,142);
    ctx.fillText(`→ Bơm PHẢI: ${s.soil<30?'CHẠY':'TẮT'} • ĐANG: ${s.pumpOn?'CHẠY':'TẮT'} ${ (s.soil<30)===s.pumpOn?'✅':'❌'}`,90,166);
    // Nguoi tuoi cay dung nhin
    drawPerson(ctx,980,480,Math.sin(t*1.5)*2, -1,{shirt:'#10B981',label:'Bé làm vườn'});
    return;
  }
  if(s.sim==='traffic'){
    ctx.fillStyle='#E2E8F0'; ctx.fillRect(0,0,1200,600);
    ctx.fillStyle='#3B4A5A'; ctx.fillRect(0,260,1200,80); ctx.fillRect(560,140,80,320);
    ctx.fillStyle='#fff'; for(let i=0;i<10;i++){ ctx.fillRect(40+i*110,296,40,6); }
    ctx.fillStyle='#F8FAFC'; ctx.fillRect(0,240,1200,20); ctx.fillRect(0,340,1200,20);
    ctx.fillStyle='#0F172A'; ctx.font='800 16px sans-serif'; ctx.fillText('🚦 NGÃ TƯ — Xanh xe đi, Đỏ xe dừng, người bấm nút thì cho người qua',20,28);
    drawTrafficPole(ctx,660,180,s.traffic);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(s.traffic==='XANH'?'Đèn: XANH — Xe đi!':s.traffic==='VANG'?'Đèn: VÀNG — Chậm lại!':'Đèn: ĐỎ — Xe dừng, người qua!',700,170);
    // Vach qua duong
    ctx.fillStyle='#fff'; for(let i=0;i<6;i++){ ctx.fillRect(580,250+i*18,40,10); }
    // Xe dong: di khi xanh, dung khi do
    s.trafficCars.forEach(c=>{ ctx.save(); ctx.translate(c.x,c.y); if(c.dir===-1) ctx.scale(-1,1); ctx.fillStyle=c.color; ctx.beginPath(); (ctx as any).roundRect(-36,-16,72,32,10); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(-10,-16,24,6); ctx.fillStyle='#0F172A'; ctx.beginPath(); ctx.arc(-18,16,8,0,Math.PI*2); ctx.arc(18,16,8,0,Math.PI*2); ctx.fill(); ctx.restore(); });
    // Nguoi di bo: cho hoac qua duong - DONG
    if(s.pedCrossing){ drawPerson(ctx,s.pedX,300,s.walkPhase,1,{shirt:'#F59E0B',label:'Người qua đường'}); }
    else { drawPerson(ctx,500,220,Math.sin(t*1)*1,1,{shirt:'#F59E0B',label:'Người đang chờ'}); }
    // Nut bam
    ctx.fillStyle=s.buttonPressed?'#EF4444':'#fff'; ctx.strokeStyle='#0F172A'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(500,180,22,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle=s.buttonPressed?'#fff':'#0F172A'; ctx.font='700 11px sans-serif'; ctx.textAlign='center'; ctx.fillText('BẤM',500,184); ctx.textAlign='left';
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(s.buttonPressed?'🔔 Đã bấm nút — xin qua đường!':'Bấm nút để xin qua đường',470,220);
    if(s.buzzer){ ctx.fillStyle='#F59E0B'; ctx.font='20px serif'; ctx.fillText('🔔🔔',720,180); }
    return;
  }
  if(s.sim==='door'){
    ctx.fillStyle='#FEF3C7'; ctx.fillRect(0,0,1200,600);
    ctx.fillStyle='#fff'; ctx.fillRect(200,60,800,480); ctx.strokeStyle='#94A3B8'; ctx.lineWidth=3; ctx.strokeRect(200,60,800,480);
    ctx.fillStyle='#0F172A'; ctx.font='800 18px sans-serif'; ctx.fillText('🚪 CỬA HÀNG — Có người tới thì cửa tự mở',220,88);
    // PIR tren cua
    ctx.fillStyle='#EC4899'; ctx.beginPath(); (ctx as any).roundRect(560,100,80,32,8); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='700 11px sans-serif'; ctx.fillText('PIR',588,120);
    const near=Math.abs(s.personX-600)<140;
    if(near){ ctx.strokeStyle='rgba(236,72,153,.6)'; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.moveTo(600,132); ctx.lineTo(s.personX,s.personY-60); ctx.stroke(); ctx.setLineDash([]); }
    // Cua: 2 canh mo theo doorAngle
    const open=s.doorAngle/90*110;
    ctx.fillStyle='#BFDBFE'; ctx.fillRect(400,140,400,400);
    ctx.fillStyle='#2563EB'; ctx.fillRect(400-open,140,200,400); ctx.fillRect(600+open,140,200,400);
    ctx.fillStyle='#fff'; ctx.font='28px serif'; ctx.fillText('🚪',470-open,340); ctx.fillText('🚪',670+open,340);
    ctx.fillStyle='#0F172A'; ctx.font='700 13px sans-serif'; ctx.fillText(s.doorAngle>45?'Cửa: ĐANG MỞ ✅':'Cửa: ĐANG ĐÓNG',520,560);
    ctx.fillStyle='rgba(255,255,255,.92)'; ctx.fillRect(220,440,340,64); ctx.strokeStyle='#94A3B8'; ctx.strokeRect(220,440,340,64);
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText(`🔍 Có người gần cửa? ${near?'CÓ ✅':'KHÔNG'}`,230,462);
    ctx.fillText(`→ Cửa PHẢI: ${near?'MỞ':'ĐÓNG'} • ĐANG: ${s.doorAngle>45?'MỞ':'ĐÓNG'} ${near===(s.doorAngle>45)?'✅':'❌'}`,230,486);
    // Tham
    ctx.fillStyle='#FDE68A'; ctx.fillRect(520,540,160,30); ctx.fillStyle='#0F172A'; ctx.font='700 11px sans-serif'; ctx.fillText('WELCOME',570,558);
    // Nguoi dong
    drawPerson(ctx,s.personX,s.personY,s.walkPhase,s.personDir,{shirt:'#EC4899',label:'Khách'});
    // Cay canh, bien
    ctx.fillStyle='#0F172A'; ctx.font='700 12px sans-serif'; ctx.fillText('🏪 SIÊU THỊ MINI',220,120);
    ctx.font='30px serif'; ctx.fillText('🌳',240,540); ctx.fillText('🌳',920,540);
    return;
  }
}
