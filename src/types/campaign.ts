export type CustomerSegment = 'corporate_low' | 'corporate_high' | 'individual';

export type ServiceInterest = 'electricity_high' | 'electricity_low' | 'cashless' | 'telecom';

export interface SimulatorSelection {
  segment: CustomerSegment;
  interests: ServiceInterest[];
  hasBillReady: boolean;
  selectedIndustry?: string;
}

export interface ApplicationFormData {
  // Consultation context (helps route quickly)
  targetServices: ServiceInterest[];
  // Section 1: ご紹介企業情報
  companyName: string;
  representativeName: string;
  address: string;
  facilityName: string;
  companyUrl: string;
  // Section 2: ご紹介企業 担当者情報
  contactName: string;
  contactKana: string;
  department: string;
  phone: string;
  email: string;
  // Section 3: ご希望の連絡条件
  preferredContactMethod: string;
  preferredTimeSlot: string;
  // Section 4: 明細状況・申し送り事項
  billStatus: 'あり' | 'なし' | '';
  notes: string;
  privacyAgreed: boolean;
}

export interface SubmittedRecord {
  referenceId: string;
  submittedAt: string;
  delivered: boolean;
  autoReplySent: boolean;
  data: ApplicationFormData;
}

export const OFFICIAL_PORTAL_URL = 'https://shokuzai.site/home/';
export const STAFF_CONTACT_LABEL = 'ガイアプランニング（担当：鮎沢）';
export const HOST_ORGANIZATION = 'Ｙ2Cサポート協同組合';
export const HOST_ADDRESS = '〒531-0072 大阪市北区豊崎4-6-3';

export const SERVICE_LABELS: Record<ServiceInterest, string> = {
  electricity_high: '高圧電力（工場・大型施設・ビル）',
  electricity_low: '低圧電力（店舗・事業所・個人）',
  cashless: '店舗キャッシュレス決済導入',
  telecom: '通信・スマホ特別還元',
};
