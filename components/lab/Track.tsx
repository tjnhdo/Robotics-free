'use client';
import {useEffect,useRef,useState} from 'react';
import {drawScene} from '@/components/lab/AnimatedWorld';

type Node={type:string;line:number;name?:string;arg?:number;code?:string;threshold?:number;count?:number;then?:Node[];elseBranch?:Node[]|null;body?:Node[]};
function parseBlocksSafe(lines:string[]):{nodes:Node[];error:string|null}{
  try{
    let i=0;
    function parseSeq():Node[]{
      const out:Node[]=[];
      while(i<lines.length){
        const raw=(lines[i]||'').trim();
        if(raw==='' ){ i++; continue; }
        if(raw==='}'){ i++; break; }
        if(raw==='} else {'){ break; }
        if(raw.startsWith('while')){
          const line=i; i++;
          const body=parseSeq();
          out.push({type:'while',line,body});
          continue;
        }
        // 9.1: repeat(N){ - lap N lan roi thoi, khac while (lap mai)
        if(raw.startsWith('repeat')){
          const line=i; var cnt=3; const rm=raw.match(/repeat\((\d+)\)/); if(rm) cnt=parseInt(rm[1],10);
          i++;
          const body=parseSeq();
          out.push({type:'repeat',line,count:cnt,body});
          continue;
        }
        if(raw.startsWith('if')){
          const line=i;
          let th=15; const m=raw.match(/<\s*(\d+)/); if(m) th=parseInt(m[1],10);
          const m2=raw.match(/>\s*(\d+)/); if(m2) th=parseInt(m2[1],10);
          i++;
          const then=parseSeq();
          let els:null|Node[]=null;
          if(i<lines.length && lines[i].trim()==='} else {'){ i++; els=parseSeq(); }
          out.push({type:'if',line,threshold:th,code:raw,then,elseBranch:els});
          continue;
        }
        if(raw==='}'||raw===''){ i++; continue; }
        const mm=raw.match(/([a-zA-Z]+)\((\d*)\)/);
        const name=mm?mm[1]:raw;
        const arg=mm&&mm[2]?parseInt(mm[2],10):0;
        out.push({type:'action',line:i,name,arg,code:raw});
        i++;
      }
      return out;
    }
    const nodes=parseSeq();
    return {nodes, error:null};
  }catch(e:any){
    return {nodes:[], error:'Lỗi đọc code: '+(e?.message||String(e))};
  }
}
export {parseBlocksSafe};
export type DemoState={temp:number;isDark:boolean;soil:number;personHere:boolean;carX:number;carAng:number;lidAngle:number;doorAngle:number;pumpOn:boolean;fanSpeed:number;traffic:string;headlight:boolean;log:string[]};


function distTxtForCode(code) {
  var m = code.match(/\((\d+)\)/);
  if (!m) return '';
  var v = parseInt(m[1], 10);
  if (v === 10 || v === 20 || v === 50) return ' — ' + v + 'm';
  if (v === 0 && (code.indexOf('rePhai') === 0 || code.indexOf('reTrai') === 0)) return ' — chỉ rẽ';
  return '';
}
function kidLabelForCode(project, code) {
  // 9.1: Label dong cho so moi (50%, 60%, 3 lan...) - khong dung label cung
  var dm = code.match(/doAmDat\(\)\s*<\s*(\d+)/); if (dm) return 'Neu do am dat < ' + dm[1] + '%';
  var sm = code.match(/docSieuAm\(\)\s*<\s*(\d+)/); if (sm) return 'Neu sieu am < ' + sm[1] + 'cm';
  var nm = code.match(/nhietDo\(\)\s*>\s*(\d+)/); if (nm) return 'Neu nhiet do > ' + nm[1] + ' do C';
  var dl = code.match(/delay\((\d+)\)/); if (dl) { var ms = parseInt(dl[1],10); if (ms === 500) return 'Doi 0.5 giay'; if (ms < 1000) return 'Doi ' + ms + 'ms'; return 'Doi ' + (ms/1000) + ' giay'; }
  var kc = code.match(/keuCoi\((\d*)\)/); if (kc) { var cc = kc[1] ? parseInt(kc[1],10) : 1; if (cc === 0) return 'Keu coi'; return 'Keu coi ' + cc + ' lan'; }
  var nh = code.match(/nhapNhayDen\((\d+)\)/); if (nh) return 'Nhap nhay den ' + nh[1] + ' lan';
  var rp = code.match(/repeat\((\d+)\)/); if (rp) return 'Lap lai ' + rp[1] + ' lan';
  var bg = code.match(/bomGiay\((\d+)\)/); if (bg) return 'Bom ' + bg[1] + ' giay roi tat';
  var md = code.match(/moRoiDong\((\d+)\)/); if (md) return 'Mo ' + md[1] + ' giay roi dong';
  var qg = code.match(/quatGiay\((\d+)\)/); if (qg) return 'Quat ' + qg[1] + ' giay roi tat';
  if (code === 'quay180();') return 'Quay 180 do';
  if (code === 'choNguoi();') return 'Cho nguoi den';
  if (code.indexOf('nutBam') >= 0) return 'Neu nguoi bam nut';
  var arr = (project && project.blocks) || [];
  for (var i = 0; i < arr.length; i++) {
    if (arr[i].code === code) {
      var lbl = arr[i].label;
      if (lbl.indexOf('Đợi 500ms') >= 0) return 'Đợi 1 chút';
      return lbl + distTxtForCode(code);
    }
  }
  if (code === 'while(true){') return 'Lap mai';
  if (code === '} else {') return 'Neu khong thi';
  if (code === '}') return 'Het - dong lai';
  return code;
}


