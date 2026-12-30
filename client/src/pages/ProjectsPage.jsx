import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  PlusCircle,
  Presentation,
  Search,
  Trash2,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';
import { formatCurrency, formatDate, scoreColor } from '../lib/format';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('all');
  const [deletingId, setDeletingId] = useState(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.listProjects({ search, stage });
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, [search, stage]);

  useEffect(() => {
    const timer = setTimeout(loadProjects, 200);
    return () => clearTimeout(timer);
  }, [loadProjects]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}" along with its business plan and pitch deck?`)) return;
    setDeletingId(id);
    try {
      await api.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message || 'Unable to delete project.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Startup Projects</h1>
            <p className="text-slate-400 text-sm mt-1">Manage all your business plans and pitch decks.</p>
          </div>
          <Link to="/projects/new" className="btn-primary self-start sm:self-auto">
            <PlusCircle className="h-4 w-4" /> New Idea Wizard
          </Link>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, industry, or tagline..."
              className="glass-input pl-10"
            />
          </div>
          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="glass-input sm:w-48"
          >
            <option value="all">All Stages</option>
            <option value="Idea">Idea</option>
            <option value="Validation">Validation</option>
            <option value="MVP">MVP</option>
            <option value="Pre-Seed">Pre-Seed</option>
            <option value="Seed">Seed</option>
            <option value="Growth">Growth</option>
          </select>
        </div>

        {error && (
          <div className="glass-card border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="glass-card p-12 flex items-center justify-center gap-3 text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-violet-400" /> Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <h3 className="text-lg font-semibold text-white">No matching projects</h3>
            <p className="text-sm text-slate-400 mt-1">
              Create a new startup concept with the Idea Wizard to get started.
            </p>
            <Link to="/projects/new" className="btn-primary mt-5">
              <PlusCircle className="h-4 w-4" /> Create First Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {projects.map((p) => (
              <div key={p.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-white truncate">{p.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {p.industry} · {p.stage}
                      </p>
                    </div>
                    <span className={`badge-pill shrink-0 ${scoreColor(p.feasibility_score)}`}>
                      {p.feasibility_score || 0}
                    </span>
                  </div>

                  <p className="text-sm text-slate-300/90 mt-3 line-clamp-2">
                    {p.tagline || p.one_line_pitch || p.raw_idea}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="badge-pill border-white/15 bg-white/5 text-slate-300">
                      Ask: {formatCurrency(p.funding_goal, p.currency || 'INR', true)}
                    </span>
                    <span className="badge-pill border-white/15 bg-white/5 text-slate-300">
                      {p.target_geography}
                    </span>
                    {p.generation_source === 'demo_fallback' && (
                      <span className="badge-pill border-amber-400/30 bg-amber-500/10 text-amber-300">
                        Demo Fallback
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">Updated {formatDate(p.updated_at)}</span>
                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/projects/${p.id}/pitch-deck`}
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                      title="Open Pitch Deck Studio"
                    >
                      <Presentation className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id, p.title)}
                      disabled={deletingId === p.id}
                      className="btn-secondary px-2.5 py-1.5 text-xs text-rose-300 hover:border-rose-500/40 hover:bg-rose-500/10"
                      title="Delete project"
                    >
                      {deletingId === p.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <Link to={`/projects/${p.id}`} className="btn-primary px-3 py-1.5 text-xs">
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
