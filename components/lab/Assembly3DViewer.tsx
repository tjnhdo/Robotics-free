// @ts-nocheck
'use client';
import {useState, useRef, useEffect} from 'react';

// V4: Anh noi 3D — dong bo cho ca 8 project.
// Dung dung do be da lap (placed) + day be da noi (wires) de dung mo hinh 3D.
// Be keo de xoay, lan chuot / nut +/- de zoom, bam vao linh kien de xem ten + day noi.
export default function Assembly3DViewer(props:any){
  const {project,slots,placedMap,comps,required,wires,catMap,wireColor,compOfPin,labelOfPin,pinId,assembledImg,assembledCaption}=props;
  const [rotX,setRotX]=useState(56);
  const [rotZ,setRotZ]=useState(-18);
  const [zoom,setZoom]=useState(1);
  const [auto,setAuto]=useState(false);
  const [mode,setMode]=useState('3d');
  const [selKey,setSelKey]=useState<any>(null);
  const [hoverWire,setHoverWire]=useState<any>(null);
  const dragRef=useRef<any>(null);
  const [dragging,setDragging]=useState(false);

  useEffect(()=>{
    if(!auto) return;
    const t=setInterval(()=> setRotZ(z=>z+0.7), 50);
    return ()=>clearInterval(t);
  },[auto]);

  // Vi tri 3D cho moi o — dong bo cho ca 8 project: 3 cot, tu trai sang phai, tren xuong duoi
  const posForSlot=(idx:number)=>{
    const col=idx%3, row=Math.floor(idx/3);
    return {x: 22+col*242, y: 22+row*178, cx: 22+col*242+105, cy: 22+row*178+72};
  };
  const rows=Math.ceil(slots.length/3);
  const boardW=770, boardH=rows*178+44;

  // Tim slot index cua 1 pin -> de ve day noi giua 2 linh kien
  const slotIdxForPin=(pin:string)=>{
    const c=compOfPin(pin, comps); if(!c) return -1;
    // Tim slot co compId == c.id
    const idx=slots.findIndex((s:any)=> s.compId===c.id);
    return idx;
  };
  const colorName=(col:string)=> col==='#EF4444'?'ĐỎ':col==='#111827'?'ĐEN':col==='#F59E0B'?'VÀNG':col==='#2563EB'?'XANH DƯƠNG':'XANH';
  const selComp = selKey ? slots.find((s:any)=>s.key===selKey) : null;
  const selCat = selComp && placedMap[selComp.key] ? catMap[placedMap[selComp.key]] : null;
  const wiresForSel = selComp ? required.filter(([a,b]: any)=>{
    const ca=compOfPin(a, comps), cb=compOfPin(b, comps);
    return ca?.id===selComp.compId || cb?.id===selComp.compId;
  }) : [];

  const onPointerDown=(e:any)=>{
    setDragging(true); dragRef.current={x:e.clientX, y:e.clientY, rx:rotX, rz:rotZ};
    (e.target as any).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove=(e:any)=>{
    if(!dragRef.current) return;
    const dx=e.clientX-dragRef.current.x, dy=e.clientY-dragRef.current.y;
    setRotZ(dragRef.current.rz + dx*0.45);
    setRotX(Math.max(12, Math.min(82, dragRef.current.rx - dy*0.35)));
  };
  const onPointerUp=()=>{ dragRef.current=null; setDragging(false); };

  const reset=()=>{ setRotX(56); setRotZ(-18); setZoom(1); setAuto(false); setSelKey(null); };

  return <div>
    {/* Dieu khien — to cho be 8 tuoi */}
    <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',background:'#0F172A',color:'#fff',borderRadius:16,padding:'14px 16px'}}>
      <div style={{display:'flex',gap:6}}>
        <button onClick={()=>setMode('3d')} style={{padding:'12px 16px',borderRadius:999,border:0,background:mode==='3d'?'#22C55E':'#334155',color:'#fff',fontWeight:800,fontSize:16,cursor:'pointer'}}>🧊 3D Nổi — đồ của bé</button>
        <button onClick={()=>setMode('photo')} style={{padding:'12px 16px',borderRadius:999,border:0,background:mode==='photo'?'#22C55E':'#334155',color:'#fff',fontWeight:800,fontSize:16,cursor:'pointer'}}>📸 Ảnh thật — mẫu ngoài đời</button>
      </div>
      <div style={{display:'flex',gap:6,alignItems:'center',marginLeft:6}}>
        <button onClick={()=>setZoom(z=>Math.min(2, +(z+0.2).toFixed(2)))} style={{width:44,height:44,borderRadius:99,border:0,background:'#fff',fontWeight:800,fontSize:20,cursor:'pointer'}}>＋</button>
        <span style={{fontSize:15,fontWeight:800,minWidth:52,textAlign:'center'}}>Zoom {Math.round(zoom*100)}%</span>
        <button onClick={()=>setZoom(z=>Math.max(0.6, +(z-0.2).toFixed(2)))} style={{width:44,height:44,borderRadius:99,border:0,background:'#fff',fontWeight:800,fontSize:20,cursor:'pointer'}}>－</button>
        <input type="range" min={0.6} max={2} step={0.05} value={zoom} onChange={(e: any)=>setZoom(parseFloat(e.target.value))} style={{width:110}} />
      </div>
      <div style={{display:'flex',gap:6}}>
        <button onClick={()=>{setRotX(0); setRotZ(0);}} style={{padding:'12px 14px',borderRadius:999,border:0,background:'#334155',color:'#fff',fontWeight:800,fontSize:14,cursor:'pointer'}}>⬆ Nhìn từ trên</button>
        <button onClick={()=>{setRotX(56); setRotZ(-18);}} style={{padding:'12px 14px',borderRadius:999,border:0,background:'#334155',color:'#fff',fontWeight:800,fontSize:14,cursor:'pointer'}}>🧊 Góc 3D</button>
        <button onClick={()=>{setRotX(78); setRotZ(0);}} style={{padding:'12px 14px',borderRadius:999,border:0,background:'#334155',color:'#fff',fontWeight:800,fontSize:14,cursor:'pointer'}}>👀 Nhìn ngang</button>
        <button onClick={()=>setAuto(!auto)} style={{padding:'12px 14px',borderRadius:999,border:0,background:auto?'#F59E0B':'#334155',color:'#fff',fontWeight:800,fontSize:14,cursor:'pointer'}}>{auto?'⏸ Dừng tự xoay':'🔄 Tự xoay'}</button>
        <button onClick={reset} style={{padding:'12px 14px',borderRadius:999,border:0,background:'#fff',color:'#0F172A',fontWeight:800,fontSize:14,cursor:'pointer'}}>↩ Đặt lại</button>
      </div>
    </div>
    <div style={{fontSize:15,color:'#475569',marginTop:8,lineHeight:1.6}}>🖐️ <b>Kéo để xoay tròn</b> • Lăn chuột / nút <b>＋ －</b> để <b>zoom</b> • <b>Bấm vào 1 linh kiện</b> để xem nó nối dây nào • Bấm <b>🔄 Tự xoay</b> để mô hình tự quay cho bé coi tổng thể.</div>

    {/* Khung 3D — perspective + board xoay */}
    <div style={{marginTop:12,background:'linear-gradient(180deg,#E2E8F0 0%,#CBD5E1 100%)',borderRadius:24,padding:20,overflow:'hidden'}}>
      <div style={{perspective:'1100px',overflow:'auto',padding:10}}>
        <div
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}
          onWheel={(e: any)=>{ e.preventDefault(); setZoom(z=>Math.max(0.6, Math.min(2, +(z - Math.sign(e.deltaY)*0.08).toFixed(2)))); }}
          style={{width:boardW, maxWidth:'100%', margin:'0 auto', transform:`rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${zoom})`, transformStyle:'preserve-3d', transition: dragging?'none':'transform .15s', cursor: dragging?'grabbing':'grab', position:'relative', touchAction:'none'}}
        >
          {mode==='3d' ? (
            <div style={{width:boardW, height:boardH, background:'linear-gradient(180deg,#F8FAFC 0%,#E2E8F0 100%)', borderRadius:20, border:'4px solid #94A3B8', position:'relative', boxShadow:'0 24px 48px rgba(0,0,0,.35)', transformStyle:'preserve-3d'}}>
              {/* 4 oc */}
              <div style={{position:'absolute',top:10,left:10,width:16,height:16,borderRadius:99,background:'#64748B',border:'2px solid #475569'}} />
              <div style={{position:'absolute',top:10,right:10,width:16,height:16,borderRadius:99,background:'#64748B',border:'2px solid #475569'}} />
              <div style={{position:'absolute',bottom:10,left:10,width:16,height:16,borderRadius:99,background:'#64748B',border:'2px solid #475569'}} />
              <div style={{position:'absolute',bottom:10,right:10,width:16,height:16,borderRadius:99,background:'#64748B',border:'2px solid #475569'}} />
              <div style={{position:'absolute',top:10,left:'50%',transform:'translateX(-50%)',background:'rgba(255,255,255,.9)',padding:'6px 12px',borderRadius:999,fontSize:13,fontWeight:800}}>🧊 Tấm mica — {project.title} • Kéo để xoay</div>
              {/* Day noi — ve trong mat phang board, xoay theo board */}
              <svg width={boardW} height={boardH} style={{position:'absolute',inset:0,pointerEvents:'none', overflow:'visible'}}>
                {required.map(([a,b]: any,i: any)=>{
                  const ia=slotIdxForPin(a), ib=slotIdxForPin(b);
                  if(ia<0||ib<0) return null;
                  const pa=posForSlot(ia), pb=posForSlot(ib);
                  const isWired=wires.some((w: any)=>(w[0]===a&&w[1]===b)||(w[0]===b&&w[1]===a));
                  const col=wireColor(a,b);
                  const mx=(pa.cx+pb.cx)/2, my=Math.min(pa.cy,pb.cy)-46;
                  const isHover=hoverWire===i;
                  const dim=hoverWire!==null && hoverWire!==i;
                  return <g key={i} opacity={dim?0.25:1}>
                    <path d={`M ${pa.cx} ${pa.cy} Q ${mx} ${my} ${pb.cx} ${pb.cy}`} stroke={col} strokeWidth={isHover?9:6} fill="none" strokeLinecap="round" strokeDasharray={isWired?'none':'7 6'} />
                    <circle cx={pa.cx} cy={pa.cy} r={isHover?10:7} fill={col} stroke="#fff" strokeWidth={2} />
                    <circle cx={pb.cx} cy={pb.cy} r={isHover?10:7} fill={col} stroke="#fff" strokeWidth={2} />
                    {isHover && <text x={mx} y={my-8} textAnchor="middle" fontSize={13} fontWeight={800} fill="#0F172A" style={{paintOrder:'stroke', stroke:'#fff', strokeWidth:4}}>{compOfPin(a,comps)?.name} {labelOfPin(a,comps)} → {compOfPin(b,comps)?.name} {labelOfPin(b,comps)}</text>}
                  </g>
                })}
              </svg>
              {/* Linh kien noi — translateZ de noi len khoi board */}
              {slots.map((s:any, idx:number)=>{
                const pid=placedMap[s.key];
                const comp=pid?catMap[pid]:null;
                const pos=posForSlot(idx);
                const isSel=selKey===s.key;
                return <div key={s.key} onClick={(e: any)=>{ e.stopPropagation(); setSelKey(isSel?null:s.key); }} style={{position:'absolute', left:pos.x, top:pos.y, width:210, height:150, background: comp? (isSel?'#FEF3C7':'#fff') : '#F1F5F9', border: comp? (isSel?'4px solid #F59E0B':'3px solid #E2E8F0') : '3px dashed #CBD5E1', borderRadius:16, overflow:'hidden', cursor:'pointer', transform:`translateZ(${comp?18:4}px)`, boxShadow: comp?'0 12px 24px rgba(0,0,0,.28)':'none', transition:'transform .15s'}}>
                  {comp ? <>
                    <img src={comp.image} alt={comp.name} style={{width:'100%',height:88,objectFit:'cover',display:'block'}} />
                    <div style={{padding:'8px 10px'}}><b style={{fontSize:14,lineHeight:1.2,display:'block'}}>{comp.emoji} {comp.name}</b><div style={{fontSize:11,color:'#475569'}}>{s.label} • Bấm để xem dây</div></div>
                    {isSel && <div style={{position:'absolute',top:6,right:6,background:'#F59E0B',color:'#fff',fontSize:11,fontWeight:800,padding:'4px 8px',borderRadius:999}}>● ĐANG CHỌN</div>}
                  </> : <>
                    <div style={{height:88,display:'grid',placeItems:'center',fontSize:32,opacity:.35}}>＋</div>
                    <div style={{padding:'8px 10px',textAlign:'center'}}><b style={{fontSize:13}}>Ô trống: {s.label}</b><div style={{fontSize:11,color:'#64748B'}}>Chưa lắp — về Bước 1 lắp đi</div></div>
                  </>}
                </div>
              })}
            </div>
          ) : (
            <div style={{width:boardW, height:boardH+60, background:'#fff', borderRadius:20, border:'4px solid #94A3B8', overflow:'hidden', position:'relative', boxShadow:'0 24px 48px rgba(0,0,0,.35)', transformStyle:'preserve-3d'}}>
              <img src={assembledImg} alt={'Mẫu '+project.title} style={{width:'100%',height:boardH+10,objectFit:'cover',display:'block', transform:'translateZ(10px)'}} />
              <div style={{position:'absolute',left:12,bottom:12,right:12,background:'rgba(255,255,255,.95)',borderRadius:12,padding:'10px 12px',fontSize:14,lineHeight:1.5}}><b>📸 Ảnh thật — {project.title}</b><div style={{color:'#475569'}}>{assembledCaption}</div><div style={{fontSize:12,color:'#64748B'}}>Kéo để xoay ảnh 3D, zoom để coi gần dây nối.</div></div>
            </div>
          )}
        </div>
      </div>
      {selComp && <div style={{marginTop:12,background:'#fff',borderRadius:16,padding:16,border:'3px solid #F59E0B'}}>
        <div style={{display:'flex',gap:12,alignItems:'center'}}>
          {selCat && <img src={selCat.image} alt={selCat.name} style={{width:96,height:72,objectFit:'cover',borderRadius:12}} />}
          <div style={{flex:1}}><b style={{fontSize:19}}>{selCat?.emoji} {selCat?.name} — {selComp.label}</b><div style={{fontSize:14,color:'#475569',marginTop:2}}>💡 {selComp.hint}</div></div>
          <button onClick={()=>setSelKey(null)} style={{border:0,background:'#F1F5F9',width:40,height:40,borderRadius:99,fontSize:18,cursor:'pointer'}}>✕</button>
        </div>
        <div style={{marginTop:12}}><b style={{fontSize:16}}>🔌 Dây nối của linh kiện này ({wiresForSel.length}):</b>
          <div style={{display:'flex',flexWrap:'wrap',gap:6,marginTop:8}}>
            {wiresForSel.map(([a,b]: any,i: any)=>{
              const ok=wires.some((w: any)=>(w[0]===a&&w[1]===b)||(w[0]===b&&w[1]===a));
              const col=wireColor(a,b);
              return <span key={i} onMouseEnter={()=>setHoverWire(required.findIndex(([x,y]: any)=> (x===a&&y===b)||(x===b&&y===a)))} onMouseLeave={()=>setHoverWire(null)} style={{background:ok?'#DCFCE7':'#FEF3C7',border:'2px solid #E2E8F0',borderRadius:999,padding:'8px 12px',fontSize:14,fontWeight:700,cursor:'pointer',display:'inline-flex',alignItems:'center',gap:6}}><span style={{width:14,height:14,borderRadius:99,background:col,border:'1px solid #CBD5E1'}} />{compOfPin(a,comps)?.name} {labelOfPin(a,comps)} → {compOfPin(b,comps)?.name} {labelOfPin(b,comps)} {ok?'✅':'⏳'} <span style={{color:'#475569'}}>({colorName(col)})</span></span>
            })}
            {wiresForSel.length===0 && <span style={{fontSize:14,color:'#475569'}}>Linh kiện này không cần nối dây (khung / hộp).</span>}
          </div>
          <div style={{fontSize:13,color:'#475569',marginTop:8}}>Di chuột lên 1 dây → dây đó sáng lên trong mô hình 3D.</div>
        </div>
      </div>}
      {/* Chu thich day — dong bo cho ca 8 project */}
      <div style={{marginTop:12,background:'#fff',borderRadius:16,padding:14,border:'2px solid #E2E8F0'}}>
        <b style={{fontSize:16}}>🎨 Chú thích dây (giống nhau cho cả 8 project):</b>
        <div style={{display:'flex',flexWrap:'wrap',gap:6,marginTop:8}}>
          {required.map(([a,b]: any,i: any)=>{
            const ok=wires.some((w: any)=>(w[0]===a&&w[1]===b)||(w[0]===b&&w[1]===a));
            const col=wireColor(a,b);
            return <span key={i} onMouseEnter={()=>setHoverWire(i)} onMouseLeave={()=>setHoverWire(null)} style={{background:hoverWire===i?'#FEF3C7':'#F8FAFC',border:'2px solid #E2E8F0',borderRadius:999,padding:'8px 12px',fontSize:14,fontWeight:700,cursor:'pointer',display:'inline-flex',alignItems:'center',gap:6}}><span style={{width:14,height:14,borderRadius:99,background:col,border:'1px solid #CBD5E1'}} />{compOfPin(a,comps)?.name} {labelOfPin(a,comps)} → {compOfPin(b,comps)?.name} {labelOfPin(b,comps)} {ok?'✅':'⏳'}</span>
          })}
        </div>
        <div style={{fontSize:13,color:'#475569',marginTop:8}}>Nét <b>liền</b> = đã nối, nét <b>đứt</b> = chưa nối. 2 đầu cùng màu là 1 sợi dây.</div>
      </div>
    </div>
  </div>
}
