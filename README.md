# Calendario de clases · Tribu Mindful

Generador en el navegador del póster de calendario de clases (PNG de 1600 px de ancho).

```bash
npm install
npm run dev      # editor en http://localhost:5173
npm run build    # versión estática en dist/ (se puede subir a cualquier hosting)
```

## Uso cada curso

1. **General**: título, primer mes y número de meses, primer y último día de clase.
2. **Logo**: súbelo una vez (se guarda en el navegador y en el .json).
3. **Grupos**: cada día de la semana tiene su grupo, etiqueta y color. Activa los que haya.
4. **Días sin clase**: clic sobre cualquier día de la vista previa para marcarlo/desmarcarlo,
   o elige un día o un rango con el selector de fechas (dile-date-range-picker) y pulsa «Añadir». En el editor salen rayados; en la imagen final solo pierden el círculo.
5. **Días especiales**: un día concreto con el color que quieras (dile-datepicker + dile-color-picker).
   Prevalece sobre festivos, periodo de clases y colores de grupo. Con leyenda opcional, que se añade
   a la leyenda del póster (los días con la misma leyenda y color salen una sola vez).
6. **Descargar PNG**. Guarda también el curso como `.json` para poder retocarlo más tarde.

## Estructura

- `src/tribu-month.js`: un mes. Extiende `DileCalendar` (@dile/utils) y sobrescribe `render()` y
  `renderDay(day)`: reutiliza la rejilla (lunes primero, cabeceras L M X J V S D en es-ES) y pinta los círculos.
- `src/tribu-poster.js`: el póster completo (título + logo + meses + leyenda).
- `src/tribu-app.js`: el editor (componentes @dile/ui) y la exportación con `modern-screenshot`.
- `src/config.js`: configuración por defecto y utilidades de fechas.
