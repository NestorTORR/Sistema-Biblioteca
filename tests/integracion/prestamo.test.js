process.env.DB_PATH = ':memory:';
const { test, before } = require('node:test');
const assert = require('node:assert');
const catalogo = require('../../src/services/CatalogoService');
const prestamos = require('../../src/services/PrestamoService');
const auth = require('../../src/services/AuthService');

let usuario;
before(() => {
  require('../../src/db/semilla')();
  usuario = auth.iniciarSesion({ usuario: 'estudiante', password: 'Estudiante123*' }).usuario;
});
const libro = () => catalogo.buscar('Fundamentos')[0];

test('PI-01: solicitar un préstamo descuenta el ejemplar disponible', () => {
  prestamos.solicitar(usuario, libro().id);
  assert.strictEqual(libro().disponibles, 0);
  assert.throws(() => prestamos.solicitar(usuario, libro().id), /no disponible/);
});

test('PI-02: devolver el libro lo deja disponible otra vez', () => {
  prestamos.devolver(usuario, prestamos.listar(usuario)[0].id);
  assert.strictEqual(libro().disponibles, 1);
});
