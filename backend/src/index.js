import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { songsRouter } from './routes/songs.js'
import { routinesRouter } from './routes/routines.js'
import { searchRouter } from './routes/search.js'
import { progressRouter } from './routes/progress.js'
import { syncRouter } from './routes/sync.js'
import { requireAuth } from './middleware/requireAuth.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()
const PORT = process.env.PORT || 3001
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean)

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.set('query parser', 'simple')

app.use(helmet())
app.use(cors({
  origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
  maxAge: 600
}))

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiadas peticiones. Intenta nuevamente en un minuto.' }
})

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,
  skip: (req) => req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS',
  message: { error: 'Demasiadas operaciones de escritura. Intenta nuevamente en un minuto.' }
})

const syncLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,
  message: { error: 'Demasiadas importaciones seguidas. Intenta nuevamente en unos minutos.' }
})

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiadas búsquedas seguidas. Intenta nuevamente en un minuto.' }
})

app.use('/api', generalLimiter)

// Ruta batch de migración inicial: admite hasta 200kb antes del parser global de 50kb
app.use('/api/sync', express.json({ limit: '200kb' }), requireAuth, syncLimiter, syncRouter)

app.use(express.json({ limit: '50kb' }))

// Endpoints públicos (habilitan Modo Invitado y healthcheck)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})
app.use('/api/search', searchLimiter, searchRouter)

// Endpoints privados por usuario autenticado (requireAuth + RLS)
app.use('/api/songs', requireAuth, writeLimiter, songsRouter)
app.use('/api/routines', requireAuth, writeLimiter, routinesRouter)
app.use('/api/progress', requireAuth, writeLimiter, progressRouter)

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`MusicLearner API corriendo en http://localhost:${PORT}`)
})
