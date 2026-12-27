import { createClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

const isPlaceholder = (val) => !val || val.includes('tu-proyecto') || val.includes('tu-supabase')

export const isAuthConfigured = !isPlaceholder(supabaseUrl) && !isPlaceholder(supabaseAnonKey)

export const supabase = isAuthConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
  : null
