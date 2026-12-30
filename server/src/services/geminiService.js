import { GoogleGenAI } from '@google/genai';
import { env, isGeminiConfigured } from '../config/env.js';
import {
  generatedBusinessPlanSchema,
  regeneratedDeckSchema,
} from '../schemas/projectSchemas.js';

const ai = isGeminiConfigured ? new GoogleGenAI({ apiKey: env.geminiApiKey }) : null;

function extractJsonText(rawText) {
  if (!rawText) return '';
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

function currencySymbol(currency = 'INR') {
  switch (currency) {
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    default:
      return '₹';
  }
}

function buildDemoFallback(input) {
  const sym = currencySymbol(input.currency);
  const scale = input.currency === 'INR' ? 1 : 0.012;
  const round = (n) => Math.round(n * scale);
  const title = input.title || 'New Startup Concept';

  return {
    generationSource: 'demo_fallback',
    isDemoFallback: true,
    data: {
      title,
      tagline:
        input.tagline ||
        `Modern ${input.industry || 'SaaS'} platform designed for ${input.targetGeography || 'India'}`,
      oneLinePitch:
        input.oneLinePitch ||
        `${title} helps ${input.targetCustomer || 'target customers'} solve a high-friction workflow faster and more affordably.`,
      executiveSummary: `[DEMO FALLBACK — GEMINI_API_KEY is not configured on the server.] This illustrative business plan outlines how ${title} can validate demand in ${input.targetGeography || 'India'} within the ${input.industry || 'SaaS'} sector. All market sizing, competitor positioning, and financial numbers below are illustrative placeholder estimates intended to preview PitchCraft AI's workspace.`,
      ideaAnalysis: {
        feasibilityScore: 76,
        verdict: 'Promising — Needs Field Validation (Demo Estimate)',
        problemStatement: `Users in ${input.targetGeography || 'India'} currently rely on fragmented spreadsheets, chat threads, or manual processes related to: ${input.rawIdea.slice(0, 260)}`,
        solutionOverview: `${title} centralizes the core workflow into an intuitive, mobile-ready product with clear ROI and fast onboarding.`,
        strengths: [
          'Clear problem framing with focused initial persona',
          'Software-driven distribution enables rapid iteration',
          'Strong repeat-usage potential if embedded in daily workflows',
        ],
        keyRisks: [
          'Customer willingness to pay must be validated early',
          'Incumbent tools may bundle overlapping features',
          'Acquisition cost could rise without organic referral loops',
        ],
        nextValidationSteps: [
          'Interview 20 target users to confirm urgency and budget',
          'Ship a clickable prototype or concierge MVP within 3 weeks',
          'Convert 5 design partners into paid pilot customers',
        ],
      },
      targetAudience: {
        primaryPersona: {
          name: input.targetCustomer || 'Growth-Oriented SMB Decision Maker',
          ageRange: '26-45',
          location: input.targetGeography || 'India (Metro & Tier 2)',
          incomeLevel: `${sym}${round(1200000).toLocaleString()} - ${sym}${round(3500000).toLocaleString()} annual budget (illustrative estimate)`,
          painPoints: [
            'High manual effort and slow turnaround times',
            'Lack of unified visibility across operations',
            'Existing enterprise software is overly complex or costly',
          ],
          buyingTriggers: [
            'Demonstrable time savings within the first week',
            'Simple, transparent pricing with low switching cost',
            'Trusted peer or community recommendation',
          ],
        },
        secondarySegments: [
          'Early-stage digital teams and agencies',
          'Mid-market operators seeking modular automation',
        ],
        earlyAdopterChannels: [
          'Founder-led LinkedIn outreach',
          'Niche Slack/WhatsApp communities',
          'Short product demo videos',
        ],
      },
      competitorAnalysis: [
        {
          name: 'Established Enterprise Suite (e.g., Zoho / Freshworks category)',
          type: 'Real-World Example',
          positioning: 'Broad multi-product software ecosystems serving SMBs and mid-market teams.',
          strengths: ['High brand trust', 'Wide integration library'],
          gaps: ['Can feel bloated for niche workflows', 'Longer onboarding for small teams'],
        },
        {
          name: 'AI-Native Vertical Challenger',
          type: 'Potential Archetype',
          positioning: 'Hypothetical lean startup targeting the exact same wedge with automated workflows.',
          strengths: ['Fast UX and focused feature set'],
          gaps: ['Limited distribution and early brand recognition'],
        },
        {
          name: 'DIY Spreadsheets & WhatsApp',
          type: 'Potential Archetype',
          positioning: 'Status-quo manual workflow used by most early adopters before adopting SaaS.',
          strengths: ['Zero software fee', 'Universal familiarity'],
          gaps: ['Error-prone, unscalable, no analytics or automation'],
        },
      ],
      businessModel: {
        valueDelivery: `Deliver measurable weekly time/cost savings via a lightweight ${input.industry || 'SaaS'} platform with self-serve onboarding.`,
        costStructure: [
          'Cloud hosting & AI inference costs',
          'Core product & engineering team',
          'Customer acquisition & content marketing',
          'Customer support & onboarding',
        ],
        keyPartnerships: [
          'Industry consultants & community leads',
          'Payment & cloud infrastructure providers',
          'Complementary workflow integrations',
        ],
      },
      revenueModels: [
        {
          model: input.revenuePreference || 'SaaS Subscription',
          pricing: `${sym}${round(999).toLocaleString()} - ${sym}${round(2999).toLocaleString()} / month per team (illustrative estimate)`,
          marginProfile: 'High (72-80% illustrative gross margin)',
        },
        {
          model: 'Annual Enterprise / Concierge Tier',
          pricing: `${sym}${round(45000).toLocaleString()} / year (illustrative estimate)`,
          marginProfile: 'Medium-High (65-75% illustrative gross margin)',
        },
      ],
      swot: {
        strengths: [
          'Focused solution built for a specific pain point',
          'Agile iteration cycle and low initial overhead',
        ],
        weaknesses: [
          'Unproven brand credibility at launch',
          'Demo fallback — replace with live Gemini analysis',
        ],
        opportunities: [
          `Growing digital adoption across ${input.targetGeography || 'India'}`,
          'Expand into adjacent automated analytics & reporting',
        ],
        threats: [
          'Feature overlap from incumbent platforms',
          'Price sensitivity in early SMB cohorts',
        ],
      },
      marketOpportunity: {
        tam: `${sym}${round(150000000000).toLocaleString()} broader category software opportunity (Illustrative Estimate)`,
        sam: `${sym}${round(18000000000).toLocaleString()} reachable digital-first segment in ${input.targetGeography || 'India'} (Illustrative Estimate)`,
        som: `${sym}${round(360000000).toLocaleString()} initial 3-year targetable wedge (Illustrative Estimate)`,
        growthDrivers: [
          'Rising cloud & smartphone adoption',
          'Demand for lean AI-assisted workflows',
          'Shift from manual tracking to real-time dashboards',
        ],
        note: 'All TAM/SAM/SOM figures are illustrative demo estimates and must be validated with market research.',
      },
      uvp: {
        headline: `${title}: Turn complex ${input.industry || 'workflow'} chaos into automated clarity.`,
        subheadline: 'Launch in minutes, save hours every week, and scale without extra headcount.',
        differentiators: [
          'Purpose-built for speed and simplicity',
          'Tailored to local pricing and workflows',
          'Actionable insights instead of raw data',
        ],
      },
      marketingStrategy: {
        channels: [
          {
            channel: 'Founder-Led Content & LinkedIn',
            goal: 'Build trust & inbound pilot leads',
            tactic: 'Publish weekly teardown posts showing before/after workflow metrics.',
          },
          {
            channel: 'Community Partnerships',
            goal: 'Warm referrals with low CAC',
            tactic: 'Run live interactive clinics with niche founder/operator groups.',
          },
          {
            channel: 'Product-Led Referrals',
            goal: 'Organic compounding growth',
            tactic: 'Offer free usage credits when teams share reports or invite peers.',
          },
        ],
        first90DaysFocus:
          'Validate retention with 20-30 active design partners before scaling paid acquisition.',
      },
      implementationRoadmap: [
        {
          phase: 'Phase 1 (Months 1-2)',
          title: 'Validation & MVP Build',
          milestones: [
            'Conduct 20 structured user interviews',
            'Ship core MVP workflow',
            'Onboard first 10 beta users',
          ],
        },
        {
          phase: 'Phase 2 (Months 3-6)',
          title: 'Pilot & Early Monetization',
          milestones: [
            'Convert initial pilot cohorts to paid plans',
            'Measure Day-30 retention and NPS',
            'Refine pricing tiers based on usage',
          ],
        },
        {
          phase: 'Phase 3 (Months 7-12)',
          title: 'Growth & Distribution',
          milestones: [
            'Launch referral & partner channels',
            'Automate self-serve onboarding',
            'Prepare seed metrics deck (illustrative)',
          ],
        },
      ],
      financialProjections: {
        currency: input.currency || 'INR',
        disclaimer:
          'Demo fallback — all financial projections are illustrative estimates only and not forecasts.',
        monthlyRunwayEstimate: `${sym}${round(500000).toLocaleString()} / month (illustrative)`,
        breakEvenMonth: 20,
        yearlyProjections: [
          {
            year: 'Year 1',
            revenue: round(1800000),
            expenses: round(6000000),
            profit: round(-4200000),
            customers: 120,
          },
          {
            year: 'Year 2',
            revenue: round(9600000),
            expenses: round(10800000),
            profit: round(-1200000),
            customers: 650,
          },
          {
            year: 'Year 3',
            revenue: round(28000000),
            expenses: round(21000000),
            profit: round(7000000),
            customers: 1850,
          },
        ],
        unitEconomics: {
          cac: `${sym}${round(2800).toLocaleString()} (illustrative)`,
          ltv: `${sym}${round(18500).toLocaleString()} (illustrative)`,
          ltvCacRatio: '6.6x (illustrative)',
          grossMargin: '75% (illustrative)',
        },
      },
      pitchDeck: {
        title: `${title} — Pitch Deck (Demo Fallback)`,
        slides: [
          { id: 1, title, subtitle: `${input.industry || 'SaaS'} · ${input.targetGeography || 'India'}`, bullets: [input.oneLinePitch || 'Transforming one idea into a scalable business.', 'Demo fallback preview — configure GEMINI_API_KEY for live AI output.'], notes: 'Open with a crisp hook.' },
          { id: 2, title: 'The Problem', subtitle: 'Manual Friction Costs Time & Revenue', bullets: ['Fragmented workflows slow teams down', 'Existing tools are either too costly or too manual', 'Urgent gap in the target market'], notes: 'Anchor on customer pain.' },
          { id: 3, title: 'The Solution', subtitle: `Introducing ${title}`, bullets: ['Focused mobile-ready workflow', 'Fast onboarding with measurable ROI', 'Built for everyday operator habits'], notes: 'Show a concise product demo.' },
          { id: 4, title: 'Why Now?', subtitle: 'Macro Tailwinds', bullets: ['Accelerating digital adoption', 'AI lowers automation cost', 'Shift toward lean, self-serve tools'], notes: 'Explain the timing inflection point.' },
          { id: 5, title: 'Market Opportunity', subtitle: 'Illustrative Estimates', bullets: [`TAM: ${sym}${round(150000000000).toLocaleString()}`, `SAM: ${sym}${round(18000000000).toLocaleString()}`, `SOM: ${sym}${round(360000000).toLocaleString()}`], notes: 'Clearly note estimates are illustrative.' },
          { id: 6, title: 'Target Audience', subtitle: input.targetCustomer || 'Core Buyer Persona', bullets: ['High-frequency workflow pain', 'Budget-conscious decision makers', 'Reached via communities & referrals'], notes: 'Highlight early adopter wedge.' },
          { id: 7, title: 'Competitive Landscape', subtitle: 'Real-World Examples vs Archetypes', bullets: ['Real-World Example: Broad enterprise suites', 'Potential Archetype: Lean vertical AI tools', 'Status Quo: Spreadsheets & manual chat'], notes: 'Show clear differentiation.' },
          { id: 8, title: 'Business Model', subtitle: input.revenuePreference || 'SaaS Subscription', bullets: [`Core tier: ${sym}${round(999).toLocaleString()}-${sym}${round(2999).toLocaleString()}/mo (illustrative)`, 'Annual team plan upside', '75% illustrative gross margin'], notes: 'Highlight unit economics.' },
          { id: 9, title: 'Go-To-Market', subtitle: 'First 90 Days Strategy', bullets: ['Founder-led content & outreach', 'Partner community clinics', 'Built-in product referral loops'], notes: 'Focus on repeatable acquisition.' },
          { id: 10, title: 'Implementation Roadmap', subtitle: '12-Month Milestones', bullets: ['M1-2: Discovery & MVP', 'M3-6: Paid pilot cohort', 'M7-12: Growth & distribution'], notes: 'Show execution discipline.' },
          { id: 11, title: 'Financial Projections', subtitle: `3-Year Outlook (${input.currency || 'INR'}, Illustrative)`, bullets: [`Y1 Revenue: ${sym}${round(1800000).toLocaleString()}`, `Y2 Revenue: ${sym}${round(9600000).toLocaleString()}`, `Y3 Revenue: ${sym}${round(28000000).toLocaleString()}`], notes: 'Clarify illustrative assumptions.' },
          { id: 12, title: 'The Ask', subtitle: `Goal: ${sym}${Number(input.fundingGoal || round(10000000)).toLocaleString()} (Illustrative)`, bullets: ['45% Product & Engineering', '35% Go-To-Market', '20% Operations & Buffer'], notes: 'Close with next milestones.' },
        ],
      },
    },
  };
}

function buildPlanPrompt(input, retryFeedback = '') {
  const sym = currencySymbol(input.currency);
  return `You are an elite startup strategist and venture analyst for PitchCraft AI.
Generate a complete, realistic, investor-ready startup business plan and 12-slide pitch deck in STRICT JSON matching the exact schema below.

STARTUP INPUT:
- Working Title: ${input.title}
- Tagline: ${input.tagline || 'Suggest a compelling tagline'}
- Raw Idea: ${input.rawIdea}
- Industry: ${input.industry}
- Target Geography: ${input.targetGeography}
- Stage: ${input.stage}
- Target Customer Hint: ${input.targetCustomer || 'Infer the sharpest early-adopter persona'}
- Revenue Preference: ${input.revenuePreference || 'Suggest optimal monetization'}
- Funding Goal: ${sym}${Number(input.fundingGoal || 0).toLocaleString()} (${input.currency})
- Currency: ${input.currency}

TRUTHFULNESS RULES (MANDATORY):
1. In "competitorAnalysis", EVERY item's "type" MUST be strictly either "Real-World Example" (for genuine, well-known companies/products in the category) or "Potential Archetype" (for hypothetical/generic competitors or status-quo alternatives). Never invent fake startups as real companies.
2. In "marketOpportunity" and "financialProjections", explicitly label every market sizing and financial figure as an "Illustrative Estimate" (never claim live verified market reports).
3. Use "${input.currency}" (${sym}) consistently for all monetary figures.
4. Keep "pitchDeck.slides" to EXACTLY 12 slides numbered id 1..12.
5. Keep "financialProjections.yearlyProjections" to EXACTLY 3 entries ("Year 1", "Year 2", "Year 3") with realistic numeric values (no currency symbols inside numbers).

OUTPUT JSON SCHEMA KEYS:
{
  "title": string,
  "tagline": string,
  "oneLinePitch": string,
  "executiveSummary": string,
  "ideaAnalysis": {
    "feasibilityScore": number (0-100),
    "verdict": string,
    "problemStatement": string,
    "solutionOverview": string,
    "strengths": string[],
    "keyRisks": string[],
    "nextValidationSteps": string[]
  },
  "targetAudience": {
    "primaryPersona": {
      "name": string,
      "ageRange": string,
      "location": string,
      "incomeLevel": string,
      "painPoints": string[],
      "buyingTriggers": string[]
    },
    "secondarySegments": string[],
    "earlyAdopterChannels": string[]
  },
  "competitorAnalysis": [
    {
      "name": string,
      "type": "Real-World Example" | "Potential Archetype",
      "positioning": string,
      "strengths": string[],
      "gaps": string[]
    }
  ],
  "businessModel": {
    "valueDelivery": string,
    "costStructure": string[],
    "keyPartnerships": string[]
  },
  "revenueModels": [
    { "model": string, "pricing": string, "marginProfile": string }
  ],
  "swot": {
    "strengths": string[],
    "weaknesses": string[],
    "opportunities": string[],
    "threats": string[]
  },
  "marketOpportunity": {
    "tam": string,
    "sam": string,
    "som": string,
    "growthDrivers": string[],
    "note": string
  },
  "uvp": {
    "headline": string,
    "subheadline": string,
    "differentiators": string[]
  },
  "marketingStrategy": {
    "channels": [{ "channel": string, "goal": string, "tactic": string }],
    "first90DaysFocus": string
  },
  "implementationRoadmap": [
    { "phase": string, "title": string, "milestones": string[] }
  ],
  "financialProjections": {
    "currency": "${input.currency}",
    "disclaimer": string,
    "monthlyRunwayEstimate": string,
    "breakEvenMonth": integer (1-60),
    "yearlyProjections": [
      { "year": "Year 1", "revenue": number, "expenses": number, "profit": number, "customers": integer },
      { "year": "Year 2", "revenue": number, "expenses": number, "profit": number, "customers": integer },
      { "year": "Year 3", "revenue": number, "expenses": number, "profit": number, "customers": integer }
    ],
    "unitEconomics": {
      "cac": string,
      "ltv": string,
      "ltvCacRatio": string,
      "grossMargin": string
    }
  },
  "pitchDeck": {
    "title": string,
    "slides": [
      { "id": 1..12, "title": string, "subtitle": string, "bullets": string[], "notes": string }
    ]
  }
}

${retryFeedback ? `PREVIOUS ATTEMPT FAILED VALIDATION. Fix these issues and return ONLY valid JSON:\n${retryFeedback}` : 'Return ONLY valid JSON with no markdown or extra commentary.'}`;
}

async function callGeminiJson(prompt, schema, retryBuilder) {
  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const currentPrompt = attempt === 1 ? prompt : retryBuilder(lastError);
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: currentPrompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const rawText = response?.text || '';
    const jsonText = extractJsonText(rawText);

    try {
      const parsed = JSON.parse(jsonText);
      const validated = schema.safeParse(parsed);
      if (validated.success) {
        return validated.data;
      }
      lastError = validated.error.issues
        .slice(0, 8)
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ');
    } catch (err) {
      lastError = `Malformed JSON: ${err.message}`;
    }
  }

  const err = new Error(`AI returned invalid JSON after retry: ${lastError}`);
  err.statusCode = 502;
  err.code = 'AI_VALIDATION_FAILED';
  throw err;
}

