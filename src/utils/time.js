export const pad = (n) => String(n).padStart(2, '0');

export const fmtMin = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

export const dateKey = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const minutesOfDay = (d) => d.getHours() * 60 + d.getMinutes();

export const DAYS_SHORT = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
export const MONTHS_SHORT = [
  'ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN',
  'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC',
];

// Orden lunes-primero para elegir días de rutina (valor = getDay())
export const WEEK_CHIPS = [
  { label: 'L', day: 1 },
  { label: 'M', day: 2 },
  { label: 'X', day: 3 },
  { label: 'J', day: 4 },
  { label: 'V', day: 5 },
  { label: 'S', day: 6 },
  { label: 'D', day: 0 },
];

export const headerDate = (d) =>
  `${DAYS_SHORT[d.getDay()]} - ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;

export const minutesToDate = (m, base = new Date()) => {
  const d = new Date(base);
  d.setHours(Math.floor(m / 60), m % 60, 0, 0);
  return d;
};

// ¿La tarea ocurre en la fecha dada?
export const taskOccursOn = (task, date) =>
  task.routine
    ? task.days.includes(date.getDay())
    : task.date === dateKey(date);

export const MONTHS_FULL = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
export const WEEKDAYS_FULL = [
  'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado',
];
// Cabecera del calendario, lunes primero
export const WEEK_HEADS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

// Diferencia en días calendario entre a y b (a - b), sin problemas de horario de verano
export const dayDiff = (a, b) =>
  Math.round(
    (Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) -
      Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5
  );
