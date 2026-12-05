const usuarios = require('../services/UsuarioService');
const catalogo = require('../services/CatalogoService');
const reportes = require('../services/ReportesService');

module.exports = [
  ['GET', /^\/api\/usuarios$/, 'usuarios:gestionar', () => usuarios.listar()],
  ['POST', /^\/api\/usuarios$/, 'usuarios:gestionar', ({ body }) => usuarios.registrar(body)],
  ['PUT', /^\/api\/usuarios\/(\d+)$/, 'usuarios:gestionar', ({ id, body }) => usuarios.editar(id, body)],
  ['DELETE', /^\/api\/usuarios\/(\d+)$/, 'usuarios:gestionar', ({ id, usuario }) => usuarios.eliminar(id, usuario.id)],
  ['POST', /^\/api\/libros$/, 'libros:gestionar', ({ body }) => catalogo.registrar(body)],
  ['PUT', /^\/api\/libros\/(\d+)$/, 'libros:gestionar', ({ id, body }) => catalogo.editar(id, body)],
  ['DELETE', /^\/api\/libros\/(\d+)$/, 'libros:gestionar', ({ id }) => catalogo.eliminar(id)],
  ['GET', /^\/api\/reportes$/, 'reportes:ver', () => reportes.resumen()],
];
