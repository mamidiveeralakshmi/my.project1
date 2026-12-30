import { z } from 'zod';

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];
export const STAGES = ['Idea', 'Validation', 'MVP', 'Pre-Seed', 'Seed', 'Growth'];
export const STATUSES = ['draft', 'generating', 'completed', 'archived'];

export const createProjectSchema = z.object({
  title: z.string().trim().min(2, 'Project title must be at least 2 characters').max(120),
  tagline: z.string().trim().max(220).optional().default(''),
  oneLinePitch: z.string().trim().max(400).optional().default(''),
  rawIdea: z.string().trim().min(15, 'Describe your idea in at least 15 characters').max(4000),
  industry: z.string().trim().min(2).max(100).optional().default('SaaS'),
  targetGeography: z.string().trim().min(2).max(120).optional().default('India'),
  stage: z.enum(STAGES).optional().default('Idea'),
  fundingGoal: z.coerce.number().min(0).max(100000000000).optional().default(0),
  currency: z.enum(CURRENCIES).optional().default('INR'),
});

export const generateProjectSchema = createProjectSchema.extend({
  targetCustomer: z.string().trim().max(500).optional().default(''),
  revenuePreference: z.string().trim().max(200).optional().default('Subscription / SaaS'),
});

export const updateProjectSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().max(220).optional(),
  oneLinePitch: z.string().trim().max(400).optional(),
  rawIdea: z.string().trim().min(15).max(4000).optional(),
  industry: z.string().trim().min(2).max(100).optional(),
  targetGeography: z.string().trim().min(2).max(120).optional(),
  stage: z.enum(STAGES).optional(),
  fundingGoal: z.coerce.number().min(0).max(100000000000).optional(),
  currency: z.enum(CURRENCIES).optional(),
  status: z.enum(STATUSES).optional(),
});

export const slideSchema = z.object({
  id: z.number().int().min(1),
  title: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().max(260).optional().default(''),
  bullets: z.array(z.string().trim().min(1).max(320)).min(1).max(8),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const updatePitchDeckSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  theme: z.string().trim().min(2).max(60).optional(),
  slides: z.array(slideSchema).min(1).max(16),
});

export const generatedBusinessPlanSchema = z.object({
  title: z.string().min(2).max(140),
  tagline: z.string().min(2).max(240),
  oneLinePitch: z.string().min(5).max(450),
  executiveSummary: z.string().min(20).max(2500),
  ideaAnalysis: z.object({
    feasibilityScore: z.number().min(0).max(100),
    verdict: z.string().min(2).max(80),
    problemStatement: z.string().min(10).max(1200),
    solutionOverview: z.string().min(10).max(1200),
    strengths: z.array(z.string().min(2)).min(2).max(6),
    keyRisks: z.array(z.string().min(2)).min(2).max(6),
    nextValidationSteps: z.array(z.string().min(2)).min(2).max(6),
  }),
  targetAudience: z.object({
    primaryPersona: z.object({
      name: z.string().min(2),
      ageRange: z.string().min(1),
      location: z.string().min(2),
      incomeLevel: z.string().min(2),
      painPoints: z.array(z.string()).min(2).max(6),
      buyingTriggers: z.array(z.string()).min(2).max(6),
    }),
    secondarySegments: z.array(z.string()).min(1).max(5),
    earlyAdopterChannels: z.array(z.string()).min(2).max(6),
  }),
  competitorAnalysis: z
    .array(
      z.object({
        name: z.string().min(2),
        type: z.enum(['Real-World Example', 'Potential Archetype']),
        positioning: z.string().min(5),
        strengths: z.array(z.string()).min(1).max(4),
        gaps: z.array(z.string()).min(1).max(4),
      })
    )
    .min(2)
    .max(6),
  businessModel: z.object({
    valueDelivery: z.string().min(10),
    costStructure: z.array(z.string()).min(2).max(8),
    keyPartnerships: z.array(z.string()).min(2).max(6),
  }),
  revenueModels: z
    .array(
      z.object({
        model: z.string().min(2),
        pricing: z.string().min(2),
        marginProfile: z.string().min(2),
      })
    )
    .min(1)
    .max(5),
  swot: z.object({
    strengths: z.array(z.string()).min(2).max(6),
    weaknesses: z.array(z.string()).min(2).max(6),
    opportunities: z.array(z.string()).min(2).max(6),
    threats: z.array(z.string()).min(2).max(6),
  }),
  marketOpportunity: z.object({
    tam: z.string().min(5),
    sam: z.string().min(5),
    som: z.string().min(5),
    growthDrivers: z.array(z.string()).min(2).max(6),
    note: z.string().min(5),
  }),
  uvp: z.object({
    headline: z.string().min(5),
    subheadline: z.string().min(5),
    differentiators: z.array(z.string()).min(2).max(5),
  }),
  marketingStrategy: z.object({
    channels: z
      .array(
        z.object({
          channel: z.string().min(2),
          goal: z.string().min(2),
          tactic: z.string().min(5),
        })
      )
      .min(2)
      .max(6),
    first90DaysFocus: z.string().min(10),
  }),
  implementationRoadmap: z
    .array(
      z.object({
        phase: z.string().min(2),
        title: z.string().min(2),
        milestones: z.array(z.string()).min(2).max(6),
      })
    )
    .min(3)
    .max(5),
  financialProjections: z.object({
    currency: z.enum(CURRENCIES).default('INR'),
    disclaimer: z.string().min(5),
    monthlyRunwayEstimate: z.string().min(3),
    breakEvenMonth: z.number().int().min(1).max(60),
    yearlyProjections: z
      .array(
        z.object({
          year: z.string().min(2),
          revenue: z.number(),
          expenses: z.number(),
          profit: z.number(),
          customers: z.number().int().min(0),
        })
      )
      .length(3),
    unitEconomics: z.object({
      cac: z.string().min(2),
      ltv: z.string().min(2),
      ltvCacRatio: z.string().min(2),
      grossMargin: z.string().min(2),
    }),
  }),
  pitchDeck: z.object({
    title: z.string().min(2).max(160),
    slides: z.array(slideSchema).length(12),
  }),
});

export const regeneratedDeckSchema = z.object({
  title: z.string().min(2).max(160),
  slides: z.array(slideSchema).length(12),
});
