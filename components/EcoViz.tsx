
import React from 'react';
import { Block, MultiChainState } from '../types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, ComposedChart, Line,
  PieChart, Pie, Cell, Legend
} from 'recharts';

interface EcoVizProps {
  chain?: Block[];
  globalChains?: MultiChainState;
}

const NEON_COLORS = ['#10b981', '#06b6d4', '#a78bfa', '#f59e0b', '#f472b6'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: '12px 16px', fontFamily: 'Plus Jakarta Sans', boxShadow: '0 4px 16px rgba(0,0,0,.1)' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ fontSize: 13, fontWeight: 700, color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

const EcoViz: React.FC<EcoVizProps> = ({ chain, globalChains }) => {
  const isGlobal = !!globalChains;

  const getGlobalData = () => {
    if (!globalChains) return [];
    const categoryAggregates: Record<string, { name: string, emissions: number, count: number, trust: number }> = {};
    Object.entries(globalChains).forEach(([catId, batches]) => {
      Object.entries(batches).forEach(([batchId, blocks]) => {
        const lastBlock = blocks[blocks.length - 1];
        if (!categoryAggregates[catId]) {
          categoryAggregates[catId] = { name: lastBlock.category, emissions: 0, count: 0, trust: 0 };
        }
        categoryAggregates[catId].emissions += lastBlock.cumulativeEmissions;
        categoryAggregates[catId].count += 1;
        categoryAggregates[catId].trust += blocks.reduce((acc, b) => acc + (b.trustAnalysis?.trustScore || 0), 0) / blocks.length;
      });
    });
    return Object.values(categoryAggregates).map(v => ({ ...v, avgTrust: Math.round(v.trust / v.count) }));
  };

  const getSingleChainData = () => {
    if (!chain) return [];
    return chain.map(b => ({
      name: b.actor,
      emissions: b.emissions,
      cumulative: b.cumulativeEmissions,
      trust: b.trustAnalysis?.trustScore || 0,
    }));
  };

  const data = isGlobal ? getGlobalData() : getSingleChainData();
  const totalEmissions = isGlobal
    ? data.reduce((acc: number, curr: any) => acc + curr.emissions, 0)
    : (chain?.reduce((acc, curr) => acc + curr.emissions, 0) || 0);
  const avgTrust = Math.round(
    isGlobal
      ? (data.reduce((acc: number, curr: any) => acc + curr.avgTrust, 0) / (data.length || 1))
      : (chain?.reduce((acc, b) => acc + (b.trustAnalysis?.trustScore || 0), 0) / (chain?.length || 1)) || 0
  );

  const chartAxisStyle = { fill: '#475569', fontSize: 10, fontFamily: 'JetBrains Mono', fontWeight: 600 };

  return (
    <div className="animate-in">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: 4 }}>
          {isGlobal ? 'Global Analytics' : 'Chain Analytics'}
        </h2>
        <p className="section-label">
          {isGlobal ? 'Cross-sector carbon & trust intelligence' : 'Batch journey impact metrics'}
        </p>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: isGlobal ? 'Global CO₂ Impact' : 'Total Emissions', value: `${totalEmissions.toFixed(2)}`, unit: 'kg CO₂e', color: '#10b981' },
          { label: 'Ecosystem Integrity', value: `${avgTrust}%`, unit: 'AI Verified', color: '#06b6d4' },
          { label: isGlobal ? 'Industry Domains' : 'Process Nodes', value: String(data.length), unit: 'active', color: '#a78bfa' },
        ].map(kpi => (
          <div key={kpi.label} className="stat-card">
            <div className="section-label" style={{ marginBottom: 8 }}>{kpi.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 32, fontWeight: 700, color: kpi.color, fontFamily: 'JetBrains Mono', lineHeight: 1 }}>{kpi.value}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{kpi.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>

        {/* Bar chart: emissions */}
        <div className="glass" style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 3, height: 20, background: 'linear-gradient(180deg, #10b981, #059669)', borderRadius: 4 }} />
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
              {isGlobal ? 'Carbon Intensity by Sector' : 'Stage Impact Breakdown'}
            </h3>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={chartAxisStyle} axisLine={false} tickLine={false} />
                <YAxis tick={chartAxisStyle} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <Bar dataKey="emissions" fill="url(#barGrad)" name="CO₂e (kg)" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie or Area chart */}
        <div className="glass" style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 3, height: 20, background: 'linear-gradient(180deg, #06b6d4, #0891b2)', borderRadius: 4 }} />
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
              {isGlobal ? 'Industry Distribution %' : 'Carbon Accretion Trend'}
            </h3>
          </div>
          <div style={{ height: 260 }}>
            {isGlobal ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} innerRadius={65} outerRadius={100} paddingAngle={4} dataKey="emissions">
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={NEON_COLORS[index % NEON_COLORS.length]} stroke="#e2e8f0" strokeWidth={1} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 10, fontFamily: 'JetBrains Mono', color: '#64748b', paddingTop: 16 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={chartAxisStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={chartAxisStyle} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="cumulative" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#areaGrad)" name="Total CO₂e" dot={{ r: 5, fill: '#06b6d4', stroke: '#1a2332', strokeWidth: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Composed chart: full width */}
        <div className="glass" style={{ padding: '24px 28px', gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 3, height: 20, background: 'linear-gradient(180deg, #a78bfa, #7c3aed)', borderRadius: 4 }} />
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
              Sustainability vs. Trust Integrity Matrix
            </h3>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data}>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={chartAxisStyle} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={chartAxisStyle} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={chartAxisStyle} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10, fontFamily: 'JetBrains Mono', color: '#64748b' }} />
                <defs>
                  <linearGradient id="barGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <Bar yAxisId="left" dataKey="emissions" barSize={36} fill="url(#barGrad2)" name="CO₂ Emissions" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey={isGlobal ? "avgTrust" : "trust"} stroke="#a78bfa" strokeWidth={3} name="AI Trust Index" dot={{ r: 5, fill: '#a78bfa', stroke: '#0d1420', strokeWidth: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EcoViz;
