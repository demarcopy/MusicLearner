import { Router } from 'express'
import { query, validationResult } from 'express-validator'

export const searchRouter = Router()

const ITUNES_SEARCH_URL = 'https://itunes.apple.com/search'

searchRouter.get('/',
  query('q').trim().notEmpty().withMessage('El parámetro de búsqueda "q" es requerido')
    .isLength({ max: 100 }).withMessage('La búsqueda no puede superar los 100 caracteres'),
  async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const searchTerm = req.query.q
      const url = `${ITUNES_SEARCH_URL}?term=${encodeURIComponent(searchTerm)}&entity=song&limit=20`

      const response = await fetch(url, {
        signal: AbortSignal.timeout(8000)
      })

      if (!response.ok) {
        return res.status(502).json({
          error: 'El catálogo musical no respondió correctamente',
          status: response.status
        })
      }

      const data = await response.json()
      const rawResults = Array.isArray(data?.results) ? data.results : []

      const seen = new Set()
      const results = []
      for (const item of rawResults) {
        if (!item.trackName || !item.artistName) continue
        const dedupeKey = `${item.trackName.toLowerCase().trim()}::${item.artistName.toLowerCase().trim()}`
        if (seen.has(dedupeKey)) continue
        seen.add(dedupeKey)
        results.push({
          id: item.trackId,
          title: item.trackName,
          artist: item.artistName,
          album: item.collectionName || ''
        })
        if (results.length >= 10) break
      }

      res.json(results)
    } catch (err) {
      next(err)
    }
  }
)
