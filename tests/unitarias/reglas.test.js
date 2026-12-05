const { test } = require('node:test');
const assert = require('node:assert');
const UsuarioFactory = require('../../src/models/UsuarioFactory');
const { estadoDe } = require('../../src/services/PrestamoService');

test('PU-01: un estudiante no puede gestionar libros', () => {
  const u = UsuarioFactory.crear({ rol: 'Estudiante' });
  assert.ok(!u.permisos.includes('libros:gestionar'));
});

test('PU-02: un préstamo vencido sin devolver está Atrasado', () => {
  const p = { fecha_limite: '2026-01-10T00:00:00Z', fecha_devolucion: null };
  assert.strictEqual(estadoDe(p, new Date('2026-01-11T00:00:00Z')), 'Atrasado');
});
