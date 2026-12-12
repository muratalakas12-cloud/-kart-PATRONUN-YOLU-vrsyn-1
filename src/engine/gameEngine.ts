import {
  AUCTION_ENERGY_DROP_COOLDOWN_MS,
  ActiveSpouse,
  APARTMENT_BASE_DAILY_RENT,
  ApartmentMode,
  CITY_UNLOCK_DAY,
  CityDominationState,
  CollapsedVentureSummary,
  DAILY_EXPENSES,
  DAILY_EXPENSE_GROWTH_RATE,
  DailyTask,
  DailyTaskKind,
  DaySummaryReport,
  DebtItem,
  DebtStage,
  DIVORCE_SHOCK_DAY,
  DivorceEventState,
  ENFORCEMENT_SEIZURE_RATE,
  ENVELOPES_PER_DAY,
  ENERGY_REFILL_INTERVAL_MS,
  EnvelopeOutcome,
  EnvelopeOutcomeType,
  ExpenseLine,
  FinalBankruptcyState,
  GameState,
  MAX_AUCTIONS_PER_DAY,
  MAX_ENERGY,
  MAX_GAME_DAY,
  MAX_REALTIME_BANK_ACCRUAL_CAP,
  MAX_REALTIME_BANK_ACCRUAL_SECONDS,
  MAX_RENT_HIKE_RATE,
  MarketCondition,
  MYSTERY_FUND_UNLOCK_DAY,
  MysteryFundState,
  OwnedVenture,
  PROPERTY_MILESTONES,
  PropertyMilestone,
  PlayerGender,
  REALTIME_BANK_INTEREST_PER_SEC,
  RENT_HIKE_COOLDOWN_DAYS,
  RESIDENTIAL_PROPERTY_MAX_TIER,
  SealedEnvelope,
  SpouseExpenseEvent,
  SpouseItemKind,
  SpouseType,
  StorageAuctionRound,
  TURKEY_UNLOCK_DAY,
  TurkeyBotDailyReport,
  TurkeyEconomicShock,
  TurkeyState,
  VENTURE_COLLAPSE_DAY,
  VENTURE_OFFER_UNLOCK_DAY,
  VentureDailyReport,
  VentureKind,
  VentureOfferStatus,
} from '../types/game';
import {
  createInitialCityState,
  getCityPortfolioSummary,
  isCityDominationCompleted,
} from './cityEngine';
import {
  accrueTurkeyDailyCycleIncome,
  createInitialTurkeyState,
  rollTurkeyDailyEconomicShock,
  runTurkeyBotCycleAction,
} from './turkeyEngine';
import { formatGold, roundCurrency } from '../utils/format';
import { getAuctionCommissionRate } from './storageAuctionEngine';
import { getMysteryFundInvestAmount, simulateMysteryFundTurn } from './mysteryFundEngine';
import {
  getVentureOfferPrice,
  getVentureUpgradeCost,
  simulateVentureDailyTurn,
  VENTURE_CATALOG,
  VENTURE_MAX_UPGRADE_LEVEL,
} from './ventureEngine';
import { getAllowedSpouseForGender, inferGenderFromTurkishName } from '../utils/playerGender';
import {
  getBankruptcyDebtLimit,
  getLevelEconomyMultiplier,
  getLevelTierIndex,
} from './levelTiers';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomStep(min: number, max: number, step = 100): number {
  const steps = Math.floor((max - min) / step);
  return min + randomInt(0, steps) * step;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getDebtStage(daysUnpaid: number): DebtStage {
  if (daysUnpaid >= 11) return 'ENFORCEMENT';
  if (daysUnpaid >= 8) return 'FINAL_NOTICE';
  if (daysUnpaid >= 4) return 'WARNING';
  return 'NORMAL';
}

export function getDebtStageLabel(stage: DebtStage): string {
  switch (stage) {
    case 'NORMAL':
      return 'Faiz İşliyor';
    case 'WARNING':
      return 'Borç Uyarısı';
    case 'FINAL_NOTICE':
      return 'Son Ödeme Bildirimi';
    case 'ENFORCEMENT':
      return 'İcra Aktif';
  }
}

export function getTotalDebt(debts: DebtItem[]): number {
  return roundCurrency(debts.reduce((sum, d) => sum + d.amount, 0));
}

export function getDailyDebtInterestTotal(
  debts: DebtItem[],
  marketCondition: MarketCondition = 'NORMAL'
): number {
  const mult = marketCondition === 'CRISIS' ? 1.5 : marketCondition === 'RECESSION' ? 1.2 : 1;
  return roundCurrency(debts.reduce((sum, d) => sum + d.amount * d.dailyInterestRate * mult, 0));
}

export function getXpNeededForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.trunc(level));
  return Math.min(2800, 320 + (safeLevel - 1) * 35);
}

export function createVentureDailyTasks(
  day: number,
  venture: OwnedVenture,
  level = 1,
  lastVentureNetDelta?: number
): DailyTask[] {
  const econ = getLevelEconomyMultiplier(level);
  const tierIdx = getLevelTierIndex(level);
  const basePrice = Math.max(10000, venture.purchasePrice);
  const round100 = (n: number) => Math.max(500, Math.round(n / 100) * 100);
  const isFootball = venture.kind === 'football';

  const winRewardCash = Math.max(
    round100(2200 * econ),
    Math.min(250000, round100(basePrice * 0.02))
  );
  const streakRewardCash = Math.max(
    round100(3200 * econ),
    Math.min(350000, round100(basePrice * 0.03))
  );
  const thirdRewardCash = Math.max(
    round100(2800 * econ),
    Math.min(300000, round100(basePrice * 0.025))
  );

  const winTask: DailyTask = {
    id: `task-vwin-${day}`,
    kind: 'VENTURE_WIN',
    title: isFootball
      ? 'Kulüp Başarısı: Maç Galibiyeti & Kâr'
      : 'Holding Başarısı: Günü Kârla Kapat',
    target: 1,
    progress: lastVentureNetDelta !== undefined && lastVentureNetDelta > 0 ? 1 : 0,
    rewardCash: winRewardCash,
    rewardXp: 260 + tierIdx * 45,
    claimed: false,
  };

  const streakTask: DailyTask = {
    id: `task-vstreak-${day}`,
    kind: 'VENTURE_STREAK',
    title: isFootball
      ? 'Kulüp Galibiyet Serisi (2+ Maç)'
      : 'Holding Kâr Serisi (2+ Gün)',
    target: 2,
    progress: Math.min(2, Math.max(0, venture.streak)),
    rewardCash: streakRewardCash,
    rewardXp: 340 + tierIdx * 55,
    claimed: false,
  };

  const thirdTask: DailyTask =
    venture.upgradeLevel < VENTURE_MAX_UPGRADE_LEVEL
      ? {
          id: `task-vupg-${day}`,
          kind: 'VENTURE_UPGRADE',
          title: isFootball
            ? 'Kulübe Tesis / Altyapı Yatırımı Yap'
            : 'Holdinge Ar-Ge / İhracat Yatırımı Yap',
          target: 1,
          progress: 0,
          rewardCash: thirdRewardCash,
          rewardXp: 300 + tierIdx * 50,
          claimed: false,
        }
      : {
          id: `task-vrep-${day}`,
          kind: 'VENTURE_REPUTATION',
          title: isFootball
            ? 'Kulüp İtibarını %75+ Seviyesinde Tut'
            : 'Holding İtibarını %75+ Seviyesinde Tut',
          target: 75,
          progress: Math.min(75, Math.max(0, venture.reputation)),
          rewardCash: thirdRewardCash,
          rewardXp: 300 + tierIdx * 50,
          claimed: false,
        };

  return [winTask, streakTask, thirdTask];
}

export function createDailyTasks(
  day: number,
  hasDebt = true,
  level = 1,
  venture?: OwnedVenture | null,
  lastVentureNetDelta?: number
): DailyTask[] {
  const econ = getLevelEconomyMultiplier(level);
  const tierIdx = getLevelTierIndex(level);
  const tierHarmony = 1 + tierIdx * 0.06;
  const scale = econ * tierHarmony * (1 + Math.min(Math.max(0, day - 1), 8) * 0.045);
  const round50 = (n: number) => Math.max(300, Math.round((n * scale) / 50) * 50);
  const round100 = (n: number) => Math.max(500, Math.round((n * econ * tierHarmony) / 100) * 100);

  const debtTarget = round100(1100);
  const bankTarget = round100(1600);
  const collectTarget = round100(4200);

  const secondTask: DailyTask =
    hasDebt && day % 2 === 1
      ? {
          id: `task-debt-${day}`,
          kind: 'PAY_DEBT',
          title: `Borca ${formatGold(debtTarget)} Öde`,
          target: debtTarget,
          progress: 0,
          rewardCash: round50(1200),
          rewardXp: 160 + tierIdx * 30,
          claimed: false,
        }
      : {
          id: `task-bank-${day}`,
          kind: 'BANK_DEPOSIT',
          title: `Bankaya ${formatGold(bankTarget)} Yatır`,
          target: bankTarget,
          progress: 0,
          rewardCash: round50(1200),
          rewardXp: 160 + tierIdx * 30,
          claimed: false,
        };

  const baseTasks: DailyTask[] = [
    {
      id: `task-open-${day}`,
      kind: 'OPEN_ENVELOPES',
      title: '5 Kart Aç',
      target: 5,
      progress: 0,
      rewardCash: round50(1350),
      rewardXp: 180 + tierIdx * 35,
      claimed: false,
    },
    secondTask,
    {
      id: `task-earn-${day}`,
      kind: 'COLLECT_CASH',
      title: `Kartlardan ${formatGold(collectTarget)} Kazan`,
      target: collectTarget,
      progress: 0,
      rewardCash: round50(1850),
      rewardXp: 240 + tierIdx * 45,
      claimed: false,
    },
  ];

  if (venture) {
    return [
      ...baseTasks,
      ...createVentureDailyTasks(day, venture, level, lastVentureNetDelta),
    ];
  }

  return baseTasks;
}

function advanceDailyTasks(
  tasks: DailyTask[],
  kind: DailyTaskKind,
  delta: number
): DailyTask[] {
  if (delta <= 0) return tasks;
  return tasks.map((task) => {
    if (task.kind !== kind || task.claimed) return task;
    return {
      ...task,
      progress: Math.min(task.target, roundCurrency(task.progress + delta)),
    };
  });
}

function mergeArchivedQuestRewards(
  existing: DailyTask[],
  incoming: DailyTask[]
): DailyTask[] {
  const combined = [...incoming, ...existing];
  if (combined.length <= 28) return combined;
  const head = combined.slice(0, 27);
  const overflow = combined.slice(27);
  const totalCash = roundCurrency(overflow.reduce((s, t) => s + t.rewardCash, 0));
  const totalXp = overflow.reduce((s, t) => s + t.rewardXp, 0);
  const bundle: DailyTask = {
    id: 'task-archive-bundle',
    kind: 'OPEN_ENVELOPES',
    title: 'Önceki Günlerden Birikmiş Görevler',
    target: 1,
    progress: 1,
    rewardCash: totalCash,
    rewardXp: totalXp,
    claimed: false,
    day: overflow[overflow.length - 1]?.day ?? 1,
  };
  return [...head, bundle];
}

function applyXpGain(
  currentXp: number,
  currentLevel: number,
  xpEarned: number
): { xp: number; level: number; levelUpBonusCash: number } {
  let xp = Math.max(0, Math.trunc(currentXp)) + Math.max(0, Math.trunc(xpEarned));
  let level = Math.max(1, Math.trunc(currentLevel));
  let levelUpBonusCash = 0;

  while (xp >= getXpNeededForNextLevel(level)) {
    xp -= getXpNeededForNextLevel(level);
    level += 1;
    const baseLevelBonus = 900 * (1 + getLevelTierIndex(level) * 0.06);
    levelUpBonusCash += Math.round((baseLevelBonus * getLevelEconomyMultiplier(level)) / 100) * 100;
  }

  return { xp, level, levelUpBonusCash };
}

export function getNetWorth(state: Pick<GameState, 'cash' | 'bankBalance' | 'debts'>): number {
  return roundCurrency(state.cash + state.bankBalance - getTotalDebt(state.debts));
}

export function getOverallEnforcementStage(debts: DebtItem[]): DebtStage | 'CLEAN' {
  if (debts.length === 0) return 'CLEAN';
  let worst: DebtStage = 'NORMAL';
  for (const d of debts) {
    const s = getDebtStage(d.daysUnpaid);
    if (s === 'ENFORCEMENT') return 'ENFORCEMENT';
    if (s === 'FINAL_NOTICE') worst = 'FINAL_NOTICE';
    else if (s === 'WARNING' && worst === 'NORMAL') worst = 'WARNING';
  }
  return worst;
}

export function getDailyExpensesForDay(
  day: number,
  rentMultiplier = 1,
  level = 1,
  apartmentMode?: ApartmentMode
): ExpenseLine[] {
  const safeDay = Math.max(1, day);
  const safeRentMult = Math.max(1, rentMultiplier);
  const levelMult = getLevelEconomyMultiplier(level);
  const dayMult = Math.min(1.3, Math.pow(1 + DAILY_EXPENSE_GROWTH_RATE, safeDay - 1));
  const rentDayMult = Math.min(1.22, Math.pow(1 + DAILY_EXPENSE_GROWTH_RATE, safeDay - 1));
  const rentLevelScale = 1 + (levelMult - 1) * 0.55;
  const otherLevelScale = 1 + (levelMult - 1) * 0.7;

  return DAILY_EXPENSES.map((item) => {
    if (item.id === 'rent') {
      if (apartmentMode === 'live_in') {
        return {
          ...item,
          amount: 0,
          description: 'Kendi evinde oturduğun için günlük kira giderin yok',
        };
      }
      return {
        ...item,
        amount: Math.round((item.amount * rentDayMult * safeRentMult * rentLevelScale) / 10) * 10,
      };
    }

    return {
      ...item,
      amount: Math.round((item.amount * dayMult * otherLevelScale) / 10) * 10,
    };
  });
}

export function getTotalDailyExpense(
  day: number,
  rentMultiplier = 1,
  level = 1,
  apartmentMode?: ApartmentMode
): number {
  return getDailyExpensesForDay(day, rentMultiplier, level, apartmentMode).reduce(
    (sum, item) => sum + item.amount,
    0
  );
}

export function resolveLivingPropertyTier(
  propertyTier: number,
  livingPropertyTier?: number,
  apartmentMode?: ApartmentMode
): number {
  const safeMaxResidential = Math.min(
    RESIDENTIAL_PROPERTY_MAX_TIER,
    Math.max(0, Math.trunc(propertyTier || 0))
  );
  if (safeMaxResidential <= 0) return 0;

  if (typeof livingPropertyTier === 'number' && Number.isFinite(livingPropertyTier)) {
    return Math.max(0, Math.min(safeMaxResidential, Math.trunc(livingPropertyTier)));
  }

  return apartmentMode === 'live_in' ? 1 : 0;
}

export function getSinglePropertyDailyRent(day: number, level = 1, tier = 1): number {
  const milestone = PROPERTY_MILESTONES.find((m) => m.tier === tier);
  if (!milestone || milestone.extraDailyRent <= 0) return 0;

  const safeDay = Math.max(1, day);
  const levelMult = getLevelEconomyMultiplier(level);
  const rentDayMult = Math.min(1.22, Math.pow(1 + DAILY_EXPENSE_GROWTH_RATE, safeDay - 1));
  const rentLevelScale = 1 + (levelMult - 1) * 0.55;
  return Math.round((milestone.extraDailyRent * rentDayMult * rentLevelScale) / 10) * 10;
}

export function getApartmentDailyRentIncome(
  day: number,
  level = 1,
  propertyTier = 1,
  apartmentMode?: ApartmentMode,
  livingPropertyTier?: number
): number {
  const safeTier = Math.max(0, Math.min(PROPERTY_MILESTONES.length, Math.trunc(propertyTier)));
  if (safeTier === 0) return 0;

  const resolvedLivingTier = resolveLivingPropertyTier(
    safeTier,
    livingPropertyTier,
    apartmentMode
  );

  let totalRent = 0;
  for (const milestone of PROPERTY_MILESTONES) {
    if (milestone.tier > safeTier) break;
    if (milestone.tier === resolvedLivingTier) continue;
    totalRent += getSinglePropertyDailyRent(day, level, milestone.tier);
  }

  return totalRent;
}

export function syncEnergyState(
  energy: number,
  lastUpdatedAt: number,
  nowMs = Date.now()
): { energy: number; energyLastUpdatedAt: number; nextRefillInMs: number } {
  const safeEnergy = Math.max(0, Math.min(MAX_ENERGY, Math.trunc(Number(energy) || 0)));
  const safeLast =
    typeof lastUpdatedAt === 'number' && Number.isFinite(lastUpdatedAt) && lastUpdatedAt > 0
      ? Math.min(nowMs, lastUpdatedAt)
      : nowMs;

  if (safeEnergy >= MAX_ENERGY) {
    return {
      energy: MAX_ENERGY,
      energyLastUpdatedAt: nowMs,
      nextRefillInMs: 0,
    };
  }

  const elapsed = Math.max(0, nowMs - safeLast);
  const gained = Math.floor(elapsed / ENERGY_REFILL_INTERVAL_MS);
  const nextEnergy = Math.min(MAX_ENERGY, safeEnergy + gained);

  if (nextEnergy >= MAX_ENERGY) {
    return {
      energy: MAX_ENERGY,
      energyLastUpdatedAt: nowMs,
      nextRefillInMs: 0,
    };
  }

  const nextLastUpdatedAt = safeLast + gained * ENERGY_REFILL_INTERVAL_MS;
  const remaining = Math.max(0, ENERGY_REFILL_INTERVAL_MS - (nowMs - nextLastUpdatedAt));

  return {
    energy: nextEnergy,
    energyLastUpdatedAt: nextLastUpdatedAt,
    nextRefillInMs: remaining,
  };
}

export function formatCountdownMs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getRealtimeBankInterestPerSecond(bankBalance: number): number {
  const safeBalance = Math.max(0, Number(bankBalance) || 0);
  if (safeBalance <= 0) return 0;
  return safeBalance * REALTIME_BANK_INTEREST_PER_SEC;
}

export function syncRealtimeBankInterest(
  bankBalance: number,
  lastUpdatedAt: number,
  nowMs = Date.now()
): { bankBalance: number; earned: number; bankInterestLastUpdatedAt: number } {
  const safeBalance = Math.max(0, Number(bankBalance) || 0);
  const safeLast =
    typeof lastUpdatedAt === 'number' && Number.isFinite(lastUpdatedAt) && lastUpdatedAt > 0
      ? Math.min(nowMs, lastUpdatedAt)
      : nowMs;

  if (safeBalance <= 0) {
    return {
      bankBalance: roundCurrency(safeBalance),
      earned: 0,
      bankInterestLastUpdatedAt: nowMs,
    };
  }

  const rawElapsedMs = Math.max(0, nowMs - safeLast);
  const cappedElapsedSec = Math.min(MAX_REALTIME_BANK_ACCRUAL_SECONDS, rawElapsedMs / 1000);
  const ratePerSec = safeBalance * REALTIME_BANK_INTEREST_PER_SEC;
  const rawEarned = ratePerSec * cappedElapsedSec;

  if (rawEarned < 0.01) {
    return {
      bankBalance: roundCurrency(safeBalance),
      earned: 0,
      bankInterestLastUpdatedAt:
        rawElapsedMs >= MAX_REALTIME_BANK_ACCRUAL_SECONDS * 1000 ? nowMs : safeLast,
    };
  }

  const earned = Math.min(MAX_REALTIME_BANK_ACCRUAL_CAP, Math.floor(rawEarned * 100) / 100);
  const nextBalance = roundCurrency(safeBalance + earned);

  const hitCap =
    rawElapsedMs >= MAX_REALTIME_BANK_ACCRUAL_SECONDS * 1000 ||
    earned >= MAX_REALTIME_BANK_ACCRUAL_CAP;
  const consumedMs = ratePerSec > 0 ? Math.min(rawElapsedMs, (earned / ratePerSec) * 1000) : rawElapsedMs;
  const nextLastUpdatedAt = hitCap ? nowMs : Math.round(safeLast + consumedMs);

  return {
    bankBalance: nextBalance,
    earned,
    bankInterestLastUpdatedAt: nextLastUpdatedAt,
  };
}

export function getNextPropertyMilestone(propertyTier: number): PropertyMilestone | null {
  const safeTier = Math.max(0, Math.trunc(propertyTier || 0));
  return PROPERTY_MILESTONES.find((m) => m.tier === safeTier + 1) ?? null;
}

export function getEnvelopeEntryFee(
  level = 1,
  cash = 0
): { rawFee: number; effectiveFee: number } {
  const levelMult = getLevelEconomyMultiplier(level);
  const rawFee = Math.round((150 * (1 + (levelMult - 1) * 0.4)) / 10) * 10;
  const effectiveFee = cash >= rawFee ? rawFee : 0;
  return { rawFee, effectiveFee };
}

export function clampCreditScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getMarketConditionMeta(condition: MarketCondition): {
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
} {
  switch (condition) {
    case 'BOOM':
      return {
        label: 'Piyasa Canlı',
        shortLabel: 'Canlı (+%15)',
        description: 'Nakit kartları +%10, eşya satışları +%15 daha kârlı.',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      };
    case 'RECESSION':
      return {
        label: 'Ekonomik Durgunluk',
        shortLabel: 'Durgun (-%20)',
        description: 'Nakit kartları %20, eşya satışları %15 daha düşük.',
        badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
      };
    case 'TAX_AUDIT':
      return {
        label: 'Vergi Denetimi',
        shortLabel: 'Denetim',
        description: 'Nakit kartları %10 düşük; gün sonu varlık vergisi %3.5 uygulanır.',
        badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
      };
    case 'CRISIS':
      return {
        label: 'Ekonomik Kriz',
        shortLabel: 'Kriz (-%30)',
        description:
          'Kriz dalgası: Nakit %30, eşya %25 düşer; banka faizi yarılanır, borç faizi +%50 artar ve %4 kriz vergisi kesilir.',
        badgeClass: 'bg-rose-600 text-white border-rose-300',
      };
    case 'NORMAL':
    default:
      return {
        label: 'Dengeli Piyasa',
        shortLabel: 'Normal',
        description: 'Tüm piyasa oranları normal dengede seyrediyor.',
        badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
      };
  }
}

function rollNextMarketCondition(nextDay: number): MarketCondition {
  if (nextDay <= 1) return 'NORMAL';
  const r = Math.random();

  // İlk 19 gün erişilebilir başlangıç temposu
  if (nextDay < 20) {
    if (r < 0.52) return 'NORMAL';
    if (r < 0.68) return 'BOOM';
    if (r < 0.88) return 'RECESSION';
    return 'TAX_AUDIT';
  }

  // 20-34. günler: Kriz olayları ve zorlayıcı piyasa döngüleri devreye girer
  if (nextDay < 35) {
    if (r < 0.28) return 'NORMAL';
    if (r < 0.40) return 'BOOM';
    if (r < 0.64) return 'RECESSION';
    if (r < 0.82) return 'TAX_AUDIT';
    return 'CRISIS';
  }

  // 35-54. günler: Ekonomik kriz ve durgunluk sıklığı daha da artar
  if (nextDay < 55) {
    if (r < 0.22) return 'NORMAL';
    if (r < 0.34) return 'BOOM';
    if (r < 0.59) return 'RECESSION';
    if (r < 0.76) return 'TAX_AUDIT';
    return 'CRISIS';
  }

  // 55. gün ve sonrası: Yüksek servet yönetimi gerektiren yoğun kriz dönemi
  if (r < 0.18) return 'NORMAL';
  if (r < 0.28) return 'BOOM';
  if (r < 0.54) return 'RECESSION';
  if (r < 0.72) return 'TAX_AUDIT';
  return 'CRISIS';
}

