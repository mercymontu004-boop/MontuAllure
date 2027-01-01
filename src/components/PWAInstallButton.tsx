import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandMonogram } from './BrandMonogram';

interface PWAInstallButtonProps {
  variant?: 'drawer' | 'footer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'drawer',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const triggerInstall = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowIOSGuide(true);
  };

  // Show on installable Chromium devices, iOS Safari, or subtly in drawer/footer with guided steps
  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      {variant === 'drawer' ? (
        <button
          type="button"
          onClick={triggerInstall}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#1C1A17] hover:bg-[#312C25] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] py-2.5 px-4 text-[12px] font-semibold tracking-[0.06em] transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Install MONTU ALLURE App
        </button>
      ) : (
        <button
          type="button"
          onClick={triggerInstall}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#7A5B20] dark:text-[#E8CFA0] hover:underline cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Install App
        </button>
      )}

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install MONTU ALLURE on your phone"
          data-admin-ignore="true"
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-[#141311]/70 backdrop-blur-[2px]"
            onClick={() => setShowIOSGuide(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-[#FFFDF9] dark:bg-[#191714] border border-[#C6A667]/60 shadow-2xl p-6 text-center">
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              aria-label="Close install instructions"
              className="absolute top-3 right-3 w-8 h-8 inline-flex items-center justify-center text-[#686054] hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex justify-center mb-3">
              <BrandMonogram className="w-11 h-11" />
            </div>
            <h3 className="font-serif text-[22px] font-medium text-[#1C1A17] dark:text-[#F5EFE4]">
              Install on iPhone or iPad
            </h3>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#5A5247] dark:text-[#B9B0A0]">
              1. Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 align-text-bottom" />{' '}
              <strong>Share</strong> button in Safari.
              <br />
              2. Scroll down and tap <strong>Add to Home Screen</strong>.
              <br />
              3. Tap <strong>Add</strong> to keep MONTU ALLURE on your phone.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full py-2.5 bg-[#1C1A17] dark:bg-[#CFAF70] text-[#FAF7F2] dark:text-[#0E0C0A] text-[12.5px] font-semibold tracking-[0.04em] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
