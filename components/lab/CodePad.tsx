'use client';
import {useState} from 'react';
// 9.1: Label dong - doc so tu code, khong dung label cung
function labelForCode(project, code) {
  var m = code.match(/doAmDat\(\)\s*<\s*(\d+)/); if (m) return 'Neu do am dat < ' + m[1] + '%';
  var m2 = code.match(/docSieuAm\(\)\s*<\s*(\d+)/); if (m2) return 'Neu sieu am < ' + m2[1] + 'cm';
  var m3 = code.match(/nhietDo\(\)\s*>\s*(\d+)/); if (m3) return 'Neu nhiet do > ' + m3[1] + ' do C';
  var m4 = code.match(/delay\((\d+)\)/); if (m4) { var ms = parseInt(m4[1],10); if (ms === 500) return 'Doi 0.5 giay'; if (ms < 1000) return 'Doi ' + ms + 'ms'; return 'Doi ' + (ms/1000) + ' giay'; }
  var m5 = code.match(/keuCoi\((\d*)\)/); if (m5) { var c = m5[1] ? parseInt(m5[1],10) : 1; if (c === 0) return 'Keu coi'; return 'Keu coi ' + c + ' lan'; }
  var m6 = code.match(/nhapNhayDen\((\d+)\)/); if (m6) return 'Nhap nhay den ' + m6[1] + ' lan';
  var m7 = code.match(/repeat\((\d+)\)/); if (m7) return 'Lap lai ' + m7[1] + ' lan';
  var m8 = code.match(/bomGiay\((\d+)\)/); if (m8) return 'Bom ' + m8[1] + ' giay roi tat';
  var m9 = code.match(/moRoiDong\((\d+)\)/); if (m9) return 'Mo ' + m9[1] + ' giay roi dong';
  var m10 = code.match(/quatGiay\((\d+)\)/); if (m10) return 'Quat ' + m10[1] + ' giay roi tat';
  var m11 = code.match(/tien\((\d+)\)/); if (m11) { var v = parseInt(m11[1],10); if (v === 10 || v === 20 || v === 50) return 'Tien thang — ' + v + 'm'; if (v === 0) return 'Tien thang'; return 'Tien thang'; }
  var m12 = code.match(/lui\((\d+)\)/); if (m12) { var v2 = parseInt(m12[1],10); if (v2 === 10 || v2 === 20 || v2 === 50) return 'Lui — ' + v2 + 'm'; return 'Lui'; }
  var m13 = code.match(/rePhai\((\d+)\)/); if (m13) { var v3 = parseInt(m13[1],10); if (v3 === 10 || v3 === 20 || v3 === 50) return 'Re phai — ' + v3 + 'm'; if (v3 === 0) return 'Re phai — chi re'; return 'Re phai'; }
  var m14 = code.match(/reTrai\((\d+)\)/); if (m14) { var v4 = parseInt(m14[1],10); if (v4 === 10 || v4 === 20 || v4 === 50) return 'Re trai — ' + v4 + 'm'; if (v4 === 0) return 'Re trai — chi re'; return 'Re trai'; }
  if (code === 'quay180();') return 'Quay 180 do (quay lai)';
  if (code === 'choNguoi();') return 'Cho nguoi den roi moi lam tiep';
  if (code.indexOf('nutBam') >= 0) return 'Neu nguoi bam nut';
  if (code.indexOf('coNguoi') >= 0 && code.indexOf('troiToi') >= 0) return 'Neu co nguoi VA troi toi';
  if (code.indexOf('coNguoi') >= 0) return 'Neu co nguoi gan';
  if (code.indexOf('troiToi') >= 0) return 'Neu troi toi';
  if (code.indexOf('thayVachDen') >= 0) return 'Neu thay vach den';
  var arr = project.blocks || [];
  for (var i = 0; i < arr.length; i++) { if (arr[i].code === code) return arr[i].label; }
  if (code === 'while(true){') return 'Lap mai';
  if (code === '} else {') return 'Neu khong thi';
  if (code === '}') return 'Het — dong lai';
  return code;
}
function isMoveCode(code) { return code.indexOf('tien(') === 0 || code.indexOf('lui(') === 0 || code.indexOf('rePhai(') === 0 || code.indexOf('reTrai(') === 0; }
function moveName(code) { if (code.indexOf('tien(') === 0) return 'Tien thang'; if (code.indexOf('lui(') === 0) return 'Lui'; if (code.indexOf('rePhai(') === 0) return 'Re phai'; if (code.indexOf('reTrai(') === 0) return 'Re trai'; return code; }
// 9.1: Loai so can chon - tra ve kind + options
function thresholdKindForCode(code) {
  if (code.indexOf('doAmDat') >= 0) return 'doAm';
  if (code.indexOf('docSieuAm') >= 0) return 'sieuAm';
  if (code.indexOf('nhietDo') >= 0) return 'nhietDo';
  if (code.indexOf('delay(') === 0) return 'delay';
  if (code.indexOf('keuCoi(') === 0) return 'keuCoi';
  if (code.indexOf('nhapNhayDen(') === 0) return 'nhapNhay';
  if (code.indexOf('repeat(') === 0) return 'repeat';
  if (code.indexOf('bomGiay(') === 0) return 'bomGiay';
  if (code.indexOf('moRoiDong(') === 0) return 'moRoiDong';
  if (code.indexOf('quatGiay(') === 0) return 'quatGiay';
  return null;
}
function optionsForKind(kind) {
  if (kind === 'doAm') return [{v: 20, label: '20%'}, {v: 30, label: '30%'}, {v: 40, label: '40%'}, {v: 50, label: '50%'}, {v: 60, label: '60%'}, {v: 80, label: '80%'}];
  if (kind === 'sieuAm') return [{v: 10, label: '10cm'}, {v: 15, label: '15cm'}, {v: 20, label: '20cm'}, {v: 30, label: '30cm'}, {v: 50, label: '50cm'}];
  if (kind === 'nhietDo') return [{v: 25, label: '25 do'}, {v: 28, label: '28 do'}, {v: 30, label: '30 do'}, {v: 32, label: '32 do'}, {v: 35, label: '35 do'}];
  if (kind === 'delay') return [{v: 500, label: '0.5 giay'}, {v: 1000, label: '1 giay'}, {v: 2000, label: '2 giay'}, {v: 3000, label: '3 giay'}, {v: 5000, label: '5 giay'}];
  if (kind === 'keuCoi') return [{v: 1, label: '1 lan'}, {v: 2, label: '2 lan'}, {v: 3, label: '3 lan'}, {v: 5, label: '5 lan'}];
  if (kind === 'nhapNhay') return [{v: 2, label: '2 lan'}, {v: 3, label: '3 lan'}, {v: 5, label: '5 lan'}];
  if (kind === 'repeat') return [{v: 2, label: '2 lan'}, {v: 3, label: '3 lan'}, {v: 5, label: '5 lan'}];
  if (kind === 'bomGiay') return [{v: 3, label: '3 giay'}, {v: 5, label: '5 giay'}, {v: 10, label: '10 giay'}];
  if (kind === 'moRoiDong') return [{v: 1, label: '1 giay'}, {v: 2, label: '2 giay'}, {v: 3, label: '3 giay'}, {v: 5, label: '5 giay'}];
  if (kind === 'quatGiay') return [{v: 3, label: '3 giay'}, {v: 5, label: '5 giay'}, {v: 10, label: '10 giay'}];
  return [];
}
function titleForKind(kind) {
  if (kind === 'doAm') return 'Do am dat — dat kho bao nhieu % thi bom?';
  if (kind === 'sieuAm') return 'Sieu am — gan bao nhieu cm thi lam?';
  if (kind === 'nhietDo') return 'Nhiet do — nong bao nhieu do thi quat nhanh?';
  if (kind === 'delay') return 'Doi bao lau?';
  if (kind === 'keuCoi') return 'Keu coi may lan?';
  if (kind === 'nhapNhay') return 'Nhap nhay den may lan?';
  if (kind === 'repeat') return 'Lap lai may lan?';
  if (kind === 'bomGiay') return 'Bom bao lau roi tat?';
  if (kind === 'moRoiDong') return 'Mo bao lau roi dong?';
  if (kind === 'quatGiay') return 'Quat bao lau roi tat?';
  return 'Chon so';
}
function hintForKind(kind) {
  if (kind === 'doAm') return 'Vi du: 30% la dat kho moi bom. Muon dat am hon thi chon 50% hoac 60% — dat kho hon 50% la bom ngay.';
  if (kind === 'sieuAm') return 'Vi du: 15cm la gan moi tranh. Muon tranh som hon thi chon 30cm.';
  if (kind === 'nhietDo') return 'Vi du: 30 do la nong moi quat nhanh. Muon quat som hon thi chon 28 do.';
  if (kind === 'delay') return 'Doi 1 giay la dung 1 giay roi lam tiep.';
  if (kind === 'keuCoi') return 'Coi keu 3 lan de bao cho be nghe ro.';
  if (kind === 'nhapNhay') return 'Den chop tat 3 lan de bao hieu.';
  if (kind === 'repeat') return 'Lap lai 3 lan nghia la lam 3 lan roi thoi, khong lap mai.';
  if (kind === 'bomGiay') return 'Bom 5 giay roi tu tat — khong can them Dung bom.';
  if (kind === 'moRoiDong') return 'Mo ra, doi 2 giay, roi tu dong lai.';
  if (kind === 'quatGiay') return 'Quat 5 giay roi tu tat.';
  return '';
}
function buildCodeWithValue(baseCode, kind, v) {
  if (kind === 'doAm') return 'if (doAmDat() < ' + v + '){';
  if (kind === 'sieuAm') return 'if (docSieuAm() < ' + v + '){';
  if (kind === 'nhietDo') return 'if (nhietDo() > ' + v + '){';
  if (kind === 'delay') return 'delay(' + v + ');';
  if (kind === 'keuCoi') return 'keuCoi(' + v + ');';
  if (kind === 'nhapNhay') return 'nhapNhayDen(' + v + ');';
  if (kind === 'repeat') return 'repeat(' + v + '){';
  if (kind === 'bomGiay') return 'bomGiay(' + v + ');';
  if (kind === 'moRoiDong') return 'moRoiDong(' + v + ');';
  if (kind === 'quatGiay') return 'quatGiay(' + v + ');';
  return baseCode;
}
function emojiForLabel(label) {
  if (label.indexOf('Lap') >= 0) return '🔁';
  if (label.indexOf('Neu') >= 0) return '👀';
  if (label.indexOf('Nguoc') >= 0) return '↩️';
  if (label.indexOf('Het') >= 0) return '🧩';
  if (label.indexOf('Tien') >= 0) return '🚗';
  if (label.indexOf('Lui') >= 0) return '🔙';
  if (label.indexOf('Re phai') >= 0) return '➡️';
  if (label.indexOf('Re trai') >= 0) return '⬅️';
  if (label.indexOf('Dung') >= 0) return '🛑';
  if (label.indexOf('Bat den') >= 0) return '💡';
  if (label.indexOf('Tat den') >= 0) return '🌙';
  if (label.indexOf('Quat') >= 0) return '🌀';
  if (label.indexOf('Mo') >= 0) return '🔓';
  if (label.indexOf('Dong') >= 0) return '🔒';
  if (label.indexOf('Bom') >= 0) return '💧';
  if (label.indexOf('Den') >= 0) return '🚦';
  if (label.indexOf('Doi') >= 0) return '⏳';
  if (label.indexOf('Keu') >= 0) return '🔔';
  if (label.indexOf('Nhap nhay') >= 0) return '✨';
  if (label.indexOf('Quay 180') >= 0) return '🔄';
  if (label.indexOf('Cho nguoi') >= 0) return '👀';
  return '🧱';
}
var COMMON_BLOCKS = [
  {id: 'common-doi', label: 'Doi (cho 1 giay)', code: 'delay(1000);', kind: 'delay', desc: 'Dung lai 1 giay roi lam tiep. Chon 0.5 / 1 / 2 / 3 / 5 giay.'},
  {id: 'common-lap', label: 'Lap lai 3 lan', code: 'repeat(3){', kind: 'repeat', desc: 'Lam do trong ngoac 3 lan roi thoi. Khac Lap mai (lap mai khong dung).'},
  {id: 'common-keu', label: 'Keu coi 3 lan', code: 'keuCoi(3);', kind: 'keuCoi', desc: 'Coi keu 3 lan de bao hieu. Chon 1 / 2 / 3 / 5 lan.'},
  {id: 'common-nhap', label: 'Nhap nhay den 3 lan', code: 'nhapNhayDen(3);', kind: 'nhapNhay', desc: 'Den chop tat 3 lan. Dung de bao co nguoi / bao xong.'},
  {id: 'common-quay180', label: 'Quay 180 do', code: 'quay180();', kind: null, desc: 'Quay lai — xe / robot quay nguoc lai huong cu.'},
  {id: 'common-cho', label: 'Cho nguoi den', code: 'choNguoi();', kind: null, desc: 'Dung yen cho den khi co nguoi den gan roi moi lam tiep.'},
  {id: 'common-bom', label: 'Bom 5 giay roi tat', code: 'bomGiay(5);', kind: 'bomGiay', desc: 'Bom nuoc 5 giay roi tu tat. Dung cho tuoi cay, hoac bat quat / mo nap 5 giay roi tat.'},
  {id: 'common-mo', label: 'Mo 2 giay roi dong', code: 'moRoiDong(2);', kind: 'moRoiDong', desc: 'Mo nap / mo cua 2 giay roi tu dong. Khong can them Dong nap.'},
  {id: 'common-quat', label: 'Quat 5 giay roi tat', code: 'quatGiay(5);', kind: 'quatGiay', desc: 'Quat chay 5 giay roi tu tat. Dung cho quat, hoac bat den 5 giay.'},
];
export default function CodePad(props) {
  var confirmClearState = useState(false); var confirmClearCode = confirmClearState[0]; var setConfirmClearCode = confirmClearState[1];
  var pendingState = useState(null); var pending = pendingState[0]; var setPending = pendingState[1];
  var pendingThreshState = useState(null); var pendingThresh = pendingThreshState[0]; var setPendingThresh = pendingThreshState[1];
  var editingIndexState = useState(-1); var editingIndex = editingIndexState[0]; var setEditingIndex = editingIndexState[1];
  var project = props.project; var blocks = props.blocks; var setBlocks = props.setBlocks; var onNext = props.onNext; var show = props.show;
  function add(code) { var nb = []; for (var i = 0; i < blocks.length; i++) nb.push(blocks[i]); nb.push(code); setBlocks(nb); show('Da them 1 lenh'); }
  function addMoveWithDist(baseCode, dist) { var name = baseCode.split('(')[0]; var code = name + '(' + dist + ');'; add(code); setPending(null); }
  function addWithThresh(baseCode, kind, v, editIdx) { var code = buildCodeWithValue(baseCode, kind, v); if (editIdx !== undefined && editIdx >= 0) { var nb2 = blocks.slice(); nb2[editIdx] = code; setBlocks(nb2); show('Da sua so thanh ' + v); } else { add(code); } setPendingThresh(null); setEditingIndex(-1); }
  function handleAdd(b) { if (isMoveCode(b.code)) { setPending(b.code); return; } var kind = thresholdKindForCode(b.code); if (kind) { setPendingThresh({code: b.code, kind: kind}); setEditingIndex(-1); return; } add(b.code); }
  function handleAddCommon(b) { if (b.kind) { setPendingThresh({code: b.code, kind: b.kind}); setEditingIndex(-1); return; } add(b.code); }
  function startEditThresh(idx) { var code = blocks[idx]; var kind = thresholdKindForCode(code); if (!kind && isMoveCode(code)) { setPending(code); setEditingIndex(idx); return; } if (kind) { setPendingThresh({code: code, kind: kind}); setEditingIndex(idx); return; } show('Lenh nay khong co so de sua. Be bam X de xoa roi them lenh khac.'); }
  function removeAt(i) { var nb = []; for (var j = 0; j < blocks.length; j++) { if (j !== i) nb.push(blocks[j]); } setBlocks(nb); }
  function loadSample() { setBlocks(project.sample.slice()); show('Da lay mau co san — bam Sang Man 3 de chay!'); }
  var isDone = blocks.length > 0 && blocks.length >= 3;
  return (
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, padding: 16, maxWidth: 1440, margin: '0 auto'}}> 
      <div style={{background: '#fff', borderRadius: 24, padding: 20, border: '3px solid #E2E8F0'}}> 
        <h3 style={{margin: 0, fontSize: 24}}>Hop lenh — {project.title}</h3>
        <p style={{fontSize: 18, color: '#475569', lineHeight: 1.5, marginTop: 8}}>Bam 1 lenh de them vao ben phai. Lenh co so (Do am, Sieu am, Nhiet do, Doi, Keu coi) se hoi be chon so. Lenh di chuyen se hoi be di bao nhieu met.</p>
        <button onClick={loadSample} style={{width: '100%', padding: 18, borderRadius: 16, border: 0, background: project.color, color: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer', marginTop: 8}}>Lay mau co san</button>
        <button onClick={function() { if (!confirmClearCode) { setConfirmClearCode(true); show('Bam them 1 lan nua de xoa het lenh'); setTimeout(function() { setConfirmClearCode(false); }, 3000); return; } setBlocks([]); setConfirmClearCode(false); show('Da xoa het lenh'); }} style={{width: '100%', padding: 16, borderRadius: 16, border: '3px solid #E2E8F0', background: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer', marginTop: 12}}>Xoa het lenh</button>
        {pending && <div style={{marginTop: 16, background: '#FEF3C7', borderRadius: 16, padding: 16, border: '3px solid #F59E0B'}}><b style={{fontSize: 20}}>{moveName(pending)} — di bao nhieu met?</b><div style={{fontSize: 17, color: '#92400E', marginTop: 6, lineHeight: 1.5}}>Re phai roi di 10m / 20m / 50m. Be chon 1 so.</div><div style={{display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap'}}><button onClick={function() { if (editingIndex >= 0) { var nm = pending.split('(')[0]; var nc = nm + '(10);'; var nb3 = blocks.slice(); nb3[editingIndex] = nc; setBlocks(nb3); setPending(null); setEditingIndex(-1); show('Da sua thanh 10m'); } else addMoveWithDist(pending, 10); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: '#22C55E', color: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>10m</button><button onClick={function() { if (editingIndex >= 0) { var nm2 = pending.split('(')[0]; var nc2 = nm2 + '(20);'; var nb4 = blocks.slice(); nb4[editingIndex] = nc2; setBlocks(nb4); setPending(null); setEditingIndex(-1); show('Da sua thanh 20m'); } else addMoveWithDist(pending, 20); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: '#2563EB', color: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>20m</button><button onClick={function() { if (editingIndex >= 0) { var nm3 = pending.split('(')[0]; var nc3 = nm3 + '(50);'; var nb5 = blocks.slice(); nb5[editingIndex] = nc3; setBlocks(nb5); setPending(null); setEditingIndex(-1); show('Da sua thanh 50m'); } else addMoveWithDist(pending, 50); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: '#8B5CF6', color: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>50m</button><button onClick={function() { if (editingIndex >= 0) { var nm4 = pending.split('(')[0]; var nc4 = nm4 + '(0);'; var nb6 = blocks.slice(); nb6[editingIndex] = nc4; setBlocks(nb6); setPending(null); setEditingIndex(-1); show('Da sua thanh chi re'); } else addMoveWithDist(pending, 0); }} style={{padding: '16px 20px', borderRadius: 999, border: '3px solid #E2E8F0', background: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>Chi re (khong di)</button></div><button onClick={function() { setPending(null); setEditingIndex(-1); }} style={{marginTop: 10, padding: '10px 14px', borderRadius: 999, border: '2px solid #E2E8F0', background: '#fff', fontWeight: 700, cursor: 'pointer'}}>Huy</button></div>}
        {pendingThresh && <div style={{marginTop: 16, background: '#EFF6FF', borderRadius: 16, padding: 16, border: '3px solid #2563EB'}}><b style={{fontSize: 20}}>{titleForKind(pendingThresh.kind)} {editingIndex >= 0 ? '(dang sua lenh ' + (editingIndex + 1) + ')' : ''}</b><div style={{fontSize: 17, color: '#1E40AF', marginTop: 6, lineHeight: 1.5}}>{hintForKind(pendingThresh.kind)}</div><div style={{display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap'}}>{optionsForKind(pendingThresh.kind).map(function(o) { return <button key={o.v} onClick={function() { addWithThresh(pendingThresh.code, pendingThresh.kind, o.v, editingIndex); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: '#2563EB', color: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>{o.label}</button>; })}</div><button onClick={function() { setPendingThresh(null); setEditingIndex(-1); }} style={{marginTop: 10, padding: '10px 14px', borderRadius: 999, border: '2px solid #E2E8F0', background: '#fff', fontWeight: 700, cursor: 'pointer'}}>Huy</button></div>}
        {(project.blocks || []).map(function(b) { var lbl = labelForCode(project, b.code); var kind = thresholdKindForCode(b.code); return (<button key={b.id} onClick={function() { handleAdd(b); }} style={{display: 'block', width: '100%', textAlign: 'left', padding: 18, borderRadius: 16, border: 0, color: '#fff', fontWeight: 800, fontSize: 20, marginTop: 12, cursor: 'pointer', background: lbl.indexOf('Lap') >= 0 ? '#8B5CF6' : (lbl.indexOf('Neu') >= 0 || lbl.indexOf('Nguoc') >= 0 ? '#2563EB' : '#0F172A')}}>{emojiForLabel(lbl)} {lbl} {isMoveCode(b.code) ? ' — chon m' : ''} {kind ? ' — chon so' : ''}</button>); })}
        <div style={{marginTop: 20, background: '#F0FDF4', borderRadius: 20, padding: 18, border: '3px solid #22C55E'}}><b style={{fontSize: 22}}>Ham hay dung — dung cho moi do choi</b><div style={{fontSize: 17, color: '#166534', lineHeight: 1.5, marginTop: 6}}>Be co the dung ham nay trong bat cu project nao. Vi du: Doi, Lap lai, Keu coi, Nhap nhay den deu dung duoc cho xe, nha, quat, tuoi cay...</div>
          {COMMON_BLOCKS.map(function(b) { return (<div key={b.id} style={{marginTop: 10}}><button onClick={function() { handleAddCommon(b); }} style={{display: 'block', width: '100%', textAlign: 'left', padding: 16, borderRadius: 14, border: '2px solid #BBF7D0', background: '#fff', fontWeight: 800, fontSize: 19, cursor: 'pointer'}}>{emojiForLabel(b.label)} {b.label} {b.kind ? ' — chon so' : ''}</button><div style={{fontSize: 16, color: '#475569', lineHeight: 1.5, marginTop: 4, paddingLeft: 8}}>{b.desc}</div></div>); })}
        </div>
      </div>
      <div style={{background: '#fff', borderRadius: 24, padding: 20, border: '3px solid #E2E8F0'}}> 
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><h3 style={{margin: 0, fontSize: 24}}>Lenh cua be — {blocks.length} lenh</h3><span style={{fontSize: 18, fontWeight: 800, color: isDone ? '#166534' : '#DC2626'}}>{isDone ? 'Du roi!' : 'Them lenh di'}</span></div>
        <div style={{fontSize: 17, color: '#475569', marginTop: 8, lineHeight: 1.5}}>Bam <b>Sua so</b> de doi so (50%, 60%...) ma khong can xoa. Bam <b>X</b> de xoa lenh.</div>
        <div style={{marginTop: 14, minHeight: 280, background: '#F8FAFC', borderRadius: 16, padding: 12}}>
          {blocks.length === 0 && <div style={{color: '#64748B', fontSize: 18, lineHeight: 1.6}}>Chua co lenh nao.<br />Bam <b>Lay mau co san</b> hoac bam lenh ben trai.</div>}
          {blocks.map(function(b, i) { var lbl2 = labelForCode(project, b); var kind2 = thresholdKindForCode(b); var canEdit = kind2 !== null || isMoveCode(b); return (<div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: 16, borderRadius: 14, border: '3px solid #E2E8F0', background: '#fff', marginTop: 8}}><span style={{fontSize: 22}}>{emojiForLabel(lbl2)}</span><span style={{flex: 1, fontSize: 20, fontWeight: 700}}>{i + 1}. {lbl2}</span>{canEdit && <button onClick={function() { startEditThresh(i); }} style={{padding: '10px 14px', borderRadius: 999, border: '2px solid #2563EB', background: '#EFF6FF', fontWeight: 800, fontSize: 16, cursor: 'pointer'}}>Sua so</button>}<button onClick={function() { removeAt(i); }} style={{padding: '10px 14px', borderRadius: 999, border: '2px solid #E2E8F0', background: '#fff', color: '#94A3B8', fontSize: 18, fontWeight: 800, cursor: 'pointer'}}>X</button></div>); })}
        </div>
        <div style={{marginTop: 14, background: '#FEF3C7', padding: 16, borderRadius: 16, fontSize: 18, lineHeight: 1.6}}><b>Be nho:</b> Xep lenh theo thu tu — Lap mai o tren, lenh o giua, Het o cuoi. Lenh <b>Re phai 10m</b> nghia la re phai roi di tiep 10m. Lenh <b>Neu do am dat &lt; 50%</b> nghia la dat kho hon 50% thi bom.</div>
        <button onClick={onNext} style={{marginTop: 14, width: '100%', padding: 20, borderRadius: 18, border: 0, background: '#22C55E', color: '#fff', fontWeight: 800, fontSize: 22, cursor: 'pointer'}}>Sang Man 3: Chay thu</button>
      </div>
      <div style={{background: '#EFF6FF', borderRadius: 24, padding: 20, border: '3px solid #BFDBFE', gridColumn: '1 / -1'}}><b style={{fontSize: 22}}>Be se lam gi?</b><div style={{fontSize: 20, lineHeight: 1.6, marginTop: 8}}>{project.explain}</div><div style={{fontSize: 20, lineHeight: 1.6, marginTop: 8}}><b>Hoi:</b> {project.question} <b>Thang khi:</b> {project.win}</div></div>
    </div>
  );
}