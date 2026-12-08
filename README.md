# WHEN — organizador de horarios

Aplicación móvil hecha con React Native y Expo.

## Estructura del proyecto

```text
App.js
src/
  components/
    calendar/       Calendario y selección de fechas
    clock/          Reloj analógico y arcos de tareas
    home/           Partes visuales de la pantalla principal
    modals/         Formularios y ventanas modales
    shared/         Componentes reutilizables, como Overlay
    tasks/          Elementos visuales de las tareas
  constants/        Configuración fija de la pantalla
  hooks/            Estado y comportamiento reutilizable
  screens/          Pantallas completas de la aplicación
  utils/            Fechas, feriados y almacenamiento
  config.js         Imagen de fondo
  theme.js          Colores, tipografías y colores de tareas
assets/             Imágenes e íconos
```

## Responsabilidad de cada parte

- `App.js`: carga las tipografías y monta la pantalla principal.
- `src/screens/HomeScreen.js`: compone la pantalla, conecta los componentes y coordina los modales.
- `src/hooks/useCurrentTime.js`: mantiene actualizada la hora.
- `src/hooks/usePersistedTasks.js`: carga y guarda las tareas.
- `src/hooks/useDayView.js`: administra el día seleccionado y la tarea desplegada.
- `src/hooks/useDayTransition.js`: controla la animación al cambiar de día.
- `src/hooks/useHomeGestures.js`: concentra los gestos horizontales y bloquea el tracking cuando hay un modal abierto.
- `src/components/`: contiene únicamente elementos de interfaz, agrupados por función.
- `src/utils/`: contiene funciones de fechas, feriados y persistencia; no dibuja componentes.
- `src/theme.js`: concentra colores y tipografías.
- `src/constants/homeScreen.js`: concentra la dirección del swipe y los valores del fondo/parallax.

## Dónde hacer cambios

- Para cambiar colores o tipografías: `src/theme.js`.
- Para cambiar la foto de fondo: `src/config.js`.
- Para ajustar el encuadre o el degradado del fondo: `src/constants/homeScreen.js`.
- Para cambiar cómo se ve una tarea: `src/components/tasks/TaskPill.js`.
- Para cambiar el formulario de creación: `src/components/modals/AddTaskModal.js`.
- Para cambiar el calendario: `src/components/calendar/CalendarModal.js`.
- Para cambiar reglas de fechas y rutinas: `src/utils/time.js`.
- Para cambiar cómo se guardan las tareas: `src/utils/storage.js`.

## Instalar y ejecutar

```bash
npm install
npx expo start
```

Para Android:

```bash
npx expo start --android
```

## Funcionalidades conservadas

- Crear tareas con nombre, descripción, color, fecha y horario.
- Crear rutinas semanales seleccionando días.
- Desplegar y contraer la información de las tareas.
- Mantener presionada una tarea para eliminarla.
- Guardar las tareas localmente.
- Ver el reloj analógico con los arcos de las tareas y la hora digital.
- Cambiar de día deslizando horizontalmente.
- Abrir el calendario, consultar tareas y saltar al día elegido.
- Desplazar la pantalla con el parallax del fondo.
- Bloquear el tracking y el scroll de la pantalla principal mientras hay un modal abierto.


## Exportar para Android (APK)

El proyecto incluye `eas.json` con un perfil `preview` que genera un APK instalable directamente en un dispositivo Android.

1. Instalar Node.js LTS si todavía no está instalado.
2. Abrir una terminal en la carpeta del proyecto y ejecutar:

```bash
npm install
npm install --global eas-cli
eas login
```

3. Vincular el proyecto con la cuenta Expo y configurar EAS (solo la primera vez):

```bash
eas build:configure
```

Si el comando pregunta qué plataformas configurar, elegir **Android**. Mantener el perfil `preview` con `android.buildType` en `apk`.

4. Iniciar la compilación:

```bash
eas build --platform android --profile preview
```

5. Cuando termine, abrir el enlace que muestra EAS, descargar el archivo `.apk` e instalarlo en el teléfono Android. Si Android lo solicita, permitir la instalación desde esa fuente.

El APK `preview` es para instalar y compartir directamente. Para publicar en Google Play se utiliza el perfil `production`, que genera un `.aab`.

**Identificador Android actual:** `com.when.organizador`. Conviene mantenerlo estable una vez que se instale o distribuya la app; para publicar en Google Play debe ser un identificador que no esté utilizado por otra aplicación.
