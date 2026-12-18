const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
let token = null;
let yo = null;
let libros = [];
let prestamos = [];
let categoria = 'Todas';
let estado = 'Todos';
let temporizador;

const esAdmin = () => yo.rol === 'Administrador';

function avisar(texto, error = false) {
  const m = $('#mensaje');
  m.textContent = texto;
  m.className = error ? 'visible error' : 'visible';
  clearTimeout(temporizador);
  temporizador = setTimeout(() => { m.className = ''; }, 3500);
}

async function api(ruta, metodo = 'GET', cuerpo) {
  const res = await fetch(`/api/${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  const datos = await res.json();
  if (!res.ok) {
    if (res.status === 401 && token) mostrarLogin();
    avisar(datos.error, true);
    throw new Error(datos.error);
  }
  return datos;
}

// Crea elementos sin innerHTML para evitar inyección de HTML.
function el(etiqueta, clase, ...hijos) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  nodo.append(...hijos);
  return nodo;
}

// Con "confirmar", el botón pide un segundo clic antes de actuar.
function boton(texto, accion, { clase = '', confirmar = false, exito = 'Listo' } = {}) {
  const b = el('button', clase, texto);
  let armado = false;
  b.onclick = async () => {
    if (confirmar && !armado) {
      armado = true;
      b.textContent = '¿Confirmar?';
      setTimeout(() => { armado = false; b.textContent = texto; }, 3000);
      return;
    }
    b.disabled = true;
    try {
      await accion();
      avisar(exito);
      await refrescar();
    } finally {
      b.disabled = false;
    }
  };
  return b;
}

function chips(selector, opciones, activa, alElegir) {
  $(selector).replaceChildren(...opciones.map((o) => {
    const b = el('button', o === activa ? 'activo' : '', o);
    b.onclick = () => alElegir(o);
    return b;
  }));
}

const vacio = (texto) => el('p', 'vacio', texto);
const tono = (texto) => [...texto].reduce((s, c) => s + c.charCodeAt(0) * 7, 0) % 360;

function pintarLibros() {
  const categorias = ['Todas', ...new Set(libros.map((l) => l.categoria))];
  if (!categorias.includes(categoria)) categoria = 'Todas';
  chips('#filtros', categorias, categoria, (c) => { categoria = c; pintarLibros(); });

  const q = $('#buscar').value.trim().toLowerCase();
  const visibles = libros.filter((l) =>
    (categoria === 'Todas' || l.categoria === categoria) &&
    `${l.titulo} ${l.autor} ${l.categoria}`.toLowerCase().includes(q));

  $('#libros').replaceChildren(...visibles.map((l) => {
    const tapa = el('div', 'tapa', el('strong', '', l.titulo), el('span', '', l.autor));
    tapa.style.setProperty('--tono', tono(l.titulo));
    const accion = esAdmin()
      ? boton('Eliminar', () => api(`libros/${l.id}`, 'DELETE'), { clase: 'peligro', confirmar: true, exito: 'Libro eliminado' })
      : boton(l.disponibles ? 'Solicitar' : 'Agotado', () => api(`libros/${l.id}/prestamo`, 'POST'),
        { clase: 'principal', exito: `Préstamo registrado: ${l.titulo}` });
    if (!esAdmin() && !l.disponibles) accion.disabled = true;
    return el('article', 'libro', tapa,
      el('p', 'categoria', l.categoria),
      el('p', l.disponibles ? 'stock' : 'stock cero', `${l.disponibles} de ${l.total} disponibles`),
      accion);
  }));
  if (!visibles.length) $('#libros').append(vacio('No se encontraron resultados. Prueba con otra palabra o categoría.'));
}

function plazo(p) {
  if (p.estado === 'Devuelto') return `Devuelto el ${new Date(p.fecha_devolucion).toLocaleDateString('es-BO')}`;
  const dias = Math.ceil((new Date(p.fecha_limite) - Date.now()) / 86400000);
  if (p.estado === 'Atrasado') return `Venció el ${new Date(p.fecha_limite).toLocaleDateString('es-BO')}`;
  return `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`;
}

function pintarPrestamos() {
  chips('#estados', ['Todos', 'Prestado', 'Atrasado', 'Devuelto'], estado, (e) => { estado = e; pintarPrestamos(); });
  $('#contador').textContent = prestamos.filter((p) => p.estado !== 'Devuelto').length || '';
  const visibles = prestamos.filter((p) => estado === 'Todos' || p.estado === estado);
  $('#prestamos').replaceChildren(...visibles.map((p) => el('div', 'fila',
    el('div', 'datos', el('strong', '', p.titulo), el('span', '', esAdmin() ? `${p.usuario_nombre} · ${plazo(p)}` : plazo(p))),
    el('span', `sello ${p.estado}`, p.estado),
    p.estado === 'Devuelto' ? el('span') : boton('Devolver', () => api(`prestamos/${p.id}/devolucion`, 'POST'), { exito: 'Devolución registrada' }),
  )));
  if (!visibles.length) $('#prestamos').append(vacio('No hay préstamos en esta lista.'));
}

async function pintarAdmin() {
  const [r, usuarios] = await Promise.all([api('reportes'), api('usuarios')]);
  const nombres = { titulos: 'Títulos', ejemplares: 'Ejemplares', disponibles: 'Disponibles', prestados: 'Prestados', atrasados: 'Atrasados', devueltos: 'Devueltos' };
  $('#reporte').replaceChildren(...Object.entries(r).map(([k, v]) => el('div', '', el('strong', '', String(v)), el('span', '', nombres[k]))));
  $('#usuarios').replaceChildren(...usuarios.map((u) => el('div', 'fila',
    el('div', 'datos', el('strong', '', u.nombre), el('span', '', u.usuario)),
    el('span', 'sello', u.rol),
    u.id === yo.id ? el('span') : boton('Eliminar', () => api(`usuarios/${u.id}`, 'DELETE'), { clase: 'peligro', confirmar: true, exito: 'Usuario eliminado' }),
  )));
}

async function refrescar() {
  [libros, prestamos] = await Promise.all([api('libros'), api('prestamos')]);
  pintarLibros();
  pintarPrestamos();
  if (esAdmin()) await pintarAdmin();
}

function ver(id) {
  $$('.vista').forEach((v) => { v.hidden = v.id !== id; });
  $$('nav button').forEach((b) => b.classList.toggle('activo', b.dataset.vista === id));
}

function mostrarLogin() {
  token = yo = null;
  $('#acceso').hidden = false;
  $('#panel').hidden = true;
}

function alEnviar(selector, accion) {
  $(selector).onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const b = form.querySelector('button');
    b.disabled = true;
    try {
      await accion(Object.fromEntries(new FormData(form)));
      form.reset();
    } finally {
      b.disabled = false;
    }
  };
}

alEnviar('#login', async (datos) => {
  ({ token, usuario: yo } = await api('login', 'POST', datos));
  categoria = 'Todas';
  estado = 'Todos';
  $('#buscar').value = '';
  $$('.solo-admin').forEach((n) => { n.hidden = !esAdmin(); });
  $('#quien').textContent = `${yo.nombre} · ${yo.rol}`;
  await refrescar();
  ver('catalogo');
  $('#acceso').hidden = true;
  $('#panel').hidden = false;
  avisar(`Hola, ${yo.nombre}`);
});
alEnviar('#nuevoLibro', async (d) => { await api('libros', 'POST', d); avisar('Libro registrado'); await refrescar(); });
alEnviar('#nuevoUsuario', async (d) => { await api('usuarios', 'POST', d); avisar('Usuario registrado'); await refrescar(); });

$$('nav button').forEach((b) => { b.onclick = () => ver(b.dataset.vista); });
$('#buscar').oninput = pintarLibros;
$('#verClave').onchange = (e) => { $('#login [name=password]').type = e.target.checked ? 'text' : 'password'; };
$('#login').onreset = () => { $('#login [name=password]').type = 'password'; };
$('#salir').onclick = async () => { await api('logout', 'POST'); mostrarLogin(); };
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && yo && !/INPUT|SELECT/.test(document.activeElement.tagName)) {
    e.preventDefault();
    ver('catalogo');
    $('#buscar').focus();
  }
});
