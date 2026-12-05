const $ = (s) => document.querySelector(s);
let token = null;
let yo = null;

const avisar = (texto) => { $('#mensaje').textContent = texto; };

async function api(ruta, metodo = 'GET', cuerpo) {
  const res = await fetch(`/api/${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  const datos = await res.json();
  if (!res.ok) {
    if (res.status === 401 && token) mostrarLogin();
    avisar(datos.error);
    throw new Error(datos.error);
  }
  return datos;
}

// Se usa textContent para evitar inyección de HTML.
function tabla(selector, titulos, filas) {
  const t = $(selector);
  t.replaceChildren();
  [titulos, ...filas].forEach((fila, i) => {
    const tr = t.insertRow();
    fila.forEach((valor) => {
      const celda = tr.appendChild(document.createElement(i ? 'td' : 'th'));
      celda.append(valor ?? '');
    });
  });
}

function boton(texto, accion) {
  const b = document.createElement('button');
  b.textContent = texto;
  b.onclick = async () => {
    await accion();
    avisar('Operación realizada correctamente');
    await refrescar();
  };
  return b;
}

const esAdmin = () => yo.rol === 'Administrador';

async function cargarLibros() {
  const libros = await api(`libros?q=${encodeURIComponent($('#buscar').value)}`);
  tabla('#libros', ['Título', 'Autor', 'Categoría', 'Disponibles', ''], libros.map((l) => [
    l.titulo, l.autor, l.categoria, `${l.disponibles} de ${l.total}`,
    esAdmin()
      ? boton('Eliminar', () => api(`libros/${l.id}`, 'DELETE'))
      : boton('Solicitar', () => api(`libros/${l.id}/prestamo`, 'POST')),
  ]));
  if (!libros.length) avisar('No se encontraron resultados');
}

async function refrescar() {
  await cargarLibros();
  const prestamos = await api('prestamos');
  tabla('#prestamos', ['Libro', 'Usuario', 'Fecha límite', 'Estado', ''], prestamos.map((p) => [
    p.titulo, p.usuario_nombre, new Date(p.fecha_limite).toLocaleDateString('es-BO'), p.estado,
    p.estado === 'Devuelto' ? '' : boton('Devolver', () => api(`prestamos/${p.id}/devolucion`, 'POST')),
  ]));
  if (!esAdmin()) return;
  const r = await api('reportes');
  $('#reporte').textContent = Object.entries(r).map(([k, v]) => `${k}: ${v}`).join(' | ');
  const usuarios = await api('usuarios');
  tabla('#usuarios', ['Nombre', 'Usuario', 'Rol', ''], usuarios.map((u) => [
    u.nombre, u.usuario, u.rol, u.id === yo.id ? '' : boton('Eliminar', () => api(`usuarios/${u.id}`, 'DELETE')),
  ]));
}

function mostrarLogin() {
  token = yo = null;
  $('#login').hidden = false;
  $('#panel').hidden = $('#salir').hidden = true;
  $('#quien').textContent = '';
}

function alEnviar(selector, accion) {
  $(selector).onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    await accion(Object.fromEntries(new FormData(form)));
    form.reset();
  };
}

alEnviar('#login', async (datos) => {
  const r = await api('login', 'POST', datos);
  ({ token, usuario: yo } = r);
  avisar('');
  $('#login').hidden = true;
  $('#panel').hidden = $('#salir').hidden = false;
  $('#admin').hidden = !esAdmin();
  $('#quien').textContent = `${yo.nombre} (${yo.rol})`;
  await refrescar();
});
alEnviar('#nuevoLibro', async (d) => { await api('libros', 'POST', d); avisar('Libro registrado'); await refrescar(); });
alEnviar('#nuevoUsuario', async (d) => { await api('usuarios', 'POST', d); avisar('Usuario registrado'); await refrescar(); });
$('#buscar').oninput = () => { avisar(''); cargarLibros(); };
$('#salir').onclick = async () => { await api('logout', 'POST'); mostrarLogin(); };
