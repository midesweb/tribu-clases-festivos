import { LitElement, html, css } from 'lit';
import { domToPng } from 'modern-screenshot';
import '@dile/ui/components/input/input.js';
import '@dile/ui/components/checkbox/checkbox.js';
import '@dile/ui/components/button/button.js';
import '@dile/ui/components/color-picker/color-picker.js';
import '@dile/ui/components/drop-file/drop-file.js';
import '@dile/ui/components/range/range.js';
import '@dile/utils/components/datepicker/date-range-picker.js';
import '@dile/utils/components/datepicker/datepicker.js';
import { valueToDate, formatDate } from '@dile/utils/components/datepicker/index.js';
import '@dile/ui/components/popover/popover.js';
import './tribu-poster.js';
import { loadConfig, saveConfig, defaultConfig, isoRange, parseIso, toIso } from './config.js';

const fmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

export class TribuApp extends LitElement {
  static get properties() {
    return {
      config: { state: true },
      zoom: { state: true },
      range: { state: true },
      customDate: { state: true },
      customColor: { state: true },
      customLabel: { state: true },
    };
  }

  constructor() {
    super();
    this.config = loadConfig();
    this.zoom = 0.6;
    this.range = '';
    this.customDate = '';
    this.customColor = '#9b59d0';
    this.customLabel = '';
  }

  static get styles() {
    return css`
      :host {
        display: grid;
        grid-template-columns: 380px 1fr;
        height: 100vh;
        font-family: system-ui, sans-serif;
        --dile-primary-color: #F0433A;
      }
      aside {
        overflow: auto;
        padding: 18px 20px 40px;
        background: #f6f6f8;
        border-right: 1px solid #ddd;
      }
      main {
        overflow: auto;
        background: #d9dade;
        padding: 24px;
      }
      h2 {
        font-size: 15px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #555;
        margin: 26px 0 10px;
      }
      h2:first-child { margin-top: 0; }
      .row { display: flex; gap: 10px; align-items: flex-end; }
      .row > * { flex: 1; }
      .row > dile-button { flex: none; margin-bottom: 10px; }
      .group {
        display: grid;
        grid-template-columns: auto 1fr 44px;
        gap: 8px;
        align-items: center;
        margin-bottom: 10px;
      }
      .group dile-color-picker { --dile-color-picker-swatch-size: 34px; }
      .group dile-checkbox { --dile-checkbox-size: 30px; }
      /* dile-input y dile-color-picker traen margin-bottom: 10px; dentro de la fila descuadra el centrado vertical */
      .group dile-input,
      .group dile-color-picker { margin-bottom: 0; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .chip {
        background: #fff;
        border: 1px solid #ddd;
        border-radius: 14px;
        padding: 3px 4px 3px 10px;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .chip button {
        border: none; background: none; cursor: pointer; color: #999; font-size: 15px;
      }
      .chip button:hover { color: #F0433A; }
      .chip button.edit {
        color: inherit; font: inherit; padding: 0;
      }
      .chip button.edit:hover { color: #F0433A; text-decoration: underline; }
      dile-popover { --dile-popover-width: 320px; }
      .popover-title { margin: 0 0 10px; font-weight: 600; font-size: 14px; }
      .popover-actions { display: flex; gap: 8px; justify-content: flex-end; }
      .swatch {
        display: inline-block; width: 14px; height: 14px; border-radius: 50%;
        border: 3px solid; box-sizing: border-box;
      }
      .row > dile-color-picker { flex: none; }
      .popover-row { display: flex; gap: 10px; align-items: flex-end; }
      .popover-row > dile-datepicker { flex: 1; }
      .hint { font-size: 13px; color: #666; line-height: 1.4; }
      .actions { display: flex; flex-wrap: wrap; gap: 8px; }
      .stage {
        transform-origin: top left;
        box-shadow: 0 4px 30px rgba(0, 0, 0, 0.15);
        width: 1600px;
      }
      .toolbar { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; font-size: 14px; }
      dile-drop-file {
        --dile-drop-zone-min-height: 0;
        margin-bottom: 10px;
      }
      dile-range { width: 220px; --dile-range-line-height: 0.35rem; --dile-range-thumb-height: 1.1rem;
        --dile-range-thumb-width: 1.1rem; --dile-range-thumb-margin-top: -6px; }
      dile-input { --dile-input-section-width: 100%; }
    `;
  }

  update(changed) {
    if (changed.has('config')) saveConfig(this.config);
    super.update(changed);
  }

  set(patch) {
    this.config = { ...this.config, ...patch };
  }

  setGroup(index, patch) {
    const groups = this.config.groups.map((g, i) => (i === index ? { ...g, ...patch } : g));
    this.set({ groups });
  }

