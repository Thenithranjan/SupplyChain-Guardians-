
import React, { useState } from 'react';
import { Category, FieldDefinition } from '../types';
import { ArrowLeft, Flame, Beaker, Biohazard, ChevronRight, ShieldAlert, Leaf, Lock, FlaskConical, Boxes, Calculator } from 'lucide-react';

const COMMON_FIELDS: FieldDefinition[] = [
  { id: 'envScore', label: 'Efficiency Index', type: 'number', unit: '%', placeholder: '0-100' }
];

export const CATEGORIES: Category[] = [
  {
    id: 'thermal', name: 'ROASTING & THERMAL PROCESSING', code: 100, icon: 'Flame',
    description: 'Advanced heat-based transformation processes.',
    roles: ['Raw Material Sourcer','Quality Grader','Roast Master','Cooling Operator','Degassing Supervisor','Packaging Specialist','Storage Manager'],
    roleFields: {
      'Raw Material Sourcer': [{ id:'weight_kg', label:'Inbound Weight', type:'number', unit:'kg' },{ id:'transport_dist', label:'Logistics Distance', type:'number', unit:'km' },...COMMON_FIELDS],
      'Quality Grader': [{ id:'moisture_content', label:'Moisture Content', type:'number', unit:'%' },{ id:'defect_count', label:'Primary Defects', type:'number' },...COMMON_FIELDS],
      'Roast Master': [{ id:'targetTemp', label:'Roast Peak Temp', type:'number', unit:'°C' },{ id:'energyKwh', label:'Burner Gas Usage', type:'number', unit:'m³' },{ id:'roast_duration', label:'Roast Time', type:'number', unit:'min' },...COMMON_FIELDS],
      'Cooling Operator': [{ id:'air_volume', label:'Cooling Airflow', type:'number', unit:'m³/h' },{ id:'cooling_time', label:'Cooling Duration', type:'number', unit:'sec' },...COMMON_FIELDS],
      'Degassing Supervisor': [{ id:'co2_level', label:'CO2 Emission Level', type:'number', unit:'ppm' },{ id:'storage_days', label:'Venting Period', type:'number', unit:'days' },...COMMON_FIELDS],
      'Packaging Specialist': [{ id:'material_weight', label:'Packaging Mass', type:'number', unit:'g' },{ id:'machine_energy', label:'Sealer Power', type:'number', unit:'kWh' },...COMMON_FIELDS],
      'Storage Manager': [{ id:'humidity', label:'Silo Humidity', type:'number', unit:'%' },{ id:'hvac_usage', label:'Climate Control Energy', type:'number', unit:'kWh' },...COMMON_FIELDS],
    },
    products: [{ id:'coffee', name:'Coffee', code:101 },{ id:'chemicals', name:'Chemicals', code:102 }]
  },
  {
    id: 'mixing', name: 'MIXING & BLENDING', code: 200, icon: 'Beaker',
    description: 'Precision ingredient batching and formulation.',
    roles: ['Ingredient Procurement Manager','Formulation Scientist','Weighing & Batching Technician','Mix Operator','Dough Technician','QC Analyst','Process Engineer'],
    roleFields: {
      'Ingredient Procurement Manager': [{ id:'supply_distance', label:'Supply Origin Distance', type:'number', unit:'km' },{ id:'mass_inbound', label:'Component Mass', type:'number', unit:'kg' },...COMMON_FIELDS],
      'Formulation Scientist': [{ id:'chemical_reactivity', label:'Compound Complexity', type:'select', options:['Low','Medium','High'] },...COMMON_FIELDS],
      'Weighing & Batching Technician': [{ id:'energyKwh', label:'Precision Scale Power', type:'number', unit:'kWh' },{ id:'accuracy_offset', label:'Calibration Drift', type:'number', unit:'mg' },...COMMON_FIELDS],
      'Mix Operator': [{ id:'rpm', label:'Mixer Rotation', type:'number', unit:'RPM' },{ id:'energyKwh', label:'Mixing Power Draw', type:'number', unit:'kWh' },{ id:'duration', label:'Mixing Cycle', type:'number', unit:'min' },...COMMON_FIELDS],
      'Dough Technician': [{ id:'targetTemp', label:'Hydration Temp', type:'number', unit:'°C' },{ id:'viscosity', label:'Final Viscosity', type:'number', unit:'cP' },...COMMON_FIELDS],
      'QC Analyst': [{ id:'lab_waste', label:'Testing Waste Mass', type:'number', unit:'g' },...COMMON_FIELDS],
      'Process Engineer': [{ id:'optimization_gain', label:'Efficiency Improvement', type:'number', unit:'%' },...COMMON_FIELDS],
    },
    products: [{ id:'pharma', name:'Pharma', code:201 },{ id:'food', name:'Food Dough', code:202 }]
  },
  {
    id: 'fermentation', name: 'FERMENTATION & CULTURING', code: 300, icon: 'Biohazard',
    description: 'Biological microbial and biotech processing.',
    roles: ['Substrate Preparer','Culture Master','Fermentation Tech','Maturation Supervisor','Microbial Controller','Stabilization Specialist','Blending Master'],
    roleFields: {
      'Substrate Preparer': [{ id:'volume', label:'Medium Volume', type:'number', unit:'L' },{ id:'sterilization_temp', label:'Sterilization Temp', type:'number', unit:'°C' },...COMMON_FIELDS],
      'Culture Master': [{ id:'strain_purity', label:'Strain Purity', type:'number', unit:'%' },...COMMON_FIELDS],
      'Fermentation Tech': [{ id:'targetTemp', label:'Incubation Temp', type:'number', unit:'°C' },{ id:'oxygen_flow', label:'Aeration Rate', type:'number', unit:'L/min' },{ id:'energyKwh', label:'Bioreactor Agitation', type:'number', unit:'kWh' },...COMMON_FIELDS],
      'Maturation Supervisor': [{ id:'aging_days', label:'Aging Duration', type:'number', unit:'days' },{ id:'energyKwh', label:'Cooling/Heat Exchange', type:'number', unit:'kWh' },...COMMON_FIELDS],
      'Microbial Controller': [{ id:'cell_density', label:'Biomass Density', type:'number', unit:'g/L' },...COMMON_FIELDS],
      'Stabilization Specialist': [{ id:'filtration_load', label:'Filter Flux', type:'number', unit:'LMH' },...COMMON_FIELDS],
      'Blending Master': [{ id:'yield_recovery', label:'Final Yield', type:'number', unit:'%' },...COMMON_FIELDS],
    },
    products: [{ id:'brewing', name:'Brewing', code:301 },{ id:'bioplastics', name:'Bio-plastics', code:302 }]
  },
  {
    id: 'extraction', name: 'EXTRACTION & REFINING', code: 400, icon: 'FlaskConical',
    description: 'High-purity substance isolation and refining.',
    roles: ['Raw Ore Handler','Solvent Specialist','Extraction Operator','Filtration Tech','Refining Manager','Purity Lab Analyst','Waste Compliance Officer'],
    roleFields: {
      'Raw Ore Handler': [{ id:'total_mass', label:'Raw Intake', type:'number', unit:'kg' },...COMMON_FIELDS],
      'Solvent Specialist': [{ id:'solvent_volume', label:'Solvent Charge', type:'number', unit:'L' },{ id:'recovery_rate', label:'Recovery Efficiency', type:'number', unit:'%' },...COMMON_FIELDS],
      'Extraction Operator': [{ id:'targetTemp', label:'Extraction Temp', type:'number', unit:'°C' },{ id:'pressure', label:'Vessel Pressure', type:'number', unit:'bar' },{ id:'energyKwh', label:'Pump Energy', type:'number', unit:'kWh' },...COMMON_FIELDS],
      'Filtration Tech': [{ id:'mesh_size', label:'Micron Rating', type:'number', unit:'μm' },...COMMON_FIELDS],
      'Refining Manager': [{ id:'purity_percent', label:'Target Purity', type:'number', unit:'%' },{ id:'energyKwh', label:'Refining Power', type:'number', unit:'kWh' },...COMMON_FIELDS],
      'Purity Lab Analyst': [{ id:'trace_elements', label:'Impurities Detected', type:'number', unit:'ppm' },...COMMON_FIELDS],
      'Waste Compliance Officer': [{ id:'waste_treated', label:'Hazardous Waste Neutralized', type:'number', unit:'L' },{ id:'energyKwh', label:'Treatment Plant Energy', type:'number', unit:'kWh' },...COMMON_FIELDS],
    },
    products: [{ id:'oils', name:'Essential Oils', code:401 },{ id:'lithium', name:'Lithium', code:402 }]
  },
  {
    id: 'assembly', name: 'ASSEMBLY & PACKAGING', code: 500, icon: 'Boxes',
    description: 'Component integration and precision finishing.',
    roles: ['Component Inbound','Micro-Assembly Tech','Integration Specialist','Quality Assurance','Precision Packager','Buffer Manager','Dispatch Coordinator'],
    roleFields: {
      'Component Inbound': [{ id:'part_count', label:'Unit Quantities', type:'number' },...COMMON_FIELDS],
      'Micro-Assembly Tech': [{ id:'energyKwh', label:'Assembly Robot Power', type:'number', unit:'kWh' },{ id:'scrap_rate', label:'Component Scrappage', type:'number', unit:'%' },...COMMON_FIELDS],
      'Integration Specialist': [{ id:'energyKwh', label:'Burn-in Testing Power', type:'number', unit:'kWh' },...COMMON_FIELDS],
      'Quality Assurance': [{ id:'failure_count', label:'Defectives Blocked', type:'number' },...COMMON_FIELDS],
      'Precision Packager': [{ id:'plastic_mass', label:'Polymer Usage', type:'number', unit:'g' },...COMMON_FIELDS],
      'Buffer Manager': [{ id:'idle_energy', label:'Staging Power Consumption', type:'number', unit:'kWh' },...COMMON_FIELDS],
      'Dispatch Coordinator': [{ id:'outbound_weight', label:'Total Shipment Mass', type:'number', unit:'kg' },...COMMON_FIELDS],
    },
    products: [{ id:'electronics', name:'Electronics', code:501 },{ id:'packaging', name:'Packaging', code:502 }]
  }
];

