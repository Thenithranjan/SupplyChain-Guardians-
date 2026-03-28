
import React, { useState, useMemo } from 'react';
import { Block, MultiChainState } from '../types';
import { CATEGORIES } from './LoginPage';
import {
  Calculator, Leaf, Zap, TrendingUp, TrendingDown,
  ChevronDown, ChevronRight, AlertTriangle, ShieldCheck,
  TreePine, Wind, BarChart2, Info,
} from 'lucide-react';

interface CarbonCalculatorProps {
  chains: MultiChainState;
  currentCategory?: string; // category id
}

// Emission factors (kg CO2e per unit)
const EMISSION_FACTORS: Record<string, { factor: number; label: string; unit: string }> = {
  energyKwh:       { factor: 0.45, label: 'Electricity',   unit: 'kWh'   },
  transport_dist:  { factor: 0.21, label: 'Transport',     unit: 'km'    },
  supply_distance: { factor: 0.21, label: 'Transport',     unit: 'km'    },
  weight_kg:       { factor: 0.03, label: 'Raw Material',  unit: 'kg'    },
  mass_inbound:    { factor: 0.03, label: 'Raw Material',  unit: 'kg'    },
  total_mass:      { factor: 0.04, label: 'Raw Intake',    unit: 'kg'    },
  plastic_mass:    { factor: 0.06, label: 'Plastic',       unit: 'g'     },
  material_weight: { factor: 0.05, label: 'Packaging',     unit: 'g'     },
  solvent_volume:  { factor: 0.08, label: 'Solvent',       unit: 'L'     },
  waste_treated:   { factor: 0.12, label: 'Waste',         unit: 'L'     },
  co2_level:       { factor: 0.001,label: 'Direct CO₂',   unit: 'ppm'   },
  machine_energy:  { factor: 0.45, label: 'Machine Power', unit: 'kWh'   },
  hvac_usage:      { factor: 0.45, label: 'HVAC',          unit: 'kWh'   },
  idle_energy:     { factor: 0.45, label: 'Idle Power',    unit: 'kWh'   },
};

const SCOPE_COLORS: Record<string, string> = {
  'Electricity':   '#2563eb',
  'Transport':     '#d97706',
  'Raw Material':  '#16a34a',
  'Raw Intake':    '#16a34a',
  'Plastic':       '#7c3aed',
  'Packaging':     '#7c3aed',
  'Solvent':       '#dc2626',
  'Waste':         '#dc2626',
  'Direct CO₂':   '#ef4444',
  'Machine Power': '#0891b2',
  'HVAC':          '#0891b2',
  'Idle Power':    '#0891b2',
};

interface StageBreakdown {
  actor: string;
  emissions: number;
  cumulativeEmissions: number;
  sources: { label: string; value: number; contribution: number; color: string }[];
  trust: number;
  efficiency: number;
}

