import React, {useState} from 'react';
import {FileImage, FileSpreadsheet, FileText, Printer, Share2} from 'lucide-react';

export type ExportFormat = 'jpg' | 'pdf' | 'docx';

interface ExportPanelProps {
  onExport: (format: ExportFormat) => Promise<void>;
  onShareJpg: () => Promise<void>;
  onPrint: () => void;
  compact?: boolean;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
  onExport,
  onShareJpg,
  onPrint,
  compact = false,
}) => {
  const [busy, setBusy] = useState<string | null>(null);

  const runAction = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => runAction('jpg', () => onExport('jpg'))}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0f7a3a] hover:bg-[#0c6530] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <FileImage className="w-4 h-4" />
          {busy === 'jpg' ? 'তৈরি হচ্ছে...' : 'JPG ডাউনলোড'}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => runAction('pdf', () => onExport('pdf'))}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <FileText className="w-4 h-4" />
          {busy === 'pdf' ? 'তৈরি হচ্ছে...' : 'PDF ডাউনলোড'}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => runAction('docx', () => onExport('docx'))}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#0f7a3a]" />
          {busy === 'docx' ? 'তৈরি হচ্ছে...' : 'Word (.docx)'}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={onPrint}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <Printer className="w-4 h-4" />
          প্রিন্ট
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">প্যাড ডাউনলোড ও শেয়ার করুন</h2>
        <p className="text-sm text-slate-600 mt-1">
          A4 প্রিন্ট কোয়ালিটি (২৪৮০×৩৫০৮ পিক্সেল) ছবি, PDF অথবা Word ফাইল হিসেবে সংরক্ষণ করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => runAction('jpg', () => onExport('jpg'))}
          className="w-full min-h-[54px] px-4 py-3 rounded-xl bg-[#0f7a3a] hover:bg-[#0c6530] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-3">
            <FileImage className="w-5 h-5" />
            <span>{busy === 'jpg' ? 'JPG তৈরি হচ্ছে...' : 'উচ্চমানের JPG ছবি ডাউনলোড'}</span>
          </span>
          <span className="text-xs text-white/80 tabular-nums">A4 HD</span>
        </button>

        <button
          type="button"
          disabled={busy !== null}
          onClick={() => runAction('pdf', () => onExport('pdf'))}
          className="w-full min-h-[54px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-3">
            <FileText className="w-5 h-5" />
            <span>{busy === 'pdf' ? 'PDF তৈরি হচ্ছে...' : 'A4 PDF ডকুমেন্ট ডাউনলোড'}</span>
          </span>
          <span className="text-xs text-white/80 tabular-nums">210×297mm</span>
        </button>

        <button
          type="button"
          disabled={busy !== null}
          onClick={() => runAction('docx', () => onExport('docx'))}
          className="w-full min-h-[54px] px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-900 text-sm font-semibold flex items-center justify-between transition-colors"
        >
          <span className="inline-flex items-center gap-3">
            <FileSpreadsheet className="w-5 h-5 text-[#0f7a3a]" />
            <span>{busy === 'docx' ? 'Word ফাইল তৈরি হচ্ছে...' : 'Microsoft Word (DOCX) ডাউনলোড'}</span>
          </span>
          <span className="text-xs text-slate-500">Office</span>
        </button>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => runAction('share', onShareJpg)}
            className="min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#0f7a3a]" />
            {busy === 'share' ? 'অপেক্ষা করুন...' : 'শেয়ার করুন'}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={onPrint}
            className="min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            প্রিন্ট করুন
          </button>
        </div>
      </div>
    </div>
  );
};
