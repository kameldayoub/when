import React, { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';

// Capa a pantalla completa con fondo azul transparente y el contenido centrado.
// Sin animaciones ni desenfoque. Tocar fuera de la tarjeta (o "atrás" en Android) cierra.
export default function Overlay({ visible, onClose, children }) {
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
      <Pressable style={[StyleSheet.absoluteFill, styles.tint]} onPress={onClose} />
      {children}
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
  tint: { backgroundColor: 'rgba(16,38,62,0.8)' },
});
