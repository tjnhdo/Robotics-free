'use client';
export default function RealPhotoViewer(props) {
  var project = props.project; var assembledImg = props.assembledImg; var assembledCaption = props.assembledCaption; var comps = props.comps || [];
  return (
    <div style={{background: '#fff', borderRadius: 24, padding: 20, border: '4px solid #22C55E'}}> 
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10}}> <b style={{fontSize: 24}}>Anh that — San pham that</b> <span style={{fontSize: 16, fontWeight: 800, background: '#DCFCE7', padding: '8px 14px', borderRadius: 999}}>Chi de xem — Khong xoay</span> </div>
      <div style={{fontSize: 18, lineHeight: 1.6, color: '#475569', marginTop: 8}}>Day la anh that sau khi lap xong. Anh giu nguyen, khong xoay, khong lat, khong phong to xoay vong. Be so voi do be lap de biet da giong chua.</div>
      <div style={{marginTop: 16, borderRadius: 20, overflow: 'hidden', border: '4px solid #E2E8F0'}}> <img src={assembledImg} alt={'Anh that ' + project.title} style={{width: '100%', height: 'auto', display: 'block', transform: 'none', userSelect: 'none'}} /> </div>
      <div style={{padding: '16px 0', fontSize: 18, lineHeight: 1.6}}>{assembledCaption}</div>
      <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}> {comps.map(function(c) { return <span key={c.id} style={{background: '#EFF6FF', border: '2px solid #BFDBFE', borderRadius: 999, padding: '8px 12px', fontSize: 16, fontWeight: 700}}>{c.emoji} {c.name}</span>; })} </div>
      <div style={{marginTop: 16, background: '#F8FAFC', borderRadius: 16, padding: 16, border: '3px solid #E2E8F0'}}> <b style={{fontSize: 20}}>Kiem tra nhanh:</b> <div style={{fontSize: 18, lineHeight: 1.6, marginTop: 8}}>1. Du do chua?<br />2. Day noi giong anh chua?<br />3. Neu chua giong, quay lai Man 1 go day noi nham ra roi noi lai.</div> </div>
    </div>
  );
}