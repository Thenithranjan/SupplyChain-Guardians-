
import React, { useState } from 'react';
import { Category, StageData, Block, Product, FieldDefinition } from '../types';
import { calculateEmissions } from '../services/carbonService';
import { analyzeStageWithGemini } from '../services/geminiService';
import { Loader2, CheckCircle, Clock, ArrowRight, PlusCircle, Database } from 'lucide-react';

const PROCESS_IMAGES: Record<string,string> = {
  thermal:'/images/thermal.png', mixing:'/images/mixing.png',
  fermentation:'/images/fermentation.png', extraction:'/images/extraction.png', assembly:'/images/assembly.png',
};

interface ActorFormProps {
  onBlockSubmit:(actor:string,data:StageData,analysis:any,emissions:number)=>void;
  categoryChains:Record<string,Block[]>;
  currentUser:string;
  currentCategory:Category;
}

const ActorForm: React.FC<ActorFormProps> = ({ onBlockSubmit, categoryChains, currentUser, currentCategory }) => {
  const [selectedBatchId, setSelectedBatchId] = useState<string|null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product|null>(null);
  const [isCreatingNew, setIsCreatingNew]     = useState(false);
  const [formData, setFormData]               = useState<Record<string,any>>({});
  const [loading, setLoading]                 = useState(false);

  const roles        = currentCategory.roles;
  const userIndex    = roles.indexOf(currentUser);
  const isFirstActor = userIndex === 0;
  const roleFields: FieldDefinition[] = currentCategory.roleFields[currentUser] || [];
  const availableBatches = (Object.entries(categoryChains) as [string,Block[]][]).filter(([,blocks])=>blocks.length===userIndex);
  const img = PROCESS_IMAGES[currentCategory.id];

  const handleStartChain = (e: React.FormEvent) => { e.preventDefault(); setSelectedBatchId(formData.batchId); setIsCreatingNew(true); };
  const handleDemoFill = () => {
    const demo: Record<string,any> = {};
    roleFields.forEach(f=>{ demo[f.id] = f.type==='number'?Math.floor(Math.random()*100)+10:f.type==='select'&&f.options?f.options[0]:'Verified entry'; });
    demo.notes = "System auto-validated telemetry. Compliance checks cleared.";
    setFormData(demo);
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const productCode = selectedProduct?.code||(availableBatches.length>0?availableBatches[0][1][0].productCode:0);
    const chainId = `${currentCategory.code}-${productCode}`;
    const fullData: StageData = { actorType:currentUser, timestamp:Date.now(), category:currentCategory.id, productCode, chainId, ...formData, batchId:selectedBatchId||formData.batchId };
    const emissions = calculateEmissions(fullData);
    const analysis  = await analyzeStageWithGemini(currentUser,fullData);
    onBlockSubmit(currentUser,fullData,analysis,emissions);
    setLoading(false);
  };

  if (!selectedBatchId && !isCreatingNew) return (
    <div className="fade-up">
      <div style={{ marginBottom:24 }}>
        <h2 style={{ fontSize:26, fontWeight:800, color:'var(--text-h)', letterSpacing:'-0.02em', marginBottom:4 }}>Supply Node Operations</h2>
        <p className="label">Node Authority: {currentUser} · Stage {userIndex+1}</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns: isFirstActor?'1fr 1fr':'1fr', gap:16 }}>
        {isFirstActor && (
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:'var(--text-h)', marginBottom:18, display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:32,height:32,borderRadius:8,background:'#dcfce7',border:'1.5px solid #bbf7d0',display:'flex',alignItems:'center',justifyContent:'center' }}><PlusCircle size={16} color="#16a34a"/></div>
              Initialize New Batch
            </h3>
            <form onSubmit={handleStartChain} style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <div><div className="label" style={{ marginBottom:6 }}>Product Line</div>
                <select onChange={e=>setSelectedProduct(currentCategory.products.find(p=>p.id===e.target.value)||null)} required>
                  <option value="">Select product...</option>
                  {currentCategory.products.map(p=><option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                </select>
              </div>
              <div><div className="label" style={{ marginBottom:6 }}>Batch Identity</div>
                <input placeholder="e.g. BATCH-2024-001" value={formData.batchId||''} onChange={e=>setFormData({...formData,batchId:e.target.value})} required/>
              </div>
              <button type="submit" className="btn-primary" style={{ width:'100%', justifyContent:'center' }}>Initialize Genesis Node</button>
            </form>
          </div>
        )}

        <div className="card" style={{ padding:24, gridColumn:!isFirstActor?'1/-1':undefined }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'var(--text-h)', marginBottom:18, display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:32,height:32,borderRadius:8,background:'#dbeafe',border:'1.5px solid #93c5fd',display:'flex',alignItems:'center',justifyContent:'center' }}><Database size={16} color="#2563eb"/></div>
            Awaiting My Validation
            {availableBatches.length>0 && <span className="tag tag-blue" style={{ marginLeft:'auto' }}>{availableBatches.length} pending</span>}
          </h3>
          {availableBatches.length>0 ? (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {availableBatches.map(([id,blocks])=>(
                <button key={id} onClick={()=>setSelectedBatchId(id)}
                  style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 16px', borderRadius:12, background:'#f8fafc', border:'1.5px solid #e2e8f0', cursor:'pointer', transition:'all .2s', textAlign:'left', fontFamily:'Plus Jakarta Sans', width:'100%' }}
                  onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.background='#f0fdf4'; (e.currentTarget as HTMLElement).style.borderColor='#16a34a'; }}
                  onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.background='#f8fafc'; (e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; }}
                >
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:'var(--text-h)', fontFamily:'JetBrains Mono' }}>{id}</div>
                    <div className="label" style={{ marginTop:2 }}>Stage {blocks.length+1} Pending · {blocks.length} block{blocks.length!==1?'s':''} committed</div>
                  </div>
                  <ArrowRight size={16} color="#94a3b8"/>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ textAlign:'center', padding:'36px 24px' }}>
              <Clock size={32} color="#cbd5e1" style={{ margin:'0 auto 10px' }}/>
              <p className="label">No batches pending validation</p>
              <p style={{ fontSize:12, color:'var(--text-m)', marginTop:4 }}>Waiting for upstream to commit</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="card fade-up" style={{ overflow:'hidden' }}>
      {/* Image header */}
      {img && (
        <div style={{ position:'relative', height:140 }}>
          <img src={img} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right,rgba(15,23,42,.75),rgba(15,23,42,.2))' }}/>
          <div style={{ position:'absolute', left:24, top:'50%', transform:'translateY(-50%)' }}>
            <span className="tag" style={{ background:'rgba(255,255,255,.15)', color:'#fff', borderColor:'rgba(255,255,255,.3)', marginBottom:8 }}>{selectedBatchId}</span>
            <h2 style={{ fontSize:18, fontWeight:800, color:'#fff' }}>{currentUser} — Node Entry</h2>
            <span className="tag" style={{ background:'rgba(34,197,94,.2)', color:'#86efac', borderColor:'rgba(34,197,94,.3)', marginTop:6 }}>Stage {userIndex+1} of {roles.length}</span>
          </div>
          <div style={{ position:'absolute', right:20, top:16, display:'flex', gap:8 }}>
            <button onClick={handleDemoFill} style={{ padding:'7px 14px', borderRadius:9, background:'rgba(255,255,255,.15)', border:'1px solid rgba(255,255,255,.25)', color:'#fff', cursor:'pointer', fontSize:11, fontWeight:700, fontFamily:'Plus Jakarta Sans' }}>Demo Data</button>
            <button onClick={()=>{ setSelectedBatchId(null); setFormData({}); setIsCreatingNew(false); }} style={{ padding:'7px 14px', borderRadius:9, background:'rgba(220,38,38,.2)', border:'1px solid rgba(255,100,100,.3)', color:'#fca5a5', cursor:'pointer', fontSize:11, fontWeight:700, fontFamily:'Plus Jakarta Sans' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ padding:'28px 32px' }}>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:22 }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:14 }}>
            {roleFields.map(field=>(
              <div key={field.id}>
                <div className="label" style={{ marginBottom:6 }}>{field.label}{field.unit?` (${field.unit})`:''}</div>
                {field.type==='select' ? (
                  <select required value={formData[field.id]||''} onChange={e=>setFormData({...formData,[field.id]:e.target.value})}>
                    <option value="">Select...</option>
                    {field.options?.map(opt=><option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input required type={field.type==='number'?'number':'text'} step="any" placeholder={field.placeholder||'—'} value={formData[field.id]||''} onChange={e=>setFormData({...formData,[field.id]:e.target.value})}/>
                )}
              </div>
            ))}
            <div style={{ gridColumn:'1/-1' }}>
              <div className="label" style={{ marginBottom:6 }}>Operational Observations</div>
              <textarea value={formData.notes||''} placeholder="Notes, anomalies, compliance observations..." style={{ minHeight:90, resize:'vertical' }} onChange={e=>setFormData({...formData,notes:e.target.value})}/>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary" style={{ width:'100%', justifyContent:'center', padding:'15px' }}>
            {loading ? <><Loader2 size={18} style={{ animation:'spin 1s linear infinite' }}/> Committing...</> : <><CheckCircle size={18}/> Commit Block to Ledger</>}
          </button>
        </form>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};

export default ActorForm;
