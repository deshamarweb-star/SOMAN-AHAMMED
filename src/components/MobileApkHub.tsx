import React, {useState} from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileArchive,
  Smartphone,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {generateAndroidApkBundle} from '../utils/apkPackager';
import {triggerDownload} from '../utils/exporters';

export const MobileApkHub: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [packaging, setPackaging] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const currentUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  const handleDownloadApkProject = async () => {
    setPackaging(true);
    try {
      const zipBlob = await generateAndroidApkBundle(currentUrl);
      triggerDownload('sumon-letterhead-android-apk.zip', zipBlob);
    } finally {
      setPackaging(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!currentUrl) return;
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* Direct Mobile Install Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              মোবাইল অ্যাপ ও Android APK সেন্টার
            </h2>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              এই অ্যাপটি সরাসরি আপনার Android ফোনে ফুল-স্ক্রিন অ্যাপ হিসেবে ইনস্টল করতে পারেন অথবা নিজস্ব Android <span className="font-semibold text-slate-800">.apk</span> ফাইল তৈরি করতে পারেন।
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#0f7a3a]/10 text-[#0f7a3a] flex items-center justify-center shrink-0">
            <Smartphone className="w-6 h-6" />
          </div>
        </div>

        {/* Status Summary Row (clean unboxed metadata) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-600 pt-1 border-t border-slate-100">
          <span className="inline-flex items-center gap-1.5">
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-[#0f7a3a]" />
                অনলাইন ও অফলাইন ক্যাশ সক্রিয়
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                অফলাইন মোডে চলছে (সব ডেটা ফোনে সংরক্ষিত)
              </>
            )}
          </span>
          <span aria-hidden="true">·</span>
          <span>স্বয়ংক্রিয় লোকাল সেভ চালু</span>
        </div>

        {/* Option 1: Instant WebAPK Install */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              ১. এক ক্লিকে ফোনে অ্যাপ ইনস্টল (Android WebAPK)
            </h3>
            {isInstalled && (
              <span className="text-xs font-semibold text-[#0f7a3a] inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                ইনস্টলড
              </span>
            )}
          </div>

          {isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0f7a3a] hover:bg-[#0c6530] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              এখনই Android অ্যাপ হিসেবে ইনস্টল করুন
            </button>
          ) : isInstalled ? (
            <p className="text-xs text-slate-600 leading-relaxed">
              আপনি এখন অ্যাপটির স্ট্যান্ডঅ্যালোন মোবাইল ভার্সন ব্যবহার করছেন। ইন্টারনেট ছাড়াও প্যাড তৈরি ও JPG/PDF সেভ করা যাবে।
            </p>
          ) : isIOS ? (
            <p className="text-xs text-slate-600 leading-relaxed">
              iPhone/iPad-এ Safari ব্রাউজারের <strong>Share</strong> আইকনে চাপুন এবং <strong>Add to Home Screen</strong> নির্বাচন করুন।
            </p>
          ) : (
            <p className="text-xs text-slate-600 leading-relaxed">
              Android Chrome ব্রাউজারে উপরে ডানদিকের মেনু (<strong>⋮</strong>) থেকে <strong>Install app</strong> বা <strong>Add to Home screen</strong> চাপলে এটি সরাসরি অ্যাপ আইকন হিসেবে ফোনে যুক্ত হবে।
            </p>
          )}
        </div>

        {/* Option 2: Download Capacitor APK Project ZIP */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            ২. স্ট্যান্ডঅ্যালোন Android (.apk) ফাইল তৈরি করুন
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            শেয়ার বা Play Store-এ দেওয়ার জন্য পূর্ণাঙ্গ Capacitor Android প্রজেক্ট ও স্বয়ংক্রিয় GitHub Actions APK বিল্ডার (.zip) ডাউনলোড করুন।
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={packaging}
              onClick={handleDownloadApkProject}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <FileArchive className="w-4 h-4" />
              {packaging
                ? 'APK প্রজেক্ট তৈরি হচ্ছে...'
                : 'Android APK প্রজেক্ট (.zip) ডাউনলোড'}
            </button>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Copy className="w-4 h-4 text-[#0f7a3a]" />
              {copiedUrl ? 'লিংক কপি হয়েছে' : 'অ্যাপ URL কপি'}
            </button>
          </div>

          <div className="pt-2 text-xs text-slate-600 space-y-1.5 border-t border-slate-200">
            <p className="font-semibold text-slate-800">কীভাবে ২ মিনিটে APK বানাবেন:</p>
            <p>
              ক) উপরের <strong>.zip</strong> ফাইলটি ডাউনলোড করে GitHub-এ আপলোড করুন এবং <strong>Actions → Build Android APK</strong> রান করুন — সাথে সাথে <code className="px-1 py-0.5 bg-slate-200 rounded">app-debug.apk</code> পেয়ে যাবেন।
            </p>
            <p>
              খ) অথবা <strong>অ্যাপ URL কপি</strong> করে <span className="font-semibold">pwabuilder.com</span>-এ পেস্ট করলেই সরাসরি Android APK প্যাকেজ ডাউনলোড করতে পারবেন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
