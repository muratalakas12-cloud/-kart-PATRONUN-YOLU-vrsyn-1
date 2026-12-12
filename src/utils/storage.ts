import {
  clampCreditScore,
  createDailyTasks,
  createVentureDailyTasks,
  generateThreeEnvelopes,
  getNetWorth,
  getTotalDebt,
  resolveLivingPropertyTier,
  syncEnergyState,
  syncRealtimeBankInterest,
} from '../engine/gameEngine';
import {
  DIVORCE_SHOCK_DAY,
  GameState,
  MAX_ENERGY,
  MarketCondition,
  PROPERTY_MILESTONES,
  TURKEY_BOT_UNLOCK_CITY_COUNT,
  TURKEY_UNLOCK_DAY,
  TurkeyState,
} from '../types/game';
import {
  createInitialTurkeyAssistantBot,
  createInitialTurkeyState,
  syncTurkeyIncomeState,
} from '../engine/turkeyEngine';
import {
  hydrateCityDominationState,
  isCityDominationCompleted,
} from '../engine/cityEngine';
import { roundCurrency } from './format';
import { getAllowedSpouseForGender, inferGenderFromTurkishName } from './playerGender';

const STORAGE_KEY = 'uc_zarf_game_state_v1';

const VALID_MARKET_CONDITIONS: MarketCondition[] = [
  'NORMAL',
  'BOOM',
  'RECESSION',
  'TAX_AUDIT',
  'CRISIS',
];

