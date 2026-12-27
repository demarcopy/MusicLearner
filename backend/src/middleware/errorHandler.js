export function errorHandler(err, req, res, next) {
  console.error('Error:', err.message || err)

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' })
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo de la petición excede el tamaño máximo permitido' })
  }

  const status = err.status >= 400 && err.status < 600 ? err.status : 500
  let message = 'Error interno del servidor'
  if (status === 401) {
    message = 'Autenticación requerida'
  } else if (status === 403) {
    message = 'No tienes permisos para realizar esta acción'
  } else if (status < 500) {
    message = err.message || 'Error en la petición'
  }

  res.status(status).json({ error: message })
}
