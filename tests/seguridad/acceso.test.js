const { test, before, after } = require('node:test');
const assert = require('node:assert');
const iniciar = require('../ayuda');
const auth = require('../../src/services/AuthService');

let app;
before(async () => { app = await iniciar(); });
after(() => app.servidor.close());

test('SEG-01: un estudiante recibe 403 en funciones de administrador', async () => {
  const token = await app.entrar('estudiante', 'Estudiante123*');
  assert.strictEqual((await app.pedir('/api/usuarios', { token })).estado, 403);
});

test('SEG-02: la sesión expira tras 20 minutos de inactividad', () => {
  const { token } = auth.iniciarSesion({ usuario: 'docente', password: 'Docente123*' }, 0);
  assert.throws(() => auth.validarSesion(token, auth.INACTIVIDAD_MS + 1), /expirada/);
});
