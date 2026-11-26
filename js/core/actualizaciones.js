/* Inicia la comprobación mientras el navegador todavía está leyendo la portada. */
(function () {
  if (!/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator)) return;
  window.corrilloRegistration = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  window.corrilloRegistration.then((registration) => {
    if (navigator.onLine && registration.active && !registration.installing && !registration.waiting) return registration.update();
  }).catch(() => {}); // Si falla la red, la página puede arrancar con la copia instalada.
})();
