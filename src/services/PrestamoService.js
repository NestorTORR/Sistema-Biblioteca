const libros = require('../repositories/LibroRepository');
const ejemplares = require('../repositories/EjemplarRepository');
const prestamos = require('../repositories/PrestamoRepository');
const { ErrorApp } = require('../errores');

const DIAS_PRESTAMO = 14;
const MAX_PRESTAMOS = 3;

function estadoDe(p, ahora = new Date()) {
  if (p.fecha_devolucion) return 'Devuelto';
  return ahora > new Date(p.fecha_limite) ? 'Atrasado' : 'Prestado';
}

function solicitar(usuario, libroId, ahora = new Date()) {
  if (!libros.buscarPorId(libroId)) throw new ErrorApp(404, 'Libro no encontrado');
  
  const activos = prestamos.listarDeUsuario(usuario.id).filter((p) => !p.fecha_devolucion).length;
  if (activos >= MAX_PRESTAMOS) throw new ErrorApp(409, `Solo puedes tener ${MAX_PRESTAMOS} préstamos activos`);
  
  const ejemplar = ejemplares.disponibleDe(libroId);
  if (!ejemplar) throw new ErrorApp(409, 'Libro no disponible');
  const limite = new Date(ahora.getTime() + DIAS_PRESTAMO * 86400000);
  const id = prestamos.crear({
    usuarioId: usuario.id, ejemplarId: ejemplar.id,
    fecha: ahora.toISOString(), limite: limite.toISOString(),
  });
  ejemplares.cambiarEstado(ejemplar.id, 'Prestado');
  return { id, fecha_limite: limite.toISOString() };
}

function devolver(usuario, id) {
  const p = prestamos.buscarPorId(id);
  const permitido = p && (p.usuario_id === usuario.id || usuario.permisos.includes('prestamos:todos'));
  if (!permitido) throw new ErrorApp(404, 'Préstamo no encontrado');
  if (p.fecha_devolucion) throw new ErrorApp(409, 'El préstamo ya fue devuelto');
  prestamos.devolver(id, new Date().toISOString());
  ejemplares.cambiarEstado(p.ejemplar_id, 'Disponible');
  return { id };
}

const listar = (usuario) =>
  (usuario.permisos.includes('prestamos:todos') ? prestamos.listar() : prestamos.listarDeUsuario(usuario.id))
    .map((p) => ({ ...p, estado: estadoDe(p) }));

module.exports = { solicitar, devolver, listar, estadoDe, DIAS_PRESTAMO };
