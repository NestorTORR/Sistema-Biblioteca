// Fábrica de usuarios: centraliza los permisos de cada rol.
const { ErrorApp } = require('../errores');

const PERMISOS = {
  Estudiante: ['libros:ver', 'prestamos:propios'],
  Docente: ['libros:ver', 'prestamos:propios'],
  Administrador: ['libros:ver', 'libros:gestionar', 'usuarios:gestionar', 'prestamos:todos', 'reportes:ver'],
};

class UsuarioFactory {
  static crear({ id, nombre, usuario, rol }) {
    if (!Object.hasOwn(PERMISOS, rol)) throw new ErrorApp(400, 'Rol no válido');
    return { id, nombre, usuario, rol, permisos: [...PERMISOS[rol]] };
  }
}
module.exports = UsuarioFactory;
