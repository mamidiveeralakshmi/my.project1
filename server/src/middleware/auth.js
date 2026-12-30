import { supabaseAdmin, assertSupabaseConfigured } from '../config/supabase.js';

/**
 * Verifies the Supabase Bearer JWT from the Authorization header.
 * Attaches req.user = { id, email, user_metadata }.
 */
export async function requireAuth(req, res, next) {
  if (!assertSupabaseConfigured(res)) return;

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Missing or invalid Authorization header. Expected Bearer JWT.',
      code: 'UNAUTHORIZED',
    });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({
      error: 'Authentication token is empty.',
      code: 'UNAUTHORIZED',
    });
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({
        error: 'Invalid or expired session token. Please sign in again.',
        code: 'INVALID_TOKEN',
      });
    }

    req.user = {
      id: data.user.id,
      email: data.user.email,
      user_metadata: data.user.user_metadata || {},
    };
    return next();
  } catch {
    return res.status(401).json({
      error: 'Failed to verify authentication token.',
      code: 'AUTH_VERIFICATION_FAILED',
    });
  }
}
