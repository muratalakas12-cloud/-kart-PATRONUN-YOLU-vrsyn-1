import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { GameState } from '../types/game';
import { formatPercent, formatGold, roundCurrency } from '../utils/format';
import { getDebtStage, getDebtStageLabel, getTotalDebt } from '../engine/gameEngine';
import { RedWalletIcon } from './GameIcons';

interface DebtsPanelProps {
  state: GameState;
  onPayDebt: (debtId: string, amount: number) => void;
  onGoToBank: () => void;
}

export function DebtsPanel({ state, onPayDebt, onGoToBank }: DebtsPanelProps) {
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const totalDebt = getTotalDebt(state.debts);

  const sortedDebts = state.debts
    .slice()
    .sort((a, b) => b.daysUnpaid - a.daysUnpaid || b.amount - a.amount);

  const handlePaySubmit = (e: React.FormEvent, debtId: string) => {
    e.preventDefault();
    const raw = customInputs[debtId] ?? '';
    const val = Number(raw.replace(',', '.'));
    if (!Number.isFinite(val) || val <= 0) return;
    onPayDebt(debtId, val);
    setCustomInputs((prev) => ({ ...prev, [debtId]: '' }));
  };

  return (
    <div className="space-y-2">
      {/* Compact Debt & Cash Summary Bar */}
      <div className="bg-white/95 border-2 border-amber-300/75 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-rose-50 border border-amber-300/80 flex items-center justify-center shrink-0">
            <RedWalletIcon className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold text-[#1E1B18]">
            Toplam Borç:{' '}
            <span
              className={`font-mono-num ${totalDebt > 0 ? 'text-rose-600' : 'text-emerald-700'}`}
            >
              {formatGold(totalDebt, true)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div>
            <span className="text-[#6E624C] font-semibold">Nakit: </span>
            <span className="font-mono-num font-bold text-emerald-700">
              {formatGold(state.cash)}
            </span>
          </div>
          {state.bankBalance > 0 && state.cash < totalDebt && (
            <button
              type="button"
              onClick={onGoToBank}
              className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Kasadan Çek ({formatGold(state.bankBalance)})
            </button>
          )}
        </div>
      </div>

      {sortedDebts.length === 0 ? (
        <div className="bg-white/95 border-2 border-amber-300/75 rounded-xl p-5 text-center space-y-1.5 shadow-xs">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h3 className="text-base font-bold font-display text-[#1E1B18]">Hiç Borcun Yok!</h3>
          <p className="text-xs text-[#5C513D] max-w-md mx-auto">
            Tüm borçlarını kapattın. Banka faizi ve yeni kartlarla servetini büyütmeye devam et.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedDebts.map((debt) => {
            const stage = getDebtStage(debt.daysUnpaid);
            const stageLabel = getDebtStageLabel(stage);
            const nextInterest = roundCurrency(debt.amount * debt.dailyInterestRate);
            const daysLeftToEnforcement = Math.max(0, 11 - debt.daysUnpaid);

            const stageColor =
              stage === 'ENFORCEMENT'
                ? 'text-rose-700'
                : stage === 'FINAL_NOTICE'
                ? 'text-orange-700'
                : stage === 'WARNING'
                ? 'text-amber-700'
                : 'text-[#5C513D]';

            return (
              <div
                key={debt.id}
                className="bg-white/95 border-2 border-amber-300/75 rounded-xl p-2.5 space-y-2 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#6E624C]">
                      <span className="font-bold text-[#1E1B18] text-xs sm:text-sm mr-1">
                        {debt.title}
                      </span>
                      <span className="font-semibold">{debt.source}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{debt.daysUnpaid}. gün</span>
                      <span aria-hidden="true">·</span>
                      <span className={`inline-flex items-center gap-0.5 font-bold ${stageColor}`}>
                        {stage === 'NORMAL' ? (
                          <Clock className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                        {stageLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C513D] flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-mono-num">
                        Faiz: {formatPercent(debt.dailyInterestRate)} (+{formatGold(nextInterest)}/gün)
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold">
                        {daysLeftToEnforcement > 0
                          ? `İcraya ${daysLeftToEnforcement} gün`
                          : 'İcra aktif'}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm sm:text-base font-bold font-mono-num text-rose-600">
                      {formatGold(debt.amount, true)}
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={(e) => handlePaySubmit(e, debt.id)}
                  className="pt-1.5 border-t border-[#EAE0CA] flex flex-wrap items-center justify-between gap-1.5"
                >
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={state.cash <= 0}
                      onClick={() => onPayDebt(debt.id, Math.min(state.cash, debt.amount * 0.25))}
                      className="h-8 px-2.5 rounded-lg bg-[#F2E9D3] hover:bg-[#E7DAC0] disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-mono-num font-bold text-[#1E1B18] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      %25
                    </button>
                    <button
                      type="button"
                      disabled={state.cash <= 0}
                      onClick={() => onPayDebt(debt.id, Math.min(state.cash, debt.amount * 0.5))}
                      className="h-8 px-2.5 rounded-lg bg-[#F2E9D3] hover:bg-[#E7DAC0] disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-mono-num font-bold text-[#1E1B18] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      %50
                    </button>
                    <button
                      type="button"
                      disabled={state.cash <= 0}
                      onClick={() => onPayDebt(debt.id, Math.min(state.cash, debt.amount))}
                      className="btn-game-emerald h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {state.cash >= debt.amount
                        ? `Tamamını Öde (${formatGold(debt.amount)})`
                        : `Nakitle Öde (${formatGold(state.cash)})`}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="1"
                      step="any"
                      max={Math.min(state.cash, debt.amount)}
                      value={customInputs[debt.id] ?? ''}
                      onChange={(e) =>
                        setCustomInputs((prev) => ({ ...prev, [debt.id]: e.target.value }))
                      }
                      placeholder="Özel Gold"
                      className="w-24 sm:w-28 h-8 bg-[#FAF4E4] border border-[#DFD2B4] rounded-lg px-2 text-xs font-mono-num text-[#1E1B18] placeholder:text-[#968970] focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="submit"
                      disabled={state.cash <= 0}
                      className="hud-blue-rail-btn h-8 px-3 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-[11px] transition-all cursor-pointer whitespace-nowrap"
                    >
                      Öde
                    </button>
                  </div>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
