export function errorHandler(err, req, res, next) {
  console.error('Error:', err.message || err)

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' })
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo de la petición excede el tamaño máximo permitido' })
  }

  const status = err.status >= 400 && err.status < 600 ? err.status : 500
  const message = status < 500
    ? (err.message || 'Error en la petición')
    : 'Error interno del servidor'

  res.status(status).json({ error: message })
}
