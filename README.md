# Digital Garden

Aplicación web de hábitos con una identidad botánica neobrutalista: papel crema, verde bosque, terracota e ilustraciones vectoriales. Está pensada para móvil y adapta el escritorio con navegación lateral. Incluye temas día y noche y los idiomas español e inglés.

## Desarrollo

Requiere Node.js 26.x.

```powershell
cd C:\Users\Josmer\DigitalGardenTracker-WEB
npm ci
npm run dev
```

Vista local: http://localhost:5175. No se necesita backend, cuenta ni claves de API.

## La experiencia

- **Mi jardín:** progreso diario, hábitos activos, semana de riegos, salud del ecosistema y nivel de jardinero.
- **Mis hábitos:** crear, editar, buscar sin distinguir acentos, filtrar por categoría y estado, y ordenar por nombre, antigüedad o atención necesaria.
- **Cuidado:** riego diario, días de descanso, frecuencia semanal, horarios personalizados, subtareas, semillero, cosecha y archivo.
- **Enfoque:** Pomodoro entre 5 y 60 minutos, pausa, reanudación y recompensas. La sesión mantiene su hora de finalización al cambiar de pantalla o cerrar la pestaña.
- **Invernadero:** hábitos pausados y el historial de logros y hábitos archivados.
- **Mi crecimiento:** mapa de actividad de 84 días, categorías, XP y diez niveles con beneficios aplicados por el sistema.
- **Ajustes:** apariencia, idioma, exportación e importación de respaldos JSON y reinicio con confirmación.

El primer acceso incluye un **jardín de ejemplo**, identificado en pantalla. Puedes explorarlo o elegir «Empezar mi jardín» para vaciarlo con confirmación.

## Guardado y privacidad

Los hábitos y preferencias se guardan en `localStorage`, con la clave `digital-garden:v2`. Se sincronizan los cambios de otras pestañas del mismo origen. No hay sincronización en la nube: cambiar de navegador, dispositivo, dominio o puerto crea un espacio de almacenamiento diferente. Exporta un respaldo antes de borrar datos del navegador.

Las importaciones validan la estructura, las fechas y los identificadores; admiten archivos JSON de hasta 2 MB. Si el almacenamiento falla, la app informa el error y permite exportar lo que está en memoria.

La versión anterior usaba un almacén temporal en memoria y perdía sus datos al recargar. No existe una base persistente antigua que migrar.

## Reglas de crecimiento

El riego se premia una vez por día programado. Una frecuencia semanal sin días específicos requiere un solo riego por semana y se evalúa al terminar la semana. Los descansos no reducen salud. El cambio de día sigue el calendario local del dispositivo.

Completar una subtarea concede su recompensa una sola vez. El fertilizante duplica el riego del día una sola vez, evitando el multiplicador doble anterior. Las rachas de 5 y 10 días conceden bonus al alcanzar el hito, en lugar de repetir el bonus todos los días posteriores. Los hábitos pausados no pierden salud. La cosecha requiere 100% y pasa el hábito al historial.

## Instalación y uso sin conexión

La compilación de producción incluye un manifiesto y un service worker. Precarga la página y sus recursos locales para permitir la apertura sin conexión después de la primera visita completada. El temporizador sigue el reloj del dispositivo. Las fuentes externas tienen alternativas locales. El service worker se registra solo en producción, para no interferir con el desarrollo.

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4175
```

La opción «Instalar» depende del navegador y su compatibilidad con PWA. No es una aplicación nativa publicada en tiendas.

## Verificación

```powershell
npm run check
```

Ejecuta ESLint sin advertencias, pruebas de lógica y renderizado y compilación. Las pruebas cubren persistencia, recuperación de sesiones, descansos, horarios, semanas, rachas, niveles, recompensas únicas, guardado fallido, respaldos, filtros, pantallas, formularios y la autoría del pie de página.

La revisión automática de navegador no estuvo disponible durante esta implementación; las pruebas de lógica y compilación no equivalen a una verificación visual o a la comprobación de instalación PWA en cada dispositivo.

## Estructura

- `src/lib/garden.js`: reglas y validación, independientes de React.
- `src/lib/store.js`: persistencia y notificaciones del estado.
- `src/components/`: pantallas, formularios y componentes accesibles.
- `src/data/original.js`: catálogo, niveles y traducciones conservados del proyecto original.
- `public/sw.js`: caché del contenido de producción, sin servicios externos.
