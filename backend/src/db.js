import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseSecretKey = process.env.SUPABASE_KEY
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseSecretKey) {
  console.error('Faltan SUPABASE_URL o SUPABASE_KEY en las variables de entorno')
  process.exit(1)
}

if (!supabaseAnonKey && process.env.NODE_ENV === 'production') {
  console.error('Falta SUPABASE_ANON_KEY en producción (requerida para consultas con RLS activo)')
  process.exit(1)
}

if (!supabaseAnonKey) {
  console.warn('Aviso: falta SUPABASE_ANON_KEY en backend/.env; agregala para ejecutar consultas bajo RLS por usuario.')
}

const serverAuthOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, serverAuthOptions)

// Cliente con alcance del JWT del usuario: PostgreSQL ejecuta políticas RLS en cada query
export function createUserClient(accessToken) {
  const clientKey = supabaseAnonKey || supabaseSecretKey
  return createClient(supabaseUrl, clientKey, {
    ...serverAuthOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  })
}
