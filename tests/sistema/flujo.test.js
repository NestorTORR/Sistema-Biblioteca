const { test, before, after } = require('node:test');
const assert = require('node:assert');
const iniciar = require('../ayuda');

let app;
before(async () => { app = await iniciar(); });
after(() => app.servidor.close());

test('PS-01: login, búsqueda, préstamo y devolución de extremo a extremo', async () => {
  const token = await app.entrar('estudiante', 'Estudiante123*');
  const { datos: libros } = await app.pedir('/api/libros?q=Clean', { token });
  const p = await app.pedir(`/api/libros/${libros[0].id}/prestamo`, { metodo: 'POST', token });
  assert.strictEqual(p.estado, 200);
  const d = await app.pedir(`/api/prestamos/${p.datos.id}/devolucion`, { metodo: 'POST', token });
  assert.strictEqual(d.estado, 200);
});

test('PS-02: el administrador registra un libro y no se admite ISBN repetido', async () => {
  const token = await app.entrar('admin', 'Admin123*');
  const cuerpo = { titulo: 'Redes', autor: 'Tanenbaum', categoria: 'Redes', isbn: '111' };
  assert.strictEqual((await app.pedir('/api/libros', { metodo: 'POST', token, cuerpo })).estado, 200);
  assert.strictEqual((await app.pedir('/api/libros', { metodo: 'POST', token, cuerpo })).estado, 409);
});
