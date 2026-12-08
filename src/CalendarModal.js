import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet, useWindowDimensions,
} from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { calColors as C, fonts } from '../theme';
import {
  addDays, dayDiff, dateKey, fmtMin, taskOccursOn,
  MONTHS_FULL, WEEKDAYS_FULL, WEEK_HEADS,
} from '../utils/time';
import { isHoliday } from '../utils/holidays';

// Calendario: se abre al tocar la fecha de arriba.
// onPick(offset) recibe los días de diferencia respecto de hoy.
export default function CalendarModal({ visible, onClose, today, offset, tasks, onPick }) {
  const { width, height } = useWindowDimensions();
  const cardW = Math.min(width * 0.88, 400);
  const innerW = cardW - 44;
  const cellW = innerW / 7;

  const [cursor, setCursor] = useState(() => addDays(today, offset));
  const [sel, setSel] = useState(() => addDays(today, offset));

  // al abrir, arrancar en el día que está seleccionado
  useEffect(() => {
    if (visible) {
      const start = addDays(today, offset);
      setCursor(start);
      setSel(start);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const weeks = useMemo(() => {
    const lead = (new Date(year, month, 1, 12).getDay() + 6) % 7; // lunes primero
    const count = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(null);
    for (let d = 1; d <= count; d++) cells.push(new Date(year, month, d, 12));
    while (cells.length % 7) cells.push(null);
    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  }, [year, month]);

  const dayTasks = useMemo(
    () => tasks.filter((t) => taskOccursOn(t, sel)).sort((a, b) => a.startMin - b.startMin),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tasks, dateKey(sel)]
  );

  const isSel = (d) => dateKey(d) === dateKey(sel);
  const isToday = (d) => dateKey(d) === dateKey(today);

  const go = (delta) => setCursor(new Date(year, month + delta, 1, 12));

  const confirm = () => {
    onPick(dayDiff(sel, today));
    onClose();
  };

  const selDay = sel.getDate();
  const selHoliday = isHoliday(sel);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        {/* fondo: azul en el centro, que se funde hacia los bordes */}
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="cal-bg" cx="50%" cy="50%" rx="75%" ry="75%" fx="50%" fy="50%">
              <Stop offset="0" stopColor={C.blueCenter} stopOpacity="1" />
              <Stop offset="0.55" stopColor={C.blueMid} stopOpacity="1" />
              <Stop offset="1" stopColor={C.blueEdge} stopOpacity="1" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height={height} fill="url(#cal-bg)" />
        </Svg>

        <View style={[styles.card, { width: cardW }]}>
          {/* fila superior */}
          <View style={styles.topRow}>
            <TouchableOpacity onPress={onClose} hitSlop={12}>
              <Text style={styles.small}>CERRAR</Text>
            </TouchableOpacity>
            <Text style={styles.small}>{WEEKDAYS_FULL[sel.getDay()].toUpperCase()}</Text>
          </View>

          {/* mes y año */}
          <View style={styles.monthRow}>
            <Text style={styles.month}>{MONTHS_FULL[month]}</Text>
            <View style={styles.yearBox}>
              <TouchableOpacity onPress={() => go(-1)} hitSlop={10}>
                <Text style={styles.nav}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.year}>{year}</Text>
              <TouchableOpacity onPress={() => go(1)} hitSlop={10}>
                <Text style={styles.nav}>›</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* cabecera de días */}
          <View style={styles.weekRow}>
            {WEEK_HEADS.map((w, i) => (
              <Text key={i} style={[styles.weekHead, { width: cellW }]}>{w}</Text>
            ))}
          </View>

          {/* grilla */}
          {weeks.map((row, ri) => (
            <View key={ri} style={styles.weekRow}>
              {row.map((d, ci) => {
                if (!d) return <View key={ci} style={{ width: cellW, height: 46 }} />;
                const selected = isSel(d);
                const holiday = isHoliday(d);
                return (
                  <TouchableOpacity
                    key={ci}
                    onPress={() => setSel(d)}
                    activeOpacity={0.7}
                    style={[styles.cell, { width: cellW }]}
                  >
                    <View style={[styles.dayCircle, selected && styles.daySel]}>
                      <Text
                        style={[
                          styles.dayText,
                          selected && styles.dayTextSel,
                          !selected && isToday(d) && styles.dayToday,
                        ]}
                      >
                        {d.getDate()}
                      </Text>
                    </View>
                    {holiday && <View style={styles.holidayLine} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          <View style={styles.rule} />

          <Text style={styles.sectionLabel}>
            {selHoliday ? 'FERIADO · AGENDA DEL DÍA' : 'AGENDA DEL DÍA'}
          </Text>
          <ScrollView style={styles.list} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {dayTasks.length === 0 ? (
              <Text style={styles.empty}>Sin tareas para este día</Text>
            ) : (
              dayTasks.map((t) => (
                <View key={t.id} style={styles.item}>
                  <Text style={styles.itemDay}>{selDay}</Text>
                  <Text style={styles.itemTitle} numberOfLines={1}>{t.title}</Text>
                  <Text style={styles.itemTime}>{t.routine ? 'rutina' : fmtMin(t.startMin)}</Text>
                </View>
              ))
            )}
          </ScrollView>

          <TouchableOpacity style={styles.go} activeOpacity={0.85} onPress={confirm}>
            <Text style={styles.goText}>IR A ESTE DÍA</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: C.card,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: C.cardBorder,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 22,
    overflow: 'hidden',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  small: { fontFamily: fonts.regular, fontSize: 11, letterSpacing: 2, color: C.sand, opacity: 0.7 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 18 },
  month: { fontFamily: fonts.regular, fontSize: 40, color: C.sand },
  yearBox: { flexDirection: 'row', alignItems: 'center' },
  year: { fontFamily: fonts.semi, fontSize: 18, color: C.terra, marginHorizontal: 8 },
  nav: { fontFamily: fonts.regular, fontSize: 26, color: C.terra, paddingHorizontal: 2 },
  weekRow: { flexDirection: 'row' },
  weekHead: { textAlign: 'center', fontFamily: fonts.regular, fontSize: 12, color: C.sand, opacity: 0.6, marginBottom: 8 },
  cell: { height: 46, alignItems: 'center', justifyContent: 'center' },
  dayCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  daySel: { backgroundColor: C.terra },
  dayText: { fontFamily: fonts.regular, fontSize: 17, color: C.sand },
  dayTextSel: { color: C.sand, fontFamily: fonts.semi },
  dayToday: { color: C.terra, fontFamily: fonts.semi },
  holidayLine: { position: 'absolute', bottom: 2, width: 14, height: 2, borderRadius: 1, backgroundColor: C.terra },
  rule: { height: 1, backgroundColor: C.rule, marginTop: 10, marginBottom: 14 },
  sectionLabel: { fontFamily: fonts.semi, fontSize: 11, letterSpacing: 2, color: C.terra, marginBottom: 6 },
  list: { maxHeight: 180 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 },
  itemDay: { fontFamily: fonts.regular, fontSize: 22, color: C.terra, width: 34 },
  itemTitle: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: C.sand, marginRight: 8 },
  itemTime: { fontFamily: fonts.regular, fontSize: 12, color: C.sand, opacity: 0.6 },
  empty: { fontFamily: fonts.regular, fontSize: 14, color: C.sand, opacity: 0.6, paddingVertical: 10 },
  go: { marginTop: 14, backgroundColor: C.terra, borderRadius: 16, paddingVertical: 13, alignItems: 'center' },
  goText: { fontFamily: fonts.semi, fontSize: 13, letterSpacing: 2, color: C.sand },
});
