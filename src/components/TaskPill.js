import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing } from 'react-native';
import { colors, fonts } from '../theme';
import { fmtMin } from '../utils/time';

export default function TaskPill({ task, expanded, active, onPress, onLongPress }) {
  const detailY = useRef(new Animated.Value(-6)).current;
  const detailHeight = useRef(new Animated.Value(0)).current;
  const contentHeight = useRef(0);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(detailHeight, {
        toValue: expanded ? contentHeight.current : 0,
        duration: expanded ? 260 : 220,
        easing: expanded ? Easing.out(Easing.cubic) : Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
      Animated.timing(detailY, {
        toValue: expanded ? 0 : -6,
        duration: expanded ? 260 : 190,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [expanded, detailHeight, detailY]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.pill}
    >
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: task.color }]} />
        <Text style={styles.title} numberOfLines={1}>{task.title}</Text>
      </View>
      {/* La altura se anima con el driver JS porque modifica el layout. */}
      <Animated.View
        pointerEvents={expanded ? 'auto' : 'none'}
        style={{ height: detailHeight, overflow: 'hidden' }}
      >
        {/* Solo se anima el desplazamiento: el texto conserva su color y opacidad originales. */}
        <Animated.View style={{ transform: [{ translateY: detailY }] }}>
        <View
          style={styles.descBox}
          onLayout={(event) => {
            const nextHeight = event.nativeEvent.layout.height;
            if (nextHeight > 0 && nextHeight !== contentHeight.current) {
              contentHeight.current = nextHeight;
              if (expanded) {
                Animated.timing(detailHeight, {
                  toValue: nextHeight,
                  duration: 260,
                  easing: Easing.out(Easing.cubic),
                  useNativeDriver: false,
                }).start();
              }
            }
          }}
        >
          <Text style={styles.time}>
            {fmtMin(task.startMin)} — {fmtMin(task.endMin)}
          </Text>
          <Text style={styles.time}>{task.routine ? 'Rutina' : 'Tarea única'}</Text>
          <Text style={styles.desc}>
            {task.description ? task.description : 'Sin descripción'}
          </Text>
          <Text style={styles.hint}>Mantené presionado para eliminar</Text>
        </View>
        </Animated.View>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'stretch',
    backgroundColor: colors.pill,
    borderRadius: 30,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginBottom: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', left: 0, top: '50%', marginTop: -5.5, width: 13, height: 13, borderRadius: 7 },
  title: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: colors.navy, flexShrink: 1, textAlign: 'center', paddingHorizontal: 22 },
  descBox: { marginTop: 5, paddingTop: 5, borderTopWidth: 0.5, borderTopColor: colors.navy, alignItems: 'center' },
  time: { fontFamily: fonts.regular, fontSize: 13, color: colors.navy },
  desc: { fontFamily: fonts.regular, fontSize: 15, color: colors.navy, fontWeight: '400', lineHeight: 20, marginTop: 4, textAlign: 'center' },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.navy, fontWeight: '400', marginTop: 6 },
});