/**
 * Generates a full startup business plan + 12-slide pitch deck.
 * Uses clearly tagged demo fallback ONLY if GEMINI_API_KEY is missing.
 */
export async function generateBusinessPlanAndDeck(input) {
  if (!ai) {
    return buildDemoFallback(input);
  }

  const data = await callGeminiJson(
    buildPlanPrompt(input),
    generatedBusinessPlanSchema,
    (feedback) => buildPlanPrompt(input, feedback)
  );

  return {
    generationSource: 'gemini',
    isDemoFallback: false,
    data,
  };
}

/**
 * Regenerates a 12-slide pitch deck for an existing project.
 */
export async function regeneratePitchDeck(project, businessPlan) {
  if (!ai) {
    const demo = buildDemoFallback({
      title: project.title,
      tagline: project.tagline,
      oneLinePitch: project.one_line_pitch,
      rawIdea: project.raw_idea,
      industry: project.industry,
      targetGeography: project.target_geography,
      currency: project.currency || 'INR',
      fundingGoal: project.funding_goal || 0,
    });
    return {
      generationSource: 'demo_fallback',
      isDemoFallback: true,
      data: demo.data.pitchDeck,
    };
  }

  const buildDeckPrompt = (retryFeedback = '') => `You are a pitch deck specialist for PitchCraft AI.
Create a fresh, sharp, investor-ready 12-slide pitch deck in STRICT JSON for the startup below.

PROJECT:
- Title: ${project.title}
- Tagline: ${project.tagline}
- Idea: ${project.raw_idea}
- Industry: ${project.industry}
- Geography: ${project.target_geography}
- Currency: ${project.currency}
- Funding Goal: ${project.funding_goal || 0}
- Executive Summary: ${businessPlan?.executive_summary || 'N/A'}

TRUTHFULNESS RULES:
- Clearly mark competitors as "Real-World Example" or "Potential Archetype".
- Label market sizing and financial figures as "Illustrative Estimate".

RETURN STRICT JSON:
{
  "title": string,
  "slides": [
    { "id": 1..12, "title": string, "subtitle": string, "bullets": string[], "notes": string }
  ]
}
${retryFeedback ? `FIX PREVIOUS ERROR: ${retryFeedback}` : 'Return ONLY valid JSON.'}`;

  const data = await callGeminiJson(buildDeckPrompt(), regeneratedDeckSchema, buildDeckPrompt);

  return {
    generationSource: 'gemini',
    isDemoFallback: false,
    data,
  };
}
