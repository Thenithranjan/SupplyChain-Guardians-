
import React, { useState, useEffect, useRef } from 'react';
import { Bot, Maximize2, Minimize2, Send, Loader2, Terminal, Sparkles, Database } from 'lucide-react';
import { askChatbot } from '../services/geminiService';
import { MultiChainState } from '../types';

interface FullScreenLLMProps {
  chains: MultiChainState;
  currentUser: string;
}

const FullScreenLLM: React.FC<FullScreenLLMProps> = ({ chains, currentUser }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const h = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const handleAudit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    const dataContext = `SYSTEM CONTEXT: You are an industrial supply chain auditor for the SupplyChain Guardians platform. Current data state: ${JSON.stringify(chains)}. Analyze requested batch or provide cross-chain compliance reports.`;
    const response = await askChatbot(`${dataContext}\n\nQuery: ${userMsg}`, messages, { role: currentUser, category: 'Global Auditor' });
    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setLoading(false);
  };

  const suggestions = [
    'Audit all batches for anomalies',
    'Check carbon threshold compliance',
    'Verify Stage 100 hierarchy chain',
    'Generate cross-chain trust report',
  ];

  return (
    <div
      ref={containerRef}
      className="card fade-up"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: isFullscreen ? '100vh' : 640,
        borderRadius: isFullscreen ? 0 : 20,
        overflow: 'hidden',
        transition: 'all 0.3s',
        background: '#ffffff',
      }}
    >
      {/* ── Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, #16a34a, #22c55e)',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 13,
            background: 'rgba(255,255,255,0.2)',
            border: '1.5px solid rgba(255,255,255,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={22} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>SupplyChain Guardians AI Auditor</h3>
              <span style={{
                fontSize: 9, fontWeight: 700, letterSpacing: '.1em',
                background: 'rgba(255,255,255,0.2)', color: '#fff',
                padding: '3px 8px', borderRadius: 20,
                fontFamily: 'JetBrains Mono', textTransform: 'uppercase',
                border: '1px solid rgba(255,255,255,0.3)',
              }}>Neural v3</span>
            </div>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
              Autonomous Compliance &amp; Integrity Verification
            </p>
          </div>
        </div>
        <button
          onClick={toggleFullscreen}
          style={{
            padding: '9px', borderRadius: 10,
            background: 'rgba(255,255,255,0.15)',
            border: '1.5px solid rgba(255,255,255,0.25)',
            color: '#fff', cursor: 'pointer', transition: 'all 0.2s',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.25)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.15)'}
        >
          {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── Sidebar ── */}
        <div style={{
          width: 260,
          borderRight: '1.5px solid #f1f5f9',
          padding: '20px 18px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          background: '#fafffe',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
              <Database size={14} color="#16a34a" />
              <span className="label" style={{ color: '#16a34a' }}>Active Datasets</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Object.keys(chains).length > 0
                ? Object.entries(chains).map(([cat, batches]) => (
                    <div key={cat} style={{
                      padding: '10px 13px',
                      background: '#f0fdf4',
                      borderRadius: 10,
                      border: '1.5px solid #bbf7d0',
                    }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: '#16a34a', marginBottom: 2, fontFamily: 'JetBrains Mono' }}>{cat}</p>
                      <p style={{ fontSize: 11, color: '#64748b', fontFamily: 'JetBrains Mono' }}>{Object.keys(batches).length} batch(es)</p>
                    </div>
                  ))
                : (
                    <p style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>No ledger data loaded.</p>
                  )
              }
            </div>
          </div>

          <div style={{
            padding: '14px 16px',
            background: '#f0fdf4',
            border: '1.5px solid #bbf7d0',
            borderRadius: 14,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
              <Sparkles size={14} color="#16a34a" />
              <span className="label" style={{ color: '#16a34a' }}>Capabilities</span>
            </div>
            {['Anomaly Detection', 'CO₂e Optimization', 'Fraud Verification', 'Process Hardening', 'Trust Analysis'].map(cap => (
              <div key={cap} style={{
                fontSize: 12, color: '#475569',
                marginBottom: 7,
                display: 'flex', alignItems: 'center', gap: 8,
                fontWeight: 500,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }} />
                {cap}
              </div>
            ))}
          </div>
        </div>

        {/* ── Chat area ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
          <div
            ref={scrollRef}
            style={{
              flex: 1, overflowY: 'auto',
              padding: '24px',
              display: 'flex', flexDirection: 'column', gap: 16,
            }}
          >
            {/* Empty state */}
            {messages.length === 0 && (
              <div style={{
                flex: 1, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                textAlign: 'center', maxWidth: 500, margin: '0 auto', padding: '40px 0',
              }}>
                <div style={{
                  width: 68, height: 68, borderRadius: 20,
                  background: '#dcfce7', border: '2px solid #bbf7d0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 22, boxShadow: '0 4px 20px rgba(22,163,74,0.15)',
                }}>
                  <Terminal size={30} color="#16a34a" />
                </div>
                <h4 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>
                  Neural Audit Ready
                </h4>
                <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.7, marginBottom: 28, maxWidth: 380 }}>
                  Query the SupplyChain Guardians for anomalies, compliance reports, or cross-chain analysis. I have real-time access to all blockchain data.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                  {suggestions.map(s => (
                    <button
                      key={s}
                      onClick={() => setInput(s)}
                      style={{
                        padding: '9px 16px', borderRadius: 10,
                        background: '#fff',
                        border: '1.5px solid #e2e8f0',
                        color: '#475569',
                        fontSize: 12, fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'Plus Jakarta Sans',
                        transition: 'all 0.2s',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = '#16a34a';
                        (e.currentTarget as HTMLElement).style.color = '#16a34a';
                        (e.currentTarget as HTMLElement).style.background = '#f0fdf4';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0';
                        (e.currentTarget as HTMLElement).style.color = '#475569';
                        (e.currentTarget as HTMLElement).style.background = '#fff';
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '78%',
                  padding: '13px 17px',
                  borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: m.role === 'user'
                    ? 'linear-gradient(135deg, #16a34a, #22c55e)'
                    : '#ffffff',
                  border: m.role === 'model' ? '1.5px solid #e2e8f0' : 'none',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  fontSize: 13,
                  lineHeight: 1.75,
                  color: m.role === 'user' ? '#ffffff' : '#1e293b',
                  fontFamily: 'Plus Jakarta Sans',
                  fontWeight: 500,
                }}>
                  {m.text}
                </div>
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  padding: '12px 18px',
                  borderRadius: '18px 18px 18px 4px',
                  background: '#fff',
                  border: '1.5px solid #e2e8f0',
                  display: 'flex', alignItems: 'center', gap: 10,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}>
                  <Loader2 size={16} color="#16a34a" style={{ animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: 12, color: '#64748b', fontFamily: 'JetBrains Mono', letterSpacing: '.06em', textTransform: 'uppercase', fontWeight: 600 }}>
                    Analyzing Ledger...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ── Input bar ── */}
          <div style={{
            padding: '16px 20px',
            borderTop: '1.5px solid #e2e8f0',
            background: '#ffffff',
          }}>
            <form onSubmit={handleAudit} style={{ display: 'flex', gap: 10 }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="e.g. 'Run cross-chain carbon report' or 'Find anomalies in BATCH-001'..."
                style={{
                  flex: 1, padding: '13px 18px',
                  borderRadius: 12,
                  fontSize: 13,
                  color: '#1e293b',
                  background: '#f8fafc',
                }}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="btn-primary"
                style={{
                  paddingLeft: 24, paddingRight: 24,
                  flexShrink: 0, height: 48,
                  display: 'flex', alignItems: 'center',
                  gap: 8, fontSize: 13,
                  opacity: (loading || !input.trim()) ? 0.5 : 1,
                }}
              >
                {loading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={16} />}
                Execute
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default FullScreenLLM;