const getEfficiencyLabel = (score: number) => {
  if (score >= 85) return { label: 'Excellent', color: '#16a34a', bg: '#dcfce7', border: '#bbf7d0' };
  if (score >= 70) return { label: 'Good',      color: '#0891b2', bg: '#cffafe', border: '#a5f3fc' };
  if (score >= 50) return { label: 'Fair',      color: '#d97706', bg: '#fef3c7', border: '#fcd34d' };
  return              { label: 'Poor',      color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' };
};

const treesOffset = (kg: number) => Math.ceil(kg / 21); // 1 tree absorbs ~21 kg CO2/year

const CarbonCalculator: React.FC<CarbonCalculatorProps> = ({ chains, currentCategory }) => {
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [selectedCat, setSelectedCat]     = useState<string>(currentCategory || '');
  const [expandedStage, setExpandedStage] = useState<number | null>(null);

  // Flatten all batches
  const allBatches = useMemo(() => {
    const list: { catId: string; batchId: string; blocks: Block[] }[] = [];
    Object.entries(chains).forEach(([catId, catChains]) =>
      Object.entries(catChains).forEach(([batchId, blocks]) =>
        list.push({ catId, batchId, blocks })
      )
    );
    return list;
  }, [chains]);

  const filteredBatches = selectedCat
    ? allBatches.filter(b => b.catId === selectedCat)
    : allBatches;

  const activeBatch = filteredBatches.find(b => b.batchId === selectedBatch)
    ?? filteredBatches[0] ?? null;

  // Build stage breakdown
  const stages: StageBreakdown[] = useMemo(() => {
    if (!activeBatch) return [];
    return activeBatch.blocks.map(block => {
      const sources: StageBreakdown['sources'] = [];
      let computed = 0;

      Object.entries(EMISSION_FACTORS).forEach(([field, info]) => {
        const val = parseFloat(block.data[field]);
        if (!isNaN(val) && val > 0) {
          const contribution = val * info.factor;
          computed += contribution;
          sources.push({
            label: info.label,
            value: contribution,
            contribution: 0, // calc after total
            color: SCOPE_COLORS[info.label] || '#64748b',
          });
        }
      });

      // fallback: use stored emissions
      const total = computed > 0 ? computed : block.emissions;
      sources.forEach(s => { s.contribution = total > 0 ? (s.value / total) * 100 : 0; });
      if (sources.length === 0 && block.emissions > 0) {
        sources.push({ label: 'Process Emissions', value: block.emissions, contribution: 100, color: '#16a34a' });
      }

      return {
        actor: block.actor,
        emissions: block.emissions,
        cumulativeEmissions: block.cumulativeEmissions,
        sources,
        trust: block.trustAnalysis?.trustScore || 0,
        efficiency: block.data.envScore || 0,
      };
    });
  }, [activeBatch]);

  const totalEmissions = activeBatch?.blocks[activeBatch.blocks.length - 1]?.cumulativeEmissions || 0;
  const avgTrust       = stages.length > 0 ? Math.round(stages.reduce((a, s) => a + s.trust, 0) / stages.length) : 0;
  const avgEfficiency  = stages.length > 0 ? Math.round(stages.reduce((a, s) => a + s.efficiency, 0) / stages.length) : 0;
  const highestStage   = stages.length > 0 ? stages.reduce((a, b) => a.emissions > b.emissions ? a : b) : null;
  const cat            = CATEGORIES.find(c => c.id === activeBatch?.catId);

  // Global summary across ALL batches
  const globalTotal = allBatches.reduce((acc, b) => acc + (b.blocks[b.blocks.length - 1]?.cumulativeEmissions || 0), 0);

  if (allBatches.length === 0) {
    return (
      <div className="animate-in" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, background: '#f0fdf4', border: '2px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <Calculator size={32} color="#16a34a" />
        </div>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>No Batches Yet</h3>
        <p style={{ fontSize: 14, color: '#64748b', maxWidth: 340, margin: '0 auto' }}>
          Submit your first actor form to start tracking carbon emissions across the supply chain.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-in">
      {/* ── Header ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#16a34a,#22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(22,163,74,.3)' }}>
            <Calculator size={20} color="#fff" />
          </div>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>Carbon Calculator</h2>
            <p className="section-label">Per-batch lifecycle emission breakdown & offset analysis</p>
          </div>
        </div>
      </div>

      {/* ── Global KPI bar ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total Global CO₂e', value: `${globalTotal.toFixed(2)} kg`, sub: 'all batches', color: '#16a34a', icon: <Leaf size={16} /> },
          { label: 'Active Batches',     value: String(allBatches.length),      sub: 'tracked',    color: '#2563eb', icon: <BarChart2 size={16}/> },
          { label: 'Trees to Offset',    value: String(treesOffset(globalTotal)),sub: 'equivalent', color: '#0891b2', icon: <TreePine size={16}/> },
          { label: 'Wind Factor',        value: `${Math.round(globalTotal * 0.62)} kWh`, sub: 'renewable needed', color: '#7c3aed', icon: <Wind size={16}/> },
        ].map(k => (
          <div key={k.label} className="stat-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
              <div style={{ color: k.color }}>{k.icon}</div>
              <span className="section-label">{k.label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: k.color, fontFamily: 'JetBrains Mono', lineHeight: 1 }}>{k.value}</div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Batch selector ── */}
      <div className="card" style={{ padding: '18px 22px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto' }}>
          <Calculator size={16} color="#16a34a" />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Select Batch to Analyse</span>
        </div>
        <select
          value={selectedCat}
          onChange={e => { setSelectedCat(e.target.value); setSelectedBatch(''); }}
          style={{ width: 'auto', minWidth: 200, fontSize: 13, padding: '10px 14px' }}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name.split('&')[0].trim()}</option>)}
        </select>
        <select
          value={selectedBatch || (filteredBatches[0]?.batchId ?? '')}
          onChange={e => setSelectedBatch(e.target.value)}
          style={{ width: 'auto', minWidth: 240, fontSize: 13, padding: '10px 14px' }}
        >
          {filteredBatches.map(b => <option key={b.batchId} value={b.batchId}>{b.batchId}</option>)}
        </select>
        {cat && (
          <span className="tag tag-green" style={{ marginLeft: 'auto' }}>{cat.name.split('&')[0].trim()}</span>
        )}
      </div>

      {activeBatch && (
        <>
          {/* ── Batch summary cards ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
            {/* Total emissions */}
            <div className="card" style={{ padding: 22, borderTop: '3px solid #16a34a' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <span className="section-label">Total CO₂e Emitted</span>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Zap size={16} color="#16a34a" />
                </div>
              </div>
              <div style={{ fontSize: 36, fontWeight: 800, color: '#0f172a', fontFamily: 'JetBrains Mono', lineHeight: 1, marginBottom: 4 }}>
                {totalEmissions.toFixed(2)}
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>kg CO₂e across {stages.length} stage{stages.length !== 1 ? 's' : ''}</div>
            </div>

            {/* Trust */}
            <div className="card" style={{ padding: 22, borderTop: `3px solid ${avgTrust > 80 ? '#16a34a' : avgTrust > 60 ? '#d97706' : '#dc2626'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <span className="section-label">Chain Trust Score</span>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: avgTrust > 80 ? '#dcfce7' : '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {avgTrust > 80 ? <ShieldCheck size={16} color="#16a34a" /> : <AlertTriangle size={16} color="#d97706" />}
                </div>
              </div>
              <div style={{ fontSize: 36, fontWeight: 800, color: avgTrust > 80 ? '#16a34a' : '#d97706', fontFamily: 'JetBrains Mono', lineHeight: 1, marginBottom: 4 }}>
                {avgTrust}%
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Average AI-verified trust index</div>
            </div>

            {/* Offset */}
            <div className="card" style={{ padding: 22, borderTop: '3px solid #0891b2' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <span className="section-label">Offset Requirement</span>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: '#cffafe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TreePine size={16} color="#0891b2" />
                </div>
              </div>
              <div style={{ fontSize: 36, fontWeight: 800, color: '#0891b2', fontFamily: 'JetBrains Mono', lineHeight: 1, marginBottom: 4 }}>
                {treesOffset(totalEmissions)}
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>trees/year to become carbon neutral</div>
            </div>
          </div>

          {/* ── Hotspot banner if high stage found ── */}
          {highestStage && (
            <div style={{ marginBottom: 20, padding: '14px 20px', borderRadius: 14, background: '#fffbeb', border: '1.5px solid #fcd34d', display: 'flex', alignItems: 'center', gap: 12 }}>
              <AlertTriangle size={18} color="#d97706" style={{ flexShrink: 0 }} />
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#92400e' }}>Emission Hotspot: </span>
                <span style={{ fontSize: 13, color: '#78350f' }}>
                  <strong>{highestStage.actor}</strong> contributes the highest single-stage emission at <strong>{highestStage.emissions.toFixed(2)} kg CO₂e</strong>.
                  {avgEfficiency > 0 && ` Average process efficiency is ${avgEfficiency}%.`}
                </span>
              </div>
            </div>
          )}

          {/* ── Per-stage accordion ── */}
          <div className="card" style={{ overflow: 'hidden', marginBottom: 24 }}>
            <div style={{ padding: '18px 22px', borderBottom: '1.5px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Stage-by-Stage Breakdown</h3>
                <p className="section-label" style={{ marginTop: 2 }}>Click a stage to expand source details</p>
              </div>
              <span className="tag tag-green">{activeBatch.batchId}</span>
            </div>

            {stages.map((stage, idx) => {
              const eff = getEfficiencyLabel(stage.efficiency);
              const isExpanded = expandedStage === idx;
              const pctOfTotal = totalEmissions > 0 ? (stage.emissions / totalEmissions) * 100 : 0;

              return (
                <div key={idx}>
                  <div
                    onClick={() => setExpandedStage(isExpanded ? null : idx)}
                    style={{ padding: '16px 22px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16, transition: 'background .15s', borderBottom: '1px solid #f1f5f9', background: isExpanded ? '#fafff9' : 'transparent' }}
                    onMouseEnter={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
                    onMouseLeave={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                  >
                    {/* Stage number */}
                    <div style={{ width: 32, height: 32, borderRadius: 9, background: isExpanded ? '#dcfce7' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: isExpanded ? '#16a34a' : '#64748b', fontFamily: 'JetBrains Mono', flexShrink: 0 }}>
                      {String(idx + 1).padStart(2, '0')}
                    </div>

                    {/* Actor name + progress bar */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{stage.actor}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, marginLeft: 12 }}>
                          <span style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', fontFamily: 'JetBrains Mono' }}>{stage.emissions.toFixed(2)} kg</span>
                          <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>{pctOfTotal.toFixed(1)}%</span>
                        </div>
                      </div>
                      <div style={{ height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${Math.min(pctOfTotal, 100)}%`, background: pctOfTotal > 30 ? 'linear-gradient(90deg,#f59e0b,#ef4444)' : 'linear-gradient(90deg,#16a34a,#22c55e)', borderRadius: 99, transition: 'width .6s ease' }} />
                      </div>
                    </div>

                    {/* Efficiency badge */}
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, background: eff.bg, border: `1px solid ${eff.border}`, flexShrink: 0 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: eff.color, fontFamily: 'JetBrains Mono' }}>{eff.label}</span>
                    </div>

                    {/* Expand icon */}
                    <div style={{ color: '#cbd5e1', flexShrink: 0, transition: 'transform .2s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                      <ChevronDown size={16} />
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div style={{ padding: '16px 22px 20px 70px', background: '#fafff9', borderBottom: '1px solid #f1f5f9', animation: 'animateIn .2s ease' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                        {/* Emission sources */}
                        <div>
                          <div className="section-label" style={{ marginBottom: 12 }}>Emission Sources</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {stage.sources.map((s, si) => (
                              <div key={si}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
                                    <span style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>{s.label}</span>
                                  </div>
                                  <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', fontFamily: 'JetBrains Mono' }}>{s.value.toFixed(3)} kg</span>
                                </div>
                                <div style={{ height: 4, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                                  <div style={{ height: '100%', width: `${s.contribution}%`, background: s.color, borderRadius: 99, opacity: 0.75 }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Stage stats */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <div className="section-label" style={{ marginBottom: 2 }}>Stage Metrics</div>
                          {[
                            { label: 'Stage Emissions',  value: `${stage.emissions.toFixed(3)} kg CO₂e` },
                            { label: 'Cumulative Total', value: `${stage.cumulativeEmissions.toFixed(3)} kg CO₂e` },
                            { label: 'Trust Score',      value: `${stage.trust}%` },
                            { label: 'Efficiency Index', value: stage.efficiency > 0 ? `${stage.efficiency}%` : '—' },
                            { label: 'Trees to Offset',  value: `${treesOffset(stage.emissions)} tree${treesOffset(stage.emissions) !== 1 ? 's' : ''}/yr` },
                          ].map(row => (
                            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                              <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{row.label}</span>
                              <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', fontFamily: 'JetBrains Mono' }}>{row.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Emission flow waterfall ── */}
          <div className="card" style={{ padding: '22px 24px', marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ width: 3, height: 20, background: 'linear-gradient(180deg,#16a34a,#0891b2)', borderRadius: 4 }} />
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Cumulative Carbon Flow</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120, padding: '0 8px' }}>
              {stages.map((stage, idx) => {
                const maxE = Math.max(...stages.map(s => s.cumulativeEmissions), 0.01);
                const barH = Math.max((stage.cumulativeEmissions / maxE) * 100, 4);
                const isHot = stage.emissions === Math.max(...stages.map(s => s.emissions));
                return (
                  <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 9, fontWeight: 700, color: '#0f172a', fontFamily: 'JetBrains Mono' }}>
                      {stage.cumulativeEmissions.toFixed(1)}
                    </span>
                    <div
                      title={`${stage.actor}: ${stage.cumulativeEmissions.toFixed(2)} kg cumulative`}
                      style={{
                        width: '100%', height: `${barH}%`, minHeight: 6,
                        borderRadius: '6px 6px 0 0',
                        background: isHot
                          ? 'linear-gradient(180deg,#ef4444,#f97316)'
                          : `linear-gradient(180deg,#22c55e,#16a34a)`,
                        cursor: 'pointer', transition: 'opacity .2s',
                      }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '0.75'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
                    />
                    <span style={{ fontSize: 8, color: '#94a3b8', fontFamily: 'JetBrains Mono', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100%', textAlign: 'center' }}>
                      {stage.actor.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Offset recommendations ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="card" style={{ padding: '20px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <TreePine size={16} color="#16a34a" />
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Offset Plan</h3>
              </div>
              {[
                { label: 'Reforestation',  value: `${treesOffset(totalEmissions)} trees`,              color: '#16a34a', desc: 'Plant & maintain for 1 year' },
                { label: 'Solar Replace',  value: `${Math.round(totalEmissions * 0.62)} kWh`,          color: '#d97706', desc: 'Equivalent renewable energy' },
                { label: 'Carbon Credits', value: `${(totalEmissions * 0.012).toFixed(2)} credits`,     color: '#7c3aed', desc: 'At $12/tonne market rate' },
              ].map(o => (
                <div key={o.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #f1f5f9', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{o.label}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{o.desc}</div>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 800, color: o.color, fontFamily: 'JetBrains Mono' }}>{o.value}</span>
                </div>
              ))}
            </div>

            <div className="card" style={{ padding: '20px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Info size={16} color="#0891b2" />
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Emission Benchmarks</h3>
              </div>
              {[
                { label: 'Economy flight (1 seat)',    kg: 255,  icon: '✈️' },
                { label: 'Driving 1,000 km (petrol)', kg: 210,  icon: '🚗' },
                { label: 'One month of streaming',    kg: 0.036,icon: '📺' },
                { label: 'Producing 1 kg beef',       kg: 27,   icon: '🥩' },
              ].map(b => {
                const pct = totalEmissions > 0 ? Math.min((totalEmissions / b.kg) * 100, 999) : 0;
                return (
                  <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{b.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: 11, color: '#475569', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.label}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', fontFamily: 'JetBrains Mono', flexShrink: 0, marginLeft: 8 }}>{b.kg} kg</span>
                      </div>
                      <div style={{ height: 4, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: pct >= 100 ? 'linear-gradient(90deg,#ef4444,#f97316)' : 'linear-gradient(90deg,#16a34a,#22c55e)', borderRadius: 99 }} />
                      </div>
                    </div>
                    <span style={{ fontSize: 10, color: pct >= 100 ? '#ef4444' : '#16a34a', fontWeight: 700, fontFamily: 'JetBrains Mono', flexShrink: 0 }}>
                      {pct >= 100 ? `${pct.toFixed(0)}%` : `${pct.toFixed(1)}%`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CarbonCalculator;
