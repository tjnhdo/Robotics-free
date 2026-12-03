// @ts-nocheck
'use client';
import {useState, useMemo} from 'react';
import Workbench from '@/components/lab/Workbench';
import CodePad from '@/components/lab/CodePad';
import Track from '@/components/lab/Track';
import ProjectInfo from '@/components/lab/ProjectInfo';
import projects from '@/data/projects.json';

function shortTitle(p: any) {
  if (p.id === 'xe-tranh-vat-can') return 'Xe Tránh Vật Cản';
  if (p.id === 'nha-tu-dong') return 'Nhà Tự Động';
  if (p.id === 'quat-tu-dong') return 'Quạt Tự Động';
  if (p.id === 'thung-rac') return 'Thùng Rác Tự Mở';
  if (p.id === 'do-duong') return 'Xe Dò Đường';
  if (p.id === 'tuoi-cay') return 'Tưới Cây';
  if (p.id === 'den-giao-thong') return 'Đèn Giao Thông';
  if (p.id === 'cua-tu-dong') return 'Cửa Tự Động';
  return p.title;
}
function kidSub(p: any) {
  if (p.id === 'xe-tranh-vat-can') return 'Xe tự tránh hộp';
  if (p.id === 'nha-tu-dong') return 'Đèn tự bật';
  if (p.id === 'quat-tu-dong') return 'Quạt tự quay';
  if (p.id === 'thung-rac') return 'Thùng tự mở nắp';
  if (p.id === 'do-duong') return 'Xe đi theo vạch đen';
  if (p.id === 'tuoi-cay') return 'Tự tưới cây';
  if (p.id === 'den-giao-thong') return 'Đèn đỏ, vàng, xanh';
  if (p.id === 'cua-tu-dong') return 'Cửa tự mở';
  return '';
}

