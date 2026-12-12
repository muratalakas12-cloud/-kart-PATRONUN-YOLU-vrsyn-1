import { AlertTriangle, CheckCircle2, Home, Scale } from 'lucide-react';
import { ENVELOPES_PER_DAY, GameState, PROPERTY_MILESTONES } from '../types/game';
import { formatGold, roundCurrency } from '../utils/format';
import {
  getNetWorth,
  getNextPropertyMilestone,
  getOverallEnforcementStage,
  getTotalDailyExpense,
  getTotalDebt,
} from '../engine/gameEngine';

interface GameHudProps {
  state: GameState;
}

export function GameHud({ state }: GameHudProps) {
  const totalDebt = getTotalDebt(state.debts);
  const netWorth = getNetWorth(state);
  const currentDailyExpense = getTotalDailyExpense(
    state.day,
    state.rentMultiplier ?? 1,
    state.level ?? 1,
    state.apartmentMode
  );
  const expectedDailyBankInterest = roundCurrency(state.bankBalance * state.bankInterestRate);
  const enforcementStage = getOverallEnforcementStage(state.debts);

  const enforcementMeta = (() => {
    switch (enforcementStage) {
      case 'CLEAN':
        return { label: 'İcra Yok', colorClass: 'text-emerald-700', Icon: CheckCircle2 };
      case 'NORMAL':
        return { label: 'Normal', colorClass: 'text-[#4A4132]', Icon: Scale };
      case 'WARNING':
        return { label: 'Uyarı', colorClass: 'text-amber-700', Icon: AlertTriangle };
      case 'FINAL_NOTICE':
        return { label: 'Son İhtar', colorClass: 'text-orange-700', Icon: AlertTriangle };
      case 'ENFORCEMENT':
        return { label: 'İcra Aktif', colorClass: 'text-rose-700', Icon: AlertTriangle };
    }
  })();

  const EnforcementIcon = enforcementMeta.Icon;
  const nextMilestone =
    getNextPropertyMilestone(state.propertyTier ?? (state.ownsApartment ? 1 : 0)) ??
    PROPERTY_MILESTONES[PROPERTY_MILESTONES.length - 1];
  const wealthProgressPct = Math.max(
    0,
    Math.min(100, Math.round((netWorth / nextMilestone.targetNetWorth) * 100))
  );

  return (
    <section
      aria-label="Oyun Durum Paneli"
      className="game-card rounded-2xl p-3 sm:p-4 space-y-2.5"
    >
      {/* Compact Top Meta Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-[#EAE0CA]">
        <div className="flex items-center gap-2 font-bold text-[#1E1B18]">
          <span className="font-mono-num">{state.day}. Gün</span>
          <span aria-hidden="true" className="text-[#C9B996]">·</span>
          <span className="font-mono-num text-[#5C513D]">
            Kart {state.envelopesOpenedToday}/{ENVELOPES_PER_DAY}
          </span>
          <span aria-hidden="true" className="text-[#C9B996]">·</span>
          <span className={`inline-flex items-center gap-1 ${enforcementMeta.colorClass}`}>
            <EnforcementIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{enforcementMeta.label}</span>
          </span>
          {state.ownsApartment && (
            <>
              <span aria-hidden="true" className="text-[#C9B996]">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <Home className="w-3.5 h-3.5 shrink-0" />
                <span>{PROPERTY_MILESTONES.find((m) => m.tier === state.propertyTier)?.title ?? '1+1 Ev'}</span>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 text-[#5C513D]">
          <span>{nextMilestone.title} Hedefi:</span>
          <span
            className={`font-mono-num font-bold ${
              netWorth >= 0 ? 'text-[#1E1B18]' : 'text-rose-600'
            }`}
          >
            {formatGold(netWorth)}
          </span>
          <span className="font-mono-num text-[11px] text-orange-600 font-bold">
            (%{wealthProgressPct})
          </span>
        </div>
      </div>

      {/* Compact 4-Metric Game Scoreboard Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-emerald-800 font-bold">Nakit</span>
          <span className="font-mono-num font-bold text-emerald-700">
            {formatGold(state.cash)}
          </span>
        </div>

        <div className="bg-sky-50 border border-sky-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-sky-800 font-bold">
            Banka <span className="text-[10px] opacity-80">(+{formatGold(expectedDailyBankInterest)})</span>
          </span>
          <span className="font-mono-num font-bold text-sky-700">
            {formatGold(state.bankBalance)}
          </span>
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-rose-800 font-bold">Borç</span>
          <span
            className={`font-mono-num font-bold ${
              totalDebt > 0 ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            {formatGold(totalDebt)}
          </span>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-amber-900 font-bold">Günlük Gider</span>
          <span className="font-mono-num font-bold text-[#1E1B18]">
            {formatGold(currentDailyExpense)}
          </span>
        </div>
      </div>
    </section>
  );
}