export function hydrateGameState(rawState: unknown): GameState | null {
  if (typeof rawState !== 'object' || rawState === null) return null;
  const parsed = { ...(rawState as GameState) };

  if (typeof parsed.day !== 'number' || !Array.isArray(parsed.currentEnvelopes)) {
    return null;
  }

  parsed.playerName =
    typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
      ? parsed.playerName.trim().slice(0, 60)
      : 'Oyuncu';
  parsed.playerGender =
    parsed.playerGender === 'male' || parsed.playerGender === 'female'
      ? parsed.playerGender
      : inferGenderFromTurkishName(parsed.playerName);

  if (!parsed.dayStartSnapshot) {
    parsed.dayStartSnapshot = {
      cash: parsed.cash,
      bank: parsed.bankBalance,
      debt: getTotalDebt(parsed.debts ?? []),
      netWorth: getNetWorth(parsed),
    };
  }
  if (!parsed.todayCounts) {
    parsed.todayCounts = { cash: 0, item: 0, debt: 0, surprise: 0 };
  }
  if (typeof parsed.rentMultiplier !== 'number' || parsed.rentMultiplier < 1) {
    parsed.rentMultiplier = 1;
  }
  if (typeof parsed.ownsApartment !== 'boolean') {
    parsed.ownsApartment = false;
  }
  const savedMode = parsed.apartmentMode ?? parsed.stats?.apartmentMode;
  parsed.apartmentMode =
    savedMode === 'live_in' || savedMode === 'rent_out'
      ? savedMode
      : parsed.ownsApartment
      ? 'rent_out'
      : undefined;
  const savedRentHikeDay = parsed.lastRentHikeDay ?? parsed.stats?.lastRentHikeDay;
  parsed.lastRentHikeDay =
    typeof savedRentHikeDay === 'number' && savedRentHikeDay >= 0
      ? Math.trunc(savedRentHikeDay)
      : 0;

  const savedEnergy = parsed.energy ?? parsed.stats?.energy;
  const savedEnergyUpdatedAt = parsed.energyLastUpdatedAt ?? parsed.stats?.energyLastUpdatedAt;
  const syncedEnergy = syncEnergyState(
    typeof savedEnergy === 'number' ? savedEnergy : MAX_ENERGY,
    typeof savedEnergyUpdatedAt === 'number' ? savedEnergyUpdatedAt : Date.now()
  );
  parsed.energy = syncedEnergy.energy;
  parsed.energyLastUpdatedAt = syncedEnergy.energyLastUpdatedAt;

  const savedBankUpdatedAt =
    parsed.bankInterestLastUpdatedAt ?? parsed.stats?.bankInterestLastUpdatedAt;
  const shouldAccrueOfflineBank =
    parsed.phase !== 'TITLE_MENU' && parsed.phase !== 'GAME_OVER' && parsed.phase !== 'VICTORY';
  const nowHydrateMs = Date.now();
  const syncedBank = shouldAccrueOfflineBank
    ? syncRealtimeBankInterest(
        typeof parsed.bankBalance === 'number' ? parsed.bankBalance : 0,
        typeof savedBankUpdatedAt === 'number' ? savedBankUpdatedAt : nowHydrateMs,
        nowHydrateMs
      )
    : {
        bankBalance: roundCurrency(Math.max(0, Number(parsed.bankBalance) || 0)),
        earned: 0,
        bankInterestLastUpdatedAt:
          typeof savedBankUpdatedAt === 'number' ? savedBankUpdatedAt : nowHydrateMs,
      };
  parsed.bankBalance = syncedBank.bankBalance;
  parsed.bankInterestLastUpdatedAt = syncedBank.bankInterestLastUpdatedAt;

  const savedCredit = parsed.creditScore ?? parsed.stats?.creditScore;
  parsed.creditScore =
    typeof savedCredit === 'number' && Number.isFinite(savedCredit)
      ? clampCreditScore(savedCredit)
      : 70;

  const savedMarket = parsed.marketCondition ?? parsed.stats?.marketCondition;
  parsed.marketCondition =
    savedMarket && VALID_MARKET_CONDITIONS.includes(savedMarket) ? savedMarket : 'NORMAL';

  const savedTier = parsed.propertyTier ?? parsed.stats?.propertyTier;
  parsed.propertyTier =
    typeof savedTier === 'number' && Number.isFinite(savedTier)
      ? Math.max(0, Math.min(PROPERTY_MILESTONES.length, Math.trunc(savedTier)))
      : parsed.ownsApartment
      ? 1
      : 0;

  const savedLivingTier = parsed.livingPropertyTier ?? parsed.stats?.livingPropertyTier;
  parsed.livingPropertyTier = resolveLivingPropertyTier(
    parsed.propertyTier,
    typeof savedLivingTier === 'number' ? savedLivingTier : undefined,
    parsed.apartmentMode
  );
  if (parsed.ownsApartment || parsed.propertyTier > 0) {
    parsed.apartmentMode = parsed.livingPropertyTier > 0 ? 'live_in' : 'rent_out';
  }
  if (parsed.phase === 'VICTORY' && parsed.propertyTier >= PROPERTY_MILESTONES.length) {
    parsed.phase = parsed.pendingDaySummary ? 'DAY_SUMMARY' : 'PLAYING';
    parsed.freePlayMode = true;
  }

  const savedVenture = parsed.venture ?? parsed.stats?.venture ?? null;
  parsed.venture =
    savedVenture && typeof savedVenture === 'object' && (savedVenture.kind === 'football' || savedVenture.kind === 'holding')
      ? {
          ...savedVenture,
          history: Array.isArray(savedVenture.history) ? savedVenture.history.slice(0, 10) : [],
        }
      : null;

  const savedOfferStatus = parsed.ventureOfferStatus ?? parsed.stats?.ventureOfferStatus;
  parsed.ventureOfferStatus =
    parsed.venture
      ? 'accepted'
      : savedOfferStatus === 'deferred' || savedOfferStatus === 'declined' || savedOfferStatus === 'accepted'
      ? savedOfferStatus
      : 'none';

  const savedMysteryFund = parsed.mysteryFund ?? parsed.stats?.mysteryFund ?? null;
  parsed.mysteryFund =
    savedMysteryFund &&
    typeof savedMysteryFund === 'object' &&
    (savedMysteryFund.status === 'active' ||
      savedMysteryFund.status === 'crashed' ||
      savedMysteryFund.status === 'declined' ||
      savedMysteryFund.status === 'none')
      ? {
          ...savedMysteryFund,
          history: Array.isArray(savedMysteryFund.history)
            ? savedMysteryFund.history.slice(-10)
            : [],
        }
      : null;

  const savedDivorce = parsed.divorceEvent ?? parsed.stats?.divorceEvent ?? null;
  parsed.divorceEvent =
    savedDivorce && typeof savedDivorce === 'object' ? savedDivorce : null;

  const savedCollapsedVenture =
    parsed.collapsedVentureSummary ?? parsed.stats?.collapsedVentureSummary ?? null;
  parsed.collapsedVentureSummary =
    savedCollapsedVenture && typeof savedCollapsedVenture === 'object'
      ? savedCollapsedVenture
      : null;

  const savedFinalBankruptcy =
    parsed.finalBankruptcy ?? parsed.stats?.finalBankruptcy ?? null;
  parsed.finalBankruptcy =
    savedFinalBankruptcy && typeof savedFinalBankruptcy === 'object'
      ? savedFinalBankruptcy
      : null;

  const savedTurkey = parsed.turkey ?? parsed.stats?.turkey ?? null;
  const rawSavedShock =
    savedTurkey && typeof savedTurkey === 'object' && savedTurkey.activeShock && typeof savedTurkey.activeShock === 'object'
      ? savedTurkey.activeShock
      : null;
  const validSavedShock =
    rawSavedShock && typeof rawSavedShock.endDay === 'number' && parsed.day <= rawSavedShock.endDay
      ? rawSavedShock
      : null;

  let hydratedTurkey: TurkeyState | null =
    savedTurkey && typeof savedTurkey === 'object'
      ? {
          ...createInitialTurkeyState(),
          ...savedTurkey,
          cities: savedTurkey.cities && typeof savedTurkey.cities === 'object' ? savedTurkey.cities : {},
          roads: Array.isArray(savedTurkey.roads) ? savedTurkey.roads : [],
          activeShock: validSavedShock,
          lastShockDay:
            typeof savedTurkey.lastShockDay === 'number' ? savedTurkey.lastShockDay : undefined,
        }
      : null;

  const savedCity = parsed.cityDomination ?? parsed.stats?.cityDomination ?? null;
  const hydratedCity = hydrateCityDominationState(
    savedCity,
    parsed.day,
    Boolean(hydratedTurkey?.unlocked)
  );
  parsed.cityDomination = hydratedCity;

  // Migrate any legacy Day 55+ forced bankruptcy save, or unlock Turkey only if City Domination is completed
  if (parsed.day >= TURKEY_UNLOCK_DAY) {
    const hadLegacyBankruptcy = Boolean(parsed.finalBankruptcy);
    if (parsed.finalBankruptcy) {
      parsed.finalBankruptcy = null;
      if (parsed.phase === 'GAME_OVER') {
        parsed.phase = 'PLAYING';
      }
      if ((Number(parsed.cash) || 0) <= 0 && (Number(parsed.bankBalance) || 0) <= 0) {
        parsed.cash = 50000;
      }
    }
    if (
      (!hydratedTurkey || !hydratedTurkey.unlocked) &&
      (hadLegacyBankruptcy || isCityDominationCompleted(hydratedCity))
    ) {
      hydratedTurkey = createInitialTurkeyState(parsed.day);
    }
  }

  if (hydratedTurkey) {
    const ownedCount = Object.keys(hydratedTurkey.cities ?? {}).length;
    const shouldBeUnlocked = ownedCount >= TURKEY_BOT_UNLOCK_CITY_COUNT;
    const rawBot = hydratedTurkey.assistantBot;
    if (rawBot && typeof rawBot === 'object') {
      hydratedTurkey = {
        ...hydratedTurkey,
        assistantBot: {
          ...createInitialTurkeyAssistantBot(shouldBeUnlocked),
          ...rawBot,
          unlocked: Boolean(rawBot.unlocked || shouldBeUnlocked),
          recentActions: Array.isArray(rawBot.recentActions) ? rawBot.recentActions.slice(0, 15) : [],
        },
      };
    } else {
      hydratedTurkey = {
        ...hydratedTurkey,
        assistantBot: createInitialTurkeyAssistantBot(shouldBeUnlocked),
      };
    }
  }

  if (hydratedTurkey?.unlocked && parsed.phase !== 'TITLE_MENU') {
    const syncedTurkey = syncTurkeyIncomeState(hydratedTurkey, nowHydrateMs, parsed.day);
    hydratedTurkey = syncedTurkey.turkey ?? hydratedTurkey;
  }
  parsed.turkey = hydratedTurkey;

  if (typeof parsed.xp !== 'number' || parsed.xp < 0) {
    parsed.xp = 0;
  }
  if (typeof parsed.level !== 'number' || parsed.level < 1) {
    parsed.level = 1;
  }
  if (!Array.isArray(parsed.dailyTasks) || parsed.dailyTasks.length === 0) {
    const lastReport = parsed.venture?.lastReport;
    const lastProfit =
      lastReport && lastReport.day === parsed.day - 1 ? lastReport.netDelta : undefined;
    parsed.dailyTasks = createDailyTasks(
      parsed.day,
      (parsed.debts ?? []).length > 0,
      parsed.level ?? 1,
      parsed.venture,
      lastProfit
    );
  } else if (
    parsed.venture &&
    !parsed.dailyTasks.some((t) => typeof t?.kind === 'string' && t.kind.startsWith('VENTURE_'))
  ) {
    const lastReport = parsed.venture.lastReport;
    const lastProfit =
      lastReport && lastReport.day === parsed.day - 1 ? lastReport.netDelta : undefined;
    parsed.dailyTasks = [
      ...parsed.dailyTasks,
      ...createVentureDailyTasks(parsed.day, parsed.venture, parsed.level ?? 1, lastProfit),
    ];
  }
  if (typeof parsed.lastGiftClaimedDay !== 'number' || parsed.lastGiftClaimedDay < 0) {
    parsed.lastGiftClaimedDay = 0;
  } else {
    parsed.lastGiftClaimedDay = Math.min(parsed.day, Math.trunc(parsed.lastGiftClaimedDay));
  }
  if (!Array.isArray(parsed.spouses)) {
    parsed.spouses = [];
  } else {
    const allowed = getAllowedSpouseForGender(parsed.playerGender);
    parsed.spouses = parsed.spouses
      .filter((sp) => sp.type === allowed)
      .map((sp) => ({
        ...sp,
        name: sp.type === 'kumarbaz' ? 'Vurdumduymaz Eş' : sp.name,
      }));
  }
  if (parsed.pendingSpouseEvent === undefined) {
    parsed.pendingSpouseEvent = null;
  }
  if (parsed.divorceEvent || parsed.day >= DIVORCE_SHOCK_DAY) {
    parsed.spouses = [];
    parsed.pendingSpouseEvent = null;
    const hasSpouseCard = parsed.currentEnvelopes.some(
      (e) =>
        e?.outcome?.surpriseKind === 'luxury_spouse' ||
        e?.outcome?.surpriseKind === 'gambler_spouse'
    );
    if (hasSpouseCard) {
      parsed.currentEnvelopes = generateThreeEnvelopes(
        parsed.day,
        parsed.rentMultiplier,
        [],
        parsed.playerGender,
        parsed.level,
        parsed.lastRentHikeDay,
        parsed.apartmentMode,
        parsed.marketCondition,
        true
      );
    }
  }
  if (parsed.stats) {
    parsed.stats = {
      ...parsed.stats,
      totalTrafficFinesCount: parsed.stats.totalTrafficFinesCount ?? 0,
      totalTrafficFinesAmount: parsed.stats.totalTrafficFinesAmount ?? 0,
      totalApartmentRentEarned: parsed.stats.totalApartmentRentEarned ?? 0,
      totalSpouseExpensesCount: parsed.stats.totalSpouseExpensesCount ?? 0,
      totalSpouseExpensesAmount: parsed.stats.totalSpouseExpensesAmount ?? 0,
      totalBankInterestEarned: roundCurrency(
        (parsed.stats.totalBankInterestEarned ?? 0) + syncedBank.earned
      ),
      energy: parsed.energy,
      energyLastUpdatedAt: parsed.energyLastUpdatedAt,
      bankInterestLastUpdatedAt: parsed.bankInterestLastUpdatedAt,
      creditScore: parsed.creditScore,
      marketCondition: parsed.marketCondition,
      propertyTier: parsed.propertyTier,
      livingPropertyTier: parsed.livingPropertyTier,
      auctionsPlayedToday: parsed.stats.auctionsPlayedToday ?? 0,
      auctionsLastDay: parsed.stats.auctionsLastDay ?? parsed.day,
      auctionsWonTotal: parsed.stats.auctionsWonTotal ?? 0,
      totalAuctionProfit: parsed.stats.totalAuctionProfit ?? 0,
      lastAuctionEnergyAt: parsed.stats.lastAuctionEnergyAt ?? 0,
      venture: parsed.venture,
      ventureOfferStatus: parsed.ventureOfferStatus,
      mysteryFund: parsed.mysteryFund,
      divorceEvent: parsed.divorceEvent,
      collapsedVentureSummary: parsed.collapsedVentureSummary,
      finalBankruptcy: parsed.finalBankruptcy,
      cityDomination: parsed.cityDomination,
      turkey: parsed.turkey,
      lastGiftClaimedLevel:
        typeof parsed.stats.lastGiftClaimedLevel === 'number' &&
        parsed.stats.lastGiftClaimedLevel >= 1
          ? Math.min(parsed.level ?? 1, Math.trunc(parsed.stats.lastGiftClaimedLevel))
          : Math.max(1, Math.trunc(parsed.level ?? 1)),
      unclaimedQuestArchive: Array.isArray(parsed.stats.unclaimedQuestArchive)
        ? parsed.stats.unclaimedQuestArchive.slice(0, 30)
        : [],
    };
  }
  return parsed;
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return hydrateGameState(parsed);
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
