import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../lib/api';

export default function PitchDeckStudioPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [deckTitle, setDeckTitle] = useState('');
  const [slides, setSlides] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getProject(id)
      .then((res) => {
        if (!active) return;
        setProject(res.project);
        setDeckTitle(res.pitchDeck?.title || `${res.project?.title || 'Startup'} — Pitch Deck`);
        setSlides(res.pitchDeck?.slides || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load pitch deck.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const currentSlide = slides[selectedIdx] || null;

  const updateSlideField = (field, value) => {
    setSlides((prev) =>
      prev.map((s, idx) => (idx === selectedIdx ? { ...s, [field]: value } : s))
    );
    setSavedNotice('');
  };

  const updateBullet = (bIdx, value) => {
    if (!currentSlide) return;
    const nextBullets = currentSlide.bullets.map((b, i) => (i === bIdx ? value : b));
    updateSlideField('bullets', nextBullets);
  };

  const addBullet = () => {
    if (!currentSlide || currentSlide.bullets.length >= 8) return;
    updateSlideField('bullets', [...currentSlide.bullets, 'New key point']);
  };

  const removeBullet = (bIdx) => {
    if (!currentSlide || currentSlide.bullets.length <= 1) return;
    updateSlideField(
      'bullets',
      currentSlide.bullets.filter((_, i) => i !== bIdx)
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      await api.savePitchDeck(id, {
        title: deckTitle,
        theme: 'navy-purple-glass',
        slides,
      });
      setSavedNotice('All slide changes saved.');
    } catch (err) {
      setError(err.message || 'Failed to save pitch deck.');
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!window.confirm('Regenerate all 12 slides with AI? Unsaved edits will be replaced.')) return;
    setRegenerating(true);
    setError('');
    setSavedNotice('');
    try {
      const res = await api.regenerateDeck(id);
      setDeckTitle(res.pitchDeck.title);
      setSlides(res.pitchDeck.slides || []);
      setSelectedIdx(0);
      setSavedNotice(
        res.isDemoFallback
          ? 'Regenerated using demo fallback (GEMINI_API_KEY missing).'
          : 'Regenerated 12 slides with Gemini 2.5 Flash.'
      );
    } catch (err) {
      setError(err.message || 'Failed to regenerate pitch deck.');
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="glass-card p-12 flex items-center justify-center gap-3 text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-violet-400" />
          Loading 12-slide Pitch Deck Studio...
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <Link
              to={`/projects/${id}`}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to {project?.title || 'Workspace'}
            </Link>
            <h1 className="text-2xl font-bold text-white">12-Slide Pitch Deck Studio</h1>
            <p className="text-xs text-slate-400 mt-0.5">Edit any slide live, save to Supabase, or print all 12 slides to PDF.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => window.print()} className="btn-secondary text-xs">
              <Printer className="h-3.5 w-3.5" /> Export Deck PDF
            </button>
            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="btn-secondary text-xs"
            >
              {regenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Regenerate with AI
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary text-xs">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save Changes
            </button>
          </div>
        </div>

        {error && (
          <div className="no-print rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {savedNotice && (
          <div className="no-print rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Interactive Studio Grid (hidden in print) */}
        <div className="no-print grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Slide List Sidebar */}
          <div className="xl:col-span-3 glass-card p-3 space-y-1.5 max-h-[70vh] overflow-y-auto">
            {slides.map((slide, idx) => (
              <button
                key={slide.id || idx}
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border transition text-xs ${
                  selectedIdx === idx
                    ? 'bg-violet-600/25 border-violet-400/40 text-white'
                    : 'bg-white/[0.02] border-transparent text-slate-300 hover:bg-white/5'
                }`}
              >
                <span className="text-violet-300 font-semibold mr-1.5">{idx + 1}.</span>
                <span className="font-medium truncate">{slide.title}</span>
              </button>
            ))}
          </div>

          {/* Live Slide Preview + Editor */}
          <div className="xl:col-span-9 space-y-5">
            {currentSlide && (
              <>
                {/* Visual Slide Canvas */}
                <div className="glass-card p-8 sm:p-10 min-h-[300px] bg-gradient-to-br from-[#0F1836] via-[#171238] to-[#0A1026] border-violet-400/25 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-violet-300/80 mb-6">
                      <span>{deckTitle}</span>
                      <span>Slide {selectedIdx + 1} / {slides.length}</span>
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                      {currentSlide.title}
                    </h2>
                    {currentSlide.subtitle && (
                      <p className="text-base sm:text-lg text-violet-200/90 mt-2">
                        {currentSlide.subtitle}
                      </p>
                    )}
                    <ul className="mt-6 space-y-2.5 text-sm sm:text-base text-slate-200">
                      {currentSlide.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="h-2 w-2 rounded-full bg-violet-400 mt-2 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 truncate max-w-md">
                      Note: {currentSlide.notes || '—'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={selectedIdx === 0}
                        onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
                        className="btn-secondary p-1.5"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        disabled={selectedIdx === slides.length - 1}
                        onClick={() => setSelectedIdx((i) => Math.min(slides.length - 1, i + 1))}
                        className="btn-secondary p-1.5"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Editor Panel */}
                <div className="glass-card p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Slide Title</label>
                      <input
                        className="glass-input"
                        value={currentSlide.title}
                        onChange={(e) => updateSlideField('title', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Subtitle</label>
                      <input
                        className="glass-input"
                        value={currentSlide.subtitle || ''}
                        onChange={(e) => updateSlideField('subtitle', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-slate-400">Bullet Points</label>
                      <button
                        type="button"
                        onClick={addBullet}
                        disabled={currentSlide.bullets.length >= 8}
                        className="text-xs text-violet-300 hover:text-violet-200 inline-flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Bullet
                      </button>
                    </div>
                    {currentSlide.bullets.map((b, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input
                          className="glass-input text-sm"
                          value={b}
                          onChange={(e) => updateBullet(i, e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => removeBullet(i)}
                          disabled={currentSlide.bullets.length <= 1}
                          className="btn-secondary p-2.5 text-rose-300"
                          title="Remove bullet"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Speaker Notes</label>
                    <textarea
                      rows={2}
                      className="glass-input resize-y text-sm"
                      value={currentSlide.notes || ''}
                      onChange={(e) => updateSlideField('notes', e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Full 12-Slide Print Layout (shown ONLY in print/PDF export) */}
        <div className="hidden print-only space-y-6">
          {slides.map((slide, idx) => (
            <div key={slide.id || idx} className="print-slide rounded-xl">
              <p className="text-xs text-slate-500 mb-2">
                {deckTitle} — Slide {idx + 1} of {slides.length}
              </p>
              <h2 className="text-2xl font-bold text-slate-900">{slide.title}</h2>
              {slide.subtitle && (
                <p className="text-base text-slate-700 mt-1">{slide.subtitle}</p>
              )}
              <ul className="mt-4 list-disc pl-5 space-y-1.5 text-sm text-slate-800">
                {slide.bullets.map((b, bi) => (
                  <li key={bi}>{b}</li>
                ))}
              </ul>
              {slide.notes && (
                <p className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-500">
                  <strong>Speaker Notes:</strong> {slide.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
