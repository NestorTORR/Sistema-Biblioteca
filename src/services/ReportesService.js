const libros = require('../repositories/LibroRepository');
const prestamos = require('../repositories/PrestamoRepository');
const { estadoDe } = require('./PrestamoService');

function resumen() {
  const catalogo = libros.buscar();
  const estados = prestamos.listar().map((p) => estadoDe(p));
  const contar = (e) => estados.filter((x) => x === e).length;
  return {
    titulos: catalogo.length,
    ejemplares: catalogo.reduce((s, l) => s + l.total, 0),
    disponibles: catalogo.reduce((s, l) => s + l.disponibles, 0),
    prestados: contar('Prestado'),
    atrasados: contar('Atrasado'),
    devueltos: contar('Devuelto'),
  };
}
module.exports = { resumen };
