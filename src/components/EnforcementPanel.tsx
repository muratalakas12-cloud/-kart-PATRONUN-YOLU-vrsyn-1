import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ENFORCEMENT_SEIZURE_RATE, GameState } from '../types/game';
import { formatGold } from '../utils/format';
import { getDebtStage, getDebtStageLabel } from '../engine/gameEngine';
import { JudgeGavelIcon } from './GameIcons';

interface EnforcementPanelProps {
  state: GameState;
  onGoToDebts: () => void;
}

export function EnforcementPanel({ state, onGoToDebts }: EnforcementPanelProps) {
  const enforcementDebts = state.debts.filter((d) => getDebtStage(d.daysUnpaid) === 'ENFORCEMENT');
  const warningOrFinalDebts = state.debts.filter((d) => {
    const s = getDebtStage(d.daysUnpaid);
    return s === 'WARNING' || s === 'FINAL_NOTICE';
  });

  const timeline = [
    {
      range: '1–3. Gün',
      title: 'Normal Dönem',
      desc: 'Günlük bileşik faiz işlemeye devam eder. İcra veya uyarı yoktur.',
    },
    {
      range: '4–7. Gün',
      title: 'Borç Uyarısı',
      desc: 'Geciken borç için uyarılar gösterilir. Ödeme yapman önerilir.',
    },
    {
      range: '8–10. Gün',
      title: 'Son Ödeme Bildirimi',
      desc: 'İcra öncesi son ihtar dönemidir. 11. güne girmeden kapatılmalıdır.',
    },
    {
      range: '11. Gün ve Sonrası',
      title: 'İcra Süreci Başlar',
      desc: `Yeni gün başlangıcında nakit/bankadan tahsilat yapılır ve kart kazançlarının %${Math.round(
        ENFORCEMENT_SEIZURE_RATE * 100
      )}'ına el konur.`,
    },
  ];

  return (
    <div className="space-y-2">
      {/* Compact Status & Total Seizure Summary */}
      <div className="bg-white/95 border-2 border-amber-300/75 rounded-xl p-2.5 sm:p-3 space-y-2 shadow-xs">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/80">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-300/80 flex items-center justify-center shrink-0">
              <JudgeGavelIcon className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#1E1B18]">
              İcra Durumu:{' '}
              <span
                className={
                  enforcementDebts.length > 0
                    ? 'text-rose-600'
                    : warningOrFinalDebts.length > 0
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }
              >
                {enforcementDebts.length > 0
                  ? `${enforcementDebts.length} Dosya Aktif (%40 Kesinti)`
                  : warningOrFinalDebts.length > 0
                  ? `${warningOrFinalDebts.length} Riskli Borç`
                  : 'Temiz (İcra Yok)'}
              </span>
            </div>
          </div>

          <div className="text-xs shrink-0">
            <span className="text-[#6E624C] font-semibold">Kesilen: </span>
            <span className="font-bold font-mono-num text-rose-600">
              {formatGold(state.stats.totalSeizedByEnforcement)}
            </span>
          </div>
        </div>

        {enforcementDebts.length > 0 ? (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5 text-rose-800 text-xs font-bold">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span>
                  Kazançların %40&apos;ına el konulur ({enforcementDebts.map((d) => `${d.title}: ${formatGold(d.amount)}`).join(', ')})
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoToDebts}
              className="h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Borç Defterine Git
            </button>
          </div>
        ) : warningOrFinalDebts.length > 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-amber-900 text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                {warningOrFinalDebts
                  .map((d) => `${d.title} (${d.daysUnpaid}.g · ${getDebtStageLabel(getDebtStage(d.daysUnpaid))})`)
                  .join(' · ')}
              </span>
            </div>
            <button
              type="button"
              onClick={onGoToDebts}
              className="hud-gold-cta h-8 px-3 rounded-lg text-[#3B1E08] font-bold text-[11px] cursor-pointer whitespace-nowrap shrink-0"
            >
              Borçları Öde
            </button>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs text-emerald-900 font-bold">
              Şu anda icra veya uyarı aşamasında borcun yok.
            </span>
          </div>
        )}
      </div>

      {/* Compact 4-Step Enforcement Timeline */}
      <div className="bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E40AF] border-2 border-amber-300 text-white rounded-xl p-2.5 sm:p-3 shadow-sm">
        <h3 className="text-xs sm:text-sm font-bold font-display mb-1.5">İcra Takvimi Kuralları</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {timeline.map((step) => (
            <div
              key={step.range}
              className="bg-[#0F2442]/60 border border-amber-300/45 rounded-lg p-2 space-y-0.5"
            >
              <div className="text-[10px] font-mono-num font-bold text-amber-300">
                {step.range}
              </div>
              <div className="text-[11px] font-bold text-white leading-tight">{step.title}</div>
              <p className="text-[10px] text-sky-100/85 leading-tight">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
