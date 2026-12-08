import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Switch, StyleSheet, Alert, KeyboardAvoidingView, Platform, useWindowDimensions,
} from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { colors, fonts, TASK_COLORS } from '../../theme';
import Overlay from '../shared/Overlay';
import {
  fmtMin, minutesToDate, WEEK_CHIPS, DAYS_SHORT, MONTHS_SHORT, dateKey,
} from '../../utils/time';

const nextHour = () => {
  const d = new Date();
  return (d.getHours() + 1) * 60 > 1380 ? 1380 : (d.getHours() + 1) * 60;
};

export default function AddTaskModal({ visible, onClose, onSave, initialDate }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width * 0.86, 380);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(TASK_COLORS[0]);
  const [routine, setRoutine] = useState(false);
  const [days, setDays] = useState([]);
  const [date, setDate] = useState(new Date());
  const [startMin, setStartMin] = useState(nextHour());
  const [endMin, setEndMin] = useState(Math.min(nextHour() + 60, 1439));

  useEffect(() => {
    if (visible) {
      const s = nextHour();
      setTitle('');
      setDescription('');
      setColor(TASK_COLORS[0]);
      setRoutine(false);
      setDays([]);
      setDate(initialDate || new Date());
      setStartMin(s);
      setEndMin(Math.min(s + 60, 1439));
    }
  }, [visible]);

  const pickTime = (current, setter) => {
    DateTimePickerAndroid.open({
      value: minutesToDate(current),
      mode: 'time',
      is24Hour: true,
      onChange: (e, d) => {
        if (e.type === 'set' && d) setter(d.getHours() * 60 + d.getMinutes());
      },
    });
  };

  const pickDate = () => {
    DateTimePickerAndroid.open({
      value: date,
      mode: 'date',
      onChange: (e, d) => {
        if (e.type === 'set' && d) setDate(d);
      },
    });
  };

  const toggleDay = (d) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const save = () => {
    if (!title.trim()) return Alert.alert('Falta el nombre', 'Poné un nombre a la tarea.');
    if (endMin <= startMin) return Alert.alert('Horario inválido', 'La hora de fin debe ser posterior a la de inicio.');
    if (routine && days.length === 0) return Alert.alert('Elegí los días', 'Seleccioná al menos un día para la rutina.');
    onSave({
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      color,
      startMin,
      endMin,
      routine,
      days: routine ? days : [],
      date: routine ? null : dateKey(date),
    });
  };

  const dateLabel = `${DAYS_SHORT[date.getDay()]} ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;

  return (
    <Overlay visible={visible} onClose={onClose}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        pointerEvents="box-none"
      >
        <View style={[styles.card, { width: cardW }]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <Text style={styles.heading}>NUEVA TAREA</Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre"
              placeholderTextColor="rgba(16,38,62,0.4)"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Descripción (opcional)"
              placeholderTextColor="rgba(16,38,62,0.4)"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <View style={styles.rule} />

            <Text style={styles.label}>COLOR</Text>
            <View style={styles.colorRow}>
              {TASK_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorSel]}
                />
              ))}
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Es una rutina</Text>
              <Switch
                value={routine}
                onValueChange={setRoutine}
                trackColor={{ false: 'rgba(16,38,62,0.2)', true: colors.bordo }}
                thumbColor={colors.sand}
              />
            </View>

            {routine ? (
              <>
                <Text style={styles.label}>DÍAS</Text>
                <View style={styles.weekRow}>
                  {WEEK_CHIPS.map((w) => {
                    const on = days.includes(w.day);
                    return (
                      <TouchableOpacity
                        key={w.day}
                        onPress={() => toggleDay(w.day)}
                        style={[styles.chip, on && styles.chipOn]}
                      >
                        <Text style={[styles.chipText, on && { color: colors.sand }]}>{w.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            ) : (
              <>
                <Text style={styles.label}>DÍA</Text>
                <TouchableOpacity style={styles.field} onPress={pickDate}>
                  <Text style={styles.fieldText}>{dateLabel}</Text>
                </TouchableOpacity>
              </>
            )}

            <Text style={styles.label}>HORARIO</Text>
            <View style={styles.timeRow}>
              <TouchableOpacity style={[styles.field, { flex: 1 }]} onPress={() => pickTime(startMin, setStartMin)}>
                <Text style={styles.fieldSmall}>Desde</Text>
                <Text style={styles.fieldText}>{fmtMin(startMin)}</Text>
              </TouchableOpacity>
              <View style={{ width: 12 }} />
              <TouchableOpacity style={[styles.field, { flex: 1 }]} onPress={() => pickTime(endMin, setEndMin)}>
                <Text style={styles.fieldSmall}>Hasta</Text>
                <Text style={styles.fieldText}>{fmtMin(endMin)}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.save} activeOpacity={0.85} onPress={save}>
              <Text style={styles.saveText}>GUARDAR</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: colors.sand,
    borderWidth: 2,
    borderColor: colors.navy,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 22,
    maxHeight: '88%',
  },
  content: { alignItems: 'center' },
  heading: { fontFamily: fonts.bold, fontSize: 22, letterSpacing: 2, color: colors.navy, textAlign: 'center', marginBottom: 16 },
  input: {
    alignSelf: 'stretch',
    backgroundColor: colors.sand,
    borderWidth: 1.5,
    borderColor: colors.navy,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.navy,
    textAlign: 'center',
    marginBottom: 12,
  },
  rule: { alignSelf: 'stretch', height: 1, backgroundColor: colors.navy, opacity: 0.35, marginTop: 4, marginBottom: 12 },
  label: { fontFamily: fonts.semi, fontSize: 12, letterSpacing: 2, color: colors.bordo, textAlign: 'center', marginTop: 10, marginBottom: 10 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  colorDot: { width: 30, height: 30, borderRadius: 15, marginHorizontal: 5, marginBottom: 10 },
  colorSel: { borderWidth: 3, borderColor: colors.navy },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  switchLabel: { fontFamily: fonts.semi, fontSize: 14, color: colors.navy, marginRight: 10 },
  weekRow: { flexDirection: 'row', justifyContent: 'center' },
  chip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 3,
  },
  chipOn: { backgroundColor: colors.bordo, borderColor: colors.bordo },
  chipText: { fontFamily: fonts.semi, fontSize: 13, color: colors.navy },
  field: {
    alignSelf: 'stretch',
    backgroundColor: colors.sand,
    borderWidth: 1.5,
    borderColor: colors.navy,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  fieldSmall: { fontFamily: fonts.regular, fontSize: 11, color: colors.bordo },
  fieldText: { fontFamily: fonts.semi, fontSize: 16, color: colors.navy, textAlign: 'center' },
  timeRow: { flexDirection: 'row', alignSelf: 'stretch' },
  save: { alignSelf: 'stretch', backgroundColor: colors.navy, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
  saveText: { fontFamily: fonts.bold, fontSize: 13, letterSpacing: 2, color: colors.sand },
});
