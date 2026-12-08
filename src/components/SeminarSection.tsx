import { Calendar, ExternalLink } from 'lucide-react';
import { HOST_ORGANIZATION, OFFICIAL_PORTAL_URL } from '../types/campaign';

interface SeminarSectionProps {
  onOpenSeminarModal: () => void;
}

function getNextWednesdayLabel(): string {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun ... 3=Wed
  let daysUntilWed = (3 - dayOfWeek + 7) % 7;
  if (daysUntilWed === 0 && now.getHours() >= 20) {
    daysUntilWed = 7;
  }
  const nextWed = new Date(now);
  nextWed.setDate(now.getDate() + daysUntilWed);
  const month = nextWed.getMonth() + 1;
  const date = nextWed.getDate();
  return `${month}月${date}日（水）20:00〜20:45`;
}

export function SeminarSection({ onOpenSeminarModal }: SeminarSectionProps) {
  const nextSession = getNextWednesdayLabel();

  return (
    <section id="seminar" className="py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-[#0F1D3A] text-white rounded-2xl p-7 sm:p-10 lg:p-12 border border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-amber-300 tracking-wide mb-2">
                03. 参加費無料・オンライン開催 · Google Meet配信
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
                まずは仕組みを詳しく確認したい方へ：
                <br className="hidden sm:inline" />
                事業資金直接口座還元 制度説明会
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed mb-6 max-w-2xl">
                電力の直接還元スキーム、店舗キャッシュレス決済（端末0円・手数料2%台〜）の適用条件、高圧電力プレローンチの進め方を45分で分かりやすく解説します。カメラオフ・途中参加も可能です。
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-white/10 text-sm">
                <div>
                  <p className="text-xs text-slate-400 mb-1">開催スケジュール</p>
                  <p className="font-bold text-amber-300">毎週水曜日 20:00〜20:45</p>
                  <p className="text-xs text-slate-300 mt-0.5">12月限定開催・1月以降未定</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">次回の開催予定 / 受付窓口</p>
                  <p className="font-bold text-white font-mono tabular-nums flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{nextSession}</span>
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    主催元：{HOST_ORGANIZATION} 公式HPにて事前予約受付中
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={onOpenSeminarModal}
                className="w-full py-3.5 px-5 text-sm font-bold text-[#0F1D3A] bg-amber-300 hover:bg-amber-200 rounded-lg transition-colors duration-150 cursor-pointer text-center"
              >
                説明会の予約方法を確認する
              </button>
              <a
                href={OFFICIAL_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-lg transition-colors duration-150 flex items-center justify-center gap-2"
              >
                <span>公式HPで事前予約する</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
              <p className="text-[11px] text-slate-400 text-center break-all">
                公式受付：{OFFICIAL_PORTAL_URL}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
