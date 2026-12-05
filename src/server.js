const crearServidor = require('./app');
require('./db/semilla')();

const puerto = process.env.PORT || 3000;
crearServidor().listen(puerto, () => console.log(`Biblioteca disponible en http://localhost:${puerto}`));
