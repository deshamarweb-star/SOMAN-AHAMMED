import React, {useState} from 'react';
import {Check, Download, Smartphone} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onOpenApkHub?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({onOpenApkHub}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f7a3a] whitespace-nowrap shrink-0">
        <Check className="w-4 h-4" />
        অ্যাপ ইনস্টলড
      </span>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0f7a3a] hover:bg-[#0c6530] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4" />
        ফোনে ইনস্টল
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4 text-[#0f7a3a]" />
          iPhone অ্যাপ
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">iPhone / iPad-এ ইনস্টল করুন</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                ১. Safari ব্রাউজারের নিচে <strong>Share</strong> বাটনে ট্যাপ করুন।
                <br />
                ২. নিচে স্ক্রল করে <strong>Add to Home Screen</strong> চাপুন।
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full min-h-[44px] rounded-xl bg-[#0f7a3a] text-white text-sm font-semibold hover:bg-[#0c6530] transition-colors"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (onOpenApkHub) {
    return (
      <button
        type="button"
        onClick={onOpenApkHub}
        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0f7a3a] hover:bg-[#0c6530] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
      >
        <Smartphone className="w-4 h-4" />
        মোবাইল APK
      </button>
    );
  }

  return null;
};
