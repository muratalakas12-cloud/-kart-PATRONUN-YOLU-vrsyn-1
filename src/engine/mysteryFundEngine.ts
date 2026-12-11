import { MysteryFundDailyEntry, MysteryFundState } from '../types/game';
import { roundCurrency } from '../utils/format';

const PROFIT_NOTES = [
  'Yüksek Frekanslı Arbitraj Getirisi',
  'Kapalı Devre Kurumsal Fon Kârı',
  'Küresel Emtia & Opsiyon Getirisi',
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getMysteryFundInvestAmount(totalBalance: number, ratio: number): number {
  const safeTotal = Math.max(0, roundCurrency(totalBalance));
  if (safeTotal < 1000) return 0;
  const clampedRatio = Math.max(0.1, Math.min(0.75, ratio));
  const rounded = Math.round((safeTotal * clampedRatio) / 100) * 100;
  return Math.max(1000, Math.min(safeTotal, rounded));
}

export function simulateMysteryFundTurn(
  fund: MysteryFundState,
  completedDay: number,
  nextDay: number,
  availableLiquid: number
): {
  nextFund: MysteryFundState;
  profitAdded: number;
  dayIndex: number;
  crashed: boolean;
  crashFeePaid: number;
  totalWipedBalance: number;
} {
  if (fund.status !== 'active') {
    return {
      nextFund: fund,
      profitAdded: 0,
      dayIndex: fund.daysElapsed,
      crashed: false,
      crashFeePaid: 0,
      totalWipedBalance: 0,
    };
  }

  const nextIndex = (fund.daysElapsed ?? 0) + 1;

  if (nextIndex <= 3) {
    const ratePct =
      nextIndex === 1
        ? randomInt(19, 23)
        : nextIndex === 2
        ? randomInt(24, 28)
        : randomInt(29, 35);
    const profit = Math.max(
      500,
      Math.round((fund.currentBalance * (ratePct / 100)) / 100) * 100
    );
    const balanceAfter = roundCurrency(fund.currentBalance + profit);
    const entry: MysteryFundDailyEntry = {
      day: completedDay,
      dayIndex: nextIndex,
      profit,
      ratePct,
      balanceAfter,
      note: PROFIT_NOTES[nextIndex - 1] ?? PROFIT_NOTES[0],
    };

    return {
      nextFund: {
        ...fund,
        currentBalance: balanceAfter,
        totalFakeProfit: roundCurrency((fund.totalFakeProfit ?? 0) + profit),
        daysElapsed: nextIndex,
        history: [...(fund.history ?? []), entry].slice(-10),
      },
      profitAdded: profit,
      dayIndex: nextIndex,
      crashed: false,
      crashFeePaid: 0,
      totalWipedBalance: 0,
    };
  }

  // 4. gün: Dolandırıcılık patlaması!
  const totalWipedBalance = roundCurrency(fund.currentBalance);
  const rawFee = Math.round((fund.investedAmount * 0.05) / 100) * 100;
  const crashFeePaid = Math.max(
    0,
    Math.min(roundCurrency(availableLiquid), Math.min(75000, rawFee))
  );

  const crashEntry: MysteryFundDailyEntry = {
    day: completedDay,
    dayIndex: 4,
    profit: -totalWipedBalance,
    ratePct: -100,
    balanceAfter: 0,
    note: 'Fondaki tüm paralar patladı — yönetici kayıp!',
  };

  return {
    nextFund: {
      ...fund,
      status: 'crashed',
      currentBalance: 0,
      daysElapsed: 4,
      crashFeePaid,
      crashTriggeredOnDay: nextDay,
      crashAckPending: true,
      history: [...(fund.history ?? []), crashEntry].slice(-10),
    },
    profitAdded: 0,
    dayIndex: 4,
    crashed: true,
    crashFeePaid,
    totalWipedBalance,
  };
}
