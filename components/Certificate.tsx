
import React from 'react';
import { Block } from '../types';
import { ShieldCheck, Leaf, Download, ExternalLink } from 'lucide-react';

interface CertificateProps {
  chain: Block[];
}

const Certificate: React.FC<CertificateProps> = ({ chain }) => {
  const totalEmissions = chain.reduce((acc, b) => acc + b.emissions, 0);
  const avgTrust = Math.round(chain.reduce((acc, b) => acc + (b.trustAnalysis?.trustScore || 0), 0) / (chain.length || 1));
  const batchId = chain.length > 0 ? chain[0].batchId : "N/A";

  const baseUrl = window.location.origin + window.location.pathname;
  const verifyUrl = `${baseUrl}?calc=${encodeURIComponent(batchId)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(verifyUrl)}&bgcolor=060a0f&color=10b981&margin=1`;

  const handleDownload = () => { window.print(); };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32, paddingBottom: 60 }}>

      <div
        id="certificate-content"
        style={{
          width: '100%', maxWidth: 900,
          background: '#0d1420',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: 24, padding: '56px 64px',
          position: 'relative', overflow: 'hidden',
          boxShadow: '0 0 80px rgba(16,185,129,0.08), 0 24px 60px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #059669, #10b981, #06b6d4)' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.025, pointerEvents: 'none' }}>
          <Leaf size={500} color="#10b981" />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 56, position: 'relative' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 32, height: 2, background: '#10b981', borderRadius: 2 }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981', letterSpacing: '0.3em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono' }}>SupplyChain Guardians Verified</span>
            </div>
            <h1 style={{ fontSize: 48, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 12 }}>
              Carbon Integrity<br />Certificate
            </h1>
            <p style={{ fontSize: 11, color: '#475569', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono' }}>
              Digital Ledger Authenticated · Batch: {batchId}
            </p>
          </div>
          <ShieldCheck size={80} color="#10b981" strokeWidth={1.2} style={{ opacity: 0.8 }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48, position: 'relative' }}>
          <div style={{ padding: 36, background: 'rgba(16,185,129,0.06)', borderRadius: 20, border: '1px solid rgba(16,185,129,0.15)' }}>
            <h3 style={{ fontSize: 10, fontWeight: 700, color: '#10b981', letterSpacing: '0.25em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono', marginBottom: 16 }}>Audited Carbon Footprint</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: 52, fontWeight: 700, color: '#d1fae5', letterSpacing: '-0.02em', fontFamily: 'JetBrains Mono' }}>{totalEmissions.toFixed(2)}</span>
              <span style={{ fontSize: 20, color: '#10b981' }}>kg CO₂e</span>
            </div>
          </div>
          <div style={{ padding: 36, background: 'rgba(255,255,255,0.03)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.07)' }}>
            <h3 style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.25em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono', marginBottom: 16 }}>Blockchain Trust Score</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: 52, fontWeight: 700, color: '#f1f5f9', letterSpacing: '-0.02em', fontFamily: 'JetBrains Mono' }}>{avgTrust}%</span>
              <span style={{ fontSize: 20, color: '#94a3b8' }}>Verified</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 32, gap: 24, flexWrap: 'wrap', position: 'relative' }}>
          <div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 8 }}>SupplyChain Guardians Certification Authority</h4>
            <p style={{ fontSize: 12, color: '#94a3b8', maxWidth: 420, lineHeight: 1.7 }}>
              This document serves as immutable proof of environmental compliance. Scan the QR code for direct access to the cryptographic ledger.
            </p>
            <p style={{ fontSize: 10, color: '#10b981', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono', marginTop: 16 }}>
              Issued: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '20px 24px', background: 'rgba(255,255,255,0.03)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.07)', flexShrink: 0 }}>
            <div style={{ padding: 8, background: 'rgba(16,185,129,0.08)', borderRadius: 12, border: '1px solid rgba(16,185,129,0.15)' }}>
              <img src={qrUrl} alt="QR Code" style={{ width: 100, height: 100, display: 'block' }} onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200?text=QR'; }} />
            </div>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#10b981', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono', textAlign: 'center' }}>SCAN TO VERIFY<br />CARBON DATA</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button onClick={handleDownload} className="btn-neon" style={{ padding: '14px 32px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <Download size={18} /> Download Certificate PDF
        </button>
        <a href={verifyUrl} target="_blank" className="btn-ghost" style={{ padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, textDecoration: 'none' }}>
          <ExternalLink size={16} /> Open Public Verifier
        </a>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white !important; -webkit-print-color-adjust: exact; }
          header, nav, .fixed, button { display: none !important; }
          #certificate-content { border-radius: 0 !important; box-shadow: none !important; }
        }
        @page { size: A4; margin: 20mm; }
      `}} />
    </div>
  );
};

export default Certificate;