  render() {
    const c = this.config;
    return html`
      <aside>
        <h2>General</h2>
        <dile-input label="Título" .value=${c.title}
          @element-changed=${(e) => this.set({ title: e.detail.value })}></dile-input>
        <div class="row">
          <dile-input type="month" label="Primer mes" .value=${c.startMonth}
            @element-changed=${(e) => e.detail.value && this.set({ startMonth: e.detail.value })}></dile-input>
          <dile-input type="number" label="Nº de meses" .value=${String(c.monthCount)}
            @element-changed=${(e) => this.set({ monthCount: Math.max(1, Math.min(12, Number(e.detail.value) || 1)) })}></dile-input>
        </div>
        <div class="row">
          <dile-input type="date" label="Primer día de clase" .value=${c.classesFrom}
            @element-changed=${(e) => e.detail.value && this.set({ classesFrom: e.detail.value })}></dile-input>
          <dile-input type="date" label="Último día de clase" .value=${c.classesTo}
            @element-changed=${(e) => e.detail.value && this.set({ classesTo: e.detail.value })}></dile-input>
        </div>
        <p class="hint">Logo (${c.logo ? 'personalizado' : 'predeterminado'}). Puedes cambiarlo por otra imagen, mejor con fondo transparente:</p>
        <dile-drop-file
          accept="image/*"
          .allowedExtensions=${['png', 'webp', 'jpg', 'jpeg', 'svg']}
          extensionErrorMessage="Formatos admitidos:"
          dropLabel="Arrastra aquí el logo"
          buttonLabel="Seleccionar imagen"
          selectedFileLabel="Logo cargado"
          @dile-drop-file-changed=${this.loadLogo}
        ></dile-drop-file>
        ${c.logo ? html`<dile-button @click=${this.resetLogo}>Usar el predeterminado</dile-button>` : ''}

        <h2>Grupos (día de la semana → color)</h2>
        ${c.groups.map((g, i) => html`
          <div class="group">
            <dile-checkbox ?checked=${g.active}
              @dile-checkbox-changed=${(e) => this.setGroup(i, { active: e.detail.checked })}></dile-checkbox>
            <dile-input .value=${g.label}
              @element-changed=${(e) => this.setGroup(i, { label: e.detail.value })}></dile-input>
            <dile-color-picker .value=${g.color.toLowerCase()}
              @element-changed=${(e) => this.setGroup(i, { color: e.detail.value.toUpperCase() })}></dile-color-picker>
          </div>
        `)}

        <h2>Días sin clase</h2>
        <p class="hint">Haz clic en cualquier día del calendario para marcarlo o desmarcarlo como festivo
          (aparece rayado en la vista previa, no en la imagen exportada). O elige un día o un rango en el
          selector y pulsa «Añadir»:</p>
        <div class="row">
          <dile-date-range-picker
            label="Días sin clase (uno o un rango)"
            locale="es-ES"
            .firstDayOfWeek=${1}
            weekdayHeaderNotation="narrow"
            .minDate=${c.startMonth + '-01'}
            .maxDate=${this.lastDay}
            .value=${this.range}
            @element-changed=${(e) => (this.range = e.detail.value)}
          ></dile-date-range-picker>
          <dile-button ?disabled=${!this.range} @click=${this.addRange}>Añadir</dile-button>
        </div>
        <p></p>
        <div class="chips">
          ${this.holidayRanges.map(([a, b]) => html`
            <span class="chip">
              <dile-popover interactive panelLabel="Editar periodo sin clase">
                <button slot="trigger" class="edit" title="Editar">${this.rangeLabel(a, b)}</button>
                <div slot="content">
                  <p class="popover-title">Editar periodo sin clase</p>
                  <dile-date-range-picker
                    label="Desde – hasta"
                    locale="es-ES"
                    .firstDayOfWeek=${1}
                    weekdayHeaderNotation="narrow"
                    .minDate=${c.startMonth + '-01'}
                    .maxDate=${this.lastDay}
                    .value=${`${a}/${b}`}
                  ></dile-date-range-picker>
                  <div class="popover-actions">
                    <dile-button @click=${(e) => this.cancelEdit(e, a, b)}>Cancelar</dile-button>
                    <dile-button @click=${(e) => this.editRange(e, a, b)}>Guardar</dile-button>
                  </div>
                </div>
              </dile-popover>
              <button title="Quitar" @click=${() => this.removeRange(a, b)}>✕</button>
            </span>
          `)}
        </div>

        <h2>Días especiales</h2>
        <p class="hint">Un día concreto con el color que quieras. Prevalece sobre festivos y colores de grupo.
          Si le pones leyenda, aparece abajo junto a la de los grupos (los días con la misma leyenda y color se agrupan).</p>
        <div class="row">
          ${this.renderDatepicker(this.customDate, (e) => (this.customDate = e.detail.value), 'Día')}
          <dile-color-picker label="Color" .value=${this.customColor}
            @element-changed=${(e) => (this.customColor = e.detail.value)}></dile-color-picker>
          <dile-button ?disabled=${!this.toIsoValue(this.customDate)} @click=${this.addCustomDay}>Añadir</dile-button>
        </div>
        <dile-input label="Leyenda (opcional)" placeholder="Ej.: Clase especial" .value=${this.customLabel}
          @element-changed=${(e) => (this.customLabel = e.detail.value)}></dile-input>
        <div class="chips">
          ${[...(c.customDays || [])].sort((x, y) => x.date.localeCompare(y.date)).map((d) => html`
            <span class="chip">
              <span class="swatch" style="border-color:${d.color}"></span>
              <dile-popover interactive panelLabel="Editar día especial">
                <button slot="trigger" class="edit" title="Editar">${fmt.format(parseIso(d.date))}${d.label ? ` · ${d.label}` : ''}</button>
                <div slot="content">
                  <p class="popover-title">Editar día especial</p>
                  <div class="popover-row">
                    ${this.renderDatepicker(this.isoToValue(d.date), null, 'Día')}
                    <dile-color-picker label="Color" .value=${d.color.toLowerCase()}></dile-color-picker>
                  </div>
                  <dile-input label="Leyenda (opcional)" .value=${d.label || ''}></dile-input>
                  <div class="popover-actions">
                    <dile-button @click=${(e) => this.cancelCustomDay(e, d)}>Cancelar</dile-button>
                    <dile-button @click=${(e) => this.saveCustomDay(e, d)}>Guardar</dile-button>
                  </div>
                </div>
              </dile-popover>
              <button title="Quitar" @click=${() => this.removeCustomDay(d.date)}>✕</button>
            </span>
          `)}
        </div>

        <h2>Exportar</h2>
        <div class="actions">
          <dile-button @click=${this.exportPng}>Descargar PNG</dile-button>
          <dile-button @click=${this.exportJson}>Guardar curso (.json)</dile-button>
          <dile-button @click=${this.reset}>Restablecer</dile-button>
        </div>
        <h2>Abrir un curso guardado</h2>
        <dile-drop-file
          accept="application/json,.json"
          .allowedExtensions=${['json']}
          extensionErrorMessage="Solo se admiten ficheros"
          dropLabel="Arrastra aquí el .json del curso"
          buttonLabel="Seleccionar .json"
          selectedFileLabel="Curso abierto"
          @dile-drop-file-changed=${this.importJson}
        ></dile-drop-file>
      </aside>
      <main>
        <div class="toolbar">
          Zoom
          <dile-range min="0.3" max="1" step="0.05" .value=${this.zoom}
            @element-changed=${(e) => (this.zoom = Number(e.detail.value))}></dile-range>
          ${Math.round(this.zoom * 100)}%
        </div>
        <div style="width:${1600 * this.zoom}px">
          <div class="stage" style="transform:scale(${this.zoom})">
            <tribu-poster editable .config=${c} @day-toggle=${this.toggleDay}></tribu-poster>
          </div>
        </div>
      </main>
    `;
  }

