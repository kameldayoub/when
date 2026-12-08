import React from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BG_IMAGE } from '../../config';
import { colors } from '../../theme';
import { BACKGROUND_LAYOUT } from '../../constants/homeScreen';

// Fondo de Kyoto y degradado. Recibe el scroll para conservar el parallax.
export default function HomeBackground({ width, scrollY }) {
  const backgroundHeight = width * BACKGROUND_LAYOUT.heightMultiplier;
  const imageWidth = width * BACKGROUND_LAYOUT.zoom;
  const imageHeight = imageWidth * BACKGROUND_LAYOUT.aspect;
  const backgroundY = Animated.multiply(scrollY, 0.65);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.background,
        { height: backgroundHeight, transform: [{ translateY: backgroundY }] },
      ]}
    >
      {BG_IMAGE ? (
        <Image
          source={BG_IMAGE}
          resizeMode="stretch"
          style={{
            position: 'absolute',
            left: width * BACKGROUND_LAYOUT.left,
            top: width * BACKGROUND_LAYOUT.top,
            width: imageWidth,
            height: imageHeight,
          }}
        />
      ) : (
        <View style={styles.flex} />
      )}

      <LinearGradient
        colors={BACKGROUND_LAYOUT.fadeColors}
        locations={BACKGROUND_LAYOUT.fadeLocations}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    backgroundColor: colors.sky,
  },
  flex: { flex: 1, backgroundColor: colors.sky },
});
