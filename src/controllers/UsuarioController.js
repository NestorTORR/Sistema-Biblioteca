const auth = require('../services/AuthService');
const catalogo = require('../services/CatalogoService');
const prestamos = require('../services/PrestamoService');

// [método, ruta, permiso requerido, manejador]
module.exports = [
  ['POST', /^\/api\/login$/, null, ({ body }) => auth.iniciarSesion(body)],
  ['POST', /^\/api\/logout$/, 'libros:ver', ({ token }) => ({ ok: auth.cerrarSesion(token) })],
  ['GET', /^\/api\/libros$/, 'libros:ver', ({ query }) => catalogo.buscar(query.get('q') || '')],
  ['GET', /^\/api\/prestamos$/, 'libros:ver', ({ usuario }) => prestamos.listar(usuario)],
  ['POST', /^\/api\/libros\/(\d+)\/prestamo$/, 'libros:ver', ({ usuario, id }) => prestamos.solicitar(usuario, id)],
  ['POST', /^\/api\/prestamos\/(\d+)\/devolucion$/, 'libros:ver', ({ usuario, id }) => prestamos.devolver(usuario, id)],
];
