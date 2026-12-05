const libros = require('../repositories/LibroRepository');
const ejemplares = require('../repositories/EjemplarRepository');
const prestamos = require('../repositories/PrestamoRepository');
const { ErrorApp, requerir } = require('../errores');

const CAMPOS = ['titulo', 'autor', 'categoria', 'isbn'];

function registrar(datos) {
  requerir(datos, CAMPOS);
  const cantidad = Number(datos.cantidad ?? 1);
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 100) {
    throw new ErrorApp(400, 'La cantidad debe ser un entero entre 1 y 100');
  }
  if (libros.buscarPorIsbn(datos.isbn)) throw new ErrorApp(409, 'El ISBN ya está registrado');
  const id = libros.crear(datos);
  for (let i = 0; i < cantidad; i++) ejemplares.crear(id);
  return { id };
}

function editar(id, datos) {
  requerir(datos, CAMPOS);
  if (!libros.buscarPorId(id)) throw new ErrorApp(404, 'Libro no encontrado');
  const otro = libros.buscarPorIsbn(datos.isbn);
  if (otro && otro.id !== id) throw new ErrorApp(409, 'El ISBN ya está registrado');
  libros.actualizar(id, datos);
  return { id };
}

function eliminar(id) {
  if (!libros.buscarPorId(id)) throw new ErrorApp(404, 'Libro no encontrado');
  if (prestamos.tieneHistorialLibro(id)) throw new ErrorApp(409, 'El libro tiene préstamos registrados');
  libros.eliminar(id);
  return { id };
}

module.exports = { registrar, editar, eliminar, buscar: libros.buscar };
