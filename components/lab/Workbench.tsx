'use client';
import {useState, useMemo} from 'react';
import catalog from '@/data/catalog.json';
import {isComplete, missingWires, wireColor} from '@/components/engine/CircuitEngine';
import Catalog from '@/components/lab/Catalog';
import RealPhotoViewer from '@/components/lab/RealPhotoViewer';

function cleanId(s) {
  var out = '';
  var lower = s.toLowerCase();
  for (var i = 0; i < lower.length; i++) {
    var c = lower[i];
    if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) out += c;
    else if (out.length > 0 && out[out.length - 1] !== '-') out += '-';
  }
  while (out.length > 0 && out[0] === '-') out = out.slice(1);
  while (out.length > 0 && out[out.length - 1] === '-') out = out.slice(0, out.length - 1);
  return out;
}
function pinId(compId, label) {
  var prefix = compId;
  if (compId === 'arduino-uno' || compId === 'arduino-nano') prefix = 'arduino';
  var l = label.toLowerCase();
  if (l === '+') l = 'plus';
  if (l === '-') l = 'minus';
  if (l === 'n/a') l = 'na';
  return prefix + '-' + cleanId(l);
}
function compOfPin(pin, comps) {
  for (var i = 0; i < comps.length; i++) {
    var c = comps[i];
    var prefix = c.id;
    if (c.id === 'arduino-uno' || c.id === 'arduino-nano') prefix = 'arduino';
    if (pin.indexOf(prefix + '-') === 0) return c;
  }
  return null;
}
function labelOfPin(pin, comps) {
  var c = compOfPin(pin, comps);
  if (!c) return pin;
  for (var j = 0; j < c.pins.length; j++) {
    var p = c.pins[j];
    if (pinId(c.id, p) === pin) return p;
  }
  var prefix2 = c.id;
  if (c.id === 'arduino-uno' || c.id === 'arduino-nano') prefix2 = 'arduino';
  return pin.slice(prefix2.length + 1).toUpperCase();
}
function kidPinEmoji(pinLabel) {
  var l = pinLabel.toUpperCase();
  if (l === '5V' || l === 'VCC' || l === '3V3' || l === '+' || l === 'PLUS') return '🔴';
  if (l === 'GND' || l === '-' || l === 'MINUS') return '⚫';
  if (l === 'TRIG' || l === 'ECHO') return '👁️';
  if (l === 'IN1' || l === 'IN2' || l === 'IN3' || l === 'IN4' || l === 'OUT1' || l === 'OUT2') return '⚙️';
  if (l === 'A0' || l === 'A1' || l === 'AO' || l === 'DO') return '📏';
  if (l === 'SDA' || l === 'SCL') return '💬';
  return '🔌';
}
function kidPinName(pinLabel) {
  var l = pinLabel.toUpperCase();
  if (l === '5V' || l === 'VCC' || l === '3V3' || l === '+' || l === 'PLUS') return 'Điện đỏ';
  if (l === 'GND' || l === '-' || l === 'MINUS') return 'Đất đen';
  if (l === 'TRIG') return 'Mắt phát';
  if (l === 'ECHO') return 'Mắt nghe';
  if (l === 'IN1' || l === 'IN2' || l === 'IN3' || l === 'IN4') return 'Bánh xe';
  if (l === 'OUT1' || l === 'OUT2') return 'Bánh xe';
  if (l === 'A0' || l === 'A1') return 'Đo';
  if (l === 'SIG' || l === 'SIGNAL') return 'Tín hiệu';
  return 'Chân nối';
}
function kidCompName(name) {
  if (name.indexOf('Arduino') >= 0) return 'Bộ não';
  if (name.indexOf('HC-SR04') >= 0) return 'Mắt siêu âm';
  if (name.indexOf('L298N') >= 0) return 'Mạch bánh xe';
  if (name.indexOf('Động cơ') >= 0) return 'Bánh xe + Động cơ';
  if (name.indexOf('Khung') >= 0) return 'Khung xe';
  if (name.indexOf('Pin') >= 0) return 'Pin';
  if (name.indexOf('PIR') >= 0) return 'Mắt thấy người';
  if (name.indexOf('LDR') >= 0) return 'Mắt thấy sáng';
  if (name.indexOf('LED') >= 0) return 'Đèn';
  if (name.indexOf('Buzzer') >= 0) return 'Còi';
  if (name.indexOf('DHT11') >= 0) return 'Đo nhiệt độ';
  if (name.indexOf('Quạt') >= 0) return 'Quạt';
  if (name.indexOf('Relay') >= 0) return 'Công tắc';
  if (name.indexOf('LCD') >= 0) return 'Màn hình';
  if (name.indexOf('Servo') >= 0) return 'Tay quay';
  if (name.indexOf('Bơm') >= 0) return 'Bơm nước';
  if (name.indexOf('Cảm biến đất') >= 0) return 'Đo đất khô';
  if (name.indexOf('IR') >= 0) return 'Mắt dò vạch';
  return name;
}

