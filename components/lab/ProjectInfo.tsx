'use client';
import {useState} from 'react';
import catalog from '@/data/catalog.json';
export default function ProjectInfo(props) {
  var project = props.project;
  var shortTitle = props.shortTitle || project.title;
  var openState = useState(false);
  var open = openState[0];
  var setOpen = openState[1];
  var comps = [];
  var ids = project.components || [];
  for (var i = 0; i < ids.length; i++) {
    for (var j = 0; j < catalog.length; j++) { if (catalog[j].id === ids[i]) comps.push(catalog[j]); }
  }
  var showComps = comps.slice(0, 3);
  return (
    <div style={{background: '#fff', border: '3px solid #E2E8F0', borderRadius: 24, overflow: 'hidden', margin: '16px auto', maxWidth: 1440}}>
      <button onClick={function() { setOpen(!open); }} style={{width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px', border: 0, background: open ? project.color : '#fff', color: open ? '#fff' : '#0F172A', cursor: 'pointer', textAlign: 'left'}}>
        <span style={{fontSize: 44}}>{project.emoji}</span>
        <span style={{flex: 1}}>
          <b style={{fontSize: 24, display: 'block'}}>{shortTitle} — Bé cần làm gì?</b>
          <span style={{fontSize: 18, opacity: 0.9}}>{open ? 'Bấm để thu lại' : 'Bấm để xem — chỉ 2 câu thôi'}</span>
        </span>
        <span style={{fontSize: 28}}>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div style={{padding: 20}}>
          <div style={{background: '#FEF3C7', borderRadius: 20, padding: 20}}>
            <div style={{fontSize: 20, lineHeight: 1.6}}>{project.story}</div>
            <div style={{fontSize: 22, fontWeight: 800, marginTop: 12}}>🏆 Thắng khi: {project.win}</div>
          </div>
          <div style={{display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap'}}>
            {showComps.map(function(c) {
              return (
                <div key={c.id} style={{flex: '1 1 200px', border: '3px solid #E2E8F0', borderRadius: 20, overflow: 'hidden', background: '#fff'}}>
                  <img src={c.image} alt={c.name} style={{width: '100%', height: 140, objectFit: 'cover', display: 'block'}} />
                  <div style={{padding: 14}}>
                    <b style={{fontSize: 20}}>{c.emoji} {c.name}</b>
                    <div style={{fontSize: 16, lineHeight: 1.5, color: '#475569', marginTop: 6}}>{c.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{marginTop: 14, background: '#DCFCE7', padding: 16, borderRadius: 16, fontSize: 18, lineHeight: 1.6}}>✅ Đọc xong rồi? Thu lại rồi xuống <b>Màn 1</b> để chơi.</div>
        </div>
      )}
    </div>
  );
}
