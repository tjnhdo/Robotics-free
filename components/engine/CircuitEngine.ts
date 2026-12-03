// CircuitEngine: kiem tra day noi da du chua - so sanh khong phan biet thu tu, khong phan biet chieu.
export function norm(w:[string,string]){ return [w[0].toLowerCase(), w[1].toLowerCase()].sort().join('<->'); }
export function isComplete(wires:[string,string][], required:[string,string][]){
  if(!required || required.length===0) return wires.length>0;
  const have=new Set(wires.map(norm));
  return required.every(r=>have.has(norm(r)));
}
export function missingWires(wires:[string,string][], required:[string,string][]){
  const have=new Set(wires.map(norm));
  return required.filter(r=>!have.has(norm(r)));
}
export function wireColor(a:string, b:string){
  const s=(a+' '+b).toLowerCase();
  if(s.includes('5v')||s.includes('vcc')||s.includes('plus')) return '#EF4444';
  if(s.includes('gnd')||s.includes('minus')) return '#111827';
  if(s.includes('trig')||s.includes('echo')) return '#F59E0B';
  if(s.includes('a0')||s.includes('data')||s.includes('out')||s.includes('signal')) return '#2563EB';
  return '#22C55E';
}
