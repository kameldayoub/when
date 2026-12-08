import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Animated,
  PanResponder, useWindowDimensions, LayoutAnimation, UIManager, Platform,
  StatusBar as RNStatusBar, Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';

import AnalogClock from './src/components/AnalogClock';
import TaskPill from './src/components/TaskPill';
import AddTaskModal from './src/components/AddTaskModal';
import CalendarModal from './src/components/CalendarModal';
import { colors, fonts } from './src/theme';
import { BG_IMAGE } from './src/config';
import { loadTasks, saveTasks } from './src/utils/storage';
import { pad, headerDate, minutesOfDay, taskOccursOn, dateKey, addDays } from './src/utils/time';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Dirección del gesto que avanza al día siguiente:
// 'left' = deslizar de derecha a izquierda (los días siguientes quedan a la derecha)
// 'right' = deslizar de izquierda a derecha
const NEXT_DAY_SWIPE = 'left';

// Encuadre del fondo (todo relativo al ancho de pantalla)
const BG_ZOOM = 1.0;       // ancho de la foto
const BG_LEFT = 0;         // desplazamiento horizontal de la foto
const BG_TOP = 0;          // dónde empieza la foto
const BG_ASPECT = 1834 / 824; // alto / ancho de la foto (assets/kyoto.jpg)
const BG_HEIGHT_K = 2.0;   // alto de la zona de fondo antes del azul sólido (= alto de la foto)
const BG_FADE_COLORS = ['rgba(16,38,62,0)', 'rgba(16,38,62,0.25)', 'rgba(16,38,62,0.55)', 'rgba(16,38,62,0.85)', colors.navy];
const BG_FADE_LOCS = [0.5, 0.7, 0.82, 0.92, 1];