function extractThreshold(text, pat) {
  var m = text.match(pat);
  if (m) return parseInt(m[1], 10);
  return 0;
}
function scenariosFor(blocks, sim) {
  var text = (blocks || []).join("\n");
  var out = [];
  var th = 15;
  var m = text.match(/docSieuAm\(\)\s*<\s*(\d+)/);
  if (m) th = parseInt(m[1], 10);
  var mT = text.match(/nhietDo\(\)\s*>\s*(\d+)/);
  var tempTh = mT ? parseInt(mT[1], 10) : 30;
  var mS = text.match(/doAmDat\(\)\s*<\s*(\d+)/);
  var soilTh = mS ? parseInt(mS[1], 10) : 30;
  if (sim === 'bin') {
    out.push({id:'near', label:'Nguoi gan — ' + (th - 5) + 'cm', emoji:'🚶', desc:'Nap PHAI MO', personX: 700 - (th - 5) * 4});
    out.push({id:'far', label:'Nguoi xa — ' + (th + 30) + 'cm', emoji:'🚶', desc:'Nap PHAI DONG', personX: 700 - (th + 30) * 4});
    out.push({id:'zero', label:'Nguoi o thung — 0cm', emoji:'🎯', desc:'Nap PHAI MO, xong lap lai', personX: 700});
  } else if (sim === 'smart-home') {
    out.push({id:'co-toi', label:'Co nguoi + Troi toi', emoji:'🌙', desc:'Den PHAI BAT', personX: 700, isDark: true});
    out.push({id:'co-sang', label:'Co nguoi + Troi sang', emoji:'☀️', desc:'Den PHAI TAT', personX: 700, isDark: false});
    out.push({id:'khong-toi', label:'Khong nguoi + Troi toi', emoji:'🌙', desc:'Den PHAI TAT', personX: 160, isDark: true});
    out.push({id:'khong-sang', label:'Khong nguoi + Troi sang', emoji:'☀️', desc:'Den PHAI TAT', personX: 160, isDark: false});
  } else if (sim === 'door') {
    out.push({id:'gan', label:'Khach gan cua', emoji:'🚶', desc:'Cua PHAI MO', personX: 600});
    out.push({id:'xa', label:'Khach xa cua', emoji:'🚶', desc:'Cua PHAI DONG', personX: 200});
    out.push({id:'zero', label:'Khach o cua — 0cm', emoji:'🎯', desc:'Cua PHAI MO, xong lap lai', personX: 600});
  } else if (sim === 'fan') {
    out.push({id:'nong', label:'Nong — ' + (tempTh + 5) + 'C', emoji:'🔥', desc:'Quat PHAI NHANH', temp: tempTh + 5});
    out.push({id:'mat', label:'Mat — ' + (tempTh - 5) + 'C', emoji:'🍃', desc:'Quat PHAI CHAM', temp: tempTh - 5});
  } else if (sim === 'water') {
    out.push({id:'kho', label:'Dat kho — ' + (soilTh - 10) + '%', emoji:'🥀', desc:'Bom PHAI CHAY', soil: soilTh - 10});
    out.push({id:'am', label:'Dat am — ' + (soilTh + 30) + '%', emoji:'💧', desc:'Bom PHAI TAT', soil: soilTh + 30});
  } else if (sim === 'car') {
    out.push({id:'gan', label:'Vat can gan — ' + (th - 5) + 'cm', emoji:'📦', desc:'Xe PHAI DUNG / RE', carX: 380 - 30 - (th - 5) * 4});
    out.push({id:'xa', label:'Duong thoang — 999cm', emoji:'🛣️', desc:'Xe PHAI TIEN', carX: 120});
  } else if (sim === 'line') {
    out.push({id:'tren', label:'Xe tren vach', emoji:'〰️', desc:'Xe PHAI TIEN', lineOff: 0});
    out.push({id:'lac', label:'Xe lac vach', emoji:'❌', desc:'Xe PHAI RE tim vach', lineOff: 80});
  } else if (sim === 'traffic') {
    out.push({id:'xanh', label:'Den XANH', emoji:'🟢', desc:'Xe DI', traffic: 'XANH'});
    out.push({id:'vang', label:'Den VANG', emoji:'🟡', desc:'Xe CHAM', traffic: 'VANG'});
    out.push({id:'do', label:'Den DO + Nguoi bam nut', emoji:'🔴', desc:'Xe DUNG, nguoi qua', traffic: 'DO'});
  }
  return out;
}

function lineYAt(x:number){ return 300+120*Math.sin((x-80)/180); }

