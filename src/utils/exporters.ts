import * as docx from 'docx';
import html2canvas from 'html2canvas';
import {jsPDF} from 'jspdf';
import {LetterheadData} from '../types/letterhead';
import {formatPhoneLine} from './storage';

async function renderPageCanvas(pageEl: HTMLElement): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  return html2canvas(pageEl, {
    scale: 2480 / 794,
    backgroundColor: '#ffffff',
    useCORS: true,
    onclone: (clonedDoc) => {
      const clonedPage = clonedDoc.getElementById('letterhead-page-el');
      const clonedWrap = clonedDoc.getElementById('letterhead-wrap-el');
      if (clonedPage) {
        clonedPage.style.transform = 'none';
      }
      if (clonedWrap) {
        clonedWrap.style.width = '794px';
        clonedWrap.style.height = '1123px';
      }
    },
  });
}

export async function exportAsJpg(pageEl: HTMLElement): Promise<Blob> {
  const canvas = await renderPageCanvas(pageEl);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create JPG blob'));
      },
      'image/jpeg',
      0.98
    );
  });
}

export async function exportAsPdf(pageEl: HTMLElement): Promise<Blob> {
  const canvas = await renderPageCanvas(pageEl);
  const pdf = new jsPDF({unit: 'mm', format: 'a4', compress: true});
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 210, 297);
  return pdf.output('blob');
}

function dataUrlToImageBytes(
  dataUrl: string
): Promise<{bytes: Uint8Array; width: number; height: number} | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) {
        resolve(null);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0);
      const base64 = canvas.toDataURL('image/png').split(',')[1];
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      resolve({bytes, width: canvas.width, height: canvas.height});
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export async function exportAsDocx(
  data: LetterheadData,
  watermarkUrl: string | null,
  qrUrl: string | null
): Promise<Blob> {
  const {AlignmentType, Document, ImageRun, Packer, Paragraph, TabStopType, TextRun} = docx;
  const font = data.fontFamily;
  const highlightHex = data.highlightColor.replace('#', '');
  const titleHex = data.titleColor.replace('#', '');

  const buildImageRun = async (
    src: string | null,
    targetWidth: number,
    isWatermark = false
  ) => {
    if (!src) return null;
    const loaded = await dataUrlToImageBytes(src);
    if (!loaded) return null;
    const targetHeight = (targetWidth * loaded.height) / loaded.width;
    if (isWatermark) {
      return new ImageRun({
        type: 'png',
        data: loaded.bytes,
        transformation: {width: targetWidth, height: targetWidth},
        floating: {
          horizontalPosition: {relative: 'page', align: 'center'},
          verticalPosition: {relative: 'page', align: 'center'},
          behindDocument: true,
        },
      });
    }
    return new ImageRun({
      type: 'png',
      data: loaded.bytes,
      transformation: {width: targetWidth, height: targetHeight},
    });
  };

  const run = (text: string, opts: Record<string, unknown> = {}) =>
    new TextRun({text, font, size: 24, ...opts});

  const P = (
    children: (docx.TextRun | docx.ImageRun | null)[],
    opts: Record<string, unknown> = {}
  ) =>
    new Paragraph({
      children: children.filter((c): c is docx.TextRun | docx.ImageRun => Boolean(c)),
      ...opts,
    });

  const richParagraphs = (text: string, opts: Record<string, unknown> = {}) =>
    text.split('\n').map((line) =>
      P(
        line
          .split(/(\*\*[\s\S]+?\*\*|==[\s\S]+?==)/)
          .filter(Boolean)
          .map((seg) => {
            if (seg.startsWith('**') && seg.endsWith('**')) {
              return run(seg.slice(2, -2), {...opts, bold: true});
            }
            if (seg.startsWith('==') && seg.endsWith('==')) {
              return run(seg.slice(2, -2), {
                ...opts,
                shading: {type: 'clear', fill: highlightHex},
              });
            }
            return run(seg, opts);
          }),
        {alignment: AlignmentType.JUSTIFIED}
      )
    );

  const [markRun, headerRun, sigRun, sealRun, footerRun, qrRun] = await Promise.all([
    buildImageRun(watermarkUrl, 420, true),
    buildImageRun(data.headerImage, 720),
    buildImageRun(data.signatureImage, 130),
    buildImageRun(data.sealImage, 90),
    buildImageRun(data.footerImage, 620),
    buildImageRun(qrUrl, 75),
  ]);

  const tabs = [
    {type: TabStopType.CENTER, position: 5300},
    {type: TabStopType.RIGHT, position: 10600},
  ];

  const phoneLine = formatPhoneLine(data.phone);

  const footerParagraphs = data.footerImage
    ? [P([footerRun, qrRun])]
    : [
        P(
          [
            run(data.address1, {size: 18}),
            run(`\t${data.email}`, {size: 18}),
          ],
          {tabStops: [{type: TabStopType.LEFT, position: 5600}]}
        ),
        P(
          [
            run(data.address2, {size: 18}),
            run(`\t${phoneLine}`, {size: 18}),
          ],
          {tabStops: [{type: TabStopType.LEFT, position: 5600}]}
        ),
        P(
          [run('', {size: 18}), run(`\t${data.website}`, {size: 18})],
          {tabStops: [{type: TabStopType.LEFT, position: 5600}]}
        ),
        ...(qrRun ? [P([qrRun], {alignment: AlignmentType.RIGHT})] : []),
      ];

  const children: docx.Paragraph[] = [
    ...(markRun ? [P([markRun])] : []),
    P(
      [
        headerRun ||
          run(data.headerText, {bold: true, size: 56, color: '0F7A3A'}),
      ],
      {alignment: AlignmentType.CENTER}
    ),
    P(
      [
        run(`Circular No.: ${data.circularNo}`, {size: 18}),
        run(`\t${data.committeeName}`, {bold: true}),
        run(`\t${data.dateText}`, {size: 18}),
      ],
      {tabStops: tabs}
    ),
    P(
      [
        run(data.title, {
          bold: true,
          size: 44,
          underline: {},
          color: titleHex,
        }),
      ],
      {alignment: AlignmentType.CENTER, spacing: {before: 200, after: 200}}
    ),
    ...(data.leadText ? richParagraphs(data.leadText, {bold: true, size: 30}) : []),
    ...richParagraphs(data.bodyText, {bold: data.bodyWeight === '700'}),
    P([run('বার্তা প্রেরক-', {bold: true, size: 28})], {spacing: {before: 300}}),
    ...(sigRun || sealRun ? [P([sigRun, sealRun])] : []),
    ...data.senderInfo.split('\n').map((line) => P([run(line, {bold: true})])),
    ...footerParagraphs,
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {width: 11906, height: 16838},
            margin: {top: 300, bottom: 300, left: 600, right: 600},
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export function triggerDownload(filename: string, data: Blob): void {
  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareGeneratedFile(
  filename: string,
  data: Blob,
  title: string
): Promise<'shared' | 'unsupported' | 'cancelled'> {
  if (typeof navigator === 'undefined' || !navigator.share) {
    return 'unsupported';
  }
  const file = new File([data], filename, {type: data.type});
  if (navigator.canShare && !navigator.canShare({files: [file]})) {
    return 'unsupported';
  }
  try {
    await navigator.share({
      title,
      files: [file],
    });
    return 'shared';
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}
