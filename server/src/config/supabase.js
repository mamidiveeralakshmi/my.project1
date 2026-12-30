import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '../config/env.js';

/**
 * Server-side Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 * NEVER import or expose this key in client/ or any VITE_* variable.
 * All user-facing queries explicitly scope by verified req.user.id!
 */
export const supabaseAdmin = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export function assertSupabaseConfigured(res) {
  if (!supabaseAdmin) {
    res.status(503).json({
      error: 'Supabase is not configured on the server. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
    return false;
  }
  return true;
}
