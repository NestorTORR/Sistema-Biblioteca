const usuarios = require('../repositories/UsuarioRepository');
const UsuarioService = require('../services/UsuarioService');
const CatalogoService = require('../services/CatalogoService');

// Datos de demostración, solo si la base está vacía.
module.exports = function sembrar() {
  if (usuarios.listar().length) return;
  [
    ['Administrador', 'admin', process.env.ADMIN_PASSWORD || 'Admin123*', 'Administrador'],
    ['Estudiante Demo', 'estudiante', 'Estudiante123*', 'Estudiante'],
    ['Docente Demo', 'docente', 'Docente123*', 'Docente'],
  ].forEach(([nombre, usuario, password, rol]) => UsuarioService.registrar({ nombre, usuario, password, rol }));
  [
    ['Ingeniería de Software', 'Ian Sommerville', 'Software', '9786073206037', 3],
    ['Clean Code', 'Robert C. Martin', 'Programación', '9780132350884', 2],
    ['Fundamentos de Bases de Datos', 'Silberschatz', 'Bases de Datos', '9788448190330', 1],
  ].forEach(([titulo, autor, categoria, isbn, cantidad]) =>
    CatalogoService.registrar({ titulo, autor, categoria, isbn, cantidad }));
};