export function evaluateMilestoneVictory(state: GameState): GameState {
  if (state.freePlayMode) return state;
  const currentTier = state.propertyTier ?? (state.ownsApartment ? 1 : 0);
  const nextMilestone = getNextPropertyMilestone(currentTier);
  if (!nextMilestone) return state;

  const totalDebt = getTotalDebt(state.debts);
  const netWorth = getNetWorth(state);
  const credit = state.creditScore ?? 70;

  if (
    totalDebt === 0 &&
    netWorth >= nextMilestone.targetNetWorth &&
    state.day >= nextMilestone.minDay &&
    credit >= nextMilestone.minCredit
  ) {
    if (nextMilestone.tier >= PROPERTY_MILESTONES.length) {
      return {
        ...state,
        propertyTier: nextMilestone.tier,
        ownsApartment: true,
        apartmentAwardedDay: state.apartmentAwardedDay ?? state.day,
        freePlayMode: true,
        recentLogs: [
          {
            id: `milestone-${nextMilestone.tier}-${state.day}`,
            day: state.day,
            envelopeNumber: state.envelopesOpenedToday,
            type: 'SURPRISE' as const,
            title: `${nextMilestone.title} Kuruldu!`,
            summary: `Günlük +${formatGold(nextMilestone.extraDailyRent)} holding geliri eklendi.`,
            amountText: `+${formatGold(nextMilestone.extraDailyRent)}/gün`,
            isPositive: true,
          },
          ...state.recentLogs,
        ].slice(0, 20),
        stats: {
          ...state.stats,
          propertyTier: nextMilestone.tier,
        },
      };
    }

    return {
      ...state,
      propertyTier: nextMilestone.tier,
      ownsApartment: true,
      apartmentAwardedDay: state.apartmentAwardedDay ?? state.day,
      phase: 'VICTORY',
      stats: {
        ...state.stats,
        propertyTier: nextMilestone.tier,
      },
    };
  }

  return state;
}

interface TieredCatalogEntry {
  minTier: number;
  maxTier?: number;
}

