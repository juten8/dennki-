import { ExternalLink } from 'lucide-react';
import {
  HOST_ADDRESS,
  HOST_ORGANIZATION,
  OFFICIAL_PORTAL_URL,
  STAFF_CONTACT_LABEL,
} from '../types/campaign';

interface FooterProps {
  onOpenPrivacy: () => void;
}

export function Footer({ onOpenPrivacy }: FooterProps) {
  return (
    <footer className="bg-[#0F1D3A] text-slate-300 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          <div className="md:col-span-7 space-y-2">
            <p className="text-base font-bold text-white">事業資金直接口座還元 推進事務局</p>
            <p className="text-sm text-amber-300 font-semibold">担当窓口：{STAFF_CONTACT_LABEL}</p>
            <p className="text-sm text-slate-300">運営・受付窓口：{HOST_ORGANIZATION}</p>
            <p className="text-xs text-slate-400">{HOST_ADDRESS}</p>
          </div>

          <div className="md:col-span-5 flex flex-col md:items-end justify-between gap-4">
            <a
              href={OFFICIAL_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-amber-300 transition-colors underline underline-offset-4"
            >
              <span>公式ホームページ：{OFFICIAL_PORTAL_URL}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <a href="#cashless" className="hover:text-white transition-colors">
                キャッシュレス決済
              </a>
              <a href="#electricity" className="hover:text-white transition-colors">
                電力直接還元
              </a>
              <a href="#seminar" className="hover:text-white transition-colors">
                水曜説明会
              </a>
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="hover:text-white transition-colors cursor-pointer"
              >
                個人情報保護方針
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
          <p>※本キャンペーンは各提携事業者の割当・予算状況により予告なく早期終了する場合があります。</p>
          <p className="shrink-0">&copy; ガイアプランニング / {HOST_ORGANIZATION} All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
