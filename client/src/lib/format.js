export function formatCurrency(value, currency = 'INR', compact = false) {
  const num = Number(value || 0);
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';

  if (compact) {
    if (currency === 'INR') {
      const abs = Math.abs(num);
      const sign = num < 0 ? '-' : '';
      if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
      if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(1)} L`;
      if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num);
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function scoreColor(score) {
  const s = Number(score || 0);
  if (s >= 80) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
  if (s >= 60) return 'text-violet-300 border-violet-500/40 bg-violet-500/10';
  if (s >= 40) return 'text-amber-300 border-amber-500/40 bg-amber-500/10';
  return 'text-rose-300 border-rose-500/40 bg-rose-500/10';
}
