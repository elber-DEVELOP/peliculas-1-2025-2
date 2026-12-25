const sections = {
  medias: {
    label: 'Películas y series',
    shortLabel: 'Películas',
    endpoint: '/api/medias',
    icon: '▣',
    fields: [
      { name: 'titulo', label: 'Título', required: true, full: true },
      { name: 'serial', label: 'Código serial', required: true },
      { name: 'anio_estreno', label: 'Año de estreno', type: 'number', required: true, min: 1888, max: new Date().getFullYear() + 10 },
      { name: 'genero_id', label: 'Género', relation: 'generos', required: true },
      { name: 'director_id', label: 'Director', relation: 'directores', required: true },
      { name: 'productora_id', label: 'Productora', relation: 'productoras', required: true },
      { name: 'tipo_id', label: 'Tipo', relation: 'tipos', required: true },
      { name: 'url', label: 'URL de referencia', required: true, full: true },
      { name: 'imagen', label: 'URL de la imagen', type: 'url', full: true },
      { name: 'sinopsis', label: 'Sinopsis', type: 'textarea', full: true }
    ],
    columns: [
      { label: 'TÍTULO', render: (item) => `<div class="movie-cell"><div class="poster">${item.imagen ? `<img src="${escapeHtml(item.imagen)}" alt="" loading="lazy">` : '✦'}</div><div><span class="movie-title">${escapeHtml(item.titulo)}</span><span class="movie-serial">${escapeHtml(item.serial)}</span></div></div>` },
      { label: 'GÉNERO', value: (item) => relationName(item.genero_id) },
      { label: 'DIRECTOR', value: (item) => relationName(item.director_id) },
      { label: 'AÑO', value: (item) => item.anio_estreno },
      { label: 'TIPO', value: (item) => relationName(item.tipo_id) }
    ]
  },
  generos: {
    label: 'Géneros', shortLabel: 'Géneros', endpoint: '/api/generos', icon: '✦',
    fields: [
      { name: 'nombre', label: 'Nombre del género', required: true, full: true },
      { name: 'estado', label: 'Estado', type: 'status' },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', full: true }
    ],
    columns: [
      { label: 'NOMBRE', value: (item) => item.nombre },
      { label: 'DESCRIPCIÓN', value: (item) => item.descripcion || '—' },
      { label: 'ESTADO', type: 'status' }
    ]
  },
  directores: {
    label: 'Directores', shortLabel: 'Directores', endpoint: '/api/directores', icon: '◉',
    fields: [
      { name: 'nombres', label: 'Nombre completo', required: true, full: true },
      { name: 'estado', label: 'Estado', type: 'status' }
    ],
    columns: [
      { label: 'NOMBRE', value: (item) => item.nombres },
      { label: 'ESTADO', type: 'status' }
    ]
  },
  productoras: {
    label: 'Productoras', shortLabel: 'Productoras', endpoint: '/api/productoras', icon: '▤',
    fields: [
      { name: 'nombre', label: 'Nombre de la productora', required: true, full: true },
      { name: 'estado', label: 'Estado', type: 'status' },
      { name: 'slogan', label: 'Eslogan' },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', full: true }
    ],
    columns: [
      { label: 'NOMBRE', value: (item) => item.nombre },
      { label: 'ESLOGAN', value: (item) => item.slogan || '—' },
      { label: 'ESTADO', type: 'status' }
    ]
  },
  tipos: {
    label: 'Tipos de contenido', shortLabel: 'Tipos', endpoint: '/api/tipos', icon: '▧',
    fields: [
      { name: 'nombre', label: 'Tipo de contenido', required: true, full: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', full: true }
    ],
    columns: [
      { label: 'NOMBRE', value: (item) => item.nombre },
      { label: 'DESCRIPCIÓN', value: (item) => item.descripcion || '—' }
    ]
  }
};

const records = Object.fromEntries(Object.keys(sections).map((key) => [key, []]));
const loadErrors = {};
let activeSection = 'medias';
let toastTimer;

const elements = {
  navigation: document.querySelector('#navigation'),
  pageTitle: document.querySelector('#page-title'),
  sectionTitle: document.querySelector('#section-title'),
  tableHead: document.querySelector('#table-head'),
  tableBody: document.querySelector('#table-body'),
  search: document.querySelector('#search'),
  resultCount: document.querySelector('#result-count'),
  emptyState: document.querySelector('#empty-state'),
  loadError: document.querySelector('#load-error'),
  dialog: document.querySelector('#record-dialog'),
  form: document.querySelector('#record-form'),
  formFields: document.querySelector('#form-fields'),
  dialogTitle: document.querySelector('#dialog-title'),
  dialogEyebrow: document.querySelector('#dialog-eyebrow'),
  saveButton: document.querySelector('#save-record'),
  toast: document.querySelector('#toast')
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function relationName(value) {
  if (!value) return '—';
  return value.nombre || value.nombres || '—';
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudo completar la solicitud.');
  return data;
}

function notify(message, isError = false) {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle('error', isError);
  elements.toast.classList.add('visible');
  toastTimer = setTimeout(() => elements.toast.classList.remove('visible'), 3200);
}

function renderNavigation() {
  elements.navigation.innerHTML = Object.entries(sections).map(([key, section]) => `
    <button class="nav-item${key === activeSection ? ' active' : ''}" type="button" data-section="${key}">
      <span class="nav-icon" aria-hidden="true">${section.icon}</span>
      <span>${escapeHtml(section.shortLabel)}</span>
      <span class="nav-count">${records[key].length}</span>
    </button>
  `).join('');
}

function renderStats() {
  document.querySelector('#stat-medias').textContent = records.medias.length;
  document.querySelector('#stat-generos').textContent = records.generos.length;
  document.querySelector('#stat-directores').textContent = records.directores.length;
  document.querySelector('#stat-productoras').textContent = records.productoras.length;
  renderNavigation();
}

function statusMarkup(status) {
  const inactive = status === 'Inactivo';
  return `<span class="status-pill${inactive ? ' inactive' : ''}">${inactive ? 'Inactivo' : 'Activo'}</span>`;
}

function renderTable() {
  const section = sections[activeSection];
  const query = elements.search.value.trim().toLocaleLowerCase('es');
  const filtered = records[activeSection].filter((record) =>
    JSON.stringify(record).toLocaleLowerCase('es').includes(query)
  );

  elements.pageTitle.textContent = section.label;
  elements.sectionTitle.textContent = activeSection === 'medias' ? 'Catálogo' : section.label;
  elements.tableHead.innerHTML = `<tr>${section.columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('')}<th><span class="sr-only">ACCIONES</span></th></tr>`;
  elements.tableBody.innerHTML = filtered.map((record) => {
    const cells = section.columns.map((column) => {
      if (column.render) return `<td>${column.render(record)}</td>`;
      if (column.type === 'status') return `<td>${statusMarkup(record.estado)}</td>`;
      return `<td>${escapeHtml(column.value(record) ?? '—')}</td>`;
    }).join('');
    return `<tr>${cells}<td><div class="actions">
      <button class="action-button" type="button" data-action="edit" data-id="${escapeHtml(record._id)}" aria-label="Editar">✎</button>
      <button class="action-button delete" type="button" data-action="delete" data-id="${escapeHtml(record._id)}" aria-label="Eliminar">⌫</button>
    </div></td></tr>`;
  }).join('');

  elements.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'registro' : 'registros'}`;
  elements.emptyState.hidden = filtered.length !== 0 || Boolean(loadErrors[activeSection]);
  elements.loadError.hidden = !loadErrors[activeSection];
  elements.loadError.textContent = loadErrors[activeSection] || '';
}

async function loadAll() {
  const results = await Promise.allSettled(Object.entries(sections).map(async ([key, section]) => {
    const data = await request(section.endpoint);
    if (!Array.isArray(data)) throw new Error('La respuesta de la API no tiene el formato esperado.');
    records[key] = data;
    delete loadErrors[key];
  }));
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      const key = Object.keys(sections)[index];
      records[key] = [];
      loadErrors[key] = result.reason.message;
    }
  });
  renderStats();
  renderTable();
  if (loadErrors[activeSection]) notify(loadErrors[activeSection], true);
}

function recordValue(record, name) {
  const value = record[name];
  if (value && typeof value === 'object') return value._id || '';
  return value ?? '';
}

function makeField(field, record) {
  const value = recordValue(record, field.name);
  const required = field.required ? ' required' : '';
  const label = `<label for="field-${escapeHtml(field.name)}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>`;
  let control;

  if (field.relation) {
    const section = sections[field.relation];
    control = `<select id="field-${escapeHtml(field.name)}" name="${escapeHtml(field.name)}"${required}>
      <option value="">Selecciona ${escapeHtml(section.shortLabel.toLocaleLowerCase('es'))}</option>
      ${records[field.relation].map((item) => {
        const selected = String(item._id) === String(value) ? ' selected' : '';
        return `<option value="${escapeHtml(item._id)}"${selected}>${escapeHtml(relationName(item))}</option>`;
      }).join('')}
    </select>`;
  } else if (field.type === 'status') {
    control = `<select id="field-${escapeHtml(field.name)}" name="${escapeHtml(field.name)}">
      <option value="Activo"${value !== 'Inactivo' ? ' selected' : ''}>Activo</option>
      <option value="Inactivo"${value === 'Inactivo' ? ' selected' : ''}>Inactivo</option>
    </select>`;
  } else if (field.type === 'textarea') {
    control = `<textarea id="field-${escapeHtml(field.name)}" name="${escapeHtml(field.name)}" placeholder="${escapeHtml(field.label)}">${escapeHtml(value)}</textarea>`;
  } else {
    const min = field.min ? ` min="${field.min}"` : '';
    const max = field.max ? ` max="${field.max}"` : '';
    control = `<input id="field-${escapeHtml(field.name)}" name="${escapeHtml(field.name)}" type="${field.type || 'text'}" value="${escapeHtml(value)}" placeholder="${escapeHtml(field.label)}"${required}${min}${max}>`;
  }

  return `<div class="field${field.full ? ' full' : ''}">${label}${control}</div>`;
}

function openForm(record = null) {
  const section = sections[activeSection];
  elements.form.reset();
  elements.form.dataset.id = record?._id || '';
  elements.dialogTitle.textContent = record ? 'Editar registro' : 'Nuevo registro';
  elements.dialogEyebrow.textContent = section.label.toLocaleUpperCase('es');
  elements.saveButton.textContent = record ? 'Guardar cambios' : 'Guardar registro';
  elements.formFields.innerHTML = section.fields.map((field) => makeField(field, record || {})).join('');
  elements.dialog.showModal();
  elements.formFields.querySelector('input, select, textarea')?.focus();
}

async function saveRecord(event) {
  event.preventDefault();
  const section = sections[activeSection];
  const id = elements.form.dataset.id;
  const payload = Object.fromEntries(new FormData(elements.form).entries());
  for (const [key, value] of Object.entries(payload)) {
    if (typeof value === 'string') payload[key] = value.trim();
  }
  if (payload.anio_estreno) payload.anio_estreno = Number(payload.anio_estreno);

  elements.saveButton.disabled = true;
  elements.saveButton.textContent = 'Guardando…';
  try {
    await request(id ? `${section.endpoint}/${encodeURIComponent(id)}` : section.endpoint, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });
    elements.dialog.close();
    notify(id ? 'Cambios guardados.' : 'Registro creado.');
    await loadAll();
  } catch (error) {
    notify(error.message, true);
  } finally {
    elements.saveButton.disabled = false;
    elements.saveButton.textContent = id ? 'Guardar cambios' : 'Guardar registro';
  }
}

