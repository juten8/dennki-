import { useState } from 'react';
import { ArrowRight, Check, FileText } from 'lucide-react';
import {
  CustomerSegment,
  HOST_ORGANIZATION,
  ServiceInterest,
  SimulatorSelection,
  STAFF_CONTACT_LABEL,
} from '../types/campaign';

interface HeroSectionProps {
  onApplySimulator: (selection: SimulatorSelection) => void;
  onOpenSeminar: () => void;
}

const SEGMENTS: { id: CustomerSegment; label: string; sub: string }[] = [
  { id: 'corporate_low', label: '店舗・法人（低圧）', sub: '飲食店・小売・サロン・事務所' },
  { id: 'corporate_high', label: '工場・大型施設（高圧）', sub: 'ビル・工場・医療機関・宿泊施設' },
  { id: 'individual', label: '個人宅・フリーランス', sub: 'ご自宅の電気・通信の見直し' },
];

export function HeroSection({ onApplySimulator, onOpenSeminar }: HeroSectionProps) {
  const [segment, setSegment] = useState<CustomerSegment>('corporate_low');
  const [includeElectricity, setIncludeElectricity] = useState(true);
  const [includeCashless, setIncludeCashless] = useState(true);
  const [includeTelecom, setIncludeTelecom] = useState(false);
  const [hasBillReady, setHasBillReady] = useState(true);

  const handleSegmentChange = (next: CustomerSegment) => {
    setSegment(next);
    if (next === 'individual') {
      setIncludeCashless(false);
    }
  };

  const getSelectedInterests = (): ServiceInterest[] => {
    const list: ServiceInterest[] = [];
    if (includeElectricity) {
      list.push(segment === 'corporate_high' ? 'electricity_high' : 'electricity_low');
    }
    if (includeCashless && segment !== 'individual') {
      list.push('cashless');
    }
    if (includeTelecom) {
      list.push('telecom');
    }
    if (list.length === 0) {
      list.push(segment === 'corporate_high' ? 'electricity_high' : 'electricity_low');
    }
    return list;
  };

  const handleProceedToForm = () => {
    onApplySimulator({
      segment,
      interests: getSelectedInterests(),
      hasBillReady,
    });
  };

  const primaryRebateHeadline =
    segment === 'corporate_high'
      ? '電気代明細で優先試算'
      : segment === 'corporate_low'
      ? '最大 24,000円 割引'
      : '最大 20,000円 割引';

  const primaryRebateDetail =
    segment === 'corporate_high'
      ? 'プレローンチ事前受付中（正式開始前に個別最適プランを優先提示）'
      : segment === 'corporate_low'
      ? '法人・店舗低圧：毎月最大6,000円 × 4カ月間（2回目〜5回目請求へ直接適用）'
      : '個人宅低圧：毎月最大5,000円 × 4カ月間（2回目〜5回目請求へ直接適用）';

  return (
    <section id="top" className="bg-[#0F1D3A] text-white border-b border-slate-800">
      {/* Slim editorial notice strip (non-sticky to preserve mobile viewport) */}
      <div className="border-b border-white/10 bg-[#0A1428]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-amber-300">電力（低圧・高圧）直接還元</span>
            <span aria-hidden="true" className="text-slate-600">/</span>
            <span className="font-semibold text-white">店舗キャッシュレス導入（端末0円・手数料2%台〜）＆ 通信・スマホ割引</span>
          </div>
          <span className="text-amber-200/90 font-medium shrink-0">
            ※キャンペーンは予告なく早期終了する可能性があります
          </span>
        </div>
      </div>

      {/* Main Asymmetric Hero Split */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left 7 columns: Value Proposition & Trust Anchor */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs sm:text-sm font-medium text-amber-300 tracking-wide mb-4">
                固定費の見直しから事業資金を手元に残すダイレクト支援 · 対象：事業者・店舗・工場・個人宅
              </p>

              <h1
                className="font-bold tracking-tight text-white leading-[1.32] mb-6"
                style={{ fontSize: 'clamp(1.85rem, 3.4vw, 3rem)' }}
              >
                単なる値引きではなく、
                <br className="hidden sm:inline" />
                <span className="text-amber-300">事業資金を手元に残す</span>
                <br />
                オーナー直接口座還元制度
              </h1>

              <p className="text-[15px] sm:text-base text-slate-300 leading-relaxed max-w-2xl mb-8">
                仲介マージンを排除し、事業者・店舗・工場・個人宅へ直接資金還元を実施。
                電気料金の大幅な削減から、店舗キャッシュレス決済端末の完全0円化・手数料2%台〜での無停止乗換、通信・スマホ特別還元までを専任窓口で一本化します。
              </p>

              {/* Direct Rebate Mechanism Visual Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 pt-6 border-t border-white/10">
                <div>
                  <p className="text-xs font-medium text-slate-400 mb-1">従来の固定費契約</p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    複数の代理店・仲介マージンが上乗せされ、端末導入費や高額な決済手数料・電気代が事業資金を圧迫。
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-300 mb-1">当事務局の直接還元スキーム</p>
                  <p className="text-sm text-white leading-relaxed">
                    仲介コストを徹底排除し、請求額の直接割引・端末0円提供・最安水準の料率でオーナー様の手元資金を防衛。
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <a
                  href="#application"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#047857] hover:bg-[#059669] rounded-lg transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <span>無料試算・登録フォームへ進む</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={onOpenSeminar}
                  className="inline-flex items-center justify-center px-5 py-3.5 text-sm font-semibold text-amber-200 hover:text-white border border-white/20 hover:border-white/40 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  毎週水曜20時 オンライン説明会を見る
                </button>
              </div>

              <div className="pt-4 border-t border-white/10 text-xs sm:text-sm text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  電力・決済 担当窓口：<strong className="text-white font-semibold">{STAFF_CONTACT_LABEL}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>運営・受付窓口：{HOST_ORGANIZATION}</span>
              </div>
            </div>
          </div>

          {/* Right 5 columns: Interactive 30-Second Benefit & Eligibility Diagnostic */}
          <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-200 mb-5">
                <h2 className="text-lg font-bold text-[#0F1D3A]">30秒 還元プラン診断</h2>
                <span className="text-xs font-medium text-slate-500 whitespace-nowrap">無料・入力不要</span>
              </div>

              {/* Step 1: Segment selector */}
              <div className="mb-5">
                <p className="text-xs font-semibold text-slate-700 mb-2.5">1. ご契約区分をお選びください</p>
                <div className="grid grid-cols-1 gap-2">
                  {SEGMENTS.map((item) => {
                    const active = segment === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSegmentChange(item.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors duration-150 cursor-pointer flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-[#0F1D3A] border-[#0F1D3A] text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold leading-snug">{item.label}</div>
                          <div className={`text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                            {item.sub}
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                            active ? 'border-amber-300 bg-amber-300 text-[#0F1D3A]' : 'border-slate-300 bg-white'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Services of interest */}
              <div className="mb-5">
                <p className="text-xs font-semibold text-slate-700 mb-2.5">2. 検討中の見直し項目（複数選択可）</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setIncludeElectricity((v) => !v)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      includeElectricity
                        ? 'bg-emerald-50 border-[#047857] text-[#065F46]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {includeElectricity ? '✓ ' : ''}電力直接還元
                  </button>
                  {segment !== 'individual' && (
                    <button
                      type="button"
                      onClick={() => setIncludeCashless((v) => !v)}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        includeCashless
                          ? 'bg-emerald-50 border-[#047857] text-[#065F46]'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {includeCashless ? '✓ ' : ''}キャッシュレス導入
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIncludeTelecom((v) => !v)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      includeTelecom
                        ? 'bg-emerald-50 border-[#047857] text-[#065F46]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {includeTelecom ? '✓ ' : ''}通信・スマホ割引
                  </button>
                </div>
              </div>

              {/* Step 3: Electricity bill status */}
              <div className="mb-5">
                <p className="text-xs font-semibold text-slate-700 mb-2">3. 電気料金の明細はお手元にありますか？</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setHasBillReady(true)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      hasBillReady
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    明細あり（優先試算）
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasBillReady(false)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      !hasBillReady
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    これから準備
                  </button>
                </div>
              </div>

              {/* Diagnostic Result Output */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-5 space-y-2.5">
                <p className="text-xs font-semibold text-slate-500">ご選択条件の適用メリット</p>
                {includeElectricity && (
                  <div>
                    <div className="text-xl font-bold text-[#0F1D3A] font-mono tabular-nums">
                      {primaryRebateHeadline}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{primaryRebateDetail}</p>
                  </div>
                )}
                {includeCashless && segment !== 'individual' && (
                  <div className={includeElectricity ? 'pt-2.5 border-t border-slate-200' : ''}>
                    <div className="text-sm font-bold text-[#047857]">
                      決済端末 初期・端末・月額 0円 ／ 手数料 2%台〜
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      stera terminal（据置型・モバイル型）を無停止で安心乗換
                    </p>
                  </div>
                )}
                {includeTelecom && (
                  <div className="pt-2.5 border-t border-slate-200">
                    <div className="text-sm font-bold text-[#0F1D3A]">通信回線・スマホ特別還元 併用可</div>
                    <p className="text-xs text-slate-600 mt-0.5">店舗・事業所・個人向けの割引プランを併せて試算</p>
                  </div>
                )}
                {hasBillReady && (
                  <p className="text-xs text-[#047857] font-medium flex items-center gap-1.5 pt-1">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span>明細をお持ちのため、最短ルートで個別試算をご案内できます</span>
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToForm}
              className="w-full py-3.5 px-4 text-sm font-bold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
            >
              <span>この診断内容で無料試算フォームへ進む</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Full-Width Key Quantitative Proof Strip Below Hero Split */}
        <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs text-slate-400 mb-1">01. 低圧電力 直接割引（法人 / 個人）</p>
            <p className="text-2xl font-bold text-white font-mono tabular-nums">
              最大 24,000円 <span className="text-sm font-sans font-medium text-slate-300">/ 4カ月間</span>
            </p>
            <p className="text-xs text-slate-300 mt-1">
              法人 毎月最大6,000円×4回（個人は最大20,000円）を請求額から直接差引
            </p>
          </div>
          <div className="md:border-l md:border-white/10 md:pl-6">
            <p className="text-xs text-slate-400 mb-1">02. 店舗キャッシュレス導入コスト</p>
            <p className="text-2xl font-bold text-amber-300 font-mono tabular-nums">
              初期・端末・月額 0円
            </p>
            <p className="text-xs text-slate-300 mt-1">
              一般業種 手数料2%台〜 · 利用中端末の解約不要で無停止切替に対応
            </p>
          </div>
          <div className="md:border-l md:border-white/10 md:pl-6">
            <p className="text-xs text-slate-400 mb-1">03. 高圧電力 プレローンチ優先受付</p>
            <p className="text-2xl font-bold text-white">明細提出で個別優先試算</p>
            <p className="text-xs text-slate-300 mt-1">
              工場・大型施設・ビルの切替審査を見据え、正式開始前から優先受領
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