  /** Agrupa los días sin clase consecutivos en rangos [desde, hasta] */
  get holidayRanges() {
    const days = [...new Set(this.config.noClassDays)].sort();
    const ranges = [];
    for (const d of days) {
      const last = ranges[ranges.length - 1];
      if (last) {
        const next = parseIso(last[1]);
        next.setDate(next.getDate() + 1);
        if (toIso(next) === d) { last[1] = d; continue; }
      }
      ranges.push([d, d]);
    }
    return ranges;
  }

  toggleDay(e) {
    const iso = toIso(e.detail.date);
    const days = this.config.noClassDays;
    this.set({ noClassDays: days.includes(iso) ? days.filter((d) => d !== iso) : [...days, iso].sort() });
  }

  /** Último día del último mes del póster (límite del selector de fechas) */
  get lastDay() {
    const start = parseIso(this.config.startMonth);
    return toIso(new Date(start.getFullYear(), start.getMonth() + this.config.monthCount, 0));
  }

  addRange() {
    // El valor del dile-date-range-picker es "YYYY-MM-DD/YYYY-MM-DD"
    const [from, to] = (this.range || '').split('/');
    if (!from || !to) return;
    const days = new Set([...this.config.noClassDays, ...isoRange(from, to)]);
    this.set({ noClassDays: [...days].sort() });
    this.range = '';
  }

  rangeLabel(a, b) {
    return a === b ? fmt.format(parseIso(a)) : `${fmt.format(parseIso(a))} – ${fmt.format(parseIso(b))}`;
  }

  /** Cierra el popover y deja el selector con las fechas originales del periodo */
  cancelEdit(e, a, b) {
    const popover = e.target.closest('dile-popover');
    popover.querySelector('dile-date-range-picker').value = `${a}/${b}`;
    popover.close();
  }

