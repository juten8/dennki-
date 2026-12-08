import { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { ServiceInterest } from '../types/campaign';

interface CashlessSectionProps {
  onSelectServiceForForm: (services: ServiceInterest[], note?: string) => void;
}

interface IndustryCheckItem {
  id: string;
  label: string;
  eligible: boolean;
  detail: string;
}

const INDUSTRY_ITEMS: IndustryCheckItem[] = [
  { id: 'food', label: '飲食店・カフェ', eligible: true, detail: '対象業種です。据置型・テーブル会計用モバイル型のどちらもお選びいただけます。' },
  { id: 'retail', label: '小売店・物販', eligible: true, detail: '対象業種です。クレジットカード・PayPay・電子マネー・交通系ICを1台で完結できます。' },
  { id: 'hair', label: '理容室・美容室', eligible: true, detail: '対象業種です。※エステメニュー（脱毛・フェイシャル・痩身等）や回数券がないことが条件となります。' },
  { id: 'nail', label: 'ネイル・まつげサロン', eligible: true, detail: '対象業種です。※エステメニューおよび前払い回数券・コースを含まない場合に限ります。' },
  { id: 'clinic', label: '病院・クリニック・整骨院・動物病院', eligible: true, detail: '対象業種です。※医療機関コードがあり、医療脱毛や前払い（矯正歯科・回数券等）がない場合に限ります。' },
  { id: 'hotel', label: '宿泊業（ホテル・旅館）・タクシー・レジャー', eligible: true, detail: '対象業種です。インバウンド向けタッチ決済やモバイル決済にも対応しています。' },
  { id: 'esthe', label: 'エステ・脱毛・痩身メニューを含む店舗', eligible: false, detail: '業態を問わずエステメニュー（脱毛・フェイシャル・痩身等）を含む店舗はキャッシュレス導入のお申込み対象外となります。' },
  { id: 'prepaid', label: '回数券・コース・前払いメニューあり', eligible: false, detail: '前払いメニュー（回数券、コース、矯正歯科、入院前の一時金等）を含む場合はお申込み対象外となります。' },
  { id: 'night', label: 'スナック・クラブ・キャバレー・風俗店', eligible: false, detail: '規定によりキャッシュレス決済のお申込み対象外となります。' },
];

interface BrandSpec {
  name: string;
  surfaceClass: string;
  textClass: string;
  topBarColor: string;
}

const BRAND_GROUPS: { category: string; accentClass: string; brands: BrandSpec[] }[] = [
  {
    category: 'クレジットカード（6ブランド）',
    accentClass: 'text-indigo-900',
    brands: [
      { name: 'VISA', surfaceClass: 'bg-[#F4F6FC] border-[#CBD5F0]', textClass: 'text-[#1A1F71]', topBarColor: '#1A1F71' },
      { name: 'Mastercard', surfaceClass: 'bg-[#FDF5F3] border-[#F2CFC7]', textClass: 'text-[#B91C1C]', topBarColor: '#DC2626' },
      { name: 'JCB', surfaceClass: 'bg-[#F2F9F6] border-[#BFE3D2]', textClass: 'text-[#006A38]', topBarColor: '#007940' },
      { name: 'AMEX', surfaceClass: 'bg-[#F2F8FD] border-[#C1DCF5]', textClass: 'text-[#015CA8]', topBarColor: '#016FD0' },
      { name: 'Diners Club', surfaceClass: 'bg-[#F3F7FB] border-[#C5D8EC]', textClass: 'text-[#004A99]', topBarColor: '#004A99' },
      { name: 'DISCOVER', surfaceClass: 'bg-[#FEF7F0] border-[#F6D5B8]', textClass: 'text-[#C2410C]', topBarColor: '#EA580C' },
    ],
  },
  {
    category: 'QR決済（1ブランド）',
    accentClass: 'text-rose-900',
    brands: [
      { name: 'PayPay', surfaceClass: 'bg-[#FFF3F5] border-[#F6C8D1]', textClass: 'text-[#BE123C]', topBarColor: '#E11D48' },
    ],
  },
  {
    category: '電子マネー（5ブランド）',
    accentClass: 'text-teal-900',
    brands: [
      { name: 'iD', surfaceClass: 'bg-[#F3F6FB] border-[#C5D4EE]', textClass: 'text-[#1B4F9B]', topBarColor: '#1B4F9B' },
      { name: '楽天Edy', surfaceClass: 'bg-[#FDF4F4] border-[#EFCBC9]', textClass: 'text-[#A61B1B]', topBarColor: '#BF0000' },
      { name: 'WAON', surfaceClass: 'bg-[#F1F9FD] border-[#BFE2F5]', textClass: 'text-[#0369A1]', topBarColor: '#0284C7' },
      { name: 'nanaco', surfaceClass: 'bg-[#F5FAF0] border-[#CEE5B6]', textClass: 'text-[#4D7C0F]', topBarColor: '#65A30D' },
      { name: '交通系IC', surfaceClass: 'bg-[#F2FAF6] border-[#BCE3CE]', textClass: 'text-[#047857]', topBarColor: '#059669' },
    ],
  },
];

export function CashlessSection({ onSelectServiceForForm }: CashlessSectionProps) {
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('food');

  const selectedIndustry = INDUSTRY_ITEMS.find((item) => item.id === selectedIndustryId) ?? INDUSTRY_ITEMS[0];

  return (
    <section id="cashless" className="py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Editorial Section Header */}
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold text-[#047857] tracking-wide mb-2">
            01. 店舗キャッシュレス決済導入 · 対象：店舗事業者様
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1D3A] tracking-tight mb-3">
            初期・端末・月額すべて0円。手数料2%台〜でキャッシュフローを防衛
          </h2>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            最新オールインワン端末（stera terminal）の無償提供と業界最安水準の決済手数料により、毎月の見えないコストを削減。現在ご利用中の端末を解約せずに無停止で切替できるため、売上機会を一切損ないません。
          </p>
        </div>

        {/* 3 Core Benefits Strip (Clean Hairline Layout) */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-y border-slate-200 divide-y md:divide-y-0 md:divide-x divide-slate-200 mb-14">
          <div className="py-6 md:pr-8">
            <p className="text-xs font-semibold text-[#047857] mb-2">完全無料導入</p>
            <p className="text-3xl font-bold text-[#047857] font-mono tabular-nums mb-2">3つの 0円</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              初期費用・端末代金・月額費用がすべて0円。導入時のまとまった資金負担をなくします。
            </p>
          </div>
          <div className="py-6 md:px-8">
            <p className="text-xs font-semibold text-[#B45309] mb-2">業界最安水準</p>
            <p className="text-3xl font-bold text-[#B45309] font-mono tabular-nums mb-2">
              2%台〜 <span className="text-sm font-sans font-medium text-slate-500">（一般業種）</span>
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              毎月の売上から引かれる決済手数料を大幅に圧縮。※一定条件を満たした場合の料率（申込内容で変動）。
            </p>
          </div>
          <div className="py-6 md:pl-8">
            <p className="text-xs font-semibold text-[#1E3A8A] mb-2">安心の無停止乗換</p>
            <p className="text-3xl font-bold text-[#0F1D3A] mb-2">解約不要で切替</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              利用中端末の事前解約は不要。新端末の到着・動作確認後に切り替えられるためレジが止まりません。
            </p>
          </div>
        </div>

        {/* Terminal Lineup + Supported Brands (Asymmetric 2-column layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14">
          {/* Terminal Types (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#0F1D3A] mb-1">選べる2タイプの最新端末（stera terminal）</h3>
              <p className="text-sm text-slate-600">店舗のオペレーションやレジ環境に合わせて最適な機種を選択できます。</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Countertop Terminal */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="h-28 mb-4 rounded-lg bg-gradient-to-br from-slate-50 via-white to-sky-50/70 border border-slate-200/80 flex items-center justify-center">
                    <svg viewBox="0 0 140 88" className="w-32 h-20" aria-hidden="true">
                      <rect x="26" y="14" width="88" height="54" rx="8" fill="#0F1D3A" />
                      <rect x="34" y="21" width="48" height="34" rx="4" fill="#1E3A5F" />
                      <rect x="88" y="21" width="18" height="34" rx="3" fill="#E2E8F0" />
                      <path d="M48 38 L55 45 L68 31" stroke="#34D399" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M22 72 H118" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                      <rect x="44" y="68" width="52" height="5" rx="2" fill="#334155" />
                    </svg>
                  </div>
                  <h4 className="text-base font-bold text-[#0F1D3A] mb-2">据置型端末（stera terminal）</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    最新の非接触型タッチ決済対応。オールインワン設計でカウンター周りがスッキリ収まり、暗証番号が見えない安心設計です。
                  </p>
                </div>
                <p className="text-xs font-medium text-slate-500 mt-4 pt-3 border-t border-slate-200">
                  おすすめ：飲食店レジ・小売店・クリニック受付
                </p>
              </div>

              {/* Mobile Terminal */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="h-28 mb-4 rounded-lg bg-gradient-to-br from-amber-50/50 via-white to-emerald-50/60 border border-slate-200/80 flex items-center justify-center">
                    <svg viewBox="0 0 140 88" className="w-32 h-20" aria-hidden="true">
                      <rect x="48" y="8" width="44" height="72" rx="8" fill="#0F1D3A" />
                      <rect x="54" y="15" width="32" height="44" rx="4" fill="#1E3A5F" />
                      <circle cx="70" cy="68" r="4" fill="#94A3B8" />
                      <path d="M62 36 Q70 28 78 36" stroke="#FBBF24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                      <path d="M65 41 Q70 36 75 41" stroke="#FBBF24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                      <circle cx="70" cy="45" r="2" fill="#FBBF24" />
                    </svg>
                  </div>
                  <h4 className="text-base font-bold text-[#0F1D3A] mb-2">モバイル型端末（stera terminal）</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    クレジット・電子マネー・QRが1台で完結。客席でのテーブル会計やキッチンカー、屋外イベント・出張対応に最適です。
                  </p>
                </div>
                <p className="text-xs font-medium text-slate-500 mt-4 pt-3 border-t border-slate-200">
                  おすすめ：テーブル会計・移動販売・タクシー
                </p>
              </div>
            </div>
          </div>

          {/* 12 Strictly Flyer-Listed Brands (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#F8F9FB] border border-slate-200 rounded-xl p-6">
            <div>
              <h3 className="text-base font-bold text-[#0F1D3A] mb-1">対応キャッシュレスブランド一覧</h3>
              <p className="text-xs text-slate-500 mb-5">チラシ掲載ブランド限定（全12ブランド対応）</p>

              <div className="space-y-5">
                {BRAND_GROUPS.map((group) => (
                  <div key={group.category}>
                    <p className={`text-xs font-semibold mb-2.5 ${group.accentClass}`}>{group.category}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
                      {group.brands.map((brand) => (
                        <div
                          key={brand.name}
                          className={`relative overflow-hidden rounded-lg border px-3 py-2.5 text-center text-xs font-bold tracking-tight ${brand.surfaceClass} ${brand.textClass}`}
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-[3px] opacity-80"
                            style={{ backgroundColor: brand.topBarColor }}
                          />
                          {brand.name}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-500 mt-5 pt-4 border-t border-slate-200 leading-relaxed">
              ※上記12ブランド以外の対応可否や詳細な決済料率については、業種・申込内容に応じて専任担当よりご案内いたします。
            </p>
          </div>
        </div>

        {/* Interactive Industry Eligibility Checker */}
        <div className="bg-[#F8F9FB] border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
            <div>
              <h3 className="text-lg font-bold text-[#0F1D3A] mb-1">業種別 導入可否クイック確認</h3>
              <p className="text-sm text-slate-600">
                お申込み前にご自身の業種を選択して、キャッシュレス導入の対象可否をご確認ください。
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500">タップして判定結果を表示</span>
          </div>

          {/* Interactive industry buttons */}
          <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="業種選択">
            {INDUSTRY_ITEMS.map((item) => {
              const isSelected = item.id === selectedIndustryId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIndustryId(item.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#0F1D3A] border-[#0F1D3A] text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Result Panel */}
          <div
            className={`rounded-lg border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 ${
              selectedIndustry.eligible
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-rose-50/70 border-rose-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {selectedIndustry.eligible ? (
                <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-sm font-bold mb-1 ${
                    selectedIndustry.eligible ? 'text-[#065F46]' : 'text-rose-900'
                  }`}
                >
                  {selectedIndustry.eligible
                    ? `判定：お申込み対象業種です（${selectedIndustry.label}）`
                    : `判定：キャッシュレス決済はお申込み不可業種です（${selectedIndustry.label}）`}
                </p>
                <p className={`text-xs sm:text-sm leading-relaxed ${selectedIndustry.eligible ? 'text-emerald-900/90' : 'text-rose-900/90'}`}>
                  {selectedIndustry.detail}
                </p>
              </div>
            </div>

            {selectedIndustry.eligible ? (
              <button
                type="button"
                onClick={() =>
                  onSelectServiceForForm(
                    ['cashless', 'electricity_low'],
                    `店舗キャッシュレス導入（業種：${selectedIndustry.label}）および電力見直しの詳細相談希望。`
                  )
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>この業種で導入相談する</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onSelectServiceForForm(
                    ['electricity_low', 'telecom'],
                    `電力直接還元・通信割引についての相談希望（業種：${selectedIndustry.label}）。`
                  )
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0F1D3A] bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>電力・通信の直接還元を相談する</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Complete Official Reference List (Flyer Exact Compliance) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-200 text-xs leading-relaxed">
            <div>
              <p className="font-bold text-[#065F46] mb-1.5">主な対象業種（一覧）</p>
              <p className="text-slate-700">
                小売り / 飲食店 / 理容室 / 美容室 / ネイルサロン / まつげサロン / 動物病院 / 整骨院 / 病院・クリニック / 宿泊業（ホテル・旅館） / タクシー / 体験・レジャー施設など
              </p>
            </div>
            <div>
              <p className="font-bold text-rose-800 mb-1.5">お申込み不可業種（必ずご確認ください）</p>
              <p className="text-slate-700">
                エステサロン / エステメニュー（脱毛・フェイシャル・痩身等）を含む店舗（業態問わず） / 医療機関コードのない病院・クリニック / 前払いメニュー（回数券、コース、矯正歯科、入院前の一時金等） / 医療脱毛メニューのある病院・クリニック / 風俗店 / スナック・クラブ・キャバレー
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
