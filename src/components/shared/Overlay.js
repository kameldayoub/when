import React, { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, View, Animated, Easing } from 'react-native';

// Capa a pantalla completa con fondo azul transparente y el contenido centrado.
// Sin animaciones ni desenfoque. Tocar fuera de la tarjeta (o "atrás" en Android) cierra.
export default function Overlay({ visible, onClose, children }) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const contentY = React.useRef(new Animated.Value(12)).current;

  useEffect(() => {
    if (visible) {
      opacity.setValue(0);
      contentY.setValue(12);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(contentY, { toValue: 0, speed: 18, bounciness: 4, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, opacity, contentY]);

  useEffect(() => {
    if (!visible) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <View style={styles.root}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.tint, { opacity }]} />
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <Animated.View style={[styles.content, { opacity, transform: [{ translateY: contentY }] }]} pointerEvents="box-none">
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    elevation: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tint: { backgroundColor: 'rgba(16,38,62,0.9)' },
  content: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
});
