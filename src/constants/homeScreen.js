// Configuración de interacción y encuadre de la pantalla principal.
// Los valores visuales están centralizados para que puedan ajustarse sin
// tocar la lógica de los componentes.
export const NEXT_DAY_SWIPE = 'left';

export const BACKGROUND_LAYOUT = {
  zoom: 1.0,
  left: 0,
  top: 0,
  aspect: 1834 / 824,
  heightMultiplier: 2.0,
  fadeColors: [
    'rgba(16,38,62,0)',
    'rgba(16,38,62,0.40)',
    'rgba(16,38,62,0.9)',
    'rgba(16,38,62,1)',
    'rgba(16,38,62,1)',
  ],
  fadeLocations: [0.5, 0.7, 0.82, 0.92, 1],
};
