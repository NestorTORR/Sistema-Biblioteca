const db = () => require('../db/DatabaseConnection').getInstance();

module.exports = {
  crear: (libroId) => db().prepare('INSERT INTO ejemplares(libro_id) VALUES (?)').run(libroId),
  disponibleDe: (libroId) =>
    db().prepare("SELECT * FROM ejemplares WHERE libro_id = ? AND estado = 'Disponible' LIMIT 1").get(libroId),
  cambiarEstado: (id, estado) => db().prepare('UPDATE ejemplares SET estado = ? WHERE id = ?').run(estado, id),
};
