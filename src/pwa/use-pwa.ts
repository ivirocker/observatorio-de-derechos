import { useEffect, useState, useSyncExternalStore } from 'react';

interface InstallEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function watchConnectivity(listener: () => void) {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

export function useConnectivity() {
  return useSyncExternalStore(watchConnectivity, () => navigator.onLine);
}

export function usePwa() {
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [update, setUpdate] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const workers = navigator.serviceWorker;
    let active = true;
    let registration: ServiceWorkerRegistration | undefined;
    let installing: ServiceWorker | null = null;
    let previouslyControlled = Boolean(workers.controller);
    const showWaiting = () => {
      if (active && workers.controller) setUpdate(registration?.waiting ?? null);
    };
    const watchInstall = () => {
      installing?.removeEventListener('statechange', showWaiting);
      installing = registration?.installing ?? null;
      installing?.addEventListener('statechange', showWaiting);
    };
    const check = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) void registration?.update().catch(() => undefined);
    };
    const controllerChanged = () => {
      if (previouslyControlled) window.location.reload();
      previouslyControlled = Boolean(workers.controller);
    };
    const captureInstall = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallEvent);
    };
    const installed = () => setInstall(null);
    workers.addEventListener('controllerchange', controllerChanged);
    window.addEventListener('beforeinstallprompt', captureInstall);
    window.addEventListener('appinstalled', installed);
    window.addEventListener('online', check);
    document.addEventListener('visibilitychange', check);
    const interval = window.setInterval(check, 60 * 60 * 1000);

    const register = () => { void workers.register(import.meta.env.BASE_URL + 'service-worker.js', { updateViaCache: 'none' }).then((registered) => {
      if (!active) return;
      registration = registered;
      showWaiting();
      watchInstall();
      registration.addEventListener('updatefound', watchInstall);
    }).catch(() => undefined); };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });

    return () => {
      window.removeEventListener('load', register);
      active = false;
      workers.removeEventListener('controllerchange', controllerChanged);
      registration?.removeEventListener('updatefound', watchInstall);
      installing?.removeEventListener('statechange', showWaiting);
      window.removeEventListener('beforeinstallprompt', captureInstall);
      window.removeEventListener('appinstalled', installed);
      window.removeEventListener('online', check);
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(interval);
    };
  }, []);

  return {
    canInstall: install !== null,
    install: () => {
      if (install) void install.prompt().catch(() => undefined).finally(() => setInstall(null));
    },
    updateAvailable: update !== null,
    activateUpdate: () => update?.postMessage('observatorio:activate'),
  };
}
