import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {LetterheadData} from '../types/letterhead';
import {formatPhoneLine} from '../utils/storage';

interface LetterheadCanvasProps {
  data: LetterheadData;
  watermarkUrl: string | null;
  qrUrl: string | null;
  pageRef: React.RefObject<HTMLDivElement | null>;
  onOverflowChange?: (isOverflowing: boolean) => void;
}

function renderFormattedText(text: string, highlightColor: string): React.ReactNode {
  if (!text) return null;
  const parts = text.split(/(\*\*[\s\S]+?\*\*|==[\s\S]+?==)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
      return (
        <mark key={index} style={{backgroundColor: highlightColor, color: 'inherit'}}>
          {part.slice(2, -2)}
        </mark>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export const LetterheadCanvas: React.FC<LetterheadCanvasProps> = ({
  data,
  watermarkUrl,
  qrUrl,
  pageRef,
  onOverflowChange,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const updateScale = () => {
      const width = wrap.clientWidth;
      if (width > 0) {
        setScale(Math.min(1, width / 794));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(wrap);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  useLayoutEffect(() => {
    const bodyEl = bodyRef.current;
    if (!bodyEl || !onOverflowChange) return;
    onOverflowChange(bodyEl.scrollHeight > bodyEl.clientHeight + 2);
  }, [data, scale, onOverflowChange]);

  const phoneLine = formatPhoneLine(data.phone);

  return (
    <div
      id="letterhead-wrap-el"
      ref={wrapRef}
      className="print-canvas-wrap w-full max-w-[794px] mx-auto overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200"
      style={{height: `${1123 * scale}px`}}
    >
      <div
        id="letterhead-page-el"
        ref={pageRef}
        className="letterhead-page relative w-[794px] h-[1123px] bg-white text-[#111] flex flex-col overflow-hidden origin-top-left"
        style={
          {
            transform: `scale(${scale})`,
            '--bf': `'${data.fontFamily}'`,
          } as React.CSSProperties
        }
      >
        {watermarkUrl && (
          <img
            src={watermarkUrl}
            alt="জলছাপ লোগো"
            className="absolute z-0 left-[187px] top-[352px] w-[420px] h-[420px] pointer-events-none select-none"
          />
        )}

        {/* Header */}
        <div className="relative z-[1] mt-2">
          {data.headerImage ? (
            <img
              src={data.headerImage}
              alt="হেডার ছবি"
              className="block w-full h-auto"
            />
          ) : (
            <div className="text-center text-[40px] font-extrabold text-[#0f7a3a] border-b-4 border-[#d9222a] mx-[20px] my-[12px] leading-tight">
              {data.headerText || 'বাংলাদেশ জাতীয়তাবাদী দল'}
            </div>
          )}
        </div>

        {/* Circular Meta */}
        <div className="relative z-[1] px-[40px] flex justify-between items-baseline whitespace-nowrap text-[14px] -mt-[2px] gap-2">
          <span className="relative top-[6px]">
            Circular No.: <span>{data.circularNo}</span>
          </span>
          <span className="text-[21px] font-bold relative -top-[7px]">
            {data.committeeName}
          </span>
          <span className="relative top-[6px]">
            তারিখ: <span>{data.dateText}</span>
          </span>
        </div>

        {/* Title */}
        <div
          className="relative z-[1] text-center text-[30px] font-extrabold underline my-[14px] px-[40px]"
          style={{color: data.titleColor}}
        >
          {data.title}
        </div>

        {/* Body */}
        <div
          ref={bodyRef}
          className="relative z-[1] px-[40px] flex-1 min-h-0 overflow-hidden leading-[1.7] text-justify whitespace-pre-wrap"
          style={{fontSize: `${data.fontSize}px`}}
        >
          {data.leadText && (
            <div
              className="font-extrabold mb-[6px]"
              style={{fontSize: `${data.fontSize + 3}px`}}
            >
              {renderFormattedText(data.leadText, data.highlightColor)}
            </div>
          )}
          <div style={{fontWeight: data.bodyWeight}}>
            {renderFormattedText(data.bodyText, data.highlightColor)}
          </div>
        </div>

        {/* Sender & Signature */}
        <div className="relative z-[1] px-[40px] text-[15px] leading-[1.5] my-[8px]">
          <b className="text-[19px]">বার্তা প্রেরক-</b>
          <div className="flex gap-[14px] items-center h-[90px]">
            {data.signatureImage && (
              <img
                src={data.signatureImage}
                alt="স্বাক্ষর"
                className="block max-h-[90px] max-w-[170px] object-contain"
              />
            )}
            {data.sealImage && (
              <img
                src={data.sealImage}
                alt="সিল"
                className="block max-h-[90px] max-w-[170px] object-contain"
              />
            )}
          </div>
          <div className="whitespace-pre-line font-bold">{data.senderInfo}</div>
        </div>

        {/* Footer & QR */}
        <div className="relative z-[1] px-[40px]">
          <div className="border-t-2 border-[#0f7a3a] pt-[8px] pb-[14px] flex gap-[16px] items-center text-[14px]">
            {data.footerImage ? (
              <img
                src={data.footerImage}
                alt="ফুটার ছবি"
                className="block flex-1 min-w-0 max-h-[100px] object-contain"
              />
            ) : (
              <div className="flex-1 flex justify-between items-start gap-[20px] text-[13px] leading-[1.6]">
                <div>
                  <span className="block whitespace-nowrap">{data.address1}</span>
                  <span className="block whitespace-nowrap">{data.address2}</span>
                </div>
                <div>
                  <span className="block whitespace-nowrap">{data.email}</span>
                  {phoneLine && (
                    <span className="block whitespace-nowrap">{phoneLine}</span>
                  )}
                  <span className="block whitespace-nowrap">{data.website}</span>
                </div>
              </div>
            )}

            {qrUrl && (
              <div className="text-center text-[11px] flex-none">
                <img
                  src={qrUrl}
                  alt="QR কোড"
                  className="block w-[80px] h-[80px] mx-auto"
                />
                <b>SCAN ME</b>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
