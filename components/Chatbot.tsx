
import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Sparkles, Trash2, ChevronRight } from 'lucide-react';
import { askChatbot } from '../services/geminiService';

interface Message { role: 'user' | 'model'; text: string; time: string; }
interface ChatbotProps { currentUser: string; currentCategory: string; }

const SUGGESTIONS = [
  'What is my carbon footprint so far?',
  'How does blockchain verify emissions?',
  'What is a good trust score?',
  'Tips to reduce CO₂ in my process?',
];

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const TypingDots = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 2px' }}>
    {[0, 1, 2].map(i => (
      <div key={i} style={{
        width: 7, height: 7, borderRadius: '50%', background: '#16a34a',
        animation: `chatDot 1.2s ease-in-out ${i * 0.2}s infinite`,
        opacity: 0.7,
      }} />
    ))}
    <style>{`@keyframes chatDot{0%,80%,100%{transform:scale(0.6);opacity:.4}40%{transform:scale(1);opacity:1}}`}</style>
  </div>
);

const Chatbot: React.FC<ChatbotProps> = ({ currentUser, currentCategory }) => {
  const [isOpen, setIsOpen]     = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [unread, setUnread]     = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-greet on mount
  useEffect(() => {
    if (messages.length === 0) {
      const greet = async () => {
        setLoading(true);
        const r = await askChatbot(
          'Hello! I just logged in. Can you introduce yourself in 2 sentences and tell me the one most important thing I should do?',
          [],
          { role: currentUser, category: currentCategory }
        );
        setMessages([{ role: 'model', text: r, time: now() }]);
        setLoading(false);
        setUnread(prev => prev + 1);
      };
      greet();
    }
  }, [currentUser, currentCategory]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  // Clear unread when opened
  useEffect(() => {
    if (isOpen) setUnread(0);
  }, [isOpen]);

  const handleSend = async (text?: string, e?: React.FormEvent) => {
    e?.preventDefault();
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(p => [...p, { role: 'user', text: msg, time: now() }]);
    setLoading(true);
    const r = await askChatbot(msg, messages, { role: currentUser, category: currentCategory });
    setMessages(p => [...p, { role: 'model', text: r, time: now() }]);
    setLoading(false);
  };

  const handleClear = () => {
    setMessages([]);
    setUnread(0);
  };

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      {isOpen && (
        <div style={{
          marginBottom: 12, width: 380, height: 540,
          background: '#fff', border: '1.5px solid #e2e8f0',
          borderRadius: 24, boxShadow: '0 24px 64px rgba(0,0,0,.16)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          animation: 'chatSlideUp .3s cubic-bezier(.4,0,.2,1)',
        }}>
          <style>{`
            @keyframes chatSlideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
          `}</style>

          {/* ── Header ── */}
          <div style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={17} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#fff', letterSpacing: '-0.01em' }}>EcoAssistant</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 1 }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#a7f3d0' }} className="pulse" />
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,.8)', letterSpacing: '.12em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono' }}>AI · Online</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {messages.length > 0 && (
                <button
                  onClick={handleClear}
                  title="Clear chat"
                  style={{ background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.25)', color: '#fff', width: 30, height: 30, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.25)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.15)'}
                >
                  <Trash2 size={13} />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                style={{ background: 'rgba(255,255,255,.15)', border: '1px solid rgba(255,255,255,.25)', color: '#fff', width: 30, height: 30, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.25)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.15)'}
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* ── Context badge ── */}
          <div style={{ padding: '8px 16px', background: '#f0fdf4', borderBottom: '1px solid #dcfce7', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#16a34a', letterSpacing: '.1em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono' }}>
              Context:
            </span>
            <span style={{ fontSize: 10, color: '#059669', fontFamily: 'JetBrains Mono', fontWeight: 600 }}>
              {currentUser} · {currentCategory}
            </span>
          </div>

          {/* ── Messages ── */}
          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 14, background: '#f8fafc' }}>

            {/* Empty state with suggestions */}
            {messages.length === 0 && !loading && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', fontFamily: 'JetBrains Mono', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 4 }}>Suggested questions</p>
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 14px', borderRadius: 12, border: '1.5px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: 12, fontWeight: 600, cursor: 'pointer', textAlign: 'left', transition: 'all .2s', fontFamily: 'Plus Jakarta Sans' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#16a34a'; (e.currentTarget as HTMLElement).style.color = '#16a34a'; (e.currentTarget as HTMLElement).style.background = '#f0fdf4'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLElement).style.color = '#475569'; (e.currentTarget as HTMLElement).style.background = '#fff'; }}
                  >
                    <span>{s}</span>
                    <ChevronRight size={13} style={{ flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 4 }}>
                <div style={{
                  maxWidth: '85%', padding: '10px 14px',
                  borderRadius: m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: m.role === 'user' ? 'linear-gradient(135deg,#16a34a,#22c55e)' : '#fff',
                  color: m.role === 'user' ? '#fff' : '#1e293b',
                  fontSize: 13, lineHeight: 1.65, fontFamily: 'Plus Jakarta Sans', fontWeight: 500,
                  boxShadow: '0 1px 4px rgba(0,0,0,.08)',
                  border: m.role === 'model' ? '1.5px solid #e2e8f0' : undefined,
                }}>
                  {m.text}
                </div>
                <span style={{ fontSize: 9, color: '#cbd5e1', fontFamily: 'JetBrains Mono', letterSpacing: '.06em' }}>{m.time}</span>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{ padding: '10px 16px', borderRadius: '16px 16px 16px 4px', background: '#fff', border: '1.5px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,.06)' }}>
                  <TypingDots />
                </div>
              </div>
            )}
          </div>

          {/* ── Input ── */}
          <form onSubmit={(e) => handleSend(undefined, e)} style={{ padding: '12px 14px', borderTop: '1.5px solid #f1f5f9', display: 'flex', gap: 8, background: '#fff' }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask EcoAssistant..."
              style={{ flex: 1, padding: '10px 14px', fontSize: 13, borderRadius: 12 }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                width: 42, height: 42, flexShrink: 0, borderRadius: 12,
                background: 'linear-gradient(135deg,#16a34a,#22c55e)',
                border: 'none', color: '#fff', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: (loading || !input.trim()) ? .45 : 1,
                transition: 'all .2s', boxShadow: '0 4px 12px rgba(22,163,74,.3)',
              }}
              onMouseEnter={e => { if (!loading && input.trim()) (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)'; }}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* ── Toggle button ── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 56, height: 56, borderRadius: 18,
          background: isOpen ? '#fff' : 'linear-gradient(135deg,#16a34a,#22c55e)',
          border: isOpen ? '1.5px solid #e2e8f0' : 'none',
          color: isOpen ? '#16a34a' : '#fff',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: isOpen ? '0 4px 16px rgba(0,0,0,.12)' : '0 8px 28px rgba(22,163,74,.45)',
          transition: 'all .3s cubic-bezier(.4,0,.2,1)',
          position: 'relative',
        }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}
      >
        {isOpen ? <X size={20} /> : <MessageSquare size={22} />}
        {!isOpen && unread > 0 && (
          <div style={{
            position: 'absolute', top: -4, right: -4,
            width: 18, height: 18, borderRadius: '50%',
            background: '#ef4444', color: '#fff',
            fontSize: 10, fontWeight: 800, fontFamily: 'JetBrains Mono',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #fff', boxShadow: '0 2px 6px rgba(239,68,68,.4)',
          }}>{unread}</div>
        )}
      </button>
    </div>
  );
};

export default Chatbot;
