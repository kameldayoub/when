import React from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { BG_IMAGE } from '../config';

// Fondo difuminado para los modales: la foto desenfocada + velo azul.
// Tocarlo ejecuta onPress (por ejemplo, cerrar el modal).
export default function BlurBackdrop({ onPress }) {
  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={onPress}>
      {BG_IMAGE ? (
        <Image
          source={BG_IMAGE}
          resizeMode="cover"
          blurRadius={Platform.OS === 'android' ? 20 : 28}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(16,38,62,0.8)' }]} />
    </Pressable>
  );
}
