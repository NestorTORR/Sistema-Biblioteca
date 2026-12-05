const crypto = require('node:crypto');
const usuarios = require('../repositories/UsuarioRepository');
const UsuarioFactory = require('../models/UsuarioFactory');
const { ErrorApp, requerir } = require('../errores');

const INACTIVIDAD_MS = 20 * 60 * 1000; // RNF-S3
const sesiones = new Map();

function cifrar(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  return `${sal}:${crypto.scryptSync(password, sal, 32).toString('hex')}`;
}

function verificar(password, guardado) {
  const [sal, hash] = guardado.split(':');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), crypto.scryptSync(password, sal, 32));
}

function iniciarSesion(datos, ahora = Date.now()) {
  requerir(datos, ['usuario', 'password']);
  const fila = usuarios.buscarPorUsuario(datos.usuario);
  if (!fila || !verificar(datos.password, fila.password_hash)) {
    throw new ErrorApp(401, 'Usuario o contraseña incorrectos');
  }
  const token = crypto.randomBytes(32).toString('hex');
  sesiones.set(token, { id: fila.id, ultimo: ahora });
  return { token, usuario: UsuarioFactory.crear(fila) };
}

function validarSesion(token, ahora = Date.now()) {
  const sesion = sesiones.get(token);
  const fila = sesion && usuarios.buscarPorId(sesion.id);
  if (!fila || ahora - sesion.ultimo > INACTIVIDAD_MS) {
    sesiones.delete(token);
    throw new ErrorApp(401, 'Sesión no válida o expirada');
  }
  sesion.ultimo = ahora;
  return UsuarioFactory.crear(fila);
}

const cerrarSesion = (token) => sesiones.delete(token);

module.exports = { cifrar, verificar, iniciarSesion, validarSesion, cerrarSesion, INACTIVIDAD_MS };
