import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { colors, fonts } from '../../theme';
import { headerDate, pad } from '../../utils/time';

// Fecha, botón para abrir el calendario y hora digital.
export default function HomeHeader({
  viewDate,
  isToday,
  now,
  width,
  onOpenCalendar,
  onReturnToToday,
}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity activeOpacity={0.6} onPress={onOpenCalendar}>
        <Text style={styles.date}>{headerDate(viewDate)}</Text>
      </TouchableOpacity>

      {!isToday && (
        <TouchableOpacity onPress={onReturnToToday} hitSlop={10}>
          <Text style={styles.back}>VOLVER A HOY</Text>
        </TouchableOpacity>
      )}

      <View style={styles.rule} />
      <Text style={[styles.time, { fontSize: Math.min(width * 0.19, 90) }]}>
        {pad(now.getHours())}:{pad(now.getMinutes())}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', width: '100%' },
  date: {
    fontFamily: fonts.semi,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.navy,
    textAlign: 'center',
  },
  back: {
    fontFamily: fonts.semi,
    fontSize: 10,
    letterSpacing: 2,
    color: colors.bordo,
    textAlign: 'center',
    marginTop: 4,
  },
  rule: {
    width: '53%',
    height: 1,
    backgroundColor: colors.navy,
    opacity: 0.5,
    marginTop: 10,
    marginBottom: 4,
  },
  time: {
    fontFamily: fonts.bold,
    color: colors.navy,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
});
