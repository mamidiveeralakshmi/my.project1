import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, isGeminiConfigured, isSupabaseConfigured } from './config/env.js';
import { globalRateLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import dashboardRoutes from './routes/dashboard.js';
import projectRoutes from './routes/projects.js';

const app = express();

// Security headers
app.use(helmet());

// Strict CORS configured via CLIENT_URL
const allowedOrigins = env.clientUrl
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON safely with body size limit
app.use(express.json({ limit: '1mb' }));

// Global rate limit
app.use('/api', globalRateLimiter);

// Health check (public)
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PitchCraft AI API',
    timestamp: new Date().toISOString(),
    environment: env.nodeEnv,
    defaultCurrency: 'INR',
    model: env.geminiModel,
    supabaseConfigured: isSupabaseConfigured,
    geminiConfigured: isGeminiConfigured,
    demoFallbackActive: !isGeminiConfigured,
  });
});

// Protected routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/projects', projectRoutes);

// 404 & safe JSON error handlers
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`\n🚀 PitchCraft AI API running on http://localhost:${env.port}`);
  console.log(`   Allowed Client Origin: ${allowedOrigins.join(', ')}`);
  console.log(`   Supabase Configured:   ${isSupabaseConfigured ? 'YES' : 'NO (set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY)'}`);
  console.log(`   Gemini Configured:     ${isGeminiConfigured ? `YES (${env.geminiModel})` : 'NO (demo fallback enabled when generating)'}\n`);
});
