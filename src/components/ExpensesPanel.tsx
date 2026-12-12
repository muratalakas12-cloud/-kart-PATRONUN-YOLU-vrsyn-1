import { useState } from 'react';
import { AlertCircle, CheckCircle2, Home, KeyRound, Lock, TrendingUp, Wallet } from 'lucide-react';
import apartmentImg from '../assets/images/cozy_modern_apartment_1796849078489.jpg';
import {
  DAILY_EXPENSE_GROWTH_RATE,
  GameState,
  PROPERTY_MILESTONES,
  RESIDENTIAL_PROPERTY_MAX_TIER,
} from '../types/game';
import { formatPercent, formatGold } from '../utils/format';
import {
  getApartmentDailyRentIncome,
  getDailyExpensesForDay,
  getNetWorth,
  getNextPropertyMilestone,
  getSinglePropertyDailyRent,
  getTotalDailyExpense,
  getTotalDebt,
  resolveLivingPropertyTier,
} from '../engine/gameEngine';
import { ScrollReceiptIcon } from './GameIcons';

interface ExpensesPanelProps {
  state: GameState;
  onSelectLivingProperty?: (livingTier: number) => void;
}

export function ExpensesPanel({ state, onSelectLivingProperty }: ExpensesPanelProps) {
  const [thumbError, setThumbError] = useState(false);
  const rentMult = state.rentMultiplier ?? 1;
  const playerLevel = state.level ?? 1;
  const propertyTier = state.propertyTier ?? (state.ownsApartment ? 1 : 0);
  const livingTier = resolveLivingPropertyTier(
    propertyTier,
    state.livingPropertyTier,
    state.apartmentMode
  );
  const isLiveIn = propertyTier > 0 && livingTier > 0;
  const nextMilestone = getNextPropertyMilestone(propertyTier);
  const ownedMilestones = PROPERTY_MILESTONES.filter((m) => m.tier <= propertyTier);
  const livingMilestone =
    livingTier > 0
      ? PROPERTY_MILESTONES.find((m) => m.tier === livingTier) ?? PROPERTY_MILESTONES[0]
      : null;

  const todayExpenses = getDailyExpensesForDay(
    state.day,
    rentMult,
    playerLevel,
    state.apartmentMode
  );
  const todayTotal = getTotalDailyExpense(
    state.day,
    rentMult,
    playerLevel,
    state.apartmentMode
  );
  const nextDayTotal = getTotalDailyExpense(
    state.day + 1,
    rentMult,
    playerLevel,
    state.apartmentMode
  );
  const apartmentRentIncome = getApartmentDailyRentIncome(
    state.day,
    playerLevel,
    Math.max(1, propertyTier),
    propertyTier > 0 ? state.apartmentMode : 'rent_out',
    propertyTier > 0 ? livingTier : 0
  );
  const effectiveApartmentGain = propertyTier > 0 ? apartmentRentIncome : 0;
  const netDailyExpense = todayTotal - effectiveApartmentGain;
  const cashCoversExpense = state.cash + effectiveApartmentGain >= todayTotal;
  const netWorth = getNetWorth(state);
  const totalDebt = getTotalDebt(state.debts);
  const creditScore = state.creditScore ?? 70;
  const nextMilestoneChecks = nextMilestone
    ? {
        wealthOk: netWorth >= nextMilestone.targetNetWorth,
        debtOk: totalDebt === 0,
        dayOk: state.day >= nextMilestone.minDay,
        creditOk: creditScore >= nextMilestone.minCredit,
      }
    : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[1.1fr_1.05fr] gap-2.5 items-start">
      {/* Left: Today's Expense Breakdown */}
      <div className="bg-white/95 border-2 border-amber-300/75 rounded-xl p-2.5 space-y-1.5 shadow-xs">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-200/80">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-amber-50 border border-amber-300/80 flex items-center justify-center shrink-0">
              <ScrollReceiptIcon className="w-4.5 h-4.5" />
            </div>
            <span className="text-xs sm:text-sm font-bold font-display text-[#1E1B18]">
              {effectiveApartmentGain > 0
                ? `${state.day}. Gün Net Gider`
                : `${state.day}. Gün Giderleri`}
            </span>
          </div>
          <span
            className={`text-sm sm:text-base font-bold font-mono-num ${
              effectiveApartmentGain > 0 && netDailyExpense <= 0
                ? 'text-emerald-600'
                : 'text-orange-600'
            }`}
          >
            {effectiveApartmentGain > 0
              ? netDailyExpense > 0
                ? formatGold(netDailyExpense)
                : `+${formatGold(Math.abs(netDailyExpense))} kâr`
              : formatGold(todayTotal)}
          </span>
        </div>

        <div className="divide-y divide-[#EAE0CA]">
          {todayExpenses.map((item) => {
            const sharePct = todayTotal > 0 ? Math.round((item.amount / todayTotal) * 100) : 0;
            const isRent = item.id === 'rent';
            const isRentExempt = isRent && isLiveIn;
            return (
              <div key={item.id} className="py-1.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[#1E1B18] truncate">{item.label}</span>
                    {isRentExempt ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 truncate max-w-[130px]">
                        {livingMilestone?.title ?? 'Kendi Evin'}
                      </span>
                    ) : (
                      <span
                        className={`text-[9px] font-mono-num font-bold px-1 py-0.5 rounded ${
                          isRent ? 'bg-orange-100 text-orange-700' : 'bg-[#F2E9D3] text-[#5C513D]'
                        }`}
                      >
                        %{sharePct}
                      </span>
                    )}
                    {isRent && !isRentExempt && rentMult > 1 && (
                      <span className="text-[9px] font-mono-num font-bold px-1 py-0.5 rounded bg-rose-100 text-rose-700">
                        +{Math.round((rentMult - 1) * 100)}%
                      </span>
                    )}
                  </div>
                  <div className="mt-1 h-1 w-full max-w-[160px] rounded-full bg-[#EFE5CE] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isRentExempt
                          ? 'bg-emerald-500'
                          : isRent
                          ? 'bg-orange-500'
                          : 'bg-[#B8A684]'
                      }`}
                      style={{ width: isRentExempt ? '0%' : `${Math.max(4, sharePct)}%` }}
                    />
                  </div>
                </div>
                <span
                  className={`font-mono-num font-bold text-xs whitespace-nowrap shrink-0 ${
                    isRentExempt
                      ? 'text-emerald-700'
                      : isRent
                      ? 'text-orange-700'
                      : 'text-[#1E1B18]'
                  }`}
                >
                  {isRentExempt ? '0 Gold' : `-${formatGold(item.amount)}`}
                </span>
              </div>
            );
          })}
        </div>

        <div className="pt-1.5 border-t border-[#EAE0CA] flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 text-[#4A4132] font-semibold">
            <TrendingUp className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            Yarın ({state.day + 1}. Gün ·{' '}
            {nextDayTotal > todayTotal ? `+${formatPercent(DAILY_EXPENSE_GROWTH_RATE)}` : 'Sabit'})
          </span>
          <span className="font-mono-num font-bold text-[#1E1B18] whitespace-nowrap">
            {formatGold(nextDayTotal)}
          </span>
        </div>
      </div>

      {/* Right: Status, Owned Properties Portfolio & History */}
      <div className="space-y-2">
        <div
          className={`flex items-center gap-2 p-2 rounded-xl border text-[11px] ${
            cashCoversExpense
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {cashCoversExpense ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <div className="leading-snug">
            {cashCoversExpense ? (
              <span>
                Nakit ({formatGold(state.cash)}) bugünkü gideri karşılıyor.
              </span>
            ) : (
              <span>
                Eksik{' '}
                <strong className="font-mono-num">
                  {formatGold(netDailyExpense - state.cash)}
                </strong>{' '}
                gün sonunda borca yazılacak.
              </span>
            )}
          </div>
        </div>

        {/* Gayrimenkullerim & Kira Yönetimi */}
        <div className="bg-white/95 border-2 border-amber-300/75 rounded-xl p-2.5 space-y-1.5 shadow-xs text-[11px]">
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#EAE0CA]">
            <span className="inline-flex items-center gap-1.5 font-bold text-xs text-[#1E1B18]">
              {!thumbError ? (
                <img
                  src={apartmentImg}
                  alt="Gayrimenkullerim"
                  referrerPolicy="no-referrer"
                  onError={() => setThumbError(true)}
                  className="w-6 h-5 rounded object-cover border border-amber-300 shrink-0"
                />
              ) : (
                <Home className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span>Gayrimenkullerim</span>
            </span>
            <span className="font-mono-num font-bold text-emerald-700 whitespace-nowrap">
              {propertyTier > 0
                ? effectiveApartmentGain > 0
                  ? `+${formatGold(effectiveApartmentGain)}/gün`
                  : 'Kira Gideri Yok'
                : 'Henüz Yok'}
            </span>
          </div>

          {ownedMilestones.length > 0 ? (
            <div className="space-y-1 max-h-[145px] overflow-y-auto pr-0.5">
              {ownedMilestones.map((m) => {
                const singleRent = getSinglePropertyDailyRent(state.day, playerLevel, m.tier);
                const isResidential = m.tier <= RESIDENTIAL_PROPERTY_MAX_TIER;
                const isLivingHere = isResidential && livingTier === m.tier;

                return (
                  <div
                    key={m.tier}
                    className={`rounded-lg px-2 py-1.5 border flex items-center justify-between gap-2 ${
                      isLivingHere
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-[#FAF4E4] border-[#E5DAC1]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#1E1B18] truncate flex items-center gap-1">
                        {isLivingHere ? (
                          <Home className="w-3 h-3 text-emerald-600 shrink-0" />
                        ) : (
                          <Wallet className="w-3 h-3 text-amber-600 shrink-0" />
                        )}
                        <span className="truncate">{m.title}</span>
                      </div>
                      <div className="text-[10px] font-mono-num">
                        {isLivingHere ? (
                          <span className="text-emerald-700 font-bold">
                            Oturuyorsun · Kira Gideri 0 Gold
                          </span>
                        ) : (
                          <span className="text-amber-800 font-bold">
                            {isResidential ? 'Kirada' : 'Aktif Gelir'}: +{formatGold(singleRent)}/gün
                          </span>
                        )}
                      </div>
                    </div>

                    {isResidential && onSelectLivingProperty && (
                      <button
                        type="button"
                        onClick={() => onSelectLivingProperty(isLivingHere ? 0 : m.tier)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 cursor-pointer transition-all ${
                          isLivingHere
                            ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                        }`}
                      >
                        {isLivingHere ? 'Kiraya Ver' : 'Taşın'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5 py-0.5">
              <div className="flex items-center justify-between gap-2 text-[#5C513D]">
                <span className="inline-flex items-center gap-1 truncate font-semibold">
                  <Lock className="w-3 h-3 text-[#8E7D5E] shrink-0" />
                  {nextMilestone ? nextMilestone.title : '1+1 Daire'}
                </span>
                <span className="font-mono-num font-bold text-emerald-700 whitespace-nowrap">
                  +{formatGold(apartmentRentIncome)}/gün
                </span>
              </div>
              {nextMilestone && nextMilestoneChecks && (
                <div className="grid grid-cols-2 gap-1 text-[9.5px] font-mono-num">
                  <span
                    className={`px-1.5 py-0.5 rounded border truncate ${
                      nextMilestoneChecks.wealthOk
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                        : 'bg-[#FAF4E4] border-[#E5DAC1] text-[#5C513D]'
                    }`}
                  >
                    Servet: {formatGold(nextMilestone.targetNetWorth)}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border truncate ${
                      nextMilestoneChecks.debtOk
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                        : 'bg-rose-50 border-rose-200 text-rose-700 font-bold'
                    }`}
                  >
                    Borç: 0 Gold {nextMilestoneChecks.debtOk ? '✓' : `(${formatGold(totalDebt)})`}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border truncate ${
                      nextMilestoneChecks.dayOk
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                        : 'bg-[#FAF4E4] border-[#E5DAC1] text-[#5C513D]'
                    }`}
                  >
                    Gün: {state.day}/{nextMilestone.minDay} {nextMilestoneChecks.dayOk ? '✓' : ''}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded border truncate ${
                      nextMilestoneChecks.creditOk
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                        : 'bg-[#FAF4E4] border-[#E5DAC1] text-[#5C513D]'
                    }`}
                  >
                    Kredi: {creditScore}/{nextMilestone.minCredit}{' '}
                    {nextMilestoneChecks.creditOk ? '✓' : ''}
                  </span>
                </div>
              )}
            </div>
          )}

          {ownedMilestones.length > 0 && nextMilestone && nextMilestoneChecks && (
            <div className="pt-1.5 border-t border-[#EAE0CA] space-y-1 text-[10px] text-[#5C513D]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 truncate font-bold text-[#3B1E08]">
                  <KeyRound className="w-3 h-3 text-amber-600 shrink-0" />
                  <span>Sıradaki: {nextMilestone.title}</span>
                </span>
                <span
                  className={`font-mono-num font-bold whitespace-nowrap ${
                    nextMilestoneChecks.wealthOk ? 'text-emerald-700' : 'text-amber-800'
                  }`}
                >
                  {formatGold(nextMilestone.targetNetWorth)} {nextMilestoneChecks.wealthOk ? '✓' : ''}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1 text-[9.5px] font-mono-num">
                <span
                  className={`px-1.5 py-0.5 rounded border ${
                    nextMilestoneChecks.debtOk
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                      : 'bg-rose-50 border-rose-200 text-rose-700 font-bold'
                  }`}
                >
                  Borç: 0 Gold {nextMilestoneChecks.debtOk ? '✓' : `(${formatGold(totalDebt)})`}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded border ${
                    nextMilestoneChecks.dayOk
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                      : 'bg-[#FAF4E4] border-[#E5DAC1] text-[#5C513D]'
                  }`}
                >
                  Gün: {state.day}/{nextMilestone.minDay} {nextMilestoneChecks.dayOk ? '✓' : ''}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded border ${
                    nextMilestoneChecks.creditOk
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold'
                      : 'bg-[#FAF4E4] border-[#E5DAC1] text-[#5C513D]'
                  }`}
                >
                  Kredi: {creditScore}/{nextMilestone.minCredit}{' '}
                  {nextMilestoneChecks.creditOk ? '✓' : ''}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white/95 border-2 border-amber-300/75 rounded-xl p-2 shadow-xs">
          <h3 className="text-xs font-bold font-display text-[#1E1B18] mb-1">
            Son Gün Tahsilatları
          </h3>
          {state.expenseHistory.length === 0 ? (
            <p className="text-[11px] text-[#6E624C]">
              İlk 10 kart açıldığında burada görünecek.
            </p>
          ) : (
            <div className="divide-y divide-[#EAE0CA] text-[11px] max-h-[68px] overflow-y-auto">
              {state.expenseHistory.slice(0, 4).map((entry) => (
                <div key={entry.day} className="py-1 flex items-center justify-between gap-2">
                  <span className="font-mono-num font-bold text-[#1E1B18]">
                    {entry.day}.G ({formatGold(entry.totalAmount)})
                  </span>
                  <div className="flex items-center gap-2 font-mono-num">
                    <span className="text-emerald-700 font-bold">
                      Nakit: {formatGold(entry.paidCash)}
                    </span>
                    {entry.addedAsDebt > 0 && (
                      <span className="text-rose-600 font-bold">
                        +{formatGold(entry.addedAsDebt)} borç
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