// Per-category accent colors for cards
const CAT_COLORS: Record<string,{ bg:string; accent:string; text:string; imgClass:string }> = {
  thermal:     { bg:'#fff7ed', accent:'#ea580c', text:'#9a3412', imgClass:'' },
  mixing:      { bg:'#eff6ff', accent:'#2563eb', text:'#1e40af', imgClass:'' },
  fermentation:{ bg:'#fefce8', accent:'#ca8a04', text:'#854d0e', imgClass:'' },
  extraction:  { bg:'#f0fdfa', accent:'#0d9488', text:'#115e59', imgClass:'' },
  assembly:    { bg:'#faf5ff', accent:'#7c3aed', text:'#4c1d95', imgClass:'' },
};

const PROCESS_IMAGES: Record<string,string> = {
  thermal:     '/images/thermal.png',
  mixing:      '/images/mixing.png',
  fermentation:'/images/fermentation.png',
  extraction:  '/images/extraction.png',
  assembly:    '/images/assembly.png',
};

const renderIcon = (iconName: string, size=20, color='#16a34a') => {
  const p = { size, color };
  switch(iconName){
    case 'Flame': return <Flame {...p}/>;
    case 'Beaker': return <Beaker {...p}/>;
    case 'Biohazard': return <Biohazard {...p}/>;
    case 'FlaskConical': return <FlaskConical {...p}/>;
    case 'Boxes': return <Boxes {...p}/>;
    default: return <Leaf {...p}/>;
  }
};

