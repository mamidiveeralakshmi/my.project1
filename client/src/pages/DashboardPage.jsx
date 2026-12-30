import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  FolderKanban,
  Gauge,
  IndianRupee,
  Loader2,
  PlusCircle,
  Presentation,
  Sparkles,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { formatCurrency, formatDate, scoreColor } from '../lib/format';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .dashboardStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load dashboard stats.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const kpis = stats?.kpis || {
    totalProjects: 0,
    completedPlans: 0,
    pitchDecksCreated: 0,
    avgFeasibility: 0,
    totalFundingGoal: 0,
    currency: 'INR',
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">
              Track your startup concepts, feasibility scores, and pitch deck activity.
            </p>
          </div>
          <Link to="/projects/new" className="btn-primary self-start sm:self-auto">
            <PlusCircle className="h-4 w-4" /> New Idea Wizard
          </Link>
        </div>

        {error && (
          <div className="glass-card border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="glass-card p-12 flex items-center justify-center gap-3 text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
            Loading your workspace analytics...
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-slate-400">Startup Projects</span>
                  <FolderKanban className="h-4 w-4 text-violet-400" />
                </div>
                <p className="text-3xl font-bold text-white mt-2">{kpis.totalProjects}</p>
                <p className="text-xs text-slate-400 mt-1">{kpis.completedPlans} completed plans</p>
              </div>

              <div className="glass-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-slate-400">Avg Feasibility</span>
                  <Gauge className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="text-3xl font-bold text-white mt-2">{kpis.avgFeasibility}</p>
                <p className="text-xs text-slate-400 mt-1">Out of 100 (AI rubric)</p>
              </div>

              <div className="glass-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-slate-400">Pitch Decks</span>
                  <Presentation className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="text-3xl font-bold text-white mt-2">{kpis.pitchDecksCreated}</p>
                <p className="text-xs text-slate-400 mt-1">12-slide editable studios</p>
              </div>

              <div className="glass-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-slate-400">Combined Ask</span>
                  <IndianRupee className="h-4 w-4 text-fuchsia-400" />
                </div>
                <p className="text-3xl font-bold text-white mt-2">
                  {formatCurrency(kpis.totalFundingGoal, 'INR', true)}
                </p>
                <p className="text-xs text-slate-400 mt-1">Default INR (illustrative)</p>
              </div>
            </div>

            {/* Recharts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="glass-card p-5 lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">Project Creation Activity</h2>
                    <p className="text-xs text-slate-400">Last 6 months</p>
                  </div>
                  <span className="badge-pill border-violet-400/30 bg-violet-500/10 text-violet-200">
                    Live Stats
                  </span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats?.activity || []}>
                      <defs>
                        <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#090F24',
                          border: '1px solid rgba(255,255,255,0.15)',
                          borderRadius: '12px',
                          color: '#f1f5f9',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="projects"
                        name="Projects"
                        stroke="#A78BFA"
                        strokeWidth={2.5}
                        fill="url(#projGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card p-5">
                <h2 className="text-base font-semibold text-white mb-1">Top Industries</h2>
                <p className="text-xs text-slate-400 mb-4">Distribution across your ideas</p>
                {stats?.industries?.length ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.industries} layout="vertical" margin={{ left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis type="number" stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          stroke="#94a3b8"
                          fontSize={11}
                          width={90}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#090F24',
                            border: '1px solid rgba(255,255,255,0.15)',
                            borderRadius: '12px',
                            color: '#f1f5f9',
                          }}
                        />
                        <Bar dataKey="count" name="Projects" fill="#38BDF8" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400 text-sm">
                    <Sparkles className="h-7 w-7 text-violet-400/70 mb-2" />
                    <p>No industry data yet.</p>
                    <Link to="/projects/new" className="text-violet-300 hover:text-violet-200 mt-1 text-xs">
                      Create your first project →
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Projects */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-white">Recent Projects</h2>
                <Link to="/projects" className="text-xs font-medium text-violet-300 hover:text-violet-200 flex items-center gap-1">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats?.recentProjects?.length ? (
                <div className="divide-y divide-white/10">
                  {stats.recentProjects.map((project) => (
                    <Link
                      key={project.id}
                      to={`/projects/${project.id}`}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.03] -mx-2 px-2 rounded-xl transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-white truncate">{project.title}</h3>
                          {project.generation_source === 'demo_fallback' && (
                            <span className="badge-pill border-amber-400/30 bg-amber-500/10 text-amber-300 text-[10px]">
                              Demo Fallback
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {project.industry} · {project.stage} · Updated {formatDate(project.updated_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`badge-pill ${scoreColor(project.feasibility_score)}`}>
                          Score: {project.feasibility_score || 0}
                        </span>
                        <ArrowRight className="h-4 w-4 text-slate-500" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center">
                  <p className="text-slate-300 font-medium">No startup projects yet</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Launch the Idea Wizard to generate your first business plan and 12-slide pitch deck.
                  </p>
                  <Link to="/projects/new" className="btn-primary mt-4">
                    <Sparkles className="h-4 w-4" /> Start Your First Idea
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
