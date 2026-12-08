import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import {
  ApplicationFormData,
  HOST_ORGANIZATION,
  SERVICE_LABELS,
  ServiceInterest,
  STAFF_CONTACT_LABEL,
  SubmittedRecord,
} from '../types/campaign';

interface ApplicationFormProps {
  presetServices: ServiceInterest[];
  presetBillStatus?: 'あり' | 'なし';
  presetNote?: string;
  presetVersion: number;
  onOpenPrivacy: () => void;
}

const DRAFT_STORAGE_KEY = 'y2c_direct_rebate_draft_v1';

const CONTACT_METHODS = ['お電話', 'メール', '対面', 'オンライン（Google Meet）'] as const;

const TIME_SLOTS = [
  '午前中（9:00〜12:00）',
  '12:00〜14:00',
  '14:00〜16:00',
  '16:00〜18:00',
  '18:00以降',
  '終日いつでも可',
] as const;

const ALL_SERVICES: ServiceInterest[] = [
  'electricity_high',
  'electricity_low',
  'cashless',
  'telecom',
];

const INITIAL_FORM: ApplicationFormData = {
  targetServices: ['electricity_high'],
  companyName: '',
  representativeName: '',
  address: '',
  facilityName: '',
  companyUrl: '',
  contactName: '',
  contactKana: '',
  department: '',
  phone: '',
  email: '',
  preferredContactMethod: '',
  preferredTimeSlot: '',
  billStatus: '',
  notes: '',
  privacyAgreed: false,
};

function formatPhoneWithHyphens(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    if (digits.startsWith('03') || digits.startsWith('06')) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return raw;
}

interface InquiryApiResponse {
  ok: boolean;
  delivered?: boolean;
  referenceId?: string;
  submittedAt?: string;
  autoReplySent?: boolean;
  error?: string;
}