const ASSEMBLY:any={
  'xe-tranh-vat-can':{board:'🚗 Khung xe 2WD — lắp như xe thật', desc:'Lắp bộ não lên khung, mắt siêu âm ở đầu xe, động cơ ở dưới.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Đặt ở giữa khung xe'},
    {key:'hcsr04', compId:'hcsr04', label:'Mắt siêu âm HC-SR04', hint:'Ở ĐẦU xe, mắt nhìn ra trước'},
    {key:'l298n', compId:'l298n', label:'Mạch động cơ L298N', hint:'Cạnh bộ não, điều khiển 2 bánh'},
    {key:'motor', compId:'dc-motor', label:'Động cơ + Bánh xe', hint:'Ở dưới khung, 2 bên'},
    {key:'chassis', compId:'chassis', label:'Khung xe', hint:'Tấm nền — lắp đầu tiên'},
    {key:'pin', compId:'pin-9v', label:'Pin 9V', hint:'Ở sau xe, cấp điện'},
  ]},
  'nha-tu-dong':{board:'🏠 Nhà Tự Động — lắp lên nhà mô hình', desc:'Lắp cảm biến lên tường nhà, đèn ở trần.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Giấu trong nhà'},
    {key:'pir', compId:'pir', label:'Mắt PIR thấy người', hint:'Gắn ở cửa / tường'},
    {key:'ldr', compId:'ldr', label:'Mắt sáng LDR', hint:'Gắn ở cửa sổ, đo trời tối/sáng'},
    {key:'led', compId:'led', label:'Đèn LED', hint:'Gắn ở trần nhà'},
    {key:'buzzer', compId:'buzzer', label:'Còi Buzzer', hint:'Gắn cạnh bộ não'},
    {key:'box', compId:'box', label:'Nhà mô hình', hint:'Cái nhà — lắp đầu tiên'},
  ]},
  'quat-tu-dong':{board:'🌀 Quạt Tự Động — lắp lên bàn', desc:'Cảm biến đo nhiệt, quạt thổi khi nóng.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Ở giữa bàn'},
    {key:'dht11', compId:'dht11', label:'Cảm biến nhiệt DHT11', hint:'Để hở ra ngoài để đo nhiệt'},
    {key:'fan', compId:'fan', label:'Quạt DC', hint:'Hướng vào người'},
    {key:'relay', compId:'relay', label:'Relay — công tắc điện', hint:'Nối giữa bộ não và quạt'},
    {key:'lcd', compId:'lcd', label:'Màn hình LCD', hint:'Hiện nhiệt độ cho bé đọc'},
  ]},
  'thung-rac':{board:'🗑️ Thùng Rác Tự Mở — lắp lên thùng', desc:'Mắt siêu âm ở miệng thùng, servo kéo nắp.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Dán sau thùng'},
    {key:'hcsr04', compId:'hcsr04', label:'Mắt siêu âm HC-SR04', hint:'Ở miệng thùng, nhìn ra trước'},
    {key:'sg90', compId:'sg90', label:'Servo SG90 kéo nắp', hint:'Gắn ở bản lề nắp'},
    {key:'box', compId:'box', label:'Thùng rác', hint:'Cái thùng — lắp đầu tiên'},
  ]},
  'do-duong':{board:'〰️ Xe Dò Đường — lắp như xe thật', desc:'Mắt IR ở dưới gầm xe, nhìn xuống vạch đen.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Ở giữa khung'},
    {key:'irline', compId:'ir-line', label:'Mắt dò vạch IR', hint:'Ở DƯỚI gầm xe, nhìn xuống đất'},
    {key:'l298n', compId:'l298n', label:'Mạch động cơ L298N', hint:'Cạnh bộ não'},
    {key:'motor', compId:'dc-motor', label:'Động cơ + Bánh xe', hint:'Ở dưới khung'},
    {key:'chassis', compId:'chassis', label:'Khung xe', hint:'Tấm nền'},
    {key:'pin', compId:'pin-9v', label:'Pin 9V', hint:'Ở sau xe'},
  ]},
  'tuoi-cay':{board:'🌱 Tưới Cây Tự Động — lắp lên tấm mica như ngoài đời', desc:'Nhìn ảnh mẫu: Relay xanh bên trái, Bơm bên phải, Cảm biến đất ở dưới, Pin ở trái.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Ở giữa tấm mica'},
    {key:'relay', compId:'relay', label:'Relay xanh — công tắc bơm', hint:'Bên TRÁI, như ảnh mẫu'},
    {key:'pump', compId:'pump', label:'Bơm nước mini', hint:'Bên PHẢI, vòi hướng ra chậu'},
    {key:'soil', compId:'soil', label:'Cảm biến đất (2 chân vàng)', hint:'Cắm xuống ĐẤT, ở dưới cùng'},
    {key:'dht11', compId:'dht11', label:'Cảm biến nhiệt DHT11', hint:'Để hở đo nhiệt'},
    {key:'pin', compId:'pin-9v', label:'Pin / Jack đen', hint:'Bên TRÁI, cấp điện'},
  ]},
  'den-giao-thong':{board:'🚦 Đèn Giao Thông — lắp lên cột đèn', desc:'Đèn 3 màu lên cột, nút bấm cho người qua đường.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Ở chân cột'},
    {key:'led', compId:'led', label:'Đèn LED đỏ/vàng/xanh', hint:'Trên cột, cao nhất'},
    {key:'button', compId:'button', label:'Nút bấm qua đường', hint:'Thấp, vừa tay bé bấm'},
    {key:'buzzer', compId:'buzzer', label:'Còi Buzzer', hint:'Kêu khi đèn đỏ'},
    {key:'box', compId:'box', label:'Cột / Nhà mô hình', hint:'Cái cột — lắp đầu tiên'},
  ]},
  'cua-tu-dong':{board:'🚪 Cửa Tự Động — lắp lên cửa hàng', desc:'Mắt PIR trên cửa, servo kéo cửa.', slots:[
    {key:'arduino', compId:'arduino-uno', label:'Bộ não Arduino', hint:'Giấu sau cửa'},
    {key:'pir', compId:'pir', label:'Mắt PIR thấy người', hint:'Trên cửa, nhìn ra trước'},
    {key:'sg90', compId:'sg90', label:'Servo SG90 kéo cửa', hint:'Gắn ở bản lề cửa'},
    {key:'hcsr04', compId:'hcsr04', label:'Mắt siêu âm HC-SR04', hint:'Dự phòng đo khoảng cách'},
    {key:'box', compId:'box', label:'Cửa hàng', hint:'Cái cửa — lắp đầu tiên'},
  ]},
};



