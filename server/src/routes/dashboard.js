import { Router } from 'express';
import { supabaseAdmin, assertSupabaseConfigured } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * GET /api/dashboard/stats
 * Returns KPI summary + monthly activity series for Recharts.
 */
router.get('/stats', requireAuth, async (req, res, next) => {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const userId = req.user.id;

    const { data: projects, error: projErr } = await supabaseAdmin
      .from('startup_projects')
      .select('id, title, industry, stage, status, feasibility_score, funding_goal, currency, generation_source, created_at, updated_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (projErr) throw projErr;

    const { count: deckCount, error: deckErr } = await supabaseAdmin
      .from('pitch_decks')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (deckErr) throw deckErr;

    const list = projects || [];
    const totalProjects = list.length;
    const completedPlans = list.filter((p) => p.status === 'completed').length;
    const avgFeasibility =
      totalProjects > 0
        ? Math.round(
            (list.reduce((sum, p) => sum + Number(p.feasibility_score || 0), 0) /
              totalProjects) *
              10
          ) / 10
        : 0;
    const totalFundingGoal = list.reduce(
      (sum, p) => sum + Number(p.funding_goal || 0),
      0
    );

    // Build last 6 months activity series for Recharts
    const now = new Date();
    const monthBuckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short' });
      monthBuckets.push({ key, month: label, projects: 0, avgScoreSum: 0, avgScore: 0 });
    }

    const bucketMap = new Map(monthBuckets.map((b) => [b.key, b]));
    for (const p of list) {
      const created = new Date(p.created_at);
      const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.projects += 1;
        bucket.avgScoreSum += Number(p.feasibility_score || 0);
      }
    }

    const activity = monthBuckets.map((b) => ({
      month: b.month,
      projects: b.projects,
      avgScore: b.projects > 0 ? Math.round((b.avgScoreSum / b.projects) * 10) / 10 : 0,
    }));

    // Industry distribution
    const industryCounts = {};
    for (const p of list) {
      const ind = p.industry || 'Other';
      industryCounts[ind] = (industryCounts[ind] || 0) + 1;
    }
    const industries = Object.entries(industryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    res.json({
      kpis: {
        totalProjects,
        completedPlans,
        pitchDecksCreated: deckCount || 0,
        avgFeasibility,
        totalFundingGoal,
        currency: 'INR',
      },
      activity,
      industries,
      recentProjects: list.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