export function ApplicationForm({
  presetServices,
  presetBillStatus,
  presetNote,
  presetVersion,
  onOpenPrivacy,
}: ApplicationFormProps) {
  const [formData, setFormData] = useState<ApplicationFormData>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ApplicationFormData>;
        return { ...INITIAL_FORM, ...parsed, privacyAgreed: false };
      }
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_FORM;
  });

  const [websiteTrap, setWebsiteTrap] = useState('');
  const [inputMode, setInputMode] = useState<'guided' | 'all'>('guided');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [presetBanner, setPresetBanner] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedRecord | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Sync preset updates from Simulator / Eligibility Checker / Electricity CTAs
  useEffect(() => {
    if (presetVersion === 0) return;
    setSubmittedRecord(null);
    setSubmitError(null);
    setFormData((prev) => ({
      ...prev,
      targetServices: presetServices.length > 0 ? presetServices : prev.targetServices,
      billStatus: presetBillStatus ?? prev.billStatus,
      notes: presetNote && !prev.notes.trim() ? presetNote : prev.notes,
    }));
    setStep(1);
    setErrors({});
    setPresetBanner('選択された診断条件・ご希望サービスをフォームへ反映しました。');
  }, [presetVersion, presetServices, presetBillStatus, presetNote]);

  // Persist draft automatically
  useEffect(() => {
    if (submittedRecord) return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
    } catch {
      // Ignore storage write errors
    }
  }, [formData, submittedRecord]);

  const updateField = <K extends keyof ApplicationFormData>(key: K, value: ApplicationFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setSubmitError(null);
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const toggleService = (service: ServiceInterest) => {
    setFormData((prev) => {
      const exists = prev.targetServices.includes(service);
      if (exists && prev.targetServices.length === 1) {
        return prev;
      }
      return {
        ...prev,
        targetServices: exists
          ? prev.targetServices.filter((s) => s !== service)
          : [...prev.targetServices, service],
      };
    });
  };

  const validateStep = (targetStep: 1 | 2 | 3 | 'all'): Record<string, string> => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1 || targetStep === 'all') {
      if (!formData.companyName.trim()) nextErrors.companyName = '企業名または屋号をご入力ください。';
      if (!formData.representativeName.trim()) nextErrors.representativeName = '代表者名をご入力ください。';
      if (!formData.address.trim()) nextErrors.address = '所在地住所をご入力ください。';
      if (!formData.facilityName.trim()) nextErrors.facilityName = '高圧利用施設名（または対象店舗・施設名）をご入力ください。';
      if (formData.companyUrl.trim() && !/^https?:\/\/.+/.test(formData.companyUrl.trim())) {
        nextErrors.companyUrl = 'URLは https:// または http:// からご入力ください。';
      }
    }

    if (targetStep === 2 || targetStep === 'all') {
      if (!formData.contactName.trim()) nextErrors.contactName = '担当者名をご入力ください。';
      if (!formData.contactKana.trim()) nextErrors.contactKana = '担当者名（フリガナ）をご入力ください。';
      const phoneTrimmed = formData.phone.trim();
      if (!phoneTrimmed) {
        nextErrors.phone = '連絡先電話番号をご入力ください。';
      } else if (!/^[0-9]{2,4}-[0-9]{2,4}-[0-9]{3,4}$/.test(phoneTrimmed)) {
        nextErrors.phone = '半角ハイフンありの形式（例：06-0000-0000）でご入力ください。';
      }
      const emailTrimmed = formData.email.trim();
      if (!emailTrimmed) {
        nextErrors.email = '連絡先メールアドレスをご入力ください。';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
        nextErrors.email = '正しいメールアドレスの形式でご入力ください。';
      }
      if (!formData.preferredContactMethod) nextErrors.preferredContactMethod = 'ご希望の連絡方法を選択してください。';
      if (!formData.preferredTimeSlot) nextErrors.preferredTimeSlot = 'ご希望の連絡時間帯を選択してください。';
    }

    if (targetStep === 3 || targetStep === 'all') {
      if (!formData.billStatus) nextErrors.billStatus = '電気利用量明細添付の有無を選択してください。';
      if (!formData.privacyAgreed) nextErrors.privacyAgreed = '個人情報の取り扱い規約への同意が必要です。';
    }

    return nextErrors;
  };

  const handleNextStep = () => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : prev));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const allErrors = validateStep('all');
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      if (inputMode === 'guided') {
        if (
          allErrors.companyName ||
          allErrors.representativeName ||
          allErrors.address ||
          allErrors.facilityName ||
          allErrors.companyUrl
        ) {
          setStep(1);
        } else if (
          allErrors.contactName ||
          allErrors.contactKana ||
          allErrors.phone ||
          allErrors.email ||
          allErrors.preferredContactMethod ||
          allErrors.preferredTimeSlot
        ) {
          setStep(2);
        } else {
          setStep(3);
        }
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          websiteTrap,
        }),
      });

      const payload = (await response.json()) as InquiryApiResponse;

      if (!response.ok || !payload.ok) {
        setSubmitError(payload.error || '送信処理中にエラーが発生しました。入力内容をご確認のうえ再度お試しください。');
        return;
      }

      const record: SubmittedRecord = {
        referenceId: payload.referenceId || `GP-${Date.now().toString().slice(-6)}`,
        submittedAt: payload.submittedAt || new Date().toLocaleString('ja-JP'),
        delivered: Boolean(payload.delivered),
        autoReplySent: Boolean(payload.autoReplySent),
        data: { ...formData },
      };

      setSubmittedRecord(record);
      setPresetBanner(null);
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage clear errors
      }
    } catch {
      setSubmitError('通信エラーが発生しました。ネットワーク環境をご確認のうえ再度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildSummaryText = (record: SubmittedRecord): string => {
    const d = record.data;
    const servicesText = d.targetServices.map((s) => SERVICE_LABELS[s]).join(' / ');
    return [
      `【高圧電力紹介票・特別還元 登録控え】`,
      `受付番号：${record.referenceId}`,
      `受付日時：${record.submittedAt}`,
      `担当窓口：${STAFF_CONTACT_LABEL}`,
      `対象サービス：${servicesText}`,
      `---`,
      `企業名/屋号：${d.companyName}`,
      `代表者名：${d.representativeName}`,
      `所在地住所：${d.address}`,
      `利用施設名：${d.facilityName}`,
      d.companyUrl ? `企業URL：${d.companyUrl}` : null,
      `担当者名：${d.contactName}（${d.contactKana}）`,
      d.department ? `部署名：${d.department}` : null,
      `電話番号：${d.phone}`,
      `メールアドレス：${d.email}`,
      `希望連絡方法：${d.preferredContactMethod}`,
      `希望時間帯：${d.preferredTimeSlot}`,
      `電気利用量明細：${d.billStatus}`,
      d.notes ? `申し送り事項：${d.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopySummary = async () => {
    if (!submittedRecord) return;
    try {
      await navigator.clipboard.writeText(buildSummaryText(submittedRecord));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Fallback ignored gracefully
    }
  };

  const handleResetAll = () => {
    setFormData(INITIAL_FORM);
    setStep(1);
    setErrors({});
    setSubmitError(null);
    setSubmittedRecord(null);
    setPresetBanner(null);
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const rawPhoneDigits = formData.phone.replace(/[^0-9]/g, '');
  const canAutoHyphen =
    (rawPhoneDigits.length === 10 || rawPhoneDigits.length === 11) && !formData.phone.includes('-');

  return (
    <section id="application" className="py-16 lg:py-20 bg-[#F8F9FB]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#047857] tracking-wide mb-2">
              04. 無料試算・事前申請 · 所要時間 約2分
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1D3A] tracking-tight mb-2">
              高圧電力紹介票・特別還元 登録フォーム
            </h2>
            <p className="text-sm text-slate-600">
              パンフレット紹介票の規定項目に基づき、専任担当窓口（{STAFF_CONTACT_LABEL}）より迅速にご連絡・試算いたします。
            </p>
          </div>

          {!submittedRecord && (
            <div className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setInputMode('guided')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  inputMode === 'guided' ? 'bg-white text-[#0F1D3A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                3ステップ入力
              </button>
              <button
                type="button"
                onClick={() => setInputMode('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  inputMode === 'all' ? 'bg-white text-[#0F1D3A] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                全項目一覧入力
              </button>
            </div>
          )}
        </div>

        {/* Submission Confirmation Receipt */}
        {submittedRecord ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs">
            <div className="flex items-start gap-4 pb-6 border-b border-slate-200 mb-6">
              <CheckCircle2 className="w-8 h-8 text-[#047857] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono font-semibold text-[#047857] tabular-nums mb-1">
                  受付番号：{submittedRecord.referenceId} · {submittedRecord.submittedAt}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F1D3A] mb-2">
                  ご送信ありがとうございます。受付を完了しました。
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  ご入力いただきました内容に基づき、担当窓口：<strong>{STAFF_CONTACT_LABEL}</strong>
                  および提携担当会社より、ご希望の連絡方法（{submittedRecord.data.preferredContactMethod}）・時間帯（
                  {submittedRecord.data.preferredTimeSlot}）に合わせて順次ご連絡・試算のご案内をさせていただきます。
                  {submittedRecord.autoReplySent && ' ご入力のメールアドレス宛てに受付完了メールをお送りしました。'}
                </p>
              </div>
            </div>

            <div className="bg-[#F8F9FB] border border-slate-200 rounded-xl p-5 mb-6">
              <h4 className="text-sm font-bold text-[#0F1D3A] mb-4">ご登録内容の控え</h4>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500">ご相談対象サービス</dt>
                  <dd className="font-semibold text-[#0F1D3A]">
                    {submittedRecord.data.targetServices.map((s) => SERVICE_LABELS[s]).join(' / ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">企業名 / 屋号</dt>
                  <dd className="font-medium text-slate-900">{submittedRecord.data.companyName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">代表者名</dt>
                  <dd className="font-medium text-slate-900">{submittedRecord.data.representativeName}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500">所在地住所</dt>
                  <dd className="font-medium text-slate-900">{submittedRecord.data.address}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">高圧利用施設名 / 対象施設</dt>
                  <dd className="font-medium text-slate-900">{submittedRecord.data.facilityName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">ご担当者名</dt>
                  <dd className="font-medium text-slate-900">
                    {submittedRecord.data.contactName}（{submittedRecord.data.contactKana}）
                    {submittedRecord.data.department ? ` / ${submittedRecord.data.department}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">連絡先電話番号</dt>
                  <dd className="font-mono tabular-nums font-medium text-slate-900">{submittedRecord.data.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">連絡先メールアドレス</dt>
                  <dd className="font-medium text-slate-900 break-all">{submittedRecord.data.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">電気利用量明細添付の有無</dt>
                  <dd className="font-medium text-slate-900">{submittedRecord.data.billStatus}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">担当窓口（固定）</dt>
                  <dd className="font-semibold text-[#0F1D3A]">{STAFF_CONTACT_LABEL}</dd>
                </div>
                {submittedRecord.data.notes && (
                  <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                    <dt className="text-xs text-slate-500">申し送り事項</dt>
                    <dd className="text-slate-800 whitespace-pre-wrap mt-0.5">{submittedRecord.data.notes}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F1D3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {copiedSummary ? <Check className="w-4 h-4 text-[#047857]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSummary ? '受付控えをコピーしました' : '受付控えをテキストコピー'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F1D3A] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>別の施設・案件を続けて登録する</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-9 shadow-xs"
          >
            {/* Hidden honeypot field for spam protection */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="websiteTrap">Website</label>
              <input
                id="websiteTrap"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>

            {/* Preset Confirmation Strip */}
            {presetBanner && (
              <div className="mb-6 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-medium text-[#065F46] flex items-center justify-between gap-3">
                <span>{presetBanner}</span>
                <button
                  type="button"
                  onClick={() => setPresetBanner(null)}
                  className="text-xs underline shrink-0 cursor-pointer"
                >
                  閉じる
                </button>
              </div>
            )}

            {/* Server Error Notice */}
            {submitError && (
              <div className="mb-6 px-4 py-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-900 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Stepper Header for Guided Mode */}
            {inputMode === 'guided' && (
              <div className="mb-8 pb-6 border-b border-slate-200">
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  {[
                    { num: 1 as const, label: '企業・施設情報' },
                    { num: 2 as const, label: '担当者・連絡条件' },
                    { num: 3 as const, label: '明細確認・送信' },
                  ].map((s) => {
                    const isCurrent = step === s.num;
                    const isCompleted = step > s.num;
                    return (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => {
                          if (s.num < step) {
                            setStep(s.num);
                          }
                        }}
                        className={`text-left p-3 rounded-lg border transition-colors ${
                          isCurrent
                            ? 'bg-[#0F1D3A] border-[#0F1D3A] text-white'
                            : isCompleted
                            ? 'bg-emerald-50 border-emerald-200 text-[#065F46] cursor-pointer hover:bg-emerald-100/70'
                            : 'bg-slate-50 border-slate-200 text-slate-400 cursor-default'
                        }`}
                      >
                        <div className="text-[11px] font-mono font-semibold tabular-nums">
                          STEP 0{s.num} {isCompleted ? '✓' : ''}
                        </div>
                        <div className="text-xs sm:text-sm font-bold mt-0.5 truncate">{s.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 1: Target Services + ① ご紹介企業情報 */}
            {(inputMode === 'all' || step === 1) && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-[#0F1D3A] mb-2">
                    ご希望の還元・相談項目（複数選択可）
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ALL_SERVICES.map((service) => {
                      const active = formData.targetServices.includes(service);
                      return (
                        <button
                          key={service}
                          type="button"
                          onClick={() => toggleService(service)}
                          className={`px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            active
                              ? 'bg-emerald-50 border-[#047857] text-[#065F46]'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span>{SERVICE_LABELS[service]}</span>
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              active ? 'bg-[#047857] border-[#047857] text-white' : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <h3 className="text-base font-bold text-[#0F1D3A] mb-4">1. ご紹介企業情報</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                    <div>
                      <label htmlFor="companyName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        企業名 / 屋号 <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        value={formData.companyName}
                        onChange={(e) => updateField('companyName', e.target.value)}
                        placeholder="例：株式会社サンプル"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                          errors.companyName ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                        }`}
                      />
                      {errors.companyName && <p className="text-xs text-rose-700 mt-1">{errors.companyName}</p>}
                    </div>

                    <div>
                      <label htmlFor="representativeName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        代表者名 <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                      </label>
                      <input
                        id="representativeName"
                        type="text"
                        value={formData.representativeName}
                        onChange={(e) => updateField('representativeName', e.target.value)}
                        placeholder="例：代表取締役 山田 太郎"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                          errors.representativeName ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                        }`}
                      />
                      {errors.representativeName && (
                        <p className="text-xs text-rose-700 mt-1">{errors.representativeName}</p>
                      )}
                    </div>
                  </div>

                  <div className="mb-5">
                    <label htmlFor="address" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      所在地住所 <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                    </label>
                    <input
                      id="address"
                      type="text"
                      value={formData.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="例：大阪府大阪市北区豊崎4-6-3"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                        errors.address ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                      }`}
                    />
                    {errors.address && <p className="text-xs text-rose-700 mt-1">{errors.address}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="facilityName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        高圧利用施設名（または対象店舗・施設名）{' '}
                        <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                      </label>
                      <input
                        id="facilityName"
                        type="text"
                        value={formData.facilityName}
                        onChange={(e) => updateField('facilityName', e.target.value)}
                        placeholder="例：本社ビル / 第一工場 / 店舗"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                          errors.facilityName ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                        }`}
                      />
                      {errors.facilityName && <p className="text-xs text-rose-700 mt-1">{errors.facilityName}</p>}
                    </div>

                    <div>
                      <label htmlFor="companyUrl" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        企業URL <span className="text-slate-500 text-xs font-medium ml-1">任意</span>
                      </label>
                      <input
                        id="companyUrl"
                        type="url"
                        value={formData.companyUrl}
                        onChange={(e) => updateField('companyUrl', e.target.value)}
                        placeholder="例：https://example.com"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                          errors.companyUrl ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                        }`}
                      />
                      {errors.companyUrl && <p className="text-xs text-rose-700 mt-1">{errors.companyUrl}</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: ② ご紹介企業 担当者情報 + ③ ご希望の連絡条件 */}
            {(inputMode === 'all' || step === 2) && (
              <div className={inputMode === 'all' ? 'mt-9 pt-7 border-t border-slate-200 space-y-6' : 'space-y-6'}>
                <div>
                  <h3 className="text-base font-bold text-[#0F1D3A] mb-4">2. ご紹介企業 担当者情報</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                    <div>
                      <label htmlFor="contactName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        担当者名 <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                      </label>
                      <input
                        id="contactName"
                        type="text"
                        value={formData.contactName}
                        onChange={(e) => updateField('contactName', e.target.value)}
                        placeholder="例：佐藤 一郎"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                          errors.contactName ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                        }`}
                      />
                      {errors.contactName && <p className="text-xs text-rose-700 mt-1">{errors.contactName}</p>}
                    </div>

                    <div>
                      <label htmlFor="contactKana" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        担当者名（フリガナ） <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                      </label>
                      <input
                        id="contactKana"
                        type="text"
                        value={formData.contactKana}
                        onChange={(e) => updateField('contactKana', e.target.value)}
                        placeholder="例：サトウ イチロウ"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                          errors.contactKana ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                        }`}
                      />
                      {errors.contactKana && <p className="text-xs text-rose-700 mt-1">{errors.contactKana}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                    <div>
                      <label htmlFor="department" className="block text-sm font-semibold text-slate-800 mb-1.5">
                        部署名 <span className="text-slate-500 text-xs font-medium ml-1">任意</span>
                      </label>
                      <input
                        id="department"
                        type="text"
                        value={formData.department}
                        onChange={(e) => updateField('department', e.target.value)}
                        placeholder="例：総務部 / 施設管理課"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#0F1D3A] focus:ring-2 focus:ring-[#0F1D3A]/20"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="phone" className="block text-sm font-semibold text-slate-800">
                          連絡先電話番号（半角ハイフンあり）{' '}
                          <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                        </label>
                        {canAutoHyphen && (
                          <button
                            type="button"
                            onClick={() => updateField('phone', formatPhoneWithHyphens(formData.phone))}
                            className="text-xs font-semibold text-[#047857] underline cursor-pointer"
                          >
                            ハイフン自動補正
                          </button>
                        )}
                      </div>
                      <input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        onBlur={() => {
                          if (canAutoHyphen) {
                            updateField('phone', formatPhoneWithHyphens(formData.phone));
                          }
                        }}
                        placeholder="例：06-0000-0000"
                        className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                          errors.phone ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                        }`}
                      />
                      {errors.phone && <p className="text-xs text-rose-700 mt-1">{errors.phone}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      連絡先メールアドレス（返信先） <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="例：info@example.com"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F1D3A]/20 ${
                        errors.email ? 'border-rose-500' : 'border-slate-300 focus:border-[#0F1D3A]'
                      }`}
                    />
                    {errors.email && <p className="text-xs text-rose-700 mt-1">{errors.email}</p>}
                  </div>
                </div>

                {/* ③ ご希望の連絡条件 */}
                <div className="pt-6 border-t border-slate-200 space-y-5">
                  <h3 className="text-base font-bold text-[#0F1D3A]">3. ご希望の連絡条件</h3>

                  <div>
                    <p className="text-sm font-semibold text-slate-800 mb-2">
                      ご希望の連絡方法 <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {CONTACT_METHODS.map((method) => {
                        const active = formData.preferredContactMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => updateField('preferredContactMethod', method)}
                            className={`px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0F1D3A] border-[#0F1D3A] text-white'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {method}
                          </button>
                        );
                      })}
                    </div>
                    {errors.preferredContactMethod && (
                      <p className="text-xs text-rose-700 mt-1.5">{errors.preferredContactMethod}</p>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800 mb-2">
                      ご希望の連絡時間帯 <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {TIME_SLOTS.map((slot) => {
                        const active = formData.preferredTimeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => updateField('preferredTimeSlot', slot)}
                            className={`px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0F1D3A] border-[#0F1D3A] text-white'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                    {errors.preferredTimeSlot && (
                      <p className="text-xs text-rose-700 mt-1.5">{errors.preferredTimeSlot}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: ④ 明細状況・申し送り事項 + 規約同意 */}
            {(inputMode === 'all' || step === 3) && (
              <div className={inputMode === 'all' ? 'mt-9 pt-7 border-t border-slate-200 space-y-6' : 'space-y-6'}>
                <h3 className="text-base font-bold text-[#0F1D3A]">4. 明細状況・申し送り事項</h3>

                <div>
                  <p className="text-sm font-semibold text-slate-800 mb-2">
                    電気利用量明細添付の有無 <span className="text-rose-700 text-xs font-bold ml-1">必須</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => updateField('billStatus', 'あり')}
                      className={`p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                        formData.billStatus === 'あり'
                          ? 'bg-emerald-50 border-[#047857] text-[#065F46]'
                          : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-sm font-bold">あり（手元にあり／メール等で送付可能）</div>
                      <div className="text-xs mt-1 opacity-80">※個別試算が最もスムーズに進みます</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateField('billStatus', 'なし')}
                      className={`p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                        formData.billStatus === 'なし'
                          ? 'bg-[#0F1D3A] border-[#0F1D3A] text-white'
                          : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-sm font-bold">なし（現在準備中）</div>
                      <div className="text-xs mt-1 opacity-80">担当窓口より明細の確認方法をご案内します</div>
                    </button>
                  </div>
                  {errors.billStatus && <p className="text-xs text-rose-700 mt-1.5">{errors.billStatus}</p>}
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    申し送り事項（備考・補足事項） <span className="text-slate-500 text-xs font-medium ml-1">任意</span>
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    placeholder="記入例：3月までが契約期間です。他の企業からも提案が来ています。"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#0F1D3A] focus:ring-2 focus:ring-[#0F1D3A]/20"
                  />
                </div>

                <div>
                  <label htmlFor="staffContact" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    担当窓口（固定）
                  </label>
                  <input
                    id="staffContact"
                    type="text"
                    value={STAFF_CONTACT_LABEL}
                    readOnly
                    className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 bg-slate-100 text-slate-700"
                  />
                </div>

                {/* Mini Pre-Submit Review in Guided Mode */}
                {inputMode === 'guided' && (
                  <div className="bg-[#F8F9FB] border border-slate-200 rounded-lg p-4 text-xs text-slate-700 space-y-1.5">
                    <p className="font-bold text-[#0F1D3A] mb-1">入力内容クイック確認</p>
                    <p>
                      企業・施設：{formData.companyName || '未入力'}（代表：{formData.representativeName || '未入力'}） /{' '}
                      {formData.facilityName || '未入力'}
                    </p>
                    <p>
                      ご担当者：{formData.contactName || '未入力'} · TEL：{formData.phone || '未入力'} · 返信先：
                      {formData.email || '未入力'}
                    </p>
                  </div>
                )}

                {/* Privacy Policy Consent Box */}
                <div className="bg-[#F8F9FB] border border-slate-200 rounded-xl p-5 text-xs text-slate-600 leading-relaxed">
                  <p className="font-bold text-slate-900 mb-1.5">個人情報の取り扱いに関する規約</p>
                  <p>
                    ご入力いただいた情報は、個人情報の保護に関する法律（個人情報保護法）に基づき適正に管理いたします。本お申込みにより取得した情報は、試算作成、説明会のご案内、および各還元制度を提供する提携各社（新電力事業者・決済代行事業者・通信事業者）ならびに担当窓口の専任担当からの直接のご連絡・コンサルティング業務にのみ利用し、目的外利用は一切行いません。
                  </p>
                  <p className="mt-2">
                    詳細は
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="text-[#0F1D3A] font-bold underline mx-1 cursor-pointer"
                    >
                      個人情報保護方針の全文（{HOST_ORGANIZATION}）
                    </button>
                    をご確認ください。
                  </p>

                  <label className="mt-4 pt-3.5 border-t border-slate-200 flex items-center gap-2.5 text-sm font-bold text-[#0F1D3A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.privacyAgreed}
                      onChange={(e) => updateField('privacyAgreed', e.target.checked)}
                      className="w-4 h-4 accent-[#047857] rounded cursor-pointer"
                    />
                    <span>個人情報の取り扱い規約に同意して送信する（必須）</span>
                  </label>
                  {errors.privacyAgreed && <p className="text-xs text-rose-700 mt-1.5 font-medium">{errors.privacyAgreed}</p>}
                </div>
              </div>
            )}

            {/* Navigation & Submit Footer */}
            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {inputMode === 'guided' && step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : prev))}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>前のステップへ戻る</span>
                </button>
              ) : (
                <div className="text-xs text-slate-500">
                  ※事前試算・ご相談は一切無料です（入力内容は自動保存されます）
                </div>
              )}

              {inputMode === 'guided' && step < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-white bg-[#0F1D3A] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <span>次へ進む（STEP 0{step + 1}）</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-bold text-white bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>送信しています...</span>
                    </>
                  ) : (
                    <span>入力内容を送信して担当窓口（ガイアプランニング 鮎沢）より試算連絡を受け取る</span>
                  )}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
