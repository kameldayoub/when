import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, useWindowDimensions, Animated, PanResponder,
} from 'react-native';
import { colors, fonts } from '../../theme';
import Overlay from '../shared/Overlay';
import { holidayName, isHoliday } from '../../utils/holidays';
import {
  addDays, dayDiff, dateKey, fmtMin, taskOccursOn, MONTHS_SHORT, WEEK_HEADS,
} from '../../utils/time';

// Calendario: se abre al tocar la fecha de arriba.
// onPick(offset) recibe los días de diferencia respecto de hoy.
// Círculo lleno = día actual · número bordó con borde circular = día elegido.
export default function CalendarModal({ visible, onClose, today, offset, tasks, onPick }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width * 0.86, 380);
  const cellW = (cardW - 44) / 7;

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
  const holiday = holidayName(sel);

  // --- cambio de mes deslizando: izquierda = mes siguiente, derecha = mes anterior ---
  const slide = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const busy = useRef(false);
  const changeMonth = (delta) => {
    if (busy.current) return;
    busy.current = true;
    const sign = delta > 0 ? -1 : 1; // el contenido sale hacia el lado del deslizamiento
    const dist = cardW * 0.35;
    Animated.parallel([
      Animated.timing(slide, { toValue: sign * dist, duration: 110, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 0, duration: 110, useNativeDriver: true }),
    ]).start(() => {
      setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1, 12));
      slide.setValue(-sign * dist);
      Animated.parallel([
        Animated.timing(slide, { toValue: 0, duration: 170, useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 170, useNativeDriver: true }),
      ]).start(() => { busy.current = false; });
    });
  };
  const changeMonthRef = useRef(changeMonth);
  changeMonthRef.current = changeMonth;

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.8,
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) < 50) return;
        changeMonthRef.current(g.dx < 0 ? 1 : -1); // deslizar a la izquierda -> mes siguiente
      },
    })
  ).current;

  const confirm = () => {
    onPick(dayDiff(sel, today));
    onClose();
  };

  return (
    <Overlay visible={visible} onClose={onClose}>
      <View style={[styles.card, { width: cardW }]} {...pan.panHandlers}>
        <Animated.View style={{ opacity: fade, transform: [{ translateX: slide }] }}>
          {/* mes y año */}
          <View style={styles.monthRow}>
            <Text style={styles.month}>{MONTHS_SHORT[month]}</Text>
            <Text style={styles.year}>{year}</Text>
          </View>

          {/* cabecera de días */}
          <View style={styles.weekRow}>
            {WEEK_HEADS.map((w, i) => (
              <Text key={i} style={[styles.weekHead, i >= 5 && styles.weekend, { width: cellW }]}>{w}</Text>
            ))}
          </View>

          {/* grilla */}
          {weeks.map((row, ri) => (
            <View key={ri} style={styles.weekRow}>
              {row.map((d, ci) => {
                if (!d) return <View key={ci} style={{ width: cellW, height: 44 }} />;
                const today_ = isToday(d);
                const selected = isSel(d);
                return (
                  <TouchableOpacity
                    key={ci}
                    onPress={() => setSel(d)}
                    activeOpacity={0.7}
                    style={[styles.cell, { width: cellW }]}
                  >
                    <View
                      style={[
                        styles.dayCircle,
                        !today_ && !selected && isHoliday(d) && styles.dayHoliday,
                        !today_ && selected && styles.daySel,
                        today_ && styles.dayToday,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          (ci >= 5 || isHoliday(d)) && styles.dayWeekend,
                          selected && styles.dayTextSel,
                          today_ && styles.dayTextToday,
                        ]}
                      >
                        {d.getDate()}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          <View style={styles.rule} />

          {/* feriado del día elegido (si lo hay) */}
          {holiday && <Text style={styles.empty}>feriado · {holiday}</Text>}

          {/* agenda del día elegido */}
          <ScrollView style={styles.list} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {dayTasks.length === 0 ? (holiday ? null : (
              <Text style={styles.empty}>sin tareas para este día</Text>
            )) : (
              dayTasks.map((t) => (
                <View key={t.id} style={styles.item}>
                  <View style={[styles.itemDot, { backgroundColor: t.color }]} />
                  <Text style={styles.itemTitle} numberOfLines={1}>{t.title}</Text>
                  <Text style={styles.itemTime}>{t.routine ? 'rutina' : fmtMin(t.startMin)}</Text>
                </View>
              ))
            )}
          </ScrollView>

        </Animated.View>

          <TouchableOpacity style={styles.go} activeOpacity={0.85} onPress={confirm}>
            <Text style={styles.goText}>IR A ESTE DÍA</Text>
          </TouchableOpacity>
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: colors.sand,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 22,
    overflow: 'hidden',
  },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  month: { fontFamily: fonts.bold, fontSize: 26, color: colors.navy },
  year: { fontFamily: fonts.bold, fontSize: 22, color: colors.bordo },
  weekRow: { flexDirection: 'row' },
  weekHead: { textAlign: 'center', fontFamily: fonts.semi, fontSize: 13, color: colors.navy, marginBottom: 8 },
  weekend: { color: colors.bordo, opacity: 0.75 },
  cell: { height: 44, alignItems: 'center', justifyContent: 'center' },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // hoy: círculo azul lleno, número blanco
  dayToday: {
    backgroundColor: colors.navy,
    borderRadius: 18,
  },
  // día seleccionado: círculo bordó lleno, número blanco
  daySel: {
    backgroundColor: colors.bordo,
    borderRadius: 18,
  },
  // feriado: número bordó con círculo bordó alrededor
  dayHoliday: {
    borderWidth: 1.5,
    borderColor: colors.bordo,
    borderRadius: 18,
  },
  dayText: { fontFamily: fonts.regular, fontSize: 15, color: colors.navy },
  dayWeekend: { color: colors.bordo },
  dayTextToday: { color: colors.sand, fontFamily: fonts.semi },
  dayTextSel: { color: colors.sand, fontFamily: fonts.semi },
  rule: { height: 1, backgroundColor: colors.navy, opacity: 0.35, marginTop: 10, marginBottom: 12 },
  list: { maxHeight: 150 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7 },
  itemDot: { width: 9, height: 9, borderRadius: 5, marginRight: 10 },
  itemTitle: { flex: 1, fontFamily: fonts.semi, fontSize: 14, color: colors.navy, marginRight: 8 },
  itemTime: { fontFamily: fonts.regular, fontSize: 12, color: colors.bordo },
  empty: { fontFamily: fonts.semi, fontSize: 11, color: colors.bordo, textAlign: 'center', paddingVertical: 6 },
  go: { marginTop: 16, backgroundColor: colors.navy, paddingVertical: 14, alignItems: 'center' },
  goText: { fontFamily: fonts.bold, fontSize: 13, letterSpacing: 2, color: colors.sand },
});
