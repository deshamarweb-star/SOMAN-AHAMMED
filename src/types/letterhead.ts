export type BengaliFont =
  | 'Noto Serif Bengali'
  | 'Noto Sans Bengali'
  | 'Hind Siliguri'
  | 'Tiro Bangla'
  | 'Anek Bangla'
  | 'Baloo Da 2'
  | 'SutonnyOMJ';

export const BENGALI_FONTS: {label: string; value: BengaliFont}[] = [
  {label: 'Noto Serif Bengali (ক্লাসিক সেরিফ)', value: 'Noto Serif Bengali'},
  {label: 'Noto Sans Bengali (আধুনিক স্যান্স)', value: 'Noto Sans Bengali'},
  {label: 'Hind Siliguri (হিন্দ শিলিগুড়ি)', value: 'Hind Siliguri'},
  {label: 'Tiro Bangla (তিরো বাংলা)', value: 'Tiro Bangla'},
  {label: 'Anek Bangla (অনেক বাংলা)', value: 'Anek Bangla'},
  {label: 'Baloo Da 2 (বালু দা ২)', value: 'Baloo Da 2'},
  {label: 'SutonnyOMJ (কাস্টম .ttf)', value: 'SutonnyOMJ'},
];

export interface LetterheadData {
  headerText: string;
  headerImage: string | null;
  watermarkImage: string | null;
  watermarkOpacity: number;
  fontFamily: BengaliFont;
  bodyWeight: '400' | '700';
  circularNo: string;
  committeeName: string;
  dateText: string;
  title: string;
  titleColor: string;
  leadText: string;
  bodyText: string;
  highlightColor: string;
  fontSize: number;
  senderInfo: string;
  signatureImage: string | null;
  sealImage: string | null;
  footerImage: string | null;
  address1: string;
  address2: string;
  email: string;
  website: string;
  phone: string;
  qrText: string;
  customQrImage: string | null;
}

export const DEFAULT_LETTERHEAD: LetterheadData = {
  headerText: 'বাংলাদেশ জাতীয়তাবাদী দল',
  headerImage: null,
  watermarkImage: null,
  watermarkOpacity: 10,
  fontFamily: 'Noto Serif Bengali',
  bodyWeight: '400',
  circularNo: 'BJYM/2026/12/0034',
  committeeName: 'কেন্দ্রীয় নির্বাহী কমিটি - মালয়েশিয়া',
  dateText: '১৭/১২/২০২৬',
  title: 'শোকবার্তা',
  titleColor: '#111111',
  leadText: '',
  bodyText: 'এখানে বিস্তারিত লিখুন। **এই অংশ বোল্ড** এবং ==এই অংশ হাইলাইট== হবে।',
  highlightColor: '#fff176',
  fontSize: 17,
  senderInfo:
    'মোঃ সালাউদ্দিন উদ্দিন\nদপ্তর সম্পাদক\nবাংলাদেশ জাতীয়তাবাদী যুবদল মালয়েশিয়া',
  signatureImage: null,
  sealImage: null,
  footerImage: null,
  address1: '📍 86-B, Lorong Mamanda 1, Ampang Point,',
  address2: '68000 Ampang, Selangor DE, Malaysia.',
  email: '✉️ Email: jubodal.my@gmail.com',
  website: '🌐 Website: www.jubodal.my',
  phone: '',
  qrText: 'https://www.jubodal.my',
  customQrImage: null,
};
