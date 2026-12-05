const db = () => require('../db/DatabaseConnection').getInstance();

const CONSULTA = `
  SELECT p.*, l.titulo, u.nombre AS usuario_nombre
  FROM prestamos p
  JOIN ejemplares e ON e.id = p.ejemplar_id
  JOIN libros l ON l.id = e.libro_id
  JOIN usuarios u ON u.id = p.usuario_id`;

module.exports = {
  crear: ({ usuarioId, ejemplarId, fecha, limite }) =>
    Number(db().prepare('INSERT INTO prestamos(usuario_id, ejemplar_id, fecha_prestamo, fecha_limite) VALUES (?,?,?,?)')
      .run(usuarioId, ejemplarId, fecha, limite).lastInsertRowid),
  buscarPorId: (id) => db().prepare('SELECT * FROM prestamos WHERE id = ?').get(id),
  devolver: (id, fecha) => db().prepare('UPDATE prestamos SET fecha_devolucion = ? WHERE id = ?').run(fecha, id),
  listar: () => db().prepare(`${CONSULTA} ORDER BY p.id DESC`).all(),
  listarDeUsuario: (usuarioId) => db().prepare(`${CONSULTA} WHERE p.usuario_id = ? ORDER BY p.id DESC`).all(usuarioId),
  tieneHistorialUsuario: (id) => !!db().prepare('SELECT 1 FROM prestamos WHERE usuario_id = ?').get(id),
  tieneHistorialLibro: (id) =>
    !!db().prepare('SELECT 1 FROM prestamos p JOIN ejemplares e ON e.id = p.ejemplar_id WHERE e.libro_id = ?').get(id),
};
