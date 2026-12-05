process.env.DB_PATH = ':memory:';
const crearServidor = require('../src/app');
require('../src/db/semilla')();

async function iniciar() {
  const servidor = crearServidor();
  await new Promise((ok) => servidor.listen(0, ok));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  const pedir = async (ruta, { metodo = 'GET', token, cuerpo } = {}) => {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: cuerpo && JSON.stringify(cuerpo),
    });
    return { estado: res.status, datos: await res.json() };
  };
  const entrar = async (usuario, password) =>
    (await pedir('/api/login', { metodo: 'POST', cuerpo: { usuario, password } })).datos.token;
  return { servidor, pedir, entrar };
}
module.exports = iniciar;
