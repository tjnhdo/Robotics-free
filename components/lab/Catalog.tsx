'use client';
import {useState} from 'react';
import catalog from '@/data/catalog.json';
export default function Catalog(props) {
  var qState = useState('');
  var q = qState[0];
  var setQ = qState[1];
  var list = [];
  for (var i = 0; i < catalog.length; i++) {
    var c = catalog[i];
    if (q && c.name.toLowerCase().indexOf(q.toLowerCase()) < 0 && c.desc.toLowerCase().indexOf(q.toLowerCase()) < 0) continue;
    if (props.filterProject && c.usedIn.indexOf(props.filterProject) < 0) continue;
    list.push(c);
  }
  return (
    <div>
      <input value={q} onChange={function(e) { setQ(e.target.value); }} placeholder="🔍 Tìm đồ: bơm, quạt, mắt..." style={{width: '100%', padding: 18, borderRadius: 16, border: '3px solid #E2E8F0', fontSize: 20}} />
      <p style={{fontSize: 18, color: '#475569', marginTop: 10}}>Đang hiện <b>{list.length}</b> đồ — bấm vào hình để xem.</p>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14}}>
        {list.map(function(c) {
          return (
            <div key={c.id} style={{border: '3px solid #E2E8F0', borderRadius: 20, overflow: 'hidden', background: '#fff'}}>
              <img src={c.image} alt={c.name} style={{width: '100%', height: 140, objectFit: 'cover', display: 'block'}} />
              <div style={{padding: 14}}>
                <b style={{fontSize: 20}}>{c.emoji} {c.name}</b>
                <div style={{fontSize: 16, lineHeight: 1.5, color: '#475569', marginTop: 6}}>{c.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
