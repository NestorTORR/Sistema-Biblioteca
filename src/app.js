const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const auth = require('./services/AuthService');
const { ErrorApp } = require('./errores');
const rutas = [...require('./controllers/UsuarioController'), ...require('./controllers/AdminController')];

const ESTATICOS = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/estilos.css': ['estilos.css', 'text/css'],
};

function responder(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(datos));
}

async function leerJson(req) {
  let texto = '';
  for await (const parte of req) {
    texto += parte;
    if (texto.length > 10000) throw new ErrorApp(413, 'Solicitud demasiado grande');
  }
  try {
    const datos = JSON.parse(texto || '{}');
    if (datos && typeof datos === 'object') return datos;
  } catch { /* se informa abajo */ }
  throw new ErrorApp(400, 'JSON no válido');
}

async function manejar(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && Object.hasOwn(ESTATICOS, url.pathname)) {
      const [archivo, tipo] = ESTATICOS[url.pathname];
      res.writeHead(200, { 'Content-Type': `${tipo}; charset=utf-8` });
      return res.end(fs.readFileSync(path.join(__dirname, '../public', archivo)));
    }
    for (const [metodo, patron, permiso, accion] of rutas) {
      const m = req.method === metodo && url.pathname.match(patron);
      if (!m) continue;
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      let usuario = null;
      if (permiso) {
        usuario = auth.validarSesion(token);
        if (!usuario.permisos.includes(permiso)) throw new ErrorApp(403, 'Acceso denegado');
      }
      const body = ['POST', 'PUT'].includes(metodo) ? await leerJson(req) : {};
      return responder(res, 200, accion({ body, token, usuario, id: Number(m[1]), query: url.searchParams }));
    }
    throw new ErrorApp(404, 'Ruta no encontrada');
  } catch (error) {
    if (!error.estado) console.error(new Date().toISOString(), error); // RNF-D2
    responder(res, error.estado || 500, { error: error.estado ? error.message : 'Error interno' });
  }
}

module.exports = () => http.createServer(manejar);
