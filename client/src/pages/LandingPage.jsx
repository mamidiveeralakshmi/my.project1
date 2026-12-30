import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Layers,
  Presentation,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: Sparkles,
    title: 'Idea Analyzer & Feasibility Score',
    desc: 'Stress-test your raw idea with structured strengths, key risks, and actionable validation steps powered by Gemini 2.5 Flash.',
  },
  {
    icon: Target,
    title: 'Audience & Competitor Matrix',
    desc: 'Sharp early-adopter personas and transparent competitor cards clearly labeled Real-World Example vs Potential Archetype.',
  },
  {
    icon: Layers,
    title: 'SWOT, UVP & Revenue Models',
    desc: '4-card SWOT analysis, positioning headlines, monetization tiers, and a 90-day go-to-market execution plan.',
  },
  {
    icon: TrendingUp,
    title: 'INR Financial Projections',
    desc: 'Interactive Recharts 3-year revenue, expense, and profit projections in INR by default — clearly marked as illustrative estimates.',
  },
  {
    icon: Presentation,
    title: 'Editable 12-Slide Pitch Studio',
    desc: 'Refine every slide, speaker note, and bullet point live — regenerate with AI or export cleanly via PDF / Print.',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise-Grade Security',
    desc: 'Supabase Auth, PostgreSQL Row Level Security (RLS), strict JWT verification, Zod validation, and AI rate limiting (10/hr/user).',
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050814]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary hidden sm:inline-flex">
                  Sign In
                </Link>
                <Link to="/signup" className="btn-primary">
                  Start Free <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-200 text-xs font-medium mb-8">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by Gemini 2.5 Flash · Supabase Cloud RLS · INR Default
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1]">
            From One Idea to a{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              Powerful Business Plan.
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300/90 max-w-2xl mx-auto leading-relaxed">
            Transform a rough startup concept into a complete investor-ready business plan,
            financial projections in INR, 4-card SWOT, and an editable 12-slide pitch deck in under a minute.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to={user ? '/projects/new' : '/signup'} className="btn-primary px-7 py-3.5 text-base w-full sm:w-auto">
              Launch Idea Wizard <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className="btn-secondary px-7 py-3.5 text-base w-full sm:w-auto">
              View Workspace
            </Link>
          </div>

          {/* Trust bar */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Zod-validated AI JSON
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Strict Row Level Security
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Truthful Competitor Labels
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Print / PDF Export Ready
            </span>
          </div>

          {/* Preview Card */}
          <div className="mt-16 max-w-5xl mx-auto glass-card p-6 sm:p-8 text-left relative">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <span className="badge-pill border-violet-400/30 bg-violet-500/15 text-violet-200 mb-2">
                  Workspace Preview
                </span>
                <h3 className="text-xl font-bold text-white">KiranaPulse AI — Seed Plan</h3>
                <p className="text-sm text-slate-400">Voice-first inventory & WhatsApp reordering for India's kirana stores</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="glass-card px-4 py-2 text-center rounded-xl">
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">Feasibility</p>
                  <p className="text-xl font-bold text-emerald-400">84.5 / 100</p>
                </div>
                <div className="glass-card px-4 py-2 text-center rounded-xl">
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">Deck Slides</p>
                  <p className="text-xl font-bold text-violet-300">12 Slides</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <BarChart3 className="h-5 w-5 text-cyan-300 mb-2" />
                <p className="text-xs text-slate-400">Year 3 Revenue (Illustrative)</p>
                <p className="text-lg font-bold text-white mt-0.5">₹4.20 Cr</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <Target className="h-5 w-5 text-violet-300 mb-2" />
                <p className="text-xs text-slate-400">Competitor Truthfulness</p>
                <p className="text-sm font-semibold text-white mt-0.5">Real-World vs Archetype</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <Presentation className="h-5 w-5 text-fuchsia-300 mb-2" />
                <p className="text-xs text-slate-400">Export Options</p>
                <p className="text-sm font-semibold text-white mt-0.5">Plan · SWOT · Deck · Financials</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 sm:py-24 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Everything a founder needs in one workspace
            </h2>
            <p className="mt-3 text-slate-400">
              Built with transparent AI guardrails so you never confuse illustrative estimates with verified market reports.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-card-hover p-6">
                <div className="h-11 w-11 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center mb-4">
                  <Icon className="h-5 w-5 text-violet-300" />
                </div>
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <Logo />
          <p>© {new Date().getFullYear()} PitchCraft AI. From One Idea to a Powerful Business Plan.</p>
        </div>
      </footer>
    </div>
  );
}