export default function LabPage() {
  var projectIdState = useState('xe-tranh-vat-can');
  var projectId = projectIdState[0];
  var setProjectId = projectIdState[1];
  var stepByProjectState = useState({'xe-tranh-vat-can': 1});
  var stepByProject = stepByProjectState[0];
  var setStepByProject = stepByProjectState[1];
  var wiresByProjectState = useState({});
  var wiresByProject = wiresByProjectState[0];
  var setWiresByProject = wiresByProjectState[1];
  var blocksByProjectState = useState({});
  var blocksByProject = blocksByProjectState[0];
  var setBlocksByProject = blocksByProjectState[1];
  var demoByProjectState = useState({});
  var demoByProject = demoByProjectState[0];
  var setDemoByProject = demoByProjectState[1];
  var placedByProjectState = useState({});
  var placedByProject = placedByProjectState[0];
  var setPlacedByProject = placedByProjectState[1];
  var resetKeyByProjectState = useState({});
  var resetKeyByProject = resetKeyByProjectState[0];
  var setResetKeyByProject = resetKeyByProjectState[1];
  var toastState = useState('');
  var toast = toastState[0];
  var confirmRestartState = useState(false);
  var confirmRestart = confirmRestartState[0];
  var setConfirmRestart = confirmRestartState[1];
  var setToast = toastState[1];
  var project = useMemo(function() {
    var arr = projects;
    for (var i = 0; i < arr.length; i++) { if (arr[i].id === projectId) return arr[i]; }
    return arr[0];
  }, [projectId]);
  var step = stepByProject[projectId] || 1;
  var wires = wiresByProject[projectId] || [];
  var blocks = blocksByProject[projectId] || [];
  var demo = demoByProject[projectId] || {temp: 28, isDark: false, soil: 60, personHere: false, carX: 120, carAng: 0, lidAngle: 0, doorAngle: 0, pumpOn: false, fanSpeed: 0, traffic: 'XANH', headlight: false, log: []};
  var placed = placedByProject[projectId] || {};
  var resetKey = resetKeyByProject[projectId] || 0;
  function show(m: any) { setToast(m); setTimeout(function() { setToast(''); }, 3500); }
  function setStep(n: any) { var np = {}; for (var k in stepByProject) np[k] = stepByProject[k]; np[projectId] = n; setStepByProject(np); }
  function setWires(w: any) { var np = {}; for (var k in wiresByProject) np[k] = wiresByProject[k]; np[projectId] = w; setWiresByProject(np); }
  function setBlocks(b: any) { var np = {}; for (var k in blocksByProject) np[k] = blocksByProject[k]; np[projectId] = b; setBlocksByProject(np); }
  function setDemo(d: any) { var np = {}; for (var k in demoByProject) np[k] = demoByProject[k]; np[projectId] = d; setDemoByProject(np); }
  function setPlaced(p: any) { var np = {}; for (var k in placedByProject) np[k] = placedByProject[k]; np[projectId] = p; setPlacedByProject(np); }
  function pick(id: any) {
    setProjectId(id);
    var saved = stepByProject[id] || 1;
    var found = null;
    for (var i = 0; i < projects.length; i++) { if (projects[i].id === id) found = projects[i]; }
    show('Đã chọn: ' + (found ? shortTitle(found) : id) + ' — vẫn giữ chỗ cũ (Màn ' + saved + ')');
  }
  function restartProject() {
    if (!confirmRestart) { setConfirmRestart(true); show('Bấm thêm 1 lần nữa để chơi lại từ đầu — bé chắc chưa?'); setTimeout(function() { setConfirmRestart(false); }, 3000); return; }
    setConfirmRestart(false);
    var nw = {}; for (var k in wiresByProject) { if (k !== projectId) nw[k] = wiresByProject[k]; } setWiresByProject(nw);
    var nb = {}; for (var k in blocksByProject) { if (k !== projectId) nb[k] = blocksByProject[k]; } setBlocksByProject(nb);
    var nd = {}; for (var k in demoByProject) { if (k !== projectId) nd[k] = demoByProject[k]; } setDemoByProject(nd);
    var np2 = {}; for (var k in placedByProject) { if (k !== projectId) np2[k] = placedByProject[k]; } setPlacedByProject(np2);
    var ns = {}; for (var k in stepByProject) ns[k] = stepByProject[k]; ns[projectId] = 1; setStepByProject(ns);
    var nr = {}; for (var k in resetKeyByProject) nr[k] = resetKeyByProject[k]; nr[projectId] = (nr[projectId] || 0) + 1; setResetKeyByProject(nr);
    show('Đã chơi lại từ đầu: ' + shortTitle(project) + '. Các đồ chơi khác vẫn giữ nguyên.');
  }
  return (
    <div>
      <header style={{background: '#fff', borderBottom: '3px solid #E2E8F0', padding: '14px 20px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap'}}>
        <div style={{width: 56, height: 56, borderRadius: 16, background: '#2563EB', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 32}}>🤖</div>
        <div>
          <b style={{fontSize: 26, display: 'block', lineHeight: 1.1}}>Robot Của Bé</b>
          <span style={{fontSize: 16, color: '#475569'}}>Chơi 3 màn là xong 1 đồ chơi</span>
        </div>
        <div style={{marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap'}}>
          <button onClick={function() { setStep(1); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: step === 1 ? '#2563EB' : '#F1F5F9', color: step === 1 ? '#fff' : '#0F172A', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>1️⃣ Lắp</button>
          <button onClick={function() { setStep(2); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: step === 2 ? '#2563EB' : '#F1F5F9', color: step === 2 ? '#fff' : '#0F172A', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>2️⃣ Viết lệnh</button>
          <button onClick={function() { setStep(3); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: step === 3 ? '#2563EB' : '#F1F5F9', color: step === 3 ? '#fff' : '#0F172A', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>3️⃣ Chạy thử</button>
          <button onClick={restartProject} style={{padding: '16px 20px', borderRadius: 999, border: '3px solid #F59E0B', background: confirmRestart ? '#FEE2E2' : '#FFFBEB', color: confirmRestart ? '#991B1B' : '#92400E', fontWeight: 800, fontSize: 18, cursor: 'pointer'}}>🔄 {confirmRestart ? 'Bấm nữa để xóa!' : 'Chơi lại'}</button>
        </div>
      </header>
      <div style={{maxWidth: 1680, margin: '16px auto 0', padding: '0 16px'}}>
        <b style={{fontSize: 22}}>🧸 Chọn đồ chơi:</b>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginTop: 12}}>
          {projects.map(function(p: any) {
            var hasDemo = (wiresByProject[p.id] && wiresByProject[p.id].length > 0) || (blocksByProject[p.id] && blocksByProject[p.id].length > 0) || demoByProject[p.id];
            var isActive = projectId === p.id;
            return (
              <button key={p.id} onClick={function() { pick(p.id); }} style={{padding: 16, borderRadius: 20, border: isActive ? '4px solid ' + p.color : '3px solid #E2E8F0', background: isActive ? '#EFF6FF' : '#fff', fontWeight: 800, cursor: 'pointer', fontSize: 18, textAlign: 'left', minHeight: 140}}>
                <div style={{fontSize: 48}}>{p.emoji}</div>
                <div style={{marginTop: 6}}>{shortTitle(p)}</div>
                <div style={{fontSize: 15, fontWeight: 600, color: '#475569', marginTop: 2}}>{kidSub(p)}</div>
                <div style={{fontSize: 15, marginTop: 6}}>{isActive ? '👉 Đang chơi' : hasDemo ? '💾 Đã chơi — bấm để tiếp tục' : '⭐ Chưa chơi'}</div>
              </button>
            );
          })}
        </div>
      </div>
      <div style={{maxWidth: 1680, margin: '0 auto', padding: '0 16px'}}><ProjectInfo project={project} shortTitle={shortTitle(project)} /></div>
      {step === 1 && <Workbench project={project} wires={wires} setWires={setWires} onNext={function() { setStep(2); }} show={show} placed={placed} setPlaced={setPlaced} />}
      {step === 2 && <CodePad project={project} blocks={blocks} setBlocks={setBlocks} onNext={function() { setStep(3); }} show={show} />}
      {step === 3 && <Track key={projectId + '-' + resetKey + '-' + blocks.join('|')} project={project} blocks={blocks} show={show} onBackToCode={function() { setStep(2); }} demo={demo} setDemo={setDemo} resetKey={resetKey} onRestart={restartProject} />}
      {toast && <div style={{position: 'fixed', left: '50%', bottom: 24, transform: 'translateX(-50%)', background: '#FEF3C7', border: '3px solid #F59E0B', color: '#92400E', padding: '18px 24px', borderRadius: 20, zIndex: 99, fontSize: 20, fontWeight: 800, maxWidth: '92%', textAlign: 'center'}}>{toast}</div>}
    </div>
  );
}
