const db = () => require('../db/DatabaseConnection').getInstance();

module.exports = {
  buscarPorUsuario: (usuario) => db().prepare('SELECT * FROM usuarios WHERE usuario = ?').get(usuario),
  buscarPorId: (id) => db().prepare('SELECT * FROM usuarios WHERE id = ?').get(id),
  listar: () => db().prepare('SELECT id, nombre, usuario, rol FROM usuarios ORDER BY nombre').all(),
  crear: ({ nombre, usuario, hash, rol }) =>
    Number(db().prepare('INSERT INTO usuarios(nombre, usuario, password_hash, rol) VALUES (?,?,?,?)')
      .run(nombre, usuario, hash, rol).lastInsertRowid),
  actualizar: (id, { nombre, rol }) =>
    db().prepare('UPDATE usuarios SET nombre = ?, rol = ? WHERE id = ?').run(nombre, rol, id),
  eliminar: (id) => db().prepare('DELETE FROM usuarios WHERE id = ?').run(id),
};
