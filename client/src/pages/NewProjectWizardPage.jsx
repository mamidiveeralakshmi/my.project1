import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Rocket,
  Sparkles,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';

const LOADING_STEPS = [
  'Analyzing problem statement & feasibility rubric...',
  'Mapping target audience persona & early-adopter channels...',
  'Benchmarking Real-World Examples vs Potential Archetypes...',
  'Building SWOT, UVP, revenue models & GTM roadmap...',
  'Drafting illustrative 3-year INR financial projections...',
  'Assembling your editable 12-slide investor pitch deck...',
];

const INDUSTRIES = [
  'B2B SaaS',
  'FinTech',
  'EdTech',
  'HealthTech',
  'RetailTech / Commerce',
  'AgriTech',
  'ClimateTech',
  'AI / Developer Tools',
  'Logistics & Supply Chain',
  'Consumer App',
];

export default function NewProjectWizardPage() {
  const navigate = useNavigate();
  const submitLockRef = useRef(false);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    tagline: '',
    rawIdea: '',
    industry: 'B2B SaaS',
    targetGeography: 'India',
    stage: 'Idea',
    targetCustomer: '',
    revenuePreference: 'Subscription / SaaS',
    fundingGoal: 5000000,
    currency: 'INR',
  });

  useEffect(() => {
    if (!submitting) {
      setLoadingStepIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingStepIdx((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 2400);
    return () => clearInterval(interval);
  }, [submitting]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const canAdvanceStep1 = form.title.trim().length >= 2 && form.rawIdea.trim().length >= 15;

  const handleGenerate = async (e) => {
    e.preventDefault();
    // Duplicate-submit lock (prevents double clicks & rapid resubmits)
    if (submitLockRef.current || submitting) return;
    if (!canAdvanceStep1) {
      setStep(1);
      setError('Please enter a project title and describe your idea in at least 15 characters.');
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const result = await api.generateProject({
        ...form,
        fundingGoal: Number(form.fundingGoal || 0),
      });
      navigate(`/projects/${result.project.id}`, {
        replace: true,
        state: {
          justGenerated: true,
          isDemoFallback: result.isDemoFallback,
        },
      });
    } catch (err) {
      setError(
        err.message ||
          'Failed to generate business plan. Please check your server logs and try again.'
      );
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 badge-pill border-violet-400/30 bg-violet-500/15 text-violet-200 mb-3">
            <Sparkles className="h-3.5 w-3.5" /> Idea Wizard · Gemini 2.5 Flash
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Turn one idea into a full business plan
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Answer 2 quick steps. PitchCraft AI builds your workspace modules, INR financials, and 12-slide pitch deck.
          </p>
        </div>

        {/* Stepper Indicator */}
        {!submitting && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition ${
                step === 1
                  ? 'bg-violet-600/25 border-violet-400/40 text-white'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-violet-500 text-white text-xs flex items-center justify-center font-bold">
                1
              </span>
              Core Concept
            </button>
            <div className="h-px flex-1 bg-white/10" />
            <button
              type="button"
              onClick={() => canAdvanceStep1 && setStep(2)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition ${
                step === 2
                  ? 'bg-violet-600/25 border-violet-400/40 text-white'
                  : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full text-xs flex items-center justify-center font-bold ${
                  step === 2 ? 'bg-violet-500 text-white' : 'bg-white/10 text-slate-300'
                }`}
              >
                2
              </span>
              Market & Financials
            </button>
          </div>
        )}

        {error && (
          <div className="glass-card border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Stepper View */}
        {submitting ? (
          <div className="glass-card p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-violet-600/30 border border-violet-400/40 flex items-center justify-center">
                <Loader2 className="h-6 w-6 text-violet-300 animate-spin" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Crafting "{form.title}"</h2>
                <p className="text-sm text-slate-400">
                  Duplicate-submit lock active. Please keep this tab open while we validate your JSON.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {LOADING_STEPS.map((label, idx) => {
                const done = idx < loadingStepIdx;
                const active = idx === loadingStepIdx;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      active
                        ? 'bg-violet-500/15 border-violet-400/40 text-white'
                        : done
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200'
                        : 'bg-white/[0.02] border-white/5 text-slate-500'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : active ? (
                      <Loader2 className="h-4 w-4 text-violet-300 animate-spin shrink-0" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border border-slate-600 shrink-0" />
                    )}
                    <span className="text-sm">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <form onSubmit={handleGenerate} className="glass-card p-6 sm:p-8 space-y-6">
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-1.5">
                    Startup / Project Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="e.g., KiranaPulse AI"
                    className="glass-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-1.5">
                    Short Tagline (optional)
                  </label>
                  <input
                    value={form.tagline}
                    onChange={(e) => updateField('tagline', e.target.value)}
                    placeholder="e.g., Voice-first inventory & GST autopilot for neighbourhood stores"
                    className="glass-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-1.5">
                    Describe Your Idea *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.rawIdea}
                    onChange={(e) => updateField('rawIdea', e.target.value)}
                    placeholder="What problem are you solving, who faces it today, and how does your solution work?"
                    className="glass-input resize-y"
                  />
                  <p className="text-xs text-slate-400 mt-1.5">
                    {form.rawIdea.trim().length} characters (minimum 15 recommended; more detail produces sharper plans).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">Industry</label>
                    <select
                      value={form.industry}
                      onChange={(e) => updateField('industry', e.target.value)}
                      className="glass-input"
                    >
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">Stage</label>
                    <select
                      value={form.stage}
                      onChange={(e) => updateField('stage', e.target.value)}
                      className="glass-input"
                    >
                      <option value="Idea">Idea</option>
                      <option value="Validation">Validation</option>
                      <option value="MVP">MVP</option>
                      <option value="Pre-Seed">Pre-Seed</option>
                      <option value="Seed">Seed</option>
                      <option value="Growth">Growth</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={!canAdvanceStep1}
                    onClick={() => setStep(2)}
                    className="btn-primary"
                  >
                    Next: Market & Financials <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">
                      Target Geography
                    </label>
                    <input
                      value={form.targetGeography}
                      onChange={(e) => updateField('targetGeography', e.target.value)}
                      placeholder="India (Tier 1 & Tier 2 Cities)"
                      className="glass-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">
                      Revenue Model Preference
                    </label>
                    <input
                      value={form.revenuePreference}
                      onChange={(e) => updateField('revenuePreference', e.target.value)}
                      placeholder="Subscription / SaaS, Marketplace fee..."
                      className="glass-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-1.5">
                    Target Customer Hint (optional)
                  </label>
                  <input
                    value={form.targetCustomer}
                    onChange={(e) => updateField('targetCustomer', e.target.value)}
                    placeholder="e.g., Independent pharmacy owners, D2C founders, college placement teams..."
                    className="glass-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">
                      Default Currency
                    </label>
                    <select
                      value={form.currency}
                      onChange={(e) => updateField('currency', e.target.value)}
                      className="glass-input"
                    >
                      <option value="INR">INR (₹) — Default</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1.5">
                      Funding Goal ({form.currency})
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.fundingGoal}
                      onChange={(e) => updateField('fundingGoal', e.target.value)}
                      className="glass-input"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-3.5 text-xs text-violet-100/90">
                  <strong>Truthfulness Guardrail:</strong> Competitors will be clearly labeled{' '}
                  <em>Real-World Example</em> vs <em>Potential Archetype</em>, and market/financial
                  figures will be labeled as <em>Illustrative Estimates</em>. Rate limit: 10 AI
                  generations/hour/user.
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button type="submit" disabled={submitting} className="btn-primary px-6 py-3">
                    <Rocket className="h-4 w-4" /> Generate Business Plan & Deck
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </AppShell>
  );
}
