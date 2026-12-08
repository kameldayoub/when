import { useCallback, useRef } from 'react';
import { Animated } from 'react-native';

// Centraliza la animación que acompaña el cambio entre días.
export default function useDayTransition(width, onChangeDay) {
  const slide = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const onChangeDayRef = useRef(onChangeDay);
  onChangeDayRef.current = onChangeDay;

  const changeDay = useCallback((delta, sign) => {
    const distance = width * 0.3;

    Animated.parallel([
      Animated.timing(slide, {
        toValue: sign * distance,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 0,
        duration: 110,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onChangeDayRef.current(delta);
      slide.setValue(-sign * distance);

      Animated.parallel([
        Animated.timing(slide, {
          toValue: 0,
          duration: 170,
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 1,
          duration: 170,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [width, slide, fade]);

  return { slide, fade, changeDay };
}
