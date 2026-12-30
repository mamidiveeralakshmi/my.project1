#!/usr/bin/env node
/**
 * PitchCraft AI — Supabase Cloud Migration Runner
 *
 * Applies SQL migrations in /supabase/migrations/*.sql directly to Supabase Cloud PostgreSQL.
 *
 * Usage:
 *   npm run migrate           # Applies pending migrations
 *   npm run migrate:verify    # Verifies tables & RLS exist via SUPABASE_SERVICE_ROLE_KEY
 *
 * Supported connection modes:
 *   1. Direct PostgreSQL (Recommended for DDL): set SUPABASE_DB_URL (or DATABASE_URL) in .env
 *   2. Supabase Service Role Key RPC fallback: set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 *      (calls optional `exec_sql` RPC function if configured in your Supabase project)
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });

const { Client } = require('pg');
const { createClient } = require('@supabase/supabase-js');

const MIGRATIONS_DIR = path.resolve(__dirname, '../supabase/migrations');
const VERIFY_ONLY = process.argv.includes('--verify');

function getMigrationFiles() {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    throw new Error(`Migrations directory not found: ${MIGRATIONS_DIR}`);
  }
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();
}

async function verifyViaServiceRole(supabaseUrl, serviceRoleKey) {
  console.log('\n🔍 Verifying Supabase tables using SUPABASE_SERVICE_ROLE_KEY...');
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const expectedTables = ['profiles', 'startup_projects', 'business_plans', 'pitch_decks'];
  let allPresent = true;

  for (const table of expectedTables) {
    const { error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    if (error) {
      console.log(`  ❌ public.${table}: ${error.message}`);
      allPresent = false;
    } else {
      console.log(`  ✅ public.${table}: accessible`);
    }
  }

  return allPresent;
}

async function runViaPostgres(connectionString, files) {
  console.log('\n🔌 Connecting directly to Supabase PostgreSQL via SUPABASE_DB_URL...');
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    // Track applied migrations in a lightweight table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public._pitchcraft_migrations (
        id SERIAL PRIMARY KEY,
        filename TEXT UNIQUE NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const { rows: appliedRows } = await client.query(
      'SELECT filename FROM public._pitchcraft_migrations;'
    );
    const appliedSet = new Set(appliedRows.map((r) => r.filename));

    for (const file of files) {
      if (appliedSet.has(file)) {
        console.log(`  ⏭️  Skipping ${file} (already applied)`);
        continue;
      }

      const sqlPath = path.join(MIGRATIONS_DIR, file);
      const sql = fs.readFileSync(sqlPath, 'utf8');

      console.log(`  🚀 Applying ${file}...`);
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          'INSERT INTO public._pitchcraft_migrations (filename) VALUES ($1)',
          [file]
        );
        await client.query('COMMIT');
        console.log(`  ✅ Applied ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Failed applying ${file}: ${err.message}`);
      }
    }
  } finally {
    await client.end();
  }
}

async function tryServiceRoleRpc(supabaseUrl, serviceRoleKey, files) {
  console.log('\n⚠️  SUPABASE_DB_URL not set. Attempting RPC fallback (exec_sql) using SUPABASE_SERVICE_ROLE_KEY...');
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const file of files) {
    const sqlPath = path.join(MIGRATIONS_DIR, file);
    const sql = fs.readFileSync(sqlPath, 'utf8');

    const { error } = await supabase.rpc('exec_sql', { sql });
    if (error) {
      console.error(`\n❌ Could not execute DDL via REST RPC: ${error.message}`);
      console.log(`
ℹ️  Supabase's REST API does not execute raw DDL (CREATE TABLE / RLS) without either:
    1) A direct PostgreSQL connection string:
       Set SUPABASE_DB_URL in your .env file:
       SUPABASE_DB_URL=postgresql://postgres:[PASSWORD]@db.<ref>.supabase.co:5432/postgres
       Then re-run: npm run migrate

    2) Or running the SQL directly in the Supabase Dashboard:
       • Open Supabase Dashboard → SQL Editor → New Query
       • Paste the contents of: supabase/migrations/${file}
       • Click "Run"
       • Then verify with: npm run migrate:verify
`);
      process.exitCode = 1;
      return false;
    }
    console.log(`  ✅ Applied ${file} via exec_sql RPC`);
  }
  return true;
}

async function main() {
  const dbUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (VERIFY_ONLY) {
    if (!supabaseUrl || !serviceRoleKey) {
      console.error('❌ Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env to run --verify.');
      process.exit(1);
    }
    const ok = await verifyViaServiceRole(supabaseUrl, serviceRoleKey);
    process.exit(ok ? 0 : 1);
  }

  const files = getMigrationFiles();
  console.log(`Found ${files.length} migration file(s): ${files.join(', ')}`);

  if (dbUrl) {
    await runViaPostgres(dbUrl, files);
    if (supabaseUrl && serviceRoleKey) {
      await verifyViaServiceRole(supabaseUrl, serviceRoleKey);
    }
    console.log('\n🎉 Migrations complete!');
    return;
  }

  if (supabaseUrl && serviceRoleKey) {
    const ok = await tryServiceRoleRpc(supabaseUrl, serviceRoleKey, files);
    if (ok) {
      await verifyViaServiceRole(supabaseUrl, serviceRoleKey);
      console.log('\n🎉 Migrations complete!');
    }
    return;
  }

  console.error(`
❌ Missing Supabase credentials.
Please copy .env.example to .env and configure:
  - SUPABASE_DB_URL (recommended for automated DDL)
  - SUPABASE_URL
  - SUPABASE_SERVICE_ROLE_KEY
`);
  process.exit(1);
}

main().catch((err) => {
  console.error(`\n❌ Migration failed: ${err.message}`);
  process.exit(1);
});