  /** Sustituye el periodo [a, b] por el que se ha elegido en el selector del popover */
  editRange(e, a, b) {
    const popover = e.target.closest('dile-popover');
    const [from, to] = (popover.querySelector('dile-date-range-picker').value || '').split('/');
    popover.close();
    if (!from || !to) return;
    const remove = new Set(isoRange(a, b));
    const days = new Set([...this.config.noClassDays.filter((d) => !remove.has(d)), ...isoRange(from, to)]);
    this.set({ noClassDays: [...days].sort() });
  }

  renderDatepicker(value, onChange, label) {
    return html`<dile-datepicker
      label=${label}
      locale="es-ES"
      .firstDayOfWeek=${1}
      weekdayHeaderNotation="narrow"
      .value=${value}
      @element-changed=${onChange || (() => {})}
    ></dile-datepicker>`;
  }

  /** El valor de dile-datepicker va en formato local (dd/mm/aaaa): lo pasamos a ISO */
  toIsoValue(value) {
    const date = valueToDate(value, 'es-ES');
    return date && !isNaN(date) ? toIso(date) : '';
  }

  isoToValue(iso) {
    return formatDate(parseIso(iso), 'es-ES');
  }

  /** Añade o sustituye el día especial de esa fecha */
  upsertCustomDay(date, color, label, replacing) {
    const others = (this.config.customDays || []).filter((d) => d.date !== date && d.date !== replacing);
    this.set({ customDays: [...others, { date, color: color.toUpperCase(), label: (label || '').trim() }] });
  }

  addCustomDay() {
    const date = this.toIsoValue(this.customDate);
    if (!date) return;
    this.upsertCustomDay(date, this.customColor, this.customLabel);
    this.customDate = '';
    this.customLabel = '';
  }

  saveCustomDay(e, day) {
    const popover = e.target.closest('dile-popover');
    const date = this.toIsoValue(popover.querySelector('dile-datepicker').value);
    const color = popover.querySelector('dile-color-picker').value;
    const label = popover.querySelector('dile-input').value;
    popover.close();
    if (date) this.upsertCustomDay(date, color, label, day.date);
  }

  cancelCustomDay(e, day) {
    const popover = e.target.closest('dile-popover');
    popover.querySelector('dile-datepicker').value = this.isoToValue(day.date);
    popover.querySelector('dile-color-picker').value = day.color.toLowerCase();
    popover.querySelector('dile-input').value = day.label || '';
    popover.close();
  }

  removeCustomDay(date) {
    this.set({ customDays: (this.config.customDays || []).filter((d) => d.date !== date) });
  }

  removeRange(a, b) {
    const remove = new Set(isoRange(a, b));
    this.set({ noClassDays: this.config.noClassDays.filter((d) => !remove.has(d)) });
  }

  loadLogo(e) {
    const file = e.detail.file;
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => this.set({ logo: reader.result });
    reader.readAsDataURL(file);
  }

  resetLogo() {
    this.set({ logo: '' });
    // Vacía también el nombre de fichero que muestra el dile-drop-file
    this.renderRoot.querySelector('dile-drop-file').clear();
  }

  async exportPng() {
    const poster = this.renderRoot.querySelector('tribu-poster');
    poster.editable = false;
    await poster.updateComplete;
    await Promise.all([...poster.renderRoot.querySelectorAll('tribu-month')].map((m) => m.updateComplete));
    try {
      // Tamaño real del póster: el zoom de la vista previa (transform) no debe afectar a la imagen
      const dataUrl = await domToPng(poster, {
        width: poster.offsetWidth,
        height: poster.offsetHeight,
        scale: 1,
        backgroundColor: '#ffffff',
      });
      this.download(dataUrl, `${this.fileName}.png`);
    } finally {
      poster.editable = true;
    }
  }

  exportJson() {
    const blob = new Blob([JSON.stringify(this.config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    this.download(url, `${this.fileName}.json`);
    URL.revokeObjectURL(url);
  }

  importJson(e) {
    const file = e.detail.file;
    if (!file || !file.name.toLowerCase().endsWith('.json')) return;
    file.text().then((text) => {
      try {
        this.config = { ...defaultConfig(), ...JSON.parse(text) };
      } catch (err) {
        alert('El fichero no es un JSON válido');
      }
    });
  }

  reset() {
    if (confirm('¿Volver a la configuración por defecto? Se perderán los cambios no guardados.')) {
      this.config = defaultConfig();
    }
  }

  get fileName() {
    return this.config.title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'calendario';
  }

  download(href, name) {
    const a = document.createElement('a');
    a.href = href;
    a.download = name;
    a.click();
  }
}

customElements.define('tribu-app', TribuApp);
