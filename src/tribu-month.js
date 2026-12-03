import { html, css } from 'lit';
import { DileCalendar } from '@dile/utils/components/datepicker/index.js';

/**
 * Un mes del póster. Reutiliza de DileCalendar el cálculo de la rejilla
 * (semanas, día de inicio, cabeceras localizadas) y sustituye el pintado:
 * sin navegación, con título y con días circulados.
 *
 * Propiedad `dayInfo`: función (date) => { color: string|null }
 */
export class TribuMonth extends DileCalendar {
  static get properties() {
    return {
      ...super.properties,
      dayInfo: { attribute: false },
      editable: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.locale = 'es-ES';
    this.firstDayOfWeek = 1;
    this.weekdayHeaderNotation = 'narrow';
    this.dayInfo = () => ({ color: null });
    this.editable = false;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        font-family: var(--tribu-font, 'Helvetica Neue', Helvetica, Arial, sans-serif);
      }
      .title {
        color: var(--tribu-month-color, #F0433A);
        font-size: 36px;
        line-height: 1;
        margin: 0 0 34px 0;
        text-transform: capitalize;
        font-weight: 400;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
      }
      th {
        color: #8a8a8a;
        font-weight: 400;
        font-size: 18px;
        padding: 0 0 28px 0;
        text-transform: uppercase;
      }
      td {
        text-align: center;
        padding: 0;
        height: 31px;
      }
      .day {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 34px;
        height: 30px;
        border-radius: 50%;
        border: 3.5px solid transparent;
        font-size: 19px;
        font-weight: 600;
        color: #222;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }
      .day.weekend { font-weight: 400; color: #777; }
      .day.outside { font-weight: 400; color: #c4c4c4; }
      .day.circled { color: #222; font-weight: 600; }
      :host([editable]) .day.inside { cursor: pointer; }
      :host([editable]) .day.inside:hover { background: rgba(0, 0, 0, 0.06); }
      .day.off { text-decoration: none; }
      :host([editable]) .day.off {
        background: repeating-linear-gradient(45deg, transparent 0 4px, rgba(240, 67, 58, 0.18) 4px 6px);
      }
    `;
  }

  render() {
    const monthName = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(this.centralDate);
    return html`
      <div class="title">${monthName}</div>
      ${this.renderMonthGrid(this.centralDate, 0, false)}
    `;
  }

  renderDay(day) {
    const info = day.currentMonth ? this.dayInfo(day.date) : { color: null };
    const dow = day.date.getDay();
    const classes = [
      'day',
      day.currentMonth ? 'inside' : 'outside',
      day.currentMonth && (dow === 0 || dow === 6) ? 'weekend' : '',
      info.color ? 'circled' : '',
      info.off ? 'off' : '',
    ].join(' ');
    return html`
      <td>
        <span
          class="${classes}"
          style="${info.color ? `border-color:${info.color}` : ''}"
          title="${this.editable && day.currentMonth ? 'Clic para marcar/desmarcar como festivo' : ''}"
          @click="${() => this.__toggle(day)}"
        >${day.dayNumber}</span>
      </td>
    `;
  }

  __toggle(day) {
    if (!this.editable || !day.currentMonth) return;
    this.dispatchEvent(new CustomEvent('day-toggle', {
      bubbles: true,
      composed: true,
      detail: { date: day.date },
    }));
  }
}

customElements.define('tribu-month', TribuMonth);
