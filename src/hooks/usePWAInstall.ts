import { useCallback, useEffect, useMemo, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

export interface PWAEnvironmentDiagnostics {
  isStandalone: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isInIframe: boolean;
  isPreviewHost: boolean;
  isInAppBrowser: boolean;
  isInsecureContext: boolean;
  hasServiceWorkerSupport: boolean;
}

function detectPWAEnvironment(): PWAEnvironmentDiagnostics {
  if (typeof window === 'undefined') {
    return {
      isStandalone: false,
      isIOS: false,
      isAndroid: false,
      isInIframe: false,
      isPreviewHost: false,
      isInAppBrowser: false,
      isInsecureContext: false,
      hasServiceWorkerSupport: false,
    };
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const hostname = window.location.hostname.toLowerCase();

  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    window.__apicePwaInstalled === true;

  const isPreviewHost =
    hostname.startsWith('ais-dev-') ||
    hostname.startsWith('ais-pre-') ||
    hostname.includes('aistudio.google.com') ||
    hostname.includes('googleusercontent.com');

  const isInAppBrowser =
    /\bwv\b|instagram|fbav|fban|whatsapp|line\/|micromessenger|tiktok/i.test(ua);

  const isLocalhost =
    hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';

  const isInsecureContext = !window.isSecureContext && !isLocalhost;

  return {
    isStandalone,
    isIOS: /iphone|ipad|ipod/.test(ua),
    isAndroid: /android/.test(ua),
    isInIframe,
    isPreviewHost,
    isInAppBrowser,
    isInsecureContext,
    hasServiceWorkerSupport: 'serviceWorker' in window.navigator,
  };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() => {
      if (typeof window !== 'undefined' && window.__apiceDeferredInstallPrompt) {
        return window.__apiceDeferredInstallPrompt;
      }
      return null;
    });

  const [env, setEnv] = useState<PWAEnvironmentDiagnostics>(detectPWAEnvironment);
  const [isInstalled, setIsInstalled] = useState<boolean>(
    () => detectPWAEnvironment().isStandalone
  );
  const [wasDismissed, setWasDismissed] = useState(false);

  useEffect(() => {
    const syncFromWindow = () => {
      const nextEnv = detectPWAEnvironment();
      setEnv(nextEnv);
      if (nextEnv.isStandalone) {
        setIsInstalled(true);
      }
      setDeferredPrompt(window.__apiceDeferredInstallPrompt ?? null);
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__apiceDeferredInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      setWasDismissed(false);
    };

    const handleAppInstalled = () => {
      window.__apiceDeferredInstallPrompt = null;
      window.__apicePwaInstalled = true;
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    syncFromWindow();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('apice-pwa-install-change', syncFromWindow);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('apice-pwa-install-change', syncFromWindow);
    };
  }, []);

  const install = useCallback(async (): Promise<InstallOutcome> => {
    const activePrompt =
      deferredPrompt ?? window.__apiceDeferredInstallPrompt ?? null;

    if (!activePrompt) {
      return 'unavailable';
    }

    try {
      await activePrompt.prompt();
      const choice = await activePrompt.userChoice;

      // Clear consumed prompt per browser specification
      window.__apiceDeferredInstallPrompt = null;
      setDeferredPrompt(null);

      if (choice.outcome === 'accepted') {
        window.__apicePwaInstalled = true;
        setIsInstalled(true);
        return 'accepted';
      }

      setWasDismissed(true);
      return 'dismissed';
    } catch {
      window.__apiceDeferredInstallPrompt = null;
      setDeferredPrompt(null);
      return 'unavailable';
    }
  }, [deferredPrompt]);

  const unavailableReason = useMemo(() => {
    if (isInstalled) {
      return 'A ÁPICE já está instalada e rodando em modo aplicativo neste dispositivo.';
    }
    if (wasDismissed) {
      return 'O diálogo de instalação foi fechado. Recarregue a página em seu endereço HTTPS publicado ou use o menu do Chrome (⋮ > Instalar aplicativo) quando estiver fora do Preview.';
    }
    if (env.isInIframe || env.isPreviewHost) {
      return 'Você está acessando a ÁPICE pelo Preview do Google AI Studio. Nesse ambiente protegido/embutido, o Chrome bloqueia a instalação nativa de PWA e pode tentar baixar a página de preview. Para instalar no Android, publique a ÁPICE em um endereço HTTPS próprio (gratuito) e abra esse link direto no Google Chrome.';
    }
    if (env.isInsecureContext) {
      return 'A instalação de aplicativo no Android exige uma conexão segura (HTTPS). Publique a ÁPICE em um domínio HTTPS para liberar a instalação nativa.';
    }
    if (env.isInAppBrowser) {
      return 'Você abriu o link dentro de um navegador integrado de outro aplicativo (como WhatsApp ou Instagram). Toque no menu (⋮) e escolha "Abrir no Chrome" para instalar a ÁPICE.';
    }
    if (env.isIOS) {
      return 'No iPhone e iPad (Safari), a Apple não usa o diálogo automático do Android. Use o botão Compartilhar do Safari e toque em "Adicionar à Tela de Início".';
    }
    if (!env.hasServiceWorkerSupport) {
      return 'Este navegador não oferece suporte a Service Worker para instalação offline. Abra o link diretamente no Google Chrome atualizado.';
    }
    return 'O navegador ainda não liberou o evento de instalação nativa nesta sessão (isso pode ocorrer se o app já estiver instalado no aparelho, em aba anônima ou enquanto o Service Worker termina de carregar). Recarregue a página normalmente no Google Chrome em HTTPS.';
  }, [env, isInstalled, wasDismissed]);

  return {
    isInstallable: !!deferredPrompt && !isInstalled,
    isInstalled,
    isIOS: env.isIOS,
    env,
    wasDismissed,
    unavailableReason,
    install,
  };
}
