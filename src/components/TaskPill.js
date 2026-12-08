import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';
import { fmtMin } from '../utils/time';

export default function TaskPill({ task, expanded, active, onPress, onLongPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[
        styles.pill,
        expanded && styles.pillOpen,
        active && styles.pillActive,
      ]}
    >
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: task.color }]} />
        <Text style={styles.title} numberOfLines={1}>{task.title}</Text>
      </View>
      {expanded && (
        <View style={styles.descBox}>
          <Text style={styles.time}>
            {fmtMin(task.startMin)} — {fmtMin(task.endMin)}
            {task.routine ? '  ·  rutina' : ''}
          </Text>
          <Text style={styles.desc}>
            {task.description ? task.description : 'Sin descripción'}
          </Text>
          <Text style={styles.hint}>Mantené presionado para eliminar</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'stretch',
    backgroundColor: colors.pill,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(122,48,60,0.9)',
    paddingHorizontal: 18,
    paddingVertical: 9,
    marginBottom: 10,
  },
  pillOpen: { borderRadius: 22 },
  pillActive: { borderWidth: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', left: 0, top: '50%', marginTop: -5.5, width: 11, height: 11, borderRadius: 6 },
  title: { fontFamily: fonts.semi, fontSize: 17, lineHeight: 22, color: colors.navy, flexShrink: 1, textAlign: 'center', paddingHorizontal: 22 },
  descBox: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: 'rgba(16,38,62,0.15)', alignItems: 'center' },
  time: { fontFamily: fonts.regular, fontSize: 13, color: colors.navy, opacity: 0.7 },
  desc: { fontFamily: fonts.regular, fontSize: 15, color: colors.navy, lineHeight: 20, marginTop: 4, textAlign: 'center' },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.navy, opacity: 0.45, marginTop: 6 },
});
