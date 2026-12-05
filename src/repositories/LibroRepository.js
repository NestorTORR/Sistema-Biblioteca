const db = () => require('../db/DatabaseConnection').getInstance();

const CONSULTA = `
  SELECT l.*, COUNT(e.id) AS total,
         COALESCE(SUM(e.estado = 'Disponible'), 0) AS disponibles
  FROM libros l LEFT JOIN ejemplares e ON e.libro_id = l.id`;

module.exports = {
  buscar: (texto = '') => {
    const t = `%${texto}%`;
    return db().prepare(`${CONSULTA} WHERE l.titulo LIKE ? OR l.autor LIKE ? OR l.categoria LIKE ?
      GROUP BY l.id ORDER BY l.titulo`).all(t, t, t);
  },
  buscarPorId: (id) => db().prepare('SELECT * FROM libros WHERE id = ?').get(id),
  buscarPorIsbn: (isbn) => db().prepare('SELECT * FROM libros WHERE isbn = ?').get(isbn),
  crear: ({ titulo, autor, categoria, isbn }) =>
    Number(db().prepare('INSERT INTO libros(titulo, autor, categoria, isbn) VALUES (?,?,?,?)')
      .run(titulo, autor, categoria, isbn).lastInsertRowid),
  actualizar: (id, { titulo, autor, categoria, isbn }) =>
    db().prepare('UPDATE libros SET titulo=?, autor=?, categoria=?, isbn=? WHERE id=?')
      .run(titulo, autor, categoria, isbn, id),
  eliminar: (id) => db().prepare('DELETE FROM libros WHERE id = ?').run(id),
};