const ASSEMBLED:any={
  'xe-tranh-vat-can':{img:'/components/assembled-xe-tranh-vat-can.webp', caption:'Xe thật: Mắt HC-SR04 ở đầu xe, L298N xanh ở giữa, dây đỏ/đen/vàng nối gọn.'},
  'nha-tu-dong':{img:'/components/assembled-nha-tu-dong-real.png', caption:'Ảnh thật bạn gửi: Bộ não xanh ở trái, mắt PIR trắng ở phải, LDR vàng ở trước, LED trắng, còi đen. Nhà carton ở sau. Dây đỏ / đen / vàng nối gọn.'},
  'quat-tu-dong':{img:'/components/assembled-quat-tu-dong.webp', caption:'Quạt thật: DHT11 xanh, quạt đen quay, Relay xanh, LCD hiện Temp 27.3°C.'},
  'thung-rac':{img:'/components/assembled-thung-rac.webp', caption:'Thùng thật: HC-SR04 2 mắt bạc trên miệng thùng, Servo xanh kéo nắp.'},
  'do-duong':{img:'/components/assembled-do-duong.webp', caption:'Xe dò vạch thật: Khung tím, mắt IR đen ở gầm trước, L298N xanh, xe trên vạch đen.'},
  'tuoi-cay':{img:'/components/assembled-tuoi-cay.webp', caption:'Tưới cây thật: Relay xanh bên trái, Bơm trắng bên phải, Cảm biến đất 2 chân vàng ở dưới.'},
  'den-giao-thong':{img:'/components/assembled-den-giao-thong.webp', caption:'Đèn thật: 3 LED đỏ/vàng/xanh trên cột, nút đỏ, còi đen, dây đỏ/đen/vàng.'},
  'cua-tu-dong':{img:'/components/assembled-cua-tu-dong.webp', caption:'Cửa thật: PIR trên cửa, Servo vàng kéo cửa xanh, nhà gỗ MINI SHOP.'},
};



