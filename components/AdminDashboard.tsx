
import React from 'react';
import { MultiChainState, Block } from '../types';
import { CATEGORIES } from './LoginPage';
import { ShieldCheck, AlertTriangle, Trash2, ChevronRight, Activity, Zap, Globe, Box } from 'lucide-react';

const PROCESS_IMAGES: Record<string,string> = {
  thermal:'/images/thermal.png', mixing:'/images/mixing.png',
  fermentation:'/images/fermentation.png', extraction:'/images/extraction.png', assembly:'/images/assembly.png',
};
const CAT_COLOR: Record<string,string> = {
  thermal:'#ea580c', mixing:'#2563eb', fermentation:'#ca8a04', extraction:'#0d9488', assembly:'#7c3aed',
};

interface AdminDashboardProps { chains:MultiChainState; onViewBatch:(catId:string,batchId:string)=>void; onDeleteBatch:(catId:string,batchId:string)=>void; }

const AdminDashboard: React.FC<AdminDashboardProps> = ({ chains, onViewBatch, onDeleteBatch }) => {
  const flattenChains = () => {
    const list: { catId:string; batchId:string; blocks:Block[] }[] = [];
    Object.entries(chains).forEach(([catId,catChains])=>Object.entries(catChains).forEach(([batchId,blocks])=>list.push({ catId,batchId,blocks })));
    return list;
  };
  const dashboardChains = flattenChains();
  const totalEmissions  = dashboardChains.length>0 ? dashboardChains.reduce((acc,c)=>acc+(c.blocks[c.blocks.length-1]?.cumulativeEmissions||0),0) : 0;
  const avgTrustGlobal  = dashboardChains.length>0 ? Math.round(dashboardChains.reduce((acc,c)=>acc+c.blocks.reduce((ba,b)=>ba+(b.trustAnalysis?.trustScore||0),0)/(c.blocks.length||1),0)/dashboardChains.length) : 0;

  const stats = [
    { label:'Total CO₂ Impact', value:`${totalEmissions.toFixed(2)} kg`, sub:'Global cumulative', icon:<Zap size={18}/>, color:'#16a34a', bg:'#dcfce7', border:'#bbf7d0' },
    { label:'Active Journeys',  value:String(dashboardChains.length), sub:'across all domains', icon:<Activity size={18}/>, color:'#2563eb', bg:'#dbeafe', border:'#93c5fd' },
    { label:'Avg Trust Score',  value:`${avgTrustGlobal}%`, sub:'chain integrity', icon:<ShieldCheck size={18}/>, color:'#7c3aed', bg:'#ede9fe', border:'#c4b5fd' },
    { label:'Active Domains',   value:String(Object.keys(chains).length), sub:'industry categories', icon:<Globe size={18}/>, color:'#d97706', bg:'#fef3c7', border:'#fcd34d' },
  ];

  return (
    <div className="fade-up">
      {/* Header with mosaic of process images */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:6, borderRadius:20, overflow:'hidden', height:120, marginBottom:28, boxShadow:'var(--shadow-lg)' }}>
        {Object.values(PROCESS_IMAGES).map((src,i)=>(
          <div key={i} style={{ position:'relative', overflow:'hidden' }}>
            <img src={src} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
            <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,.35)' }}/>
          </div>
        ))}
        <div style={{ position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-50%)', textAlign:'center', pointerEvents:'none' }}>
          {/* intentionally overlapping - we use relative grid instead */}
        </div>
      </div>

      <div style={{ marginBottom:24 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
          <span className="tag tag-amber">Admin Mode</span>
          <div style={{ width:6, height:6, borderRadius:'50%', background:'#d97706' }} className="pulse"/>
        </div>
        <h2 style={{ fontSize:26, fontWeight:800, color:'var(--text-h)', letterSpacing:'-0.02em', marginBottom:2 }}>System Oversight</h2>
        <p className="label">Real-time global supply chain intelligence</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:14, marginBottom:24 }}>
        {stats.map(s=>(
          <div key={s.label} className="stat-card">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:s.bg, border:`1.5px solid ${s.border}`, display:'flex', alignItems:'center', justifyContent:'center', color:s.color }}>{s.icon}</div>
              <div style={{ width:6, height:6, borderRadius:'50%', background:s.color, marginTop:2 }}/>
            </div>
            <div style={{ fontSize:26, fontWeight:800, color:'var(--text-h)', fontFamily:'JetBrains Mono', marginBottom:3 }}>{s.value}</div>
            <div className="label">{s.label}</div>
            <div style={{ fontSize:11, color:'var(--text-m)', marginTop:2 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow:'hidden' }}>
        <div style={{ padding:'18px 22px', borderBottom:'1.5px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <h3 style={{ fontSize:15, fontWeight:700, color:'var(--text-h)' }}>Chain Registry</h3>
            <p className="label" style={{ marginTop:2 }}>All active batch journeys</p>
          </div>
          {dashboardChains.length>0 && <span className="tag tag-green">{dashboardChains.length} active</span>}
        </div>
        <div style={{ overflowX:'auto' }}>
          <table>
            <thead><tr><th>Domain</th><th>Batch ID</th><th>Progress</th><th>Trust</th><th>CO₂ Impact</th><th style={{ textAlign:'right' }}>Actions</th></tr></thead>
            <tbody>
              {dashboardChains.length>0 ? dashboardChains.map(({ catId,batchId,blocks })=>{
                const cat      = CATEGORIES.find(c=>c.id===catId);
                const lastBlock= blocks[blocks.length-1];
                const progress = (blocks.length/(cat?.roles.length||1))*100;
                const avgTrust = Math.round(blocks.reduce((acc,b)=>acc+(b.trustAnalysis?.trustScore||0),0)/blocks.length);
                const tColor   = avgTrust>80?'#16a34a':avgTrust>60?'#d97706':'#dc2626';
                const accent   = CAT_COLOR[catId]||'#16a34a';
                const imgSrc   = PROCESS_IMAGES[catId];
                return (
                  <tr key={batchId}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        {imgSrc && <img src={imgSrc} alt="" style={{ width:36, height:36, borderRadius:9, objectFit:'cover', border:'2px solid #e2e8f0', flexShrink:0 }}/>}
                        <div>
                          <div style={{ fontSize:12, fontWeight:700, color:'var(--text-h)' }}>{cat?.name?.split('&')[0].trim()}</div>
                          <div style={{ fontSize:10, color:'var(--text-m)', fontFamily:'JetBrains Mono' }}>Code {cat?.code}</div>
                        </div>
                      </div>
                    </td>
                    <td><span style={{ fontSize:12, fontWeight:700, color:'var(--text-h)', fontFamily:'JetBrains Mono', background:'#f8fafc', padding:'3px 8px', borderRadius:6, border:'1px solid #e2e8f0' }}>{batchId}</span></td>
                    <td>
                      <div style={{ minWidth:130 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                          <span style={{ fontSize:10, color:'var(--text-m)', fontFamily:'JetBrains Mono', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:90 }}>{lastBlock.actor}</span>
                          <span style={{ fontSize:10, fontWeight:700, color:'#16a34a', fontFamily:'JetBrains Mono' }}>{Math.round(progress)}%</span>
                        </div>
                        <div className="progress-track"><div className="progress-fill" style={{ width:`${progress}%` }}/></div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 10px', borderRadius:20, background:`${tColor}14`, border:`1px solid ${tColor}30` }}>
                        {avgTrust>80 ? <ShieldCheck size={12} color={tColor}/> : <AlertTriangle size={12} color={tColor}/>}
                        <span style={{ fontSize:11, fontWeight:700, color:tColor, fontFamily:'JetBrains Mono' }}>{avgTrust}%</span>
                      </div>
                    </td>
                    <td><span style={{ fontSize:13, fontWeight:700, color:'var(--text-h)', fontFamily:'JetBrains Mono' }}>{lastBlock.cumulativeEmissions?.toFixed(1)} <span style={{ fontSize:10, color:'#16a34a' }}>kg</span></span></td>
                    <td style={{ textAlign:'right' }}>
                      <div style={{ display:'flex', justifyContent:'flex-end', gap:6 }}>
                        <button onClick={()=>onViewBatch(catId,batchId)} style={{ padding:'6px 12px', borderRadius:8, background:'#eff6ff', border:'1px solid #93c5fd', color:'#2563eb', cursor:'pointer', fontSize:11, fontWeight:700, fontFamily:'Plus Jakarta Sans', display:'flex', alignItems:'center', gap:4, transition:'all .2s' }} onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#dbeafe'} onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#eff6ff'}>View <ChevronRight size={12}/></button>
                        <button onClick={()=>onDeleteBatch(catId,batchId)} style={{ padding:'6px 12px', borderRadius:8, background:'#fef2f2', border:'1px solid #fca5a5', color:'#dc2626', cursor:'pointer', fontSize:11, fontWeight:700, fontFamily:'Plus Jakarta Sans', display:'flex', alignItems:'center', gap:4, transition:'all .2s' }} onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#fee2e2'} onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='#fef2f2'}><Trash2 size={12}/> Archive</button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (<tr><td colSpan={6} style={{ textAlign:'center', padding:'50px 24px' }}><Box size={28} color="#e2e8f0" style={{ margin:'0 auto 10px' }}/><p className="label">No Active Journeys In Ecosystem</p></td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
