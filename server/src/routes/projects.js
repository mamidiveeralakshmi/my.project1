import { Router } from 'express';
import { supabaseAdmin, assertSupabaseConfigured } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/errorHandler.js';
import {
  createProjectSchema,
  generateProjectSchema,
  updateProjectSchema,
  updatePitchDeckSchema,
} from '../schemas/projectSchemas.js';
import {
  generateBusinessPlanAndDeck,
  regeneratePitchDeck,
} from '../services/geminiService.js';

const router = Router();

// All project routes require a valid Supabase Bearer JWT
router.use(requireAuth);

/**
 * GET /api/projects
 * Lists all startup projects belonging to the authenticated user.
 */
router.get('/', async (req, res, next) => {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const { search, status, stage } = req.query;
    let query = supabaseAdmin
      .from('startup_projects')
      .select('*')
      .eq('user_id', req.user.id)
      .order('updated_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('status', String(status));
    }
    if (stage && stage !== 'all') {
      query = query.eq('stage', String(stage));
    }
    if (search) {
      const safe = String(search).replace(/[%_,]/g, '');
      query = query.or(`title.ilike.%${safe}%,industry.ilike.%${safe}%,tagline.ilike.%${safe}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({ projects: data || [] });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/projects
 * Creates a draft startup project manually (without AI generation).
 */
router.post('/', validateBody(createProjectSchema), async (req, res, next) => {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const body = req.validatedBody;
    const { data, error } = await supabaseAdmin
      .from('startup_projects')
      .insert({
        user_id: req.user.id,
        title: body.title,
        tagline: body.tagline,
        one_line_pitch: body.oneLinePitch,
        raw_idea: body.rawIdea,
        industry: body.industry,
        target_geography: body.targetGeography,
        stage: body.stage,
        funding_goal: body.fundingGoal,
        currency: body.currency,
        status: 'draft',
        generation_source: 'manual',
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ project: data });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/projects/generate
 * Strict AI rate limit (10/hr/user).
 * Calls Gemini 2.5 Flash (or clearly tagged demo fallback if GEMINI_API_KEY is missing),
 * validates output with Zod, and saves startup_projects + business_plans + pitch_decks.
 */
router.post(
  '/generate',
  aiRateLimiter,
  validateBody(generateProjectSchema),
  async (req, res, next) => {
    if (!assertSupabaseConfigured(res)) return;

    try {
      const input = req.validatedBody;
      const aiResult = await generateBusinessPlanAndDeck(input);
      const plan = aiResult.data;

      // 1. Insert startup project
      const { data: project, error: projectErr } = await supabaseAdmin
        .from('startup_projects')
        .insert({
          user_id: req.user.id,
          title: plan.title || input.title,
          tagline: plan.tagline || input.tagline,
          one_line_pitch: plan.oneLinePitch || input.oneLinePitch,
          raw_idea: input.rawIdea,
          industry: input.industry,
          target_geography: input.targetGeography,
          stage: input.stage,
          funding_goal: input.fundingGoal,
          currency: input.currency,
          feasibility_score: plan.ideaAnalysis.feasibilityScore,
          status: 'completed',
          generation_source: aiResult.generationSource,
          metadata: {
            isDemoFallback: aiResult.isDemoFallback,
            targetCustomer: input.targetCustomer || '',
            revenuePreference: input.revenuePreference || '',
          },
        })
        .select()
        .single();

      if (projectErr) throw projectErr;

      // 2. Insert business plan
      const { data: businessPlan, error: bpErr } = await supabaseAdmin
        .from('business_plans')
        .insert({
          project_id: project.id,
          user_id: req.user.id,
          executive_summary: plan.executiveSummary,
          idea_analysis: plan.ideaAnalysis,
          target_audience: plan.targetAudience,
          competitor_analysis: plan.competitorAnalysis,
          business_model: plan.businessModel,
          revenue_models: plan.revenueModels,
          swot: plan.swot,
          market_opportunity: plan.marketOpportunity,
          uvp: plan.uvp,
          marketing_strategy: plan.marketingStrategy,
          implementation_roadmap: plan.implementationRoadmap,
          financial_projections: plan.financialProjections,
          generation_source: aiResult.generationSource,
        })
        .select()
        .single();

      if (bpErr) {
        // Roll back project cleanly if plan insert fails
        await supabaseAdmin.from('startup_projects').delete().eq('id', project.id).eq('user_id', req.user.id);
        throw bpErr;
      }

      // 3. Insert 12-slide pitch deck
      const { data: pitchDeck, error: deckErr } = await supabaseAdmin
        .from('pitch_decks')
        .insert({
          project_id: project.id,
          user_id: req.user.id,
          title: plan.pitchDeck.title,
          theme: 'navy-purple-glass',
          slides: plan.pitchDeck.slides,
          generation_source: aiResult.generationSource,
        })
        .select()
        .single();

      if (deckErr) {
        await supabaseAdmin.from('startup_projects').delete().eq('id', project.id).eq('user_id', req.user.id);
        throw deckErr;
      }

      res.status(201).json({
        project,
        businessPlan,
        pitchDeck,
        isDemoFallback: aiResult.isDemoFallback,
        generationSource: aiResult.generationSource,
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/projects/:id
 * Returns the project along with its business_plan and pitch_deck.
 */
router.get('/:id', async (req, res, next) => {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const projectId = req.params.id;
    const { data: project, error: projErr } = await supabaseAdmin
      .from('startup_projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', req.user.id)
      .single();

    if (projErr || !project) {
      return res.status(404).json({ error: 'Project not found.', code: 'NOT_FOUND' });
    }

    const [{ data: businessPlan }, { data: pitchDeck }] = await Promise.all([
      supabaseAdmin
        .from('business_plans')
        .select('*')
        .eq('project_id', projectId)
        .eq('user_id', req.user.id)
        .maybeSingle(),
      supabaseAdmin
        .from('pitch_decks')
        .select('*')
        .eq('project_id', projectId)
        .eq('user_id', req.user.id)
        .maybeSingle(),
    ]);

    res.json({
      project,
      businessPlan: businessPlan || null,
      pitchDeck: pitchDeck || null,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/projects/:id
 * Updates metadata fields on a startup project owned by the user.
 */
router.patch('/:id', validateBody(updateProjectSchema), async (req, res, next) => {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const projectId = req.params.id;
    const body = req.validatedBody;

    const updates = {};
    if (body.title !== undefined) updates.title = body.title;
    if (body.tagline !== undefined) updates.tagline = body.tagline;
    if (body.oneLinePitch !== undefined) updates.one_line_pitch = body.oneLinePitch;
    if (body.rawIdea !== undefined) updates.raw_idea = body.rawIdea;
    if (body.industry !== undefined) updates.industry = body.industry;
    if (body.targetGeography !== undefined) updates.target_geography = body.targetGeography;
    if (body.stage !== undefined) updates.stage = body.stage;
    if (body.fundingGoal !== undefined) updates.funding_goal = body.fundingGoal;
    if (body.currency !== undefined) updates.currency = body.currency;
    if (body.status !== undefined) updates.status = body.status;

    const { data, error } = await supabaseAdmin
      .from('startup_projects')
      .update(updates)
      .eq('id', projectId)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Project not found or update failed.', code: 'NOT_FOUND' });
    }

    res.json({ project: data });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/projects/:id
 * Deletes a startup project (cascades to business_plans and pitch_decks).
 */
router.delete('/:id', async (req, res, next) => {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const { data, error } = await supabaseAdmin
      .from('startup_projects')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('id')
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Project not found.', code: 'NOT_FOUND' });
    }

    res.json({ deleted: true, id: data.id });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/projects/:id/pitch-deck
 * Saves edited slides for the project's 12-slide pitch deck.
 */
router.patch(
  '/:id/pitch-deck',
  validateBody(updatePitchDeckSchema),
  async (req, res, next) => {
    if (!assertSupabaseConfigured(res)) return;

    try {
      const projectId = req.params.id;
      const { title, theme, slides } = req.validatedBody;

      // Verify ownership of the project first
      const { data: project } = await supabaseAdmin
        .from('startup_projects')
        .select('id, title')
        .eq('id', projectId)
        .eq('user_id', req.user.id)
        .maybeSingle();

      if (!project) {
        return res.status(404).json({ error: 'Project not found.', code: 'NOT_FOUND' });
      }

      const payload = {
        project_id: projectId,
        user_id: req.user.id,
        title: title || `${project.title} — Pitch Deck`,
        theme: theme || 'navy-purple-glass',
        slides,
      };

      const { data: pitchDeck, error } = await supabaseAdmin
        .from('pitch_decks')
        .upsert(payload, { onConflict: 'project_id' })
        .select()
        .single();

      if (error) throw error;
      res.json({ pitchDeck });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/projects/:id/regenerate-deck
 * Strict AI rate limit (10/hr/user). Regenerates the 12-slide pitch deck via Gemini.
 */
router.post('/:id/regenerate-deck', aiRateLimiter, async (req, res, next) => {
  if (!assertSupabaseConfigured(res)) return;

  try {
    const projectId = req.params.id;

    const { data: project } = await supabaseAdmin
      .from('startup_projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (!project) {
      return res.status(404).json({ error: 'Project not found.', code: 'NOT_FOUND' });
    }

    const { data: businessPlan } = await supabaseAdmin
      .from('business_plans')
      .select('executive_summary')
      .eq('project_id', projectId)
      .eq('user_id', req.user.id)
      .maybeSingle();

    const aiResult = await regeneratePitchDeck(project, businessPlan);

    const { data: pitchDeck, error } = await supabaseAdmin
      .from('pitch_decks')
      .upsert(
        {
          project_id: projectId,
          user_id: req.user.id,
          title: aiResult.data.title,
          theme: 'navy-purple-glass',
          slides: aiResult.data.slides,
          generation_source: aiResult.generationSource,
        },
        { onConflict: 'project_id' }
      )
      .select()
      .single();

    if (error) throw error;

    res.json({
      pitchDeck,
      isDemoFallback: aiResult.isDemoFallback,
      generationSource: aiResult.generationSource,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
