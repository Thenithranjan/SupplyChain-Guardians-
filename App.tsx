
import React, { useState, useEffect } from 'react';
import { Block, Category, StageData, MultiChainState } from './types';
import { createBlock } from './services/blockchainService';
import ActorForm from './components/ActorForm';
import ChainVisualizer from './components/ChainVisualizer';
import EcoViz from './components/EcoViz';
import Certificate from './components/Certificate';
import LoginPage, { CATEGORIES } from './components/LoginPage';
import Chatbot from './components/Chatbot';
import AdminDashboard from './components/AdminDashboard';
import FullScreenLLM from './components/FullScreenLLM';
import CertificatesTable from './components/CertificatesTable';
import PublicVerifier from './components/PublicVerifier';
import CarbonCalculator from './components/CarbonCalculator';
import {
  Leaf, LogOut, PlusCircle, Link as LinkIcon,
  BarChart3, Database, ShieldAlert, BrainCircuit, FileBadge, Share2, Check, Calculator
} from 'lucide-react';

const PROCESS_IMAGES: Record<string, string> = {
  thermal:     '/images/thermal.png',
  mixing:      '/images/mixing.png',
  fermentation:'/images/fermentation.png',
  extraction:  '/images/extraction.png',
  assembly:    '/images/assembly.png',
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'input'|'chain'|'viz'|'admin'|'ai'|'certs'|'calc'>('input');
  const [verifyingBatchId, setVerifyingBatchId] = useState<string | null>(null);
  const [isPublicView, setIsPublicView] = useState(false);
  const [copied, setCopied] = useState(false);

  const [chains, setChains] = useState<MultiChainState>(() => {
    const saved = localStorage.getItem('green_ledger_v3');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => { localStorage.setItem('green_ledger_v3', JSON.stringify(chains)); }, [chains]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const calc = params.get('calc'), verify = params.get('verify');
    if (calc || verify) { setVerifyingBatchId(calc || verify); setIsPublicView(true); }
  }, []);

  const handleLogin = (category: Category, role: string, adminStatus = false) => {
    setCurrentCategory(category); setCurrentUser(role); setIsAdmin(adminStatus);
    setActiveTab(adminStatus ? 'admin' : 'input');
  };
  const handleLogout = () => { setCurrentUser(null); setCurrentCategory(null); setIsAdmin(false); setActiveBatchId(null); };

  const handleShareLink = () => {
    if (!activeBatchId) return;
    const url = `${window.location.origin}${window.location.pathname}?calc=${activeBatchId}`;
    navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2200); });
  };

  const handleBlockSubmit = async (actor: string, data: StageData, analysis: any, emissions: number) => {
    if (!currentCategory) return;
    const batchId = data.batchId;
    const catChains = chains[currentCategory.id] || {};
    const existingChain = catChains[batchId] || [];
    const newBlock = await createBlock(existingChain, actor, data, emissions, currentCategory.id, batchId, analysis);
    setChains({ ...chains, [currentCategory.id]: { ...catChains, [batchId]: [...existingChain, newBlock] } });
    setActiveBatchId(batchId); setActiveTab('chain');
  };

  const handleDeleteBatch = (catId: string, batchId: string) => {
    if (!isAdmin) return;
    const u = { ...chains };
    if (u[catId]) delete u[catId][batchId];
    setChains(u);
    if (activeBatchId === batchId) setActiveBatchId(null);
  };

  if (isPublicView) return <PublicVerifier initialBatchId={verifyingBatchId||undefined} chains={chains} onClose={() => { setIsPublicView(false); window.history.replaceState({}, document.title, window.location.pathname); }} />;
  if (!currentUser || !currentCategory) return <LoginPage onLogin={handleLogin} />;

  const activeCategoryChains = chains[currentCategory.id] || {};
  const activeChain = activeBatchId ? (activeCategoryChains[activeBatchId] || []) : [];
  const processImage = PROCESS_IMAGES[currentCategory.id];

  const batchCount = Object.values(activeCategoryChains).length;

  const navItems = [
    ...(isAdmin ? [{ key:'admin', label:'Command', icon:<ShieldAlert size={15}/> }] : []),
    ...(!isAdmin ? [{ key:'input', label:'Entry', icon:<PlusCircle size={15}/> }] : []),
    { key:'chain', label:'Ledger', icon:<LinkIcon size={15}/>, badge: batchCount > 0 ? batchCount : undefined },
    { key:'viz',   label:'Analytics', icon:<BarChart3 size={15}/> },
    { key:'calc',  label:'Carbon',    icon:<Calculator size={15}/> },
    { key:'ai',    label:'AI Audit',  icon:<BrainCircuit size={15}/> },
    { key:'certs', label:'Certs',     icon:<FileBadge size={15}/> },
  ];

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', background:'#f0fdf4' }}>

      {/* ── Header ── */}
      <header style={{
        background: '#fff',
        borderBottom: '1.5px solid #e2e8f0',
        position: 'sticky', top: 0, zIndex: 50,
        boxShadow: '0 1px 8px rgba(0,0,0,.06)',
      }}>
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'0 24px', height:64, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:38, height:38, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:11, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 12px rgba(22,163,74,.3)' }}>
              <Leaf size={20} color="#fff" />
            </div>
            <div>
              <span style={{ fontWeight:800, fontSize:17, color:'#0f172a', letterSpacing:'-0.02em' }}>SupplyChain<span style={{ color:'#16a34a' }}> Guardians</span></span>
              <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:1 }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:'#22c55e' }} className="pulse" />
                <span style={{ fontSize:9, fontWeight:700, color:'#16a34a', letterSpacing:'.12em', textTransform:'uppercase', fontFamily:'JetBrains Mono' }}>Live Network</span>
              </div>
            </div>
          </div>

          {/* Category + user */}
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            {processImage && <img src={processImage} alt="" style={{ width:32, height:32, borderRadius:8, objectFit:'cover', border:'2px solid #bbf7d0' }} />}
            <span className="tag tag-green">{currentCategory.name.split(' ')[0]}</span>
            {isAdmin && <span className="tag tag-amber">Admin</span>}
            <span style={{ fontSize:12, color:'var(--text-m)', fontFamily:'JetBrains Mono' }}>/{currentUser}</span>
          </div>

          {/* Nav */}
          <div style={{ display:'flex', alignItems:'center', gap:4 }}>
            <nav style={{ display:'flex', gap:2 }}>
              {navItems.map(item => (
                <button key={item.key} onClick={() => setActiveTab(item.key as any)} className={`nav-item ${activeTab===item.key?'active':''}`} style={{ position: 'relative' }}>
                  {item.icon} {item.label}
                  {(item as any).badge !== undefined && (
                    <span style={{ marginLeft: 2, padding: '1px 6px', borderRadius: 20, background: '#16a34a', color: '#fff', fontSize: 9, fontWeight: 800, fontFamily: 'JetBrains Mono' }}>
                      {(item as any).badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <div style={{ width:1, height:24, background:'#e2e8f0', margin:'0 8px' }} />
            {activeBatchId && activeTab === 'chain' && (
              <button onClick={handleShareLink} className="btn-outline" style={{ padding:'8px 14px', gap: 6 }} title="Copy public verification link">
                {copied ? <Check size={13} color="#16a34a" /> : <Share2 size={13} />}
                {copied ? 'Copied!' : 'Share'}
              </button>
            )}
            <button onClick={handleLogout} className="btn-outline" style={{ padding:'8px 14px' }}>
              <LogOut size={14} /> Exit
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main style={{ flex:1, maxWidth:1280, margin:'0 auto', width:'100%', padding:'32px 24px 80px' }}>

        {/* Process image banner for non-admin tabs */}
        {!isAdmin && activeTab !== 'admin' && processImage && (
          <div style={{ marginBottom:24, borderRadius:20, overflow:'hidden', position:'relative', height:180, boxShadow:'0 8px 32px rgba(0,0,0,.12)' }}>
            <img src={processImage} alt={currentCategory.name} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
            <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right, rgba(15,23,42,.7) 0%, rgba(15,23,42,.2) 60%, transparent 100%)' }} />
            <div style={{ position:'absolute', left:32, top:'50%', transform:'translateY(-50%)' }}>
              <div className="tag tag-green" style={{ marginBottom:8 }}>
                Code {currentCategory.code}
              </div>
              <h2 style={{ fontSize:24, fontWeight:800, color:'#fff', letterSpacing:'-0.02em', marginBottom:4 }}>{currentCategory.name}</h2>
              <p style={{ fontSize:13, color:'rgba(255,255,255,.7)' }}>{currentCategory.description}</p>
            </div>
          </div>
        )}

        {activeTab==='admin' && isAdmin && (
          <AdminDashboard chains={chains} onViewBatch={(cId,bId)=>{ setActiveBatchId(bId); setActiveTab('chain'); }} onDeleteBatch={handleDeleteBatch} />
        )}
        {activeTab==='input' && !isAdmin && (
          <div style={{ maxWidth:760, margin:'0 auto' }}>
            <ActorForm onBlockSubmit={handleBlockSubmit} categoryChains={activeCategoryChains} currentUser={currentUser} currentCategory={currentCategory} />
          </div>
        )}
        {activeTab==='chain' && (
          <div className="fade-up">
            <div className="card" style={{ padding:'18px 24px', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, flexWrap:'wrap' }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:40, height:40, background:'var(--green-pale)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid var(--green-mid)' }}>
                  <Database size={18} color="var(--green)" />
                </div>
                <div>
                  <div className="label">Active Batch Journey</div>
                  <div style={{ fontSize:15, fontWeight:700, color:'var(--text-h)', fontFamily:'JetBrains Mono', marginTop:2 }}>{activeBatchId||'— Select a batch —'}</div>
                </div>
              </div>
              <select style={{ width:'auto', minWidth:220, fontSize:13 }} value={activeBatchId||''} onChange={e=>setActiveBatchId(e.target.value)}>
                <option value="">Switch Journey...</option>
                {Object.keys(activeCategoryChains).map(id=><option key={id} value={id}>{id}</option>)}
              </select>
            </div>
            <ChainVisualizer chain={activeChain} validity={activeChain.map(()=>true)} categoryId={currentCategory.id} />
          </div>
        )}
        {activeTab==='viz' && (
          <div className="fade-up">
            {activeBatchId ? <EcoViz chain={activeChain} /> : <EcoViz globalChains={chains} />}
          </div>
        )}
        {activeTab==='ai' && <FullScreenLLM chains={chains} currentUser={currentUser} />}
        {activeTab==='calc' && (
          <div className="fade-up">
            <CarbonCalculator chains={chains} currentCategory={currentCategory.id} />
          </div>
        )}
        {activeTab==='certs' && (
          activeBatchId && activeChain.length>0
            ? <Certificate chain={activeChain} />
            : <CertificatesTable chains={chains} onView={(cId,bId)=>{ setActiveBatchId(bId); setActiveTab('certs'); }} />
        )}
      </main>

      <Chatbot currentUser={currentUser} currentCategory={currentCategory.name} />
    </div>
  );
};

export default App;