async function deleteRecord(id) {
  const record = records[activeSection].find((item) => item._id === id);
  const name = record?.titulo || record?.nombre || record?.nombres || 'este registro';
  if (!window.confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) return;
  try {
    await request(`${sections[activeSection].endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    notify('Registro eliminado.');
    await loadAll();
  } catch (error) {
    notify(error.message, true);
  }
}

document.querySelector('#today').textContent = new Intl.DateTimeFormat('es', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
}).format(new Date());
document.querySelector('#add-record').addEventListener('click', () => openForm());
document.querySelector('#empty-add').addEventListener('click', () => openForm());
document.querySelector('#refresh').addEventListener('click', loadAll);
document.querySelector('#cancel-dialog').addEventListener('click', () => elements.dialog.close());
document.querySelector('#close-dialog').addEventListener('click', () => elements.dialog.close());
elements.navigation.addEventListener('click', (event) => {
  const button = event.target.closest('[data-section]');
  if (!button) return;
  activeSection = button.dataset.section;
  elements.search.value = '';
  renderNavigation();
  renderTable();
});
elements.search.addEventListener('input', renderTable);
elements.tableBody.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const record = records[activeSection].find((item) => item._id === button.dataset.id);
  if (!record) return;
  if (button.dataset.action === 'edit') openForm(record);
  if (button.dataset.action === 'delete') deleteRecord(record._id);
});
elements.form.addEventListener('submit', saveRecord);
renderNavigation();
loadAll();
