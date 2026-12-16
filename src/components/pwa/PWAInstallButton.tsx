'use client';

import {
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
}

const subscribeNoop = () => () => {};

function subscribeStandalone(callback: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  const media = window.matchMedia('(display-mode: standalone)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getStandaloneSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    nav.standalone === true
  );
}

function getIOSSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua);
}

export function PWAInstallButton() {
  const { language } = useLanguage();
  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );
  const isIOS = useSyncExternalStore(
    subscribeNoop,
    getIOSSnapshot,
    () => false
  );

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installedNow, setInstalledNow] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isStandalone || installedNow) {
    return null;
  }

  const isId = language === 'id';

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalledNow(true);
      setDeferredPrompt(null);
    }
  };

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={handleInstallClick}
        className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dusty-rose/50 bg-blush/80 px-4 py-2 text-xs font-semibold text-dark-text transition-all duration-150 hover:bg-blush active:scale-[0.98]"
      >
        <Download className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
        <span>{isId ? 'Pasang Aplikasi di Perangkat' : 'Install Diary App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line-soft bg-cream px-4 py-2 text-xs font-semibold text-dark-text transition-all duration-150 hover:bg-lavender/50 active:scale-[0.98]"
        >
          <Smartphone className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
          <span>{isId ? 'Pasang di iPhone / iPad' : 'Install on iPhone / iPad'}</span>
        </button>

        {showIOSGuide ? (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-dark-text/40 p-4 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl border border-line-soft bg-soft-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-dark-text">
                  {isId ? 'Pasang di Layar Utama' : 'Add to Home Screen'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={isId ? 'Tutup panduan' : 'Close guide'}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-warm-brown hover:bg-blush/60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-warm-brown">
                <p className="flex items-start gap-2">
                  <span className="font-semibold text-dark-text">1.</span>
                  <span>
                    {isId ? (
                      <>
                        Ketuk ikon <strong className="text-dark-text">Share</strong>{' '}
                        (<Share className="inline h-3.5 w-3.5" aria-hidden="true" />) di
                        bilah menu Safari.
                      </>
                    ) : (
                      <>
                        Tap the <strong className="text-dark-text">Share</strong>{' '}
                        button (<Share className="inline h-3.5 w-3.5" aria-hidden="true" />)
                        in Safari&apos;s toolbar.
                      </>
                    )}
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-semibold text-dark-text">2.</span>
                  <span>
                    {isId ? (
                      <>
                        Gulir ke bawah lalu pilih{' '}
                        <strong className="text-dark-text">
                          Add to Home Screen
                        </strong>
                        .
                      </>
                    ) : (
                      <>
                        Scroll down and tap{' '}
                        <strong className="text-dark-text">
                          Add to Home Screen
                        </strong>
                        .
                      </>
                    )}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-11 w-full cursor-pointer rounded-xl border border-line-soft bg-blush py-2 text-xs font-semibold text-dark-text transition-colors hover:bg-dusty-rose/30"
              >
                {isId ? 'Mengerti' : 'Got it'}
              </button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return null;
}