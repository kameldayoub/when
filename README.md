# When — organizador de horarios (React Native + Expo)

## 1) Crear el proyecto
```bash
npx create-expo-app@latest when --template blank
cd when
```

## 2) Copiar estos archivos
Reemplazá `App.js` y copiá las carpetas `src/` y `assets/` dentro del proyecto.

## 3) Instalar dependencias
```bash
npx expo install react-native-svg expo-linear-gradient expo-font \
  @react-native-async-storage/async-storage \
  @react-native-community/datetimepicker \
  @expo-google-fonts/josefin-sans
```

## 4) Correr en tu Android
```bash
npx expo start
```
Escaneá el QR con la app **Expo Go**.

## Foto de fondo
Ya incluida en `assets/kyoto.jpg` (copiala junto con `src/`). Para quitarla, en `src/config.js` poné `BG_IMAGE = null`.

## Cómo se usa
- Botón **+**: crea una tarea (nombre, descripción, color, día u horario).
- Activá **Es una rutina** para elegir los días de la semana.
- Tocá una tarea para ver su descripción; mantené presionado para eliminarla.
- Toda la pantalla scrollea como una página: la ciudad y el reloj suben y el fondo se vuelve azul.
- Tocá la fecha de arriba para abrir el **calendario**: elegí un día, mirá sus tareas y tocá **Ir a este día**. Con **Volver a hoy** regresás.
- Deslizá hacia los costados para cambiar de día (se configura con `NEXT_DAY_SWIPE` en `App.js`).
- Los arcos de colores en el reloj marcan el tramo de cada tarea (dial de 12 h: muestra AM o PM según la hora actual).
