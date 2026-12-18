import React, {useRef, useState} from 'react';
import {
  Bold,
  FileType,
  Highlighter,
  ImagePlus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {BENGALI_FONTS, BengaliFont, LetterheadData} from '../types/letterhead';
import {
  injectCustomFontFace,
  readFileAsDataUrl,
  saveCustomFont,
  trimWhiteMargins,
} from '../utils/storage';

interface EditorPanelProps {
  data: LetterheadData;
  onChange: <K extends keyof LetterheadData>(key: K, value: LetterheadData[K]) => void;
  onResetAll: () => void;
  onStatusMessage: (msg: string) => void;
  isOverflowing: boolean;
}

type EditorSection = 'content' | 'design' | 'footer';

export const EditorPanel: React.FC<EditorPanelProps> = ({
  data,
  onChange,
  onResetAll,
  onStatusMessage,
  isOverflowing,
}) => {
  const [section, setSection] = useState<EditorSection>('content');
  const [confirmReset, setConfirmReset] = useState(false);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const wrapSelection = (marker: '**' | '==') => {
    const el = bodyTextareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) {
      onStatusMessage('বোল্ড বা হাইলাইট করতে আগে বিবরণের ভেতর থেকে কিছু লেখা সিলেক্ট করুন।');
      return;
    }
    const selected = data.bodyText.slice(start, end);
    const updated =
      data.bodyText.slice(0, start) +
      marker +
      selected +
      marker +
      data.bodyText.slice(end);
    onChange('bodyText', updated);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + marker.length, end + marker.length);
    });
  };

  const handleImageUpload = async (
    file: File | undefined,
    key: 'headerImage' | 'watermarkImage' | 'signatureImage' | 'sealImage' | 'footerImage' | 'customQrImage',
    shouldTrim = false
  ) => {
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const finalUrl = shouldTrim ? await trimWhiteMargins(dataUrl) : dataUrl;
      onChange(key, finalUrl);
    } catch {
      onStatusMessage('ছবিটি পড়া যায়নি। অন্য ছবি চেষ্টা করুন।');
    }
  };

  const handleFontUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const ok = await injectCustomFontFace(dataUrl);
      if (ok) {
        await saveCustomFont(dataUrl);
        onChange('fontFamily', 'SutonnyOMJ');
        onStatusMessage('SutonnyOMJ ফন্ট যুক্ত হয়েছে।');
      } else {
        onStatusMessage('ফন্ট ফাইলটি পড়া যায়নি।');
      }
    } catch {
      onStatusMessage('ফন্ট ফাইলটি পড়া যায়নি।');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Sub-section Segmented Tabs */}
      <div className="p-2 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-1">
        <button
          type="button"
          onClick={() => setSection('content')}
          className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
            section === 'content'
              ? 'bg-[#0f7a3a] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          মূল লেখা
        </button>
        <button
          type="button"
          onClick={() => setSection('design')}
          className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
            section === 'design'
              ? 'bg-[#0f7a3a] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          প্যাড ও ছবি
        </button>
        <button
          type="button"
          onClick={() => setSection('footer')}
          className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
            section === 'footer'
              ? 'bg-[#0f7a3a] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          স্বাক্ষর ও ফুটার
        </button>
      </div>

      {isOverflowing && (
        <div
          role="status"
          className="mx-4 mt-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
        >
          লেখা A4 পাতায় ধরছে না। অনুগ্রহ করে লেখার আকার কমান বা কিছু লাইন সংক্ষিপ্ত করুন।
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-4">
        {section === 'content' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  সার্কুলার নং
                </label>
                <input
                  type="text"
                  value={data.circularNo}
                  onChange={(e) => onChange('circularNo', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  তারিখ
                </label>
                <input
                  type="text"
                  value={data.dateText}
                  onChange={(e) => onChange('dateText', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                কমিটির নাম
              </label>
              <input
                type="text"
                value={data.committeeName}
                onChange={(e) => onChange('committeeName', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
              />
            </div>

            <div className="grid grid-cols-[1fr_72px] gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  শিরোনাম
                </label>
                <input
                  type="text"
                  value={data.title}
                  onChange={(e) => onChange('title', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  রং
                </label>
                <input
                  type="color"
                  aria-label="শিরোনামের রং"
                  value={data.titleColor}
                  onChange={(e) => onChange('titleColor', e.target.value)}
                  className="w-full h-[44px] p-1 rounded-xl border border-slate-300 bg-white cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                শুরুর মোটা লেখা (১–২ লাইন)
              </label>
              <textarea
                rows={2}
                value={data.leadText}
                onChange={(e) => onChange('leadText', e.target.value)}
                placeholder="ঐচ্ছিক — শুরুর বিশেষ ঘোষণা বা সূচনা লাইন"
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-semibold text-slate-600">
                  বিস্তারিত লেখা (অংশ সিলেক্ট করে বোল্ড/হাইলাইট করুন)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => wrapSelection('**')}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Bold className="w-3.5 h-3.5" />
                    বোল্ড
                  </button>
                  <button
                    type="button"
                    onClick={() => wrapSelection('==')}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                    হাইলাইট
                  </button>
                </div>
              </div>
              <textarea
                ref={bodyTextareaRef}
                rows={8}
                value={data.bodyText}
                onChange={(e) => onChange('bodyText', e.target.value)}
                className="w-full px-3 py-2.5 text-sm leading-relaxed rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <span>লেখার আকার</span>
                  <span className="tabular-nums text-[#0f7a3a]">{data.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={11}
                  max={22}
                  value={data.fontSize}
                  onChange={(e) => onChange('fontSize', Number(e.target.value))}
                  className="w-full accent-[#0f7a3a] h-2 cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-semibold text-slate-600">
                  হাইলাইটের রং
                </label>
                <input
                  type="color"
                  aria-label="হাইলাইটের রং"
                  value={data.highlightColor}
                  onChange={(e) => onChange('highlightColor', e.target.value)}
                  className="w-20 h-[40px] p-1 rounded-xl border border-slate-300 bg-white cursor-pointer"
                />
              </div>
            </div>
          </>
        )}

        {section === 'design' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                দলের / প্রতিষ্ঠানের নাম (হেডার ছবি না দিলে দেখাবে)
              </label>
              <input
                type="text"
                value={data.headerText}
                onChange={(e) => onChange('headerText', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
              />
            </div>

            <ImageUploadField
              label="হেডার ছবি (প্যাডের উপরের ব্যানার)"
              hasImage={Boolean(data.headerImage)}
              onSelect={(f) => handleImageUpload(f, 'headerImage', true)}
              onRemove={() => onChange('headerImage', null)}
            />

            <ImageUploadField
              label="জলছাপের ছবি (মাঝের লোগো)"
              hasImage={Boolean(data.watermarkImage)}
              onSelect={(f) => handleImageUpload(f, 'watermarkImage', false)}
              onRemove={() => onChange('watermarkImage', null)}
            />

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span>জলছাপের স্বচ্ছতা</span>
                <span className="tabular-nums text-[#0f7a3a]">{data.watermarkOpacity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={data.watermarkOpacity}
                onChange={(e) => onChange('watermarkOpacity', Number(e.target.value))}
                className="w-full accent-[#0f7a3a] h-2 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  বাংলা ফন্ট
                </label>
                <select
                  value={data.fontFamily}
                  onChange={(e) => onChange('fontFamily', e.target.value as BengaliFont)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                >
                  {BENGALI_FONTS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  বিস্তারিত লেখার ওজন
                </label>
                <select
                  value={data.bodyWeight}
                  onChange={(e) =>
                    onChange('bodyWeight', e.target.value as '400' | '700')
                  }
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                >
                  <option value="400">সাধারণ (Regular)</option>
                  <option value="700">বোল্ড (Bold)</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                SutonnyOMJ বা কাস্টম ফন্ট ফাইল (.ttf / .otf)
              </label>
              <label className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 inline-flex items-center gap-2 cursor-pointer transition-colors">
                <FileType className="w-4 h-4 text-[#0f7a3a]" />
                ফন্ট ফাইল নির্বাচন করুন
                <input
                  type="file"
                  accept=".ttf,.otf"
                  className="sr-only"
                  onChange={(e) => handleFontUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </>
        )}

        {section === 'footer' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                প্রেরকের নাম, পদ ও সংগঠন
              </label>
              <textarea
                rows={3}
                value={data.senderInfo}
                onChange={(e) => onChange('senderInfo', e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ImageUploadField
                label="স্বাক্ষরের ছবি"
                hasImage={Boolean(data.signatureImage)}
                onSelect={(f) => handleImageUpload(f, 'signatureImage', false)}
                onRemove={() => onChange('signatureImage', null)}
              />
              <ImageUploadField
                label="সিলের ছবি"
                hasImage={Boolean(data.sealImage)}
                onSelect={(f) => handleImageUpload(f, 'sealImage', false)}
                onRemove={() => onChange('sealImage', null)}
              />
            </div>

            <ImageUploadField
              label="ফুটার ছবি (না দিলে নিচের ঠিকানা ২ কলামে বসবে)"
              hasImage={Boolean(data.footerImage)}
              onSelect={(f) => handleImageUpload(f, 'footerImage', true)}
              onRemove={() => onChange('footerImage', null)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  ঠিকানা লাইন ১
                </label>
                <input
                  type="text"
                  value={data.address1}
                  onChange={(e) => onChange('address1', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  ঠিকানা লাইন ২
                </label>
                <input
                  type="text"
                  value={data.address2}
                  onChange={(e) => onChange('address2', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  ইমেইল
                </label>
                <input
                  type="text"
                  value={data.email}
                  onChange={(e) => onChange('email', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  ওয়েবসাইট
                </label>
                <input
                  type="text"
                  value={data.website}
                  onChange={(e) => onChange('website', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                ফোন নাম্বার
              </label>
              <input
                type="text"
                value={data.phone}
                placeholder="+60 … বা +880 …"
                onChange={(e) => onChange('phone', e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  QR কোডের লিংক বা লেখা (লিখলেই QR তৈরি হবে)
                </label>
                <input
                  type="text"
                  value={data.qrText}
                  onChange={(e) => onChange('qrText', e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0f7a3a]/30 focus:border-[#0f7a3a]"
                />
              </div>
              <ImageUploadField
                label="অথবা নিজের QR ছবি আপলোড করুন"
                hasImage={Boolean(data.customQrImage)}
                onSelect={(f) => handleImageUpload(f, 'customQrImage', false)}
                onRemove={() => onChange('customQrImage', null)}
              />
            </div>
          </>
        )}

        {/* Reset control */}
        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              সব মুছে নতুন করে শুরু
            </button>
          ) : (
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAll();
                }}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                নিশ্চিত হলে আবার চাপুন
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-colors"
              >
                বাতিল
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ImageUploadFieldProps {
  label: string;
  hasImage: boolean;
  onSelect: (file: File | undefined) => void;
  onRemove: () => void;
}

const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  hasImage,
  onSelect,
  onRemove,
}) => (
  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
    <span className="block text-xs font-semibold text-slate-700 mb-2">{label}</span>
    <div className="flex items-center gap-2">
      <label className="flex-1 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
        {hasImage ? (
          <>
            <Upload className="w-4 h-4 text-[#0f7a3a]" />
            ছবি পরিবর্তন
          </>
        ) : (
          <>
            <ImagePlus className="w-4 h-4 text-[#0f7a3a]" />
            ছবি নির্বাচন
          </>
        )}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            onSelect(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
      {hasImage && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${label} সরান`}
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 inline-flex items-center justify-center transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  </div>
);
