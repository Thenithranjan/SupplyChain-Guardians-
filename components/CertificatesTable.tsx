
import React from 'react';
import { Block, MultiChainState } from '../types';
import { FileText, Download, ShieldCheck, ExternalLink, Leaf } from 'lucide-react';
import { CATEGORIES } from './LoginPage';

interface CertificatesTableProps {
  chains: MultiChainState;
  onView: (catId: string, batchId: string) => void;
}

const CertificatesTable: React.FC<CertificatesTableProps> = ({ chains, onView }) => {
  const flattenChains = () => {
    const list: { catId: string; batchId: string; blocks: Block[] }[] = [];
    Object.entries(chains).forEach(([catId, catChains]) => {
      Object.entries(catChains).forEach(([batchId, blocks]) => {
        list.push({ catId, batchId, blocks });
      });
    });
    return list;
  };

  const dashboardChains = flattenChains();

  return (
    <div className="animate-in">
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 4 }}>
          Certification Ledger
        </h2>
        <p className="section-label">Immutable proof of environmental stewardship</p>
      </div>

      {dashboardChains.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {dashboardChains.map(({ catId, batchId, blocks }) => {
            const cat = CATEGORIES.find(c => c.id === catId);
            const lastBlock = blocks[blocks.length - 1];
            const avgTrust = Math.round(blocks.reduce((acc, b) => acc + (b.trustAnalysis?.trustScore || 0), 0) / blocks.length);
            const totalEmissions = lastBlock.cumulativeEmissions;
            const trustColor = avgTrust > 80 ? '#10b981' : '#f59e0b';

            return (
              <div
                key={batchId}
                className="glass animate-in"
                style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'all 0.2s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(16,185,129,0.25)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
              >
                {/* Header strip */}
                <div style={{ height: 2, background: 'linear-gradient(90deg, #059669, #10b981, #34d399)' }} />

                <div style={{ padding: '22px 22px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 11, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={18} color="#10b981" />
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, background: `${trustColor}12`, border: `1px solid ${trustColor}22` }}>
                      <ShieldCheck size={12} color={trustColor} />
                      <span style={{ fontSize: 10, fontWeight: 700, color: trustColor, fontFamily: 'JetBrains Mono' }}>{avgTrust}% Trust</span>
                    </div>
                  </div>

                  <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 3, fontFamily: 'JetBrains Mono', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{batchId}</h3>
                  <p className="section-label" style={{ color: '#10b981', marginBottom: 18 }}>{cat?.name}</p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                    {[
                      { label: 'Total CO₂e', value: `${totalEmissions.toFixed(2)} kg` },
                      { label: 'Verified Nodes', value: `${blocks.length} block${blocks.length !== 1 ? 's' : ''}` },
                      { label: 'Chain ID', value: lastBlock.chainId },
                    ].map(row => (
                      <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="section-label">{row.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'JetBrains Mono' }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ padding: '14px 22px 22px', display: 'flex', gap: 8, marginTop: 'auto' }}>
                  <button
                    onClick={() => onView(catId, batchId)}
                    style={{ flex: 1, padding: '11px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', cursor: 'pointer', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'Space Grotesk', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(16,185,129,0.14)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(16,185,129,0.08)'}
                  >
                    <ExternalLink size={13} /> View Certificate
                  </button>
                  <button
                    onClick={() => onView(catId, batchId)}
                    style={{ width: 42, height: 42, borderRadius: 10, background: 'linear-gradient(135deg, #059669, #10b981)', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(16,185,129,0.25)', transition: 'all 0.2s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(16,185,129,0.4)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 14px rgba(16,185,129,0.25)'}
                  >
                    <Download size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ padding: '80px 24px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.07)', borderRadius: 20, background: 'rgba(255,255,255,0.01)' }}>
          <Leaf size={36} color="var(--text-muted)" style={{ opacity: 0.25, margin: '0 auto 12px' }} />
          <p className="section-label" style={{ opacity: 0.4 }}>No batches ready for certification</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, opacity: 0.5 }}>Complete a full supply chain journey to generate a certificate</p>
        </div>
      )}
    </div>
  );
};

export default CertificatesTable;