export default function Track({project,blocks,show,onBackToCode,demo,setDemo,resetKey,onRestart}:{project:any;blocks:string[];show:(m:string)=>void;onBackToCode:()=>void;demo:DemoState;setDemo:(d:DemoState)=>void;resetKey:number;onRestart:()=>void}){
  const canvasRef=useRef(null);
  const worldRef=useRef(null);
  const stopRef=useRef(false);
  const [zoom,setZoom]=useState(1);
  const [status,setStatus]=useState('idle');
  const [curStep,setCurStep]=useState(0);
  const [totalSteps,setTotalSteps]=useState(0);
  const [curAction,setCurAction]=useState('Chưa chạy — bấm Chạy hết');
  const [loopCount,setLoopCount]=useState(0);
  const [log,setLog]=useState(demo?.log||[]);
  const [sensor,setSensor]=useState('—');
  const [autoMode,setAutoMode]=useState(true);
  const [isDebug,setIsDebug]=useState(false);
  const isDebugRef=useRef(false); isDebugRef.current=isDebug;
  const autoRef=useRef(true); autoRef.current=autoMode;
  const [logicCheck,setLogicCheck]=useState('');
  const sim=project.sim||'car';

  // V9 FIX L1: Moi lan vao Man 3 (doi code -> key doi -> remount) thi reset SACH, khong dung lai carX/carAng/broken cu. Demo chi giu temp/isDark/soil.
  useEffect(()=>{
    stopRef.current=false;
    const d=demo||{temp:28,isDark:false,soil:60,personHere:false,carX:120,carAng:0,lidAngle:0,doorAngle:0,pumpOn:false,fanSpeed:0,traffic:'XANH',headlight:false,log:[]};
    // FIX: lightLevel = headlight (den), KHONG phai isDark. Luc dau den TAT.
    worldRef.current={sim,time:0,personX:160,personY:300,walkPhase:0,personDir:1,personCarrying:false,personTarget:160,lightLevel:0,isDark:false,fanAngle:0,fanSpeed:0,temp:28,lidAngle:0,doorAngle:0,soil:60,pumpOn:false,drops:[],plantGrowth:50,traffic:'XANH',trafficCars:[{x:100,y:360,dir:1,speed:2,color:'#EF4444'},{x:800,y:360,dir:-1,speed:2,color:'#2563EB'}],buttonPressed:false,pedX:600,pedCrossing:false,carX:120,carY:300,carAng:0,targetCarAng:0,wheelRot:0,broken:false,trail:[{x:120,y:300}],showTrail:true,showRays:true,sensorDist:999,obstacleType:'HOP',lineCarX:120,lineCarY:lineYAt(120),lineCarAng:0,targetLineAng:0,buzzer:false,headlight:false,autoDir:1,autoPause:0,dayNightTimer:0,trafficTimer:0,lineSnapOff:0,turnAnim:0};
    setLog(d.log||[]);
    setStatus('idle'); setCurStep(0); setCurAction('Chưa chạy — bấm Chạy hết'); setLoopCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[project.id, resetKey]);

  const saveDemo=()=>{
    const w=worldRef.current; if(!w) return;
    const nd:DemoState={temp:w.temp,isDark:w.isDark,soil:Math.round(w.soil),personHere:Math.abs(w.personX-520)<200||w.personTarget===520,carX:w.carX,carAng:w.carAng,lidAngle:w.lidAngle,doorAngle:w.doorAngle,pumpOn:w.pumpOn,fanSpeed:w.fanSpeed,traffic:w.traffic,headlight:w.headlight,log};
    setDemo(nd);
  };
  // SENIOR FIX: Nguoi di chuyen TUYET DOI (teleport) thay vi di tu tu — de dieu kien doi ngay lap tuc, be khong bi roi khi thay personX van dang di.
  const togglePerson=()=>{
    const w=worldRef.current; if(!w) return;
    const nextTarget=w.personTarget===520?160:520;
    w.personTarget=nextTarget; w.personX=nextTarget; w.personDir=nextTarget>160?1:-1;
    show(nextTarget===520?'🚶 Người đã vào phòng! Code sẽ tự chạy lại để cập nhật đèn.':'🚶 Người đã đi ra! Code sẽ tự chạy lại.');
    saveDemo();
    autoApply();
  };
  const toggleDark=()=>{
    const w=worldRef.current; if(!w) return;
    w.isDark=!w.isDark;
    // FIX: khong doi lightLevel theo troi — den chi doi theo code batDen/tatDen
    show(w.isDark?'🌙 Đã chuyển sang TRỜI TỐI — code tự chạy lại, đèn sẽ cập nhật ngay.':'☀️ Đã chuyển sang TRỜI SÁNG — code tự chạy lại, đèn phải TẮT.');
    saveDemo();
    autoApply();
  };
  const applyScenario=(sc:any)=>{
    const w=worldRef.current; if(!w) return;
    if(sc.personX!==undefined){ w.personX=sc.personX; w.personTarget=sc.personX; w.personDir=sc.personX>320?1:-1; }
    if(sc.isDark!==undefined) w.isDark=sc.isDark;
    if(sc.temp!==undefined) w.temp=sc.temp;
    if(sc.soil!==undefined) w.soil=sc.soil;
    if(sc.carX!==undefined){ w.carX=sc.carX; w.carY=300; }
    if(sc.lineOff!==undefined){ w.lineCarY=lineYAt(w.lineCarX)+sc.lineOff; }
    if(sc.traffic!==undefined){ w.traffic=sc.traffic; if(sc.traffic==='DO'){ w.buttonPressed=true; w.pedCrossing=true; } }
    show(sc.emoji+' '+sc.label+' — '+sc.desc);
    saveDemo(); autoApply();
  };
  const changeTemp=(v:number)=>{
    const w=worldRef.current; if(!w) return; w.temp=v;
    saveDemo();
    autoApply();
  };
  const changeSoil=(v:number)=>{
    const w=worldRef.current; if(!w) return; w.soil=v;
    saveDemo();
    autoApply();
  };
  const pressPedButton=()=>{
    const w=worldRef.current; if(!w) return;
    w.buttonPressed=true; w.personTarget=520; w.personX=520; w.traffic='DO'; w.pedCrossing=true;
    show('🚶 Đã bấm nút! Đèn chuyển ĐỎ, xe dừng, người qua đường.');
    saveDemo();
    autoApply();
  };

  // Vong lap ve + cap nhat cam bien DUNG don vi
  useEffect(()=>{
    let raf=0; let last=Date.now();
    const loop=()=>{
      const w=worldRef.current; const now=Date.now(); const dt=Math.min(50,now-last); last=now;
      if(w){
        w.time+=dt/1000;
        w.walkPhase+=dt/120;
        // V8 AUTO-WALK: neu KHONG debug, nguoi tu di, den 0cm thi quay lai + lap lai. Nha tu dong: nguoi ra vao + troi sang/toi tu doi.
        if(!isDebugRef.current){
          if(sim==='bin'||sim==='door'||sim==='smart-home'){
            var minX=160; var maxX=sim==='door'?600:700;
            if(typeof w.autoDir==='undefined') w.autoDir=1;
            if(typeof w.autoPause==='undefined') w.autoPause=0;
            if(w.autoPause>0){ w.autoPause-=dt; }
            else{
              w.personX+=(w.autoDir*1.1)*(dt/16);
              w.personDir=w.autoDir;
              if(w.personX>=maxX){ w.personX=maxX; w.autoDir=-1; w.autoPause=1200; }
              if(w.personX<=minX){ w.personX=minX; w.autoDir=1; w.autoPause=800; }
              w.personTarget=w.personX;
            }
            if(sim==='smart-home'){
              w.dayNightTimer=(w.dayNightTimer||0)+dt;
              if(w.dayNightTimer>6000){ w.dayNightTimer=0; w.isDark=!w.isDark; }
            }
          } else if(sim==='fan'){
            if(typeof w.tempDir==='undefined') w.tempDir=1;
            w.temp+=w.tempDir*dt/2500;
            if(w.temp>=35) w.tempDir=-1;
            if(w.temp<=25) w.tempDir=1;
          } else if(sim==='traffic'){
            w.trafficTimer=(w.trafficTimer||0)+dt;
            if(w.trafficTimer>9000 && !w.pedCrossing){ w.trafficTimer=0; w.buttonPressed=true; w.traffic='DO'; w.pedCrossing=true; }
          }
        }
        // V9: Re phai/trai muot - carAng chay dan toi targetCarAng, khong nhay coc 90 do
        if(typeof w.targetCarAng!=='undefined'){
          var diff=w.targetCarAng-w.carAng;
          if(Math.abs(diff)>0.01){ w.carAng+=diff*0.18; }
          else { w.carAng=w.targetCarAng; }
        }
        if(typeof w.targetLineAng!=='undefined'){
          var diffL=w.targetLineAng-w.lineCarAng;
          if(Math.abs(diffL)>0.01){ w.lineCarAng+=diffL*0.18; }
          else { w.lineCarAng=w.targetLineAng; }
        }
        if(w.fanSpeed>0) w.fanAngle+=dt/16*w.fanSpeed;
        // V3: Nguoi teleport nen khong can di tu tu — personX == personTarget ngay
        if(w.pumpOn && w.drops.length<20) w.drops.push({x:520+Math.random()*40,y:180,vy:2+Math.random()*2});
        w.drops=w.drops.map((d:any)=>({...d,y:d.y+d.vy*3})).filter((d:any)=>d.y<380);
        // FIX water: bom chay thi dat uot NHANH hon truoc (dt/150 thay vi dt/900)
        if(w.pumpOn){ w.soil=Math.min(90,w.soil+dt/150); }
        if(!w.pumpOn && sim==='water'){ w.soil=Math.max(5,w.soil-dt/4000); }
        // FIX traffic: xe chay khi XANH, dung khi DO
        if(sim==='traffic'){
          const spd=w.traffic==='XANH'?2.2:w.traffic==='VANG'?0.8:0;
          w.trafficCars.forEach((c:any)=>{ c.x+=c.dir*spd; if(c.x>1200) c.x=-80; if(c.x<-100) c.x=1280; });
          if(w.pedCrossing && w.pedX<700) w.pedX+=dt/18;
          if(w.pedCrossing && w.pedX>=700){ w.pedCrossing=false; w.buttonPressed=false; w.traffic='XANH'; }
        }
        // FIX sensor theo tung sim, don vi cm
        if(sim==='car'){
          // V9: Cam bien theo HUONG xe (cos/sin carAng), khong chi theo X. Vat can o (380,300) va (790,300)
          var distPx=9999;
          var hx=Math.cos(w.carAng); var hy=Math.sin(w.carAng);
          var obstacles=[[380,300],[790,300]];
          for(var oi=0; oi<obstacles.length; oi++){
            var ox=obstacles[oi][0]-w.carX; var oy=obstacles[oi][1]-w.carY;
            var proj=ox*hx+oy*hy;
            var perp=Math.abs(ox*(-hy)+oy*hx);
            if(proj>0 && perp<45 && proj<distPx) distPx=proj-30;
          }
          if(distPx<0) distPx=0;
          const cm=distPx===9999?999:Math.max(0,Math.round(distPx/4));
          w.sensorDist=cm;
          setSensor(cm===999?'Rất xa (999cm)':cm+' cm');
          const hasPerson=w.personX>320&&w.personX<1080;
          const mustOn=hasPerson && w.isDark;
          setLogicCheck(`Cảm biến: ${cm}cm • Nếu <15 thì tránh, nếu không thì Tiến`);
        } else if(sim==='bin'){
          const distPx=Math.abs(w.personX-700);
          const cm=Math.max(0,Math.round(distPx/4));
          w.sensorDist=cm;
          setSensor(cm+' cm (người → thùng)');
          setLogicCheck(`Người cách thùng ${cm}cm → ${cm<15?'Nắp PHẢI MỞ':'Nắp PHẢI ĐÓNG'} • Nắp đang ${w.lidAngle>45?'MỞ ✅':'ĐÓNG'} ${ (cm<15)===(w.lidAngle>45)?'✅ ĐÚNG':'❌ CHƯA KHỚP'}`);
        } else if(sim==='smart-home'){
          const hasPerson=w.personX>320&&w.personX<1080;
          setSensor((hasPerson?'Có người':'Không có người')+(w.isDark?' • Trời tối':' • Trời sáng'));
          const mustOn=hasPerson && w.isDark;
          setLogicCheck(`Có người? ${hasPerson?'CÓ':'KHÔNG'} • Trời tối? ${w.isDark?'TỐI':'SÁNG'} → Đèn PHẢI ${mustOn?'BẬT':'TẮT'} • Đang ${w.headlight?'BẬT':'TẮT'} ${mustOn===!!w.headlight?'✅ ĐÚNG':'❌ CHƯA KHỚP'}`);
        } else if(sim==='door'){
          const near=Math.abs(w.personX-600)<140;
          setSensor(near?'Có người gần cửa':'Không có người');
          setLogicCheck(`Người gần cửa? ${near?'CÓ':'KHÔNG'} → Cửa PHẢI ${near?'MỞ':'ĐÓNG'} • Đang ${w.doorAngle>45?'MỞ':'ĐÓNG'} ${near===(w.doorAngle>45)?'✅ ĐÚNG':'❌ CHƯA KHỚP'}`);
        } else if(sim==='fan'){
          setSensor(w.temp+'°C');
          setLogicCheck(`Nhiệt độ ${w.temp}°C → Quạt PHẢI ${w.temp>30?'NHANH':'CHẬM'} • Đang ${w.fanSpeed===0?'TẮT':w.fanSpeed===1?'CHẬM':w.fanSpeed===3?'NHANH':'VỪA'} ${(w.temp>30)===(w.fanSpeed===3)?'✅ ĐÚNG':'❌ CHƯA KHỚP'}`);
        } else if(sim==='water'){
          setSensor(Math.round(w.soil)+'% ẩm');
          setLogicCheck(`Đất ${Math.round(w.soil)}% → Bơm PHẢI ${w.soil<30?'CHẠY':'TẮT'} • Đang ${w.pumpOn?'CHẠY':'TẮT'} ${(w.soil<30)===!!w.pumpOn?'✅ ĐÚNG':'❌ CHƯA KHỚP'}`);
        } else if(sim==='traffic'){
          setSensor('Đèn: '+w.traffic);
          setLogicCheck(`Đèn ${w.traffic} → Xe ${w.traffic==='XANH'?'ĐI':w.traffic==='VANG'?'CHẬM':'DỪNG'} • Người ${w.pedCrossing?'ĐANG QUA':'ĐANG CHỜ'}`);
        } else if(sim==='line'){
          const ly=lineYAt(w.lineCarX);
          const dist=Math.abs(w.lineCarY-ly);
          w.sensorDist=dist;
          setSensor(dist<30?'Thấy vạch ✅':'Lạc vạch ❌');
          setLogicCheck(`Xe cách vạch ${Math.round(dist)}px → ${dist<30?'PHẢI TIẾN':'PHẢI RẼ tìm vạch'} • Xe đang ở (${Math.round(w.lineCarX)}, ${Math.round(w.lineCarY)})`);
        }
        const ctx=canvasRef.current?.getContext('2d'); if(ctx) drawScene(ctx,w);
      }
      raf=requestAnimationFrame(loop);
    };
    raf=requestAnimationFrame(loop);
    return ()=>cancelAnimationFrame(raf);
  },[project.id, sim, resetKey]);

  const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
  const sensors=()=>{
    const w=worldRef.current;
    return {
      docSieuAm:()=>{
        if(sim==='car'){
          var hx=Math.cos(w.carAng); var hy=Math.sin(w.carAng);
          var best=9999;
          var obs=[[380,300],[790,300]];
          for(var oi2=0; oi2<obs.length; oi2++){
            var ox2=obs[oi2][0]-w.carX; var oy2=obs[oi2][1]-w.carY;
            var proj2=ox2*hx+oy2*hy;
            var perp2=Math.abs(ox2*(-hy)+oy2*hx);
            if(proj2>0 && perp2<45 && proj2<best) best=proj2-30;
          }
          if(best===9999) return 999;
          if(best<0) best=0;
          return Math.max(0,Math.round(best/4));
        }
        if(sim==='bin'){
          return Math.max(0,Math.round(Math.abs(w.personX-700)/4));
        }
        return w.sensorDist;
      },
      coNguoi:()=>{
        if(sim==='smart-home') return w.personX>320&&w.personX<1080;
        if(sim==='door') return Math.abs(w.personX-600)<140;
        if(sim==='bin') return Math.abs(w.personX-700)<160;
        return Math.abs(w.personX-520)<160;
      },
      troiToi:()=>w.isDark,
      nutBam:()=>{ return !!(w.buttonPressed || w.pedCrossing); },
      nhietDo:()=>w.temp,
      doAmDat:()=>w.soil,
      thayVachDen:()=>{
        const ly=lineYAt(w.lineCarX);
        return Math.abs(w.lineCarY-ly)<30;
      },
    };
  };
  // V9: Doi met -> px: 10m=40px, 20m=80px, 50m=200px. Legacy 150 -> 60px (giu sample cu).
  function distFor(arg:number, isLui:boolean){
    if(arg===10||arg===20||arg===50) return isLui? arg*3 : arg*4;
    if(arg===0) return 0;
    return isLui? arg*0.3 : arg*0.4;
  }
  function clampCar(w:any){
    if(w.carX<60) w.carX=60; if(w.carX>1140) w.carX=1140;
    if(w.carY<60) w.carY=60; if(w.carY>540) w.carY=540;
    if(w.lineCarX<60) w.lineCarX=60; if(w.lineCarX>1140) w.lineCarX=1140;
    if(w.lineCarY<60) w.lineCarY=60; if(w.lineCarY>540) w.lineCarY=540;
  }
  async function execNodes(nodes:Node[], depth:number):Promise<boolean>{
    if(depth>6) return true;
    for(const n of nodes){
      if(stopRef.current) return false;
      setCurStep(s=>s+1);
      setCurAction(`Đang chạy: ` + kidLabelForCode(project, n.code||n.name));
      setLog(l=>[`▶ ` + kidLabelForCode(project, n.code||n.name), ...l].slice(0,12));
      if(n.type==='action'){
        const w=worldRef.current;
        const name=n.name||''; const arg=n.arg||150;
        // FIX: Tien/Lui di theo HUONG xe (goc), khong phai luc nao cung di ngang
        if(name==='tien'){
          if(sim==='line'){
            const dist=distFor(arg,false);
            // V9: Sau khi re, 2 buoc dau khong snap vao vach de xe that su re
            if(w.lineSnapOff>0){ w.lineSnapOff-=1; w.lineCarX+=Math.cos(w.lineCarAng)*dist; w.lineCarY+=Math.sin(w.lineCarAng)*dist; }
            else{
              w.lineCarX+=Math.cos(w.lineCarAng)*dist;
              const targetY=lineYAt(w.lineCarX);
              if(Math.abs(w.lineCarY-targetY)<60) w.lineCarY+=(targetY-w.lineCarY)*0.6;
              else w.lineCarY+=Math.sin(w.lineCarAng)*dist;
            }
            clampCar(w);
            w.wheelRot+=1.5;
            if(w.lineCarX>1050){ setStatus('done'); setCurAction('🎉 Thắng rồi! Xe tới đích theo vạch!'); show('🎉 Thắng rồi!'); return false; }
          } else {
            const dist=distFor(arg,false);
            w.carX+=Math.cos(w.carAng)*dist; w.carY+=Math.sin(w.carAng)*dist;
            clampCar(w);
            w.wheelRot+=1.5;
            w.trail.push({x:w.carX,y:w.carY});
            const s=sensors().docSieuAm();
            if(sim==='car' && s<2){ w.broken=true; setStatus('done'); setCurAction('💥 Tông vật cản! Xem gợi ý sửa.'); show('💥 Tông rồi! Cảm biến còn <2cm mà vẫn Tiến. Thêm If <15 để tránh.'); return false; }
            if(sim==='car' && w.carX>950 && w.carY>=240 && w.carY<=360){ setStatus('done'); setCurAction('🎉 Thắng rồi! Xe tới đích!'); show('🎉 Thắng rồi! Xe tới đích!'); return false; }
          }
        }
        if(name==='lui'){
          const dist=distFor(arg,true);
          if(sim==='line'){ w.lineCarX-=Math.cos(w.lineCarAng)*dist; w.lineCarY-=Math.sin(w.lineCarAng)*dist; clampCar(w); }
          else { w.carX-=Math.cos(w.carAng)*dist; w.carY-=Math.sin(w.carAng)*dist; clampCar(w); w.wheelRot-=1.2; w.trail.push({x:w.carX,y:w.carY}); }
        }
        // V9 L2+L3: Re phai/trai = quay 90 do MUOT (target) + neu co so m thi di tiep so m do theo HUONG MOI. Re phai phai ra re phai that.
        if(name==='rePhai'){
          if(typeof w.targetCarAng==='undefined') w.targetCarAng=w.carAng;
          if(typeof w.targetLineAng==='undefined') w.targetLineAng=w.lineCarAng;
          w.targetCarAng+=Math.PI/2; w.targetLineAng+=Math.PI/2; w.lineSnapOff=2;
          if(arg===10||arg===20||arg===50){
            const dist=arg*4;
            if(sim==='line'){ w.lineCarX+=Math.cos(w.targetLineAng)*dist; w.lineCarY+=Math.sin(w.targetLineAng)*dist; clampCar(w); }
            else { w.carX+=Math.cos(w.targetCarAng)*dist; w.carY+=Math.sin(w.targetCarAng)*dist; clampCar(w); w.trail.push({x:w.carX,y:w.carY}); }
          }
          await sleep(400);
        }
        if(name==='reTrai'){
          if(typeof w.targetCarAng==='undefined') w.targetCarAng=w.carAng;
          if(typeof w.targetLineAng==='undefined') w.targetLineAng=w.lineCarAng;
          w.targetCarAng-=Math.PI/2; w.targetLineAng-=Math.PI/2; w.lineSnapOff=2;
          if(arg===10||arg===20||arg===50){
            const dist=arg*4;
            if(sim==='line'){ w.lineCarX+=Math.cos(w.targetLineAng)*dist; w.lineCarY+=Math.sin(w.targetLineAng)*dist; clampCar(w); }
            else { w.carX+=Math.cos(w.targetCarAng)*dist; w.carY+=Math.sin(w.targetCarAng)*dist; clampCar(w); w.trail.push({x:w.carX,y:w.carY}); }
          }
          await sleep(400);
        }
        if(name==='dung'){ }
        if(name==='delay'){ await sleep(arg); }
        // FIX: batDen/tatDen doi headlight + lightLevel DUNG
        if(name==='batDen'){ w.headlight=true; w.lightLevel=1; }
        if(name==='tatDen'){ w.headlight=false; w.lightLevel=0; }
        if(name==='quatNhanh'){ w.fanSpeed=3; }
        if(name==='quatCham'){ w.fanSpeed=1; }
        if(name==='quatDung'){ w.fanSpeed=0; }
        if(name==='batQuat'){ w.fanSpeed=1; }
        if(name==='tatQuat'){ w.fanSpeed=0; }
        // 9.1 Silent: chi cap nhat actuator, khong cho doi, khong re xe, khong sleep dai
        if(name==='keuCoi'){ w.buzzer=true; }
        if(name==='nhapNhayDen'){ w.headlight=true; w.lightLevel=1; }
        if(name==='quay180' || name==='choNguoi'){ /* bo qua - de Chay het xu ly */ }
        if(name==='bomGiay'){ if(sim==='fan'){ w.fanSpeed=2; } else if(sim==='bin'){ w.lidAngle=80; } else if(sim==='door'){ w.doorAngle=90; } else if(sim==='smart-home'){ w.headlight=true; w.lightLevel=1; } else { w.pumpOn=true; } }
        if(name==='moRoiDong'){ if(sim==='door'){ w.doorAngle=90; } else if(sim==='bin'){ w.lidAngle=80; } else if(sim==='water'){ w.pumpOn=true; } else if(sim==='fan'){ w.fanSpeed=1; } else { w.lidAngle=80; w.doorAngle=90; } }
        if(name==='quatGiay'){ w.fanSpeed=2; }
        // 9.1: Ham hay dung - keuCoi(N), nhapNhayDen(N), quay180, choNguoi, bomGiay, moRoiDong, quatGiay
        if(name==='keuCoi'){
          var times = arg>0 ? arg : 1;
          for(var bi=0; bi<times; bi++){ w.buzzer=true; await sleep(220); w.buzzer=false; await sleep(150); }
        }
        if(name==='nhapNhayDen'){
          var blinks = arg>0 ? arg : 3;
          for(var ni=0; ni<blinks; ni++){ w.headlight=true; w.lightLevel=1; await sleep(300); w.headlight=false; w.lightLevel=0; await sleep(300); }
        }
        if(name==='quay180'){
          if(typeof w.targetCarAng==='undefined') w.targetCarAng=w.carAng;
          if(typeof w.targetLineAng==='undefined') w.targetLineAng=w.lineCarAng;
          w.targetCarAng+=Math.PI; w.targetLineAng+=Math.PI; w.lineSnapOff=2;
          await sleep(600);
        }
        if(name==='choNguoi'){
          // Cho toi khi co nguoi, toi da 6 giay (20 x 300ms) de khong treo
          for(var wi=0; wi<20; wi++){ if(sensors().coNguoi()) break; await sleep(300); if(stopRef.current) break; }
        }
        if(name==='bomGiay'){
          var secs = arg>0 ? arg : 5;
          if(sim==='fan'){ w.fanSpeed=2; await sleep(secs*1000); w.fanSpeed=0; }
          else if(sim==='bin'){ w.lidAngle=80; await sleep(secs*1000); w.lidAngle=0; }
          else if(sim==='door'){ w.doorAngle=90; await sleep(secs*1000); w.doorAngle=0; }
          else if(sim==='smart-home'){ w.headlight=true; w.lightLevel=1; await sleep(secs*1000); w.headlight=false; w.lightLevel=0; }
          else { w.pumpOn=true; await sleep(secs*1000); w.pumpOn=false; }
        }
        if(name==='moRoiDong'){
          var secs2 = arg>0 ? arg : 2;
          if(sim==='door'){ w.doorAngle=90; await sleep(secs2*1000); w.doorAngle=0; }
          else if(sim==='bin'){ w.lidAngle=80; await sleep(secs2*1000); w.lidAngle=0; }
          else if(sim==='water'){ w.pumpOn=true; await sleep(secs2*1000); w.pumpOn=false; }
          else if(sim==='fan'){ w.fanSpeed=1; await sleep(secs2*1000); w.fanSpeed=0; }
          else { w.lidAngle=80; w.doorAngle=90; await sleep(secs2*1000); w.lidAngle=0; w.doorAngle=0; }
        }
        if(name==='quatGiay'){
          var secs3 = arg>0 ? arg : 5;
          w.fanSpeed=2; await sleep(secs3*1000); w.fanSpeed=0;
        }
        // FIX: moNap 80 do (truoc la 1 do nen nhin nhu dong), moCua 90 do
        if(name==='moNap'){ w.lidAngle=80; }
        if(name==='dongNap'){ w.lidAngle=0; }
        if(name==='bomNuoc'){ w.pumpOn=true; }
        if(name==='dungBom'){ w.pumpOn=false; }
        if(name==='denXanh'){ w.traffic='XANH'; }
        if(name==='denVang'){ w.traffic='VANG'; }
        if(name==='denDo'){ w.traffic='DO'; }
        if(name==='moCua'){ w.doorAngle=90; }
        if(name==='dongCua'){ w.doorAngle=0; }
        // 9.1: keuCoi da xu ly o tren (keu N lan), khong lam lai o day
        if(['delay','keuCoi','nhapNhayDen','quay180','choNguoi','bomGiay','moRoiDong','quatGiay','rePhai','reTrai'].indexOf(name) < 0) await sleep(500);
        saveDemo();
        continue;
      }
      if(n.type==='if'){
        const s=sensors(); let cond=false;
        const code=n.code||'';
        if(code.includes('coNguoi') && code.includes('troiToi')) cond=s.coNguoi() && s.troiToi();
        else if(code.includes('coNguoi')) cond=s.coNguoi();
        else if(code.includes('troiToi')) cond=s.troiToi();
        else if(code.includes('docSieuAm')) cond=s.docSieuAm() < (n.threshold||15);
        else if(code.includes('nhietDo')) cond=s.nhietDo() > (n.threshold||30);
        else if(code.includes('doAmDat')) cond=s.doAmDat() < (n.threshold||30);
        else if(code.includes('nutBam')) cond=s.nutBam();
        else if(code.includes('thayVachDen')) cond=s.thayVachDen();
        else cond=true;
        const branch=cond? n.then : n.elseBranch;
        if(branch){ const ok=await execNodes(branch,depth+1); if(!ok) return false; }
        continue;
      }
      if(n.type==='while'){
        for(let k=0;k<3;k++){
          setLoopCount(k+1);
          const ok=await execNodes(n.body||[],depth+1); if(!ok) return false;
          if(stopRef.current) return false;
        }
        continue;
      }
      // 9.1: repeat(N) - lap N lan roi thoi
      if(n.type==='repeat'){
        var cnt = n.count || 3;
        for(let k2=0;k2<cnt;k2++){
          setLoopCount(k2+1);
          const ok2=await execNodes(n.body||[],depth+1); if(!ok2) return false;
          if(stopRef.current) return false;
        }
        continue;
      }
    }
    return true;
  }
  // SENIOR FIX: Tu dong chay lai code khi dieu kien doi — de den/quat/bom cap nhat NGAY, khong can bam Chay.
  // Truoc day: headlight chi doi khi bam Chay, nen be doi dieu kien xong thay 'pass ma den van tat' -> tuong la bug.
  // Gio: doi dieu kien -> autoApply() -> chay 1 vong code (khong hien 'Dang chay') -> headlight cap nhat ngay.
  const autoApply=async()=>{
    if(!autoRef.current) return;
    if(!blocks || blocks.length===0) return;
    if(status==='running') return;
    try{
      const parsed=parseBlocksSafe(blocks);
      if(parsed.error) return;
      // Chay 1 vong, khong doi status thanh running/done, khong log dai
      const prevStatus=status;
      await execNodesSilent(parsed.nodes,0);
      saveDemo();
    }catch(e){ /* bo qua, de be bam Chay thu lai */ }
  };
  // V8: tu dong chay lai code moi 600ms khi dang tu di (khong debug) de den/nap/cua cap nhat ngay khi nguoi den 0cm
  useEffect(()=>{
    var t=setInterval(()=>{ if(autoRef.current && !isDebugRef.current) autoApply(); }, 600);
    return ()=>clearInterval(t);
  },[blocks, project.id]);
  // Ban silent cua execNodes: khong setCurStep/setCurAction, chi cap nhat actuator (den/quat/bom/nap/cua...)
  // V9: Silent KHONG bi stopRef chan (autoApply luon chay, khong treo) va KHONG di chuyen xe.
  async function execNodesSilent(nodes:any[], depth:number):Promise<boolean>{
    if(depth>6) return true;
    for(const n of nodes){
      if(n.type==='action'){
        const w=worldRef.current;
        const name=n.name||''; const arg=n.arg||150;
        // V9 FIX TREO: autoApply CHI cap nhat actuator (den/quat/bom/nap/cua). KHONG di chuyen, KHONG re xe. Xe chi di khi be bam Chay het.
        if(name==='tien' || name==='lui' || name==='rePhai' || name==='reTrai' || name==='dung'){ /* bo qua - de Chay het xu ly */ }
        if(name==='batDen'){ w.headlight=true; w.lightLevel=1; }
        if(name==='tatDen'){ w.headlight=false; w.lightLevel=0; }
        if(name==='quatNhanh'){ w.fanSpeed=3; }
        if(name==='quatCham'){ w.fanSpeed=1; }
        if(name==='quatDung'){ w.fanSpeed=0; }
        if(name==='batQuat'){ w.fanSpeed=1; }
        if(name==='tatQuat'){ w.fanSpeed=0; }
        // 9.1 Silent: chi cap nhat actuator, khong cho doi, khong re xe, khong sleep dai
        if(name==='keuCoi'){ w.buzzer=true; }
        if(name==='nhapNhayDen'){ w.headlight=true; w.lightLevel=1; }
        if(name==='quay180' || name==='choNguoi'){ /* bo qua - de Chay het xu ly */ }
        if(name==='bomGiay'){ if(sim==='fan'){ w.fanSpeed=2; } else if(sim==='bin'){ w.lidAngle=80; } else if(sim==='door'){ w.doorAngle=90; } else if(sim==='smart-home'){ w.headlight=true; w.lightLevel=1; } else { w.pumpOn=true; } }
        if(name==='moRoiDong'){ if(sim==='door'){ w.doorAngle=90; } else if(sim==='bin'){ w.lidAngle=80; } else if(sim==='water'){ w.pumpOn=true; } else if(sim==='fan'){ w.fanSpeed=1; } else { w.lidAngle=80; w.doorAngle=90; } }
        if(name==='quatGiay'){ w.fanSpeed=2; }
        // 9.1 Silent: da xu ly ngan o tren, khong sleep dai, khong quay xe
        if(name==='moNap'){ w.lidAngle=80; }
        if(name==='dongNap'){ w.lidAngle=0; }
        if(name==='bomNuoc'){ w.pumpOn=true; }
        if(name==='dungBom'){ w.pumpOn=false; }
        if(name==='denXanh'){ w.traffic='XANH'; }
        if(name==='denVang'){ w.traffic='VANG'; }
        if(name==='denDo'){ w.traffic='DO'; }
        if(name==='moCua'){ w.doorAngle=90; }
        if(name==='dongCua'){ w.doorAngle=0; }
        // 9.1: keuCoi da xu ly o tren (keu N lan), khong lam lai o day
        if(name==='delay'){ await sleep(80); }
        continue;
      }
      if(n.type==='if'){
        const s=sensors(); let cond=false;
        const code=n.code||'';
        if(code.includes('coNguoi') && code.includes('troiToi')) cond=s.coNguoi() && s.troiToi();
        else if(code.includes('coNguoi')) cond=s.coNguoi();
        else if(code.includes('troiToi')) cond=s.troiToi();
        else if(code.includes('docSieuAm')) cond=s.docSieuAm() < (n.threshold||15);
        else if(code.includes('nhietDo')) cond=s.nhietDo() > (n.threshold||30);
        else if(code.includes('doAmDat')) cond=s.doAmDat() < (n.threshold||30);
        else if(code.includes('nutBam')) cond=s.nutBam();
        else if(code.includes('thayVachDen')) cond=s.thayVachDen();
        else cond=true;
        const branch=cond? n.then : n.elseBranch;
        if(branch){ const ok=await execNodesSilent(branch,depth+1); if(!ok) return false; }
        continue;
      }
      if(n.type==='while'){
        // Auto: chi chay 1 vong while de cap nhat actuator, khong chay 3 vong nhu Run
        const ok=await execNodesSilent(n.body||[],depth+1); if(!ok) return false;
        continue;
      }
      if(n.type==='repeat'){
        const ok=await execNodesSilent(n.body||[],depth+1); if(!ok) return false;
        continue;
      }
    }
    return true;
  }
  const runAll=async()=>{
    if(blocks.length===0){ show('⚠️ Chưa có lệnh nào! Sang Màn 2 lấy mẫu đã.'); return; }
    const parsed=parseBlocksSafe(blocks);
    if(parsed.error){ show(parsed.error); return; }
    stopRef.current=false; setStatus('running'); setLog([]); setCurStep(0); setTotalSteps(blocks.length); setLoopCount(0);
    await execNodes(parsed.nodes,0);
    if(!stopRef.current){ setStatus('done'); setCurAction('✅ Chạy xong 1 vòng! Xem bảng kiểm tra logic bên dưới.'); show('✅ Chạy xong 1 vòng! Nhìn sân xem sao.'); }
    saveDemo();
  };
  const stopAll=()=>{ stopRef.current=true; setStatus('stopped'); setCurAction('⏸ Đã dừng'); show('⏸ Đã dừng'); };
  const resetWorld=()=>{
    const w=worldRef.current; if(!w) return;
    stopRef.current=false; w.carX=120; w.carY=300; w.carAng=0; w.targetCarAng=0; w.lineCarX=120; w.lineCarY=lineYAt(120); w.lineCarAng=0; w.targetLineAng=0; w.lineSnapOff=0; w.autoDir=1; w.autoPause=0; w.dayNightTimer=0; w.trafficTimer=0; w.personX=160; w.personTarget=160; w.lidAngle=0; w.doorAngle=0; w.pumpOn=false; w.fanSpeed=0; w.traffic='XANH'; w.headlight=false; w.lightLevel=0; w.soil=60; w.temp=28; w.isDark=false; w.broken=false; w.trail=[{x:120,y:300}];
    setStatus('idle'); setLog([]); setCurStep(0); setCurAction('Chưa chạy — bấm Chạy hết'); setLoopCount(0);
    saveDemo(); show('🔄 Đã đặt lại sân (giữ nguyên dây + lệnh)');
  };
  const progress=totalSteps>0?Math.min(100,Math.round(curStep/totalSteps*100)):0;
  const w=worldRef.current;

  return <div style={{maxWidth:1680,margin:'0 auto',padding:16}}>
    <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center',background:'#fff',borderRadius:20,padding:'16px 20px',border:'3px solid '+project.color}}>
      <button onClick={onBackToCode} style={{padding:'14px 18px',borderRadius:14,border:'2px solid #E2E8F0',background:'#fff',fontWeight:800,fontSize:16,cursor:'pointer'}}>← Về Màn 2</button>
      <div style={{flex:1,minWidth:280}}><b style={{fontSize:22}}>{project.emoji} Màn 3: Chạy thử — {project.title}</b>
        <div style={{marginTop:6}}><button onClick={()=>{ setAutoMode(!autoMode); show(!autoMode?'✅ Đã bật tự động.':'⏸ Đã tắt tự động.'); }} style={{padding:'10px 14px',borderRadius:999,border:0,background:autoMode?'#22C55E':'#E2E8F0',color:autoMode?'#fff':'#0F172A',fontWeight:800,fontSize:15,cursor:'pointer'}}>{autoMode?'🟢 Tự động chạy: BẬT — đổi điều kiện là đèn tự đổi ngay':'⚪ Tự động chạy: TẮT — bấm Chạy để đổi'}</button><span style={{fontSize:14,color:'#475569',marginLeft:8}}>V3 fix: pass điều kiện mà đèn vẫn tắt là vì trước đây phải bấm Chạy — giờ tự chạy rồi.</span></div><div style={{fontSize:15,color:'#475569'}}>Cảm biến: <b>{sensor}</b> • Trạng thái: <b>{status==='running'?'▶ Đang chạy':status==='done'?'✅ Xong':status==='stopped'?'⏸ Đã dừng':'⏳ Chờ'}</b> • Vòng lặp: {loopCount}</div></div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <button onClick={runAll} disabled={status==='running'} style={{padding:'20px 28px',borderRadius:16,border:0,background:status==='running'?'#CBD5E1':'#22C55E',color:'#fff',fontWeight:800,fontSize:17,cursor:'pointer'}}>▶ Chạy hết</button>
        <button onClick={stopAll} style={{padding:'20px 28px',borderRadius:16,border:'2px solid #E2E8F0',background:'#fff',fontWeight:800,fontSize:17,cursor:'pointer'}}>⏸ Dừng</button>
        <button onClick={resetWorld} style={{padding:'20px 28px',borderRadius:16,border:'2px solid #E2E8F0',background:'#fff',fontWeight:800,fontSize:17,cursor:'pointer'}}>🔄 Chơi lại (giữ code)</button>
        <button onClick={onRestart} style={{padding:'20px 28px',borderRadius:16,border:0,background:'#EF4444',color:'#fff',fontWeight:800,fontSize:17,cursor:'pointer'}}>🗑 Chơi lại</button>
      </div>
    </div>

    <div style={{background:'#0F172A',color:'#fff',borderRadius:16,padding:'16px 20px',marginTop:12}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8}}><b style={{fontSize:19}}>📊 Đang chạy: {curAction}</b><span style={{fontSize:16,fontWeight:800}}>Bước {Math.min(curStep,totalSteps)} / {totalSteps} • {progress}%</span></div>
      <div style={{height:20,background:'#334155',borderRadius:999,overflow:'hidden',marginTop:10}}><div style={{height:'100%',background:progress>=100?'#22C55E':'#F59E0B',width:progress+'%',transition:'width .3s'}} /></div>
      <div style={{fontSize:14,color:'#CBD5E1',marginTop:8}}>💡 Bấm Chạy hết để xe chạy. Bấm Dừng để dừng.</div>
    </div>

    {/* BANG KIEM TRA LOGIC — cho be 8 tuoi thay DIEU KIEN -> KET QUA */}
    <div style={{background:'#FEF3C7',border:'3px solid #F59E0B',borderRadius:16,padding:'16px 20px',marginTop:12}}>
      <b style={{fontSize:19}}>🔍 Bé kiểm tra:</b>
      <div style={{fontSize:20,marginTop:6,lineHeight:1.7}}>{logicCheck || 'Bấm Chạy hết để xem.'}</div>
      <div style={{fontSize:14,color:'#92400E',marginTop:6}}>✅ = Đúng rồi • ❌ = Chưa đúng, đổi điều kiện là tự sửa.</div>
    </div>

    <div style={{background:'#fff',borderRadius:20,padding:'16px 20px',border:'3px solid #E2E8F0',marginTop:12}}>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
        <b style={{fontSize:20}}>🎮 Chế độ:</b>
        <button onClick={()=>{ setIsDebug(false); show('🚶 Đã bật Tự đi — người tự đi, đến 0cm thì quay lại, lặp lại.'); }} style={{padding:'14px 18px',borderRadius:999,border:0,background:!isDebug?'#22C55E':'#F1F5F9',color:!isDebug?'#fff':'#0F172A',fontWeight:800,fontSize:18,cursor:'pointer'}}>🚶 Tự đi (bình thường)</button>
        <button onClick={()=>{ setIsDebug(true); show('🧪 Đã bật Debug — người dừng lại, bé bấm từng tình huống ở dưới để kiểm tra.'); }} style={{padding:'14px 18px',borderRadius:999,border:0,background:isDebug?'#F59E0B':'#F1F5F9',color:isDebug?'#fff':'#0F172A',fontWeight:800,fontSize:18,cursor:'pointer'}}>🧪 Debug — tự chỉnh từng case</button>
        <span style={{fontSize:16,color:'#475569'}}>{!isDebug?'Người đang tự đi • Nhà: ra/vào + sáng/tối tự đổi • Thùng/Cửa: đến 0cm thì lặp lại':'Debug: người dừng, bé bấm 1 tình huống để kiểm tra'}</span>
      </div>
      {!isDebug && <div style={{marginTop:12,background:'#ECFDF5',borderRadius:14,padding:'12px 14px',fontSize:17,lineHeight:1.6}}>▶ Đang tự chạy — bé chỉ cần nhìn sân + bảng Bé kiểm tra ở trên. Muốn thử 1 case cố định, bấm <b>Debug</b> ở trên.</div>}
      {isDebug && <div style={{marginTop:12}}>
        <b style={{fontSize:19}}>🧪 Tình huống — sinh từ code của bé (đổi ngưỡng là nút đổi theo):</b>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:10}}>
          {scenariosFor(blocks, sim).map((sc:any)=>{
            return <button key={sc.id} onClick={()=>applyScenario(sc)} style={{padding:'16px 18px',borderRadius:16,border:'3px solid #E2E8F0',background:'#fff',fontWeight:800,fontSize:18,cursor:'pointer'}}>{sc.emoji} {sc.label}<br /><span style={{fontSize:15,fontWeight:700,color:'#475569'}}>{sc.desc}</span></button>;
          })}
        </div>
        <div style={{fontSize:15,color:'#475569',marginTop:8}}>Ví dụ: nếu bé đổi <b>If siêu âm &lt; 15</b> thành <b>&lt; 20</b> thì nút Gần/Xa tự đổi thành 15cm / 50cm. Không còn nút cố định.</div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:12}}>
          <button onClick={togglePerson} style={{padding:'14px 16px',borderRadius:14,border:'2px solid #E2E8F0',background:'#fff',fontWeight:800,fontSize:16,cursor:'pointer'}}>🚶 Đổi người vào/ra (thủ công)</button>
          <button onClick={toggleDark} style={{padding:'14px 16px',borderRadius:14,border:'2px solid #E2E8F0',background:'#fff',fontWeight:800,fontSize:16,cursor:'pointer'}}>{w?.isDark?'🌙 Trời tối — bấm để trời sáng':'☀️ Trời sáng — bấm để trời tối'}</button>
          {(sim==='fan') && <span style={{fontSize:16}}>🌡️ Kéo nhiệt độ: <input type="range" min={20} max={40} value={w?.temp||28} onChange={e=>changeTemp(parseInt(e.target.value))} style={{width:180,height:10}} /> {w?.temp||28}°C</span>}
          {(sim==='water') && <span style={{fontSize:16}}>🌱 Kéo đất: <input type="range" min={5} max={90} value={Math.round(w?.soil||60)} onChange={e=>changeSoil(parseInt(e.target.value))} style={{width:180,height:10}} /> {Math.round(w?.soil||60)}%</span>}
          {(sim==='traffic') && <button onClick={pressPedButton} style={{padding:'14px 16px',borderRadius:14,border:0,background:'#F59E0B',color:'#fff',fontWeight:800,fontSize:16,cursor:'pointer'}}>🚶 Bấm nút qua đường</button>}
        </div>
      </div>}
      {(!isDebug && (sim==='car'||sim==='line')) && <div style={{marginTop:12,background:'#EFF6FF',borderRadius:14,padding:'12px 14px',fontSize:17}}>🚗 Xe tự chạy theo code. Bấm <b>Chạy hết</b> rồi nhìn cảm biến trên sân.</div>}
    </div>

    <div style={{marginTop:12,borderRadius:24,overflow:'hidden',border:'4px solid #E2E8F0',background:'#fff'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 18px',background:'#F8FAFC',borderBottom:'2px solid #E2E8F0'}}>
        <b style={{fontSize:18}}>🎬 Sân chạy — to cho bé nhìn rõ</b>
        <div style={{display:'flex',gap:8,alignItems:'center'}}><span style={{fontSize:15}}>To hơn:</span>{[1,1.3,1.6].map(z=><button key={z} onClick={()=>setZoom(z)} style={{padding:'10px 14px',borderRadius:999,border:0,background:zoom===z?'#2563EB':'#F1F5F9',color:zoom===z?'#fff':'#0F172A',fontWeight:800,cursor:'pointer'}}>{z}x</button>)}</div>
      </div>
      <div style={{overflow:'auto',background:'#E2E8F0'}}>
        <canvas ref={canvasRef} width={1200} height={600} style={{width:zoom===1?'100%':(1200*zoom)+'px',height:'auto',minHeight:620,display:'block',maxWidth:'none'}} />
      </div>
    </div>

    <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:12,marginTop:12}}>
      <div style={{background:'#fff',borderRadius:16,padding:18}}><b style={{fontSize:22}}>📝 Lệnh đang chạy:</b><div style={{fontFamily:'monospace',fontSize:20,lineHeight:1.9,marginTop:8}}>{blocks.map((b:string,i:number)=><div key={i} style={{background:i===curStep-1?'#FEF3C7':'transparent',padding:'4px 10px',borderRadius:10}}>{i+1}. {kidLabelForCode(project, b)} {i===curStep-1?'◀ ĐANG CHẠY':''}</div>)}{blocks.length===0 && 'Chưa có Block — sang Màn 2 nạp code mẫu.'}</div></div>
      <div style={{background:'#0F172A',color:'#E2E8F0',borderRadius:16,padding:18}}><b style={{fontSize:22}}>📟 Bé vừa làm:</b><div style={{fontSize:18,lineHeight:1.8,marginTop:8}}>{log.map((l,i)=><div key={i}>{l}</div>)}{log.length===0 && 'Bấm Chạy hết để xem bé vừa làm gì.'}</div><div style={{marginTop:12,fontSize:14}}>Trạng thái: <b>{status}</b> • {project.win}</div></div>
    </div>
  </div>
}