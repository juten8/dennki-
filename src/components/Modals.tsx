import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { HOST_ORGANIZATION, OFFICIAL_PORTAL_URL } from '../types/campaign';

interface ModalBaseProps {
  open: boolean;
  onClose: () => void;
}

export function SeminarModal({ open, onClose }: ModalBaseProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_PORTAL_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seminar-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h3 id="seminar-modal-title" className="text-base font-bold text-[#0F1D3A]">
            オンライン制度説明会のご予約
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
          <div className="bg-[#F8F9FB] border border-slate-200 rounded-lg p-4">
            <p className="text-xs font-semibold text-slate-500 mb-1">開催日時（参加費無料）</p>
            <p className="text-base font-bold text-[#0F1D3A]">毎週水曜日 20:00〜20:45</p>
            <p className="text-xs text-slate-600 mt-1">Google Meet配信 ／ 12月限定・1月以降未定</p>
          </div>

          <p>
            事前の参加予約申し込みは、主催元である<strong>「{HOST_ORGANIZATION}」公式ホームページ</strong>
            の受付窓口にて承っております。下のボタンより公式ホームページを開いて事前予約を完了してください。
          </p>

          <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs">
            <span className="font-mono text-slate-700 truncate">{OFFICIAL_PORTAL_URL}</span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1 text-[#0F1D3A] font-semibold hover:underline shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#047857]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'コピー済' : 'URLコピー'}</span>
            </button>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            閉じる
          </button>
          <a
            href={OFFICIAL_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg transition-colors"
          >
            <span>公式HPを開く</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function PrivacyModal({ open, onClose }: ModalBaseProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-xl max-w-xl w-full max-h-[85vh] flex flex-col border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h3 id="privacy-modal-title" className="text-base font-bold text-[#0F1D3A]">
            個人情報の取り扱いに関する規約
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-700 leading-relaxed">
          <div>
            <h4 className="font-bold text-[#0F1D3A] mb-1">1. 基本方針</h4>
            <p>
              {HOST_ORGANIZATION}（以下「当組合」）は、本ポータルにおいて取得する個人情報について、個人情報の保護に関する法律（個人情報保護法）及び関連法令を遵守し、適正な取り扱いと保護に努めます。
            </p>
          </div>

          <div>
            <h4 className="font-bold text-[#0F1D3A] mb-1">2. 利用目的</h4>
            <p className="mb-2">
              取得した個人情報（企業名、代表者・担当者名、連絡先電話番号、メールアドレス、高圧利用施設情報、電気利用状況等）は、以下の目的でのみ利用いたします。
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li>電力（低圧・高圧）、店舗キャッシュレス決済、通信回線・スマホの直接還元および経費削減額の個別試算</li>
              <li>オンライン説明会のご案内及び参加URLの送付</li>
              <li>提携する各サービス提供会社の専任担当者からのご連絡・コンサルティング業務の遂行</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-[#0F1D3A] mb-1">3. 第三者提供・業務連携</h4>
            <p>
              お客様から同意をいただいた上で、ご相談いただいた各サービスの具体的な見積もり作成および手続きのため、それぞれの提携先企業および専任営業担当に対して必要最低限の情報を連携・共有いたします。法令に基づく場合を除き、これ以外の目的で第三者へ提供することは一切ありません。
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F1D3A] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            確認して閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
