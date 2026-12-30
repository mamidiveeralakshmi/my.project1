import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Save, Server, Shield } from 'lucide-react';
import AppShell from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export default function SettingsPage() {
  const { user, profile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [companyName, setCompanyName] = useState(profile?.company_name || '');
  const [roleTitle, setRoleTitle] = useState(profile?.role_title || 'Founder');
  const [preferredCurrency, setPreferredCurrency] = useState(profile?.preferred_currency || 'INR');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [health, setHealth] = useState(null);

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setCompanyName(profile?.company_name || '');
    setRoleTitle(profile?.role_title || 'Founder');
    setPreferredCurrency(profile?.preferred_currency || 'INR');
  }, [profile]);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth({ status: 'unreachable' }));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      await updateProfile({
        full_name: fullName.trim(),
        company_name: companyName.trim(),
        role_title: roleTitle.trim(),
        preferred_currency: preferredCurrency,
      });
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save profile settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your founder profile, default currency, and system status.</p>
        </div>

        <form onSubmit={handleSave} className="glass-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-white">Founder Profile</h2>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}
          {saved && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> Profile updated successfully.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Full Name</label>
              <input
                className="glass-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Email (read-only)</label>
              <input className="glass-input opacity-60 cursor-not-allowed" value={user?.email || ''} disabled />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Company / Studio Name</label>
              <input
                className="glass-input"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Role</label>
              <input
                className="glass-input"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Founder"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Default Currency</label>
              <select
                className="glass-input"
                value={preferredCurrency}
                onChange={(e) => setPreferredCurrency(e.target.value)}
              >
                <option value="INR">INR (₹) — Indian Rupee</option>
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
                <option value="GBP">GBP (£) — British Pound</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Settings
          </button>
        </form>

        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Server className="h-4 w-4 text-violet-300" />
            Backend & Security Status
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <p className="text-slate-400 text-xs">API Health</p>
              <p className="font-semibold text-white mt-0.5">{health?.status === 'ok' ? 'Connected' : health ? 'Unreachable' : 'Checking...'}</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <p className="text-slate-400 text-xs">Gemini AI Mode</p>
              <p className="font-semibold text-white mt-0.5">
                {health?.geminiConfigured
                  ? `Live (${health.model})`
                  : health
                  ? 'Demo Fallback (GEMINI_API_KEY missing)'
                  : 'Checking...'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              Sensitive keys (<code>GEMINI_API_KEY</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code>) are strictly kept server-side and never bundled into the browser.
            </span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
