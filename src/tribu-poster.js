import { LitElement, html, css } from 'lit';
import './tribu-month.js';
import { parseIso, toIso, DEFAULT_LOGO } from './config.js';

/**
 * El póster completo (1600px de ancho, como la imagen original).
 * Fila 1: título + logo (2 columnas) y el primer mes. Resto: rejilla de 3 columnas.
 */
export class TribuPoster extends LitElement {
  static get properties() {
    return {
      config: { attribute: false },
      editable: { type: Boolean, reflect: true },
    };
  }

  static get styles() {
    return css`
      :host {
        display: block;
        width: 1600px;
        background: #fff;
        box-sizing: border-box;
        padding: 30px 48px 50px 48px;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #111;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        column-gap: 80px;
        row-gap: 60px;
      }
      .head {
        grid-column: span 2;
        padding-top: 38px;
      }
      .head.full { grid-column: span 3; }
      h1 {
        font-weight: 400;
        font-size: 78px;
        letter-spacing: -1px;
        margin: 0 0 22px 0;
        line-height: 1.05;
      }
      .logo img {
        height: 100px;
        max-width: 620px;
        display: block;
      }
      .legend {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 18px 56px;
        margin-top: 70px;
        font-size: 28px;
        color: #222;
      }
      .legend span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .legend i {
        display: inline-block;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 4px solid;
        box-sizing: border-box;
      }
    `;
  }

  get months() {
    const c = this.config;
    const start = parseIso(c.startMonth);
    return Array.from({ length: c.monthCount }, (_, i) => new Date(start.getFullYear(), start.getMonth() + i, 1));
  }

  /** Leyendas de los días especiales que tienen texto, sin repetir la misma leyenda y color */
  get customLegend() {
    const seen = new Map();
    [...(this.config.customDays || [])]
      .sort((a, b) => a.date.localeCompare(b.date))
      .filter((d) => d.label)
      .forEach((d) => seen.set(`${d.label}|${d.color}`, { label: d.label, color: d.color }));
    return [...seen.values()];
  }

  dayInfo = (date) => {
    const c = this.config;
    const iso = toIso(date);
    const off = c.noClassDays.includes(iso);
    const inCourse = iso >= c.classesFrom && iso <= c.classesTo;
    // Un día especial prevalece sobre festivos, periodo de clases y grupos
    const custom = (c.customDays || []).find((d) => d.date === iso);
    if (custom) return { color: custom.color, off };
    const group = c.groups.find((g) => g.active && g.weekday === date.getDay());
    return { color: group && inCourse && !off ? group.color : null, off };
  };

  render() {
    if (!this.config) return html``;
    const [first, ...rest] = this.months;
    return html`
      <div class="grid">
        <div class="head ${first ? '' : 'full'}">
          <h1>${this.config.title}</h1>
          <div class="logo">
            <img src="${this.config.logo || DEFAULT_LOGO}" alt="Logo">
          </div>
        </div>
        ${first ? this.renderMonth(first) : ''}
        ${rest.map((m) => this.renderMonth(m))}
      </div>
      <div class="legend">
        ${[...this.config.groups.filter((g) => g.active), ...this.customLegend].map((g) => html`
          <span><i style="border-color:${g.color}"></i>${g.label}</span>
        `)}
      </div>
    `;
  }

  renderMonth(date) {
    // Una función nueva en cada render fuerza el repintado del mes al cambiar la configuración
    return html`<tribu-month
      .centralDate=${date}
      .dayInfo=${(d) => this.dayInfo(d)}
      ?editable=${this.editable}
    ></tribu-month>`;
  }
}

customElements.define('tribu-poster', TribuPoster);
