import { supabaseAdmin, createUserClient } from '../db.js'

const JWT_FORMAT = /^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/
const MAX_TOKEN_LENGTH = 4096

function sendUnauthorized(res) {
  res.setHeader('WWW-Authenticate', 'Bearer')
  return res.status(401).json({ error: 'Sesión inválida o expirada' })
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return sendUnauthorized(res)
    }

    const token = authHeader.slice(7).trim()
    if (!token || token.length > MAX_TOKEN_LENGTH || !JWT_FORMAT.test(token)) {
      return sendUnauthorized(res)
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token)
    if (error || !data?.user?.id) {
      return sendUnauthorized(res)
    }

    req.user = {
      id: data.user.id,
      email: data.user.email || ''
    }
    req.supabase = createUserClient(token)
    next()
  } catch {
    return sendUnauthorized(res)
  }
}
