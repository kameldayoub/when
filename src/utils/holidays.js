// Feriados nacionales de Argentina (Ley 27.399).
// Inamovibles: fecha fija, Carnaval y Viernes Santo se calculan con Pascua.
// Trasladables: si caen martes o miércoles pasan al lunes anterior;
// si caen jueves o viernes pasan al lunes siguiente; sábado y domingo no se mueven.
// Ojo: los días turísticos (no laborables) los define el Gobierno cada año por decreto.

import { pad, dateKey } from './time';

// Algoritmo de Meeus/Jones/Butcher para la fecha de Pascua
const easter = (y) => {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = marzo, 4 = abril
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day, 12);
};

const shift = (d) => {
  const dow = d.getDay();
  if (dow === 2 || dow === 3) return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (dow - 1), 12); // al lunes anterior
  if (dow === 4 || dow === 5) return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (8 - dow), 12); // al lunes siguiente
  return d;
};

const cache = {};

// Devuelve un Map dateKey -> nombre de los feriados del año
export const holidaysOfYear = (y) => {
  if (cache[y]) return cache[y];
  const set = new Map();
  const add = (d, name) => set.set(dateKey(d), name);
  const fixed = (m, d) => new Date(y, m - 1, d, 12);

  const e = easter(y);
  const addDaysTo = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

  // inamovibles
  add(fixed(1, 1), 'año nuevo');
  add(addDaysTo(e, -48), 'carnaval');
  add(addDaysTo(e, -47), 'carnaval');
  add(fixed(3, 24), 'día de la memoria');
  add(addDaysTo(e, -2), 'viernes santo');
  add(fixed(4, 2), 'día de las malvinas');
  add(fixed(5, 1), 'día del trabajador');
  add(fixed(5, 25), 'revolución de mayo');
  add(fixed(6, 20), 'paso a la inmortalidad de belgrano');
  add(fixed(7, 9), 'día de la independencia');
  add(fixed(12, 8), 'inmaculada concepción');
  add(fixed(12, 25), 'navidad');

  // trasladables
  add(shift(fixed(6, 17)), 'paso a la inmortalidad de güemes');
  add(shift(fixed(8, 17)), 'paso a la inmortalidad de san martín');
  add(shift(fixed(10, 12)), 'día del respeto a la diversidad cultural');
  add(shift(fixed(11, 20)), 'día de la soberanía nacional');

  cache[y] = set;
  return set;
};

export const isHoliday = (d) => holidaysOfYear(d.getFullYear()).has(dateKey(d));
// nombre del feriado (en minúsculas) o null
export const holidayName = (d) => holidaysOfYear(d.getFullYear()).get(dateKey(d)) || null;
