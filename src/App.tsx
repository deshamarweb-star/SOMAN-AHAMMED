import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Download, Edit3, Eye, Smartphone, WifiOff} from 'lucide-react';
import {EditorPanel} from './components/EditorPanel';
import {ExportFormat, ExportPanel} from './components/ExportPanel';
import {LetterheadCanvas} from './components/LetterheadCanvas';
import {MobileApkHub} from './components/MobileApkHub';
import {PWAInstallButton} from './components/PWAInstallButton';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {DEFAULT_LETTERHEAD, LetterheadData} from './types/letterhead';
import {
  exportAsDocx,
  exportAsJpg,
  exportAsPdf,
  shareGeneratedFile,
  triggerDownload,
} from './utils/exporters';
import {
  clearSavedLetterhead,
  generateQrDataUrl,
  injectCustomFontFace,
  loadCustomFont,
  loadSavedLetterhead,
  renderCircularWatermark,
  saveLetterhead,
} from './utils/storage';

type MobileTab = 'edit' | 'preview' | 'export' | 'apk';
type DesktopTab = 'studio' | 'apk';

export default function App() {
  const [data, setData] = useState<LetterheadData>(DEFAULT_LETTERHEAD);
  const [isLoaded, setIsLoaded] = useState(false);
  const [watermarkUrl, setWatermarkUrl] = useState<string | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [desktopTab, setDesktopTab] = useState<DesktopTab>('studio');

  const pageRef = useRef<HTMLDivElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const isOnline = useOnlineStatus();

  const showStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const t = window.setTimeout(() => setStatusMessage(null), 4000);
    return () => window.clearTimeout(t);
  }, [statusMessage]);

  // Initial load from IndexedDB
  useEffect(() => {
    let active = true;
    (async () => {
      const [saved, savedFont] = await Promise.all([
        loadSavedLetterhead(),
        loadCustomFont(),
      ]);
      if (!active) return;
      if (savedFont) {
        await injectCustomFontFace(savedFont);
      }
      if (saved) {
        setData((prev) => ({...prev, ...saved}));
      }
      setIsLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auto-save to IndexedDB
  useEffect(() => {
    if (!isLoaded) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      saveLetterhead(data).then((ok) => {
        if (!ok) {
          showStatus('এই ব্রাউজারে সেভ করা যাচ্ছে না।');
        }
      });
    }, 300);
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [data, isLoaded, showStatus]);

  // Render circular watermark whenever source or opacity changes
  useEffect(() => {
    let active = true;
    if (!data.watermarkImage) {
      setWatermarkUrl(null);
      return;
    }
    renderCircularWatermark(data.watermarkImage, data.watermarkOpacity).then(
      (rendered) => {
        if (active) setWatermarkUrl(rendered);
      }
    );
    return () => {
      active = false;
    };
  }, [data.watermarkImage, data.watermarkOpacity]);

  // Compute QR image
  const qrUrl = useMemo(() => {
    if (data.customQrImage) return data.customQrImage;
    return generateQrDataUrl(data.qrText);
  }, [data.customQrImage, data.qrText]);

  const handleFieldChange = useCallback(
    <K extends keyof LetterheadData>(key: K, value: LetterheadData[K]) => {
      setData((prev) => ({...prev, [key]: value}));
    },
    []
  );

  const handleResetAll = useCallback(async () => {
    await clearSavedLetterhead();
    setData(DEFAULT_LETTERHEAD);
    showStatus('সব তথ্য নতুন করে সেট করা হয়েছে।');
  }, [showStatus]);

  const handleExport = useCallback(
    async (format: ExportFormat) => {
      try {
        let blob: Blob;
        if (format === 'docx') {
          blob = await exportAsDocx(data, watermarkUrl, qrUrl);
        } else {
          const el = pageRef.current;
          if (!el) {
            showStatus('প্যাড প্রিভিউ পাওয়া যায়নি। আবার চেষ্টা করুন।');
            return;
          }
          blob = format === 'jpg' ? await exportAsJpg(el) : await exportAsPdf(el);
        }
        triggerDownload(`সুমন-লেটার-হেড.${format}`, blob);
        showStatus(`${format.toUpperCase()} ফাইল ডাউনলোড শুরু হয়েছে।`);
      } catch (err) {
        console.error(err);
        showStatus('ডাউনলোড হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    },
    [data, watermarkUrl, qrUrl, showStatus]
  );

  const handleShareJpg = useCallback(async () => {
    try {
      const el = pageRef.current;
      if (!el) return;
      const blob = await exportAsJpg(el);
      const result = await shareGeneratedFile(
        'সুমন-লেটার-হেড.jpg',
        blob,
        data.title || 'সুমন লেটার হেড'
      );
      if (result === 'unsupported') {
        triggerDownload('সুমন-লেটার-হেড.jpg', blob);
        showStatus('এই ব্রাউজারে সরাসরি শেয়ার সমর্থিত নয় — JPG ডাউনলোড করা হয়েছে।');
      }
    } catch {
      showStatus('শেয়ার করা যায়নি। ডাউনলোড করে ব্যবহার করুন।');
    }
  }, [data.title, showStatus]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const openApkHub = useCallback(() => {
    setMobileTab('apk');
    setDesktopTab('apk');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f5] text-[#14241b]">
      {/* Top Bar Contract: 3-zone header (Brand — Nav Links — Primary Action) */}
      <header className="no-print sticky top-0 z-30 h-14 pt-safe bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setDesktopTab('studio');
            setMobileTab('edit');
          }}
          className="text-base sm:text-lg font-bold tracking-tight text-[#0f7a3a] whitespace-nowrap shrink-0"
        >
          সুমন লেটার হেড মেকার
        </a>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setDesktopTab('studio')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
              desktopTab === 'studio'
                ? 'border-[#0f7a3a] text-[#0f7a3a] font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            লেটারহেড স্টুডিও
          </button>
          <button
            type="button"
            onClick={() => setDesktopTab('apk')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
              desktopTab === 'apk'
                ? 'border-[#0f7a3a] text-[#0f7a3a] font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            মোবাইল অ্যাপ ও APK
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <PWAInstallButton onOpenApkHub={openApkHub} />
        </div>
      </header>

      {/* Status Toast & Offline Banner */}
      {!isOnline && (
        <div className="no-print bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs font-medium text-amber-900 flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          অফলাইন মোড — ফোনে সেভ করা ডেটা ও টেমপ্লেট দিয়ে কাজ চলছে।
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="no-print fixed top-16 right-4 left-4 sm:left-auto sm:max-w-sm z-40 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg"
        >
          {statusMessage}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8">
        {desktopTab === 'apk' ? (
          <div className="hidden lg:block max-w-2xl mx-auto">
            <MobileApkHub />
          </div>
        ) : null}

        {/* Mobile APK View */}
        {mobileTab === 'apk' && (
          <div className="lg:hidden">
            <MobileApkHub />
          </div>
        )}

        {/* Mobile Export View */}
        {mobileTab === 'export' && (
          <div className="lg:hidden">
            <ExportPanel
              onExport={handleExport}
              onShareJpg={handleShareJpg}
              onPrint={handlePrint}
            />
          </div>
        )}

        {/* Studio Workspace (Desktop always visible when desktopTab === 'studio'; Mobile switches edit vs preview) */}
        <div
          className={`${
            desktopTab === 'studio' ? 'lg:flex' : 'lg:hidden'
          } lg:gap-6 lg:items-start`}
        >
          {/* Left Column: Editor */}
          <div
            className={`no-print lg:w-[440px] lg:shrink-0 ${
              mobileTab === 'edit' ? 'block' : 'hidden lg:block'
            }`}
          >
            <EditorPanel
              data={data}
              onChange={handleFieldChange}
              onResetAll={handleResetAll}
              onStatusMessage={showStatus}
              isOverflowing={isOverflowing}
            />
          </div>

          {/* Right Column: Live A4 Preview + Desktop Quick Export */}
          <div
            className={`flex-1 min-w-0 space-y-4 ${
              mobileTab === 'preview'
                ? 'block'
                : 'fixed -left-[9999px] top-0 w-[794px] opacity-0 pointer-events-none lg:static lg:left-auto lg:w-auto lg:opacity-100 lg:pointer-events-auto'
            }`}
          >
            <div className="no-print hidden lg:flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-3">
              <ExportPanel
                compact
                onExport={handleExport}
                onShareJpg={handleShareJpg}
                onPrint={handlePrint}
              />
            </div>

            {mobileTab === 'preview' && isOverflowing && (
              <div className="no-print lg:hidden px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                লেখা A4 পাতায় ধরছে না। &ldquo;সম্পাদনা&rdquo; ট্যাবে গিয়ে লেখার আকার কমান।
              </div>
            )}

            <LetterheadCanvas
              data={data}
              watermarkUrl={watermarkUrl}
              qrUrl={qrUrl}
              pageRef={pageRef}
              onOverflowChange={setIsOverflowing}
            />
          </div>
        </div>
      </main>

      {/* Mobile Thumb-Zone Bottom Tab Bar (64px height, <=15% total sticky height) */}
      <nav
        aria-label="প্রধান নেভিগেশন"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
              mobileTab === 'edit'
                ? 'text-[#0f7a3a] font-semibold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Edit3 className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">সম্পাদনা</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
              mobileTab === 'preview'
                ? 'text-[#0f7a3a] font-semibold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Eye className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">প্রিভিউ</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('export')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
              mobileTab === 'export'
                ? 'text-[#0f7a3a] font-semibold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Download className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">এক্সপোর্ট</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('apk')}
            className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
              mobileTab === 'apk'
                ? 'text-[#0f7a3a] font-semibold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Smartphone className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">APK অ্যাপ</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
