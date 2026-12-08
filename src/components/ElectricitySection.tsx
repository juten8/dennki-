import { ArrowRight } from 'lucide-react';
import { ServiceInterest, STAFF_CONTACT_LABEL } from '../types/campaign';

interface ElectricitySectionProps {
  onSelectServiceForForm: (services: ServiceInterest[], note?: string) => void;
}

const CONTRACT_STEPS = [
  {
    step: '01',
    title: 'Webから無料試算・仮登録（約2分）',
    desc: '本ページの登録フォームに企業・施設情報とご希望の連絡時間帯を入力。電気料金明細がお手元にある場合は試算がスムーズに進みます。',
  },
  {
    step: '02',
    title: '専任担当窓口より個別試算をご提示',
    desc: `担当窓口：${STAFF_CONTACT_LABEL}および提携担当会社より、お電話・メール・オンライン等ご希望の方法で最適な削減・還元プランをご案内します。`,
  },
  {
    step: '03',
    title: 'ご納得の上でご契約・直接還元開始',
    desc: '電力供給や店舗決済を止めることなく安全に切替手続きを実施。低圧電力は2回目〜5回目請求より直接割引、高圧電力は優先枠で進行します。',
  },
];

export function ElectricitySection({ onSelectServiceForForm }: ElectricitySectionProps) {
  return (
    <section id="electricity" className="py-16 lg:py-20 bg-[#F8F9FB] border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold text-[#047857] tracking-wide mb-2">
            02. 電力（低圧・高圧）直接還元 ＆ 通信・スマホ割引
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1D3A] tracking-tight mb-3">
            毎月の電気代を根本から見直し、確実なキャッシュ削減を実現
          </h2>
          <p className="text-[15px] text-slate-600 leading-relaxed">
            事業者・店舗・工場・個人宅それぞれの電力契約区分に応じた直接還元をご用意。高圧電力のプレローンチ優先受付や、通信・スマホ特別還元との併用相談も承っています。
          </p>
        </div>

        {/* Low Voltage vs High Voltage Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 items-stretch">
          {/* Low Voltage Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-100 mb-5">
                <h3 className="text-xl font-bold text-[#0F1D3A]">低圧電力</h3>
                <span className="text-xs font-semibold text-slate-500">店舗・事業所・個人宅 · 2〜5回目請求適用</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-[#F8F9FB] border border-slate-200 rounded-lg p-4">
                  <p className="text-xs font-semibold text-slate-600 mb-1">法人・店舗オーナー様</p>
                  <p className="text-2xl font-bold text-[#B45309] font-mono tabular-nums">最大 24,000円割引</p>
                  <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">毎月最大 6,000円 × 4カ月間</p>
                </div>
                <div className="bg-[#F8F9FB] border border-slate-200 rounded-lg p-4">
                  <p className="text-xs font-semibold text-slate-600 mb-1">個人宅のお客様</p>
                  <p className="text-2xl font-bold text-[#0F1D3A] font-mono tabular-nums">最大 20,000円割引</p>
                  <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">毎月最大 5,000円 × 4カ月間</p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                2回目〜5回目の電気料金請求額から直接差し引かれるため、面倒なキャッシュバック申請手続きなしで大幅なコスト削減を実感いただけます。
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onSelectServiceForForm(['electricity_low'], '低圧電力の直接割引（法人最大24,000円／個人最大20,000円）についての試算希望。')
              }
              className="w-full py-3 px-4 text-sm font-semibold text-[#0F1D3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>低圧電力の直接割引を試算する</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* High Voltage Card */}
          <div className="bg-[#0F1D3A] text-white border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-white/10 mb-5">
                <h3 className="text-xl font-bold text-white">高圧電力</h3>
                <span className="text-xs font-semibold text-amber-300">工場・大型施設・ビル · プレローンチ事前受付中</span>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-5 mb-6">
                <p className="text-xs font-medium text-amber-300 mb-1">正式開始前の優先受領枠</p>
                <p className="text-2xl font-bold text-white">電気代明細による事前試算</p>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  工場・大型商業施設・オフィスビル・医療機関など、毎月の電気使用量が大きい施設ほど大きな事業資金確保につながります。
                </p>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                高圧電力は切替審査・契約手続きに一定の期間を要します。パンフレット規定の紹介票フォームよりご登録いただき、電気料金明細表をご提出いただくことで、個別最適なプラン提示と試算を最優先で進めます。
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onSelectServiceForForm(['electricity_high'], '高圧電力（工場・大型施設・ビル）のプレローンチ事前試算希望。')
              }
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#047857] hover:bg-[#059669] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>高圧電力紹介票・優先試算へ進む</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Telecom / Smartphone Discount Strip */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-slate-500 mb-1">併せて見直し可能 · 対象：店舗・事業所・個人</p>
            <h3 className="text-base sm:text-lg font-bold text-[#0F1D3A] mb-1">通信回線・スマホ特別還元キャンペーン</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              店舗や事業所の通信環境、社用・個人スマートフォンの固定費も電力・キャッシュレス導入とあわせて一括で見直し・特別還元のご提案が可能です。
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onSelectServiceForForm(['telecom'], '通信回線・スマホ特別還元についての詳細相談希望。')
            }
            className="px-5 py-2.5 text-sm font-semibold text-[#0F1D3A] border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            通信・スマホ割引も併せて相談
          </button>
        </div>

        {/* 3-Step Anxiety-Free Contract Flow */}
        <div className="pt-4">
          <div className="mb-7">
            <p className="text-xs font-semibold text-slate-500 mb-1">はじめての方でも安心</p>
            <h3 className="text-xl font-bold text-[#0F1D3A]">お申込みから還元・導入開始までの流れ</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CONTRACT_STEPS.map((item) => (
              <div key={item.step} className="bg-white border border-slate-200 rounded-xl p-6">
                <span className="block text-sm font-mono font-bold text-[#047857] tabular-nums mb-2">
                  STEP {item.step}
                </span>
                <h4 className="text-base font-bold text-[#0F1D3A] mb-2">{item.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
