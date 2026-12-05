class ErrorApp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

function requerir(datos, campos) {
  for (const campo of campos) {
    if (typeof datos[campo] !== 'string' || !datos[campo].trim()) {
      throw new ErrorApp(400, `El campo "${campo}" es obligatorio`);
    }
  }
}
module.exports = { ErrorApp, requerir };
