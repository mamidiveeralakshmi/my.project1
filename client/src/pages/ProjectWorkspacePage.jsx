import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  AlertCircle,
  ArrowLeft,
  Compass,
  DollarSign,
  Gauge,
  Globe2,
  Grid2x2,
  Layers,
  Loader2,
  Megaphone,
  Presentation,
  Printer,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { formatCurrency, scoreColor } from '../lib/format';

const TABS = [
  { id: 'overview', label: 'Idea Analyzer', icon: Gauge },
  { id: 'audience', label: 'Audience', icon: Users },
  { id: 'competitors', label: 'Competitors', icon: Target },
  { id: 'business', label: 'Business & Revenue', icon: Layers },
  { id: 'swot', label: 'SWOT', icon: Grid2x2 },
  { id: 'market', label: 'Market & UVP', icon: Globe2 },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'roadmap', label: 'Roadmap', icon: Compass },
  { id: 'financials', label: 'Financials', icon: DollarSign },
];

export default function ProjectWorkspacePage() {
  const { id } = useParams();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProject(id)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load project workspace.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handlePrintSection = (tabId) => {
    setActiveTab(tabId);
    setTimeout(() => window.print(), 150);
  };

  if (loading) {
    return (
      <AppShell>
        <div className="glass-card p-12 flex items-center justify-center gap-3 text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
          Loading startup workspace...
        </div>
      </AppShell>
    );
  }

  if (error || !data?.project) {
    return (
      <AppShell>
        <div className="glass-card p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Workspace Unavailable</h2>
          <p className="text-sm text-slate-400">{error || 'Project not found.'}</p>
          <Link to="/projects" className="btn-secondary inline-flex">
            <ArrowLeft className="h-4 w-4" /> Back to Projects
          </Link>
        </div>
      </AppShell>
    );
  }

  const { project, businessPlan } = data;
  const currency = project.currency || 'INR';
  const isDemo =
    project.generation_source === 'demo_fallback' ||
    businessPlan?.generation_source === 'demo_fallback' ||
    location.state?.isDemoFallback;

  const ideaAnalysis = businessPlan?.idea_analysis || {};
  const audience = businessPlan?.target_audience || {};
  const persona = audience.primaryPersona || {};
  const competitors = businessPlan?.competitor_analysis || [];
  const businessModel = businessPlan?.business_model || {};
  const revenueModels = businessPlan?.revenue_models || [];
  const swot = businessPlan?.swot || {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
  };
  const market = businessPlan?.market_opportunity || {};
  const uvp = businessPlan?.uvp || {};
  const marketing = businessPlan?.marketing_strategy || {};
  const roadmap = businessPlan?.implementation_roadmap || [];
  const financials = businessPlan?.financial_projections || {};
  const yearly = financials.yearlyProjections || [];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <Link
              to="/projects"
              className="no-print inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-white print-text-dark">
                {project.title}
              </h1>
              <span className={`badge-pill ${scoreColor(project.feasibility_score)}`}>
                Feasibility: {project.feasibility_score || 0}/100
              </span>
              {isDemo && (
                <span className="badge-pill border-amber-400/40 bg-amber-500/15 text-amber-200">
                  Demo Fallback
                </span>
              )}
            </div>
            <p className="text-sm text-slate-300 max-w-3xl">
              {project.tagline || project.one_line_pitch}
            </p>
            <p className="text-xs text-slate-400">
              {project.industry} · {project.target_geography} · Stage: {project.stage} · Ask:{' '}
              {formatCurrency(project.funding_goal, currency, true)} ({currency})
            </p>
          </div>

          <div className="no-print flex flex-wrap gap-2 shrink-0">
            <button onClick={() => handlePrintSection(activeTab)} className="btn-secondary text-xs">
              <Printer className="h-3.5 w-3.5" /> Export PDF
            </button>
            <button onClick={() => handlePrintSection('swot')} className="btn-secondary text-xs">
              <Grid2x2 className="h-3.5 w-3.5" /> Print SWOT
            </button>
            <button onClick={() => handlePrintSection('financials')} className="btn-secondary text-xs">
              <DollarSign className="h-3.5 w-3.5" /> Print Financials
            </button>
            <Link to={`/projects/${project.id}/pitch-deck`} className="btn-primary text-xs">
              <Presentation className="h-3.5 w-3.5" /> 12-Slide Pitch Studio
            </Link>
          </div>
        </div>

        {/* Demo Fallback Notice */}
        {isDemo && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Demo Fallback Mode:</strong> This plan was generated using PitchCraft AI's
              illustrative fallback because <code>GEMINI_API_KEY</code> was not configured on the
              server. Set your key in <code>server/.env</code> to generate live Gemini 2.5 Flash
              strategy analyses.
            </span>
          </div>
        )}

        {/* Tabs */}
        <div className="no-print overflow-x-auto pb-1">
          <div className="inline-flex items-center gap-1.5 glass-card p-1.5 rounded-2xl">
            {TABS.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                onClick={() => setActiveTab(tabId)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                  activeTab === tabId
                    ? 'bg-gradient-to-r from-violet-600/80 to-indigo-600/80 text-white shadow'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {!businessPlan ? (
          <div className="glass-card p-10 text-center">
            <Sparkles className="h-8 w-8 text-violet-400 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-white">No Business Plan Yet</h2>
            <p className="text-sm text-slate-400 mt-1">
              This project was created as a manual draft. Use the Idea Wizard to generate a complete AI workspace.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* TAB 1: Idea Analyzer */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="glass-card p-6">
                  <h2 className="text-lg font-semibold text-white mb-2">Executive Summary</h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {businessPlan.executive_summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Feasibility Score</p>
                    <p className="text-5xl font-extrabold text-white mt-2">
                      {ideaAnalysis.feasibilityScore ?? project.feasibility_score ?? 0}
                    </p>
                    <p className="text-xs text-violet-300 mt-2 font-medium">
                      {ideaAnalysis.verdict || 'Evaluated'}
                    </p>
                  </div>
                  <div className="glass-card p-6 lg:col-span-2 space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold text-violet-300">Problem Statement</h3>
                      <p className="text-sm text-slate-300 mt-1">{ideaAnalysis.problemStatement}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-cyan-300">Solution Overview</h3>
                      <p className="text-sm text-slate-300 mt-1">{ideaAnalysis.solutionOverview}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <ListCard title="Core Strengths" items={ideaAnalysis.strengths} tone="emerald" />
                  <ListCard title="Key Risks" items={ideaAnalysis.keyRisks} tone="rose" />
                  <ListCard
                    title="Next Validation Steps"
                    items={ideaAnalysis.nextValidationSteps}
                    tone="violet"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: Target Audience */}
            {activeTab === 'audience' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="glass-card p-6 lg:col-span-2 space-y-4">
                  <span className="badge-pill border-violet-400/30 bg-violet-500/15 text-violet-200">
                    Primary Persona
                  </span>
                  <h2 className="text-xl font-bold text-white">{persona.name || 'Early Adopter'}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                      <span className="text-slate-400">Age Range</span>
                      <p className="text-white font-semibold mt-0.5">{persona.ageRange || '—'}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                      <span className="text-slate-400">Location</span>
                      <p className="text-white font-semibold mt-0.5">{persona.location || '—'}</p>
                    </div>
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                      <span className="text-slate-400">Income / Budget</span>
                      <p className="text-white font-semibold mt-0.5">{persona.incomeLevel || '—'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <ListCard title="Pain Points" items={persona.painPoints} tone="rose" nested />
                    <ListCard title="Buying Triggers" items={persona.buyingTriggers} tone="emerald" nested />
                  </div>
                </div>
                <div className="space-y-5">
                  <ListCard title="Secondary Segments" items={audience.secondarySegments} tone="cyan" />
                  <ListCard title="Early Adopter Channels" items={audience.earlyAdopterChannels} tone="violet" />
                </div>
              </div>
            )}

            {/* TAB 3: Competitor Analysis */}
            {activeTab === 'competitors' && (
              <div className="space-y-4">
                <div className="text-xs text-slate-400">
                  Truthfulness labeling: Every competitor is transparently tagged as a{' '}
                  <strong className="text-emerald-300">Real-World Example</strong> or a{' '}
                  <strong className="text-cyan-300">Potential Archetype</strong>.
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {competitors.map((comp, idx) => (
                    <div key={`${comp.name}-${idx}`} className="glass-card p-6 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-bold text-white">{comp.name}</h3>
                        <span
                          className={`badge-pill shrink-0 text-[11px] ${
                            comp.type === 'Real-World Example'
                              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300'
                          }`}
                        >
                          {comp.type}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">{comp.positioning}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <ListCard title="Their Strengths" items={comp.strengths} tone="emerald" nested />
                        <ListCard title="Gaps / Opportunity" items={comp.gaps} tone="violet" nested />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: Business & Revenue Models */}
            {activeTab === 'business' && (
              <div className="space-y-6">
                <div className="glass-card p-6">
                  <h2 className="text-lg font-semibold text-white mb-2">Value Delivery Engine</h2>
                  <p className="text-sm text-slate-300">{businessModel.valueDelivery}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <ListCard title="Cost Structure" items={businessModel.costStructure} tone="amber" />
                  <ListCard title="Key Partnerships" items={businessModel.keyPartnerships} tone="cyan" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white mb-3">Revenue Streams</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {revenueModels.map((rm, idx) => (
                      <div key={idx} className="glass-card p-5 space-y-2">
                        <h4 className="text-sm font-bold text-violet-300">{rm.model}</h4>
                        <p className="text-sm text-white font-medium">{rm.pricing}</p>
                        <p className="text-xs text-slate-400">Margin: {rm.marginProfile}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: 4-Card SWOT */}
            {activeTab === 'swot' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <ListCard title="Strengths" items={swot.strengths} tone="emerald" />
                <ListCard title="Weaknesses" items={swot.weaknesses} tone="amber" />
                <ListCard title="Opportunities" items={swot.opportunities} tone="cyan" />
                <ListCard title="Threats" items={swot.threats} tone="rose" />
              </div>
            )}

            {/* TAB 6: Market Opportunity & UVP */}
            {activeTab === 'market' && (
              <div className="space-y-6">
                <div className="glass-card p-6 bg-gradient-to-br from-violet-900/30 to-indigo-900/20 border-violet-400/25">
                  <span className="badge-pill border-violet-400/30 bg-violet-500/15 text-violet-200 mb-3">
                    Unique Value Proposition
                  </span>
                  <h2 className="text-2xl font-bold text-white">{uvp.headline}</h2>
                  <p className="text-sm text-slate-300 mt-2">{uvp.subheadline}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {(uvp.differentiators || []).map((d, i) => (
                      <span key={i} className="badge-pill border-white/15 bg-white/10 text-slate-100">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="glass-card p-5">
                    <p className="text-xs uppercase text-violet-300 font-semibold">TAM (Illustrative)</p>
                    <p className="text-sm text-slate-200 mt-2 leading-relaxed">{market.tam}</p>
                  </div>
                  <div className="glass-card p-5">
                    <p className="text-xs uppercase text-cyan-300 font-semibold">SAM (Illustrative)</p>
                    <p className="text-sm text-slate-200 mt-2 leading-relaxed">{market.sam}</p>
                  </div>
                  <div className="glass-card p-5">
                    <p className="text-xs uppercase text-emerald-300 font-semibold">SOM (Illustrative)</p>
                    <p className="text-sm text-slate-200 mt-2 leading-relaxed">{market.som}</p>
                  </div>
                </div>

                <ListCard title="Key Growth Drivers" items={market.growthDrivers} tone="violet" />
                {market.note && <p className="text-xs text-slate-400 italic">{market.note}</p>}
              </div>
            )}

            {/* TAB 7: Marketing Strategy */}
            {activeTab === 'marketing' && (
              <div className="space-y-5">
                <div className="glass-card p-6">
                  <h2 className="text-base font-semibold text-violet-300">First 90 Days Focus</h2>
                  <p className="text-sm text-slate-200 mt-1.5 leading-relaxed">
                    {marketing.first90DaysFocus}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {(marketing.channels || []).map((c, idx) => (
                    <div key={idx} className="glass-card p-5 space-y-2">
                      <h3 className="text-sm font-bold text-white">{c.channel}</h3>
                      <p className="text-xs text-cyan-300 font-medium">Goal: {c.goal}</p>
                      <p className="text-sm text-slate-300">{c.tactic}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 8: Implementation Roadmap */}
            {activeTab === 'roadmap' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {roadmap.map((phase, idx) => (
                  <div key={idx} className="glass-card p-6 space-y-3">
                    <span className="badge-pill border-violet-400/30 bg-violet-500/15 text-violet-200">
                      {phase.phase}
                    </span>
                    <h3 className="text-lg font-bold text-white">{phase.title}</h3>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {(phase.milestones || []).map((m, mi) => (
                        <li key={mi} className="flex items-start gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-violet-400 mt-2 shrink-0" />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 9: Financial Projections (Recharts) */}
            {activeTab === 'financials' && (
              <div className="space-y-6">
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  <strong>Illustrative Estimates:</strong>{' '}
                  {financials.disclaimer || businessPlan.disclaimer}
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="glass-card p-4">
                    <p className="text-xs text-slate-400">Currency</p>
                    <p className="text-xl font-bold text-white mt-1">
                      {financials.currency || currency}
                    </p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs text-slate-400">Break-even (est.)</p>
                    <p className="text-xl font-bold text-white mt-1">
                      Month {financials.breakEvenMonth || '—'}
                    </p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs text-slate-400">LTV / CAC</p>
                    <p className="text-xl font-bold text-emerald-300 mt-1">
                      {financials.unitEconomics?.ltvCacRatio || '—'}
                    </p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs text-slate-400">Gross Margin</p>
                    <p className="text-xl font-bold text-violet-300 mt-1">
                      {financials.unitEconomics?.grossMargin || '—'}
                    </p>
                  </div>
                </div>

                <div className="glass-card p-6">
                  <h2 className="text-base font-semibold text-white mb-4">
                    3-Year Revenue vs Expenses vs Profit ({financials.currency || currency})
                  </h2>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={yearly}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
                        <YAxis
                          stroke="#94a3b8"
                          fontSize={12}
                          tickFormatter={(v) => formatCurrency(v, financials.currency || currency, true)}
                        />
                        <Tooltip
                          formatter={(value) =>
                            formatCurrency(value, financials.currency || currency)
                          }
                          contentStyle={{
                            backgroundColor: '#090F24',
                            border: '1px solid rgba(255,255,255,0.15)',
                            borderRadius: '12px',
                            color: '#f1f5f9',
                          }}
                        />
                        <Legend />
                        <Bar dataKey="revenue" name="Revenue" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="expenses" name="Expenses" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="profit" name="Net Profit" fill="#10B981" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card p-5 overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase text-slate-400 border-b border-white/10">
                      <tr>
                        <th className="py-2.5 pr-4">Year</th>
                        <th className="py-2.5 pr-4">Revenue</th>
                        <th className="py-2.5 pr-4">Expenses</th>
                        <th className="py-2.5 pr-4">Net Profit</th>
                        <th className="py-2.5">Customers (est.)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {yearly.map((row) => (
                        <tr key={row.year}>
                          <td className="py-3 pr-4 font-semibold text-white">{row.year}</td>
                          <td className="py-3 pr-4 text-slate-200">
                            {formatCurrency(row.revenue, financials.currency || currency)}
                          </td>
                          <td className="py-3 pr-4 text-slate-200">
                            {formatCurrency(row.expenses, financials.currency || currency)}
                          </td>
                          <td
                            className={`py-3 pr-4 font-medium ${
                              row.profit >= 0 ? 'text-emerald-400' : 'text-rose-300'
                            }`}
                          >
                            {formatCurrency(row.profit, financials.currency || currency)}
                          </td>
                          <td className="py-3 text-slate-300">
                            {Number(row.customers || 0).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function ListCard({ title, items = [], tone = 'violet', nested = false }) {
  const toneStyles = {
    emerald: 'text-emerald-300 dot-emerald bg-emerald-400',
    rose: 'text-rose-300 bg-rose-400',
    amber: 'text-amber-300 bg-amber-400',
    cyan: 'text-cyan-300 bg-cyan-400',
    violet: 'text-violet-300 bg-violet-400',
  };
  const [textColor, dotColor] = (toneStyles[tone] || toneStyles.violet).split(' ');

  return (
    <div
      className={
        nested
          ? 'rounded-xl bg-white/[0.04] border border-white/10 p-4'
          : 'glass-card p-5'
      }
    >
      <h3 className={`text-sm font-semibold ${textColor} mb-3`}>{title}</h3>
      <ul className="space-y-2 text-sm text-slate-300">
        {(items || []).map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className={`h-1.5 w-1.5 rounded-full mt-2 shrink-0 ${dotColor}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
