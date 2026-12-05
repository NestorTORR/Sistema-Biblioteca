const usuarios = require('../repositories/UsuarioRepository');
const prestamos = require('../repositories/PrestamoRepository');
const UsuarioFactory = require('../models/UsuarioFactory');
const { cifrar } = require('./AuthService');
const { ErrorApp, requerir } = require('../errores');

function registrar(datos) {
  requerir(datos, ['nombre', 'usuario', 'password', 'rol']);
  UsuarioFactory.crear(datos); // valida el rol
  if (datos.password.length < 8) throw new ErrorApp(400, 'La contraseña debe tener al menos 8 caracteres');
  if (usuarios.buscarPorUsuario(datos.usuario)) throw new ErrorApp(409, 'El usuario ya existe');
  return { id: usuarios.crear({ ...datos, hash: cifrar(datos.password) }) };
}

function editar(id, datos) {
  requerir(datos, ['nombre', 'rol']);
  UsuarioFactory.crear(datos);
  if (!usuarios.buscarPorId(id)) throw new ErrorApp(404, 'Usuario no encontrado');
  usuarios.actualizar(id, datos);
  return { id };
}

function eliminar(id, actualId) {
  if (id === actualId) throw new ErrorApp(409, 'No puedes eliminar tu propia cuenta');
  if (!usuarios.buscarPorId(id)) throw new ErrorApp(404, 'Usuario no encontrado');
  if (prestamos.tieneHistorialUsuario(id)) throw new ErrorApp(409, 'El usuario tiene préstamos registrados');
  usuarios.eliminar(id);
  return { id };
}

module.exports = { registrar, editar, eliminar, listar: usuarios.listar };