export default function Workbench(props) {
  var project = props.project;
  var wires = props.wires;
  var setWires = props.setWires;
  var onNext = props.onNext;
  var show = props.show;
  var placed = props.placed;
  var setPlaced = props.setPlaced;
  var selState = useState(null);
  var sel = selState[0];
  var setSel = selState[1];
  var tabState = useState('work');
  var tab = tabState[0];
  var setTab = tabState[1];
  var assemblyTabState = useState('assembly');
  var assemblyTab = assemblyTabState[0];
  var setAssemblyTab = assemblyTabState[1];
  var selectedPartState = useState(null);
  var selectedPart = selectedPartState[0];
  var setSelectedPart = selectedPartState[1];
  var showSampleState = useState(false);
  var showPartsState = useState(true);
  var showParts = showPartsState[0];
  var setShowParts = showPartsState[1];
  var confirmClearState = useState(0);
  var confirmClear = confirmClearState[0];
  var setConfirmClear = confirmClearState[1];
  var showSample = showSampleState[0];
  var setShowSample = showSampleState[1];
  var catMap = useMemo(function() {
    var m = {};
    for (var i = 0; i < catalog.length; i++) { m[catalog[i].id] = catalog[i]; }
    return m;
  }, []);
  var comps = [];
  var compIds = project.components || [];
  for (var ci = 0; ci < compIds.length; ci++) {
    var cc = catMap[compIds[ci]];
    if (cc) comps.push(cc);
  }
  var required = project.wires || [];
  var done = isComplete(wires, required);
  var selComp = sel ? compOfPin(sel, comps) : null;
  var selLabel = sel ? labelOfPin(sel, comps) : '';
  var needForSel = [];
  if (sel) {
    for (var ni = 0; ni < required.length; ni++) {
      if (required[ni][0] === sel || required[ni][1] === sel) needForSel.push(required[ni]);
    }
  }
  var targetPinsForSel = [];
  for (var ti = 0; ti < needForSel.length; ti++) {
    targetPinsForSel.push(needForSel[ti][0] === sel ? needForSel[ti][1] : needForSel[ti][0]);
  }
  function wireForPin(pid) {
    for (var i = 0; i < wires.length; i++) {
      if (wires[i][0] === pid || wires[i][1] === pid) return wires[i];
    }
    for (var j = 0; j < required.length; j++) {
      if (required[j][0] === pid || required[j][1] === pid) return required[j];
    }
    return null;
  }
  function colorForPin(pid) {
    var w = wireForPin(pid);
    if (!w) return null;
    var isWired = false;
    for (var i = 0; i < wires.length; i++) {
      if ((wires[i][0] === w[0] && wires[i][1] === w[1]) || (wires[i][0] === w[1] && wires[i][1] === w[0])) isWired = true;
    }
    if (isWired) return wireColor(w[0], w[1]);
    return null;
  }
  function colorName(c) {
    if (c === '#EF4444') return 'ĐỎ';
    if (c === '#111827') return 'ĐEN';
    if (c === '#F59E0B') return 'VÀNG';
    if (c === '#2563EB') return 'XANH DƯƠNG';
    return 'XANH LÁ';
  }
  var localPlacedState = useState({});
  var localPlaced = localPlacedState[0];
  var setLocalPlaced = localPlacedState[1];
  var placedMap = placed || localPlaced;
  function setPlacedMap(p) {
    if (setPlaced) setPlaced(p);
    else setLocalPlaced(p);
  }
  var frame = ASSEMBLY[project.id] || ASSEMBLY['tuoi-cay'];
  var slots = frame.slots;
  var placedCount = 0;
  for (var si = 0; si < slots.length; si++) {
    if (placedMap[slots[si].key]) placedCount++;
  }
  var assemblyDone = placedCount === slots.length;
  var unplacedParts = [];
  for (var ui = 0; ui < slots.length; ui++) {
    if (!placedMap[slots[ui].key]) {
      var up = catMap[slots[ui].compId];
      if (up) unplacedParts.push(up);
    }
  }
  function tryPlace(slotKey, compId) {
    var slot = null;
    for (var i = 0; i < slots.length; i++) { if (slots[i].key === slotKey) slot = slots[i]; }
    if (!slot) return;
    if (placedMap[slotKey]) {
      show('Ô này đã có đồ rồi! Bấm Gỡ ra nếu muốn lắp lại.');
      return;
    }
    if (slot.compId !== compId) {
      var need = catMap[slot.compId];
      var got = catMap[compId];
      var needName = need ? kidCompName(need.name) : '';
      var gotName = got ? kidCompName(got.name) : '';
      show('Chưa đúng! Ô này cần ' + needName + ' — bé đang cầm ' + gotName + '. Thử lại nhé!');
      return;
    }
    var np = {};
    for (var k in placedMap) { np[k] = placedMap[k]; }
    np[slotKey] = compId;
    setPlacedMap(np);
    setSelectedPart(null);
    var isDone = true;
    for (var s2 = 0; s2 < slots.length; s2++) { if (!np[slots[s2].key]) isDone = false; }
    if (isDone) show('🎉 Lắp xong hết rồi! Giờ xuống Nối dây nhé!');
    else {
      var cnt = 0;
      for (var kk in np) cnt++;
      var compName = catMap[compId] ? kidCompName(catMap[compId].name) : '';
      show('Đúng rồi! Đã lắp ' + compName + ' — còn ' + (slots.length - cnt) + ' ô nữa!');
    }
  }
  function removePlaced(slotKey) {
    var np = {};
    for (var k in placedMap) { if (k !== slotKey) np[k] = placedMap[k]; }
    setPlacedMap(np);
    show('Đã gỡ ra. Lắp lại nhé!');
  }
  // 9.1: Go day noi nham - be co the go bat cu day nao
  function removeWire(a, b) {
    var nw = [];
    for (var i = 0; i < wires.length; i++) {
      var w = wires[i];
      if ((w[0] === a && w[1] === b) || (w[0] === b && w[1] === a)) continue;
      nw.push(w);
    }
    setWires(nw);
    setSel(null);
    show('Da go day ra! Be noi lai nhe.');
  }
  function removeWireAt(idx) {
    var nw = [];
    for (var j = 0; j < wires.length; j++) { if (j !== idx) nw.push(wires[j]); }
    setWires(nw);
    setSel(null);
    show('Da go day ra! Be noi lai nhe.');
  }
  function undoLastWire() {
    if (wires.length === 0) { show('Chua co day nao de go.'); return; }
    var nw = wires.slice(0, wires.length - 1);
    setWires(nw);
    setSel(null);
    show('Da go day cuoi ra!');
  }
  function removeAllWires() {
    if (wires.length === 0) { show('Chua co day nao.'); return; }
    setWires([]);
    setSel(null);
    show('Da go het day! Be noi lai tu dau nhe.');
  }
  function wiresForPin(pid) {
    var out = [];
    for (var i = 0; i < wires.length; i++) { if (wires[i][0] === pid || wires[i][1] === pid) out.push(wires[i]); }
    return out;
  }
  function doConnect(a, b) {
    if (a === b) { setSel(null); return; }
    var exists = false;
    for (var i = 0; i < wires.length; i++) {
      if ((wires[i][0] === a && wires[i][1] === b) || (wires[i][0] === b && wires[i][1] === a)) exists = true;
    }
    if (exists) { show('Day nay da noi roi! Be bam vao day o duoi de go ra neu muon noi lai.'); setSel(null); return; }
    var nw = [];
    for (var j = 0; j < wires.length; j++) nw.push(wires[j]);
    nw.push([a, b]);
    setWires(nw);
    var isNeed = false;
    for (var k = 0; k < required.length; k++) {
      if ((required[k][0] === a && required[k][1] === b) || (required[k][0] === b && required[k][1] === a)) isNeed = true;
    }
    if (isNeed) show('Ting! Đúng rồi! Đã nối ' + nw.length + '/' + required.length + ' dây');
    else show('Đã nối dây (' + nw.length + '/' + required.length + '). Dây này không bắt buộc nhưng vẫn được.');
    setSel(null);
  }
  function pinClick(pid) {
    if (!sel) { setSel(pid); return; }
    if (sel === pid) { setSel(null); return; }
    // 9.1: Bam lai 2 dau cua day da noi -> go day do ra (chong nham)
    for (var k = 0; k < wires.length; k++) {
      if ((wires[k][0] === sel && wires[k][1] === pid) || (wires[k][0] === pid && wires[k][1] === sel)) { removeWire(sel, pid); return; }
    }
    doConnect(sel, pid);
  }
  function posForComp(idx) {
    var col = idx % 3;
    var row = Math.floor(idx / 3);
    return {x: 60 + col * 320, y: 80 + row * 320, cx: 170 + col * 320, cy: 160 + row * 320};
  }
  function posForPin(pid) {
    var c = compOfPin(pid, comps);
    if (!c) return {x: 0, y: 0};
    var idx = -1;
    for (var i = 0; i < comps.length; i++) { if (comps[i].id === c.id) idx = i; }
    var base = posForComp(idx);
    var pIdx = -1;
    for (var j = 0; j < c.pins.length; j++) { if (pinId(c.id, c.pins[j]) === pid) pIdx = j; }
    var off = (pIdx % 4) * 60 - 60;
    return {x: base.cx + off, y: base.y + 250};
  }

  return (
    <div style={{maxWidth: 1440, margin: '0 auto', padding: 16}}>
      <div style={{display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap'}}>
        <button onClick={function() { setTab('work'); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: tab === 'work' ? project.color : '#F1F5F9', color: tab === 'work' ? '#fff' : '#0F172A', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>🧩 Màn 1: Lắp + Nối dây</button>
        <button onClick={function() { setTab('full'); }} style={{padding: '16px 20px', borderRadius: 999, border: 0, background: tab === 'full' ? project.color : '#F1F5F9', color: tab === 'full' ? '#fff' : '#0F172A', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>👀 Xem tất cả đồ</button>
      </div>
      {tab === 'full' && <div style={{background: '#fff', borderRadius: 24, padding: 20, border: '3px solid #E2E8F0'}}><Catalog /></div>}
      {tab === 'work' && (
        <div>
          <div style={{background: '#fff', border: '4px solid ' + project.color, borderRadius: 24, padding: 20, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap'}}>
            <div style={{fontSize: 56}}>{project.emoji}</div>
            <div style={{flex: 1, minWidth: 280}}>
              <b style={{fontSize: 26}}>Màn 1: Lắp + Nối dây</b>
              <div style={{fontSize: 19, color: '#475569', marginTop: 4, lineHeight: 1.5}}>Làm 3 bước là xong. Mỗi bước 1 câu thôi.</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12}}>
                <b style={{fontSize: 20}}>Đã lắp: {placedCount}/{slots.length} • Đã nối: {wires.length}/{required.length}</b>
                <div style={{flex: 1, height: 24, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden'}}><div style={{height: '100%', background: '#22C55E', width: (required.length ? (wires.length / required.length * 100) : 0) + '%'}} /></div>
                <span style={{fontSize: 24}}>{assemblyDone && done ? '🎉' : '🧩'}</span>
              </div>
            </div>
            <div style={{display: 'flex', gap: 10}}>
              <button style={{fontSize: 18, padding: '16px 18px', borderRadius: 16, border: '3px solid #E2E8F0', background: '#fff', fontWeight: 800, cursor: 'pointer'}} onClick={function() { if (!confirmClear) { setConfirmClear(1); show('Bấm thêm 1 lần nữa để xóa hết — bé chắc chưa?'); setTimeout(function() { setConfirmClear(0); }, 3000); return; } setWires([]); setPlacedMap({}); setSel(null); setConfirmClear(0); show('Đã xóa hết — chơi lại từ đầu'); }}>🔄 Chơi lại</button>
              <button disabled={!(assemblyDone && done)} onClick={onNext} style={{fontSize: 20, padding: '16px 20px', borderRadius: 16, border: 0, background: (assemblyDone && done) ? project.color : '#E2E8F0', color: (assemblyDone && done) ? '#fff' : '#64748B', fontWeight: 800, cursor: 'pointer'}}>▶ Sang Màn 2</button>
            </div>
          </div>

          <div style={{display: 'flex', gap: 10, marginTop: 14}}>
            <button onClick={function() { setAssemblyTab('assembly'); }} style={{flex: 1, padding: 20, borderRadius: 20, border: 0, background: assemblyTab === 'assembly' ? project.color : '#F1F5F9', color: assemblyTab === 'assembly' ? '#fff' : '#0F172A', fontWeight: 800, fontSize: 22, cursor: 'pointer'}}>1️⃣ Lắp đồ<br /><span style={{fontSize: 18}}>{placedCount}/{slots.length} {assemblyDone ? '✅' : ''}</span></button>
            <button onClick={function() { if (!assemblyDone) { show('Lắp xong hết mới nối dây được nhé! Còn ' + (slots.length - placedCount) + ' ô nữa.'); return; } setAssemblyTab('wiring'); }} style={{flex: 1, padding: 20, borderRadius: 20, border: 0, background: assemblyTab === 'wiring' ? project.color : assemblyDone ? '#22C55E' : '#E2E8F0', color: assemblyTab === 'wiring' || assemblyDone ? '#fff' : '#64748B', fontWeight: 800, fontSize: 22, cursor: 'pointer'}}>2️⃣ Nối dây<br /><span style={{fontSize: 18}}>{wires.length}/{required.length} {assemblyDone ? '' : '🔒 Chưa mở'}</span></button>
            <button onClick={function() { if (!(assemblyDone && done)) { show('Làm xong Bước 1 + 2 mới xem được ảnh thật!'); return; } setAssemblyTab('done'); }} style={{flex: 1, padding: 20, borderRadius: 20, border: 0, background: assemblyTab === 'done' ? project.color : (assemblyDone && done) ? '#22C55E' : '#E2E8F0', color: assemblyTab === 'done' || (assemblyDone && done) ? '#fff' : '#64748B', fontWeight: 800, fontSize: 22, cursor: 'pointer'}}>3️⃣ Xem ảnh thật<br /><span style={{fontSize: 18}}>{(assemblyDone && done) ? '✅ Mở rồi' : '🔒 Chưa mở'}</span></button>
          </div>

          {assemblyTab === 'assembly' && (
            <div>
              <div style={{background: '#FEF3C7', borderRadius: 20, padding: 20, marginTop: 14, display: 'flex', gap: 12, alignItems: 'center'}}>
                <span style={{fontSize: 44}}>👆</span>
                <div>
                  <b style={{fontSize: 22}}>Cách chơi:</b>
                  <div style={{fontSize: 20, lineHeight: 1.5, marginTop: 4}}>Bấm đồ ở hộp bên trái, rồi bấm ô trống ở giữa. Không cần kéo, không cần kéo lên kéo xuống!</div><button onClick={function() { setShowParts(!showParts); }} style={{marginTop: 10, padding: '12px 16px', borderRadius: 999, border: 0, background: showParts ? '#0F172A' : '#F59E0B', color: '#fff', fontWeight: 800, fontSize: 18, cursor: 'pointer', minHeight: 48}}>{showParts ? '◀ Ẩn Hộp đồ' : '🧰 Hiện Hộp đồ'}</button>
                </div>
              </div>
              {project.id === 'tuoi-cay' && (
                <div style={{marginTop: 12}}>
                  <button onClick={function() { setShowSample(!showSample); }} style={{padding: '16px 20px', borderRadius: 16, border: 0, background: '#2563EB', color: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>{showSample ? 'Ẩn ảnh mẫu' : '📸 Xem ảnh mẫu ngoài đời'}</button>
                  {showSample && <div style={{marginTop: 10, background: '#fff', borderRadius: 20, padding: 14}}><img src="/components/tuoi-cay-mau.png" alt="Mẫu tưới cây ngoài đời" style={{width: '100%', maxWidth: 520, borderRadius: 14, display: 'block'}} /><div style={{fontSize: 18, color: '#475569', marginTop: 10, lineHeight: 1.5}}>Ảnh thật: Bơm bên phải, Relay xanh bên trái. Bé lắp giống vậy là đúng!</div></div>}
                </div>
              )}
              <div style={{display: 'flex', gap: 16, alignItems: 'flex-start', marginTop: 14, flexWrap: 'wrap'}}><div style={{flex: '1 1 500px', borderRadius: 24, padding: 20, background: '#F8FAFC', border: '4px solid #CBD5E1'}}>
                <div style={{textAlign: 'center', fontWeight: 800, fontSize: 22, marginBottom: 14}}>{frame.board}</div>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14}}>
                  {slots.map(function(s, idx) {
                    var pid = placedMap[s.key];
                    var comp = pid ? catMap[pid] : null;
                    return (
                      <div key={s.key} onClick={function() { if (selectedPart) tryPlace(s.key, selectedPart); }} style={{background: '#fff', border: comp ? '4px solid #22C55E' : '4px dashed #CBD5E1', borderRadius: 20, padding: 16, minHeight: 240, cursor: 'pointer'}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <b style={{fontSize: 20}}>{s.label}</b>
                          {comp && <button onClick={function(e) { e.stopPropagation(); removePlaced(s.key); }} style={{border: 0, background: '#FEE2E2', borderRadius: 999, padding: '10px 14px', cursor: 'pointer', fontSize: 16, fontWeight: 800}}>Gỡ ra</button>}
                        </div>
                        <div style={{fontSize: 16, color: '#64748B', marginTop: 4}}>{s.hint}</div>
                        {comp ? (
                          <div style={{marginTop: 10}}>
                            <img src={comp.image} alt={comp.name} style={{width: '100%', height: 120, objectFit: 'cover', borderRadius: 12}} />
                            <div style={{fontWeight: 800, fontSize: 20, marginTop: 8}}>{comp.emoji} {kidCompName(comp.name)}</div>
                            <div style={{fontSize: 14, color: '#64748B'}}>{comp.name}</div>
                            <div style={{display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10}}>
                              {comp.pins.map(function(p) {
                                var pid2 = pinId(comp.id, p);
                                var col = colorForPin(pid2);
                                var isTarget = targetPinsForSel.indexOf(pid2) >= 0;
                                var isSel = sel === pid2;
                                return (
                                  <button key={pid2} onClick={function(e) { e.stopPropagation(); pinClick(pid2); }} style={{padding: '14px 16px', borderRadius: 999, border: isSel ? '4px solid #111827' : isTarget ? '4px solid #22C55E' : '3px solid #E2E8F0', background: isSel ? '#FEF3C7' : isTarget ? '#DCFCE7' : col ? '#fff' : '#F8FAFC', cursor: 'pointer', fontSize: 18, fontWeight: 800, minHeight: 56}}>
                                    {col ? <span style={{display: 'inline-block', width: 16, height: 16, borderRadius: 99, background: col, border: '1px solid #CBD5E1', marginRight: 6}} /> : null}
                                    {kidPinEmoji(p)} {kidPinName(p)}
                                    <span style={{display: 'block', fontSize: 12, color: '#64748B', fontWeight: 600}}>{p}</span>
                                    {isTarget ? ' 👉 Bấm vào đây' : ''}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div style={{marginTop: 10, textAlign: 'center', padding: 20, background: '#F8FAFC', borderRadius: 14}}>
                            <div style={{fontSize: 48}}>＋</div>
                            <div style={{fontSize: 18, color: '#64748B', lineHeight: 1.5}}>Bấm đồ ở dưới<br />rồi bấm vào đây</div>
                            <div style={{fontSize: 16, color: '#2563EB', fontWeight: 800, marginTop: 6}}>Cần: {catMap[s.compId] ? kidCompName(catMap[s.compId].name) : ''}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              {showParts && <div style={{width: 330, flexShrink: 0, flexBasis: 330, order: -1, position: 'sticky', top: 16, maxHeight: 'calc(100vh - 32px)', overflowY: 'auto', background: '#fff', borderRadius: 20, padding: 18, border: '4px solid #0F172A', boxShadow: '0 8px 24px rgba(0,0,0,0.12)'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><b style={{fontSize: 22}}>🧰 Hộp đồ</b><button onClick={function() { setShowParts(false); }} style={{border: 0, background: '#F1F5F9', width: 44, height: 44, borderRadius: 99, fontSize: 20, cursor: 'pointer'}}>✕</button></div><div style={{fontSize: 17, lineHeight: 1.5, color: '#475569', marginTop: 6}}>Bấm 1 đồ ở đây, rồi bấm ô trống ở giữa. Hộp luôn ở bên trái, không cần kéo lên xuống.</div>
                <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12}}>
                  {unplacedParts.map(function(c) {
                    var isSelPart = selectedPart === c.id;
                    return (
                      <div key={c.id} onClick={function() { setSelectedPart(isSelPart ? null : c.id); }} style={{width: '100%', background: isSelPart ? '#FEF3C7' : '#fff', border: isSelPart ? '4px solid #F59E0B' : '3px solid #E2E8F0', borderRadius: 18, padding: 12, cursor: 'pointer', textAlign: 'center'}}>
                        <img src={c.image} alt={c.name} style={{width: '100%', height: 110, objectFit: 'cover', borderRadius: 12}} />
                        <div style={{fontWeight: 800, fontSize: 19, marginTop: 8}}>{c.emoji} {kidCompName(c.name)}</div>
                        <div style={{fontSize: 14, color: '#64748B'}}>{c.name}</div>
                        {isSelPart && <div style={{fontSize: 16, fontWeight: 800, color: '#D97706', marginTop: 6}}>👉 Đang cầm — bấm ô trống!</div>}
                      </div>
                    );
                  })}
                  {unplacedParts.length === 0 && <div style={{fontSize: 20}}>🎉 Lắp xong hết rồi! Sang Bước 2: Nối dây.</div>}
                </div>
              </div>}</div>
              {!showParts && <button onClick={function() { setShowParts(true); }} style={{padding: '18px 20px', borderRadius: 999, border: 0, background: '#F59E0B', color: '#fff', fontWeight: 800, fontSize: 20, cursor: 'pointer', marginBottom: 12}}>🧰 Hộp đồ ({unplacedParts.length})</button>}
            </div>
          )}

          {assemblyTab === 'wiring' && (
            <div style={{background: '#ECFDF5', border: '4px solid #22C55E', borderRadius: 24, padding: 22, marginTop: 14}}>
              <b style={{fontSize: 26}}>2️⃣ Nối dây — 2 đầu cùng màu là 1 dây</b>
              <div style={{fontSize: 20, lineHeight: 1.6, marginTop: 8}}>Bấm 1 chấm ở trên, rồi bấm chấm nó cần nối tới. Chấm cần nối sẽ nhấp nháy xanh.</div>
              <div style={{background: '#FEF3C7', borderRadius: 16, padding: 16, marginTop: 14}}>
                <b style={{fontSize: 20}}>Dây cần nối ({wires.length}/{required.length}):</b>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12}}>
                  {required.map(function(w, i) {
                    var ok = false;
                    for (var k = 0; k < wires.length; k++) { if ((wires[k][0] === w[0] && wires[k][1] === w[1]) || (wires[k][0] === w[1] && wires[k][1] === w[0])) ok = true; }
                    var col = wireColor(w[0], w[1]);
                    var ca = compOfPin(w[0], comps);
                    var cb = compOfPin(w[1], comps);
                    var la = labelOfPin(w[0], comps);
                    var lb = labelOfPin(w[1], comps);
                    return (
                      <span key={i} style={{background: ok ? '#DCFCE7' : '#fff', border: '3px solid #E2E8F0', borderRadius: 16, padding: '12px 14px', fontSize: 18, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8}}>
                        <span style={{width: 20, height: 20, borderRadius: 99, background: col, border: '1px solid #CBD5E1'}} />
                        {ca ? kidCompName(ca.name) : ''} {kidPinEmoji(la)} — {cb ? kidCompName(cb.name) : ''} {kidPinEmoji(lb)} {ok ? '✅' : '○'}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div style={{background: '#fff', borderRadius: 16, padding: 16, marginTop: 14, border: '3px solid #E2E8F0'}}>
                <b style={{fontSize: 20}}>🔌 Dây bé đã nối ({wires.length}) — bấm ✕ để gỡ dây nối nhầm</b>
                <div style={{fontSize: 17, color: '#475569', marginTop: 6, lineHeight: 1.5}}>Nối nhầm cũng không sao! Bấm <b>✕</b> ở dây đó để gỡ ra, rồi nối lại. Bấm lại 2 đầu của dây đã nối cũng gỡ được.</div>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12}}>
                  {wires.length === 0 && <span style={{fontSize: 18, color: '#64748B'}}>Chưa có dây nào. Bấm 1 chấm ở trên rồi bấm chấm xanh.</span>}
                  {wires.map(function(w, wi) {
                    var isNeed2 = false;
                    for (var kk = 0; kk < required.length; kk++) { if ((required[kk][0] === w[0] && required[kk][1] === w[1]) || (required[kk][0] === w[1] && required[kk][1] === w[0])) isNeed2 = true; }
                    var col2 = wireColor(w[0], w[1]);
                    var ca2 = compOfPin(w[0], comps); var cb2 = compOfPin(w[1], comps);
                    var la2 = labelOfPin(w[0], comps); var lb2 = labelOfPin(w[1], comps);
                    return (
                      <span key={wi} style={{background: isNeed2 ? '#DCFCE7' : '#FEE2E2', border: '3px solid #E2E8F0', borderRadius: 16, padding: '10px 12px', fontSize: 17, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8}}>
                        <span style={{width: 18, height: 18, borderRadius: 99, background: col2, border: '1px solid #CBD5E1'}} />
                        {ca2 ? kidCompName(ca2.name) : ''} {kidPinEmoji(la2)} — {cb2 ? kidCompName(cb2.name) : ''} {kidPinEmoji(lb2)} {isNeed2 ? '✅' : '❌ Sai'}
                        <button onClick={function() { removeWireAt(wi); }} style={{border: 0, background: '#fff', borderRadius: 999, width: 32, height: 32, fontSize: 16, fontWeight: 800, cursor: 'pointer'}}>✕</button>
                      </span>
                    );
                  })}
                </div>
                <div style={{display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap'}}>
                  <button onClick={undoLastWire} style={{padding: '14px 16px', borderRadius: 999, border: '2px solid #E2E8F0', background: '#fff', fontWeight: 800, fontSize: 18, cursor: 'pointer'}}>↩️ Gỡ dây cuối</button>
                  <button onClick={removeAllWires} style={{padding: '14px 16px', borderRadius: 999, border: '2px solid #E2E8F0', background: '#fff', fontWeight: 800, fontSize: 18, cursor: 'pointer'}}>🗑️ Gỡ hết dây</button>
                </div>
              </div>
              <div style={{textAlign: 'center', marginTop: 16}}>
                <button onClick={function() { setAssemblyTab('assembly'); }} style={{padding: '16px 20px', borderRadius: 16, border: 0, background: '#F1F5F9', fontWeight: 800, fontSize: 20, cursor: 'pointer', marginRight: 10}}>← Về Bước 1</button>
                <button disabled={!done} onClick={function() { setAssemblyTab('done'); }} style={{padding: '16px 20px', borderRadius: 16, border: 0, background: done ? project.color : '#E2E8F0', color: done ? '#fff' : '#64748B', fontWeight: 800, fontSize: 20, cursor: 'pointer'}}>Nối xong! Xem ảnh thật →</button>
              </div>
              <div style={{fontSize: 16, color: '#475569', marginTop: 12, textAlign: 'center'}}>Muốn nối? Lên trên, bấm 1 chấm rồi bấm chấm xanh nhấp nháy. Nối nhầm thì bấm ✕ ở dây đó để gỡ.</div>
            </div>
          )}

          {assemblyTab === 'done' && (
            <div style={{background: '#ECFDF5', border: '4px solid #22C55E', borderRadius: 24, padding: 22, marginTop: 14}}>
              <b style={{fontSize: 26}}>3️⃣ Ảnh thật — sản phẩm thật</b>
              <div style={{fontSize: 20, lineHeight: 1.6, marginTop: 8}}>Đây là ảnh thật sau khi lắp xong — KHÔNG phải hình lắp ráp. Ảnh chỉ để xem, không xoay, không lật.</div>
              <div style={{marginTop: 14}}>
                <RealPhotoViewer project={project} comps={comps} assembledImg={(ASSEMBLED[project.id] || ASSEMBLED['tuoi-cay']).img} assembledCaption={(ASSEMBLED[project.id] || ASSEMBLED['tuoi-cay']).caption} />
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14}}>
                <div style={{background: '#fff', borderRadius: 16, padding: 16, border: '3px solid #E2E8F0'}}><b style={{fontSize: 20}}>👀 Kiểm tra nhanh:</b><div style={{fontSize: 18, lineHeight: 1.6, marginTop: 8}}>1. Đủ {slots.length} đồ chưa?<br />2. 2 đầu dây cùng màu chưa?<br />3. Giống ảnh thật chưa?</div></div>
                <div style={{background: '#FEF3C7', borderRadius: 16, padding: 16, border: '3px solid #F59E0B'}}><b style={{fontSize: 20}}>💡 Sao khác hình lúc lắp?</b><div style={{fontSize: 18, lineHeight: 1.6, marginTop: 8}}>Lúc lắp, bé nhìn hình từng đồ rời ra để biết đặt ở đâu.<br />Giờ là ảnh thật sau khi lắp xong — đồ đã gắn chung, dây đã nối gọn. Bé so 2 hình sẽ thấy: đồ giống nhau, chỉ khác cách nhìn.</div></div>
              </div>
              <div style={{textAlign: 'center', marginTop: 18}}><button onClick={onNext} style={{padding: '20px 28px', borderRadius: 18, border: 0, background: project.color, color: '#fff', fontWeight: 800, fontSize: 22, cursor: 'pointer'}}>🎉 Xong! Sang Màn 2</button></div>
            </div>
          )}

          {sel && selComp && (
            <div style={{marginTop: 16, background: '#fff', borderRadius: 22, padding: 20, border: '4px solid #22C55E'}}>
              <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
                <img src={selComp.image} alt={selComp.name} style={{width: 140, height: 100, objectFit: 'cover', borderRadius: 14}} />
                <div style={{flex: 1}}><b style={{fontSize: 24}}>{selComp.emoji} {kidCompName(selComp.name)} — {kidPinEmoji(selLabel)} {kidPinName(selLabel)}</b><div style={{fontSize: 18, lineHeight: 1.5, color: '#475569', marginTop: 4}}>Bé vừa bấm chấm này. Giờ tìm chấm cần nối tới ở dưới.</div>
                {wiresForPin(sel).length > 0 && <div style={{marginTop: 10, background: '#FEF3C7', borderRadius: 12, padding: 12}}>
                  <b style={{fontSize: 18}}>⚠️ Chấm này đã có dây:</b>
                  {wiresForPin(sel).map(function(w, wi) {
                    var other = w[0] === sel ? w[1] : w[0];
                    var oc = compOfPin(other, comps); var ol = labelOfPin(other, comps);
                    return (
                      <div key={wi} style={{display: 'flex', gap: 10, alignItems: 'center', marginTop: 8}}>
                        <span style={{fontSize: 17, flex: 1}}>→ {oc ? kidCompName(oc.name) : ''} {kidPinEmoji(ol)} {kidPinName(ol)}</span>
                        <button onClick={function() { removeWire(w[0], w[1]); }} style={{padding: '10px 14px', borderRadius: 999, border: 0, background: '#EF4444', color: '#fff', fontWeight: 800, cursor: 'pointer'}}>✕ Gỡ dây này</button>
                      </div>
                    );
                  })}
                  <div style={{fontSize: 16, color: '#92400E', marginTop: 6}}>Nếu nối nhầm, bấm Gỡ rồi nối lại nhé!</div>
                </div>}
                </div>
                <button onClick={function() { setSel(null); }} style={{border: 0, background: '#F1F5F9', width: 56, height: 56, borderRadius: 99, fontSize: 24, cursor: 'pointer'}}>✕</button>
              </div>
              <div style={{marginTop: 18}}>
                <b style={{fontSize: 22}}>Cần nối tới:</b>
                {needForSel.map(function(w, i) {
                  var target = w[0] === sel ? w[1] : w[0];
                  var tc = compOfPin(target, comps);
                  var tl = labelOfPin(target, comps);
                  var col = wireColor(sel, target);
                  return (
                    <div key={i} style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 14, background: '#DCFCE7', border: '4px solid #22C55E', borderRadius: 20, padding: 14}}>
                      <img src={tc ? tc.image : ''} alt={tc ? tc.name : ''} style={{width: 100, height: 80, objectFit: 'cover', borderRadius: 12}} />
                      <div style={{flex: 1}}>
                        <b style={{fontSize: 22}}>{tc ? kidCompName(tc.name) : ''} — {kidPinEmoji(tl)} {kidPinName(tl)}</b>
                        <div style={{fontSize: 18, lineHeight: 1.5, color: '#475569'}}>Tìm <b>{tc ? kidCompName(tc.name) : ''}</b> ở trên, bấm chấm <b>{kidPinName(tl)}</b>. Dây màu <span style={{color: col, fontWeight: 800}}>{colorName(col)}</span> sẽ tự vẽ.</div>
                      </div>
                      <button onClick={function() { doConnect(sel, target); }} style={{background: '#22C55E', color: '#fff', border: 0, borderRadius: 16, padding: '18px 22px', fontSize: 20, fontWeight: 800, cursor: 'pointer'}}>Nối luôn!</button>
                    </div>
                  );
                })}
                <p style={{fontSize: 18, color: '#475569', marginTop: 14, lineHeight: 1.6}}>Hoặc bé tự tìm ở trên: chấm đang nhấp nháy xanh + chữ "Bấm vào đây" là chấm cần nối.</p>
              </div>
              <button onClick={function() { setSel(null); }} style={{width: '100%', padding: 18, borderRadius: 16, border: 0, background: '#F1F5F9', fontSize: 20, fontWeight: 800, cursor: 'pointer', marginTop: 16}}>Đóng — tự tìm ở trên</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}