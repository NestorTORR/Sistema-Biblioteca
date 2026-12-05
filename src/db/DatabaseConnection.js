// Patrón Singleton: una sola conexión para todos los repositorios.
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

class DatabaseConnection {
  static #instancia = null;

  static getInstance() {
    if (!DatabaseConnection.#instancia) {
      const ruta = process.env.DB_PATH || path.join(__dirname, '../../data/biblioteca.db');
      if (ruta !== ':memory:') fs.mkdirSync(path.dirname(ruta), { recursive: true });
      const db = new DatabaseSync(ruta);
      db.exec(`
        PRAGMA foreign_keys = ON;
        CREATE TABLE IF NOT EXISTS usuarios(
          id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, usuario TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          rol TEXT NOT NULL CHECK(rol IN ('Administrador','Docente','Estudiante')));
        CREATE TABLE IF NOT EXISTS libros(
          id INTEGER PRIMARY KEY, titulo TEXT NOT NULL, autor TEXT NOT NULL,
          categoria TEXT NOT NULL, isbn TEXT NOT NULL UNIQUE);
        CREATE TABLE IF NOT EXISTS ejemplares(
          id INTEGER PRIMARY KEY,
          libro_id INTEGER NOT NULL REFERENCES libros(id) ON DELETE CASCADE,
          estado TEXT NOT NULL DEFAULT 'Disponible');
        CREATE TABLE IF NOT EXISTS prestamos(
          id INTEGER PRIMARY KEY,
          usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
          ejemplar_id INTEGER NOT NULL REFERENCES ejemplares(id),
          fecha_prestamo TEXT NOT NULL, fecha_limite TEXT NOT NULL, fecha_devolucion TEXT);
      `);
      DatabaseConnection.#instancia = db;
    }
    return DatabaseConnection.#instancia;
  }
}
module.exports = DatabaseConnection;