export default function App() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });
  const { width, height } = useWindowDimensions();
  const [now, setNow] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [modal, setModal] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [dayOffset, setDayOffset] = useState(0);
  const [calOpen, setCalOpen] = useState(false);
  const lockRef = useRef(false); // true mientras hay un modal abierto

  const slide = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  // reloj en tiempo real
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // cargar / guardar tareas
  useEffect(() => {
    loadTasks().then((t) => {
      setTasks(t);
      setLoaded(true);
    });
  }, []);
  useEffect(() => {
    if (loaded) saveTasks(tasks);
  }, [tasks, loaded]);

  const viewDate = addDays(now, dayOffset);
  const viewKey = dateKey(viewDate);
  const isToday = dayOffset === 0;

  const dayTasks = useMemo(
    () =>
      tasks
        .filter((t) => taskOccursOn(t, viewDate))
        .sort((a, b) => a.startMin - b.startMin),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tasks, viewKey]
  );

  // cambio de día con animación
  const changeDay = (delta, sign) => {
    const dist = width * 0.3;
    Animated.parallel([
      Animated.timing(slide, { toValue: sign * dist, duration: 110, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 0, duration: 110, useNativeDriver: true }),
    ]).start(() => {
      setOpenId(null);
      setDayOffset((o) => o + delta);
      slide.setValue(-sign * dist);
      Animated.parallel([
        Animated.timing(slide, { toValue: 0, duration: 170, useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 170, useNativeDriver: true }),
      ]).start();
    });
  };
  const pickDay = (offset) => {
    setOpenId(null);
    setDayOffset(offset);
  };

  lockRef.current = calOpen || modal;
  const changeDayRef = useRef(changeDay);
  changeDayRef.current = changeDay;

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        !lockRef.current && Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.8,
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) < 60) return;
        const sign = g.dx > 0 ? 1 : -1;
        const goesRight = sign > 0;
        const next = (NEXT_DAY_SWIPE === 'right') === goesRight;
        changeDayRef.current(next ? 1 : -1, sign);
      },
    })
  ).current;

  if (!fontsLoaded) return null;

  const clockSize = Math.min(width * 0.84, 340);
  const nowMin = minutesOfDay(now);
  // fondo: la foto (840 × 1680) ocupa el ancho de la pantalla;
  // se desplaza junto con el contenido y se funde a azul abajo
  const bgHeight = width * BG_HEIGHT_K;
  const imgW = width * BG_ZOOM;
  const imgH = imgW * BG_ASPECT;
  const bgLeft = width * BG_LEFT;
  const bgTop = width * BG_TOP;
  const topPad = (RNStatusBar.currentHeight || 24) + 20;
  const clockMT = width * 0.07;

  const toggle = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((cur) => (cur === id ? null : id));
  };

  const remove = (task) =>
    Alert.alert('Eliminar tarea', `¿Eliminar "${task.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => setTasks((prev) => prev.filter((t) => t.id !== task.id)),
      },
    ]);

  const addTask = (task) => {
    setTasks((prev) => [...prev, task]);
    setModal(false);
  };

  return (
    <View style={styles.root} {...pan.panHandlers}>
      <StatusBar style="dark" />
            <ScrollView
        style={styles.flex}
        contentContainerStyle={{ minHeight: height, backgroundColor: colors.navy }}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        bounces={false}
      >
        {/* fondo: se mueve con el scroll y se va oscureciendo hacia el azul */}
        <View style={[styles.bg, { height: bgHeight }]} pointerEvents="none">
          {BG_IMAGE ? (
            <Image
              source={BG_IMAGE}
              resizeMode="stretch"
              style={{ position: 'absolute', left: bgLeft, top: bgTop, width: imgW, height: imgH }}
            />
          ) : (
            <View style={[styles.flex, { backgroundColor: colors.sky }]} />
          )}
          <LinearGradient
            colors={BG_FADE_COLORS}
            locations={BG_FADE_LOCS}
            style={StyleSheet.absoluteFill}
          />
        </View>

        <View style={{ paddingTop: topPad }}>
          {/* fecha + hora digital */}
          <View style={styles.header}>
            <TouchableOpacity activeOpacity={0.6} onPress={() => setCalOpen(true)}>
              <Text style={styles.date}>{headerDate(viewDate)}</Text>
            </TouchableOpacity>
            {!isToday && (
              <TouchableOpacity onPress={() => setDayOffset(0)} hitSlop={10}>
                <Text style={styles.back}>VOLVER A HOY</Text>
              </TouchableOpacity>
            )}
            <View style={styles.rule} />
            <Text style={[styles.time, { fontSize: Math.min(width * 0.19, 90) }]}>
              {pad(now.getHours())}:{pad(now.getMinutes())}
            </Text>
          </View>

          <Animated.View style={{ opacity: fade, transform: [{ translateX: slide }] }}>
            {/* reloj de aguja */}
            <View style={[styles.clockWrap, { marginTop: clockMT }]}>
              <AnalogClock size={clockSize} now={now} tasks={dayTasks} />
            </View>

            {/* botón + */}
            <TouchableOpacity style={styles.plus} activeOpacity={0.8} onPress={() => setModal(true)}>
              <View style={[styles.plusBar, { width: 26, height: 3 }]} />
              <View style={[styles.plusBar, { width: 3, height: 26, position: 'absolute' }]} />
            </TouchableOpacity>

            {/* tareas del día */}
            <View style={[styles.list, { paddingHorizontal: width * 0.17 }]}>
              {dayTasks.length === 0 ? (
                <Text style={styles.empty}>Sin tareas para este día</Text>
              ) : (
                dayTasks.map((t) => (
                  <TaskPill
                    key={t.id}
                    task={t}
                    expanded={openId === t.id}
                    active={isToday && nowMin >= t.startMin && nowMin < t.endMin}
                    onPress={() => toggle(t.id)}
                    onLongPress={() => remove(t)}
                  />
                ))
              )}
            </View>
          </Animated.View>
        </View>
      </ScrollView>

      <CalendarModal
        visible={calOpen}
        onClose={() => setCalOpen(false)}
        today={now}
        offset={dayOffset}
        tasks={tasks}
        onPick={pickDay}
      />

      <AddTaskModal
        visible={modal}
        onClose={() => setModal(false)}
        onSave={addTask}
        initialDate={viewDate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navy },
  flex: { flex: 1 },
  bg: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden', backgroundColor: colors.sky },
  header: { alignItems: 'center', width: '100%' },
  date: { fontFamily: fonts.semi, fontSize: 13, letterSpacing: 1, color: colors.navy, textAlign: 'center' },
  hint: { fontFamily: fonts.regular, fontSize: 10, letterSpacing: 2, color: colors.navy, opacity: 0.5, textAlign: 'center', marginTop: 2 },
  back: { fontFamily: fonts.semi, fontSize: 10, letterSpacing: 2, color: colors.bordo, textAlign: 'center', marginTop: 4 },
  rule: { width: '53%', height: 1, backgroundColor: colors.navy, opacity: 0.5, marginTop: 10, marginBottom: 4 },
  time: { fontFamily: fonts.bold, color: colors.navy, fontVariant: ['tabular-nums'], includeFontPadding: false },
  clockWrap: { alignItems: 'center' },
  plus: {
    alignSelf: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    marginBottom: 20,
  },
  plusBar: { backgroundColor: colors.bordo, borderRadius: 2 },
  list: { paddingHorizontal: 34, paddingBottom: 60 },
  empty: { textAlign: 'center', fontFamily: fonts.regular, fontSize: 16, color: colors.sandLight, opacity: 0.7, marginTop: 6 },
});