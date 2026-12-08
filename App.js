import React from 'react';
import { Platform, UIManager } from 'react-native';
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import HomeScreen from './src/screens/HomeScreen';

// Habilita el soporte de LayoutAnimation en Android, cuando está disponible.
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// App se ocupa únicamente de cargar las tipografías y montar la pantalla principal.
export default function App() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded) return null;

  return <HomeScreen />;
}
