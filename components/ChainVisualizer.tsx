
import React from 'react';
import { Block } from '../types';
import { Box, CheckCircle2, Lock, AlertTriangle, Zap, Hash, ShieldCheck } from 'lucide-react';

const PROCESS_IMAGES: Record<string,string> = {
  thermal:'/images/thermal.png', mixing:'/images/mixing.png',
  fermentation:'/images/fermentation.png', extraction:'/images/extraction.png', assembly:'/images/assembly.png',
};

const CAT_COLOR: Record<string,string> = {
  thermal:'#ea580c', mixing:'#2563eb', fermentation:'#ca8a04', extraction:'#0d9488', assembly:'#7c3aed',
};

interface ChainVisualizerProps { chain: Block[]; validity: boolean[]; isAdmin?: boolean; categoryId?: string; }

const ChainVisualizer: React.FC<ChainVisualizerProps> = ({ chain, validity, categoryId }) => {
  const accent = (categoryId && CAT_COLOR[categoryId]) || '#16a34a';
  const img    = categoryId ? PROCESS_IMAGES[categoryId] : undefined;

  if (chain.length === 0) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 24px', gap:14, border:'2px dashed #e2e8f0', borderRadius:20, background:'#fff' }}>
      {img && <img src={img} alt="" style={{ width:80, height:80, borderRadius:16, objectFit:'cover', opacity:.5, marginBottom:4 }}/>}
      <p className="label">Awaiting Genesis Block Initiation</p>
      <p style={{ fontSize:12, color:'var(--text-m)', maxWidth:340, textAlign:'center' }}>No blocks committed yet. Add the first actor to initialize the chain.</p>
    </div>
  );

  return (
    <div className="fade-up">
      {/* Process image strip */}
      {img && (
        <div style={{ position:'relative', height:120, borderRadius:16, overflow:'hidden', marginBottom:20, boxShadow:'var(--shadow-md)' }}>
          <img src={img} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right,rgba(15,23,42,.7),rgba(15,23,42,.15) 60%,transparent)' }}/>
          <div style={{ position:'absolute', left:24, top:'50%', transform:'translateY(-50%)', display:'flex', flexDirection:'column', gap:6 }}>
            <h2 style={{ fontSize:22, fontWeight:800, color:'#fff' }}>Immutable Ledger</h2>
            <div style={{ display:'flex', gap:8 }}>
              <span className="tag tag-green" style={{ background:'rgba(22,163,74,.25)', borderColor:'rgba(22,163,74,.4)', color:'#86efac' }}>{chain.length} Block{chain.length!==1?'s':''}</span>
              <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:10, fontWeight:700, color:'rgba(255,255,255,.8)', fontFamily:'JetBrains Mono' }}>
                <div style={{ width:7, height:7, borderRadius:'50%', background:'#4ade80' }} className="pulse"/> Chain Verified</span>
            </div>
          </div>
          <div style={{ position:'absolute', right:24, top:'50%', transform:'translateY(-50%)', textAlign:'right' }}>
            <div className="label" style={{ color:'rgba(255,255,255,.5)', marginBottom:3 }}>Total CO₂</div>
            <div style={{ fontSize:22, fontWeight:800, color:'#fff', fontFamily:'JetBrains Mono' }}>{chain[chain.length-1]?.cumulativeEmissions?.toFixed(1)} <span style={{ fontSize:13, color:'#86efac' }}>kg</span></div>
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))', gap:16 }}>
        {chain.map((block,idx) => {
          const isValid = validity[idx] !== false;
          const isGenesis = idx === 0;
          const trust = block.trustAnalysis?.trustScore || 0;
          const trustColor = trust > 80 ? '#16a34a' : trust > 60 ? '#d97706' : '#dc2626';

          return (
            <div
              key={idx}
              className="card fade-up"
              style={{ padding:22, animationDelay:`${idx*50}ms`, borderColor: isGenesis ? '#bbf7d0' : isValid ? '#e2e8f0' : '#fca5a5', transition:'all .2s', position:'relative', overflow:'hidden' }}
              onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.boxShadow='var(--shadow-lg)'; (e.currentTarget as HTMLElement).style.transform='translateY(-3px)'; }}
              onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.boxShadow='var(--shadow-md)'; (e.currentTarget as HTMLElement).style.transform='translateY(0)'; }}
            >
              {isGenesis && <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${accent},#22c55e)` }}/>}

              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
                <div style={{ width:40, height:40, borderRadius:10, background: isGenesis ? '#dcfce7' : '#f8fafc', border:`1.5px solid ${isGenesis?'#bbf7d0':'#e2e8f0'}`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {isGenesis ? <Lock size={18} color="#16a34a"/> : <Box size={18} color={isValid?'#64748b':'#dc2626'}/>}
                </div>
                <div style={{ textAlign:'right' }}>
                  <div className="label">Node #{String(block.index).padStart(3,'0')}</div>
                  <div style={{ fontSize:11, color:'var(--text-m)', fontFamily:'JetBrains Mono', marginTop:2 }}>{new Date(block.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
                </div>
              </div>

              <h3 style={{ fontSize:16, fontWeight:700, color:'var(--text-h)', marginBottom:3 }}>{block.actor}</h3>
              <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:14 }}>
                <Hash size={11} color="var(--text-m)"/>
                <span style={{ fontSize:11, color:'var(--text-m)', fontFamily:'JetBrains Mono' }}>{block.chainId}</span>
              </div>

              <div style={{ marginBottom:14 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                  <span className="label">Trust Score</span>
                  <span style={{ fontSize:11, fontWeight:700, color:trustColor, fontFamily:'JetBrains Mono' }}>{trust}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width:`${trust}%`, background:`linear-gradient(90deg,${trustColor},${trustColor}bb)` }}/>
                </div>
              </div>

              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:14, borderTop:'1px solid #f1f5f9' }}>
                <div>
                  <div className="label" style={{ marginBottom:2 }}>Stage Emissions</div>
                  <div style={{ fontSize:22, fontWeight:800, color:'var(--text-h)', fontFamily:'JetBrains Mono' }}>{block.emissions} <span style={{ fontSize:12, color:'#16a34a', fontFamily:'Plus Jakarta Sans', fontWeight:600 }}>kg CO₂</span></div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div className="label" style={{ marginBottom:2 }}>Cumulative</div>
                  <div style={{ fontSize:13, fontWeight:700, color:'var(--text-s)', fontFamily:'JetBrains Mono' }}>{block.cumulativeEmissions?.toFixed(1)} kg</div>
                </div>
              </div>

              {block.trustAnalysis?.anomalies?.length > 0 && (
                <div style={{ marginTop:10, padding:'8px 12px', borderRadius:8, background:'#fefce8', border:'1px solid #fde68a', display:'flex', alignItems:'flex-start', gap:8 }}>
                  <AlertTriangle size={13} color="#d97706" style={{ marginTop:1, flexShrink:0 }}/>
                  <span style={{ fontSize:11, color:'#92400e', lineHeight:1.5 }}>{block.trustAnalysis.anomalies[0]}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChainVisualizer;
