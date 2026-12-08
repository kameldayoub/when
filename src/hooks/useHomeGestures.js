import { useEffect, useRef } from 'react';
import { Animated, PanResponder } from 'react-native';
import { NEXT_DAY_SWIPE } from '../constants/homeScreen';

// Separa los gestos de la pantalla principal de la lógica de las tareas.
// No procesa gestos mientras hay un modal abierto.
export default function useHomeGestures({ overlayOpen, onDaySwipe }) {
  const lockRef = useRef(false);
  const touchStartX = useRef(null);
  const touchX = useRef(new Animated.Value(0)).current;
  const onDaySwipeRef = useRef(onDaySwipe);
  onDaySwipeRef.current = onDaySwipe;

  // Se actualiza durante el render para bloquear el gesto inmediatamente al abrir un modal.
  lockRef.current = overlayOpen;

  useEffect(() => {
    if (overlayOpen) {
      touchStartX.current = null;
      touchX.stopAnimation();
      touchX.setValue(0);
    }
  }, [overlayOpen, touchX]);

  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, gesture) =>
      !lockRef.current &&
      Math.abs(gesture.dx) > 18 &&
      Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.8,
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_, gesture) => {
      if (Math.abs(gesture.dx) < 60) return;

      const sign = gesture.dx > 0 ? 1 : -1;
      const goesRight = sign > 0;
      const nextDay = (NEXT_DAY_SWIPE === 'right') === goesRight;
      onDaySwipeRef.current(nextDay ? 1 : -1, sign);
    },
  })).current;

  const onTouchStart = (event) => {
    if (lockRef.current) {
      touchStartX.current = null;
      return;
    }

    touchX.stopAnimation();
    touchStartX.current = event.nativeEvent.pageX;
  };

  const onTouchMove = (event) => {
    if (lockRef.current || touchStartX.current == null) return;

    const deltaX = event.nativeEvent.pageX - touchStartX.current;
    touchX.setValue(Math.max(-26, Math.min(26, deltaX * 0.42)));
  };

  const resetTouchTracking = () => {
    touchStartX.current = null;
    if (lockRef.current) return;

    Animated.spring(touchX, {
      toValue: 0,
      speed: 18,
      bounciness: 3,
      useNativeDriver: true,
    }).start();
  };

  const touchTranslateX = touchX.interpolate({
    inputRange: [-26, 26],
    outputRange: [-26, 26],
  });

  return {
    panHandlers: pan.panHandlers,
    touchHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd: resetTouchTracking,
      onTouchCancel: resetTouchTracking,
    },
    touchTranslateX,
  };
}
