import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

interface EarlyBeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __apiceDeferredInstallPrompt?: EarlyBeforeInstallPromptEvent | null;
    __apicePwaInstalled?: boolean;
  }
}

// Capture beforeinstallprompt immediately at startup before React mounts
// so Chrome's native Android install prompt event is never missed.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    window.__apiceDeferredInstallPrompt = event as EarlyBeforeInstallPromptEvent;
    window.dispatchEvent(new CustomEvent('apice-pwa-install-change'));
  });

  window.addEventListener('appinstalled', () => {
    window.__apiceDeferredInstallPrompt = null;
    window.__apicePwaInstalled = true;
    window.dispatchEvent(new CustomEvent('apice-pwa-install-change'));
  });
}

// Register Service Worker for offline shell caching and automatic updates
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      // App assets cached for offline launches
    },
    onRegisterError() {
      // Ignore registration error in restricted preview/iframe contexts
    },
  });
}

// Request persistent storage on supported mobile browsers (e.g. Android Chrome)
if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
  navigator.storage.persist().catch(() => {
    // Non-blocking fallback
  });
}

createRoot(document.getElementById('root')!).render(<App />);

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    const splash = document.getElementById('apice-splash');
    if (splash) {
      splash.style.opacity = '0';
      splash.style.visibility = 'hidden';
      window.setTimeout(() => splash.remove(), 380);
    }
  }, 450);
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    const splash = document.getElementById('apice-splash');
    if (splash) {
      splash.style.opacity = '0';
      splash.style.visibility = 'hidden';
      window.setTimeout(() => splash.remove(), 380);
    }
  }, 450);
}
