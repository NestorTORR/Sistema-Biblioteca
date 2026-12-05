# Gestión de Biblioteca

Sistema web en capas: presentación (`public/`), controladores, servicios, repositorios y base de datos SQLite.

## Requisitos
Node.js 22.13 o superior. No usa librerías externas (no hace falta `npm install`).

## Ejecutar
    npm start        # http://localhost:3000
    npm test         # pruebas unitarias, de integración, de sistema y de seguridad

## Desplegar con Docker
    docker compose up -d --build

## Cuentas de demostración
| Usuario | Contraseña | Rol |
|---|---|---|
| admin | Admin123* | Administrador |
| estudiante | Estudiante123* | Estudiante |
| docente | Docente123* | Docente |

Son solo para demostración. Si publicas en internet, define `ADMIN_PASSWORD` antes del primer arranque
y cambia o elimina las otras cuentas.

## Alcance
- Préstamo de 14 días (valor asumido: el documento no define el plazo).
- Las sesiones se guardan en memoria: al reiniciar hay que volver a ingresar.
- La edición de libros y usuarios está en la API (PUT), aún sin pantalla.
- No incluye exportación de reportes ni correo.
