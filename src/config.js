// Configuración por defecto del curso. Todo esto se puede editar desde la interfaz,
// se guarda en localStorage y se puede exportar/importar como JSON (un fichero por curso).

// Logo predeterminado (public/logo.webp), respetando la ruta base de GitHub Pages
export const DEFAULT_LOGO = `${import.meta.env.BASE_URL}logo.webp`;

export const STORAGE_KEY = 'tribu-calendario-config';

export const defaultConfig = () => ({
  title: 'Calendario de clases 26/27',
  // Primer mes que aparece (YYYY-MM) y número de meses
  startMonth: '2026-12',
  monthCount: 7,
  // Las clases se circulan solo entre estas dos fechas (incluidas)
  classesFrom: '2026-12-01',
  classesTo: '2027-06-25',
  // Logo personalizado en dataURL (se sube desde la interfaz). Vacío = logo predeterminado
  logo: '',
  // Cada día de la semana (0 domingo ... 6 sábado) tiene su grupo y su color
  groups: [
    { weekday: 1, label: 'Grupo del lunes', color: '#1E9BF0', active: true },
    { weekday: 2, label: 'Grupo del martes', color: '#F2506E', active: true },
    { weekday: 3, label: 'Grupo del miércoles', color: '#3BBF3B', active: true },
    { weekday: 4, label: 'Grupo del jueves', color: '#F0BC00', active: true },
    { weekday: 5, label: 'Grupo del viernes', color: '#9B59D0', active: false },
    { weekday: 6, label: 'Grupo del sábado', color: '#FF8A1F', active: false },
    { weekday: 0, label: 'Grupo del domingo', color: '#16A2A2', active: false },
  ],
  // Días sin clase (festivos, vacaciones...). BORRADOR: revisar con el calendario local.
  // Días especiales: un color arbitrario en un día concreto. Prevalece sobre el resto de marcas.
  customDays: [],
  noClassDays: [
    '2026-12-08',
    ...isoRange('2026-12-23', '2027-01-06'),
    ...isoRange('2027-03-15', '2027-03-19'), // Fallas / San José
    ...isoRange('2027-03-25', '2027-04-05'), // Semana Santa y Pascua
  ],
});

export function isoRange(from, to) {
  const out = [];
  const d = parseIso(from);
  const end = parseIso(to);
  while (d <= end) {
    out.push(toIso(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function parseIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d || 1);
}

export function toIso(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function loadConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) return { ...defaultConfig(), ...saved };
  } catch (e) { /* configuración corrupta: usamos la de por defecto */ }
  return defaultConfig();
}

export function saveConfig(config) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