function pickWeightedByTier<T extends TieredCatalogEntry>(catalog: T[], tierIndex: number): T {
  const eligible = catalog.filter(
    (entry) =>
      tierIndex >= entry.minTier &&
      (entry.maxTier === undefined || tierIndex <= entry.maxTier)
  );
  const pool = eligible.length > 0 ? eligible : catalog;
  const weights = pool.map((entry) => {
    if (entry.minTier === tierIndex) return 3;
    if (entry.minTier === tierIndex - 1) return 2;
    return 1;
  });
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let cursor = Math.random() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    cursor -= weights[i];
    if (cursor <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

interface ItemCatalogTemplate extends TieredCatalogEntry {
  name: string;
  min: number;
  max: number;
  cat: NonNullable<EnvelopeOutcome['itemCategory']>;
}

const ITEM_CATALOG: ItemCatalogTemplate[] = [
  // Sv. 1–10 (Tier 0)
  { name: 'Akıllı Telefon', min: 1600, max: 3200, cat: 'phone', minTier: 0, maxTier: 2 },
  { name: 'Antika Altın Sikke', min: 1400, max: 2600, cat: 'antique', minTier: 0, maxTier: 2 },
  { name: 'Lüks Kol Saati', min: 2000, max: 3900, cat: 'watch', minTier: 0, maxTier: 3 },
  { name: 'Dizüstü Bilgisayar', min: 2600, max: 5000, cat: 'laptop', minTier: 0, maxTier: 3 },
  { name: 'Altın Bilezik', min: 2400, max: 4600, cat: 'gold', minTier: 0, maxTier: 4 },
  { name: 'Pırlanta Yüzük', min: 3400, max: 6000, cat: 'jewelry', minTier: 0, maxTier: 4 },

  // Sv. 11–20 (Tier 1)
  { name: 'Oyuncu Bilgisayarı Pro', min: 2500, max: 4600, cat: 'laptop', minTier: 1, maxTier: 4 },
  { name: 'Tam Altın Seti', min: 2700, max: 4900, cat: 'gold', minTier: 1, maxTier: 5 },
  { name: 'İsviçre Kronograf Saat', min: 2600, max: 4700, cat: 'watch', minTier: 1, maxTier: 5 },
  { name: 'Şehir Scooter & Motor', min: 2900, max: 5200, cat: 'car', minTier: 1, maxTier: 4 },
  { name: 'Zümrüt Kolye', min: 3300, max: 5700, cat: 'jewelry', minTier: 1, maxTier: 5 },

  // Sv. 21–30 (Tier 2)
  { name: 'Klasik Spor Otomobil', min: 3200, max: 5600, cat: 'car', minTier: 2, maxTier: 5 },
  { name: 'Ünlü Ressam Tablosu', min: 2800, max: 5100, cat: 'art', minTier: 2, maxTier: 6 },
  { name: 'Soğuk Cüzdan Bitcoin', min: 3000, max: 5400, cat: 'crypto_rig', minTier: 2, maxTier: 6 },
  { name: '24 Ayar Külçe Altın', min: 3100, max: 5500, cat: 'gold', minTier: 2, maxTier: 6 },
  { name: 'Safir Taç & Broş', min: 3400, max: 5900, cat: 'jewelry', minTier: 2, maxTier: 6 },

  // Sv. 31–40 (Tier 3)
  { name: 'Süper Spor Araba', min: 3500, max: 6100, cat: 'car', minTier: 3, maxTier: 7 },
  { name: 'İmza Koleksiyon Heykeli', min: 3100, max: 5500, cat: 'art', minTier: 3, maxTier: 7 },
  { name: 'Özel Plakalı VIP SUV', min: 3300, max: 5800, cat: 'car', minTier: 3, maxTier: 7 },
  { name: 'Kuyumcu Altın Kasası', min: 3400, max: 6000, cat: 'gold', minTier: 3, maxTier: 7 },

  // Sv. 41–50 (Tier 4)
  { name: 'Lüks Motor Yat', min: 3700, max: 6500, cat: 'yacht', minTier: 4, maxTier: 8 },
  { name: 'Tarihi Müze Eseri', min: 3300, max: 5900, cat: 'art', minTier: 4, maxTier: 8 },
  { name: 'Tourbillon Platin Saat', min: 3500, max: 6200, cat: 'watch', minTier: 4, maxTier: 8 },
  { name: 'Kraliyet Elmas Gerdanlık', min: 3900, max: 6700, cat: 'jewelry', minTier: 4, maxTier: 8 },

  // Sv. 51–60 (Tier 5)
  { name: 'Boğaz Manzaralı Villa', min: 4000, max: 7000, cat: 'villa', minTier: 5, maxTier: 9 },
  { name: 'Mega Yat Hissesi', min: 3800, max: 6600, cat: 'yacht', minTier: 5, maxTier: 9 },
  { name: 'Kurumsal Kripto Kasası', min: 3600, max: 6300, cat: 'crypto_rig', minTier: 5, maxTier: 9 },
  { name: 'Sınırlı Üretim Hiper Araba', min: 3900, max: 6800, cat: 'car', minTier: 5, maxTier: 9 },

  // Sv. 61–70 (Tier 6)
  { name: 'Özel Şehir Helikopteri', min: 4200, max: 7200, cat: 'helicopter', minTier: 6 },
  { name: 'Merkez Altın Rezervi', min: 4000, max: 6900, cat: 'gold', minTier: 6 },
  { name: 'Nadir Kraliyet Tacı', min: 4100, max: 7100, cat: 'jewelry', minTier: 6 },
  { name: 'Denize Sıfır Malikane', min: 4300, max: 7400, cat: 'villa', minTier: 6 },

  // Sv. 71–80 (Tier 7)
  { name: 'Özel İş Jeti', min: 4500, max: 7700, cat: 'helicopter', minTier: 7 },
  { name: '60 Metre Süper Yat', min: 4300, max: 7400, cat: 'yacht', minTier: 7 },
  { name: 'Rönesans Usta Tablosu', min: 4100, max: 7100, cat: 'art', minTier: 7 },
  { name: 'Elmas İşlemeli Saat', min: 4200, max: 7300, cat: 'watch', minTier: 7 },

  // Sv. 81–90 (Tier 8)
  { name: 'Özel Ada Rezidansı', min: 4700, max: 8000, cat: 'villa', minTier: 8 },
  { name: 'Özel Jet Filosu', min: 4800, max: 8200, cat: 'helicopter', minTier: 8 },
  { name: 'Tarihi Saray Mücevheri', min: 4500, max: 7700, cat: 'jewelry', minTier: 8 },

  // Sv. 91–100 (Tier 9)
  { name: 'Mega Gökdelen Katı', min: 5000, max: 8500, cat: 'villa', minTier: 9 },
  { name: 'Ultra Lüks Süper Yat', min: 4900, max: 8300, cat: 'yacht', minTier: 9 },
  { name: 'Efsanevi Hiper Oto Koleksiyonu', min: 4800, max: 8100, cat: 'car', minTier: 9 },
  { name: 'Altın Rezerv Sertifikası', min: 4700, max: 8000, cat: 'gold', minTier: 9 },
];

interface DebtCatalogTemplate extends TieredCatalogEntry {
  title: string;
  min: number;
  max: number;
  rate: number;
}

const DEBT_CATALOG: DebtCatalogTemplate[] = [
  // Sv. 1–10 (Tier 0)
  { title: 'Beklenmedik Fatura Borcu', min: 1400, max: 3000, rate: 0.03, minTier: 0, maxTier: 2 },
  { title: 'Gecikmiş Trafik Cezası', min: 1700, max: 3500, rate: 0.05, minTier: 0, maxTier: 3 },
  { title: 'Vergi Cezası Borcu', min: 2100, max: 4200, rate: 0.04, minTier: 0, maxTier: 3 },
  { title: 'Senet Borcu', min: 2600, max: 5000, rate: 0.05, minTier: 0, maxTier: 4 },
  { title: 'Acil Kredi Borcu', min: 3200, max: 5900, rate: 0.06, minTier: 0, maxTier: 4 },

  // Sv. 11–20 (Tier 1)
  { title: 'Kredi Kartı Ekstre Borcu', min: 2200, max: 4300, rate: 0.04, minTier: 1, maxTier: 4 },
  { title: 'Esnaf Kefalet Borcu', min: 2700, max: 5000, rate: 0.05, minTier: 1, maxTier: 5 },
  { title: 'Dükkan Kira Farkı Borcu', min: 2500, max: 4600, rate: 0.04, minTier: 1, maxTier: 5 },

  // Sv. 21–30 (Tier 2)
  { title: 'Şirket Stopaj Vergisi', min: 2800, max: 5200, rate: 0.05, minTier: 2, maxTier: 6 },
  { title: 'Ticari Araç Taksit Borcu', min: 3200, max: 5700, rate: 0.05, minTier: 2, maxTier: 6 },
  { title: 'Özel Sigorta Prim Borcu', min: 2600, max: 4900, rate: 0.04, minTier: 2, maxTier: 6 },

  // Sv. 31–40 (Tier 3)
  { title: 'İthalat Gümrük Borcu', min: 3200, max: 5800, rate: 0.05, minTier: 3, maxTier: 7 },
  { title: 'Lüks Araç Bakım & Kasko Borcu', min: 3000, max: 5500, rate: 0.05, minTier: 3, maxTier: 7 },
  { title: 'Kurumsal Kredi Taksiti', min: 3500, max: 6200, rate: 0.06, minTier: 3, maxTier: 7 },

  // Sv. 41–50 (Tier 4)
  { title: 'Tefeci Acil Nakit Borcu', min: 3700, max: 6600, rate: 0.07, minTier: 4, maxTier: 8 },
  { title: 'Yüksek Gelir Vergisi Cezası', min: 3400, max: 6100, rate: 0.05, minTier: 4, maxTier: 8 },
  { title: 'Ticari Senet Protestosu', min: 3600, max: 6400, rate: 0.06, minTier: 4, maxTier: 8 },

  // Sv. 51–60 (Tier 5)
  { title: 'Yat Liman Bağlama Borcu', min: 3800, max: 6800, rate: 0.05, minTier: 5, maxTier: 9 },
  { title: 'Şirket Sermaye Açığı', min: 4000, max: 7100, rate: 0.06, minTier: 5, maxTier: 9 },
  { title: 'Uluslararası Gümrük Cezası', min: 3700, max: 6600, rate: 0.05, minTier: 5, maxTier: 9 },

  // Sv. 61–70 (Tier 6)
  { title: 'Holding Tahvil Borcu', min: 4100, max: 7300, rate: 0.06, minTier: 6 },
  { title: 'Villa Emlak Vergisi Cezası', min: 3900, max: 6900, rate: 0.05, minTier: 6 },
  { title: 'Büyük İhale Teminat Borcu', min: 4300, max: 7600, rate: 0.06, minTier: 6 },

  // Sv. 71–80 (Tier 7)
  { title: 'Özel Jet Hangar & Bakım Borcu', min: 4400, max: 7800, rate: 0.06, minTier: 7 },
  { title: 'Milyoner Servet Vergisi', min: 4500, max: 7900, rate: 0.05, minTier: 7 },
  { title: 'Kurumsal Sendikasyon Borcu', min: 4700, max: 8200, rate: 0.07, minTier: 7 },

  // Sv. 81–90 (Tier 8)
  { title: 'Offshore Teminat Açığı', min: 4700, max: 8300, rate: 0.06, minTier: 8 },
  { title: 'Küresel Lojistik Tazminatı', min: 4800, max: 8500, rate: 0.06, minTier: 8 },
  { title: 'Yatırım Fonu Zarar Borcu', min: 5000, max: 8700, rate: 0.07, minTier: 8 },

  // Sv. 91–100 (Tier 9)
  { title: 'Merkez Konsorsiyum Borcu', min: 5200, max: 9000, rate: 0.07, minTier: 9 },
  { title: 'Holding Devir Cezası', min: 5000, max: 8700, rate: 0.06, minTier: 9 },
  { title: 'Büyük Piyasa Teminat Borcu', min: 5300, max: 9200, rate: 0.07, minTier: 9 },
];

interface SpouseExpenseTemplate extends TieredCatalogEntry {
  itemTitle: string;
  itemKind: SpouseItemKind;
  speech: string;
  min: number;
  max: number;
  forceDebt?: boolean;
  debtRate?: number;
}

const KOKOS_EXPENSE_TEMPLATES: SpouseExpenseTemplate[] = [
  {
    itemTitle: 'Midilli Atı',
    itemKind: 'pony',
    speech: 'Aşkım dayanamadım, bahçeye çok tatlı bir midilli aldım! Ücretini hesaptan ödedim.',
    min: 2000,
    max: 3500,
    minTier: 0,
    maxTier: 5,
  },
  {
    itemTitle: 'Altın Gününde Altın Aldı',
    itemKind: 'gold_day',
    speech: 'Komşularla altın gününe gittik, sıra bendeydi; tam altın takıp hesaptan ödedim canım!',
    min: 1700,
    max: 3100,
    minTier: 0,
  },
  {
    itemTitle: 'Tasarım Deri Çanta',
    itemKind: 'bag',
    speech: 'Kızlarla AVM’ye indik, sınırlı üretim tasarım çantayı görünce hemen kaptım!',
    min: 1400,
    max: 2700,
    minTier: 0,
  },
  {
    itemTitle: 'Pırlanta Küpe & Mücevher',
    itemKind: 'jewelry',
    speech: 'Vitrine bakarken bu pırlanta küpeler beni çağırdı, hesaptan düşüverdim hayatım!',
    min: 1800,
    max: 3200,
    minTier: 0,
  },
  {
    itemTitle: '24 Ayar Altın Bilezik Seti',
    itemKind: 'gold_jewelry',
    speech: 'Kuyumcuda bu altın bilezik setine bayıldım, hemen koluma takıp hesaptan geçtim!',
    min: 2200,
    max: 3800,
    minTier: 0,
  },
  {
    itemTitle: '5 Yıldızlı VIP SPA Paketi',
    itemKind: 'spa',
    speech: 'Çok stres oldum tatlım, kendime lüks SPA ve bakım paketi yazdırdım!',
    min: 1200,
    max: 2200,
    minTier: 0,
    maxTier: 6,
  },
  {
    itemTitle: 'Özel Dikim İpek Elbise',
    itemKind: 'dress',
    speech: 'Akşamki davet için butikten özel tasarım elbise aldım, şıklığım sana yakışsın!',
    min: 1400,
    max: 2600,
    minTier: 0,
  },
  {
    itemTitle: 'Pırlantalı Lüks Kadın Saati',
    itemKind: 'spouse_watch',
    speech: 'Saat mağazasında taşlı altın saati görünce dayanamadım, hemen aldım hayatım!',
    min: 1900,
    max: 3400,
    minTier: 0,
  },
  {
    itemTitle: 'Bodrum / Maldivler Lüks Tatili',
    itemKind: 'vacation',
    speech: 'Kızlarla hafta sonu lüks tatile kaçtık, otel ve uçak faturasını hesaptan kapattım!',
    min: 2300,
    max: 4000,
    minTier: 0,
  },
  {
    itemTitle: 'Lüks Cabrio Araba Aldı',
    itemKind: 'spouse_car',
    speech: 'Galeride üstü açık kırmızı cabrio gördüm, kendime hediye araba aldım hayatım!',
    min: 2800,
    max: 4700,
    minTier: 1,
  },
  {
    itemTitle: 'Arabayla Kaza Yaptı! (Hasar Borcu)',
    itemKind: 'car_crash',
    speech: 'Aşkım park ederken süper lüks bir cipe çarptım! Kasko yetmedi, masraf borca yazıldı!',
    min: 2500,
    max: 4500,
    minTier: 1,
    forceDebt: true,
    debtRate: 0.05,
  },
  {
    itemTitle: 'Sosyete Mücevher Müzayedesi',
    itemKind: 'jewelry',
    speech: 'Özel müzayedede nadir zümrüt gerdanlığa son teklifi verip aldım, hayırlı olsun!',
    min: 2800,
    max: 4800,
    minTier: 3,
  },
  {
    itemTitle: 'Özel Şoförlü VIP SUV Aldı',
    itemKind: 'spouse_car',
    speech: 'Şehir içi rahat edeyim diye VIP SUV aldım, ilk peşinatını hesaptan çektim!',
    min: 3200,
    max: 5400,
    minTier: 4,
  },
  {
    itemTitle: 'Lüks Butik & Senet Borcu',
    itemKind: 'mafia_debt',
    speech: 'Moda haftasında kendimi tutamadım, özel koleksiyona yüksek senet imzaladım!',
    min: 3200,
    max: 5500,
    minTier: 5,
    forceDebt: true,
    debtRate: 0.06,
  },
];

const KUMARBAZ_EXPENSE_TEMPLATES: SpouseExpenseTemplate[] = [
  {
    itemTitle: 'Acil Oyun Borcu',
    itemKind: 'gamble_debt',
    speech: 'Hayatım kusura bakma, masada şansım dönmedi; şu kadar oyun borcum var, hesaptan kapattım!',
    min: 2000,
    max: 3600,
    minTier: 0,
  },
  {
    itemTitle: 'Mafyaya Oyun Borcu!',
    itemKind: 'mafia_debt',
    speech: 'Arka odadaki büyük oyunda mafyaya borçlandım! Acil ödenmezse faiziyle kapıya dayanacaklar!',
    min: 2400,
    max: 4200,
    minTier: 0,
    forceDebt: true,
    debtRate: 0.06,
  },
  {
    itemTitle: 'Yarış Oyunu Kupon Borcu',
    itemKind: 'horse_bet',
    speech: 'Son ayakta bankom burun farkıyla yattı, oyun borcumu bizim hesaptan ödedim!',
    min: 1400,
    max: 2700,
    minTier: 0,
    maxTier: 6,
  },
  {
    itemTitle: 'Kaldıraçlı Kripto Kaybı',
    itemKind: 'crypto',
    speech: 'Coin kesin yükselecek dedim ama ters köşe olduk, teminat açığını hesaptan çektim!',
    min: 1800,
    max: 3300,
    minTier: 0,
  },
  {
    itemTitle: 'VIP Masa Hesabı',
    itemKind: 'vip_table',
    speech: 'Arkadaşlara VIP masa açtım, masada karizmayı çizdirmeyelim diye hesabı ben ödedim!',
    min: 1300,
    max: 2400,
    minTier: 0,
  },
  {
    itemTitle: 'Lüks Koleksiyon Saati',
    itemKind: 'spouse_watch',
    speech: 'Maç oyunu çıkışı kendime gösterişli altın bir kol saati kaptım, bedelini hesaptan düştüm!',
    min: 1600,
    max: 3000,
    minTier: 0,
  },
  {
    itemTitle: 'Spor Araba Aldı',
    itemKind: 'spouse_car',
    speech: 'Oyun tutar diye güvenip kendime spor araba aldım! Peşinatı hesaptan çektim hayatım.',
    min: 2800,
    max: 4700,
    minTier: 1,
  },
  {
    itemTitle: 'Arabayla Kaza Yaptı! (Hasar Borcu)',
    itemKind: 'car_crash',
    speech: 'Otobanda gaza fazla bastım, arabayı bariyere vurdum! Tamir masrafı borca eklendi!',
    min: 2500,
    max: 4500,
    minTier: 1,
    forceDebt: true,
    debtRate: 0.05,
  },
  {
    itemTitle: 'Kıbrıs / Monte Carlo Lüks Tatili',
    itemKind: 'vacation',
    speech: 'Hafta sonu kafa dağıtmaya lüks tatile uçtum, masrafları hesaptan geçtim!',
    min: 2200,
    max: 4000,
    minTier: 1,
  },
  {
    itemTitle: 'Büyük Oyun & Senet Faizi',
    itemKind: 'mafia_debt',
    speech: 'Büyük derbide ters skor gelince oyundan ağır borç yazdılar, vadesi işliyor!',
    min: 3100,
    max: 5300,
    minTier: 3,
    forceDebt: true,
    debtRate: 0.07,
  },
  {
    itemTitle: 'Süper Spor Arabayla Kaza!',
    itemKind: 'car_crash',
    speech: 'Yarışta direksiyonu kaçırdım, lüks spor aracı perte çıkardık; ağır tamir borcu çıktı!',
    min: 3400,
    max: 5800,
    minTier: 5,
    forceDebt: true,
    debtRate: 0.06,
  },
];

export function pickSpouseTriggerSlot(
  minSlot = 1,
  maxSlot = ENVELOPES_PER_DAY - 1,
  avoidSlots: number[] = []
): number | null {
  if (minSlot > maxSlot) return null;
  const candidates: number[] = [];
  for (let s = minSlot; s <= maxSlot; s++) {
    if (!avoidSlots.includes(s)) candidates.push(s);
  }
  const pool =
    candidates.length > 0
      ? candidates
      : Array.from({ length: maxSlot - minSlot + 1 }, (_, i) => minSlot + i);
  return pool[randomInt(0, pool.length - 1)];
}

function deductFromHouseholdAccounts(
  cash: number,
  bankBalance: number,
  debts: DebtItem[],
  amount: number,
  day: number,
  debtTitle: string,
  debtSource: string,
  debtRate: number
): {
  nextCash: number;
  nextBank: number;
  nextDebts: DebtItem[];
  paidFromCash: number;
  paidFromBank: number;
  addedAsDebt: number;
} {
  let remaining = roundCurrency(Math.max(0, amount));
  let nextCash = cash;
  let nextBank = bankBalance;
  const nextDebts = debts.map((d) => ({ ...d }));

  const paidFromCash = Math.min(nextCash, remaining);
  nextCash = roundCurrency(nextCash - paidFromCash);
  remaining = roundCurrency(remaining - paidFromCash);

  const paidFromBank = Math.min(nextBank, remaining);
  nextBank = roundCurrency(nextBank - paidFromBank);
  remaining = roundCurrency(remaining - paidFromBank);

  const addedAsDebt = remaining;
  if (addedAsDebt > 0) {
    nextDebts.push({
      id: uid('debt-sp'),
      title: debtTitle,
      amount: addedAsDebt,
      initialAmount: addedAsDebt,
      dailyInterestRate: debtRate,
      daysUnpaid: 1,
      totalInterestAccrued: 0,
      totalPaid: 0,
      createdDay: day,
      source: debtSource,
    });
  }

  return {
    nextCash,
    nextBank,
    nextDebts,
    paidFromCash,
    paidFromBank,
    addedAsDebt,
  };
}

function hasSpouseEnvelope(envelopes: SealedEnvelope[]): boolean {
  return envelopes.some(
    (e) =>
      e.outcome?.surpriseKind === 'luxury_spouse' ||
      e.outcome?.surpriseKind === 'gambler_spouse'
  );
}

function generateSingleOutcome(
  day: number,
  rentMultiplier = 1,
  activeSpouses: ActiveSpouse[] = [],
  blockedSpouseTypesInHand: SpouseType[] = [],
  playerGender: PlayerGender = 'male',
  level = 1,
  lastRentHikeDay = 0,
  apartmentMode?: ApartmentMode,
  blockedRentHikeInHand = false,
  marketCondition: MarketCondition = 'NORMAL',
  divorced = false
): EnvelopeOutcome {
  const roll = Math.random();
  const tierIndex = getLevelTierIndex(level);
  const levelEcon = getLevelEconomyMultiplier(level);
  const dayScale = 1 + Math.min(day - 1, 24) * 0.02;
  const combinedScale = levelEcon * Math.min(dayScale, 1.3);
  const rewardScale = combinedScale * (1 + tierIndex * 0.06);
  const cashMarketMult =
    marketCondition === 'BOOM'
      ? 1.1
      : marketCondition === 'RECESSION'
      ? 0.8
      : marketCondition === 'TAX_AUDIT'
      ? 0.9
      : marketCondition === 'CRISIS'
      ? 0.7
      : 1;
  const itemMarketMult =
    marketCondition === 'BOOM'
      ? 1.15
      : marketCondition === 'RECESSION'
      ? 0.85
      : marketCondition === 'CRISIS'
      ? 0.75
      : 1;

  // 20. günden sonra ekonomik kriz ve borç riski kartları daha sık çıkar
  const isNegativeMarket =
    marketCondition === 'CRISIS' ||
    marketCondition === 'RECESSION' ||
    marketCondition === 'TAX_AUDIT';
  const cashCut =
    day < 20
      ? 0.33
      : day >= 55
      ? isNegativeMarket
        ? 0.25
        : 0.27
      : isNegativeMarket
      ? 0.27
      : 0.29;
  const itemCut = day < 20 ? 0.55 : cashCut + (day >= 55 ? 0.2 : 0.21);
  const debtCut =
    day < 20 ? 0.82 : itemCut + (marketCondition === 'CRISIS' ? 0.31 : 0.29);

  if (roll < cashCut) {
    const tierRoll = Math.random();
    let amount: number;
    let title: string;
    let subtitle: string;

    if (tierRoll < 0.55) {
      amount = Math.round((randomStep(600, 1500, 100) * rewardScale * cashMarketMult) / 100) * 100;
      title = tierIndex >= 4 ? 'Kalın Nakit Kartı' : 'Nakit Kartı';
      subtitle = 'Günlük masraflara destek olacak sıcak nakit.';
    } else if (tierRoll < 0.88) {
      amount = Math.round((randomStep(1700, 3200, 100) * rewardScale * cashMarketMult) / 100) * 100;
      title = tierIndex >= 5 ? 'VIP Nakit Kartı' : 'Dolgun Nakit Kartı';
      subtitle = 'İyi bir nakit destesi kasana doğrudan eklendi.';
    } else {
      amount = Math.round((randomStep(3600, 5800, 100) * rewardScale * cashMarketMult) / 100) * 100;
      title = tierIndex >= 6 ? 'Dev Kasa Destesi' : 'Büyük Nakit Destesi';
      subtitle = 'Şanslı bir kart! Yüksek miktarda nakit para çıktı.';
    }

    return { type: 'CASH', title, subtitle, amount };
  }

  if (roll < itemCut) {
    const picked = pickWeightedByTier(ITEM_CATALOG, tierIndex);
    const salePrice =
      Math.round((randomStep(picked.min, picked.max, 100) * combinedScale * itemMarketMult) / 100) *
      100;

    return {
      type: 'ITEM',
      title: picked.name,
      subtitle: 'Eşya anında satıldı ve satış bedeli nakit bakiyene aktarıldı.',
      amount: salePrice,
      itemCategory: picked.cat,
    };
  }

  if (roll < debtCut) {
    const tpl = pickWeightedByTier(DEBT_CATALOG, tierIndex);
    const amount =
      Math.round((randomStep(tpl.min, tpl.max, 100) * combinedScale) / 100) * 100;

    return {
      type: 'DEBT',
      title: tpl.title,
      subtitle: `Günlük %${Math.round(tpl.rate * 100)} bileşik faiz işleyen yeni borç eklendi.`,
      amount,
      interestRate: tpl.rate,
    };
  }

  // Check if unowned spouse (strictly matched to playerGender) should be drawn from this SURPRISE envelope
  // After divorce (or Day 53+), spouses can never spawn from envelopes again.
  const allowSpouseRoll = !divorced && day < DIVORCE_SHOCK_DAY;
  const allowedSpouse = getAllowedSpouseForGender(playerGender);
  const missingSpouses: SpouseType[] =
    allowSpouseRoll &&
    !activeSpouses.some((s) => s.type === allowedSpouse) &&
    !blockedSpouseTypesInHand.includes(allowedSpouse)
      ? [allowedSpouse]
      : [];

  if (missingSpouses.length > 0 && Math.random() < 0.44) {
    const chosenSpouse = missingSpouses[randomInt(0, missingSpouses.length - 1)];
    if (chosenSpouse === 'kokos') {
      const initialCost =
        Math.round((randomStep(1100, 1900, 100) * combinedScale) / 100) * 100;
      return {
        type: 'SURPRISE',
        surpriseKind: 'luxury_spouse',
        spouseType: 'kokos',
        title: 'Kokoş Eş Çıktı!',
        subtitle:
          'Hoş geldin alışverişi yaptı! Artık her 10 kartta seviyenize göre lüks harcama çıkaracak.',
        amount: initialCost,
      };
    }
    const initialCost =
      Math.round((randomStep(1200, 2000, 100) * combinedScale) / 100) * 100;
    return {
      type: 'SURPRISE',
      surpriseKind: 'gambler_spouse',
      spouseType: 'kumarbaz',
      title: 'Vurdumduymaz Eş Çıktı!',
      subtitle:
        'İlk oyun masrafını yazdı! Artık her 10 kartta seviyenize göre oyun/araç borcu çıkaracak.',
      amount: initialCost,
    };
  }

  // 20. günden itibaren sürpriz kartlarda rastgele ekonomik kriz ve stratejik piyasa dalgalanması olayları tetiklenir
  const strategicFluctuationChance =
    day < 5 ? 0 : day < 20 ? 0.22 : (day >= 55 ? 0.34 : day >= 35 ? 0.3 : 0.26);

  if (strategicFluctuationChance > 0 && Math.random() < strategicFluctuationChance) {
    const stratRoll = Math.random();

    // 1) Ani Piyasa Dalgalanması (gün içi canlı piyasa rejimini değiştirir)
    if (stratRoll < 0.34) {
      const isDownturnNow =
        marketCondition === 'CRISIS' ||
        marketCondition === 'RECESSION' ||
        marketCondition === 'TAX_AUDIT';

      if (isDownturnNow && Math.random() < 0.56) {
        const reliefCash =
          Math.round((randomStep(1600, 3200, 100) * rewardScale) / 100) * 100;
        return {
          type: 'SURPRISE',
          surpriseKind: 'market_shift',
          crisisScenarioId: 'shift_boom',
          marketShiftTo: 'BOOM',
          isPositiveOutcome: true,
          title: 'Merkez Bankası Teşvik Paketi',
          subtitle:
            'Acil likidite ve teşvik hamlesi piyasayı canlandırdı! Bugünkü piyasa Canlı (+%15) moduna geçti.',
          amount: reliefCash,
          strategicTag: 'Piyasa → Canlı (+%15)',
        };
      }

      if (day >= 20 && marketCondition !== 'CRISIS' && Math.random() < 0.52) {
        const panicFee =
          Math.round((randomStep(1400, 2800, 100) * combinedScale) / 100) * 100;
        return {
          type: 'SURPRISE',
          surpriseKind: 'market_shift',
          crisisScenarioId: 'shift_crisis',
          marketShiftTo: 'CRISIS',
          isPositiveOutcome: false,
          title: 'Küresel Piyasa Panik Dalgası',
          subtitle:
            'Sert satış dalgası bugünkü piyasayı Ekonomik Kriz moduna çevirdi! Kalan kartlar ve mezatlar etkilenecek.',
          amount: panicFee,
          strategicTag: 'Piyasa → Ekonomik Kriz!',
        };
      }

      const shiftToAudit = marketCondition !== 'TAX_AUDIT' && Math.random() < 0.45;
      if (shiftToAudit) {
        const auditFee =
          Math.round((randomStep(1000, 2100, 100) * combinedScale) / 100) * 100;
        return {
          type: 'SURPRISE',
          surpriseKind: 'market_shift',
          crisisScenarioId: 'shift_tax',
          marketShiftTo: 'TAX_AUDIT',
          isPositiveOutcome: false,
          title: 'Olağanüstü Maliye Denetimi',
          subtitle:
            'Bugünkü piyasa Vergi Denetimi moduna geçti! Gün sonu servet vergisi %3.5 olarak işleyecek.',
          amount: auditFee,
          strategicTag: 'Piyasa → Denetim (%3.5)',
        };
      }

      const shockFee =
        Math.round((randomStep(1100, 2200, 100) * combinedScale) / 100) * 100;
      return {
        type: 'SURPRISE',
        surpriseKind: 'market_shift',
        crisisScenarioId: 'shift_recession',
        marketShiftTo: 'RECESSION',
        isPositiveOutcome: false,
        title: 'Ani Durgunluk & Talep Daralması',
        subtitle:
          'Siparişler kesildi ve piyasa Durgunluk (-%20) moduna girdi. Eşya ve nakit getirileri düştü.',
        amount: shockFee,
        strategicTag: 'Piyasa → Durgun (-%20)',
      };
    }

    // 2) Kriz Kalkanı / Stratejik Fırsat (banka rezervi ve kredi disiplini ödülü)
    if (stratRoll < 0.62) {
      if (Math.random() < 0.55) {
        const baseFloor = Math.round((1800 * rewardScale) / 100) * 100;
        return {
          type: 'SURPRISE',
          surpriseKind: 'crisis_hedge',
          crisisScenarioId: 'hedge_bank',
          isPositiveOutcome: true,
          title: 'Altın & Döviz Hedge Getirisi',
          subtitle:
            'Bankadaki birikimin kur/enflasyon dalgasından kazanç üretti! Kriz günlerinde getirisi artar.',
          amount: baseFloor,
          strategicTag: 'Banka Rezervi Hedge',
        };
      }
      const dipReward =
        Math.round((randomStep(2400, 4600, 100) * rewardScale) / 100) * 100;
      return {
        type: 'SURPRISE',
        surpriseKind: 'crisis_hedge',
        crisisScenarioId: 'hedge_dip',
        isPositiveOutcome: true,
        title: 'Kriz İndirimli Tahvil Fırsatı',
        subtitle:
          'Piyasa paniğinde ucuza toplanan varlıklardan stratejik kâr ve kredi notu artışı kazanıldı!',
        amount: dipReward,
        strategicTag: 'Kriz Fırsatı · Kredi +3',
      };
    }

    // 3) Kredi Sıkılaşması (borçluları sıkıştırır, borçsuzu ödüllendirir)
    if (stratRoll < 0.82 && day >= 12) {
      const baseCrunch =
        Math.round((randomStep(1800, 3400, 100) * combinedScale) / 100) * 100;
      return {
        type: 'SURPRISE',
        surpriseKind: 'credit_crunch',
        crisisScenarioId: 'crunch_margin',
        title: 'Kredi Sıkılaşması & Teminat Çağrısı',
        subtitle:
          'Borcun varsa acil teminat kesilir ve borç faizin yükselir; borcun yoksa Kredibilite Primi kazanırsın!',
        amount: baseCrunch,
        strategicTag: 'Borçlu: Teminat · Borçsuz: Prim',
      };
    }

    // 4) Enflasyon Erimesi (elde tutulan açık nakit için stratejik baskı)
    if (day >= 15) {
      const baseErosion =
        Math.round((randomStep(1400, 2600, 100) * combinedScale) / 100) * 100;
      return {
        type: 'SURPRISE',
        surpriseKind: 'liquidity_freeze',
        crisisScenarioId: 'inflation_cash',
        isPositiveOutcome: false,
        title: 'Enflasyon Erimesi (Nakit Şoku)',
        subtitle:
          'Kasada bekleyen açık nakit değer kaybetti! Bankadaki paran korunur; yüksek kredi notu indirimi sağlar.',
        amount: baseErosion,
        strategicTag: 'Banka Korumalı · Nakit %10',
      };
    }
  }

  // 20. günden itibaren sürpriz kartlarda rastgele ekonomik kriz olayları tetiklenir
  const crisisSurpriseChance =
    day < 20
      ? 0
      : (day >= 55 ? 0.38 : day >= 35 ? 0.32 : 0.24) + (isNegativeMarket ? 0.14 : 0);

  if (crisisSurpriseChance > 0 && Math.random() < crisisSurpriseChance) {
    const crisisIntensity =
      (1 + Math.min(day - 19, 30) * 0.018) * (marketCondition === 'CRISIS' ? 1.25 : 1);
    const crisisTemplates = [
      {
        title: 'Kur Şoku & Acil Fark Kesintisi',
        subtitle:
          'Ani kur sıçraması sözleşme maliyetini artırdı. Yüksek kredi notu ve mülk sahipliği kesintiyi azaltır.',
        min: 2200,
        max: 4200,
      },
      {
        title: 'Enflasyonist Tedarik Krizi',
        subtitle:
          'Tedarik zinciri daralması yüzünden acil ek ödeme çıktı. Yetersiz bakiye %6 faizli borca yazılır.',
        min: 2000,
        max: 3900,
      },
      {
        title: 'Ekonomik Kriz: Ek Stopaj & Harç',
        subtitle:
          'Kriz dönemi olağanüstü kesintisi uygulandı. Nakit ve banka hesabından otomatik tahsil edilir.',
        min: 2400,
        max: 4600,
      },
      {
        title: 'Piyasa Çöküşü: Likidite Kesintisi',
        subtitle:
          'Piyasadaki sert satış dalgası rezervlerinden pay kesti. Açık kalırsa %6 faizli kriz yükümlülüğü eklenir.',
        min: 2600,
        max: 4800,
      },
      {
        title: 'Kredi Sıkılaşması: Teminat Açığı',
        subtitle:
          'Bankalar teminat oranını yükseltti, acil fark ödemesi gerekti. Yetersiz kısım %6 faizli borç olur.',
        min: 2100,
        max: 4100,
      },
    ];
    const pickedCrisis = crisisTemplates[randomInt(0, crisisTemplates.length - 1)];
    const crisisAmount =
      Math.round(
        (randomStep(pickedCrisis.min, pickedCrisis.max, 100) * combinedScale * crisisIntensity) / 100
      ) * 100;

    return {
      type: 'SURPRISE',
      surpriseKind: 'economic_crisis',
      title: pickedCrisis.title,
      subtitle: pickedCrisis.subtitle,
      amount: crisisAmount,
    };
  }

  const surpriseRoll = Math.random();
  if (surpriseRoll < 0.18) {
    const jackpot =
      Math.round((randomStep(7500, 12500, 500) * rewardScale) / 100) * 100;
    return {
      type: 'SURPRISE',
      surpriseKind: 'jackpot',
      title: tierIndex >= 5 ? 'Mega Şans İkramiyesi' : 'Büyük Kısmet İkramiyesi',
      subtitle: 'Nadir altın mühürlü sürpriz kart! Yüklü nakit ödül kazandın.',
      amount: jackpot,
    };
  }
  if (surpriseRoll < 0.34) {
    const minBonus = Math.round((1400 * levelEcon * (1 + tierIndex * 0.06)) / 100) * 100;
    return {
      type: 'SURPRISE',
      surpriseKind: 'bank_bonus',
      title: 'Banka Sadakat Primi',
      subtitle: `Bankadaki parana anında %15 ek prim (en az ${formatGold(minBonus)}) yatırıldı.`,
      amount: minBonus,
    };
  }
  if (surpriseRoll < 0.48) {
    const fallbackCash = Math.round((3800 * levelEcon * (1 + tierIndex * 0.06)) / 100) * 100;
    return {
      type: 'SURPRISE',
      surpriseKind: 'debt_relief',
      title: 'Borç Yapılandırma Affı',
      subtitle: `En yüksek borcunun yarısı silindi (borcun yoksa ${formatGold(fallbackCash)} nakit ödül).`,
      amount: fallbackCash,
    };
  }
  if (surpriseRoll < 0.59) {
    const refund =
      Math.round((randomStep(2800, 4800, 200) * levelEcon * (1 + tierIndex * 0.06)) / 100) * 100;
    return {
      type: 'SURPRISE',
      surpriseKind: 'tax_refund',
      title: 'Vergi İadesi Sürprizi',
      subtitle: 'Fazla ödenen tutarlar nakit olarak kasana iade edildi.',
      amount: refund,
    };
  }
  if (surpriseRoll < 0.66) {
    const fallbackCash = Math.round((2800 * levelEcon * (1 + tierIndex * 0.06)) / 100) * 100;
    return {
      type: 'SURPRISE',
      surpriseKind: 'grace_period',
      title: 'Vade Erteleme Kararı',
      subtitle: `Mevcut borçlarının icra sayacı 2 gün geriye çekildi (borç yoksa +${formatGold(fallbackCash)}).`,
      amount: fallbackCash,
    };
  }
  if (surpriseRoll < 0.82) {
    const fineTemplates = [
      { title: 'Trafik Cezası: Hız İhlali (Radar)', min: 1600, max: 3200 },
      { title: 'Trafik Cezası: Kırmızı Işık', min: 1500, max: 2800 },
      { title: 'Trafik Cezası: Hatalı Park', min: 1000, max: 2000 },
      { title: 'Trafik Cezası: Emniyet Kemeri', min: 1200, max: 2200 },
    ];
    const pickedFine = fineTemplates[randomInt(0, fineTemplates.length - 1)];
    const fineAmount =
      Math.round((randomStep(pickedFine.min, pickedFine.max, 100) * combinedScale) / 100) * 100;
    return {
      type: 'SURPRISE',
      surpriseKind: 'traffic_fine',
      title: pickedFine.title,
      subtitle: 'Nakit varsa %25 erken ödeme indirimiyle ödenir, yoksa %5 faizli borç olur.',
      amount: fineAmount,
    };
  }
  const canRentHike =
    apartmentMode !== 'live_in' &&
    !blockedRentHikeInHand &&
    day >= RENT_HIKE_COOLDOWN_DAYS &&
    (lastRentHikeDay === 0 || day - lastRentHikeDay >= RENT_HIKE_COOLDOWN_DAYS);

  if (surpriseRoll < 0.95 && canRentHike) {
    const hikeRoll = Math.random();
    const hikeTier =
      hikeRoll < 0.45
        ? { rate: 0.05, title: 'Kira Artış Bedeli (+%5 Zam)' }
        : hikeRoll < 0.8
        ? { rate: 0.08, title: 'Kira Artış Bedeli (+%8 Zam)' }
        : { rate: MAX_RENT_HIKE_RATE, title: 'Kira Artış Bedeli (+%10 Zam)' };

    const currentRent =
      getDailyExpensesForDay(day, rentMultiplier, level, apartmentMode).find((e) => e.id === 'rent')
        ?.amount ?? 3600;
    const previewFee = Math.max(200, Math.round((currentRent * hikeTier.rate * 0.5) / 10) * 10);

    return {
      type: 'SURPRISE',
      surpriseKind: 'rent_hike',
      title: hikeTier.title,
      subtitle: `Günlük kira %${Math.round(hikeTier.rate * 100)} artar ve artış farkı tahsil edilir.`,
      amount: previewFee,
      rentHikeRate: hikeTier.rate,
    };
  }

  const penalty = Math.round((randomStep(1200, 2400, 100) * levelEcon) / 100) * 100;
  return {
    type: 'SURPRISE',
    surpriseKind: 'penalty',
    title: tierIndex >= 4 ? 'Yüksek Acil Tamirat Masrafı' : 'Beklenmedik Masraf',
    subtitle: 'Sürpriz tamirat ve işlem bedeli nakitten tahsil edildi.',
    amount: penalty,
  };
}

export function generateThreeEnvelopes(
  day: number,
  rentMultiplier = 1,
  activeSpouses: ActiveSpouse[] = [],
  playerGender: PlayerGender = 'male',
  level = 1,
  lastRentHikeDay = 0,
  apartmentMode?: ApartmentMode,
  marketCondition: MarketCondition = 'NORMAL',
  divorced = false
): SealedEnvelope[] {
  const seals: Array<'crimson' | 'gold' | 'emerald'> = ['crimson', 'gold', 'emerald'];
  for (let i = seals.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [seals[i], seals[j]] = [seals[j], seals[i]];
  }
  const labels = ['Mühürlü Kart', 'Klasik Kart', 'Yaldızlı Kart'];
  const spawnedSpousesInHand: SpouseType[] = [];
  let spawnedRentHikeInHand = false;

  return [0, 1, 2].map((slotIndex) => {
    const outcome = generateSingleOutcome(
      day,
      rentMultiplier,
      activeSpouses,
      spawnedSpousesInHand,
      playerGender,
      level,
      lastRentHikeDay,
      apartmentMode,
      spawnedRentHikeInHand,
      marketCondition,
      divorced
    );
    if (outcome.spouseType) {
      spawnedSpousesInHand.push(outcome.spouseType);
    }
    if (outcome.surpriseKind === 'rent_hike') {
      spawnedRentHikeInHand = true;
    }
    return {
      id: uid(`env-${slotIndex}`),
      slotIndex,
      sealColor: seals[slotIndex],
      label: labels[slotIndex],
      outcome,
    };
  });
}

export function createInitialGameState(
  playerName = 'Oyuncu',
  playerGender?: PlayerGender
): GameState {
  const cleanName = playerName.trim().slice(0, 60) || 'Oyuncu';
  const resolvedGender: PlayerGender =
    playerGender === 'male' || playerGender === 'female'
      ? playerGender
      : inferGenderFromTurkishName(cleanName);
  const nowMs = Date.now();

  const initialDebt: DebtItem = {
    id: 'debt-initial',
    title: 'Başlangıç Kredisi',
    amount: 8000,
    initialAmount: 8000,
    dailyInterestRate: 0.04,
    daysUnpaid: 1,
    totalInterestAccrued: 0,
    totalPaid: 0,
    createdDay: 1,
    source: 'Başlangıç',
  };

  return {
    phase: 'TITLE_MENU',
    playerName: cleanName,
    playerGender: resolvedGender,
    freePlayMode: false,
    day: 1,
    envelopesOpenedToday: 0,
    energy: MAX_ENERGY,
    energyLastUpdatedAt: nowMs,
    creditScore: 70,
    marketCondition: 'NORMAL',
    propertyTier: 0,
    livingPropertyTier: 0,
    cash: 5000,
    bankBalance: 2000,
    bankInterestRate: 0.02,
    bankInterestLastUpdatedAt: nowMs,
    rentMultiplier: 1,
    lastRentHikeDay: 0,
    ownsApartment: false,
    venture: null,
    ventureOfferStatus: 'none',
    mysteryFund: null,
    divorceEvent: null,
    collapsedVentureSummary: null,
    finalBankruptcy: null,
    cityDomination: null,
    turkey: null,
    xp: 0,
    level: 1,
    dailyTasks: createDailyTasks(1, true, 1),
    lastGiftClaimedDay: 0,
    spouses: [],
    pendingSpouseEvent: null,
    debts: [initialDebt],
    currentEnvelopes: generateThreeEnvelopes(1, 1, [], resolvedGender, 1, 0, undefined, 'NORMAL'),
    lastOpenedEnvelope: null,
    pendingDaySummary: null,
    dayStartSnapshot: {
      cash: 5000,
      bank: 2000,
      debt: 8000,
      netWorth: -1000,
    },
    todayCounts: {
      cash: 0,
      item: 0,
      debt: 0,
      surprise: 0,
    },
    lastDailyBankInterest: 0,
    stats: {
      totalEnvelopesOpened: 0,
      cashEnvelopesCount: 0,
      itemEnvelopesCount: 0,
      debtEnvelopesCount: 0,
      surpriseEnvelopesCount: 0,
      totalCashEarnedFromEnvelopes: 0,
      totalItemSalesEarned: 0,
      totalBankInterestEarned: 0,
      totalDebtPaid: 0,
      totalDebtIncurred: 8000,
      totalExpensesPaid: 0,
      totalSeizedByEnforcement: 0,
      totalTrafficFinesCount: 0,
      totalTrafficFinesAmount: 0,
      totalApartmentRentEarned: 0,
      totalSpouseExpensesCount: 0,
      totalSpouseExpensesAmount: 0,
      biggestSingleReward: 0,
      energy: MAX_ENERGY,
      energyLastUpdatedAt: nowMs,
      bankInterestLastUpdatedAt: nowMs,
      creditScore: 70,
      marketCondition: 'NORMAL',
      propertyTier: 0,
      livingPropertyTier: 0,
      venture: null,
      ventureOfferStatus: 'none',
      mysteryFund: null,
      divorceEvent: null,
      collapsedVentureSummary: null,
      finalBankruptcy: null,
      turkey: null,
      lastGiftClaimedLevel: 1,
      unclaimedQuestArchive: [],
      history: [
        {
          day: 1,
          cash: 5000,
          bank: 2000,
          debt: 8000,
          netWorth: -1000,
        },
      ],
    },
    expenseHistory: [],
    recentLogs: [],
  };
}

function applyEnforcementSeizureOnEarning(
  debts: DebtItem[],
  grossGain: number
): { updatedDebts: DebtItem[]; seizedAmount: number; netGain: number } {
  const enforcementDebts = debts
    .filter((d) => getDebtStage(d.daysUnpaid) === 'ENFORCEMENT' && d.amount > 0)
    .sort((a, b) => b.daysUnpaid - a.daysUnpaid);

  if (enforcementDebts.length === 0 || grossGain <= 0) {
    return { updatedDebts: debts, seizedAmount: 0, netGain: grossGain };
  }

  const maxSeize = roundCurrency(grossGain * ENFORCEMENT_SEIZURE_RATE);
  let remainingToSeize = maxSeize;
  let actualSeized = 0;

  const debtMap = new Map(debts.map((d) => [d.id, { ...d }]));

  for (const enfDebt of enforcementDebts) {
    if (remainingToSeize <= 0) break;
    const current = debtMap.get(enfDebt.id);
    if (!current || current.amount <= 0) continue;

    const payment = Math.min(current.amount, remainingToSeize);
    current.amount = roundCurrency(current.amount - payment);
    current.totalPaid = roundCurrency(current.totalPaid + payment);
    remainingToSeize = roundCurrency(remainingToSeize - payment);
    actualSeized = roundCurrency(actualSeized + payment);
  }

  const updatedDebts = Array.from(debtMap.values()).filter((d) => d.amount > 0.01);
  return {
    updatedDebts,
    seizedAmount: actualSeized,
    netGain: roundCurrency(grossGain - actualSeized),
  };
}

export const ENERGY_LIMIT_DISABLED = true;

const UNLIMITED_PRIVILEGE_EMAILS = new Set(['muratalakas12@gmail.com']);

export function hasUnlimitedLimits(email?: string | null): boolean {
  if (!email) return false;
  return UNLIMITED_PRIVILEGE_EMAILS.has(email.trim().toLowerCase());
}

export function openEnvelopeAction(
  state: GameState,
  slotIndex: number,
  options?: { unlimited?: boolean }
): GameState {
  if (state.phase !== 'PLAYING' || state.envelopesOpenedToday >= ENVELOPES_PER_DAY) {
    return state;
  }

  const isUnlimited = Boolean(options?.unlimited) || ENERGY_LIMIT_DISABLED;
  const nowMs = Date.now();
  const syncedEnergy = syncEnergyState(
    state.energy ?? MAX_ENERGY,
    state.energyLastUpdatedAt ?? nowMs,
    nowMs
  );
  if (!isUnlimited && syncedEnergy.energy <= 0) {
    if (
      state.energy !== syncedEnergy.energy ||
      state.energyLastUpdatedAt !== syncedEnergy.energyLastUpdatedAt
    ) {
      return {
        ...state,
        energy: syncedEnergy.energy,
        energyLastUpdatedAt: syncedEnergy.energyLastUpdatedAt,
      };
    }
    return state;
  }

  const selected = state.currentEnvelopes.find((e) => e.slotIndex === slotIndex);
  if (!selected) return state;

  const nextEnergy = isUnlimited ? MAX_ENERGY : syncedEnergy.energy - 1;
  const nextEnergyUpdatedAt =
    isUnlimited || syncedEnergy.energy >= MAX_ENERGY ? nowMs : syncedEnergy.energyLastUpdatedAt;

  const { effectiveFee } = getEnvelopeEntryFee(state.level ?? 1, state.cash);
  let nextCash = roundCurrency(Math.max(0, state.cash - effectiveFee));
  let nextBank = state.bankBalance;
  let nextRentMultiplier = state.rentMultiplier ?? 1;
  let nextLastRentHikeDay = state.lastRentHikeDay ?? 0;
  let nextMarketCondition: MarketCondition = state.marketCondition ?? 'NORMAL';
  let nextCreditScore = state.creditScore ?? 70;
  let nextDebts = state.debts.map((d) => ({ ...d }));
  let nextSpouses: ActiveSpouse[] = (state.spouses ?? []).map((s) => ({ ...s }));
  const nextStats = { ...state.stats };
  const nextTodayCounts = { ...state.todayCounts };
  const outcome: EnvelopeOutcome = { ...selected.outcome };

  const cityBuffs = getCityPortfolioSummary(
    state.cityDomination,
    state.marketCondition ?? 'NORMAL'
  );

  let logSummary = outcome.subtitle;
  let logAmountText = formatGold(outcome.amount);
  let logPositive = true;

  if (outcome.type === 'CASH') {
    if (cityBuffs.cashBonusPct > 0) {
      outcome.amount =
        Math.round((outcome.amount * (1 + cityBuffs.cashBonusPct / 100)) / 100) * 100;
    }
    const seizure = applyEnforcementSeizureOnEarning(nextDebts, outcome.amount);
    nextDebts = seizure.updatedDebts;
    nextCash = roundCurrency(nextCash + seizure.netGain);
    outcome.seizedAmount = seizure.seizedAmount;
    outcome.netCashAdded = seizure.netGain;

    nextTodayCounts.cash += 1;
    nextStats.cashEnvelopesCount += 1;
    nextStats.totalCashEarnedFromEnvelopes = roundCurrency(
      nextStats.totalCashEarnedFromEnvelopes + outcome.amount
    );
    nextStats.totalSeizedByEnforcement = roundCurrency(
      nextStats.totalSeizedByEnforcement + seizure.seizedAmount
    );
    nextStats.totalDebtPaid = roundCurrency(nextStats.totalDebtPaid + seizure.seizedAmount);
    if (outcome.amount > nextStats.biggestSingleReward) {
      nextStats.biggestSingleReward = outcome.amount;
    }

    logAmountText = `+${formatGold(seizure.netGain)}`;
    if (seizure.seizedAmount > 0) {
      logSummary = `${formatGold(outcome.amount)} çıktı, ${formatGold(seizure.seizedAmount)} icraya kesildi.`;
    }
  } else if (outcome.type === 'ITEM') {
    const seizure = applyEnforcementSeizureOnEarning(nextDebts, outcome.amount);
    nextDebts = seizure.updatedDebts;
    nextCash = roundCurrency(nextCash + seizure.netGain);
    outcome.seizedAmount = seizure.seizedAmount;
    outcome.netCashAdded = seizure.netGain;

    nextTodayCounts.item += 1;
    nextStats.itemEnvelopesCount += 1;
    nextStats.totalItemSalesEarned = roundCurrency(nextStats.totalItemSalesEarned + outcome.amount);
    nextStats.totalSeizedByEnforcement = roundCurrency(
      nextStats.totalSeizedByEnforcement + seizure.seizedAmount
    );
    nextStats.totalDebtPaid = roundCurrency(nextStats.totalDebtPaid + seizure.seizedAmount);
    if (outcome.amount > nextStats.biggestSingleReward) {
      nextStats.biggestSingleReward = outcome.amount;
    }

    logAmountText = `+${formatGold(seizure.netGain)}`;
    logSummary =
      seizure.seizedAmount > 0
        ? `Otomatik satış: ${formatGold(outcome.amount)} (${formatGold(seizure.seizedAmount)} icraya kesildi).`
        : `Otomatik satıştan ${formatGold(outcome.amount)} nakit kazanıldı.`;
  } else if (outcome.type === 'DEBT') {
    const rate = outcome.interestRate ?? 0.04;
    const isTrafficDebt = outcome.title.includes('Trafik');
    const newDebt: DebtItem = {
      id: uid('debt'),
      title: outcome.title,
      amount: outcome.amount,
      initialAmount: outcome.amount,
      dailyInterestRate: rate,
      daysUnpaid: 1,
      totalInterestAccrued: 0,
      totalPaid: 0,
      createdDay: state.day,
      source: isTrafficDebt ? 'Trafik Cezası' : 'Kart',
    };
    nextDebts.push(newDebt);
    nextTodayCounts.debt += 1;
    nextStats.debtEnvelopesCount += 1;
    nextStats.totalDebtIncurred = roundCurrency(nextStats.totalDebtIncurred + outcome.amount);
    if (isTrafficDebt) {
      nextStats.totalTrafficFinesCount = (nextStats.totalTrafficFinesCount ?? 0) + 1;
      nextStats.totalTrafficFinesAmount = roundCurrency(
        (nextStats.totalTrafficFinesAmount ?? 0) + outcome.amount
      );
    }

    logPositive = false;
    logAmountText = `-${formatGold(outcome.amount)}`;
    logSummary = `Günlük %${Math.round(rate * 100)} faizli borç eklendi.`;
  } else if (outcome.type === 'SURPRISE') {
    nextTodayCounts.surprise += 1;
    nextStats.surpriseEnvelopesCount += 1;
    const kind = outcome.surpriseKind;

    if (kind === 'jackpot' || kind === 'tax_refund') {
      const seizure = applyEnforcementSeizureOnEarning(nextDebts, outcome.amount);
      nextDebts = seizure.updatedDebts;
      nextCash = roundCurrency(nextCash + seizure.netGain);
      outcome.seizedAmount = seizure.seizedAmount;
      outcome.netCashAdded = seizure.netGain;

      nextStats.totalCashEarnedFromEnvelopes = roundCurrency(
        nextStats.totalCashEarnedFromEnvelopes + outcome.amount
      );
      nextStats.totalSeizedByEnforcement = roundCurrency(
        nextStats.totalSeizedByEnforcement + seizure.seizedAmount
      );
      nextStats.totalDebtPaid = roundCurrency(nextStats.totalDebtPaid + seizure.seizedAmount);
      if (outcome.amount > nextStats.biggestSingleReward) {
        nextStats.biggestSingleReward = outcome.amount;
      }
      logAmountText = `+${formatGold(seizure.netGain)}`;
    } else if (kind === 'bank_bonus') {
      const minFloor = Math.round((1200 * getLevelEconomyMultiplier(state.level ?? 1)) / 100) * 100;
      const bonus = Math.max(minFloor, roundCurrency(nextBank * 0.15));
      outcome.amount = bonus;
      nextBank = roundCurrency(nextBank + bonus);
      nextStats.totalBankInterestEarned = roundCurrency(nextStats.totalBankInterestEarned + bonus);
      logAmountText = `+${formatGold(bonus)}`;
      logSummary = `Banka hesabına ${formatGold(bonus)} sadakat primi eklendi.`;
    } else if (kind === 'debt_relief') {
      if (nextDebts.length > 0) {
        nextDebts.sort((a, b) => b.amount - a.amount);
        const target = nextDebts[0];
        const forgiven = roundCurrency(target.amount * 0.5);
        target.amount = roundCurrency(target.amount - forgiven);
        if (target.amount <= 0.01) {
          nextDebts = nextDebts.slice(1);
        }
        outcome.amount = forgiven;
        logAmountText = `-${formatGold(forgiven)} borç`;
        logSummary = `${target.title} borcunun yarısı (${formatGold(forgiven)}) silindi.`;
      } else {
        const cashBonus = Math.round((3500 * getLevelEconomyMultiplier(state.level ?? 1)) / 100) * 100;
        outcome.amount = cashBonus;
        nextCash = roundCurrency(nextCash + cashBonus);
        logAmountText = `+${formatGold(cashBonus)}`;
        logSummary = `Borcun olmadığı için ${formatGold(cashBonus)} nakit ödül verildi.`;
      }
    } else if (kind === 'grace_period') {
      if (nextDebts.length > 0) {
        nextDebts = nextDebts.map((d) => ({
          ...d,
          daysUnpaid: Math.max(1, d.daysUnpaid - 2),
        }));
        outcome.amount = 0;
        logAmountText = '2 Gün Süre';
        logSummary = 'Tüm aktif borçların vade sayacı 2 gün geriye çekildi.';
      } else {
        const cashBonus = Math.round((2500 * getLevelEconomyMultiplier(state.level ?? 1)) / 100) * 100;
        outcome.amount = cashBonus;
        nextCash = roundCurrency(nextCash + cashBonus);
        logAmountText = `+${formatGold(cashBonus)}`;
        logSummary = `Borcun olmadığı için ${formatGold(cashBonus)} nakit ödül verildi.`;
      }
    } else if (kind === 'traffic_fine') {
      const originalFine = outcome.amount;
      const discountedFine = Math.round((originalFine * 0.75) / 10) * 10;
      logPositive = false;
      nextStats.totalTrafficFinesCount = (nextStats.totalTrafficFinesCount ?? 0) + 1;

      if (nextCash >= discountedFine) {
        nextCash = roundCurrency(nextCash - discountedFine);
        outcome.amount = discountedFine;
        outcome.subtitle = `%25 erken ödeme indirimiyle nakitten ödendi (Asıl: ${formatGold(originalFine)}).`;
        nextStats.totalTrafficFinesAmount = roundCurrency(
          (nextStats.totalTrafficFinesAmount ?? 0) + discountedFine
        );
        logAmountText = `-${formatGold(discountedFine)}`;
        logSummary = `%25 erken ödeme indirimiyle ${formatGold(discountedFine)} nakitten ödendi.`;
      } else {
        nextDebts.push({
          id: uid('debt-tf'),
          title: outcome.title,
          amount: originalFine,
          initialAmount: originalFine,
          dailyInterestRate: 0.05,
          daysUnpaid: 1,
          totalInterestAccrued: 0,
          totalPaid: 0,
          createdDay: state.day,
          source: 'Trafik Cezası',
        });
        outcome.subtitle = 'Nakit yetersiz olduğu için %5 faizli trafik borcuna eklendi.';
        nextStats.totalDebtIncurred = roundCurrency(nextStats.totalDebtIncurred + originalFine);
        nextStats.totalTrafficFinesAmount = roundCurrency(
          (nextStats.totalTrafficFinesAmount ?? 0) + originalFine
        );
        logAmountText = `-${formatGold(originalFine)}`;
        logSummary = `Nakit yetersiz olduğu için ${formatGold(originalFine)} (%5 faiz) borç yazıldı.`;
      }
    } else if (kind === 'rent_hike') {
      if (state.apartmentMode === 'live_in') {
        outcome.amount = 0;
        outcome.subtitle = 'Kendi evinde oturduğun için kira artışından etkilenmedin!';
        logPositive = true;
        logAmountText = '0 Gold';
        logSummary = 'Kendi evinde oturduğun için kira artışı uygulanmadı.';
      } else {
        const hikeRate = Math.min(MAX_RENT_HIKE_RATE, Math.max(0.01, outcome.rentHikeRate ?? 0.05));
        const curLevel = state.level ?? 1;
        const oldRent =
          getDailyExpensesForDay(
            state.day,
            nextRentMultiplier,
            curLevel,
            state.apartmentMode
          ).find((e) => e.id === 'rent')?.amount ?? 3600;
        nextRentMultiplier = Math.min(2.5, roundCurrency(nextRentMultiplier * (1 + hikeRate)));
        nextLastRentHikeDay = state.day;
        const newRent =
          getDailyExpensesForDay(
            state.day,
            nextRentMultiplier,
            curLevel,
            state.apartmentMode
          ).find((e) => e.id === 'rent')?.amount ?? oldRent;
        const diffFee = Math.max(200, Math.round(((newRent - oldRent) * 0.5) / 10) * 10);
        outcome.amount = diffFee;
        logPositive = false;

        if (nextCash >= diffFee) {
          nextCash = roundCurrency(nextCash - diffFee);
          outcome.subtitle = `Kira ${formatGold(oldRent)} → ${formatGold(newRent)}/gün oldu · ${formatGold(diffFee)} fark nakitten düşüldü.`;
          logAmountText = `-${formatGold(diffFee)}`;
          logSummary = `Kira %${Math.round(hikeRate * 100)} arttı (${formatGold(oldRent)} → ${formatGold(newRent)}), fark ödendi.`;
        } else {
          const leftover = roundCurrency(diffFee - nextCash);
          nextCash = 0;
          nextDebts.push({
            id: uid('debt-rent'),
            title: 'Kira Artış Farkı Borcu',
            amount: leftover,
            initialAmount: leftover,
            dailyInterestRate: 0.04,
            daysUnpaid: 1,
            totalInterestAccrued: 0,
            totalPaid: 0,
            createdDay: state.day,
            source: 'Kira Artışı',
          });
          outcome.subtitle = `Kira ${formatGold(oldRent)} → ${formatGold(newRent)}/gün oldu · Fark borca eklendi.`;
          nextStats.totalDebtIncurred = roundCurrency(nextStats.totalDebtIncurred + leftover);
          logAmountText = `-${formatGold(diffFee)}`;
          logSummary = `Kira %${Math.round(hikeRate * 100)} arttı, fark borç olarak yazıldı.`;
        }
      }
    } else if (kind === 'luxury_spouse' || kind === 'gambler_spouse') {
      const spouseType: SpouseType = kind === 'luxury_spouse' ? 'kokos' : 'kumarbaz';
      const spouseName = spouseType === 'kokos' ? 'Kokoş Eş' : 'Vurdumduymaz Eş';
      const deduction = deductFromHouseholdAccounts(
        nextCash,
        nextBank,
        nextDebts,
        outcome.amount,
        state.day,
        spouseType === 'kokos' ? 'Kokoş Eş Harcama Borcu' : 'Vurdumduymaz Eş Oyun Borcu',
        spouseName,
        spouseType === 'kokos' ? 0.04 : 0.05
      );
      nextCash = deduction.nextCash;
      nextBank = deduction.nextBank;
      nextDebts = deduction.nextDebts;

      if (deduction.addedAsDebt > 0) {
        nextStats.totalDebtIncurred = roundCurrency(nextStats.totalDebtIncurred + deduction.addedAsDebt);
      }
      nextStats.totalSpouseExpensesCount = (nextStats.totalSpouseExpensesCount ?? 0) + 1;
      nextStats.totalSpouseExpensesAmount = roundCurrency(
        (nextStats.totalSpouseExpensesAmount ?? 0) + outcome.amount
      );

      const nextEnvelopeIdx = state.envelopesOpenedToday + 1;
      const avoidSlots = nextSpouses
        .map((s) => s.triggerSlotToday)
        .filter((s): s is number => typeof s === 'number');
      const scheduledSlot =
        nextEnvelopeIdx <= ENVELOPES_PER_DAY - 2
          ? pickSpouseTriggerSlot(nextEnvelopeIdx + 1, ENVELOPES_PER_DAY - 1, avoidSlots)
          : null;

      const isPostDivorce = Boolean(state.divorceEvent) || state.day >= DIVORCE_SHOCK_DAY;
      if (!isPostDivorce) {
        const existingIdx = nextSpouses.findIndex((s) => s.type === spouseType);
        if (existingIdx === -1) {
          nextSpouses.push({
            type: spouseType,
            name: spouseName,
            joinedDay: state.day,
            totalDrained: outcome.amount,
            eventsCount: 1,
            triggerSlotToday: scheduledSlot,
            lastEventDay: state.day,
          });
        } else {
          const cur = nextSpouses[existingIdx];
          nextSpouses[existingIdx] = {
            ...cur,
            totalDrained: roundCurrency(cur.totalDrained + outcome.amount),
            eventsCount: cur.eventsCount + 1,
            lastEventDay: state.day,
          };
        }
      } else {
        nextSpouses = [];
      }

      logPositive = false;
      logAmountText = `-${formatGold(outcome.amount)}`;
      logSummary =
        spouseType === 'kokos'
          ? `Kokoş Eş eve geldi! ${formatGold(outcome.amount)} hoş geldin alışverişi yaptı.`
          : `Vurdumduymaz Eş eve geldi! ${formatGold(outcome.amount)} ilk oyun masrafı çıktı.`;
    } else if (kind === 'economic_crisis') {
      // Stratejik koruma: Yüksek Kredi Notu (>=80) %25, Mülk sahipliği %15, Finans Caddesi Fethi %20 indirim sağlar
      const creditShield = nextCreditScore >= 80 ? 0.25 : nextCreditScore >= 70 ? 0.1 : 0;
      const propertyShield =
        state.apartmentMode === 'live_in' || (state.propertyTier ?? 0) >= 2 ? 0.15 : 0;
      const cityCrisisShield = (cityBuffs.crisisDamageReductionPct ?? 0) / 100;
      const totalShield = Math.min(0.5, creditShield + propertyShield + cityCrisisShield);
      const crisisCost =
        totalShield > 0
          ? Math.max(500, Math.round((outcome.amount * (1 - totalShield)) / 100) * 100)
          : outcome.amount;
      outcome.amount = crisisCost;
      if (totalShield > 0) {
        outcome.strategicTag = `Stratejik Kalkan (-%${Math.round(totalShield * 100)})`;
      }

      const deduction = deductFromHouseholdAccounts(
        nextCash,
        nextBank,
        nextDebts,
        crisisCost,
        state.day,
        'Ekonomik Kriz Yükümlülüğü',
        'Ekonomik Kriz',
        0.06
      );
      nextCash = deduction.nextCash;
      nextBank = deduction.nextBank;
      nextDebts = deduction.nextDebts;

      const paidImmediate = roundCurrency(deduction.paidFromCash + deduction.paidFromBank);
      if (paidImmediate > 0) {
        nextStats.totalExpensesPaid = roundCurrency(nextStats.totalExpensesPaid + paidImmediate);
      }
      if (deduction.addedAsDebt > 0) {
        nextStats.totalDebtIncurred = roundCurrency(
          nextStats.totalDebtIncurred + deduction.addedAsDebt
        );
      }

      logPositive = false;
      logAmountText = `-${formatGold(crisisCost)}`;
      const shieldNote =
        totalShield > 0 ? ` (%${Math.round(totalShield * 100)} kalkan indirimi uygulandı)` : '';
      if (deduction.addedAsDebt > 0) {
        logSummary = `Kriz kesintisi${shieldNote}: ${formatGold(
          paidImmediate
        )} hesaplardan düştü, kalan ${formatGold(deduction.addedAsDebt)} (%6 faiz) borca yazıldı.`;
      } else {
        logSummary = `Ekonomik kriz kesintisi${shieldNote} (${formatGold(
          crisisCost
        )}) hesaplardan tahsil edildi.`;
      }
    } else if (kind === 'market_shift') {
      const targetMarket = outcome.marketShiftTo ?? 'RECESSION';
      nextMarketCondition = targetMarket;
      const marketMeta = getMarketConditionMeta(targetMarket);
      const isPositiveShift = targetMarket === 'BOOM' || targetMarket === 'NORMAL';
      outcome.isPositiveOutcome = isPositiveShift;

      if (isPositiveShift) {
        const seizure = applyEnforcementSeizureOnEarning(nextDebts, outcome.amount);
        nextDebts = seizure.updatedDebts;
        nextCash = roundCurrency(nextCash + seizure.netGain);
        outcome.seizedAmount = seizure.seizedAmount;
        outcome.netCashAdded = seizure.netGain;
        nextCreditScore = clampCreditScore(nextCreditScore + 2);
        nextStats.totalCashEarnedFromEnvelopes = roundCurrency(
          nextStats.totalCashEarnedFromEnvelopes + outcome.amount
        );
        nextStats.totalSeizedByEnforcement = roundCurrency(
          nextStats.totalSeizedByEnforcement + seizure.seizedAmount
        );
        nextStats.totalDebtPaid = roundCurrency(nextStats.totalDebtPaid + seizure.seizedAmount);
        outcome.strategicTag = `Piyasa → ${marketMeta.shortLabel} · Kredi +2`;
        logPositive = true;
        logAmountText = `+${formatGold(seizure.netGain)}`;
        logSummary = `Piyasa ${marketMeta.label} moduna geçti! +${formatGold(
          seizure.netGain
        )} teşvik nakdi ve +2 Kredi Notu alındı.`;
      } else {
        const deduction = deductFromHouseholdAccounts(
          nextCash,
          nextBank,
          nextDebts,
          outcome.amount,
          state.day,
          'Piyasa Şoku Farkı',
          'Piyasa Şoku',
          0.05
        );
        nextCash = deduction.nextCash;
        nextBank = deduction.nextBank;
        nextDebts = deduction.nextDebts;
        const paidImmediate = roundCurrency(deduction.paidFromCash + deduction.paidFromBank);
        if (paidImmediate > 0) {
          nextStats.totalExpensesPaid = roundCurrency(nextStats.totalExpensesPaid + paidImmediate);
        }
        if (deduction.addedAsDebt > 0) {
          nextStats.totalDebtIncurred = roundCurrency(
            nextStats.totalDebtIncurred + deduction.addedAsDebt
          );
        }
        outcome.strategicTag = `Piyasa → ${marketMeta.shortLabel}`;
        logPositive = false;
        logAmountText = `-${formatGold(outcome.amount)}`;
        logSummary = `Bugünkü piyasa "${marketMeta.label}" moduna döndü ve ${formatGold(
          outcome.amount
        )} şok maliyeti kesildi.`;
      }
    } else if (kind === 'crisis_hedge') {
      const econ = getLevelEconomyMultiplier(state.level ?? 1);
      const isCrisisActive =
        nextMarketCondition === 'CRISIS' ||
        nextMarketCondition === 'RECESSION' ||
        nextMarketCondition === 'TAX_AUDIT';
      let grossGain = outcome.amount;

      if (outcome.crisisScenarioId === 'hedge_bank') {
        const rate = isCrisisActive ? 0.16 : 0.11;
        const maxCap = Math.round((24000 * econ) / 100) * 100;
        const bankYield = Math.min(maxCap, roundCurrency(nextBank * rate));
        grossGain = Math.max(outcome.amount, bankYield);
        outcome.amount = grossGain;
        outcome.strategicTag = isCrisisActive
          ? `Kriz Hedge (%${Math.round(rate * 100)} Banka)`
          : `Banka Hedge (%${Math.round(rate * 100)})`;
      } else {
        const bonusMult = isCrisisActive ? 1.35 : 1;
        grossGain = Math.round((outcome.amount * bonusMult) / 100) * 100;
        outcome.amount = grossGain;
        nextCreditScore = clampCreditScore(nextCreditScore + 3);
        outcome.strategicTag = isCrisisActive
          ? 'Kriz Fırsatı (+%35) · Kredi +3'
          : 'Stratejik Kazanç · Kredi +3';
      }

      const seizure = applyEnforcementSeizureOnEarning(nextDebts, grossGain);
      nextDebts = seizure.updatedDebts;
      nextCash = roundCurrency(nextCash + seizure.netGain);
      outcome.seizedAmount = seizure.seizedAmount;
      outcome.netCashAdded = seizure.netGain;
      outcome.isPositiveOutcome = true;

      nextStats.totalCashEarnedFromEnvelopes = roundCurrency(
        nextStats.totalCashEarnedFromEnvelopes + grossGain
      );
      nextStats.totalSeizedByEnforcement = roundCurrency(
        nextStats.totalSeizedByEnforcement + seizure.seizedAmount
      );
      nextStats.totalDebtPaid = roundCurrency(nextStats.totalDebtPaid + seizure.seizedAmount);
      if (grossGain > nextStats.biggestSingleReward) {
        nextStats.biggestSingleReward = grossGain;
      }

      logPositive = true;
      logAmountText = `+${formatGold(seizure.netGain)}`;
      logSummary =
        outcome.crisisScenarioId === 'hedge_bank'
          ? `Banka rezervin sayesinde ${formatGold(seizure.netGain)} stratejik hedge kârı elde edildi!`
          : `Kriz fırsatından ${formatGold(seizure.netGain)} kâr ve +3 Kredi Notu kazanıldı!`;
    } else if (kind === 'credit_crunch') {
      const totalActiveDebt = getTotalDebt(nextDebts);
      if (totalActiveDebt <= 0.01) {
        // Borçsuz oyuncu kredi sıkılaşmasını fırsata çevirir!
        const econ = getLevelEconomyMultiplier(state.level ?? 1);
        const bonus = Math.max(outcome.amount, Math.round((3200 * econ) / 100) * 100);
        outcome.amount = bonus;
        outcome.netCashAdded = bonus;
        outcome.isPositiveOutcome = true;
        outcome.title = 'Borçsuz Patron: Kredibilite Primi';
        outcome.subtitle =
          'Piyasada kredi sıkılaşırken borçsuz bilançon ödüllendirildi! Nakit prim ve +3 Kredi Notu kazandın.';
        outcome.strategicTag = 'Borçsuz Avantaj! Kredi +3';
        nextCash = roundCurrency(nextCash + bonus);
        nextCreditScore = clampCreditScore(nextCreditScore + 3);
        nextStats.totalCashEarnedFromEnvelopes = roundCurrency(
          nextStats.totalCashEarnedFromEnvelopes + bonus
        );
        logPositive = true;
        logAmountText = `+${formatGold(bonus)}`;
        logSummary = `Borçsuz olduğun için kredi sıkılaşmasından ${formatGold(
          bonus
        )} prim ve +3 Kredi Notu kazandın!`;
      } else {
        const econ = getLevelEconomyMultiplier(state.level ?? 1);
        const marginCap = Math.round((18000 * econ) / 100) * 100;
        const marginCall = Math.min(
          marginCap,
          Math.max(outcome.amount, Math.round((totalActiveDebt * 0.14) / 100) * 100)
        );
        outcome.amount = marginCall;
        outcome.isPositiveOutcome = false;
        outcome.strategicTag = 'Borç Faizi +%1 · Kredi -3';
        nextCreditScore = clampCreditScore(nextCreditScore - 3);
        nextDebts = nextDebts.map((d) => ({
          ...d,
          dailyInterestRate: Math.min(0.12, roundCurrency(d.dailyInterestRate + 0.01)),
        }));

        const deduction = deductFromHouseholdAccounts(
          nextCash,
          nextBank,
          nextDebts,
          marginCall,
          state.day,
          'Kredi Sıkılaşması Teminatı',
          'Kredi Sıkılaşması',
          0.06
        );
        nextCash = deduction.nextCash;
        nextBank = deduction.nextBank;
        nextDebts = deduction.nextDebts;

        const paidImmediate = roundCurrency(deduction.paidFromCash + deduction.paidFromBank);
        if (paidImmediate > 0) {
          nextStats.totalExpensesPaid = roundCurrency(nextStats.totalExpensesPaid + paidImmediate);
        }
        if (deduction.addedAsDebt > 0) {
          nextStats.totalDebtIncurred = roundCurrency(
            nextStats.totalDebtIncurred + deduction.addedAsDebt
          );
        }

        logPositive = false;
        logAmountText = `-${formatGold(marginCall)}`;
        logSummary = `Kredi sıkılaşması: ${formatGold(
          marginCall
        )} teminat kesildi, aktif borç faizleri +%1 arttı ve Kredi Notu -3 düştü.`;
      }
    } else if (kind === 'liquidity_freeze') {
      const econ = getLevelEconomyMultiplier(state.level ?? 1);
      const maxCap = Math.round((22000 * econ) / 100) * 100;
      const cashErosionBase = Math.min(
        maxCap,
        Math.max(outcome.amount, Math.round((nextCash * 0.1) / 100) * 100)
      );
      const creditDiscount = nextCreditScore >= 75 ? 0.35 : 0;
      const finalErosion = Math.max(
        500,
        Math.round((cashErosionBase * (1 - creditDiscount)) / 100) * 100
      );
      outcome.amount = finalErosion;
      outcome.isPositiveOutcome = false;
      outcome.strategicTag =
        creditDiscount > 0 ? 'Yüksek Kredi -%35 · Nakit Erimesi' : 'Açık Nakit %10 Eridi';

      if (nextCash >= finalErosion) {
        nextCash = roundCurrency(nextCash - finalErosion);
        nextStats.totalExpensesPaid = roundCurrency(nextStats.totalExpensesPaid + finalErosion);
        logSummary = `Enflasyon şoku açık nakdinden ${formatGold(finalErosion)} eritti${
          creditDiscount > 0 ? ' (Yüksek Kredi Notu ile %35 indirimli)' : ''
        }. Bankadaki paran korundu.`;
      } else {
        const deduction = deductFromHouseholdAccounts(
          nextCash,
          nextBank,
          nextDebts,
          finalErosion,
          state.day,
          'Enflasyon & Likidite Açığı',
          'Enflasyon Şoku',
          0.05
        );
        nextCash = deduction.nextCash;
        nextBank = deduction.nextBank;
        nextDebts = deduction.nextDebts;
        const paidImmediate = roundCurrency(deduction.paidFromCash + deduction.paidFromBank);
        if (paidImmediate > 0) {
          nextStats.totalExpensesPaid = roundCurrency(nextStats.totalExpensesPaid + paidImmediate);
        }
        if (deduction.addedAsDebt > 0) {
          nextStats.totalDebtIncurred = roundCurrency(
            nextStats.totalDebtIncurred + deduction.addedAsDebt
          );
        }
        logSummary = `Enflasyon şoku ${formatGold(finalErosion)} maliyet çıkardı.`;
      }
      logPositive = false;
      logAmountText = `-${formatGold(finalErosion)}`;
    } else if (kind === 'penalty') {
      const penalty = outcome.amount;
      logPositive = false;
      if (nextCash >= penalty) {
        nextCash = roundCurrency(nextCash - penalty);
        logAmountText = `-${formatGold(penalty)}`;
        logSummary = `${formatGold(penalty)} nakit bakiyeden düşüldü.`;
      } else {
        const paidCash = nextCash;
        const leftover = roundCurrency(penalty - paidCash);
        nextCash = 0;
        nextDebts.push({
          id: uid('debt-pen'),
          title: 'Sürpriz Masraf Borcu',
          amount: leftover,
          initialAmount: leftover,
          dailyInterestRate: 0.04,
          daysUnpaid: 1,
          totalInterestAccrued: 0,
          totalPaid: 0,
          createdDay: state.day,
          source: 'Sürpriz',
        });
        nextStats.totalDebtIncurred = roundCurrency(nextStats.totalDebtIncurred + leftover);
        logAmountText = `-${formatGold(penalty)}`;
        logSummary = `Nakit yetersiz olduğu için ${formatGold(leftover)} borç olarak yazıldı.`;
      }
    }
  }

  const nextEnvelopesOpenedToday = state.envelopesOpenedToday + 1;
  nextStats.totalEnvelopesOpened += 1;

  const openedCopy: SealedEnvelope = {
    ...selected,
    outcome,
  };

  const newLog = {
    id: uid('log'),
    day: state.day,
    envelopeNumber: nextEnvelopesOpenedToday,
    type: outcome.type,
    title: outcome.title,
    summary: logSummary,
    amountText: logAmountText,
    isPositive: logPositive,
  };

  const cashGainedFromEnvelope =
    outcome.type === 'CASH' || outcome.type === 'ITEM'
      ? outcome.netCashAdded ?? outcome.amount
      : outcome.type === 'SURPRISE' &&
        (outcome.surpriseKind === 'jackpot' ||
          outcome.surpriseKind === 'tax_refund' ||
          outcome.surpriseKind === 'crisis_hedge' ||
          ((outcome.surpriseKind === 'market_shift' || outcome.surpriseKind === 'credit_crunch') &&
            outcome.isPositiveOutcome))
      ? outcome.netCashAdded ?? outcome.amount
      : 0;

  const curTier = getLevelTierIndex(state.level ?? 1);
  const baseEarnedXp = logPositive ? 105 + curTier * 22 : 65 + curTier * 14;
  const earnedXp =
    cityBuffs.xpBonusPct > 0
      ? Math.round(baseEarnedXp * (1 + cityBuffs.xpBonusPct / 100))
      : baseEarnedXp;
  const xpRes = applyXpGain(state.xp ?? 0, state.level ?? 1, earnedXp);
  nextCash = roundCurrency(nextCash + xpRes.levelUpBonusCash);

  let updatedTasks = advanceDailyTasks(state.dailyTasks ?? [], 'OPEN_ENVELOPES', 1);
  if (cashGainedFromEnvelope > 0) {
    updatedTasks = advanceDailyTasks(updatedTasks, 'COLLECT_CASH', cashGainedFromEnvelope);
  }

  const nextState: GameState = {
    ...state,
    energy: nextEnergy,
    energyLastUpdatedAt: nextEnergyUpdatedAt,
    cash: nextCash,
    bankBalance: nextBank,
    rentMultiplier: nextRentMultiplier,
    lastRentHikeDay: nextLastRentHikeDay,
    marketCondition: nextMarketCondition,
    creditScore: nextCreditScore,
    xp: xpRes.xp,
    level: xpRes.level,
    dailyTasks: updatedTasks,
    spouses: nextSpouses,
    debts: nextDebts,
    envelopesOpenedToday: nextEnvelopesOpenedToday,
    lastOpenedEnvelope: openedCopy,
    todayCounts: nextTodayCounts,
    stats: {
      ...nextStats,
      marketCondition: nextMarketCondition,
      creditScore: nextCreditScore,
      energy: nextEnergy,
      energyLastUpdatedAt: nextEnergyUpdatedAt,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };

  const checkedVictory = evaluateMilestoneVictory(nextState);
  if (checkedVictory.phase === 'VICTORY') {
    return checkedVictory;
  }

  const totalDebtAfter = getTotalDebt(nextState.debts);
  if (
    nextState.cash <= 0 &&
    nextState.bankBalance <= 0 &&
    totalDebtAfter >= getBankruptcyDebtLimit(nextState.level ?? 1)
  ) {
    return {
      ...nextState,
      phase: 'GAME_OVER',
    };
  }

  return nextState;
}

function triggerScheduledSpouseEvent(state: GameState): GameState {
  if (state.divorceEvent || state.day >= DIVORCE_SHOCK_DAY) return state;
  const spouses = (state.spouses ?? []).map((s) => ({ ...s }));
  const readyIndex = spouses.findIndex(
    (s) => s.triggerSlotToday !== null && state.envelopesOpenedToday >= s.triggerSlotToday
  );
  if (readyIndex === -1) return state;

  const spouse = spouses[readyIndex];
  const curLevel = state.level ?? 1;
  const tierIdx = getLevelTierIndex(curLevel);
  const levelEcon = getLevelEconomyMultiplier(curLevel);
  const dayScale = 1 + Math.min(Math.max(0, state.day - 1), 20) * 0.025;
  const templates =
    spouse.type === 'kokos' ? KOKOS_EXPENSE_TEMPLATES : KUMARBAZ_EXPENSE_TEMPLATES;
  const picked = pickWeightedByTier(templates, tierIdx);
  const amount =
    Math.round((randomStep(picked.min, picked.max, 100) * levelEcon * dayScale) / 100) * 100;

  let nextCash = state.cash;
  let nextBank = state.bankBalance;
  let nextDebts = state.debts.map((d) => ({ ...d }));
  let paidFromCash = 0;
  let paidFromBank = 0;
  let addedAsDebt = 0;

  if (picked.forceDebt) {
    addedAsDebt = amount;
    nextDebts.push({
      id: uid('debt-sp'),
      title: `${spouse.name}: ${picked.itemTitle}`,
      amount,
      initialAmount: amount,
      dailyInterestRate: picked.debtRate ?? (spouse.type === 'kokos' ? 0.05 : 0.06),
      daysUnpaid: 1,
      totalInterestAccrued: 0,
      totalPaid: 0,
      createdDay: state.day,
      source: spouse.name,
    });
  } else {
    const deduction = deductFromHouseholdAccounts(
      state.cash,
      state.bankBalance,
      state.debts,
      amount,
      state.day,
      `${spouse.name}: ${picked.itemTitle}`,
      spouse.name,
      picked.debtRate ?? (spouse.type === 'kokos' ? 0.04 : 0.05)
    );
    nextCash = deduction.nextCash;
    nextBank = deduction.nextBank;
    nextDebts = deduction.nextDebts;
    paidFromCash = deduction.paidFromCash;
    paidFromBank = deduction.paidFromBank;
    addedAsDebt = deduction.addedAsDebt;
  }

  spouses[readyIndex] = {
    ...spouse,
    totalDrained: roundCurrency(spouse.totalDrained + amount),
    eventsCount: spouse.eventsCount + 1,
    triggerSlotToday: null,
    lastEventDay: state.day,
    lastItemKind: picked.itemKind,
    lastItemTitle: picked.itemTitle,
  };

  const event: SpouseExpenseEvent = {
    id: uid('sp-evt'),
    spouseType: spouse.type,
    spouseName: spouse.name,
    speech: picked.speech,
    itemTitle: picked.itemTitle,
    itemKind: picked.itemKind,
    amount,
    paidFromCash,
    paidFromBank,
    addedAsDebt,
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
  };

  const parts: string[] = [];
  if (paidFromCash > 0) parts.push(`${formatGold(paidFromCash)} nakit`);
  if (paidFromBank > 0) parts.push(`${formatGold(paidFromBank)} banka`);
  if (addedAsDebt > 0) parts.push(`${formatGold(addedAsDebt)} borç`);

  const newLog = {
    id: uid('log-sp'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: `${spouse.name}: ${picked.itemTitle}`,
    summary: picked.forceDebt
      ? `Yeni borç yazıldı (${parts.join(' · ')}).`
      : `Hesaptan düşüldü (${parts.join(' · ')}).`,
    amountText: `-${formatGold(amount)}`,
    isPositive: false,
  };

  return {
    ...state,
    cash: nextCash,
    bankBalance: nextBank,
    debts: nextDebts,
    spouses,
    pendingSpouseEvent: event,
    stats: {
      ...state.stats,
      totalDebtIncurred: roundCurrency(state.stats.totalDebtIncurred + addedAsDebt),
      totalSpouseExpensesCount: (state.stats.totalSpouseExpensesCount ?? 0) + 1,
      totalSpouseExpensesAmount: roundCurrency(
        (state.stats.totalSpouseExpensesAmount ?? 0) + amount
      ),
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function dealNextRoundEnvelopes(state: GameState): GameState {
  if (state.envelopesOpenedToday >= ENVELOPES_PER_DAY) {
    return runEndOfDaySequence(state);
  }
  const isDivorced = Boolean(state.divorceEvent) || state.day >= DIVORCE_SHOCK_DAY;
  const activeSpousesForDeal = isDivorced ? [] : (state.spouses ?? []);
  const dealtState: GameState = {
    ...state,
    spouses: activeSpousesForDeal,
    pendingSpouseEvent: isDivorced ? null : state.pendingSpouseEvent,
    lastOpenedEnvelope: null,
    currentEnvelopes: generateThreeEnvelopes(
      state.day,
      state.rentMultiplier ?? 1,
      activeSpousesForDeal,
      state.playerGender ?? 'male',
      state.level ?? 1,
      state.lastRentHikeDay ?? 0,
      state.apartmentMode,
      state.marketCondition ?? 'NORMAL',
      isDivorced
    ),
  };
  return triggerScheduledSpouseEvent(dealtState);
}

export function dismissSpouseEventAction(state: GameState): GameState {
  if (!state.pendingSpouseEvent) return state;
  const cleared: GameState = {
    ...state,
    pendingSpouseEvent: null,
  };
  const totalDebtAfter = getTotalDebt(cleared.debts);
  const debtLimit = getBankruptcyDebtLimit(cleared.level ?? 1);
  if (cleared.cash <= 0 && cleared.bankBalance <= 0 && totalDebtAfter >= debtLimit) {
    return {
      ...cleared,
      phase: 'GAME_OVER',
    };
  }
  return cleared;
}

export function runEndOfDaySequence(state: GameState): GameState {
  const completedDay = state.day;
  const nextDay = completedDay + 1;
  const dailyEvents: string[] = [];

  const startSnap = state.dayStartSnapshot ?? {
    cash: state.cash,
    bank: state.bankBalance,
    debt: getTotalDebt(state.debts),
    netWorth: getNetWorth(state),
  };

  const currentMarket = state.marketCondition ?? 'NORMAL';

  const citySummary = getCityPortfolioSummary(state.cityDomination, currentMarket);

  // 1. Banka faizi hesaplanır (Ekonomik Kriz günlerinde faiz yarılanır; Finans Caddesi fethi +%20 destekler)
  const cityBankMult = 1 + citySummary.bankInterestBonusPct / 100;
  const effectiveBankRate =
    (currentMarket === 'CRISIS' ? state.bankInterestRate * 0.5 : state.bankInterestRate) *
    cityBankMult;
  const bankInterestEarned = roundCurrency(state.bankBalance * effectiveBankRate);
  let nextBank = roundCurrency(state.bankBalance + bankInterestEarned);
  if (bankInterestEarned > 0) {
    dailyEvents.push(
      currentMarket === 'CRISIS'
        ? `Bankadan ${formatGold(bankInterestEarned, true)} faiz kazanıldı (Kriz nedeniyle %50 düşük oran).`
        : `Bankadan ${formatGold(bankInterestEarned, true)} günlük bileşik faiz kazanıldı.`
    );
  }

  // 2. Borç faizleri hesaplanır (Krizde +%50, Durgunlukta +%20 ek faiz baskısı)
  const debtCrisisMult =
    currentMarket === 'CRISIS' ? 1.5 : currentMarket === 'RECESSION' ? 1.2 : 1;
  let debtInterestAdded = 0;
  let nextDebts: DebtItem[] = state.debts.map((debt) => {
    const interest = roundCurrency(debt.amount * debt.dailyInterestRate * debtCrisisMult);
    debtInterestAdded = roundCurrency(debtInterestAdded + interest);
    return {
      ...debt,
      amount: roundCurrency(debt.amount + interest),
      totalInterestAccrued: roundCurrency(debt.totalInterestAccrued + interest),
      daysUnpaid: debt.daysUnpaid + 1,
    };
  });

  if (debtInterestAdded > 0) {
    const crisisNote =
      currentMarket === 'CRISIS'
        ? ' (Ekonomik Kriz +%50 faiz yükü)'
        : currentMarket === 'RECESSION'
        ? ' (Durgunluk +%20 faiz yükü)'
        : '';
    dailyEvents.push(
      `Ödenmeyen borçlara toplam ${formatGold(debtInterestAdded, true)} faiz işlendi${crisisNote}.`
    );
  }

  // 2b. Mülk geliri / kira muafiyeti uygulanır
  const curLevel = state.level ?? 1;
  const curEcon = getLevelEconomyMultiplier(curLevel);
  const currentPropertyTier = state.propertyTier ?? (state.ownsApartment ? 1 : 0);
  const resolvedLivingTier = resolveLivingPropertyTier(
    currentPropertyTier,
    state.livingPropertyTier,
    state.apartmentMode
  );
  const effectiveApartmentMode: ApartmentMode | undefined =
    currentPropertyTier > 0 ? (resolvedLivingTier > 0 ? 'live_in' : 'rent_out') : state.apartmentMode;
  let nextCash = state.cash;
  let apartmentRentEarned = 0;
  if (state.ownsApartment || currentPropertyTier > 0) {
    apartmentRentEarned = getApartmentDailyRentIncome(
      completedDay,
      curLevel,
      Math.max(1, currentPropertyTier),
      effectiveApartmentMode,
      resolvedLivingTier
    );
    if (effectiveApartmentMode === 'live_in') {
      const livingHouse = PROPERTY_MILESTONES.find((m) => m.tier === resolvedLivingTier);
      dailyEvents.push(
        `Kendi ${livingHouse?.title ?? 'evin'} içinde oturduğun için günlük kira gideri ödemedin.`
      );
    }
    if (apartmentRentEarned > 0) {
      nextCash = roundCurrency(nextCash + apartmentRentEarned);
      dailyEvents.push(
        `Gayrimenkul Kira Geliri: ${formatGold(apartmentRentEarned, true)} nakit bakiyene eklendi.`
      );
    }
  }

  // 2c. Kulüp / Holding günlük kâr-zarar bilançosu (54. günde yatırım alamayıp batar)
  let nextVenture: OwnedVenture | null = state.venture ?? null;
  let ventureReport: VentureDailyReport | undefined;
  let ventureAddedDebt = 0;
  let ventureCollapsedToday = false;
  if (nextVenture && !nextVenture.collapsed) {
    if (nextDay >= VENTURE_COLLAPSE_DAY) {
      const salvagePrice = Math.max(
        1000,
        Math.round((nextVenture.purchasePrice * 0.2) / 100) * 100
      );
      nextVenture = {
        ...nextVenture,
        collapsed: true,
        collapsePendingSale: true,
        salvagePrice,
        reputation: 5,
      };
      ventureCollapsedToday = true;
      dailyEvents.push(
        `${nextVenture.name} yeni yatırım alamadığı için battı! Zararına acil satış bekleniyor.`
      );
    } else {
      const turnRes = simulateVentureDailyTurn(
        nextVenture,
        completedDay,
        state.marketCondition ?? 'NORMAL'
      );
      nextVenture = turnRes.nextVenture;
      ventureReport = turnRes.report;
      if (ventureReport.netDelta >= 0) {
        nextCash = roundCurrency(nextCash + ventureReport.netDelta);
        dailyEvents.push(
          `${nextVenture.name} (${ventureReport.eventBadge}): +${formatGold(ventureReport.netDelta)} net kâr!`
        );
      } else {
        const lossAbs = Math.abs(ventureReport.netDelta);
        const deduction = deductFromHouseholdAccounts(
          nextCash,
          nextBank,
          nextDebts,
          lossAbs,
          completedDay,
          `${nextVenture.name} İşletme Zararı`,
          nextVenture.name,
          0.04
        );
        nextCash = deduction.nextCash;
        nextBank = deduction.nextBank;
        nextDebts = deduction.nextDebts;
        ventureAddedDebt = deduction.addedAsDebt;
        dailyEvents.push(
          `${nextVenture.name} (${ventureReport.eventBadge}): -${formatGold(lossAbs)} zarar${
            ventureAddedDebt > 0 ? ` (${formatGold(ventureAddedDebt)} borca eklendi)` : ''
          }.`
        );
      }
    }
  }

  // 2d. 46. Gün Gizemli Özel Fon simülasyonu (3 gün kâr, 4. gün patlama!)
  let nextMysteryFund: MysteryFundState | null = state.mysteryFund ?? null;
  let mysteryFundProfit = 0;
  let mysteryFundDayIndex: number | undefined;
  let mysteryFundCrashed = false;
  let mysteryFundLossAmount = 0;

  if (nextMysteryFund && nextMysteryFund.status === 'active') {
    const turn = simulateMysteryFundTurn(
      nextMysteryFund,
      completedDay,
      nextDay,
      roundCurrency(nextCash + nextBank)
    );
    nextMysteryFund = turn.nextFund;
    mysteryFundDayIndex = turn.dayIndex;

    if (turn.crashed) {
      mysteryFundCrashed = true;
      if (turn.crashFeePaid > 0) {
        const feeFromCash = Math.min(nextCash, turn.crashFeePaid);
        nextCash = roundCurrency(nextCash - feeFromCash);
        const remFee = roundCurrency(turn.crashFeePaid - feeFromCash);
        const feeFromBank = Math.min(nextBank, remFee);
        nextBank = roundCurrency(nextBank - feeFromBank);
      }
      mysteryFundLossAmount = roundCurrency(turn.totalWipedBalance + turn.crashFeePaid);
      dailyEvents.push(
        `SON DAKİKA (Gizemli Fon): Acil gelişme! Yeni gün başlangıcında fon bülteni yayınlandı.`
      );
    } else if (turn.profitAdded > 0) {
      mysteryFundProfit = turn.profitAdded;
      dailyEvents.push(
        `Gizemli Özel Fon (${turn.dayIndex}/3. Gün): +${formatGold(turn.profitAdded)} kâr birikti (Fon Değeri: ${formatGold(nextMysteryFund.currentBalance)}).`
      );
    }
  }

  // 2e. 53. Gün Boşanma Davası Şoku (%80 mal paylaşımı)
  let nextDivorceEvent: DivorceEventState | null = state.divorceEvent ?? null;
  let nextSpouses: ActiveSpouse[] =
    nextDivorceEvent || nextDay >= DIVORCE_SHOCK_DAY ? [] : (state.spouses ?? []);
  let divorceTakenTotal = 0;
  if (nextDay >= DIVORCE_SHOCK_DAY && !nextDivorceEvent) {
    const spouseName =
      state.spouses?.[0]?.name ??
      (state.playerGender === 'female' ? 'Eşin' : 'Eşin');
    const takenCash = roundCurrency(nextCash * 0.8);
    const takenBank = roundCurrency(nextBank * 0.8);
    nextCash = Math.max(0, roundCurrency(nextCash - takenCash));
    nextBank = Math.max(0, roundCurrency(nextBank - takenBank));
    divorceTakenTotal = roundCurrency(takenCash + takenBank);
    nextDivorceEvent = {
      triggeredDay: nextDay,
      spouseName,
      takenCash,
      takenBank,
      totalTaken: divorceTakenTotal,
      remainingBalance: roundCurrency(nextCash + nextBank),
      ackPending: true,
    };
    nextSpouses = [];
    dailyEvents.push(
      `BOŞANMA DAVASI (${nextDay}. Gün): ${spouseName} tüm birikiminin %80'ini (${formatGold(
        divorceTakenTotal
      )}) nafaka ve mal paylaşımı olarak aldı!`
    );
  }

  // 2e-bis. 25. Gün Şehir Hakimiyeti Bölümü, Günlük Şehir Temettüsü ve 55. Gün Türkiye Geçiş Kapısı
  let nextCityDomination: CityDominationState | null = state.cityDomination ?? null;
  let cityIncomeEarned = 0;
  let cityUnlockedToday = false;
  let cityBlockedTurkeyHint = false;

  if (nextCityDomination?.unlocked && citySummary.effectiveDailyDividend > 0) {
    cityIncomeEarned = citySummary.effectiveDailyDividend;
    nextCash = roundCurrency(nextCash + cityIncomeEarned);
    nextCityDomination = {
      ...nextCityDomination,
      totalIncomeCollected: roundCurrency(
        nextCityDomination.totalIncomeCollected + cityIncomeEarned
      ),
    };
    const isCrisisBoost =
      (currentMarket === 'CRISIS' || currentMarket === 'RECESSION') &&
      citySummary.crisisShieldBonusPct > 0;
    dailyEvents.push(
      `Şehir Hakimiyeti Temettüsü (${citySummary.conqueredCount}/6 Bölge): +${formatGold(
        cityIncomeEarned
      )} nakit eklendi${isCrisisBoost ? ' (Sanayi Kriz Koruması +%25)' : ''}.`
    );
  }

  if (nextDay >= CITY_UNLOCK_DAY && !nextCityDomination?.unlocked) {
    nextCityDomination = createInitialCityState(nextDay);
    cityUnlockedToday = true;
    dailyEvents.push(
      `${CITY_UNLOCK_DAY}. GÜN · YENİ BÖLÜM AÇILDI: Şehir Hakimiyeti başladı! 6 bölgeyi fethedenler Türkiye Haritasına geçmeye hak kazanacak.`
    );
  }

  // 2f. 55. Gün Türkiye Şehir Yönetimi Bölümü Kilidi (Şehir Hakimiyeti 6/6 Tamamlanmalı), Ekonomik Şok & Gelir Birikimi
  let nextTurkey: TurkeyState | null = state.turkey ?? null;
  let nextRecentLogs = [...state.recentLogs];
  let turkeyUnlockedToday = false;
  let turkeyIncomeAccrued = 0;
  let day100ReachedToday = false;
  let turkeyShockStarted: TurkeyEconomicShock | null = null;
  let turkeyShockExpiredTitle: string | undefined;
  let turkeyBotReport: TurkeyBotDailyReport | null = null;

  if (nextTurkey?.unlocked) {
    const shockRoll = rollTurkeyDailyEconomicShock(nextTurkey, nextDay);
    nextTurkey = shockRoll.turkey ?? nextTurkey;
    turkeyShockStarted = shockRoll.startedShock;
    turkeyShockExpiredTitle = shockRoll.expiredTitle;

    if (turkeyShockExpiredTitle) {
      dailyEvents.push(
        `Türkiye Ekonomi Bülteni: "${turkeyShockExpiredTitle}" etkisi sona erdi, şehir vergi ve maliyetleri normale döndü.`
      );
    }
    if (turkeyShockStarted) {
      dailyEvents.push(
        `TÜRKİYE EKONOMİK ŞOK (${turkeyShockStarted.startDay}-${turkeyShockStarted.endDay}. Gün · ${turkeyShockStarted.targetLabel}): ${turkeyShockStarted.title} — ${turkeyShockStarted.headline}`
      );
    }

    const accruedRes = accrueTurkeyDailyCycleIncome(nextTurkey, 4, Date.now(), completedDay);
    nextTurkey = accruedRes.turkey ?? nextTurkey;
    turkeyIncomeAccrued = accruedRes.accrued;
    if (turkeyIncomeAccrued > 0) {
      dailyEvents.push(
        `Türkiye Şehir Gelirleri: +${formatGold(turkeyIncomeAccrued)} toplanmayı bekleyen gelir birikti.`
      );
    }

    if (
      nextTurkey.assistantBot?.unlocked &&
      nextTurkey.assistantBot.hired &&
      nextTurkey.assistantBot.enabled
    ) {
      const botCycle = runTurkeyBotCycleAction(
        {
          ...state,
          day: nextDay,
          cash: nextCash,
          bankBalance: nextBank,
          turkey: nextTurkey,
          recentLogs: nextRecentLogs,
        },
        { isEndOfDay: true, dayForQuota: nextDay }
      );
      nextCash = botCycle.nextState.cash;
      nextBank = botCycle.nextState.bankBalance;
      nextTurkey = botCycle.nextState.turkey ?? nextTurkey;
      nextRecentLogs = botCycle.nextState.recentLogs;
      turkeyBotReport = botCycle.report;
      if (turkeyBotReport) {
        if (turkeyBotReport.upgradesCount > 0) {
          dailyEvents.push(
            `${turkeyBotReport.botName}: ${turkeyBotReport.summary} (Harcanan: ${formatGold(
              turkeyBotReport.investmentCost + turkeyBotReport.commissionCost
            )})`
          );
        } else {
          dailyEvents.push(`${turkeyBotReport.botName}: ${turkeyBotReport.summary}`);
        }
      }
    }
  }

  if (nextDay >= TURKEY_UNLOCK_DAY && !nextTurkey?.unlocked) {
    if (isCityDominationCompleted(nextCityDomination)) {
      nextTurkey = createInitialTurkeyState(nextDay);
      turkeyUnlockedToday = true;
      dailyEvents.push(
        `${nextDay}. GÜN · YENİ BÖLÜM AÇILDI: Şehir Hakimiyeti tamamlandı ve Türkiye Şehir Yönetimi kilidi açıldı!`
      );
    } else {
      cityBlockedTurkeyHint = true;
      dailyEvents.push(
        `${nextDay}. GÜN · TÜRKİYE KAPISI: Türkiye Haritasını açmak için Şehir Hakimiyeti'ndeki 6 bölgeyi fethetmelisin!`
      );
    }
  }

  if (nextDay >= MAX_GAME_DAY && nextTurkey && !nextTurkey.day100Completed) {
    nextTurkey = {
      ...nextTurkey,
      day100Completed: true,
      day100AckPending: true,
    };
    day100ReachedToday = true;
    dailyEvents.push(
      `${MAX_GAME_DAY}. GÜN · BÜYÜK BAŞARI: 100. güne ulaştın! Türkiye şehir imparatorluğunu yönetmeye devam edebilirsin.`
    );
  }

  // 3. Günlük giderler tahsil edilir (güne, kira çarpanına, seviyeye ve ev moduna göre)
  const rentMultiplier = state.rentMultiplier ?? 1;
  const dayExpenseTotal = getTotalDailyExpense(
    completedDay,
    rentMultiplier,
    curLevel,
    effectiveApartmentMode
  );
  const nextDayExpenseAmount = getTotalDailyExpense(
    nextDay,
    rentMultiplier,
    curLevel,
    effectiveApartmentMode
  );
  let expensesPaidFromCash = 0;
  let expensesUnpaidDebtCreated = 0;

  if (nextCash >= dayExpenseTotal) {
    expensesPaidFromCash = dayExpenseTotal;
    nextCash = roundCurrency(nextCash - dayExpenseTotal);
  } else {
    expensesPaidFromCash = nextCash;
    expensesUnpaidDebtCreated = roundCurrency(dayExpenseTotal - nextCash);
    nextCash = 0;
    nextDebts.push({
      id: uid('debt-exp'),
      title: `${completedDay}. Gün Gider Borcu`,
      amount: expensesUnpaidDebtCreated,
      initialAmount: expensesUnpaidDebtCreated,
      dailyInterestRate: 0.04,
      daysUnpaid: 1,
      totalInterestAccrued: 0,
      totalPaid: 0,
      createdDay: nextDay,
      source: 'Günlük Gider',
    });
    dailyEvents.push(
      `Nakit yetersiz olduğu için ${formatGold(expensesUnpaidDebtCreated)} gider borca eklendi.`
    );
  }

  // 3b. Günlük rastgele trafik cezası kontrolü (2. günden itibaren %22 ihtimal)
  let trafficFineTitle: string | undefined;
  let trafficFineAmount = 0;
  let trafficFinePaidCash = 0;
  let trafficFineAddedDebt = 0;

  if (completedDay >= 2 && Math.random() < 0.22) {
    const fineNames = [
      'MOBESE / Radar Trafik Cezası',
      'Yasak Park Trafik Cezası',
      'Hız Sınırı Trafik Cezası',
    ];
    trafficFineTitle = fineNames[randomInt(0, fineNames.length - 1)];
    const fineScale = (1 + Math.min(completedDay - 1, 15) * 0.03) * curEcon;
    const rawFine = Math.round((randomStep(900, 1900, 100) * fineScale) / 100) * 100;
    const discountedFine = Math.round((rawFine * 0.75) / 10) * 10;

    if (nextCash >= discountedFine) {
      nextCash = roundCurrency(nextCash - discountedFine);
      trafficFinePaidCash = discountedFine;
      trafficFineAmount = discountedFine;
      dailyEvents.push(
        `${trafficFineTitle}: %25 erken ödeme indirimiyle ${formatGold(discountedFine)} nakitten ödendi.`
      );
    } else {
      trafficFineAddedDebt = rawFine;
      trafficFineAmount = rawFine;
      nextDebts.push({
        id: uid('debt-tf-day'),
        title: `${completedDay}. Gün ${trafficFineTitle}`,
        amount: rawFine,
        initialAmount: rawFine,
        dailyInterestRate: 0.05,
        daysUnpaid: 1,
        totalInterestAccrued: 0,
        totalPaid: 0,
        createdDay: nextDay,
        source: 'Trafik Cezası',
      });
      dailyEvents.push(
        `${trafficFineTitle}: Nakit yetersiz olduğu için ${formatGold(rawFine)} (%5 faiz) borca eklendi.`
      );
    }
  }

  // 4. İcra süreleri kontrol edilir ve aktif icrada tahsilat yapılır
  let warningCount = 0;
  let finalNoticeCount = 0;
  let newEnforcementDebtsCount = 0;
  const activeEnforcements: DebtItem[] = [];

  for (const debt of nextDebts) {
    const stage = getDebtStage(debt.daysUnpaid);
    if (stage === 'WARNING') warningCount += 1;
    else if (stage === 'FINAL_NOTICE') finalNoticeCount += 1;
    else if (stage === 'ENFORCEMENT') {
      activeEnforcements.push(debt);
      if (debt.daysUnpaid === 11) {
        newEnforcementDebtsCount += 1;
      }
    }
  }

  if (warningCount > 0) {
    dailyEvents.push(`${warningCount} borç için ödeme uyarısı devam ediyor (4–7. gün).`);
  }
  if (finalNoticeCount > 0) {
    dailyEvents.push(`${finalNoticeCount} borç için son ödeme bildirimi verildi (8–10. gün).`);
  }
  if (newEnforcementDebtsCount > 0) {
    dailyEvents.push(`${newEnforcementDebtsCount} borç 11. güne girdiği için icra süreci başladı!`);
  }

  let enforcementSeizedCash = 0;
  let enforcementSeizedBank = 0;

  if (activeEnforcements.length > 0) {
    const totalOverdue = roundCurrency(activeEnforcements.reduce((s, d) => s + d.amount, 0));
    const maxCollectFromCash = roundCurrency(nextCash * 0.5);
    const maxCollectFromBank = roundCurrency(nextBank * 0.5);

    let toCollect = totalOverdue;
    const fromCash = Math.min(toCollect, maxCollectFromCash);
    toCollect = roundCurrency(toCollect - fromCash);
    const fromBank = Math.min(toCollect, maxCollectFromBank);

    if (fromCash > 0 || fromBank > 0) {
      enforcementSeizedCash = fromCash;
      enforcementSeizedBank = fromBank;
      nextCash = roundCurrency(nextCash - fromCash);
      nextBank = roundCurrency(nextBank - fromBank);

      let pool = roundCurrency(fromCash + fromBank);
      const sortedIds = activeEnforcements
        .slice()
        .sort((a, b) => b.daysUnpaid - a.daysUnpaid)
        .map((d) => d.id);

      nextDebts = nextDebts
        .map((d) => {
          if (pool <= 0 || !sortedIds.includes(d.id)) return d;
          const pay = Math.min(d.amount, pool);
          pool = roundCurrency(pool - pay);
          return {
            ...d,
            amount: roundCurrency(d.amount - pay),
            totalPaid: roundCurrency(d.totalPaid + pay),
          };
        })
        .filter((d) => d.amount > 0.01);

      dailyEvents.push(
        `İcra tahsilatı: nakitten ${formatGold(fromCash)}, bankadan ${formatGold(fromBank)} kesildi.`
      );
    }
  }

  // 4b. Varlık bakım ve servet vergisi (50.000 Gold üzeri net varlık için)
  const netWorthBeforeTax = roundCurrency(nextCash + nextBank - getTotalDebt(nextDebts));
  let wealthTaxPaid = 0;
  if (netWorthBeforeTax > 50000) {
    const taxRate =
      currentMarket === 'CRISIS' ? 0.04 : currentMarket === 'TAX_AUDIT' ? 0.035 : 0.015;
    const rawTax = Math.min(35000, Math.round(((netWorthBeforeTax - 50000) * taxRate) / 10) * 10);
    if (rawTax > 0) {
      const fromCash = Math.min(nextCash, rawTax);
      nextCash = roundCurrency(nextCash - fromCash);
      const rem = roundCurrency(rawTax - fromCash);
      const fromBank = Math.min(nextBank, rem);
      nextBank = roundCurrency(nextBank - fromBank);
      wealthTaxPaid = roundCurrency(fromCash + fromBank);
      if (wealthTaxPaid > 0) {
        const taxLabel =
          currentMarket === 'CRISIS'
            ? '%4.0 Kriz Dayanışma'
            : currentMarket === 'TAX_AUDIT'
            ? '%3.5 Denetim'
            : '%1.5';
        dailyEvents.push(`Varlık Bakım Vergisi (${taxLabel}): ${formatGold(wealthTaxPaid)} kesildi.`);
      }
    }
  }

  // 4c. Kredi notu güncellemesi (0–100)
  const prevCredit = state.creditScore ?? 70;
  let creditDelta = 0;
  if (enforcementSeizedCash + enforcementSeizedBank > 0 || newEnforcementDebtsCount > 0) {
    creditDelta = -6;
  } else if (expensesUnpaidDebtCreated > 0 || trafficFineAddedDebt > 0) {
    creditDelta = -3;
  } else if (nextDebts.length === 0) {
    creditDelta = 2;
  } else {
    creditDelta = 1;
  }
  const nextCreditScore = clampCreditScore(prevCredit + creditDelta);
  if (creditDelta > 0) {
    dailyEvents.push(`Düzenli gün kapanışı: Kredi Notun +${creditDelta} yükseldi (${nextCreditScore}/100).`);
  } else if (creditDelta < 0) {
    dailyEvents.push(`Ödeme aksaklığı nedeniyle Kredi Notun ${creditDelta} düştü (${nextCreditScore}/100).`);
  }

  // 4d. Ertesi günün piyasa koşulu & 20. gün kriz dönemi uyarısı
  if (nextDay === 20) {
    dailyEvents.push(
      '20. GÜN · EKONOMİK DALGA UYARISI: Bugünden itibaren rastgele ekonomik kriz olayları ve piyasa dalgalanmaları sıklaşacak!'
    );
  }
  const nextMarketCondition = rollNextMarketCondition(nextDay);
  if (nextMarketCondition !== 'NORMAL') {
    const meta = getMarketConditionMeta(nextMarketCondition);
    dailyEvents.push(
      nextMarketCondition === 'CRISIS'
        ? `KRİZ ALARMI (${nextDay}. Gün): ${meta.label} — ${meta.description}`
        : `${nextDay}. Gün Piyasa Tahmini: ${meta.label} — ${meta.description}`
    );
  }

  // 5. İstatistik ve geçmiş güncellemesi
  const totalDebtAfter = getTotalDebt(nextDebts);
  const netWorthAfter = roundCurrency(nextCash + nextBank - totalDebtAfter);

  const nextStats = {
    ...state.stats,
    totalBankInterestEarned: roundCurrency(state.stats.totalBankInterestEarned + bankInterestEarned),
    totalExpensesPaid: roundCurrency(
      state.stats.totalExpensesPaid + expensesPaidFromCash + wealthTaxPaid
    ),
    totalDebtIncurred: roundCurrency(
      state.stats.totalDebtIncurred +
        expensesUnpaidDebtCreated +
        trafficFineAddedDebt +
        ventureAddedDebt
    ),
    totalSeizedByEnforcement: roundCurrency(
      state.stats.totalSeizedByEnforcement + enforcementSeizedCash + enforcementSeizedBank
    ),
    totalDebtPaid: roundCurrency(
      state.stats.totalDebtPaid + enforcementSeizedCash + enforcementSeizedBank
    ),
    totalTrafficFinesCount:
      (state.stats.totalTrafficFinesCount ?? 0) + (trafficFineAmount > 0 ? 1 : 0),
    totalTrafficFinesAmount: roundCurrency(
      (state.stats.totalTrafficFinesAmount ?? 0) + trafficFineAmount
    ),
    totalApartmentRentEarned: roundCurrency(
      (state.stats.totalApartmentRentEarned ?? 0) + apartmentRentEarned
    ),
    creditScore: nextCreditScore,
    marketCondition: nextMarketCondition,
    propertyTier: currentPropertyTier,
    livingPropertyTier: resolvedLivingTier,
    apartmentMode: effectiveApartmentMode,
    venture: nextVenture,
    ventureOfferStatus: state.ventureOfferStatus ?? (nextVenture ? 'accepted' : 'none'),
    mysteryFund: nextMysteryFund,
    divorceEvent: nextDivorceEvent,
    collapsedVentureSummary: state.collapsedVentureSummary ?? null,
    finalBankruptcy: null,
    cityDomination: nextCityDomination,
    turkey: nextTurkey,
    unclaimedQuestArchive: mergeArchivedQuestRewards(
      state.stats.unclaimedQuestArchive ?? [],
      (state.dailyTasks ?? [])
        .filter((t) => !t.claimed && t.progress >= t.target)
        .map((t) => ({ ...t, day: t.day ?? completedDay }))
    ),
    bankInterestLastUpdatedAt: Date.now(),
    auctionsPlayedToday: 0,
    auctionsLastDay: nextDay,
    history: [
      ...state.stats.history,
      {
        day: nextDay,
        cash: nextCash,
        bank: nextBank,
        debt: totalDebtAfter,
        netWorth: netWorthAfter,
      },
    ],
  };

  const summary: DaySummaryReport = {
    completedDay,
    nextDay,
    cashBefore: startSnap.cash,
    cashAfter: nextCash,
    bankBefore: startSnap.bank,
    bankAfter: nextBank,
    debtBefore: startSnap.debt,
    debtAfter: totalDebtAfter,
    netWorthBefore: startSnap.netWorth,
    netWorthAfter,
    bankInterestEarned,
    debtInterestAdded,
    expensesPaidFromCash,
    expensesUnpaidDebtCreated,
    nextDayExpenseAmount,
    apartmentRentEarned,
    trafficFineTitle,
    trafficFineAmount,
    trafficFinePaidCash,
    trafficFineAddedDebt,
    enforcementSeizedCash,
    enforcementSeizedBank,
    newEnforcementDebtsCount,
    wealthTaxPaid,
    creditScoreAfter: nextCreditScore,
    creditDelta: nextCreditScore - prevCredit,
    nextMarketCondition,
    ventureReport,
    mysteryFundProfit: mysteryFundProfit > 0 ? mysteryFundProfit : undefined,
    mysteryFundDayIndex,
    mysteryFundCrashed,
    mysteryFundLossAmount: mysteryFundLossAmount > 0 ? mysteryFundLossAmount : undefined,
    divorceTakenTotal: divorceTakenTotal > 0 ? divorceTakenTotal : undefined,
    ventureCollapsedToday,
    turkeyUnlockedToday,
    turkeyIncomeAccrued: turkeyIncomeAccrued > 0 ? turkeyIncomeAccrued : undefined,
    turkeyShockStarted,
    turkeyShockExpiredTitle,
    turkeyBotReport,
    cityIncomeEarned: cityIncomeEarned > 0 ? cityIncomeEarned : undefined,
    cityUnlockedToday,
    cityBlockedTurkeyHint,
    day100ReachedToday,
    todayCounts: state.todayCounts ?? { cash: 0, item: 0, debt: 0, surprise: 0 },
    dailyEvents,
  };

  const dayXpRes = applyXpGain(
    state.xp ?? 0,
    curLevel,
    150 + getLevelTierIndex(curLevel) * 30
  );
  const cashWithLevelBonus = roundCurrency(nextCash + dayXpRes.levelUpBonusCash);

  // Schedule a fresh random trigger slot (1..9) for each active spouse for the new 10-envelope cycle
  const takenSlots: number[] = [];
  const nextDaySpouses: ActiveSpouse[] = nextSpouses.map((sp) => {
    const slot = pickSpouseTriggerSlot(1, ENVELOPES_PER_DAY - 1, takenSlots);
    if (slot !== null) takenSlots.push(slot);
    return {
      ...sp,
      triggerSlotToday: slot,
    };
  });

  const nextStateBase: GameState = {
    ...state,
    phase: 'DAY_SUMMARY',
    creditScore: nextCreditScore,
    marketCondition: nextMarketCondition,
    propertyTier: currentPropertyTier,
    livingPropertyTier: resolvedLivingTier,
    apartmentMode: effectiveApartmentMode,
    venture: nextVenture,
    ventureOfferStatus: state.ventureOfferStatus ?? (nextVenture ? 'accepted' : 'none'),
    mysteryFund: nextMysteryFund,
    divorceEvent: nextDivorceEvent,
    collapsedVentureSummary: state.collapsedVentureSummary ?? null,
    finalBankruptcy: null,
    cityDomination: nextCityDomination,
    turkey: nextTurkey,
    xp: dayXpRes.xp,
    level: dayXpRes.level,
    dailyTasks: createDailyTasks(
      nextDay,
      nextDebts.length > 0,
      dayXpRes.level,
      nextVenture,
      ventureReport?.netDelta
    ),
    spouses: nextDaySpouses,
    pendingSpouseEvent: null,
    day: nextDay,
    envelopesOpenedToday: 0,
    cash: cashWithLevelBonus,
    bankBalance: nextBank,
    bankInterestLastUpdatedAt: nextStats.bankInterestLastUpdatedAt ?? Date.now(),
    debts: nextDebts,
    lastOpenedEnvelope: null,
    currentEnvelopes: generateThreeEnvelopes(
      nextDay,
      rentMultiplier,
      nextDaySpouses,
      state.playerGender ?? 'male',
      dayXpRes.level,
      state.lastRentHikeDay ?? 0,
      effectiveApartmentMode,
      nextMarketCondition,
      Boolean(nextDivorceEvent) || nextDay >= DIVORCE_SHOCK_DAY
    ),
    pendingDaySummary: summary,
    dayStartSnapshot: {
      cash: nextCash,
      bank: nextBank,
      debt: totalDebtAfter,
      netWorth: netWorthAfter,
    },
    todayCounts: { cash: 0, item: 0, debt: 0, surprise: 0 },
    lastDailyBankInterest: bankInterestEarned,
    stats: nextStats,
    recentLogs: nextRecentLogs,
    expenseHistory: [
      {
        day: completedDay,
        totalAmount: dayExpenseTotal,
        paidCash: expensesPaidFromCash,
        addedAsDebt: expensesUnpaidDebtCreated,
      },
      ...state.expenseHistory,
    ].slice(0, 30),
  };

  const checkedVictory = evaluateMilestoneVictory(nextStateBase);
  if (checkedVictory.phase === 'VICTORY') {
    return checkedVictory;
  }

  if (
    !nextTurkey?.unlocked &&
    nextCash <= 0 &&
    nextBank <= 0 &&
    totalDebtAfter >= getBankruptcyDebtLimit(dayXpRes.level)
  ) {
    return {
      ...nextStateBase,
      phase: 'GAME_OVER',
    };
  }

  return nextStateBase;
}

export function depositToBankAction(state: GameState, amount: number): GameState {
  const validAmount = roundCurrency(Math.min(Math.max(0, amount), state.cash));
  if (validAmount <= 0) return state;

  const nowMs = Date.now();
  const settled = syncRealtimeBankInterest(
    state.bankBalance,
    state.bankInterestLastUpdatedAt ?? nowMs,
    nowMs
  );

  return {
    ...state,
    cash: roundCurrency(state.cash - validAmount),
    bankBalance: roundCurrency(settled.bankBalance + validAmount),
    bankInterestLastUpdatedAt: nowMs,
    dailyTasks: advanceDailyTasks(state.dailyTasks ?? [], 'BANK_DEPOSIT', validAmount),
    stats: {
      ...state.stats,
      bankInterestLastUpdatedAt: nowMs,
      totalBankInterestEarned: roundCurrency(
        (state.stats?.totalBankInterestEarned ?? 0) + settled.earned
      ),
    },
  };
}

export function withdrawFromBankAction(state: GameState, amount: number): GameState {
  const nowMs = Date.now();
  const settled = syncRealtimeBankInterest(
    state.bankBalance,
    state.bankInterestLastUpdatedAt ?? nowMs,
    nowMs
  );
  const validAmount = roundCurrency(Math.min(Math.max(0, amount), settled.bankBalance));
  if (validAmount <= 0) return state;

  return {
    ...state,
    bankBalance: roundCurrency(settled.bankBalance - validAmount),
    bankInterestLastUpdatedAt: nowMs,
    cash: roundCurrency(state.cash + validAmount),
    stats: {
      ...state.stats,
      bankInterestLastUpdatedAt: nowMs,
      totalBankInterestEarned: roundCurrency(
        (state.stats?.totalBankInterestEarned ?? 0) + settled.earned
      ),
    },
  };
}

export function payDebtAction(state: GameState, debtId: string, amount: number): GameState {
  const target = state.debts.find((d) => d.id === debtId);
  if (!target) return state;

  const validAmount = roundCurrency(Math.min(Math.max(0, amount), target.amount, state.cash));
  if (validAmount <= 0) return state;

  const nextDebts = state.debts
    .map((d) => {
      if (d.id !== debtId) return d;
      return {
        ...d,
        amount: roundCurrency(d.amount - validAmount),
        totalPaid: roundCurrency(d.totalPaid + validAmount),
      };
    })
    .filter((d) => d.amount > 0.01);

  const xpRes = applyXpGain(state.xp ?? 0, state.level ?? 1, 80);
  const nextCash = roundCurrency(state.cash - validAmount + xpRes.levelUpBonusCash);
  const wasFullyCleared = nextDebts.length < state.debts.length;
  const creditBoost = wasFullyCleared ? 2 : 1;
  const nextCreditScore = clampCreditScore((state.creditScore ?? 70) + creditBoost);

  const nextState: GameState = {
    ...state,
    cash: nextCash,
    creditScore: nextCreditScore,
    xp: xpRes.xp,
    level: xpRes.level,
    dailyTasks: advanceDailyTasks(state.dailyTasks ?? [], 'PAY_DEBT', validAmount),
    debts: nextDebts,
    stats: {
      ...state.stats,
      creditScore: nextCreditScore,
      totalDebtPaid: roundCurrency(state.stats.totalDebtPaid + validAmount),
    },
  };

  return evaluateMilestoneVictory(nextState);
}

export interface ClaimableTasksSummary {
  readyToday: DailyTask[];
  readyArchive: DailyTask[];
  totalCount: number;
  totalCash: number;
  totalXp: number;
}

export function getClaimableTasksSummary(state: GameState): ClaimableTasksSummary {
  const readyToday = (state.dailyTasks ?? []).filter(
    (t) => !t.claimed && t.progress >= t.target
  );
  const readyArchive = (state.stats?.unclaimedQuestArchive ?? []).filter(
    (t) => !t.claimed && t.progress >= t.target
  );
  const allReady = [...readyToday, ...readyArchive];
  return {
    readyToday,
    readyArchive,
    totalCount: allReady.length,
    totalCash: roundCurrency(allReady.reduce((s, t) => s + t.rewardCash, 0)),
    totalXp: allReady.reduce((s, t) => s + t.rewardXp, 0),
  };
}

export function claimDailyTaskAction(state: GameState, taskId: string): GameState {
  const tasks = state.dailyTasks ?? [];
  const archive = state.stats?.unclaimedQuestArchive ?? [];
  const todayTask = tasks.find((t) => t.id === taskId);
  const archiveTask = !todayTask ? archive.find((t) => t.id === taskId) : undefined;
  const task = todayTask ?? archiveTask;
  if (!task || task.claimed || task.progress < task.target) return state;

  const seizure = applyEnforcementSeizureOnEarning(state.debts, task.rewardCash);
  const xpRes = applyXpGain(state.xp ?? 0, state.level ?? 1, task.rewardXp);
  const nextCash = roundCurrency(state.cash + seizure.netGain + xpRes.levelUpBonusCash);

  const newLog = {
    id: uid('log-task'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: `Görev Ödülü: ${task.title}`,
    summary:
      seizure.seizedAmount > 0
        ? `${formatGold(task.rewardCash)} kazanıldı, ${formatGold(seizure.seizedAmount)} icraya kesildi.`
        : `+${task.rewardXp} XP ve ${formatGold(seizure.netGain)} nakit ödül alındı.`,
    amountText: `+${formatGold(seizure.netGain)}`,
    isPositive: true,
  };

  const nextState: GameState = {
    ...state,
    cash: nextCash,
    xp: xpRes.xp,
    level: xpRes.level,
    debts: seizure.updatedDebts,
    dailyTasks: todayTask
      ? tasks.map((t) => (t.id === taskId ? { ...t, claimed: true } : t))
      : tasks,
    stats: {
      ...state.stats,
      unclaimedQuestArchive: archiveTask
        ? archive.filter((t) => t.id !== taskId)
        : archive,
      totalSeizedByEnforcement: roundCurrency(
        state.stats.totalSeizedByEnforcement + seizure.seizedAmount
      ),
      totalDebtPaid: roundCurrency(state.stats.totalDebtPaid + seizure.seizedAmount),
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };

  return evaluateMilestoneVictory(nextState);
}

export function claimAllDailyTasksAction(state: GameState): GameState {
  const summary = getClaimableTasksSummary(state);
  if (summary.totalCount <= 0) return state;

  const readyTodayIds = new Set(summary.readyToday.map((t) => t.id));
  const seizure = applyEnforcementSeizureOnEarning(state.debts, summary.totalCash);
  const xpRes = applyXpGain(state.xp ?? 0, state.level ?? 1, summary.totalXp);
  const nextCash = roundCurrency(state.cash + seizure.netGain + xpRes.levelUpBonusCash);

  const newLog = {
    id: uid('log-task-all'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title:
      summary.totalCount === 1
        ? `Görev Ödülü: ${(summary.readyToday[0] ?? summary.readyArchive[0]).title}`
        : `${summary.totalCount} Görev Ödülü Toplu Alındı`,
    summary:
      seizure.seizedAmount > 0
        ? `${summary.totalCount} görevden ${formatGold(summary.totalCash)} kazanıldı (+${summary.totalXp} XP), ${formatGold(seizure.seizedAmount)} icraya kesildi.`
        : `${summary.totalCount} görev ödülü toplandı: +${formatGold(seizure.netGain)} ve +${summary.totalXp} XP.`,
    amountText: `+${formatGold(seizure.netGain)}`,
    isPositive: true,
  };

  const nextState: GameState = {
    ...state,
    cash: nextCash,
    xp: xpRes.xp,
    level: xpRes.level,
    debts: seizure.updatedDebts,
    dailyTasks: (state.dailyTasks ?? []).map((t) =>
      readyTodayIds.has(t.id) ? { ...t, claimed: true } : t
    ),
    stats: {
      ...state.stats,
      unclaimedQuestArchive: [],
      totalSeizedByEnforcement: roundCurrency(
        state.stats.totalSeizedByEnforcement + seizure.seizedAmount
      ),
      totalDebtPaid: roundCurrency(state.stats.totalDebtPaid + seizure.seizedAmount),
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };

  return evaluateMilestoneVictory(nextState);
}

export interface PendingGiftsSummary {
  dailyCount: number;
  fromDay: number;
  toDay: number;
  levelCount: number;
  fromLevel: number;
  toLevel: number;
  totalCount: number;
}

export function getPendingGiftsSummary(state: GameState): PendingGiftsSummary {
  const currentDay = Math.max(1, Math.trunc(state.day ?? 1));
  const claimedDay = Math.max(0, Math.min(currentDay, Math.trunc(state.lastGiftClaimedDay ?? 0)));
  const dailyCount = Math.max(0, currentDay - claimedDay);

  const currentLevel = Math.max(1, Math.trunc(state.level ?? 1));
  const claimedLevel = Math.max(
    1,
    Math.min(currentLevel, Math.trunc(state.stats?.lastGiftClaimedLevel ?? currentLevel))
  );
  const levelCount = Math.max(0, currentLevel - claimedLevel);

  return {
    dailyCount,
    fromDay: dailyCount > 0 ? claimedDay + 1 : currentDay,
    toDay: currentDay,
    levelCount,
    fromLevel: levelCount > 0 ? claimedLevel + 1 : currentLevel,
    toLevel: currentLevel,
    totalCount: dailyCount + levelCount,
  };
}

export function claimDailyGiftAction(state: GameState): {
  state: GameState;
  rewardCash: number;
  rewardXp: number;
  energyGained: number;
  label: string;
  dailyClaimed: number;
  levelsClaimed: number;
  totalClaimed: number;
} {
  const pending = getPendingGiftsSummary(state);
  if (pending.totalCount <= 0) {
    return {
      state,
      rewardCash: 0,
      rewardXp: 0,
      energyGained: 0,
      label: '',
      dailyClaimed: 0,
      levelsClaimed: 0,
      totalClaimed: 0,
    };
  }

  const curLevel = Math.max(1, Math.trunc(state.level ?? 1));
  const curTier = getLevelTierIndex(curLevel);
  const levelEcon = getLevelEconomyMultiplier(curLevel);
  const tierHarmony = 1 + curTier * 0.06;

  let totalGrossCash = 0;
  let totalRewardXp = 0;
  let totalEnergyPotential = 0;

  if (pending.dailyCount > 0) {
    for (let d = pending.fromDay; d <= pending.toDay; d += 1) {
      const dayScale = 1 + Math.min(Math.max(0, d - 1), 12) * 0.045;
      const baseGift = randomStep(1500, 3100, 200);
      totalGrossCash += Math.round((baseGift * dayScale * levelEcon * tierHarmony) / 100) * 100;
      totalRewardXp += 180 + curTier * 35;
      totalEnergyPotential += 2;
    }
  }

  if (pending.levelCount > 0) {
    for (let lv = pending.fromLevel; lv <= pending.toLevel; lv += 1) {
      const lvTier = getLevelTierIndex(lv);
      const lvEcon = getLevelEconomyMultiplier(lv);
      const lvHarmony = 1 + lvTier * 0.06;
      const baseLevelGift = randomStep(1000, 1800, 100);
      totalGrossCash += Math.round((baseLevelGift * lvEcon * lvHarmony) / 100) * 100;
      totalRewardXp += 110 + lvTier * 25;
      totalEnergyPotential += 1;
    }
  }

  const nowMs = Date.now();
  const syncedEnergy = syncEnergyState(
    state.energy ?? MAX_ENERGY,
    state.energyLastUpdatedAt ?? nowMs,
    nowMs
  );
  const nextEnergy = Math.min(MAX_ENERGY, syncedEnergy.energy + totalEnergyPotential);
  const energyGained = Math.max(0, nextEnergy - syncedEnergy.energy);

  const seizure = applyEnforcementSeizureOnEarning(state.debts, totalGrossCash);
  const xpRes = applyXpGain(state.xp ?? 0, curLevel, totalRewardXp);
  const nextCash = roundCurrency(state.cash + seizure.netGain + xpRes.levelUpBonusCash);

  const label =
    pending.totalCount === 1
      ? pending.dailyCount === 1
        ? `${state.day}. Gün Hediye Kutusu`
        : `Seviye ${pending.toLevel} Ödül Kutusu`
      : `${pending.totalCount} Birikmiş Hediye Paketi`;

  const breakdownParts: string[] = [];
  if (pending.dailyCount > 0) {
    breakdownParts.push(
      pending.dailyCount === 1
        ? `${pending.toDay}. gün hediyesi`
        : `${pending.dailyCount} günlük hediye (${pending.fromDay}.–${pending.toDay}. gün)`
    );
  }
  if (pending.levelCount > 0) {
    breakdownParts.push(
      pending.levelCount === 1
        ? `Sv. ${pending.toLevel} ödülü`
        : `${pending.levelCount} seviye ödülü (Sv. ${pending.fromLevel}–${pending.toLevel})`
    );
  }
  const breakdownText = breakdownParts.join(' + ');

  const newLog = {
    id: uid('log-gift'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: label,
    summary:
      seizure.seizedAmount > 0
        ? `${breakdownText}: ${formatGold(totalGrossCash)} (+${totalRewardXp} XP${energyGained > 0 ? `, +${energyGained} Enerji` : ''}), ${formatGold(seizure.seizedAmount)} icraya kesildi.`
        : `${breakdownText} toplandı: ${formatGold(seizure.netGain)}, +${totalRewardXp} XP${energyGained > 0 ? ` ve +${energyGained} Enerji` : ''}.`,
    amountText: `+${formatGold(seizure.netGain)}`,
    isPositive: true,
  };

  const nextState: GameState = {
    ...state,
    energy: nextEnergy,
    energyLastUpdatedAt:
      nextEnergy >= MAX_ENERGY ? nowMs : syncedEnergy.energyLastUpdatedAt,
    cash: nextCash,
    xp: xpRes.xp,
    level: xpRes.level,
    lastGiftClaimedDay: state.day,
    debts: seizure.updatedDebts,
    stats: {
      ...state.stats,
      lastGiftClaimedLevel: curLevel,
      energy: nextEnergy,
      energyLastUpdatedAt:
        nextEnergy >= MAX_ENERGY ? nowMs : syncedEnergy.energyLastUpdatedAt,
      totalSeizedByEnforcement: roundCurrency(
        state.stats.totalSeizedByEnforcement + seizure.seizedAmount
      ),
      totalDebtPaid: roundCurrency(state.stats.totalDebtPaid + seizure.seizedAmount),
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };

  return {
    state: evaluateMilestoneVictory(nextState),
    rewardCash: seizure.netGain,
    rewardXp: totalRewardXp,
    energyGained,
    label,
    dailyClaimed: pending.dailyCount,
    levelsClaimed: pending.levelCount,
    totalClaimed: pending.totalCount,
  };
}

export function getAuctionsRemainingToday(state: GameState, unlimited = false): number {
  if (unlimited) return 999;
  const lastDay = state.stats?.auctionsLastDay ?? state.day;
  const played = lastDay === state.day ? Math.max(0, state.stats?.auctionsPlayedToday ?? 0) : 0;
  return Math.max(0, MAX_AUCTIONS_PER_DAY - played);
}

export function payAuctionAppraiserAction(state: GameState, fee: number): GameState {
  const safeFee = roundCurrency(Math.max(0, fee));
  if (safeFee <= 0 || state.cash < safeFee) return state;

  return {
    ...state,
    cash: roundCurrency(state.cash - safeFee),
  };
}

export interface StorageAuctionResolutionResult {
  nextState: GameState;
  didWin: boolean;
  winningBid: number;
  grossValue: number;
  commissionFee: number;
  seizedAmount: number;
  netProfit: number;
  energyGained: number;
  xpGained: number;
  energyCooldownBlocked: boolean;
}

export function resolveStorageAuctionAction(
  state: GameState,
  round: StorageAuctionRound,
  didWin: boolean,
  winningBid: number,
  options?: { unlimited?: boolean }
): StorageAuctionResolutionResult {
  const isUnlimited = Boolean(options?.unlimited);
  const nowMs = Date.now();
  const prevPlayed =
    (state.stats?.auctionsLastDay ?? state.day) === state.day
      ? Math.max(0, state.stats?.auctionsPlayedToday ?? 0)
      : 0;
  const nextPlayed = isUnlimited ? prevPlayed : Math.min(MAX_AUCTIONS_PER_DAY, prevPlayed + 1);

  if (!didWin) {
    const xpRes = applyXpGain(state.xp ?? 0, state.level ?? 1, 15);
    const nextCash = roundCurrency(state.cash + xpRes.levelUpBonusCash);
    const nextState: GameState = {
      ...state,
      cash: nextCash,
      xp: xpRes.xp,
      level: xpRes.level,
      stats: {
        ...state.stats,
        auctionsPlayedToday: nextPlayed,
        auctionsLastDay: state.day,
      },
    };
    return {
      nextState: evaluateMilestoneVictory(nextState),
      didWin: false,
      winningBid,
      grossValue: round.grossLootValue,
      commissionFee: 0,
      seizedAmount: 0,
      netProfit: 0,
      energyGained: 0,
      xpGained: 15,
      energyCooldownBlocked: false,
    };
  }

  const paidBid = roundCurrency(Math.min(state.cash, Math.max(0, winningBid)));
  const commissionRate = getAuctionCommissionRate(state.creditScore ?? 70);
  const cityLootBonusPct = getCityPortfolioSummary(
    state.cityDomination,
    state.marketCondition ?? 'NORMAL'
  ).auctionLootBonusPct;
  const effectiveGrossLoot = roundCurrency(
    round.grossLootValue * (1 + cityLootBonusPct / 100)
  );
  const commissionFee = roundCurrency(effectiveGrossLoot * commissionRate);
  const netSaleProceeds = roundCurrency(Math.max(0, effectiveGrossLoot - commissionFee));
  const rawProfit = roundCurrency(netSaleProceeds - paidBid);

  // Enforcement only seizes 40% of positive net profit so principal isn't unfairly wiped
  const seizure =
    rawProfit > 0
      ? applyEnforcementSeizureOnEarning(state.debts, rawProfit)
      : { updatedDebts: state.debts, seizedAmount: 0, netGain: rawProfit };

  const xpReward = round.tier === 'vip' ? 95 : round.tier === 'medium' ? 65 : 45;
  const xpRes = applyXpGain(state.xp ?? 0, state.level ?? 1, xpReward);

  const cashAfterTrade = roundCurrency(
    Math.max(0, state.cash - paidBid + netSaleProceeds - seizure.seizedAmount + xpRes.levelUpBonusCash)
  );
  const netProfitAfterSeizure = roundCurrency(rawProfit - seizure.seizedAmount);

  // Energy drop check with 10-minute cooldown guard
  const syncedEnergy = syncEnergyState(
    state.energy ?? MAX_ENERGY,
    state.energyLastUpdatedAt ?? nowMs,
    nowMs
  );
  const energyUnlimited = isUnlimited || ENERGY_LIMIT_DISABLED;
  const lastDropAt = state.stats?.lastAuctionEnergyAt ?? 0;
  const cooldownReady = energyUnlimited || nowMs - lastDropAt >= AUCTION_ENERGY_DROP_COOLDOWN_MS;
  let energyGained = 0;
  let energyCooldownBlocked = false;
  let nextEnergy = energyUnlimited ? MAX_ENERGY : syncedEnergy.energy;
  let nextEnergyUpdatedAt = energyUnlimited ? nowMs : syncedEnergy.energyLastUpdatedAt;
  let nextLastAuctionEnergyAt = lastDropAt;

  if (round.hasEnergyBonus && !energyUnlimited) {
    if (syncedEnergy.energy < MAX_ENERGY && cooldownReady) {
      energyGained = 1;
      nextEnergy = Math.min(MAX_ENERGY, syncedEnergy.energy + 1);
      nextEnergyUpdatedAt = nextEnergy >= MAX_ENERGY ? nowMs : syncedEnergy.energyLastUpdatedAt;
      nextLastAuctionEnergyAt = nowMs;
    } else if (!cooldownReady) {
      energyCooldownBlocked = true;
    }
  }

  let nextDailyTasks = state.dailyTasks ?? [];
  if (netSaleProceeds > 0) {
    nextDailyTasks = advanceDailyTasks(nextDailyTasks, 'COLLECT_CASH', netSaleProceeds);
  }

  const newLog = {
    id: uid('log-auc'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: (netProfitAfterSeizure >= 0 ? 'ITEM' : 'SURPRISE') as EnvelopeOutcomeType,
    title: `Depo İhalesi: ${round.title}`,
    summary:
      seizure.seizedAmount > 0
        ? `${formatGold(paidBid)} teklifle kazanıldı, ${formatGold(netSaleProceeds)} satıştan ${formatGold(seizure.seizedAmount)} icraya kesildi.`
        : netProfitAfterSeizure >= 0
        ? `${formatGold(paidBid)} teklifle alındı, ${formatGold(netSaleProceeds)} net gelir elde edildi (+${formatGold(netProfitAfterSeizure)} kâr).`
        : `${formatGold(paidBid)} teklifle alındı, içerik ${formatGold(netSaleProceeds)} tuttu (${formatGold(netProfitAfterSeizure)} zarar).`,
    amountText:
      netProfitAfterSeizure >= 0
        ? `+${formatGold(netProfitAfterSeizure)}`
        : `${formatGold(netProfitAfterSeizure)}`,
    isPositive: netProfitAfterSeizure >= 0,
  };

  const nextState: GameState = {
    ...state,
    energy: nextEnergy,
    energyLastUpdatedAt: nextEnergyUpdatedAt,
    cash: cashAfterTrade,
    xp: xpRes.xp,
    level: xpRes.level,
    debts: seizure.updatedDebts,
    dailyTasks: nextDailyTasks,
    stats: {
      ...state.stats,
      energy: nextEnergy,
      energyLastUpdatedAt: nextEnergyUpdatedAt,
      totalItemSalesEarned: roundCurrency(
        (state.stats?.totalItemSalesEarned ?? 0) + netSaleProceeds
      ),
      totalSeizedByEnforcement: roundCurrency(
        (state.stats?.totalSeizedByEnforcement ?? 0) + seizure.seizedAmount
      ),
      totalDebtPaid: roundCurrency((state.stats?.totalDebtPaid ?? 0) + seizure.seizedAmount),
      auctionsPlayedToday: nextPlayed,
      auctionsLastDay: state.day,
      auctionsWonTotal: (state.stats?.auctionsWonTotal ?? 0) + 1,
      totalAuctionProfit: roundCurrency(
        (state.stats?.totalAuctionProfit ?? 0) + netProfitAfterSeizure
      ),
      lastAuctionEnergyAt: nextLastAuctionEnergyAt,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };

  return {
    nextState: evaluateMilestoneVictory(nextState),
    didWin: true,
    winningBid: paidBid,
    grossValue: round.grossLootValue,
    commissionFee,
    seizedAmount: seizure.seizedAmount,
    netProfit: netProfitAfterSeizure,
    energyGained,
    xpGained: xpReward,
    energyCooldownBlocked,
  };
}

export function setLivingPropertyTierAction(state: GameState, targetLivingTier: number): GameState {
  const ownedTier = state.propertyTier ?? (state.ownsApartment ? 1 : 0);
  if (ownedTier <= 0) return state;

  const maxResidential = Math.min(RESIDENTIAL_PROPERTY_MAX_TIER, ownedTier);
  const nextLivingTier =
    targetLivingTier <= 0
      ? 0
      : Math.max(1, Math.min(maxResidential, Math.trunc(targetLivingTier)));
  const nextMode: ApartmentMode = nextLivingTier > 0 ? 'live_in' : 'rent_out';
  const curLevel = state.level ?? 1;
  const rentMult = state.rentMultiplier ?? 1;

  const updatedPendingSummary = state.pendingDaySummary
    ? {
        ...state.pendingDaySummary,
        nextDayExpenseAmount: getTotalDailyExpense(
          state.pendingDaySummary.nextDay,
          rentMult,
          curLevel,
          nextMode
        ),
      }
    : null;

  const hasRentHikeInHand =
    nextMode === 'live_in' &&
    state.currentEnvelopes.some((e) => e.outcome.surpriseKind === 'rent_hike');
  const nextEnvelopes = hasRentHikeInHand
    ? generateThreeEnvelopes(
        state.day,
        rentMult,
        state.divorceEvent || state.day >= DIVORCE_SHOCK_DAY ? [] : (state.spouses ?? []),
        state.playerGender ?? 'male',
        curLevel,
        state.lastRentHikeDay ?? 0,
        nextMode,
        state.marketCondition ?? 'NORMAL',
        Boolean(state.divorceEvent) || state.day >= DIVORCE_SHOCK_DAY
      )
    : state.currentEnvelopes;

  return {
    ...state,
    ownsApartment: true,
    propertyTier: ownedTier,
    livingPropertyTier: nextLivingTier,
    apartmentMode: nextMode,
    pendingDaySummary: updatedPendingSummary,
    currentEnvelopes: nextEnvelopes,
    stats: {
      ...state.stats,
      propertyTier: ownedTier,
      livingPropertyTier: nextLivingTier,
      apartmentMode: nextMode,
    },
  };
}

export function respondToVentureOfferAction(
  state: GameState,
  status: Extract<VentureOfferStatus, 'deferred' | 'declined'>
): GameState {
  if (state.venture) return state;
  return {
    ...state,
    ventureOfferStatus: status,
    stats: {
      ...state.stats,
      ventureOfferStatus: status,
    },
  };
}

export function acquireVentureAction(state: GameState, kind: VentureKind): GameState {
  if (state.day < VENTURE_OFFER_UNLOCK_DAY || state.venture) return state;

  const offerPrice = getVentureOfferPrice(state);
  const totalBalance = roundCurrency(state.cash + state.bankBalance);
  if (offerPrice < 1000 || totalBalance < offerPrice) return state;

  // Deduct 90% of liquid balance proportionally so player retains ~10% liquidity
  let cashSpend = Math.min(state.cash, Math.round((state.cash * 0.9) / 100) * 100);
  let bankSpend = Math.min(state.bankBalance, roundCurrency(offerPrice - cashSpend));
  const remainingShortfall = roundCurrency(offerPrice - cashSpend - bankSpend);
  if (remainingShortfall > 0) {
    const extraFromCash = Math.min(roundCurrency(state.cash - cashSpend), remainingShortfall);
    cashSpend = roundCurrency(cashSpend + extraFromCash);
    const extraFromBank = roundCurrency(remainingShortfall - extraFromCash);
    bankSpend = roundCurrency(bankSpend + extraFromBank);
  }

  const nextCash = Math.max(0, roundCurrency(state.cash - cashSpend));
  const nextBank = Math.max(0, roundCurrency(state.bankBalance - bankSpend));
  const meta = VENTURE_CATALOG[kind];

  const newVenture: OwnedVenture = {
    kind,
    name: meta.name,
    acquiredDay: state.day,
    purchasePrice: offerPrice,
    initialDebtCleared: Math.round((offerPrice * 1.45) / 100) * 100,
    reputation: 48,
    upgradeLevel: 1,
    streak: 0,
    winsCount: 0,
    lossesCount: 0,
    totalProfit: 0,
    lastReport: null,
    history: [],
  };

  const newLog = {
    id: uid('log-venture'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: `${meta.name} Satın Alındı`,
    summary: `Bakiyenin %90'ı (${formatGold(offerPrice)}) ödenerek borçlu kurum devralındı. Her gün sonu kâr veya zarar işlenecek.`,
    amountText: `-${formatGold(offerPrice)}`,
    isPositive: true,
  };

  const existingTasks = (state.dailyTasks ?? []).filter(
    (t) => !t.kind.startsWith('VENTURE_')
  );
  const nextDailyTasks = [
    ...existingTasks,
    ...createVentureDailyTasks(state.day, newVenture, state.level ?? 1),
  ];

  return {
    ...state,
    cash: nextCash,
    bankBalance: nextBank,
    venture: newVenture,
    ventureOfferStatus: 'accepted',
    dailyTasks: nextDailyTasks,
    stats: {
      ...state.stats,
      venture: newVenture,
      ventureOfferStatus: 'accepted',
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function upgradeVentureAction(state: GameState): GameState {
  const venture = state.venture;
  if (!venture || venture.upgradeLevel >= VENTURE_MAX_UPGRADE_LEVEL) return state;

  const cost = getVentureUpgradeCost(venture);
  const totalBalance = roundCurrency(state.cash + state.bankBalance);
  if (cost <= 0 || totalBalance < cost) return state;

  const cashSpend = Math.min(state.cash, cost);
  const bankSpend = roundCurrency(cost - cashSpend);
  const nextCash = roundCurrency(state.cash - cashSpend);
  const nextBank = roundCurrency(state.bankBalance - bankSpend);

  const nextLevel = venture.upgradeLevel + 1;
  const nextRep = Math.min(100, venture.reputation + 7);
  const updatedVenture: OwnedVenture = {
    ...venture,
    upgradeLevel: nextLevel,
    reputation: nextRep,
  };

  let nextDailyTasks = advanceDailyTasks(state.dailyTasks ?? [], 'VENTURE_UPGRADE', 1);
  nextDailyTasks = nextDailyTasks.map((t) =>
    t.kind === 'VENTURE_REPUTATION' && !t.claimed
      ? { ...t, progress: Math.min(t.target, Math.max(t.progress, nextRep)) }
      : t
  );

  const newLog = {
    id: uid('log-vup'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: `${venture.name} Yatırımı (Kademe ${nextLevel})`,
    summary: `${formatGold(cost)} yatırımla kapasite ve kârlılık şansı artırıldı (+7 İtibar).`,
    amountText: `-${formatGold(cost)}`,
    isPositive: true,
  };

  return {
    ...state,
    cash: nextCash,
    bankBalance: nextBank,
    venture: updatedVenture,
    dailyTasks: nextDailyTasks,
    stats: {
      ...state.stats,
      venture: updatedVenture,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function acceptMysteryFundAction(state: GameState, ratio = 0.4): GameState {
  if (state.day < MYSTERY_FUND_UNLOCK_DAY) return state;
  if (state.mysteryFund && state.mysteryFund.status !== 'none') return state;

  const totalBalance = roundCurrency(state.cash + state.bankBalance);
  const investAmount = getMysteryFundInvestAmount(totalBalance, ratio);
  if (investAmount < 1000 || totalBalance < investAmount) return state;

  let cashSpend = Math.min(state.cash, Math.round((state.cash * (investAmount / totalBalance)) / 100) * 100);
  let bankSpend = Math.min(state.bankBalance, roundCurrency(investAmount - cashSpend));
  const rem = roundCurrency(investAmount - cashSpend - bankSpend);
  if (rem > 0) {
    const extraCash = Math.min(roundCurrency(state.cash - cashSpend), rem);
    cashSpend = roundCurrency(cashSpend + extraCash);
    bankSpend = roundCurrency(bankSpend + (rem - extraCash));
  }

  const nextCash = Math.max(0, roundCurrency(state.cash - cashSpend));
  const nextBank = Math.max(0, roundCurrency(state.bankBalance - bankSpend));

  const newFund: MysteryFundState = {
    status: 'active',
    offeredDay: state.day,
    acceptedDay: state.day,
    investedAmount: investAmount,
    currentBalance: investAmount,
    totalFakeProfit: 0,
    daysElapsed: 0,
    crashAckPending: false,
    history: [],
  };

  const newLog = {
    id: uid('log-mfund'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: 'Gizemli Özel Fona Katılım',
    summary: `Gizemli yatırımcının özel fonuna ${formatGold(investAmount)} yatırıldı (4 gün vade).`,
    amountText: `-${formatGold(investAmount)}`,
    isPositive: true,
  };

  return {
    ...state,
    cash: nextCash,
    bankBalance: nextBank,
    mysteryFund: newFund,
    stats: {
      ...state.stats,
      mysteryFund: newFund,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function declineMysteryFundAction(state: GameState): GameState {
  if (state.mysteryFund && state.mysteryFund.status !== 'none') return state;

  const declinedFund: MysteryFundState = {
    status: 'declined',
    offeredDay: state.day,
    investedAmount: 0,
    currentBalance: 0,
    totalFakeProfit: 0,
    daysElapsed: 0,
    crashAckPending: false,
    history: [],
  };

  const newLog = {
    id: uid('log-mfund-no'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'SURPRISE' as const,
    title: 'Gizemli Fon Teklifi Reddedildi',
    summary: 'Yüksek kâr vaadi şüpheli bulunarak reddedildi.',
    amountText: '0 Gold',
    isPositive: true,
  };

  return {
    ...state,
    mysteryFund: declinedFund,
    stats: {
      ...state.stats,
      mysteryFund: declinedFund,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function acknowledgeMysteryFundCrashAction(state: GameState): GameState {
  const fund = state.mysteryFund;
  if (!fund || fund.status !== 'crashed') return state;

  const updatedFund: MysteryFundState = {
    ...fund,
    crashAckPending: false,
  };

  const totalLoss = roundCurrency(fund.investedAmount + (fund.crashFeePaid ?? 0));
  const newLog = {
    id: uid('log-mfund-crash'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'DEBT' as const,
    title: 'Gizemli Fon Patladı! (Dolandırıcılık)',
    summary: `Fondaki tüm para buharlaştı! ${formatGold(fund.investedAmount)} ana para ve ${formatGold(
      fund.totalFakeProfit
    )} kâr sıfırlandı.`,
    amountText: `-${formatGold(totalLoss)}`,
    isPositive: false,
  };

  return {
    ...state,
    mysteryFund: updatedFund,
    stats: {
      ...state.stats,
      mysteryFund: updatedFund,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function acknowledgeDivorceAction(state: GameState): GameState {
  const div = state.divorceEvent;
  if (!div || !div.ackPending) return state;

  const updatedDivorce: DivorceEventState = {
    ...div,
    ackPending: false,
  };

  const nextEnvelopes = hasSpouseEnvelope(state.currentEnvelopes)
    ? generateThreeEnvelopes(
        state.day,
        state.rentMultiplier ?? 1,
        [],
        state.playerGender ?? 'male',
        state.level ?? 1,
        state.lastRentHikeDay ?? 0,
        state.apartmentMode,
        state.marketCondition ?? 'NORMAL',
        true
      )
    : state.currentEnvelopes;

  const newLog = {
    id: uid('log-divorce'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'DEBT' as const,
    title: 'Boşanma Davası Mal Paylaşımı',
    summary: `${div.spouseName} tüm nakit ve banka birikiminin %80'ini (${formatGold(div.totalTaken)}) aldı.`,
    amountText: `-${formatGold(div.totalTaken)}`,
    isPositive: false,
  };

  return {
    ...state,
    spouses: [],
    pendingSpouseEvent: null,
    currentEnvelopes: nextEnvelopes,
    divorceEvent: updatedDivorce,
    stats: {
      ...state.stats,
      divorceEvent: updatedDivorce,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function sellCollapsedVentureAction(state: GameState): GameState {
  const venture = state.venture;
  if (!venture || !venture.collapsed) return state;

  const purchasePrice = venture.purchasePrice;
  const salePrice =
    venture.salvagePrice ?? Math.max(1000, Math.round((purchasePrice * 0.2) / 100) * 100);
  const lossAmount = Math.max(0, roundCurrency(purchasePrice - salePrice));

  const summary: CollapsedVentureSummary = {
    name: venture.name,
    kind: venture.kind,
    purchasePrice,
    salePrice,
    lossAmount,
    soldDay: state.day,
  };

  const newLog = {
    id: uid('log-vc-sell'),
    day: state.day,
    envelopeNumber: state.envelopesOpenedToday,
    type: 'DEBT' as const,
    title: `${venture.name} Zararına Satıldı`,
    summary: `Yatırım alamadığı için batan kurum ${formatGold(salePrice)} bedelle elden çıkarıldı (${formatGold(lossAmount)} zarar).`,
    amountText: `+${formatGold(salePrice)} (${formatGold(lossAmount)} zarar)`,
    isPositive: false,
  };

  return {
    ...state,
    cash: roundCurrency(state.cash + salePrice),
    venture: null,
    ventureOfferStatus: 'declined',
    collapsedVentureSummary: summary,
    dailyTasks: (state.dailyTasks ?? []).filter((t) => !t.kind.startsWith('VENTURE_')),
    stats: {
      ...state.stats,
      venture: null,
      ventureOfferStatus: 'declined',
      collapsedVentureSummary: summary,
    },
    recentLogs: [newLog, ...state.recentLogs].slice(0, 30),
  };
}

export function triggerFinalDay55Bankruptcy(state: GameState): GameState {
  const seizedCash = Math.max(0, roundCurrency(state.cash));
  const seizedBank = Math.max(0, roundCurrency(state.bankBalance));
  const seizedTotal = roundCurrency(seizedCash + seizedBank);
  const taxDebtTotal = Math.max(
    350000,
    Math.round((seizedTotal * 1.35 + 300000) / 100) * 100
  );
  const mainTaxDebt = Math.round((taxDebtTotal * 0.68) / 100) * 100;
  const penaltyDebt = Math.max(50000, roundCurrency(taxDebtTotal - mainTaxDebt));

  const finalDebts: DebtItem[] = [
    ...state.debts,
    {
      id: uid('debt-tax-final'),
      title: 'Maliye — Biriken Vergi & Stopaj Borcu',
      amount: mainTaxDebt,
      initialAmount: mainTaxDebt,
      dailyInterestRate: 0.08,
      daysUnpaid: 12,
      totalInterestAccrued: 0,
      totalPaid: 0,
      createdDay: state.day,
      source: 'Vergi Dairesi Haczi',
    },
    {
      id: uid('debt-sgk-final'),
      title: 'SGK & Gecikme Zammı İcra Dosyası',
      amount: penaltyDebt,
      initialAmount: penaltyDebt,
      dailyInterestRate: 0.08,
      daysUnpaid: 12,
      totalInterestAccrued: 0,
      totalPaid: 0,
      createdDay: state.day,
      source: 'Kamu İcra Dairesi',
    },
  ];

  const finalBankruptcy: FinalBankruptcyState = {
    triggeredDay: state.day,
    seizedTotal,
    taxDebtTotal,
  };

  return {
    ...state,
    phase: 'GAME_OVER',
    cash: 0,
    bankBalance: 0,
    creditScore: 0,
    ownsApartment: false,
    propertyTier: 0,
    livingPropertyTier: 0,
    apartmentMode: 'rent_out',
    venture: null,
    debts: finalDebts,
    pendingDaySummary: null,
    pendingSpouseEvent: null,
    finalBankruptcy,
    stats: {
      ...state.stats,
      creditScore: 0,
      propertyTier: 0,
      livingPropertyTier: 0,
      apartmentMode: 'rent_out',
      venture: null,
      finalBankruptcy,
      totalSeizedByEnforcement: roundCurrency(
        (state.stats.totalSeizedByEnforcement ?? 0) + seizedTotal
      ),
      totalDebtIncurred: roundCurrency(
        (state.stats.totalDebtIncurred ?? 0) + taxDebtTotal
      ),
    },
  };
}

export function syncLateGameMilestonesAction(state: GameState): GameState {
  if (state.phase !== 'PLAYING') return state;
  let next = state;

  if (next.day >= DIVORCE_SHOCK_DAY && !next.divorceEvent) {
    const spouseName = next.spouses?.[0]?.name ?? 'Eşin';
    const takenCash = roundCurrency(next.cash * 0.8);
    const takenBank = roundCurrency(next.bankBalance * 0.8);
    const nextCash = Math.max(0, roundCurrency(next.cash - takenCash));
    const nextBank = Math.max(0, roundCurrency(next.bankBalance - takenBank));
    const totalTaken = roundCurrency(takenCash + takenBank);
    const divorceEvent: DivorceEventState = {
      triggeredDay: next.day,
      spouseName,
      takenCash,
      takenBank,
      totalTaken,
      remainingBalance: roundCurrency(nextCash + nextBank),
      ackPending: true,
    };
    next = {
      ...next,
      cash: nextCash,
      bankBalance: nextBank,
      spouses: [],
      pendingSpouseEvent: null,
      divorceEvent,
      stats: {
        ...next.stats,
        divorceEvent,
      },
    };
  }

  if (next.divorceEvent || next.day >= DIVORCE_SHOCK_DAY) {
    const hasSpousesLeft = (next.spouses?.length ?? 0) > 0;
    const hasPendingSpouse = Boolean(next.pendingSpouseEvent);
    const hasSpouseCard = hasSpouseEnvelope(next.currentEnvelopes);
    if (hasSpousesLeft || hasPendingSpouse || hasSpouseCard) {
      next = {
        ...next,
        spouses: [],
        pendingSpouseEvent: null,
        currentEnvelopes: hasSpouseCard
          ? generateThreeEnvelopes(
              next.day,
              next.rentMultiplier ?? 1,
              [],
              next.playerGender ?? 'male',
              next.level ?? 1,
              next.lastRentHikeDay ?? 0,
              next.apartmentMode,
              next.marketCondition ?? 'NORMAL',
              true
            )
          : next.currentEnvelopes,
      };
    }
  }

  if (next.day >= VENTURE_COLLAPSE_DAY && next.venture && !next.venture.collapsed) {
    const salvagePrice = Math.max(
      1000,
      Math.round((next.venture.purchasePrice * 0.2) / 100) * 100
    );
    const collapsedVenture: OwnedVenture = {
      ...next.venture,
      collapsed: true,
      collapsePendingSale: true,
      salvagePrice,
      reputation: 5,
    };
    next = {
      ...next,
      venture: collapsedVenture,
      stats: {
        ...next.stats,
        venture: collapsedVenture,
      },
    };
  }

  if (next.day >= CITY_UNLOCK_DAY && !next.cityDomination?.unlocked) {
    const unlockedCity = createInitialCityState(next.day);
    next = {
      ...next,
      cityDomination: unlockedCity,
      stats: {
        ...next.stats,
        cityDomination: unlockedCity,
      },
    };
  }

  if (
    next.day >= TURKEY_UNLOCK_DAY &&
    !next.turkey?.unlocked &&
    isCityDominationCompleted(next.cityDomination)
  ) {
    const unlockedTurkey = createInitialTurkeyState(next.day);
    next = {
      ...next,
      finalBankruptcy: null,
      turkey: unlockedTurkey,
      stats: {
        ...next.stats,
        finalBankruptcy: null,
        turkey: unlockedTurkey,
      },
    };
  }

  if (next.day >= MAX_GAME_DAY && next.turkey && !next.turkey.day100Completed) {
    const completedTurkey: TurkeyState = {
      ...next.turkey,
      day100Completed: true,
      day100AckPending: true,
    };
    next = {
      ...next,
      turkey: completedTurkey,
      stats: {
        ...next.stats,
        turkey: completedTurkey,
      },
    };
  }

  return next;
}


