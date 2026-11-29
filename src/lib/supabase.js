// ============================================================
//  lib/supabase.js
//  Client Supabase initialisé depuis les variables .env
// ============================================================
import { createClient } from '@supabase/supabase-js';

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    '[Supabase] Variables manquantes : vérifiez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans .env'
  );
}

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