interface LoginPageProps { onLogin:(category:Category,role:string,isAdmin?:boolean)=>void }

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [selectedCategory, setSelectedCategory] = useState<Category|null>(null);
  const [selectedRole, setSelectedRole]         = useState<string|null>(null);
  const [isAdminPortal, setIsAdminPortal]       = useState(false);
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminPortal) {
      if (email==='admin@scg.com' && password==='admin123') onLogin(CATEGORIES[0],'System Administrator',true);
      return;
    }
    onLogin(selectedCategory!, selectedRole!, false);
  };

  /* ── Admin portal ── */
  if (isAdminPortal) return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#f0fdf4,#e0f2fe)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div className="card" style={{ maxWidth:420, width:'100%', padding:'40px 36px' }}>
        <button onClick={()=>setIsAdminPortal(false)} className="btn-outline" style={{ marginBottom:28 }}>
          <ArrowLeft size={14}/> Back to Portal
        </button>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12, marginBottom:28 }}>
          <div style={{ width:60, height:60, borderRadius:16, background:'#fef2f2', border:'1.5px solid #fca5a5', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 16px rgba(220,38,38,.15)' }}>
            <Lock size={26} color="#dc2626"/>
          </div>
          <h2 style={{ fontSize:22, fontWeight:800, color:'var(--text-h)' }}>System Gateway</h2>
          <span className="tag tag-red">Restricted Access</span>
        </div>
        <form onSubmit={handleAuthSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div><div className="label" style={{ marginBottom:6 }}>Admin Email</div>
            <input type="email" placeholder="admin@scg.com" value={email} onChange={e=>setEmail(e.target.value)}/></div>
          <div><div className="label" style={{ marginBottom:6 }}>Access Key</div>
            <input type="password" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)}/></div>
          <button type="submit" style={{ marginTop:8, padding:'15px', background:'linear-gradient(135deg,#dc2626,#ef4444)', color:'#fff', fontWeight:700, fontSize:13, border:'none', borderRadius:12, cursor:'pointer', fontFamily:'Plus Jakarta Sans', boxShadow:'0 4px 14px rgba(220,38,38,.3)' }}>
            Authorize Entry
          </button>
        </form>

        {/* Testing credentials note */}
        <div style={{
          marginTop: 20,
          padding: '14px 18px',
          borderRadius: 14,
          background: '#fffbeb',
          border: '1.5px dashed #fcd34d',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:7 }}>
            <div style={{ fontSize:14 }}>🧪</div>
            <span style={{ fontSize:11, fontWeight:800, color:'#92400e', letterSpacing:'.08em', textTransform:'uppercase', fontFamily:'Plus Jakarta Sans' }}>
              For Testing
            </span>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:11, color:'#78350f', fontWeight:600 }}>Email</span>
              <span style={{ fontSize:12, fontWeight:700, color:'#92400e', fontFamily:'JetBrains Mono', background:'#fef3c7', padding:'3px 10px', borderRadius:6, border:'1px solid #fde68a', cursor:'pointer', userSelect:'all' }}
                onClick={()=>setEmail('admin@scg.com')}
                title="Click to autofill"
              >
                admin@scg.com
              </span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:11, color:'#78350f', fontWeight:600 }}>Password</span>
              <span style={{ fontSize:12, fontWeight:700, color:'#92400e', fontFamily:'JetBrains Mono', background:'#fef3c7', padding:'3px 10px', borderRadius:6, border:'1px solid #fde68a', cursor:'pointer', userSelect:'all' }}
                onClick={()=>setPassword('admin123')}
                title="Click to autofill"
              >
                admin123
              </span>
            </div>
          </div>
          <p style={{ fontSize:10, color:'#a16207', fontStyle:'italic', marginTop:2 }}>
            💡 Click the values above to autofill
          </p>
        </div>
      </div>
    </div>
  );

  /* ── Category grid ── */
  if (!selectedCategory) return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(160deg,#f0fdf4 0%,#e0f2fe 60%,#f5f3ff 100%)', paddingBottom:60 }}>

      {/* Hero */}
      <div style={{ textAlign:'center', padding:'64px 24px 48px' }}>
        <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:76, height:76, borderRadius:22, background:'linear-gradient(135deg,#16a34a,#22c55e)', boxShadow:'0 8px 32px rgba(22,163,74,.4)', marginBottom:24 }}>
          <Leaf size={38} color="#fff"/>
        </div>
        <h1 style={{ fontSize:52, fontWeight:800, letterSpacing:'-0.03em', color:'#0f172a', lineHeight:1, marginBottom:12 }}>
          SupplyChain<span style={{ color:'#16a34a' }}> Guardians</span>
        </h1>
        <p style={{ fontSize:14, color:'#64748b', letterSpacing:'.15em', textTransform:'uppercase', fontFamily:'JetBrains Mono', marginBottom:36 }}>
          Immutable Supply Chain Carbon Protocol
        </p>
        {/* Stats */}
        <div style={{ display:'inline-flex', gap:0, background:'#fff', borderRadius:16, border:'1.5px solid #e2e8f0', boxShadow:'0 4px 16px rgba(0,0,0,.06)', overflow:'hidden' }}>
          {[
            ['5','Industry Domains'],
            ['∞','Blockchain Nodes'],
            ['Real-time','CO₂ Tracked'],
            ['Auto','Carbon Calc'],
          ].map(([v,l],i)=>(
            <div key={l} style={{ padding:'14px 24px', borderRight:i<3?'1.5px solid #e2e8f0':undefined, textAlign:'center' }}>
              <div style={{ fontSize:20, fontWeight:800, color: l === 'Carbon Calc' ? '#16a34a' : '#16a34a', fontFamily:'JetBrains Mono', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                {l === 'Carbon Calc' && <Calculator size={16} color="#16a34a" />}
                {v}
              </div>
              <div className="label">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Category image cards */}
      <div style={{ maxWidth:1120, margin:'0 auto', padding:'0 24px', display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:20 }}>
        {CATEGORIES.map((cat,idx)=>{
          const cc = CAT_COLORS[cat.id];
          return (
            <div
              key={cat.id}
              className="img-card fade-up"
              style={{ animationDelay:`${idx*70}ms` }}
              onClick={()=>setSelectedCategory(cat)}
            >
              <img src={PROCESS_IMAGES[cat.id]} alt={cat.name}/>
              <div className="img-card-overlay"/>
              {/* Accent header */}
              <div style={{ position:'absolute', top:14, left:14, right:14, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div style={{ width:40, height:40, borderRadius:11, background:'rgba(255,255,255,.92)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 2px 8px rgba(0,0,0,.15)' }}>
                  {renderIcon(cat.icon,20,cc.accent)}
                </div>
                <span style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,.9)', fontFamily:'JetBrains Mono', background:'rgba(0,0,0,.35)', backdropFilter:'blur(6px)', padding:'4px 10px', borderRadius:8 }}>
                  CODE {cat.code}
                </span>
              </div>
              <div className="img-card-body">
                <h3 style={{ fontSize:17, fontWeight:800, color:'#fff', marginBottom:4, letterSpacing:'-0.01em' }}>{cat.name}</h3>
                <p style={{ fontSize:12, color:'rgba(255,255,255,.7)', marginBottom:14 }}>{cat.description}</p>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontSize:11, color:'rgba(255,255,255,.55)', fontFamily:'JetBrains Mono' }}>{cat.roles.length} roles</span>
                  <button style={{ display:'flex', alignItems:'center', gap:4, background:'rgba(255,255,255,.15)', backdropFilter:'blur(8px)', border:'1px solid rgba(255,255,255,.25)', color:'#fff', padding:'7px 14px', borderRadius:9, fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'Plus Jakarta Sans' }}>
                    Enter Domain <ChevronRight size={13}/>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Admin gateway */}
        <div
          className="card fade-up"
          style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10, padding:28, cursor:'pointer', border:'1.5px dashed #e2e8f0', background:'#fff', minHeight:220, animationDelay:'350ms', transition:'all .25s' }}
          onClick={()=>setIsAdminPortal(true)}
          onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.borderColor='#fca5a5'; (e.currentTarget as HTMLElement).style.background='#fff5f5'; }}
          onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; (e.currentTarget as HTMLElement).style.background='#fff'; }}
        >
          <div style={{ width:48, height:48, borderRadius:12, background:'#fef2f2', border:'1.5px solid #fca5a5', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <ShieldAlert size={22} color="#dc2626"/>
          </div>
          <span style={{ fontSize:12, fontWeight:700, color:'#dc2626', letterSpacing:'.08em', textTransform:'uppercase', fontFamily:'Plus Jakarta Sans' }}>System Node Gateway</span>
          <span style={{ fontSize:11, color:'#94a3b8' }}>Admin access only</span>
        </div>
      </div>
    </div>
  );

  /* ── Role selection ── */
  const cc = CAT_COLORS[selectedCategory.id];
  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(160deg,#f0fdf4,#e0f2fe)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      {/* Left: process image */}
      <div style={{ maxWidth:900, width:'100%', display:'grid', gridTemplateColumns:'1fr 1fr', gap:0, borderRadius:24, overflow:'hidden', boxShadow:'0 20px 60px rgba(0,0,0,.15)' }}>
        {/* Image panel */}
        <div style={{ position:'relative', height:'100%', minHeight:520 }}>
          <img src={PROCESS_IMAGES[selectedCategory.id]} alt={selectedCategory.name} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,rgba(15,23,42,.8) 0%,rgba(15,23,42,.3) 50%,transparent 100%)' }}/>
          <div style={{ position:'absolute', bottom:28, left:28, right:28 }}>
            <div className="tag" style={{ background:'rgba(255,255,255,.15)', color:'#fff', border:'1px solid rgba(255,255,255,.3)', marginBottom:10 }}>CODE {selectedCategory.code}</div>
            <h2 style={{ fontSize:20, fontWeight:800, color:'#fff', lineHeight:1.2, marginBottom:6 }}>{selectedCategory.name}</h2>
            <p style={{ fontSize:12, color:'rgba(255,255,255,.65)' }}>{selectedCategory.description}</p>
          </div>
        </div>

        {/* Form panel */}
        <div style={{ background:'#fff', padding:'36px 32px', display:'flex', flexDirection:'column' }}>
          <button onClick={()=>{ setSelectedCategory(null); setSelectedRole(null); }} className="btn-outline" style={{ marginBottom:24, alignSelf:'flex-start' }}>
            <ArrowLeft size={13}/> Back
          </button>

          <h2 style={{ fontSize:22, fontWeight:800, color:'var(--text-h)', marginBottom:4 }}>Authority Entry</h2>
          <p style={{ fontSize:13, color:'var(--text-s)', marginBottom:24 }}>Select your operational role</p>

          {!selectedRole ? (
            <div style={{ display:'flex', flexDirection:'column', gap:6, maxHeight:340, overflowY:'auto', flex:1 }}>
              {selectedCategory.roles.map((role,i)=>(
                <button
                  key={role}
                  onClick={()=>setSelectedRole(role)}
                  style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'13px 16px', borderRadius:12, background:'#f8fafc', border:'1.5px solid #e2e8f0', color:'var(--text-b)', cursor:'pointer', fontSize:13, fontWeight:600, fontFamily:'Plus Jakarta Sans', transition:'all .2s', textAlign:'left', width:'100%' }}
                  onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.background='#f0fdf4'; (e.currentTarget as HTMLElement).style.borderColor=cc.accent; (e.currentTarget as HTMLElement).style.color=cc.accent; }}
                  onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.background='#f8fafc'; (e.currentTarget as HTMLElement).style.borderColor='#e2e8f0'; (e.currentTarget as HTMLElement).style.color='var(--text-b)'; }}
                >
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span style={{ fontSize:10, fontFamily:'JetBrains Mono', color:'#94a3b8', minWidth:18 }}>{'0'+(i+1)}</span>
                    {role}
                  </div>
                  <ChevronRight size={14}/>
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} style={{ display:'flex', flexDirection:'column', gap:14, flex:1 }}>
              <div style={{ padding:'12px 16px', background:'#f0fdf4', borderRadius:12, border:'1.5px solid #bbf7d0', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div className="label" style={{ color:'#16a34a', marginBottom:2 }}>Selected Role</div>
                  <div style={{ fontSize:14, fontWeight:700, color:'var(--text-h)' }}>{selectedRole}</div>
                </div>
                <button type="button" onClick={()=>setSelectedRole(null)} className="btn-outline" style={{ padding:'4px 10px', fontSize:11 }}>Change</button>
              </div>
              <div><div className="label" style={{ marginBottom:6 }}>Operator Email</div><input type="email" placeholder="operator@industry.com" required/></div>
              <div><div className="label" style={{ marginBottom:6 }}>Passphrase</div><input type="password" placeholder="••••••••" required/></div>
              <button type="submit" className="btn-primary" style={{ width:'100%', padding:'15px', marginTop:'auto', justifyContent:'center' }}>
                Verify & Enter Ledger
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
