-- ==============================================================================
-- PitchCraft AI — Initial Database Schema (001_initial_schema.sql)
-- Platform: Supabase Cloud PostgreSQL
-- Features:
--   1. profiles, startup_projects, business_plans, pitch_decks
--   2. Automatic updated_at triggers on all tables
--   3. Auto-profile creation trigger on auth.users insert
--   4. Strict Row Level Security (RLS) policies (users own their rows only)
--   5. Safe, idempotent seed function + optional sample project seeder
-- ==============================================================================

-- Enable pgcrypto for gen_random_uuid() (available by default in Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. Helper Trigger Function: updated_at
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ==============================================================================
-- 2. Tables
-- ==============================================================================

-- 2.1 profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT NOT NULL DEFAULT '',
  company_name TEXT DEFAULT '',
  role_title TEXT DEFAULT 'Founder',
  avatar_url TEXT DEFAULT '',
  preferred_currency TEXT NOT NULL DEFAULT 'INR' CHECK (preferred_currency IN ('INR', 'USD', 'EUR', 'GBP')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.2 startup_projects
CREATE TABLE IF NOT EXISTS public.startup_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  tagline TEXT DEFAULT '',
  one_line_pitch TEXT DEFAULT '',
  raw_idea TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT 'SaaS',
  target_geography TEXT NOT NULL DEFAULT 'India',
  stage TEXT NOT NULL DEFAULT 'Idea' CHECK (stage IN ('Idea', 'Validation', 'MVP', 'Pre-Seed', 'Seed', 'Growth')),
  funding_goal BIGINT DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD', 'EUR', 'GBP')),
  feasibility_score NUMERIC(4,1) DEFAULT 0 CHECK (feasibility_score >= 0 AND feasibility_score <= 100),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'generating', 'completed', 'archived')),
  generation_source TEXT NOT NULL DEFAULT 'gemini' CHECK (generation_source IN ('gemini', 'demo_fallback', 'manual')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3 business_plans (1:1 with startup_projects)
CREATE TABLE IF NOT EXISTS public.business_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL UNIQUE REFERENCES public.startup_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  executive_summary TEXT DEFAULT '',
  idea_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
  target_audience JSONB NOT NULL DEFAULT '{}'::jsonb,
  competitor_analysis JSONB NOT NULL DEFAULT '[]'::jsonb,
  business_model JSONB NOT NULL DEFAULT '{}'::jsonb,
  revenue_models JSONB NOT NULL DEFAULT '[]'::jsonb,
  swot JSONB NOT NULL DEFAULT '{"strengths":[],"weaknesses":[],"opportunities":[],"threats":[]}'::jsonb,
  market_opportunity JSONB NOT NULL DEFAULT '{}'::jsonb,
  uvp JSONB NOT NULL DEFAULT '{}'::jsonb,
  marketing_strategy JSONB NOT NULL DEFAULT '{}'::jsonb,
  implementation_roadmap JSONB NOT NULL DEFAULT '[]'::jsonb,
  financial_projections JSONB NOT NULL DEFAULT '{}'::jsonb,
  disclaimer TEXT NOT NULL DEFAULT 'Market sizing and financial figures are illustrative estimates generated for planning purposes and should be validated with primary research.',
  generation_source TEXT NOT NULL DEFAULT 'gemini' CHECK (generation_source IN ('gemini', 'demo_fallback', 'manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.4 pitch_decks (1:1 with startup_projects)
CREATE TABLE IF NOT EXISTS public.pitch_decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL UNIQUE REFERENCES public.startup_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Investor Pitch Deck',
  theme TEXT NOT NULL DEFAULT 'navy-purple-glass',
  slides JSONB NOT NULL DEFAULT '[]'::jsonb,
  generation_source TEXT NOT NULL DEFAULT 'gemini' CHECK (generation_source IN ('gemini', 'demo_fallback', 'manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 3. Indexes for fast RLS & dashboard queries
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_startup_projects_user_id ON public.startup_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_startup_projects_created_at ON public.startup_projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_startup_projects_status ON public.startup_projects(status);
CREATE INDEX IF NOT EXISTS idx_business_plans_user_id ON public.business_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_business_plans_project_id ON public.business_plans(project_id);
CREATE INDEX IF NOT EXISTS idx_pitch_decks_user_id ON public.pitch_decks(user_id);
CREATE INDEX IF NOT EXISTS idx_pitch_decks_project_id ON public.pitch_decks(project_id);

-- ==============================================================================
-- 4. Triggers: updated_at
-- ==============================================================================
DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_startup_projects_updated_at ON public.startup_projects;
CREATE TRIGGER set_startup_projects_updated_at
  BEFORE UPDATE ON public.startup_projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_business_plans_updated_at ON public.business_plans;
CREATE TRIGGER set_business_plans_updated_at
  BEFORE UPDATE ON public.business_plans
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_pitch_decks_updated_at ON public.pitch_decks;
CREATE TRIGGER set_pitch_decks_updated_at
  BEFORE UPDATE ON public.pitch_decks
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- 5. Auto-Profile Creation Trigger on auth.users INSERT
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, preferred_currency)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, ''), '@', 1), 'Founder'),
    COALESCE(NEW.raw_user_meta_data->>'preferred_currency', 'INR')
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = CASE
      WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name
      ELSE public.profiles.full_name
    END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 6. Row Level Security (RLS) — Strict User Isolation
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startup_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pitch_decks ENABLE ROW LEVEL SECURITY;

-- 6.1 profiles policies
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own" ON public.profiles
  FOR DELETE USING (auth.uid() = id);

-- 6.2 startup_projects policies
DROP POLICY IF EXISTS "startup_projects_select_own" ON public.startup_projects;
CREATE POLICY "startup_projects_select_own" ON public.startup_projects
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "startup_projects_insert_own" ON public.startup_projects;
CREATE POLICY "startup_projects_insert_own" ON public.startup_projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "startup_projects_update_own" ON public.startup_projects;
CREATE POLICY "startup_projects_update_own" ON public.startup_projects
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "startup_projects_delete_own" ON public.startup_projects;
CREATE POLICY "startup_projects_delete_own" ON public.startup_projects
  FOR DELETE USING (auth.uid() = user_id);

-- 6.3 business_plans policies
DROP POLICY IF EXISTS "business_plans_select_own" ON public.business_plans;
CREATE POLICY "business_plans_select_own" ON public.business_plans
  FOR SELECT USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.startup_projects p
      WHERE p.id = project_id AND p.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "business_plans_insert_own" ON public.business_plans;
CREATE POLICY "business_plans_insert_own" ON public.business_plans
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.startup_projects p
      WHERE p.id = project_id AND p.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "business_plans_update_own" ON public.business_plans;
CREATE POLICY "business_plans_update_own" ON public.business_plans
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.startup_projects p
      WHERE p.id = project_id AND p.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "business_plans_delete_own" ON public.business_plans;
CREATE POLICY "business_plans_delete_own" ON public.business_plans
  FOR DELETE USING (auth.uid() = user_id);

-- 6.4 pitch_decks policies
DROP POLICY IF EXISTS "pitch_decks_select_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_select_own" ON public.pitch_decks
  FOR SELECT USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.startup_projects p
      WHERE p.id = project_id AND p.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "pitch_decks_insert_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_insert_own" ON public.pitch_decks
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.startup_projects p
      WHERE p.id = project_id AND p.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "pitch_decks_update_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_update_own" ON public.pitch_decks
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.startup_projects p
      WHERE p.id = project_id AND p.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "pitch_decks_delete_own" ON public.pitch_decks;
CREATE POLICY "pitch_decks_delete_own" ON public.pitch_decks
  FOR DELETE USING (auth.uid() = user_id);

-- ==============================================================================
-- 7. Seed Data (Safe & Idempotent)
-- ==============================================================================
-- Because startup_projects.user_id references auth.users(id), this seed block
-- safely checks whether at least one auth user exists before inserting a
-- clearly-tagged illustrative sample project. It is idempotent and will never
-- fail on a brand-new empty Supabase project.
DO $$
DECLARE
  v_user_id UUID;
  v_project_id UUID := '00000000-0000-4000-8000-000000000101';
BEGIN
  SELECT id INTO v_user_id
  FROM auth.users
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_user_id IS NOT NULL THEN
    -- Ensure profile exists for the first user
    INSERT INTO public.profiles (id, full_name, preferred_currency)
    VALUES (v_user_id, 'Demo Founder', 'INR')
    ON CONFLICT (id) DO NOTHING;

    -- Insert sample startup project if not already present
    INSERT INTO public.startup_projects (
      id, user_id, title, tagline, one_line_pitch, raw_idea,
      industry, target_geography, stage, funding_goal, currency,
      feasibility_score, status, generation_source
    )
    VALUES (
      v_project_id,
      v_user_id,
      'KiranaPulse AI',
      'Smart inventory & GST autopilot for neighbourhood stores',
      'AI-powered voice-first demand forecasting and WhatsApp supplier reordering built for India''s 12M+ kirana stores.',
      'A mobile-first SaaS assistant that lets Indian kirana store owners manage inventory via voice notes in Hindi/English, predict fast-moving stockouts, and auto-order from local distributors over WhatsApp.',
      'B2B SaaS / RetailTech',
      'India (Tier 1 & Tier 2 Cities)',
      'MVP',
      15000000,
      'INR',
      84.5,
      'completed',
      'demo_fallback'
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.business_plans (
      project_id, user_id, executive_summary,
      idea_analysis, target_audience, competitor_analysis,
      business_model, revenue_models, swot,
      market_opportunity, uvp, marketing_strategy,
      implementation_roadmap, financial_projections,
      generation_source
    )
    VALUES (
      v_project_id,
      v_user_id,
      'KiranaPulse AI is an illustrative seed example demonstrating a complete PitchCraft AI business plan. It equips neighbourhood retailers with voice-first inventory alerts, automated GST-ready billing summaries, and WhatsApp distributor ordering.',
      '{
        "feasibilityScore": 84.5,
        "verdict": "Strong Potential",
        "problemStatement": "Independent kirana owners lose 6-10% of monthly revenue to stockouts of fast-moving SKUs and expiry write-offs (illustrative estimate).",
        "solutionOverview": "Low-friction WhatsApp + regional voice app that tracks fast-moving goods without barcode hardware.",
        "strengths": ["Zero hardware cost", "Regional voice interface", "Built-in WhatsApp habit"],
        "keyRisks": ["Price sensitivity among micro-retailers", "Distributor onboarding friction", "Data accuracy on cash sales"],
        "nextValidationSteps": ["Shadow 25 kirana owners across Pune & Indore", "Run a 30-day WhatsApp reorder pilot", "Measure weekly active reorder rate"]
      }'::jsonb,
      '{
        "primaryPersona": {
          "name": "Rajesh Gupta — Independent Kirana Owner",
          "ageRange": "32-52",
          "location": "Tier 1 & Tier 2 Indian cities",
          "incomeLevel": "₹6L - ₹18L annual store profit (illustrative estimate)",
          "painPoints": ["Manual notebook tracking", "Missed peak-hour stockouts", "Slow supplier follow-ups"],
          "buyingTriggers": ["Saves 1-2 hours daily", "Immediate working capital relief", "Zero training needed"]
        },
        "secondarySegments": ["Mini-supermarkets (2-5 staff)", "Regional FMCG distributors"],
        "earlyAdopterChannels": ["Local trader associations", "FMCG distributor referrals", "YouTube regional shorts"]
      }'::jsonb,
      '[
        {
          "name": "Khatabook / Vyapar (Example)",
          "type": "Real-World Example",
          "positioning": "Digital ledger & GST billing apps widely adopted by SMBs",
          "strengths": ["Large existing merchant base", "Strong brand trust"],
          "gaps": ["Focused on bookkeeping rather than autonomous demand forecasting"]
        },
        {
          "name": "WhatsApp-First AI Replenishment Agent",
          "type": "Potential Archetype",
          "positioning": "Hypothetical conversational SaaS startup focusing purely on automated ordering",
          "strengths": ["Minimal UI friction"],
          "gaps": ["Limited offline SKU catalog depth unless integrated locally"]
        }
      ]'::jsonb,
      '{
        "valueDelivery": "Freemium voice inventory tracker paired with paid automated distributor ordering and analytics.",
        "costStructure": ["Cloud & LLM inference", "Field activation team", "WhatsApp Business API fees", "Product engineering"],
        "keyPartnerships": ["Regional FMCG distributors", "Local accounting consultants", "Fintech lenders"]
      }'::jsonb,
      '[
        {"model": "SaaS Subscription", "pricing": "₹299/month per store (illustrative)", "marginProfile": "High (75-82% gross margin)"},
        {"model": "Distributor Lead Fee", "pricing": "0.5% - 1% facilitation fee on reorders (illustrative)", "marginProfile": "Medium (45-60%)"}
      ]'::jsonb,
      '{
        "strengths": ["Zero hardware barrier", "Voice-first regional UX", "High daily engagement"],
        "weaknesses": ["Low initial ARPU per store", "Field-heavy onboarding in early months"],
        "opportunities": ["Working-capital credit partnerships", "FMCG shelf-analytics insights"],
        "threats": ["Incumbent ledger apps adding AI features", "Thin margins in micro-retail"]
      }'::jsonb,
      '{
        "tam": "₹18,000 Cr+ SMB retail software & B2B enablement opportunity in India (Illustrative Estimate)",
        "sam": "₹2,400 Cr digitized Tier 1 & Tier 2 neighbourhood stores (Illustrative Estimate)",
        "som": "₹48 Cr targetable in Years 1-3 across 5 priority metros (Illustrative Estimate)",
        "growthDrivers": ["Rising UPI & smartphone penetration", "WhatsApp Business adoption", "GST compliance digitization"],
        "note": "All market sizing figures are illustrative estimates for planning only."
      }'::jsonb,
      '{
        "headline": "Never run out of your best-selling items — just speak to WhatsApp.",
        "subheadline": "KiranaPulse AI turns 10-second voice notes into smart restock lists and distributor orders.",
        "differentiators": ["Works in Hindi, Hinglish & English", "No barcode scanner needed", "Deploys in under 3 minutes"]
      }'::jsonb,
      '{
        "channels": [
          {"channel": "Distributor Co-marketing", "goal": "Acquire 20-30 stores per distributor", "tactic": "Free order dashboard for distributors who invite retailers"},
          {"channel": "YouTube & Reels (Regional)", "goal": "Organic discovery", "tactic": "60-second demo clips showing daily time saved"},
          {"channel": "Trader Association Workshops", "goal": "Trust & referrals", "tactic": "Live GST + stockout savings clinics"}
        ],
        "first90DaysFocus": "Onboard 150 active stores in one dense metro cluster to validate retention before scaling geographically."
      }'::jsonb,
      '[
        {"phase": "Phase 1 (Months 1-2)", "title": "Discovery & Prototype", "milestones": ["Interview 25 store owners", "Build WhatsApp voice ingestion MVP", "Seed top 500 FMCG SKUs"]},
        {"phase": "Phase 2 (Months 3-5)", "title": "Pilot Cohort", "milestones": ["Onboard 100 pilot stores", "Integrate 5 local distributors", "Achieve 60%+ weekly reorder retention"]},
        {"phase": "Phase 3 (Months 6-12)", "title": "Monetization & Scale", "milestones": ["Launch ₹299/mo Pro plan", "Expand to 3 cities", "Reach 1,500 paying stores (illustrative goal)"]}
      ]'::jsonb,
      '{
        "currency": "INR",
        "disclaimer": "Illustrative estimates only — validate assumptions with pilot cohorts.",
        "monthlyRunwayEstimate": "₹6,50,000 / month during MVP stage (illustrative)",
        "breakEvenMonth": 18,
        "yearlyProjections": [
          {"year": "Year 1", "revenue": 2400000, "expenses": 7800000, "profit": -5400000, "customers": 600},
          {"year": "Year 2", "revenue": 14500000, "expenses": 13200000, "profit": 1300000, "customers": 3200},
          {"year": "Year 3", "revenue": 42000000, "expenses": 28500000, "profit": 13500000, "customers": 8500}
        ],
        "unitEconomics": {
          "cac": "₹1,200 (illustrative)",
          "ltv": "₹9,800 (illustrative)",
          "ltvCacRatio": "8.2x (illustrative)",
          "grossMargin": "76% (illustrative)"
        }
      }'::jsonb,
      'demo_fallback'
    )
    ON CONFLICT (project_id) DO NOTHING;

    INSERT INTO public.pitch_decks (
      project_id, user_id, title, theme, slides, generation_source
    )
    VALUES (
      v_project_id,
      v_user_id,
      'KiranaPulse AI — Seed Deck (Sample)',
      'navy-purple-glass',
      '[
        {"id": 1, "title": "KiranaPulse AI", "subtitle": "Voice-First Inventory & Reordering for India''s Kiranas", "bullets": ["Built for 12M+ neighbourhood stores", "Zero barcode hardware required", "Seed sample deck (illustrative)"], "notes": "Open with the daily chaos of managing 1,500+ SKUs manually."},
        {"id": 2, "title": "The Problem", "subtitle": "Hidden Revenue Leaks Every Day", "bullets": ["6-10% monthly sales lost to stockouts (illustrative)", "Manual notebook tracking slows reordering", "High expiry waste on slow-moving goods"], "notes": "Share a real quote from a store owner interview."},
        {"id": 3, "title": "The Solution", "subtitle": "Speak to WhatsApp. Restock Automatically.", "bullets": ["10-second regional voice notes update stock", "AI predicts fast-moving stockouts 3 days early", "One-tap WhatsApp PO sent to distributors"], "notes": "Demo a 30-second voice note flow."},
        {"id": 4, "title": "Why Now?", "subtitle": "UPI + WhatsApp Tipped the Scale", "bullets": ["90%+ smartphone penetration among urban retailers", "WhatsApp is already the distributor channel", "Voice AI now understands Hindi & Hinglish accurately"], "notes": "Explain why earlier POS hardware failed to stick."},
        {"id": 5, "title": "Market Opportunity", "subtitle": "Illustrative Estimates", "bullets": ["TAM: ₹18,000 Cr+ SMB retail enablement", "SAM: ₹2,400 Cr digitized Tier 1/2 stores", "SOM: ₹48 Cr across 5 priority metros"], "notes": "Clearly label as illustrative bottom-up estimates."},
        {"id": 6, "title": "Product Experience", "subtitle": "Built for Speed Behind the Counter", "bullets": ["Daily morning restock brief", "Expiry & margin alerts", "GST-ready monthly summaries"], "notes": "Highlight zero-training onboarding."},
        {"id": 7, "title": "Business Model", "subtitle": "SaaS + Reorder Facilitation", "bullets": ["₹299/month Pro subscription (illustrative)", "0.5%-1% distributor lead fee", "Projected 76% blended gross margin (illustrative)"], "notes": "Keep pricing simple and predictable."},
        {"id": 8, "title": "Competitive Landscape", "subtitle": "Real-World Examples & Archetypes", "bullets": ["Real-World Example: Khatabook / Vyapar (ledger focus)", "Potential Archetype: Standalone chat reorder bots", "Our Edge: Regional voice + distributor loop"], "notes": "Acknowledge incumbents respectfully."},
        {"id": 9, "title": "Go-To-Market", "subtitle": "Dense Cluster Playbook", "bullets": ["Distributor co-marketing referrals", "Regional YouTube Shorts demos", "Local trader association workshops"], "notes": "Focus on 150 active stores in one cluster first."},
        {"id": 10, "title": "Roadmap & Traction Goals", "subtitle": "12-Month Execution Plan", "bullets": ["M1-2: WhatsApp voice MVP", "M3-5: 100 pilot stores, 60%+ retention", "M6-12: Paid launch across 3 cities"], "notes": "Show clear stage-gated milestones."},
        {"id": 11, "title": "Financial Projections", "subtitle": "3-Year Outlook (INR, Illustrative)", "bullets": ["Year 1: ₹24L revenue | 600 stores", "Year 2: ₹1.45 Cr revenue | 3,200 stores", "Year 3: ₹4.20 Cr revenue | 8,500 stores"], "notes": "Emphasize illustrative nature and break-even lever."},
        {"id": 12, "title": "The Ask", "subtitle": "Raising ₹1.5 Cr Seed Round", "bullets": ["45% Product & AI Engineering", "35% Field Activation & GTM", "20% Operations & Runway (18 months)"], "notes": "Close with mission and next steps."}
      ]'::jsonb,
      'demo_fallback'
    )
    ON CONFLICT (project_id) DO NOTHING;
  ELSE
    RAISE NOTICE 'No auth.users found yet — skipping sample seed project. Create a user via Sign Up and re-run migration if you want the sample project.';
  END IF;
END;
$$;
