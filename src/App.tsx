import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BriefcaseBusiness,
  Building2,
  ChevronsRight,
  Cloud,
  Crown,
  Gavel,
  Heart,
  Landmark,
  Music,
  Plus,
  Scale,
  ScrollText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  ApartmentMode,
  CITY_UNLOCK_DAY,
  CityDistrictId,
  DIVORCE_SHOCK_DAY,
  ENVELOPES_PER_DAY,
  GameState,
  MAX_ENERGY,
  MAX_GAME_DAY,
  MYSTERY_FUND_UNLOCK_DAY,
  PROPERTY_MILESTONES,
  PlayerGender,
  StorageAuctionRound,
  TURKEY_UNLOCK_DAY,
  TurkeyBotBudgetRatio,
  TurkeyBotStrategy,
  TurkeyInvestmentType,
  TurkeyTransportMode,
  VENTURE_OFFER_UNLOCK_DAY,
  VentureKind,
} from './types/game';
import {
  acceptMysteryFundAction,
  acknowledgeDivorceAction,
  acknowledgeMysteryFundCrashAction,
  acquireVentureAction,
  claimAllDailyTasksAction,
  claimDailyGiftAction,
  claimDailyTaskAction,
  createInitialGameState,
  dealNextRoundEnvelopes,
  declineMysteryFundAction,
  depositToBankAction,
  dismissSpouseEventAction,
  ENERGY_LIMIT_DISABLED,
  formatCountdownMs,
  generateThreeEnvelopes,
  getApartmentDailyRentIncome,
  getClaimableTasksSummary,
  getDailyDebtInterestTotal,
  getMarketConditionMeta,
  getNetWorth,
  getNextPropertyMilestone,
  getOverallEnforcementStage,
  getPendingGiftsSummary,
  getRealtimeBankInterestPerSecond,
  getTotalDailyExpense,
  getTotalDebt,
  getXpNeededForNextLevel,
  hasUnlimitedLimits,
  openEnvelopeAction,
  payAuctionAppraiserAction,
  payDebtAction,
  resolveLivingPropertyTier,
  resolveStorageAuctionAction,
  respondToVentureOfferAction,
  sellCollapsedVentureAction,
  setLivingPropertyTierAction,
  StorageAuctionResolutionResult,
  syncEnergyState,
  syncLateGameMilestonesAction,
  syncRealtimeBankInterest,
  upgradeVentureAction,
  withdrawFromBankAction,
} from './engine/gameEngine';
import {
  acknowledgeCityLicenseAction,
  acknowledgeCityUnlockAction,
  buyCityShareAction,
  getCityPortfolioSummary,
  resolveCityDuelAction,
} from './engine/cityEngine';
import {
  acknowledgeDay100Action,
  acknowledgeTurkeyBotUnlockAction,
  acknowledgeTurkeyUnlockAction,
  buildCityInvestmentAction,
  buildTurkeyBatchRoutesAction,
  buildTurkeyRoadAction,
  canAffordAnyBotUpgrade,
  collectTurkeyIncomeAction,
  createInitialTurkeyState,
  getTurkeyPortfolioStats,
  hireTurkeyBotAction,
  purchaseTurkeyCityAction,
  runTurkeyBotCycleAction,
  syncTurkeyIncomeState,
  toggleTurkeyBotEnabledAction,
  TurkeyRouteBatchScope,
  updateTurkeyBotConfigAction,
} from './engine/turkeyEngine';
import { getLevelEconomyMultiplier, getLevelTierInfo } from './engine/levelTiers';
import { clearGameState, loadGameState, saveGameState } from './utils/storage';
import { formatGold, roundCurrency } from './utils/format';
import { soundFX } from './utils/sound';
import { useAuth } from './contexts/AuthContext';
import { loadCloudGameSave, saveCloudGameState } from './services/cloudGameService';
import { TitleScreen } from './components/TitleScreen';
import { EnvelopeTable } from './components/EnvelopeTable';
import { BankPanel } from './components/BankPanel';
import { DebtsPanel } from './components/DebtsPanel';
import { ExpensesPanel } from './components/ExpensesPanel';
import { EnforcementPanel } from './components/EnforcementPanel';
import { StatsPanel } from './components/StatsPanel';
import { DaySummaryModal } from './components/DaySummaryModal';
import { EndGameModal } from './components/EndGameModal';
import { ConfettiBurst, ConfettiBurstEvent } from './components/ConfettiBurst';
import { SpouseEventModal } from './components/SpouseEventModal';
import { SpousePortraitArtwork } from './components/OutcomeArtwork';
import { StorageAuctionScreen } from './components/StorageAuctionScreen';
import { CityDominationScreen } from './components/CityDominationScreen';
import { TurkeyMapScreen } from './components/TurkeyMapScreen';
import { VentureOfferModal, VenturePanel } from './components/VentureModal';
import {
  MysteryFundCrashModal,
  MysteryFundOfferModal,
  MysteryFundStatusPanel,
} from './components/MysteryFundModal';
import {
  CityLicenseModal,
  CityUnlockModal,
  Day100CelebrationModal,
  DivorceShockModal,
  TurkeyUnlockModal,
  VentureCollapseSaleModal,
} from './components/LateGameCrisisModals';
import {
  DailyGiftModal,
  DailyTasksModal,
  RecentEventsModal,
  SettingsProfileModal,
  StageOverlayModal,
} from './components/GameModals';
import {
  BalanceScaleIcon,
  BlueBank3DIcon,
  BlueBankIcon,
  CalendarBadge3DIcon,
  CashStack3DIcon,
  CitySkyline3DIcon,
  CozyHouseIcon,
  EnergyBolt3DIcon,
  GiftBox3DIcon,
  GoldCoinsIcon,
  GoldCrownIcon,
  JudgeGavel3DIcon,
  JudgeGavelIcon,
  MegaphoneIcon,
  QuestClipboard3DIcon,
  RedWallet3DIcon,
  RedWalletIcon,
  RedWarning3DIcon,
  RedWarningIcon,
  ScrollReceipt3DIcon,
  ScrollReceiptIcon,
  SettingsGear3DIcon,
  TrophyLaurel3DIcon,
  TurkeyFlag3DIcon,
} from './components/GameIcons';
import luxuryGardenStage from './assets/images/luxury_garden_stage_1796889936626.jpg';
import warehouseAuctionStage from './assets/images/warehouse_auction_stage_1796909731847.jpg';
import cityDominationStage from './assets/images/city_domination_stage_1797068827884.jpg';
import turkeySeaBackdrop from './assets/images/turkey_ocean_backdrop_1796979540628.jpg';
import playerAvatarFallback from './assets/images/player_avatar_1796889936416.jpg';
import playerAvatarFemale from './assets/images/player_avatar_female_1796976461127.jpg';

type ActiveModal =
  | null
  | 'bank'
  | 'debts'
  | 'expenses'
  | 'enforcement'
  | 'stats'
  | 'tasks'
  | 'gift'
  | 'settings'
  | 'profile'
  | 'logs'
  | 'spouse'
  | 'venture'
  | 'mysteryFund';

const BASE_STAGE_H = 540;
const MIN_STAGE_W = 940;
const MAX_STAGE_W = 1220;

function readFallbackSize(): { w: number; h: number } {
  if (typeof window === 'undefined') return { w: 960, h: 540 };
  const vv = window.visualViewport;
  const w = vv?.width || document.documentElement.clientWidth || window.innerWidth;
  const h = vv?.height || document.documentElement.clientHeight || window.innerHeight;
  return {
    w: Math.max(300, Math.round(w)),
    h: Math.max(220, Math.round(h)),
  };
}

function computeStageMetrics(vw: number, vh: number) {
  const safeW = Math.max(300, vw);
  const safeH = Math.max(220, vh);
  const isPortrait = safeH > safeW * 1.08;

  if (isPortrait) {
    const scale = (safeW * 0.94) / MIN_STAGE_W;
    return {
      scale,
      stageW: MIN_STAGE_W,
      stageH: BASE_STAGE_H,
      isPortrait: true,
    };
  }

  const fitW = safeW * 0.94;
  const fitH = safeH * 0.91;
  const scale = Math.min(fitH / BASE_STAGE_H, fitW / MIN_STAGE_W);
  const stageW = Math.min(MAX_STAGE_W, Math.max(MIN_STAGE_W, Math.floor(fitW / scale)));
  return {
    scale,
    stageW,
    stageH: BASE_STAGE_H,
    isPortrait: false,
  };
}

function computeStateSignature(s: GameState): string {
  return JSON.stringify({
    phase: s.phase,
    playerName: s.playerName,
    playerGender: s.playerGender,
    freePlayMode: s.freePlayMode,
    day: s.day,
    envelopesOpenedToday: s.envelopesOpenedToday,
    cash: s.cash,
    bankBalance: Math.floor(s.bankBalance / 25),
    rentMultiplier: s.rentMultiplier,
    lastRentHikeDay: s.lastRentHikeDay ?? 0,
    ownsApartment: s.ownsApartment,
    apartmentMode: s.apartmentMode ?? 'rent_out',
    xp: s.xp ?? 0,
    level: s.level ?? 1,
    lastGiftClaimedDay: s.lastGiftClaimedDay ?? 0,
    claimedTasks: (s.dailyTasks ?? []).filter((t) => t.claimed).length,
    spousesCount: (s.spouses ?? []).length,
    pendingSpouseId: s.pendingSpouseEvent?.id ?? '',
    debtsLen: s.debts.length,
    totalOpened: s.stats.totalEnvelopesOpened,
    auctionsPlayedToday: s.stats.auctionsPlayedToday ?? 0,
    lastOpenedEnvelope: s.lastOpenedEnvelope ? true : false,
    energy: s.energy ?? MAX_ENERGY,
    creditScore: s.creditScore ?? 70,
    marketCondition: s.marketCondition ?? 'NORMAL',
    propertyTier: s.propertyTier ?? 0,
    livingPropertyTier: s.livingPropertyTier ?? 0,
    ventureKey: s.venture
      ? `${s.venture.kind}:${s.venture.upgradeLevel}:${s.venture.totalProfit}:${s.venture.winsCount}:${s.venture.lossesCount}`
      : '',
    ventureOfferStatus: s.ventureOfferStatus ?? 'none',
    mysteryFundKey: s.mysteryFund
      ? `${s.mysteryFund.status}:${s.mysteryFund.daysElapsed}:${s.mysteryFund.currentBalance}:${Boolean(s.mysteryFund.crashAckPending)}`
      : '',
    divorceKey: s.divorceEvent
      ? `${s.divorceEvent.triggeredDay}:${Boolean(s.divorceEvent.ackPending)}`
      : '',
    collapsedVentureDay: s.collapsedVentureSummary?.soldDay ?? 0,
    finalBankruptcyDay: s.finalBankruptcy?.triggeredDay ?? 0,
    cityKey: s.cityDomination
      ? `${s.cityDomination.unlocked}:${s.cityDomination.completed}:${Boolean(
          s.cityDomination.unlockAckPending
        )}:${Boolean(s.cityDomination.licenseAckPending)}:${Math.floor(
          s.cityDomination.totalIncomeCollected ?? 0
        )}:${Object.values(s.cityDomination.districts ?? {})
          .map((d) => `${d.id}:${d.sharesBought}:${d.conquered ? 1 : 0}:${d.duelAttempts}`)
          .join(',')}`
      : '',
    turkeyKey: s.turkey
      ? `${s.turkey.unlocked}:${Object.keys(s.turkey.cities ?? {}).length}:${Object.values(
          s.turkey.cities ?? {}
        ).reduce(
          (sum, c) =>
            sum + Object.values(c.investments ?? {}).reduce((a, b) => a + (Number(b) || 0), 0),
          0
        )}:${(s.turkey.roads ?? []).length}:${Math.floor(
          s.turkey.totalIncomeCollected ?? 0
        )}:${Boolean(s.turkey.unlockAckPending)}:${Boolean(
          s.turkey.day100Completed
        )}:${Boolean(s.turkey.day100AckPending)}:${s.turkey.activeShock?.id ?? ''}:${
          s.turkey.assistantBot
            ? `${s.turkey.assistantBot.unlocked}:${s.turkey.assistantBot.hired}:${s.turkey.assistantBot.enabled}:${s.turkey.assistantBot.budgetRatio}:${s.turkey.assistantBot.strategy}:${Math.floor(s.turkey.assistantBot.budgetReserve ?? 0)}:${s.turkey.assistantBot.totalUpgradesBuilt}:${Math.floor(s.turkey.assistantBot.totalFeesPaid ?? 0)}:${Boolean(s.turkey.assistantBot.unlockAckPending)}`
            : ''
        }`
      : '',
    firstEnvId: s.currentEnvelopes[0]?.id ?? '',
  });
}

export default function App() {
  const { user, authReady } = useAuth();
  const [localSnapshot, setLocalSnapshot] = useState<GameState | null>(() => loadGameState());
  const [cloudSnapshot, setCloudSnapshot] = useState<GameState | null>(null);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudConflictState, setCloudConflictState] = useState<GameState | null>(null);

  const isUnlimitedAccount = hasUnlimitedLimits(user?.email);
  const isEnergyUnlimited = isUnlimitedAccount || ENERGY_LIMIT_DISABLED;
  const isUnlimitedRef = useRef<boolean>(isUnlimitedAccount);
  isUnlimitedRef.current = isUnlimitedAccount;

  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState());
  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [showAuctionArena, setShowAuctionArena] = useState(false);
  const [showCityScreen, setShowCityScreen] = useState(false);
  const [showCityLockedInfo, setShowCityLockedInfo] = useState(false);
  const [showTurkeyScreen, setShowTurkeyScreen] = useState(false);
  const [showTurkeyLockedInfo, setShowTurkeyLockedInfo] = useState(false);
  const [showVentureOffer, setShowVentureOffer] = useState(false);
  const [showMysteryFundOffer, setShowMysteryFundOffer] = useState(false);
  const [lastGiftResult, setLastGiftResult] = useState<{
    rewardCash: number;
    rewardXp: number;
    energyGained?: number;
    label: string;
    dailyClaimed?: number;
    levelsClaimed?: number;
    totalClaimed?: number;
  } | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [muted, setMuted] = useState<boolean>(() => soundFX.isMuted());
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => soundFX.isMusicEnabled());
  const [musicVolume, setMusicVolume] = useState<number>(() => soundFX.getMusicVolume());
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => soundFX.isSfxEnabled());
  const [sfxVolume, setSfxVolume] = useState<number>(() => soundFX.getSfxVolume());
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [confettiBurst, setConfettiBurst] = useState<ConfettiBurstEvent | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => readFallbackSize());

  // Trigger Day 40 Football Club / Holding acquisition offer automatically once Day 40 starts
  useEffect(() => {
    if (
      gameState.phase === 'PLAYING' &&
      gameState.day >= VENTURE_OFFER_UNLOCK_DAY &&
      !gameState.venture &&
      (!gameState.ventureOfferStatus || gameState.ventureOfferStatus === 'none') &&
      !showAuctionArena &&
      !showMysteryFundOffer &&
      !gameState.pendingSpouseEvent &&
      activeModal === null
    ) {
      setShowVentureOffer(true);
    }
  }, [
    gameState.phase,
    gameState.day,
    gameState.venture,
    gameState.ventureOfferStatus,
    showAuctionArena,
    showMysteryFundOffer,
    gameState.pendingSpouseEvent,
    activeModal,
  ]);

  // Trigger Day 46 Mysterious Fund offer automatically once Day 46 starts
  useEffect(() => {
    const fundStatus = gameState.mysteryFund?.status ?? 'none';
    if (
      gameState.phase === 'PLAYING' &&
      gameState.day >= MYSTERY_FUND_UNLOCK_DAY &&
      fundStatus === 'none' &&
      roundCurrency(gameState.cash + gameState.bankBalance) >= 1000 &&
      !showVentureOffer &&
      !showAuctionArena &&
      !gameState.pendingSpouseEvent &&
      activeModal === null
    ) {
      setShowMysteryFundOffer(true);
    }
  }, [
    gameState.phase,
    gameState.day,
    gameState.mysteryFund,
    gameState.cash,
    gameState.bankBalance,
    showVentureOffer,
    showAuctionArena,
    gameState.pendingSpouseEvent,
    activeModal,
  ]);

  // Sync mid/late-game milestones (Day 25 City Domination, Day 53 Divorce, Day 54 Venture Collapse, Day 55 Turkey)
  useEffect(() => {
    if (gameState.phase !== 'PLAYING' || gameState.day < CITY_UNLOCK_DAY) return;
    setGameState((prev) => syncLateGameMilestonesAction(prev));
  }, [gameState.phase, gameState.day]);

  useEffect(() => {
    if (
      activeModal === 'spouse' &&
      (gameState.divorceEvent || gameState.day >= DIVORCE_SHOCK_DAY || (gameState.spouses ?? []).length === 0)
    ) {
      setActiveModal(null);
    }
  }, [activeModal, gameState.divorceEvent, gameState.day, gameState.spouses]);

  // Live 1-second energy timer & per-second bank/city income sync (avoids needless re-renders when idle)
  useEffect(() => {
    if (gameState.phase === 'TITLE_MENU') return;
    const interval = window.setInterval(() => {
      const currentNow = Date.now();
      const cur = gameStateRef.current;
      const needsEnergyTick = !isEnergyUnlimited && (cur.energy ?? MAX_ENERGY) < MAX_ENERGY;
      if (needsEnergyTick) {
        setNowMs(currentNow);
      }

      const shouldAccrueBank = cur.phase === 'PLAYING' && cur.bankBalance > 0;
      const hasOwnedTurkeyCities =
        cur.phase === 'PLAYING' &&
        Boolean(cur.turkey?.unlocked) &&
        Object.keys(cur.turkey?.cities ?? {}).length > 0;

      if (!needsEnergyTick && !shouldAccrueBank && !hasOwnedTurkeyCities) {
        return;
      }

      setGameState((prev) => {
        const syncedEnergyState = needsEnergyTick
          ? syncEnergyState(
              prev.energy ?? MAX_ENERGY,
              prev.energyLastUpdatedAt ?? currentNow,
              currentNow
            )
          : {
              energy: prev.energy ?? MAX_ENERGY,
              energyLastUpdatedAt: prev.energyLastUpdatedAt ?? currentNow,
            };
        const energyChanged = syncedEnergyState.energy !== (prev.energy ?? MAX_ENERGY);

        const canAccrueBank = prev.phase === 'PLAYING' && prev.bankBalance > 0;
        const syncedBankState = canAccrueBank
          ? syncRealtimeBankInterest(
              prev.bankBalance,
              prev.bankInterestLastUpdatedAt ?? currentNow,
              currentNow
            )
          : {
              bankBalance: prev.bankBalance,
              earned: 0,
              bankInterestLastUpdatedAt: prev.bankInterestLastUpdatedAt ?? currentNow,
            };

        const bankChanged = syncedBankState.earned > 0;
        const canAccrueTurkey =
          prev.phase === 'PLAYING' &&
          Boolean(prev.turkey?.unlocked) &&
          Object.keys(prev.turkey?.cities ?? {}).length > 0;
        const syncedTurkey = canAccrueTurkey
          ? syncTurkeyIncomeState(prev.turkey, currentNow, prev.day)
          : { turkey: prev.turkey, accrued: 0 };
        const turkeyChanged = syncedTurkey.turkey !== prev.turkey;
        const botCanUpgradeNow =
          canAccrueTurkey && canAffordAnyBotUpgrade(syncedTurkey.turkey);

        if (!energyChanged && !bankChanged && !turkeyChanged && !botCanUpgradeNow) return prev;

        const nextState: GameState = {
          ...prev,
          energy: syncedEnergyState.energy,
          energyLastUpdatedAt: syncedEnergyState.energyLastUpdatedAt,
          bankBalance: syncedBankState.bankBalance,
          bankInterestLastUpdatedAt: syncedBankState.bankInterestLastUpdatedAt,
          turkey: turkeyChanged ? syncedTurkey.turkey : prev.turkey,
          stats: {
            ...prev.stats,
            energy: syncedEnergyState.energy,
            energyLastUpdatedAt: syncedEnergyState.energyLastUpdatedAt,
            bankInterestLastUpdatedAt: syncedBankState.bankInterestLastUpdatedAt,
            totalBankInterestEarned: roundCurrency(
              (prev.stats.totalBankInterestEarned ?? 0) + syncedBankState.earned
            ),
            ...(turkeyChanged ? { turkey: syncedTurkey.turkey } : {}),
          },
        };

        if (botCanUpgradeNow) {
          return runTurkeyBotCycleAction(nextState, {
            isEndOfDay: false,
            dayForQuota: nextState.day,
          }).nextState;
        }

        return nextState;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [gameState.phase, isEnergyUnlimited]);

  useEffect(() => {
    let orientTimer: number | undefined;
    const measure = () => {
      const vv = window.visualViewport;
      const el = rootRef.current;
      if (vv && vv.width > 0 && vv.height > 0) {
        setViewport({ w: Math.max(300, Math.round(vv.width)), h: Math.max(220, Math.round(vv.height)) });
      } else if (el && el.clientWidth > 0 && el.clientHeight > 0) {
        setViewport({ w: el.clientWidth, h: el.clientHeight });
      } else {
        setViewport(readFallbackSize());
      }
    };
    const handleOrientationChange = () => {
      measure();
      window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(measure, 180);
    };

    measure();
    const ro =
      typeof ResizeObserver !== 'undefined' && rootRef.current
        ? new ResizeObserver(() => measure())
        : null;
    if (ro && rootRef.current) {
      ro.observe(rootRef.current);
    }

    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', handleOrientationChange);
    window.visualViewport?.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(orientTimer);
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', handleOrientationChange);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, [gameState.phase]);

  const cloudSaveExistsRef = useRef<boolean>(false);
  const lastCloudUidRef = useRef<string | null>(null);
  const lastSavedSigRef = useRef<string>('');
  const lastLocalSigRef = useRef<string>('');
  const lastLocalSaveAtRef = useRef<number>(0);
  const phaseRef = useRef(gameState.phase);
  phaseRef.current = gameState.phase;

  // Flush local save when user backgrounds or leaves the page
  useEffect(() => {
    const flushLocal = () => {
      const cur = gameStateRef.current;
      if (cur.phase !== 'TITLE_MENU') {
        saveGameState(cur);
        lastLocalSaveAtRef.current = Date.now();
      }
    };
    const handleVis = () => {
      if (document.visibilityState === 'hidden') flushLocal();
    };
    window.addEventListener('pagehide', flushLocal);
    document.addEventListener('visibilitychange', handleVis);
    return () => {
      window.removeEventListener('pagehide', flushLocal);
      document.removeEventListener('visibilitychange', handleVis);
    };
  }, []);

  // Load cloud save whenever authenticated user changes
  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      lastCloudUidRef.current = null;
      cloudSaveExistsRef.current = false;
      lastSavedSigRef.current = '';
      setCloudSnapshot(null);
      setCloudLoading(false);
      setCloudConflictState(null);
      return;
    }

    if (lastCloudUidRef.current === user.uid) return;
    lastCloudUidRef.current = user.uid;

    let cancelled = false;
    setCloudLoading(true);

    void loadCloudGameSave(user.uid)
      .then(({ state, exists }) => {
        if (cancelled) return;
        cloudSaveExistsRef.current = exists;
        setCloudSnapshot(state);

        if (state && phaseRef.current !== 'TITLE_MENU' && state.stats.totalEnvelopesOpened > 0) {
          setCloudConflictState(state);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Bulut kaydı okuma hatası:', err);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCloudLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Persist locally (throttled for passive ticks, instant on state milestones) & debounced sync to Firestore
  useEffect(() => {
    if (gameState.phase === 'TITLE_MENU') return;

    const sig = computeStateSignature(gameState);
    const now = Date.now();
    const isCriticalMilestone =
      gameState.phase === 'DAY_SUMMARY' ||
      gameState.phase === 'VICTORY' ||
      gameState.phase === 'GAME_OVER';
    const sigChanged = sig !== lastLocalSigRef.current;

    let localFlushTimer: number | undefined;
    if (sigChanged || isCriticalMilestone || now - lastLocalSaveAtRef.current >= 12000) {
      saveGameState(gameState);
      lastLocalSigRef.current = sig;
      lastLocalSaveAtRef.current = now;
    } else {
      localFlushTimer = window.setTimeout(() => {
        saveGameState(gameStateRef.current);
        lastLocalSaveAtRef.current = Date.now();
      }, 12000);
    }

    if (!authReady || !user || cloudConflictState) {
      return () => {
        if (localFlushTimer !== undefined) window.clearTimeout(localFlushTimer);
      };
    }

    if (sig === lastSavedSigRef.current) {
      return () => {
        if (localFlushTimer !== undefined) window.clearTimeout(localFlushTimer);
      };
    }

    const delayMs = isCriticalMilestone ? 150 : 1200;

    const timer = window.setTimeout(() => {
      void saveCloudGameState(user, gameState, cloudSaveExistsRef.current)
        .then((existsNow) => {
          cloudSaveExistsRef.current = existsNow;
          lastSavedSigRef.current = sig;
          setCloudSnapshot(gameState);
        })
        .catch((err) => {
          console.error('Bulut kayıt senkronizasyon hatası:', err);
        });
    }, delayMs);

    return () => {
      if (localFlushTimer !== undefined) window.clearTimeout(localFlushTimer);
      window.clearTimeout(timer);
    };
  }, [gameState, authReady, user, cloudConflictState]);

  const handleStartNewGame = useCallback(
    (customName?: string, customGender?: PlayerGender) => {
      soundFX.playClick();
      clearGameState();
      setLocalSnapshot(null);
      const safeName =
        typeof customName === 'string' && customName.trim().length > 0
          ? customName.trim()
          : gameState.playerName;
      const safeGender: PlayerGender | undefined =
        customGender === 'male' || customGender === 'female'
          ? customGender
          : gameState.playerGender;
      const fresh: GameState = {
        ...createInitialGameState(safeName, safeGender),
        phase: 'PLAYING',
      };
      lastSavedSigRef.current = '';
      setCloudConflictState(null);
      setGameState(fresh);
      setActiveModal(null);
      setShowAuctionArena(false);
      setShowCityScreen(false);
      setShowCityLockedInfo(false);
      setShowTurkeyScreen(false);
      setShowTurkeyLockedInfo(false);
      setShowVentureOffer(false);
      setShowMysteryFundOffer(false);
      setLastGiftResult(null);
      setShowResetConfirm(false);
    },
    [gameState.playerName, gameState.playerGender]
  );

  const effectiveSavedSnapshot = user ? (cloudSnapshot ?? localSnapshot) : localSnapshot;
  const isUsingCloudSave = Boolean(user && cloudSnapshot);

  const handleContinueSaved = useCallback(() => {
    soundFX.playClick();
    if (effectiveSavedSnapshot) {
      const resumedPhase =
        effectiveSavedSnapshot.phase === 'TITLE_MENU' ? 'PLAYING' : effectiveSavedSnapshot.phase;
      const resumed = { ...effectiveSavedSnapshot, phase: resumedPhase };
      lastSavedSigRef.current = computeStateSignature(resumed);
      setGameState(resumed);
      setActiveModal(null);
      setShowAuctionArena(false);
      setShowCityScreen(false);
      setShowCityLockedInfo(false);
      setShowTurkeyScreen(false);
      setShowTurkeyLockedInfo(false);
      setShowVentureOffer(false);
      setShowMysteryFundOffer(false);
      setLastGiftResult(null);
    }
  }, [effectiveSavedSnapshot]);

  const handleLoadCloudConflict = useCallback(() => {
    soundFX.playClick();
    if (cloudConflictState) {
      const resumedPhase =
        cloudConflictState.phase === 'TITLE_MENU' ? 'PLAYING' : cloudConflictState.phase;
      const resumed = { ...cloudConflictState, phase: resumedPhase };
      lastSavedSigRef.current = computeStateSignature(resumed);
      setGameState(resumed);
      saveGameState(resumed);
      setShowAuctionArena(false);
      setShowCityScreen(false);
      setShowCityLockedInfo(false);
      setShowTurkeyScreen(false);
      setShowTurkeyLockedInfo(false);
      setShowVentureOffer(false);
      setShowMysteryFundOffer(false);
      setCloudConflictState(null);
    }
  }, [cloudConflictState]);

  const handleKeepLocalConflict = useCallback(() => {
    soundFX.playClick();
    lastSavedSigRef.current = '';
    setCloudConflictState(null);
  }, []);

  useEffect(() => {
    return soundFX.subscribe(() => {
      setMuted(soundFX.isMuted());
      setMusicEnabled(soundFX.isMusicEnabled());
      setMusicVolume(soundFX.getMusicVolume());
      setSfxEnabled(soundFX.isSfxEnabled());
      setSfxVolume(soundFX.getSfxVolume());
    });
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    soundFX.setMuted(next);
    setMuted(next);
    if (!next) {
      soundFX.playClick();
      if (soundFX.isMusicEnabled()) {
        soundFX.ensureMusicStarted();
      }
    }
  };

  const handleToggleMusic = useCallback(() => {
    if (soundFX.isMuted()) {
      soundFX.setMuted(false);
      soundFX.setMusicEnabled(true);
      soundFX.ensureMusicStarted();
      soundFX.playClick();
      return;
    }
    const next = !soundFX.isMusicEnabled();
    soundFX.setMusicEnabled(next);
    if (next) {
      soundFX.ensureMusicStarted();
      soundFX.playClick();
    }
  }, []);

  const handleChangeMusicVolume = useCallback((volume: number) => {
    soundFX.setMusicVolume(volume);
    if (!soundFX.isMuted() && soundFX.isMusicEnabled()) {
      soundFX.ensureMusicStarted();
    }
  }, []);

  const handleToggleSfx = useCallback(() => {
    if (soundFX.isMuted()) {
      soundFX.setMuted(false);
      soundFX.setSfxEnabled(true);
      soundFX.playClick();
      return;
    }
    const next = !soundFX.isSfxEnabled();
    soundFX.setSfxEnabled(next);
    if (next) {
      soundFX.playClick();
    }
  }, []);

  const handleChangeSfxVolume = useCallback((volume: number) => {
    soundFX.setSfxVolume(volume);
  }, []);

  const handleSelectEnvelope = useCallback((slotIndex: number) => {
    setGameState((prev) => {
      const next = openEnvelopeAction(prev, slotIndex, { unlimited: isUnlimitedRef.current });
      if (next === prev) return prev;

      const outcome = next.lastOpenedEnvelope?.outcome;
      const openedType = outcome?.type;
      const surpriseKind = outcome?.surpriseKind;
      const amount = outcome?.amount ?? 0;
      const econMult = getLevelEconomyMultiplier(prev.level ?? 1);

      if (next.phase === 'VICTORY') {
        soundFX.playVictory();
        setConfettiBurst({ id: `win-${Date.now()}`, intensity: 'mega' });
      } else if (surpriseKind === 'jackpot' || (openedType === 'CASH' && amount >= 3400 * econMult)) {
        soundFX.playJackpotFanfare();
        setConfettiBurst({ id: `mega-${Date.now()}`, intensity: 'mega' });
      } else if (openedType === 'ITEM') {
        if (amount >= 4200 * econMult) {
          soundFX.playJackpotFanfare();
          setConfettiBurst({ id: `item-mega-${Date.now()}`, intensity: 'mega' });
        } else {
          soundFX.playTreasureChime();
          setConfettiBurst({ id: `item-${Date.now()}`, intensity: 'sparkle' });
        }
      } else if (openedType === 'CASH') {
        soundFX.playCashGain();
        if (amount >= 2600 * econMult) {
          setConfettiBurst({ id: `cash-${Date.now()}`, intensity: 'sparkle' });
        }
      } else if (
        openedType === 'DEBT' ||
        surpriseKind === 'penalty' ||
        surpriseKind === 'traffic_fine' ||
        surpriseKind === 'rent_hike' ||
        surpriseKind === 'luxury_spouse' ||
        surpriseKind === 'gambler_spouse' ||
        surpriseKind === 'economic_crisis' ||
        surpriseKind === 'liquidity_freeze' ||
        ((surpriseKind === 'market_shift' || surpriseKind === 'credit_crunch') &&
          !outcome?.isPositiveOutcome)
      ) {
        soundFX.playDebtAlert();
      } else if (openedType === 'SURPRISE') {
        if (
          surpriseKind === 'tax_refund' ||
          surpriseKind === 'crisis_hedge' ||
          ((surpriseKind === 'market_shift' || surpriseKind === 'credit_crunch') &&
            outcome?.isPositiveOutcome)
        ) {
          soundFX.playTreasureChime();
          setConfettiBurst({ id: `strat-${Date.now()}`, intensity: 'sparkle' });
        } else {
          soundFX.playSurprise();
        }
      } else {
        soundFX.playEnvelopeOpen();
      }

      return next;
    });
  }, []);

  const handleNextRound = useCallback(() => {
    setGameState((prev) => {
      const next = dealNextRoundEnvelopes(prev);
      if (next.phase === 'DAY_SUMMARY') {
        soundFX.playDayEnd();
      } else if (next.phase === 'VICTORY') {
        soundFX.playVictory();
        setConfettiBurst({ id: `win-day-${Date.now()}`, intensity: 'mega' });
      } else if (next.phase === 'GAME_OVER' || next.pendingSpouseEvent) {
        soundFX.playDebtAlert();
      } else {
        soundFX.playClick();
      }
      return next;
    });
  }, []);

  const handleDismissSpouseEvent = useCallback(() => {
    setGameState((prev) => {
      const next = dismissSpouseEventAction(prev);
      if (next.phase === 'GAME_OVER') {
        soundFX.playDebtAlert();
      } else {
        soundFX.playClick();
      }
      return next;
    });
  }, []);

  const handleCloseDaySummary = useCallback(() => {
    soundFX.playClick();
    setLastGiftResult(null);
    setGameState((prev) => {
      const resumed: GameState = {
        ...prev,
        phase: 'PLAYING',
        pendingDaySummary: null,
      };
      if (canAffordAnyBotUpgrade(resumed.turkey)) {
        return runTurkeyBotCycleAction(resumed, {
          isEndOfDay: false,
          dayForQuota: resumed.day,
        }).nextState;
      }
      return resumed;
    });
  }, []);

  const handleDeposit = useCallback((amount: number) => {
    soundFX.playCashGain();
    setGameState((prev) => depositToBankAction(prev, amount));
  }, []);

  const handleWithdraw = useCallback((amount: number) => {
    soundFX.playClick();
    setGameState((prev) => withdrawFromBankAction(prev, amount));
  }, []);

  const handlePayDebt = useCallback((debtId: string, amount: number) => {
    soundFX.playCashGain();
    setGameState((prev) => {
      const next = payDebtAction(prev, debtId, amount);
      if (next.phase === 'VICTORY') {
        soundFX.playVictory();
        setConfettiBurst({ id: `win-debt-${Date.now()}`, intensity: 'mega' });
      }
      return next;
    });
  }, []);

  const handleClaimTask = useCallback((taskId: string) => {
    setGameState((prev) => {
      const next = claimDailyTaskAction(prev, taskId);
      if (next === prev) return prev;
      if (next.phase === 'VICTORY') {
        soundFX.playVictory();
        setConfettiBurst({ id: `win-task-${Date.now()}`, intensity: 'mega' });
      } else {
        soundFX.playTreasureChime();
        setConfettiBurst({ id: `task-${Date.now()}`, intensity: 'sparkle' });
      }
      return next;
    });
  }, []);

  const handleClaimAllTasks = useCallback(() => {
    setGameState((prev) => {
      const next = claimAllDailyTasksAction(prev);
      if (next === prev) return prev;
      if (next.phase === 'VICTORY') {
        soundFX.playVictory();
        setConfettiBurst({ id: `win-tasks-${Date.now()}`, intensity: 'mega' });
      } else {
        soundFX.playJackpotFanfare();
        setConfettiBurst({ id: `tasks-${Date.now()}`, intensity: 'mega' });
      }
      return next;
    });
  }, []);

  const handleOpenAuctionArena = useCallback(() => {
    soundFX.playClick();
    setActiveModal(null);
    setShowAuctionArena(true);
  }, []);

  const handleCloseAuctionArena = useCallback(() => {
    setShowAuctionArena(false);
  }, []);

  const handlePayAuctionAppraiser = useCallback((fee: number) => {
    setGameState((prev) => payAuctionAppraiserAction(prev, fee));
  }, []);

  const handleResolveAuction = useCallback(
    (
      round: StorageAuctionRound,
      didWin: boolean,
      winningBid: number
    ): StorageAuctionResolutionResult => {
      const res = resolveStorageAuctionAction(gameStateRef.current, round, didWin, winningBid, {
        unlimited: isUnlimitedRef.current,
      });
      gameStateRef.current = res.nextState;
      setGameState(res.nextState);
      if (res.nextState.phase === 'VICTORY') {
        soundFX.playVictory();
        setConfettiBurst({ id: `win-auc-${Date.now()}`, intensity: 'mega' });
        setShowAuctionArena(false);
      } else if (didWin && res.netProfit >= 1500) {
        setConfettiBurst({ id: `auc-${Date.now()}`, intensity: 'sparkle' });
      }
      return res;
    },
    []
  );

  const handleClaimGift = useCallback(() => {
    setGameState((prev) => {
      const res = claimDailyGiftAction(prev);
      if (res.state === prev) return prev;
      setLastGiftResult({
        rewardCash: res.rewardCash,
        rewardXp: res.rewardXp,
        energyGained: res.energyGained,
        label: res.label,
        dailyClaimed: res.dailyClaimed,
        levelsClaimed: res.levelsClaimed,
        totalClaimed: res.totalClaimed,
      });
      if (res.state.phase === 'VICTORY') {
        soundFX.playVictory();
        setConfettiBurst({ id: `win-gift-${Date.now()}`, intensity: 'mega' });
      } else {
        soundFX.playJackpotFanfare();
        setConfettiBurst({ id: `gift-${Date.now()}`, intensity: 'mega' });
      }
      return res.state;
    });
  }, []);

  const handleContinueFreePlay = useCallback(
    (choice: { apartmentMode: ApartmentMode; livingPropertyTier: number }) => {
      soundFX.playClick();
      setGameState((prev) => {
        const nextLevel = prev.level ?? 1;
        const nextRentMult = prev.rentMultiplier ?? 1;
        const curTier = prev.propertyTier ?? (prev.ownsApartment ? 1 : 1);
        const nextLivingTier = resolveLivingPropertyTier(
          curTier,
          choice.livingPropertyTier,
          choice.apartmentMode
        );
        const effectiveMode: ApartmentMode = nextLivingTier > 0 ? 'live_in' : 'rent_out';
        const updatedPendingSummary = prev.pendingDaySummary
          ? {
              ...prev.pendingDaySummary,
              nextDayExpenseAmount: getTotalDailyExpense(
                prev.pendingDaySummary.nextDay,
                nextRentMult,
                nextLevel,
                effectiveMode
              ),
            }
          : null;
        const hasRentHikeInHand =
          effectiveMode === 'live_in' &&
          prev.currentEnvelopes.some((e) => e.outcome.surpriseKind === 'rent_hike');
        const isDivorced = Boolean(prev.divorceEvent) || prev.day >= DIVORCE_SHOCK_DAY;
        const nextEnvelopes = hasRentHikeInHand
          ? generateThreeEnvelopes(
              prev.day,
              nextRentMult,
              isDivorced ? [] : (prev.spouses ?? []),
              prev.playerGender ?? 'male',
              nextLevel,
              prev.lastRentHikeDay ?? 0,
              effectiveMode,
              prev.marketCondition ?? 'NORMAL',
              isDivorced
            )
          : prev.currentEnvelopes;

        const reachedFinalTier = curTier >= PROPERTY_MILESTONES.length;

        return {
          ...prev,
          ownsApartment: true,
          propertyTier: curTier,
          livingPropertyTier: nextLivingTier,
          apartmentMode: effectiveMode,
          apartmentAwardedDay: prev.apartmentAwardedDay ?? prev.day,
          pendingDaySummary: updatedPendingSummary,
          currentEnvelopes: nextEnvelopes,
          phase: updatedPendingSummary ? 'DAY_SUMMARY' : 'PLAYING',
          freePlayMode: reachedFinalTier,
          stats: {
            ...prev.stats,
            apartmentMode: effectiveMode,
            propertyTier: curTier,
            livingPropertyTier: nextLivingTier,
          },
        };
      });
    },
    []
  );

  const handleSelectLivingProperty = useCallback((livingTier: number) => {
    soundFX.playClick();
    setGameState((prev) => setLivingPropertyTierAction(prev, livingTier));
  }, []);

  const handleAcquireVenture = useCallback((kind: VentureKind) => {
    setGameState((prev) => {
      const next = acquireVentureAction(prev, kind);
      if (next !== prev) {
        soundFX.playVictory();
        setConfettiBurst({ id: `venture-${Date.now()}`, intensity: 'mega' });
      }
      return next;
    });
    setShowVentureOffer(false);
    setActiveModal('venture');
  }, []);

  const handleDeferVentureOffer = useCallback(() => {
    soundFX.playClick();
    setShowVentureOffer(false);
    setGameState((prev) => respondToVentureOfferAction(prev, 'deferred'));
  }, []);

  const handleDeclineVentureOffer = useCallback(() => {
    soundFX.playClick();
    setShowVentureOffer(false);
    setGameState((prev) => respondToVentureOfferAction(prev, 'declined'));
  }, []);

  const handleUpgradeVenture = useCallback(() => {
    setGameState((prev) => {
      const next = upgradeVentureAction(prev);
      if (next !== prev) {
        soundFX.playTreasureChime();
      }
      return next;
    });
  }, []);

  const handleAcceptMysteryFund = useCallback((ratio: number) => {
    setGameState((prev) => {
      const next = acceptMysteryFundAction(prev, ratio);
      if (next !== prev) {
        soundFX.playTreasureChime();
      }
      return next;
    });
    setShowMysteryFundOffer(false);
    setActiveModal('mysteryFund');
  }, []);

  const handleDeclineMysteryFund = useCallback(() => {
    soundFX.playClick();
    setShowMysteryFundOffer(false);
    setGameState((prev) => declineMysteryFundAction(prev));
  }, []);

  const handleAcknowledgeMysteryFundCrash = useCallback(() => {
    soundFX.playDebtAlert();
    setGameState((prev) => acknowledgeMysteryFundCrashAction(prev));
  }, []);

  const handleAcknowledgeDivorce = useCallback(() => {
    soundFX.playDebtAlert();
    setGameState((prev) => acknowledgeDivorceAction(prev));
  }, []);

  const handleSellCollapsedVenture = useCallback(() => {
    soundFX.playCashGain();
    setGameState((prev) => sellCollapsedVentureAction(prev));
  }, []);

  const handleBuyTurkeyCity = useCallback((cityId: string) => {
    setGameState((prev) => {
      const next = purchaseTurkeyCityAction(prev, cityId);
      if (next !== prev) {
        setConfettiBurst({ id: `city-${Date.now()}`, intensity: 'sparkle' });
      }
      return next;
    });
  }, []);

  const handleBuildCityInvestment = useCallback(
    (cityId: string, type: TurkeyInvestmentType) => {
      setGameState((prev) => buildCityInvestmentAction(prev, cityId, type));
    },
    []
  );

  const handleBuildTurkeyRoad = useCallback(
    (fromCityId: string, toCityId: string, mode: TurkeyTransportMode = 'highway') => {
      setGameState((prev) => buildTurkeyRoadAction(prev, fromCityId, toCityId, mode));
    },
    []
  );

  const handleBuildTurkeyBatchRoutes = useCallback(
    (fromCityId: string, mode: TurkeyTransportMode, scope: TurkeyRouteBatchScope) => {
      setGameState((prev) => buildTurkeyBatchRoutesAction(prev, fromCityId, mode, scope));
    },
    []
  );

  const handleCollectTurkeyIncome = useCallback((cityId?: string) => {
    setGameState((prev) => {
      const next = collectTurkeyIncomeAction(prev, cityId);
      if (next !== prev) {
        setConfettiBurst({ id: `tcol-${Date.now()}`, intensity: 'sparkle' });
      }
      return next;
    });
  }, []);

  const handleAcknowledgeTurkeyBotUnlock = useCallback(() => {
    soundFX.playClick();
    setGameState((prev) => acknowledgeTurkeyBotUnlockAction(prev));
  }, []);

  const handleHireTurkeyBot = useCallback(() => {
    setGameState((prev) => {
      const next = hireTurkeyBotAction(prev);
      if (next !== prev) {
        soundFX.playTreasureChime();
        setConfettiBurst({ id: `bot-hire-${Date.now()}`, intensity: 'sparkle' });
      }
      return next;
    });
  }, []);

  const handleToggleTurkeyBot = useCallback(() => {
    soundFX.playClick();
    setGameState((prev) => toggleTurkeyBotEnabledAction(prev));
  }, []);

  const handleUpdateTurkeyBotConfig = useCallback(
    (patch: { budgetRatio?: TurkeyBotBudgetRatio; strategy?: TurkeyBotStrategy }) => {
      soundFX.playClick();
      setGameState((prev) => updateTurkeyBotConfigAction(prev, patch));
    },
    []
  );

  const handleRunTurkeyBotNow = useCallback(() => {
    setGameState((prev) => {
      const res = runTurkeyBotCycleAction(prev, { isEndOfDay: false });
      if (res.report && res.report.upgradesCount > 0) {
        soundFX.playTreasureChime();
        setConfettiBurst({ id: `bot-run-${Date.now()}`, intensity: 'sparkle' });
      } else {
        soundFX.playClick();
      }
      return res.nextState;
    });
  }, []);

  const handleAcknowledgeTurkeyUnlock = useCallback((goToMap: boolean) => {
    soundFX.playClick();
    setGameState((prev) => acknowledgeTurkeyUnlockAction(prev));
    if (goToMap) {
      setShowAuctionArena(false);
      setShowCityScreen(false);
      setShowTurkeyScreen(true);
    }
  }, []);

  const handleAcknowledgeCityUnlock = useCallback((goToMap: boolean) => {
    soundFX.playClick();
    setGameState((prev) => acknowledgeCityUnlockAction(prev));
    if (goToMap) {
      setShowAuctionArena(false);
      setShowTurkeyScreen(false);
      setShowCityScreen(true);
    }
  }, []);

  const handleAcknowledgeCityLicense = useCallback(() => {
    soundFX.playVictory();
    setConfettiBurst({ id: `city-lic-${Date.now()}`, intensity: 'mega' });
    setGameState((prev) => acknowledgeCityLicenseAction(prev));
  }, []);

  const handleBuyCityShare = useCallback((districtId: CityDistrictId) => {
    setGameState((prev) => buyCityShareAction(prev, districtId));
  }, []);

  const handleResolveCityDuel = useCallback((districtId: CityDistrictId, won: boolean) => {
    setGameState((prev) => {
      const next = resolveCityDuelAction(prev, districtId, won, createInitialTurkeyState);
      if (won) {
        setConfettiBurst({ id: `city-win-${Date.now()}`, intensity: 'mega' });
      }
      return next;
    });
  }, []);

  const handleAcknowledgeDay100 = useCallback(() => {
    soundFX.playVictory();
    setConfettiBurst({ id: `d100-${Date.now()}`, intensity: 'mega' });
    setGameState((prev) => acknowledgeDay100Action(prev));
  }, []);

  if (gameState.phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        savedState={effectiveSavedSnapshot}
        cloudLoading={cloudLoading}
        isCloudSave={isUsingCloudSave}
        onStartNew={handleStartNewGame}
        onContinue={handleContinueSaved}
      />
    );
  }

  // Live financial & energy values for HUD & Günlük Bilgiler card
  const playerLevel = gameState.level ?? 1;
  const tierInfo = getLevelTierInfo(playerLevel);
  const totalDebt = getTotalDebt(gameState.debts);
  const netWorth = getNetWorth(gameState);
  const propertyTier = gameState.propertyTier ?? (gameState.ownsApartment ? 1 : 0);
  const nextMilestone = getNextPropertyMilestone(propertyTier);
  const creditScore = gameState.creditScore ?? 70;
  const marketMeta = getMarketConditionMeta(gameState.marketCondition ?? 'NORMAL');
  const syncedEnergy = isEnergyUnlimited
    ? {
        energy: MAX_ENERGY,
        energyLastUpdatedAt: nowMs,
        gained: 0,
        nextRefillInMs: 0,
      }
    : syncEnergyState(
        gameState.energy ?? MAX_ENERGY,
        gameState.energyLastUpdatedAt ?? nowMs,
        nowMs
      );
  const currentMarketCondition = gameState.marketCondition ?? 'NORMAL';
  const cityPortfolio = getCityPortfolioSummary(gameState.cityDomination, currentMarketCondition);
  const cityBankMult = 1 + cityPortfolio.bankInterestBonusPct / 100;
  const effectiveDailyBankRate =
    (currentMarketCondition === 'CRISIS'
      ? gameState.bankInterestRate * 0.5
      : gameState.bankInterestRate) * cityBankMult;
  const dailyBankInterest = roundCurrency(gameState.bankBalance * effectiveDailyBankRate);
  const realtimeBankPerSec = getRealtimeBankInterestPerSecond(gameState.bankBalance);
  const dailyExpenseTotal = getTotalDailyExpense(
    gameState.day,
    gameState.rentMultiplier ?? 1,
    playerLevel,
    gameState.apartmentMode
  );
  const dailyDebtInterest = getDailyDebtInterestTotal(gameState.debts, currentMarketCondition);
  const apartmentDailyRent =
    propertyTier > 0
      ? getApartmentDailyRentIncome(
          gameState.day,
          playerLevel,
          propertyTier,
          gameState.apartmentMode,
          gameState.livingPropertyTier
        )
      : 0;
  const enforcementStage = getOverallEnforcementStage(gameState.debts);

  const playerXp = gameState.xp ?? 0;
  const xpNeeded = getXpNeededForNextLevel(playerLevel);
  const xpPercent = Math.min(100, Math.round((playerXp / xpNeeded) * 100));

  const claimableTasksCount = getClaimableTasksSummary(gameState).totalCount;
  const pendingGifts = getPendingGiftsSummary(gameState);
  const pendingGiftCount = pendingGifts.totalCount;

  const playerName =
    gameState.playerName && gameState.playerName !== 'Oyuncu'
      ? gameState.playerName
      : user?.displayName?.split(' ')[0] ||
        user?.email?.split('@')[0] ||
        gameState.playerName ||
        'Oyuncu';
  const avatarSrc =
    gameState.playerGender === 'female'
      ? playerAvatarFemale
      : user?.photoURL || playerAvatarFallback;
  const activeSpouse =
    gameState.divorceEvent || gameState.day >= DIVORCE_SHOCK_DAY
      ? null
      : (gameState.spouses ?? [])[0] ?? null;
  const showTurkeyDockTab =
    !activeSpouse &&
    (Boolean(gameState.divorceEvent) ||
      gameState.day >= DIVORCE_SHOCK_DAY ||
      Boolean(gameState.turkey?.unlocked));
  const turkeyPortfolio = getTurkeyPortfolioStats(gameState.turkey);
  const isCityViewActive =
    showCityScreen &&
    Boolean(gameState.cityDomination?.unlocked) &&
    gameState.phase === 'PLAYING' &&
    !showAuctionArena &&
    !showTurkeyScreen;
  const isTurkeyViewActive =
    showTurkeyScreen && Boolean(gameState.turkey?.unlocked) && gameState.phase === 'PLAYING' && !showAuctionArena;

  const enforcementStatusLabel =
    enforcementStage === 'ENFORCEMENT'
      ? { text: 'Aktif (%40)', color: 'text-rose-600' }
      : enforcementStage === 'FINAL_NOTICE'
      ? { text: 'Son İhtar', color: 'text-orange-600' }
      : enforcementStage === 'WARNING'
      ? { text: 'Uyarı', color: 'text-amber-600' }
      : { text: 'Yok', color: 'text-emerald-700' };

  const openModal = (modal: Exclude<ActiveModal, null>) => {
    soundFX.playClick();
    setLastGiftResult(null);
    setActiveModal(modal);
  };

  const anyOverlayOpen =
    showAuctionArena ||
    isCityViewActive ||
    showCityLockedInfo ||
    isTurkeyViewActive ||
    showTurkeyLockedInfo ||
    showVentureOffer ||
    showMysteryFundOffer ||
    Boolean(
      gameState.mysteryFund?.status === 'crashed' &&
        gameState.mysteryFund.crashAckPending
    ) ||
    Boolean(gameState.divorceEvent?.ackPending) ||
    Boolean(gameState.venture?.collapsed && gameState.venture.collapsePendingSale) ||
    Boolean(gameState.cityDomination?.unlockAckPending) ||
    Boolean(gameState.cityDomination?.licenseAckPending && !gameState.turkey?.unlockAckPending) ||
    Boolean(gameState.turkey?.unlockAckPending) ||
    Boolean(gameState.turkey?.day100AckPending) ||
    activeModal !== null ||
    gameState.phase !== 'PLAYING' ||
    showResetConfirm ||
    Boolean(gameState.pendingSpouseEvent) ||
    Boolean(cloudConflictState);

  const { scale, stageW, stageH, isPortrait } = computeStageMetrics(viewport.w, viewport.h);
  const scaledW = Math.floor(stageW * scale);
  const scaledH = Math.floor(stageH * scale);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 overflow-hidden select-none flex flex-col items-center justify-center bg-[#091F38]"
    >
      {/* Fullscreen Background (Warehouse Corridor, City Metropolis, Turkey Sea Backdrop, or Luxury Villa) */}
      <img
        src={
          showAuctionArena && gameState.phase === 'PLAYING'
            ? warehouseAuctionStage
            : isTurkeyViewActive
            ? turkeySeaBackdrop
            : isCityViewActive
            ? cityDominationStage
            : luxuryGardenStage
        }
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className={`pointer-events-none fixed inset-0 w-full h-full object-cover ${
          showAuctionArena && gameState.phase === 'PLAYING'
            ? 'object-center brightness-90'
            : isTurkeyViewActive || isCityViewActive
            ? 'object-center'
            : 'object-[56%_center]'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 ${
          showAuctionArena && gameState.phase === 'PLAYING'
            ? 'bg-gradient-to-b from-[#0B1D38]/55 via-[#0F2442]/30 to-[#09172E]/70'
            : isCityViewActive
            ? 'bg-gradient-to-b from-[#051F17]/40 via-transparent to-[#04111F]/65'
            : isTurkeyViewActive
            ? 'bg-gradient-to-b from-sky-900/15 via-transparent to-cyan-950/25'
            : 'bg-gradient-to-b from-sky-950/15 via-transparent to-slate-950/30'
        }`}
      />

      {/* Proportionally Scaled Horizontal Stage (Fits every phone/tablet/desktop screen 1:1) */}
      <div
        className="relative z-10 shrink-0"
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
        }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left flex flex-col justify-between px-3.5 py-2 gap-1.5"
          style={{
            width: `${stageW}px`,
            height: `${stageH}px`,
            transform: `scale(${scale})`,
          }}
        >
          {showAuctionArena && gameState.phase === 'PLAYING' ? (
            <StorageAuctionScreen
              state={gameState}
              energy={syncedEnergy.energy}
              nextEnergyRefillMs={syncedEnergy.nextRefillInMs}
              unlimited={isUnlimitedAccount}
              unlimitedEnergy={isEnergyUnlimited}
              avatarSrc={avatarSrc}
              onBackToTable={handleCloseAuctionArena}
              onPayAppraiser={handlePayAuctionAppraiser}
              onResolveAuction={handleResolveAuction}
            />
          ) : isCityViewActive ? (
            <CityDominationScreen
              state={gameState}
              energy={syncedEnergy.energy}
              unlimitedEnergy={isEnergyUnlimited}
              avatarSrc={avatarSrc}
              onBackToTable={() => setShowCityScreen(false)}
              onOpenBank={() => openModal('bank')}
              onOpenDebts={() => openModal('debts')}
              onBuyShare={handleBuyCityShare}
              onResolveDuel={handleResolveCityDuel}
              onGoToTurkeyMap={() => {
                setShowCityScreen(false);
                setShowTurkeyScreen(true);
              }}
            />
          ) : isTurkeyViewActive ? (
            <TurkeyMapScreen
              state={gameState}
              energy={syncedEnergy.energy}
              nextEnergyRefillMs={syncedEnergy.nextRefillInMs}
              unlimited={isUnlimitedAccount}
              unlimitedEnergy={isEnergyUnlimited}
              avatarSrc={avatarSrc}
              onBackToTable={() => setShowTurkeyScreen(false)}
              onOpenAuctionArena={() => {
                setShowTurkeyScreen(false);
                handleOpenAuctionArena();
              }}
              onOpenBank={() => openModal('bank')}
              onOpenDebts={() => openModal('debts')}
              onOpenExpenses={() => openModal('expenses')}
              onOpenSettings={() => openModal('settings')}
              onOpenProfile={() => openModal('profile')}
              onBuyCity={handleBuyTurkeyCity}
              onBuildInvestment={handleBuildCityInvestment}
              onBuildRoad={handleBuildTurkeyRoad}
              onBuildBatchRoutes={handleBuildTurkeyBatchRoutes}
              onCollectIncome={handleCollectTurkeyIncome}
              onAcknowledgeBotUnlock={handleAcknowledgeTurkeyBotUnlock}
              onHireBot={handleHireTurkeyBot}
              onToggleBot={handleToggleTurkeyBot}
              onUpdateBotConfig={handleUpdateTurkeyBotConfig}
              onRunBotNow={handleRunTurkeyBotNow}
            />
          ) : (
            <>
          {/* 1. TOP HUD BAR */}
          <header className="flex items-center justify-between gap-1 shrink-0 h-[52px] w-full min-w-0">
            {/* Top-Left Player Profile + XP */}
            <button
              type="button"
              onClick={() => openModal('profile')}
              className="group hud-profile-3d relative z-10 flex items-center gap-1.5 pr-2 pl-1 py-0.5 rounded-full cursor-pointer shrink-0"
            >
              <div className="relative shrink-0">
                <img
                  src={avatarSrc}
                  alt={playerName}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full border-2 border-amber-300 object-cover shadow-md group-hover:scale-105 transition-transform"
                />
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 border border-amber-100 flex items-center justify-center shadow">
                  <Crown className="w-2 h-2 text-[#78350F]" />
                </span>
              </div>

              <div className="text-left w-[84px]">
                <div className="flex items-center gap-1">
                  <span className="text-[10.5px] font-bold text-white leading-tight truncate drop-shadow-xs">
                    {playerName}
                  </span>
                  {user && <Cloud className="w-2.5 h-2.5 text-emerald-300 shrink-0" />}
                </div>
                <div className="flex items-center gap-1 text-[8.5px] font-bold text-amber-300 leading-tight">
                  <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300 shrink-0" />
                  <span className="truncate">
                    Sv. {playerLevel} · {tierInfo.title}
                  </span>
                </div>
                <div className="relative mt-0.5 w-full h-2.5 rounded-full bg-[#071122] border border-amber-300/65 shadow-inner overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-500 transition-all duration-300"
                    style={{ width: `${xpPercent}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[7.5px] font-mono-num font-bold text-white drop-shadow">
                    {playerXp} / {xpNeeded}
                  </span>
                </div>
              </div>
            </button>

            {/* Center 5 Financial & Energy 3D Capsules */}
            <div className="flex items-center gap-1 flex-1 justify-center min-w-0">
              {/* Nakit */}
              <div className="group hud-capsule-3d rounded-full px-1.5 py-0.5 flex items-center gap-1 shrink-0">
                <CashStack3DIcon className="w-5 h-5 shrink-0 drop-shadow-[0_2px_2px_rgba(15,23,42,0.22)] group-hover:scale-105 transition-transform" />
                <div className="leading-tight">
                  <div className="text-[10.5px] font-bold font-mono-num text-[#1E1B18] whitespace-nowrap">
                    {formatGold(gameState.cash)}
                  </div>
                  <div className="text-[8px] font-bold text-[#6E624C]">Nakit</div>
                </div>
                <button
                  type="button"
                  onClick={() => openModal('bank')}
                  title="Bankaya Yatır / Çek"
                  className="hud-plus-3d w-4 h-4 rounded-full text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Plus className="w-2.5 h-2.5 drop-shadow-xs" strokeWidth={3.2} />
                </button>
              </div>

              {/* Banka (Saniyelik Canlı Faiz) */}
              <div
                title="Bankadaki paran her saniye otomatik faiz işler."
                className="group hud-capsule-3d rounded-full px-1.5 py-0.5 flex items-center gap-1 shrink-0"
              >
                <BlueBank3DIcon className="w-5 h-5 shrink-0 drop-shadow-[0_2px_2px_rgba(15,23,42,0.22)] group-hover:scale-105 transition-transform" />
                <div className="leading-tight">
                  <div className="text-[10.5px] font-bold font-mono-num text-[#1E1B18] whitespace-nowrap">
                    {formatGold(gameState.bankBalance, true)}
                  </div>
                  <div className="text-[8px] font-bold font-mono-num text-emerald-700 whitespace-nowrap">
                    {realtimeBankPerSec >= 0.01
                      ? `Banka · +${realtimeBankPerSec.toFixed(2).replace('.', ',')}/sn`
                      : realtimeBankPerSec > 0
                      ? 'Banka · Canlı'
                      : 'Banka'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openModal('bank')}
                  title="Banka İşlemleri"
                  className="hud-plus-3d w-4 h-4 rounded-full text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Plus className="w-2.5 h-2.5 drop-shadow-xs" strokeWidth={3.2} />
                </button>
              </div>

              {/* Toplam Borç */}
              <button
                type="button"
                onClick={() => openModal('debts')}
                className="group hud-capsule-3d rounded-full px-2 py-0.5 flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RedWarning3DIcon className="w-5 h-5 shrink-0 drop-shadow-[0_2px_2px_rgba(15,23,42,0.22)] group-hover:scale-108 transition-transform" />
                <div className="leading-tight text-left">
                  <div
                    className={`text-[10.5px] font-bold font-mono-num whitespace-nowrap ${
                      totalDebt > 0 ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {formatGold(totalDebt)}
                  </div>
                  <div className="text-[8px] font-bold text-[#6E624C]">Borç</div>
                </div>
              </button>

              {/* Gün / Zarf */}
              <button
                type="button"
                onClick={() => openModal('expenses')}
                className="group hud-capsule-3d rounded-full px-2 py-0.5 flex items-center gap-1 cursor-pointer shrink-0"
              >
                <CalendarBadge3DIcon className="w-5 h-5 shrink-0 drop-shadow-[0_2px_2px_rgba(15,23,42,0.22)] group-hover:scale-108 transition-transform" />
                <div className="leading-tight text-left">
                  <div className="text-[10.5px] font-bold text-[#1E1B18] whitespace-nowrap">
                    Gün:{' '}
                    <span className="font-mono-num">
                      {gameState.day}
                      {gameState.turkey?.unlocked ? `/${MAX_GAME_DAY}` : ''}
                    </span>
                  </div>
                  <div className="text-[8px] font-bold font-mono-num text-[#5C513D] whitespace-nowrap">
                    {gameState.envelopesOpenedToday}/{ENVELOPES_PER_DAY} Kart
                  </div>
                </div>
              </button>

              {/* Enerji */}
              <div
                title="Kart açmak 1 enerji harcar. Enerji bittiğinde her 30 dakikada +1 otomatik dolar."
                className={`group hud-capsule-3d rounded-full px-2 py-0.5 flex items-center gap-1 shrink-0 ${
                  syncedEnergy.energy <= 0 ? 'ring-2 ring-rose-400' : ''
                }`}
              >
                <EnergyBolt3DIcon
                  mode={
                    isEnergyUnlimited
                      ? 'unlimited'
                      : syncedEnergy.energy <= 0
                      ? 'empty'
                      : 'normal'
                  }
                  className={`w-5 h-5 shrink-0 drop-shadow-[0_2px_2px_rgba(15,23,42,0.22)] ${
                    syncedEnergy.energy <= 0 ? 'animate-pulse' : 'group-hover:scale-105 transition-transform'
                  }`}
                />
                <div className="leading-tight text-left">
                  <div
                    className={`text-[10.5px] font-bold font-mono-num whitespace-nowrap ${
                      isEnergyUnlimited
                        ? 'text-emerald-700'
                        : syncedEnergy.energy <= 0
                        ? 'text-rose-600'
                        : syncedEnergy.energy <= 4
                        ? 'text-amber-700'
                        : 'text-[#1E1B18]'
                    }`}
                  >
                    {isEnergyUnlimited ? 'Sınırsız' : `${syncedEnergy.energy}/${MAX_ENERGY}`}
                  </div>
                  <div className="text-[8px] font-bold font-mono-num text-[#5C513D] whitespace-nowrap">
                    {isEnergyUnlimited
                      ? 'Limit Yok'
                      : syncedEnergy.energy >= MAX_ENERGY
                      ? 'Enerji Dolu'
                      : `+1: ${formatCountdownMs(syncedEnergy.nextRefillInMs)}`}
                  </div>
                </div>
              </div>
            </div>

            {/* Top-Right Music Toggle & Settings Gear */}
            <div className="relative z-10 flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleToggleMusic}
                aria-label={musicEnabled && !muted ? 'Arka Plan Müziğini Kapat' : 'Arka Plan Müziğini Aç'}
                title={musicEnabled && !muted ? 'Müzik Açık (Kapat)' : 'Müzik Kapalı (Aç)'}
                className={`relative hud-capsule-3d w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-transform active:scale-95 ${
                  musicEnabled && !muted ? 'text-amber-700' : 'text-slate-400'
                }`}
              >
                <Music className="w-4 h-4" strokeWidth={2.3} />
                {(!musicEnabled || muted) && (
                  <span className="pointer-events-none absolute w-4.5 h-0.5 bg-rose-500 rotate-45 rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => openModal('settings')}
                aria-label="Oyun Ayarları"
                title="Ayarlar"
                className="group hud-capsule-3d w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0"
              >
                <SettingsGear3DIcon className="w-5.5 h-5.5 drop-shadow-[0_2px_2px_rgba(15,23,42,0.28)] group-hover:rotate-45 transition-transform duration-200" />
              </button>
            </div>
          </header>

          {/* 2. MIDDLE 3-COLUMN STAGE */}
          <main className="flex-1 min-h-0 grid grid-cols-[100px_1fr_242px] gap-3 items-center">
            {/* Left Vertical Action Rail */}
            {(() => {
              const showVentureRailBtn =
                gameState.day >= VENTURE_OFFER_UNLOCK_DAY &&
                (Boolean(gameState.venture) || gameState.ventureOfferStatus !== 'declined');
              const compactRail = showVentureRailBtn;
              const btnPad = compactRail ? 'px-2 py-1.5 gap-0.5' : 'px-2 py-2 gap-1';
              const iconSize = compactRail ? 'w-8 h-8' : 'w-11 h-11';
              const ownedVenture = gameState.venture ?? null;

              return (
                <aside
                  className={`flex flex-col ${
                    compactRail ? 'gap-1.5' : 'gap-2.5'
                  } items-stretch justify-center`}
                >
                  <button
                    type="button"
                    onClick={() => openModal('tasks')}
                    className={`group hud-blue-rail-btn relative rounded-2xl ${btnPad} flex flex-col items-center justify-center text-white cursor-pointer`}
                  >
                    {claimableTasksCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 border-2 border-white text-[10.5px] font-mono-num font-bold text-white flex items-center justify-center shadow z-10">
                        {claimableTasksCount > 99 ? '99+' : claimableTasksCount}
                      </span>
                    )}
                    <QuestClipboard3DIcon
                      className={`${iconSize} drop-shadow-[0_4px_5px_rgba(0,0,0,0.45)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200`}
                    />
                    <span className="text-[10.5px] font-bold font-display leading-tight text-center drop-shadow">
                      Günlük
                      <br />
                      Görevler
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openModal('stats')}
                    className={`group hud-blue-rail-btn rounded-2xl ${btnPad} flex flex-col items-center justify-center text-white cursor-pointer`}
                  >
                    <TrophyLaurel3DIcon
                      className={`${iconSize} drop-shadow-[0_4px_5px_rgba(0,0,0,0.45)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200`}
                    />
                    <span className="text-[10.5px] font-bold font-display leading-tight text-center drop-shadow">
                      Başarı
                      <br />
                      Sırası
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openModal('gift')}
                    className={`group hud-blue-rail-btn relative rounded-2xl ${btnPad} flex flex-col items-center justify-center text-white cursor-pointer`}
                  >
                    {pendingGiftCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-emerald-500 border-2 border-white text-[10.5px] font-mono-num font-bold text-white flex items-center justify-center shadow z-10">
                        {pendingGiftCount > 99 ? '99+' : pendingGiftCount}
                      </span>
                    )}
                    <GiftBox3DIcon
                      className={`${iconSize} drop-shadow-[0_4px_5px_rgba(0,0,0,0.45)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200`}
                    />
                    <span className="text-[10.5px] font-bold font-display leading-tight text-center drop-shadow">
                      Hediye
                    </span>
                  </button>

                  {showVentureRailBtn && (
                    <button
                      type="button"
                      onClick={() =>
                        ownedVenture ? openModal('venture') : setShowVentureOffer(true)
                      }
                      className={`hud-blue-rail-btn relative rounded-2xl ${btnPad} flex flex-col items-center justify-center text-white cursor-pointer border-amber-300`}
                    >
                      {!ownedVenture && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 border-2 border-white animate-pulse shadow" />
                      )}
                      {ownedVenture?.kind === 'football' ? (
                        <Trophy className={`${compactRail ? 'w-6 h-6' : 'w-7 h-7'} text-amber-300`} />
                      ) : ownedVenture?.kind === 'holding' ? (
                        <Building2 className={`${compactRail ? 'w-6 h-6' : 'w-7 h-7'} text-amber-300`} />
                      ) : (
                        <BriefcaseBusiness
                          className={`${compactRail ? 'w-6 h-6' : 'w-7 h-7'} text-amber-300`}
                        />
                      )}
                      <span className="text-[10px] font-bold font-display leading-tight text-center drop-shadow">
                        {ownedVenture
                          ? ownedVenture.kind === 'football'
                            ? 'Kulübüm'
                            : 'Holdingim'
                          : '40. Gün\nFırsatı'}
                      </span>
                    </button>
                  )}
                </aside>
              );
            })()}

            {/* Center Pedestal Stage */}
            <section className="h-full min-h-0 flex items-center justify-center">
              <EnvelopeTable
                state={gameState}
                energy={syncedEnergy.energy}
                nextEnergyRefillMs={syncedEnergy.nextRefillInMs}
                unlimited={isEnergyUnlimited}
                modalOpen={anyOverlayOpen}
                onSelectEnvelope={handleSelectEnvelope}
                onNextRound={handleNextRound}
                onOpenAuctionArena={handleOpenAuctionArena}
              />
            </section>

            {/* Right Günlük Bilgiler Card + Depo Savaşları Shortcut */}
            <aside className="flex flex-col gap-1.5 items-stretch">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleOpenAuctionArena}
                  className="hud-dark-btn-3d px-2.5 py-1 rounded-lg text-[10px] font-bold text-amber-200 whitespace-nowrap inline-flex items-center gap-1 cursor-pointer"
                >
                  <Gavel className="w-3 h-3 text-amber-300 shrink-0" />
                  <span>Gizemli Depo Savaşlarına Git</span>
                </button>
              </div>

              <div className="hud-cream-panel rounded-2xl overflow-hidden text-[#1E1B18]">
                <div className="relative overflow-hidden panel-gold-header-3d px-3 py-1.5 flex items-center justify-between gap-2">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-[1.5px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/80 to-transparent"
                  />
                  {!anyOverlayOpen && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent card-foil-sweep"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <motion.span
                      animate={anyOverlayOpen ? { y: 0 } : { y: [0, -1.5, 0] }}
                      transition={
                        anyOverlayOpen
                          ? { duration: 0.15 }
                          : { type: 'tween', repeat: Infinity, duration: 2.6, ease: 'easeInOut' }
                      }
                      className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#FFFDF7] to-[#FDE68A] border border-amber-700/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_0_#92400E] flex items-center justify-center shrink-0"
                    >
                      <GoldCrownIcon className="w-4 h-4 shrink-0" />
                    </motion.span>
                    <h3 className="text-[13px] font-bold font-display text-[#3B1E08] drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                      Günlük Bilgiler
                    </h3>
                  </span>
                  <span
                    title={marketMeta.description}
                    className={`relative z-10 px-1.5 py-0.5 rounded-md border text-[9.5px] font-bold leading-none shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_1.5px_0_rgba(120,53,15,0.28)] ${marketMeta.badgeClass}`}
                  >
                    {marketMeta.shortLabel}
                  </span>
                </div>

                <div className="p-2 space-y-1 text-[10.5px] modal-body-3d">
                  <div className="panel-row-3d rounded-lg px-2 py-[2.5px] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A4132]">
                      <GoldCoinsIcon className="w-4 h-4 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]" />
                      <span>Günlük Gelir</span>
                    </span>
                    <span className="font-mono-num font-bold text-emerald-700 whitespace-nowrap">
                      {apartmentDailyRent + cityPortfolio.effectiveDailyDividend > 0
                        ? `+${formatGold(apartmentDailyRent + cityPortfolio.effectiveDailyDividend)}`
                        : gameState.ownsApartment && gameState.apartmentMode === 'live_in'
                        ? 'Kira Muaf'
                        : '+0 Gold'}
                    </span>
                  </div>

                  <div className="panel-row-3d rounded-lg px-2 py-[2.5px] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A4132]">
                      <BlueBankIcon className="w-4 h-4 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]" />
                      <span>Günlük Faiz</span>
                    </span>
                    <span className="font-mono-num font-bold text-emerald-700 whitespace-nowrap">
                      +{formatGold(dailyBankInterest)}
                    </span>
                  </div>

                  <div className="panel-row-3d rounded-lg px-2 py-[2.5px] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A4132]">
                      <CozyHouseIcon className="w-4 h-4 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]" />
                      <span>Günlük Gider</span>
                      {gameState.ownsApartment && gameState.apartmentMode === 'live_in' && (
                        <span className="px-1 py-0.5 rounded bg-emerald-100 border border-emerald-300 text-emerald-700 text-[8.5px] font-bold leading-none">
                          Kira Muaf
                        </span>
                      )}
                    </span>
                    <span className="font-mono-num font-bold text-rose-600 whitespace-nowrap">
                      -{formatGold(dailyExpenseTotal)}
                    </span>
                  </div>

                  <div className="panel-row-3d rounded-lg px-2 py-[2.5px] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A4132]">
                      <BalanceScaleIcon className="w-4 h-4 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]" />
                      <span>Borç Faizi</span>
                    </span>
                    <span
                      className={`font-mono-num font-bold whitespace-nowrap ${
                        dailyDebtInterest > 0 ? 'text-rose-600' : 'text-[#857860]'
                      }`}
                    >
                      {dailyDebtInterest > 0 ? `+${formatGold(dailyDebtInterest)}` : '0 Gold'}
                    </span>
                  </div>

                  <div className="panel-row-3d rounded-lg px-2 py-[2.5px] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#4A4132]">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                      <span>Kredi Notu</span>
                    </span>
                    <span
                      className={`font-mono-num font-bold whitespace-nowrap ${
                        creditScore >= 65
                          ? 'text-emerald-700'
                          : creditScore >= 50
                          ? 'text-amber-700'
                          : 'text-rose-600'
                      }`}
                    >
                      {creditScore}/100
                    </span>
                  </div>

                  {nextMilestone && (
                    <div className="bg-gradient-to-b from-[#FFFDF7] to-[#F7E8C3] border border-[#DEC998] rounded-xl px-2 py-1 space-y-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_0_#D4BE8C]">
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span className="font-bold text-[#3B1E08] truncate">
                          Hedef: {nextMilestone.title}
                        </span>
                        <span className="font-mono-num font-bold text-emerald-700 shrink-0">
                          {formatGold(nextMilestone.targetNetWorth)}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E5D7B7] border border-[#CEBC93] shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-all duration-300"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(100, Math.round((netWorth / nextMilestone.targetNetWorth) * 100))
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[9px] font-mono-num text-[#6E624C]">
                        <span>Gün ≥{nextMilestone.minDay}</span>
                        <span>Kredi ≥{nextMilestone.minCredit}</span>
                        <span>Borç: 0</span>
                      </div>
                    </div>
                  )}

                  {gameState.venture && (
                    <button
                      type="button"
                      onClick={() => openModal('venture')}
                      className="panel-row-3d w-full rounded-lg px-2 py-[3px] flex items-center justify-between gap-2 text-[10.5px] hover:brightness-98 cursor-pointer transition-all"
                    >
                      <span className="inline-flex items-center gap-1 font-bold text-[#3B1E08] truncate">
                        {gameState.venture.kind === 'football' ? (
                          <Trophy className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <Building2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        )}
                        <span className="truncate">{gameState.venture.name}</span>
                      </span>
                      <span
                        className={`font-mono-num font-bold whitespace-nowrap ${
                          gameState.venture.lastReport
                            ? gameState.venture.lastReport.netDelta >= 0
                              ? 'text-emerald-700'
                              : 'text-rose-600'
                            : 'text-amber-700'
                        }`}
                      >
                        {gameState.venture.lastReport
                          ? `${gameState.venture.lastReport.netDelta >= 0 ? '+' : ''}${formatGold(
                              gameState.venture.lastReport.netDelta
                            )}`
                          : `Form ${gameState.venture.reputation}/100`}
                      </span>
                    </button>
                  )}

                  {gameState.mysteryFund &&
                    (gameState.mysteryFund.status === 'active' ||
                      gameState.mysteryFund.status === 'crashed') && (
                      <button
                        type="button"
                        onClick={() => openModal('mysteryFund')}
                        className="panel-row-3d w-full rounded-lg px-2 py-[3px] flex items-center justify-between gap-2 text-[10.5px] hover:brightness-98 cursor-pointer transition-all"
                      >
                        <span className="inline-flex items-center gap-1 font-bold text-[#3B1E08] truncate">
                          <TrendingUp
                            className={`w-3.5 h-3.5 shrink-0 ${
                              gameState.mysteryFund.status === 'crashed'
                                ? 'text-rose-600'
                                : 'text-emerald-600'
                            }`}
                          />
                          <span className="truncate">
                            Gizemli Fon ({gameState.mysteryFund.daysElapsed}/4.G)
                          </span>
                        </span>
                        <span
                          className={`font-mono-num font-bold whitespace-nowrap ${
                            gameState.mysteryFund.status === 'crashed'
                              ? 'text-rose-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {gameState.mysteryFund.status === 'crashed'
                            ? 'Battı (0 Gold)'
                            : formatGold(gameState.mysteryFund.currentBalance)}
                        </span>
                      </button>
                    )}

                  <div className="panel-row-3d rounded-lg px-2 py-[3px] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-[#1E1B18]">
                      <JudgeGavelIcon className="w-5 h-5 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]" />
                      <span>İcra Durumu</span>
                    </span>
                    <span className={`text-xs font-bold font-display ${enforcementStatusLabel.color}`}>
                      {enforcementStatusLabel.text}
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </main>

          {/* 3. BOTTOM NAVIGATION DOCK & SON OLAYLAR */}
          <footer className="shrink-0 flex items-end justify-between gap-3 h-[84px]">
            {/* Left-Center 5 Glossy Navigation Cards + Animated Spouse Companion / Turkey Tab */}
            <div className="flex items-end gap-2 shrink-0">
              <nav
                aria-label="Alt Oyun Menüsü"
                className="grid grid-cols-5 gap-2 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => openModal('bank')}
                  className="group hud-dock-card w-[84px] h-[74px] rounded-2xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  <BlueBank3DIcon className="w-10 h-10 shrink-0 drop-shadow-[0_3px_4px_rgba(15,23,42,0.28)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  <span className="text-[11px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
                    Banka
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openModal('debts')}
                  className="group hud-dock-card relative w-[84px] h-[74px] rounded-2xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  {gameState.debts.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-rose-600 border border-white text-white text-[9px] font-mono-num font-bold leading-none shadow z-10">
                      {gameState.debts.length}
                    </span>
                  )}
                  <RedWallet3DIcon className="w-10 h-10 shrink-0 drop-shadow-[0_3px_4px_rgba(15,23,42,0.28)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  <span className="text-[11px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
                    Borçlar
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openModal('expenses')}
                  className="group hud-dock-card w-[84px] h-[74px] rounded-2xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  <ScrollReceipt3DIcon className="w-9 h-9 shrink-0 drop-shadow-[0_3px_4px_rgba(15,23,42,0.28)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  <span className="text-[10px] font-bold font-display text-[#1E1B18] leading-[1.08] text-center">
                    Günlük Giderler
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openModal('enforcement')}
                  className="group hud-dock-card relative w-[84px] h-[74px] rounded-2xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  {(enforcementStage === 'ENFORCEMENT' || enforcementStage === 'FINAL_NOTICE') && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-500 border-2 border-white animate-pulse z-10" />
                  )}
                  <JudgeGavel3DIcon className="w-10 h-10 shrink-0 drop-shadow-[0_3px_4px_rgba(15,23,42,0.28)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  <span className="text-[11px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
                    İcra
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    if (gameState.cityDomination?.unlocked) {
                      setShowCityScreen(true);
                    } else {
                      setShowCityLockedInfo(true);
                    }
                  }}
                  title={
                    gameState.cityDomination?.unlocked
                      ? `Şehir Hakimiyeti (${cityPortfolio.conqueredCount}/6 Bölge)`
                      : `${CITY_UNLOCK_DAY}. Günde Açılır`
                  }
                  className={`group hud-dock-card relative w-[84px] h-[74px] rounded-2xl py-1 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                    gameState.cityDomination?.completed
                      ? 'border-emerald-500'
                      : !gameState.cityDomination?.unlocked
                      ? 'opacity-90'
                      : ''
                  }`}
                >
                  {!gameState.cityDomination?.unlocked ? (
                    <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[#0F2442] border border-amber-300 text-amber-200 text-[8.5px] font-bold leading-none shadow z-10">
                      {CITY_UNLOCK_DAY}.G
                    </span>
                  ) : (
                    <span
                      className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full border border-white text-white text-[9px] font-mono-num font-bold leading-none shadow z-10 ${
                        cityPortfolio.completed ? 'bg-emerald-600' : 'bg-sky-600'
                      }`}
                    >
                      {cityPortfolio.completed
                        ? '6/6✓'
                        : `${cityPortfolio.conqueredCount}/6`}
                    </span>
                  )}
                  <CitySkyline3DIcon className="w-10 h-10 shrink-0 drop-shadow-[0_3px_4px_rgba(15,23,42,0.28)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  <span className="text-[11px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
                    Şehir
                  </span>
                </button>
              </nav>

              <AnimatePresence>
                {activeSpouse ? (
                  <motion.button
                    key={activeSpouse.type}
                    type="button"
                    initial={{ opacity: 0, scale: 0.72, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.75, y: 12 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    onClick={() => openModal('spouse')}
                    title={`${activeSpouse.name} · Toplam harcama: ${formatGold(activeSpouse.totalDrained)}`}
                    className={`relative w-[138px] h-[74px] rounded-2xl px-2 py-1.5 flex items-center gap-1.5 border-2 hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer shrink-0 ${
                      activeSpouse.type === 'kokos'
                        ? 'bg-gradient-to-br from-[#FFF1F2] via-[#FCE7F3] to-[#FDE68A] border-pink-400 shadow-[inset_0_2px_2px_rgba(255,255,255,0.88),0_4px_0_#be185d,0_8px_18px_rgba(15,23,42,0.28)]'
                        : 'bg-gradient-to-br from-[#FEF2F2] via-[#FEE2E2] to-[#FDE68A] border-rose-500 shadow-[inset_0_2px_2px_rgba(255,255,255,0.88),0_4px_0_#b91c1c,0_8px_18px_rgba(15,23,42,0.28)]'
                    }`}
                  >
                    {/* Animated Floating Heart / Sparkle Badge */}
                    <motion.span
                      animate={
                        anyOverlayOpen ? { y: 0, scale: 1 } : { y: [0, -4, 0], scale: [1, 1.15, 1] }
                      }
                      transition={
                        anyOverlayOpen
                          ? { duration: 0.15 }
                          : {
                              type: 'tween',
                              repeat: Infinity,
                              duration: 1.8,
                              ease: 'easeInOut',
                            }
                      }
                      className={`absolute -top-2 -right-1.5 w-5 h-5 rounded-full border border-white flex items-center justify-center shadow ${
                        activeSpouse.type === 'kokos' ? 'bg-pink-500' : 'bg-rose-600'
                      }`}
                    >
                      {activeSpouse.type === 'kokos' ? (
                        <Heart className="w-2.5 h-2.5 text-white fill-white" />
                      ) : (
                        <Sparkles className="w-2.5 h-2.5 text-amber-200" />
                      )}
                    </motion.span>

                    {/* Continuously Animated Character Portrait */}
                    <motion.div
                      animate={
                        anyOverlayOpen
                          ? { y: 0, rotate: 0, scale: 1 }
                          : {
                              y: [0, -2.5, 0],
                              rotate: [-1.2, 1.2, -1.2],
                              scale: [1, 1.03, 1],
                            }
                      }
                      transition={
                        anyOverlayOpen
                          ? { duration: 0.15 }
                          : {
                              type: 'tween',
                              repeat: Infinity,
                              duration: 2.3,
                              ease: 'easeInOut',
                            }
                      }
                      className="shrink-0"
                    >
                      <SpousePortraitArtwork
                        type={activeSpouse.type}
                        itemKind={activeSpouse.lastItemKind}
                        className="w-12 h-12 drop-shadow-sm"
                      />
                    </motion.div>

                    <div className="min-w-0 text-left leading-tight">
                      <div
                        className={`text-[10.5px] font-bold font-display truncate ${
                          activeSpouse.type === 'kokos' ? 'text-pink-900' : 'text-rose-950'
                        }`}
                      >
                        {activeSpouse.name}
                      </div>
                      <div className="text-[10px] font-mono-num font-bold text-rose-600 whitespace-nowrap mt-0.5">
                        -{formatGold(activeSpouse.totalDrained)}
                      </div>
                      <div className="text-[9px] font-semibold text-[#6E624C] mt-0.5">
                        {activeSpouse.eventsCount} harcama
                      </div>
                    </div>
                  </motion.button>
                ) : showTurkeyDockTab ? (
                  <motion.button
                    key="turkey-dock-tab"
                    type="button"
                    initial={{ opacity: 0, scale: 0.78, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.78, y: 12 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    onClick={() => {
                      soundFX.playClick();
                      if (gameState.turkey?.unlocked) {
                        setShowTurkeyScreen(true);
                      } else {
                        setShowTurkeyLockedInfo(true);
                      }
                    }}
                    title={
                      gameState.turkey?.unlocked
                        ? 'Türkiye Şehir Yönetimi Haritasını Aç'
                        : `${TURKEY_UNLOCK_DAY}. Günde Açılır`
                    }
                    className={`group relative w-[96px] h-[74px] rounded-2xl py-1.5 px-1.5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all shrink-0 border-2 ${
                      gameState.turkey?.unlocked
                        ? 'border-pink-300 bg-gradient-to-b from-white via-[#FFF1F2] to-[#FCE7F3] shadow-[0_0_18px_rgba(244,114,182,0.7),0_4px_0_#BE185D] hover:brightness-105'
                        : 'border-amber-300/80 bg-gradient-to-b from-[#FFFDF7] to-[#EFE5CE] opacity-90 shadow-[0_4px_0_#92400E]'
                    }`}
                  >
                    {gameState.turkey?.unlocked && turkeyPortfolio.totalUncollectedIncome >= 1 && (
                      <span className="absolute -top-2 -right-1.5 px-1.5 py-0.5 rounded-full bg-emerald-600 border border-white text-white text-[9px] font-mono-num font-bold leading-none shadow z-10">
                        +{formatGold(turkeyPortfolio.totalUncollectedIncome)}
                      </span>
                    )}
                    {!gameState.turkey?.unlocked && (
                      <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[#0F2442] border border-amber-300 text-amber-200 text-[8.5px] font-bold leading-none shadow z-10">
                        {TURKEY_UNLOCK_DAY}.G
                      </span>
                    )}
                    <TurkeyFlag3DIcon className="w-12 h-8 shrink-0 drop-shadow-[0_3px_4px_rgba(15,23,42,0.28)] group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200" />
                    <span className="text-[11px] font-bold font-display text-[#1E1B18] leading-none whitespace-nowrap">
                      Türkiye
                    </span>
                  </motion.button>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Bottom-Right Son Olaylar Feed */}
            <div className="hud-cream-panel w-[275px] rounded-2xl overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => openModal('logs')}
                className="relative overflow-hidden w-full panel-purple-header-3d text-white px-2.5 py-1 flex items-center justify-between gap-2 hover:brightness-110 cursor-pointer"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-[1.5px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
                />
                {!anyOverlayOpen && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent card-foil-sweep"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5 text-xs font-bold font-display drop-shadow-[0_1.5px_1px_rgba(24,6,52,0.6)]">
                  <motion.span
                    animate={anyOverlayOpen ? { rotate: 0 } : { rotate: [0, -6, 6, 0] }}
                    transition={
                      anyOverlayOpen
                        ? { duration: 0.15 }
                        : { type: 'tween', repeat: Infinity, duration: 3.2, ease: 'easeInOut' }
                    }
                    className="inline-flex items-center justify-center shrink-0"
                  >
                    <MegaphoneIcon className="w-5 h-5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]" />
                  </motion.span>
                  <span>Son Olaylar</span>
                </span>
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047] ${
                      anyOverlayOpen ? '' : 'animate-pulse'
                    }`}
                  />
                  <ChevronsRight className="w-4 h-4 text-amber-200 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" />
                </span>
              </button>

              <div className="px-2 py-1 space-y-[3px] text-[10px] modal-body-3d">
                {gameState.recentLogs.length > 0 ? (
                  gameState.recentLogs.slice(0, 3).map((log) => (
                    <div
                      key={log.id}
                      className="panel-row-3d rounded-md px-1.5 py-[1px] flex items-center justify-between gap-1.5"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        {log.isPositive ? (
                          <GoldCoinsIcon className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <RedWarningIcon className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span
                          className={`font-mono-num font-bold whitespace-nowrap ${
                            log.isPositive ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {log.amountText}
                        </span>
                        <span className="text-[#4A4132] truncate">({log.title})</span>
                      </span>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="panel-row-3d rounded-md px-1.5 py-[1px] flex items-center gap-1.5 text-[#4A4132]">
                      <BlueBankIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono-num font-bold text-emerald-700">
                        +{formatGold(dailyBankInterest)}
                      </span>
                      <span className="truncate">(Banka Faizi)</span>
                    </div>
                    <div className="panel-row-3d rounded-md px-1.5 py-[1px] flex items-center gap-1.5 text-[#4A4132]">
                      <RedWarningIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono-num font-bold text-rose-600">
                        -{formatGold(dailyExpenseTotal)}
                      </span>
                      <span className="truncate">(Günlük Gider)</span>
                    </div>
                    <div className="panel-row-3d rounded-md px-1.5 py-[1px] flex items-center gap-1.5 text-[#5C513D]">
                      <GoldCoinsIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Başlamak için bir kart seç!</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </footer>
            </>
          )}
        </div>
      </div>

      {/* Subtle Portrait Hint on Phones Held Vertically */}
      {isPortrait && (
        <div className="relative z-10 mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F2442]/85 border border-amber-300/70 text-amber-100 text-xs font-semibold shadow-lg">
          <Smartphone className="w-4 h-4 text-amber-300 rotate-90 shrink-0" />
          <span>Tam ekran yatay oyun için telefonunu yan çevir</span>
        </div>
      )}

      {/* Confetti Celebration Canvas Overlay */}
      <ConfettiBurst burst={confettiBurst} />

      {/* Horizontal Feature Modals (Unscaled viewport overlays for crisp touch accessibility) */}
      <AnimatePresence>
        {activeModal === 'bank' && (
          <StageOverlayModal
            title="Banka ve Faiz İşlemleri"
            subtitle="Bankadaki parana her gün sonu %2 bileşik faiz işler"
            icon={<Landmark className="w-4 h-4 text-amber-300" />}
            maxWidthClass="max-w-2xl"
            onClose={() => setActiveModal(null)}
          >
            <BankPanel
              state={gameState}
              onDeposit={handleDeposit}
              onWithdraw={handleWithdraw}
            />
          </StageOverlayModal>
        )}

        {activeModal === 'debts' && (
          <StageOverlayModal
            title="Borç Yönetimi"
            subtitle="11. güne ulaşan borçta icra başlar"
            icon={<Scale className="w-4 h-4 text-amber-300" />}
            maxWidthClass="max-w-3xl"
            onClose={() => setActiveModal(null)}
          >
            <DebtsPanel
              state={gameState}
              onPayDebt={handlePayDebt}
              onGoToBank={() => setActiveModal('bank')}
            />
          </StageOverlayModal>
        )}

        {activeModal === 'expenses' && (
          <StageOverlayModal
            title="Günlük Giderler & Gayrimenkuller"
            subtitle="Gider dağılımı ve sahip olduğun evlerin kira yönetimi"
            icon={<ScrollText className="w-4 h-4 text-amber-300" />}
            maxWidthClass="max-w-3xl"
            onClose={() => setActiveModal(null)}
          >
            <ExpensesPanel
              state={gameState}
              onSelectLivingProperty={handleSelectLivingProperty}
            />
          </StageOverlayModal>
        )}

        {activeModal === 'enforcement' && (
          <StageOverlayModal
            title="İcra Takibi"
            subtitle="Geciken borç aşamaları ve %40 kesinti kuralları"
            icon={<Gavel className="w-4 h-4 text-amber-300" />}
            maxWidthClass="max-w-3xl"
            onClose={() => setActiveModal(null)}
          >
            <EnforcementPanel
              state={gameState}
              onGoToDebts={() => setActiveModal('debts')}
            />
          </StageOverlayModal>
        )}

        {activeModal === 'stats' && (
          <StageOverlayModal
            title="Başarı Sırası & Rozetler"
            subtitle="Canlı İlk 10 sıralaması ve başarı rozetlerin"
            icon={<Trophy className="w-4 h-4 text-amber-300" />}
            maxWidthClass="max-w-3xl"
            onClose={() => setActiveModal(null)}
          >
            <StatsPanel state={gameState} />
          </StageOverlayModal>
        )}

        {activeModal === 'tasks' && (
          <DailyTasksModal
            state={gameState}
            onClaimTask={handleClaimTask}
            onClaimAllTasks={handleClaimAllTasks}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'gift' && (
          <DailyGiftModal
            state={gameState}
            lastGiftResult={lastGiftResult}
            onClaimGift={handleClaimGift}
            onClose={() => {
              setLastGiftResult(null);
              setActiveModal(null);
            }}
          />
        )}

        {(activeModal === 'settings' || activeModal === 'profile') && (
          <SettingsProfileModal
            mode={activeModal}
            state={gameState}
            muted={muted}
            musicEnabled={musicEnabled}
            musicVolume={musicVolume}
            sfxEnabled={sfxEnabled}
            sfxVolume={sfxVolume}
            onToggleMute={handleToggleMute}
            onToggleMusic={handleToggleMusic}
            onChangeMusicVolume={handleChangeMusicVolume}
            onToggleSfx={handleToggleSfx}
            onChangeSfxVolume={handleChangeSfxVolume}
            onRequestReset={() => setShowResetConfirm(true)}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'logs' && (
          <RecentEventsModal
            state={gameState}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal === 'spouse' && activeSpouse && (
          <StageOverlayModal
            title={activeSpouse.name}
            subtitle={
              activeSpouse.type === 'kokos'
                ? 'Her 10 kartta lüks harcama sürprizi çıkarır'
                : 'Her 10 kartta oyun veya keyif masrafı çıkarır'
            }
            icon={<Heart className="w-4 h-4 text-pink-300 fill-pink-300" />}
            maxWidthClass="max-w-md"
            onClose={() => setActiveModal(null)}
          >
            <div className="space-y-3">
              <div
                className={`rounded-2xl p-3 border-2 flex items-center gap-3 ${
                  activeSpouse.type === 'kokos'
                    ? 'bg-gradient-to-b from-white via-pink-50 to-rose-100/90 border-pink-300 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_4px_0_#f472b6,0_8px_16px_rgba(190,24,93,0.14)]'
                    : 'bg-gradient-to-b from-white via-rose-50 to-amber-100/80 border-rose-300 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_4px_0_#fb7185,0_8px_16px_rgba(159,18,57,0.14)]'
                }`}
              >
                <motion.div
                  animate={{ y: [0, -4, 0], rotate: [-2, 2, -2] }}
                  transition={{ type: 'tween', repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                  className="shrink-0"
                >
                  <SpousePortraitArtwork
                    type={activeSpouse.type}
                    itemKind={activeSpouse.lastItemKind}
                    variant="card"
                    className="w-20 h-20 drop-shadow-[0_4px_6px_rgba(0,0,0,0.2)]"
                  />
                </motion.div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-sm font-bold text-[#1E1B18]">
                    {activeSpouse.joinedDay}. Günde Karttan Çıktı
                  </div>
                  <div className="text-xs text-[#4A4132]">
                    Toplam harcama:{' '}
                    <strong className="font-mono-num text-rose-700">
                      -{formatGold(activeSpouse.totalDrained)}
                    </strong>{' '}
                    ({activeSpouse.eventsCount} işlem)
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#4A4132]">Son Harcamaları</div>
                {gameState.recentLogs.filter((l) => l.title.includes(activeSpouse.name) || (activeSpouse.type === 'kokos' && l.title.includes('Kokoş Eş')) || (activeSpouse.type === 'kumarbaz' && (l.title.includes('Vurdumduymaz Eş') || l.title.includes('Kumarbaz Eş')))).length === 0 ? (
                  <p className="modal-card-3d text-xs text-[#6E624C] rounded-xl p-2.5">
                    İlk harcaması yakında sürpriz şekilde görünecek.
                  </p>
                ) : (
                  gameState.recentLogs
                    .filter(
                      (l) =>
                        l.title.includes(activeSpouse.name) ||
                        (activeSpouse.type === 'kokos' && l.title.includes('Kokoş Eş')) ||
                        (activeSpouse.type === 'kumarbaz' &&
                          (l.title.includes('Vurdumduymaz Eş') || l.title.includes('Kumarbaz Eş')))
                    )
                    .slice(0, 5)
                    .map((log) => (
                      <div
                        key={log.id}
                        className="modal-card-3d flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#1E1B18] truncate">{log.title}</div>
                          <div className="text-[10.5px] text-[#5C513D] truncate">{log.summary}</div>
                        </div>
                        <span className="font-mono-num font-bold text-rose-600 px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 whitespace-nowrap shrink-0">
                          {log.amountText}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </StageOverlayModal>
        )}

        {activeModal === 'venture' && gameState.venture && (
          <StageOverlayModal
            title={gameState.venture.name}
            subtitle={
              gameState.venture.kind === 'football'
                ? 'Kulüp bilançosu, maç sonuçları ve tesis yatırımı'
                : 'Holding bilançosu, ihaleler ve Ar-Ge yatırımı'
            }
            icon={
              gameState.venture.kind === 'football' ? (
                <Trophy className="w-4 h-4 text-amber-300" />
              ) : (
                <Building2 className="w-4 h-4 text-amber-300" />
              )
            }
            maxWidthClass="max-w-3xl"
            onClose={() => setActiveModal(null)}
          >
            <VenturePanel
              state={gameState}
              venture={gameState.venture}
              onUpgrade={handleUpgradeVenture}
            />
          </StageOverlayModal>
        )}

        {activeModal === 'mysteryFund' && gameState.mysteryFund && (
          <StageOverlayModal
            title="Gizemli Özel Fon Durumu"
            subtitle={
              gameState.mysteryFund.status === 'crashed'
                ? 'Fon battı — dolandırıcılık bilançosu'
                : 'Günlük kâr birikimi ve 4 günlük vade takibi'
            }
            icon={<TrendingUp className="w-4 h-4 text-amber-300" />}
            maxWidthClass="max-w-xl"
            onClose={() => setActiveModal(null)}
          >
            <MysteryFundStatusPanel fund={gameState.mysteryFund} />
          </StageOverlayModal>
        )}

        {gameState.phase === 'PLAYING' && gameState.pendingSpouseEvent && (
          <SpouseEventModal
            event={gameState.pendingSpouseEvent}
            onDismiss={handleDismissSpouseEvent}
          />
        )}
      </AnimatePresence>

      {/* Day Summary Overlay Modal */}
      {gameState.phase === 'DAY_SUMMARY' && gameState.pendingDaySummary && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 [@media(max-height:480px)]:p-1.5 bg-[#04111F]/82"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="w-full max-w-2xl rounded-3xl"
          >
            <DaySummaryModal
              report={gameState.pendingDaySummary}
              onContinue={handleCloseDaySummary}
            />
          </motion.div>
        </div>
      )}

      {/* Day 40 Venture Acquisition Modal */}
      {showVentureOffer && gameState.phase === 'PLAYING' && !gameState.venture && (
        <VentureOfferModal
          state={gameState}
          onAcquire={handleAcquireVenture}
          onDefer={handleDeferVentureOffer}
          onDecline={handleDeclineVentureOffer}
        />
      )}

      {/* Day 46 Mystery Fund Scam Offer Modal */}
      {showMysteryFundOffer &&
        gameState.phase === 'PLAYING' &&
        (!gameState.mysteryFund || gameState.mysteryFund.status === 'none') && (
          <MysteryFundOfferModal
            state={gameState}
            onAccept={handleAcceptMysteryFund}
            onDecline={handleDeclineMysteryFund}
          />
        )}

      {/* Day 4 Mystery Fund Breaking News Crash Modal */}
      {gameState.phase === 'PLAYING' &&
        gameState.mysteryFund?.status === 'crashed' &&
        gameState.mysteryFund.crashAckPending && (
          <MysteryFundCrashModal
            fund={gameState.mysteryFund}
            onAcknowledge={handleAcknowledgeMysteryFundCrash}
          />
        )}

      {/* Day 53 Divorce Lawsuit 80% Split Modal */}
      {gameState.phase === 'PLAYING' && gameState.divorceEvent?.ackPending && (
        <DivorceShockModal
          divorce={gameState.divorceEvent}
          onAcknowledge={handleAcknowledgeDivorce}
        />
      )}

      {/* Day 54 Collapsed Venture Forced Loss-Sale Modal */}
      {gameState.phase === 'PLAYING' &&
        !gameState.divorceEvent?.ackPending &&
        gameState.venture?.collapsed &&
        gameState.venture.collapsePendingSale && (
          <VentureCollapseSaleModal
            day={gameState.day}
            venture={gameState.venture}
            onSellAtLoss={handleSellCollapsedVenture}
          />
        )}

      {/* Day 25 City Domination Unlock Modal */}
      {gameState.phase === 'PLAYING' &&
        !gameState.divorceEvent?.ackPending &&
        !(gameState.venture?.collapsed && gameState.venture.collapsePendingSale) &&
        gameState.cityDomination?.unlocked &&
        gameState.cityDomination.unlockAckPending && (
          <CityUnlockModal
            day={gameState.day}
            onGoToCityMap={() => handleAcknowledgeCityUnlock(true)}
            onContinue={() => handleAcknowledgeCityUnlock(false)}
          />
        )}

      {/* Day 55 Turkey City Management Unlock Modal */}
      {gameState.phase === 'PLAYING' &&
        !gameState.divorceEvent?.ackPending &&
        !(gameState.venture?.collapsed && gameState.venture.collapsePendingSale) &&
        gameState.turkey?.unlocked &&
        gameState.turkey.unlockAckPending && (
          <TurkeyUnlockModal
            day={gameState.day}
            onGoToTurkeyMap={() => handleAcknowledgeTurkeyUnlock(true)}
            onContinue={() => handleAcknowledgeTurkeyUnlock(false)}
          />
        )}

      {/* 6/6 City License Celebration Modal (when unlocked prior to Day 55 Turkey) */}
      {gameState.phase === 'PLAYING' &&
        !gameState.turkey?.unlockAckPending &&
        gameState.cityDomination?.completed &&
        gameState.cityDomination.licenseAckPending && (
          <CityLicenseModal
            day={gameState.day}
            dailyDividend={cityPortfolio.effectiveDailyDividend}
            onAcknowledge={handleAcknowledgeCityLicense}
          />
        )}

      {/* Day 100 Grand Milestone Celebration Modal */}
      {gameState.phase === 'PLAYING' &&
        !gameState.turkey?.unlockAckPending &&
        gameState.turkey?.day100AckPending && (
          <Day100CelebrationModal
            ownedCitiesCount={turkeyPortfolio.ownedCount}
            totalCityIncomeCollected={gameState.turkey.totalIncomeCollected}
            netWorth={netWorth}
            onAcknowledge={handleAcknowledgeDay100}
          />
        )}

      {/* Locked Hint Modal if City Clicked Before Day 25 */}
      {showCityLockedInfo && (
        <StageOverlayModal
          title="Şehir Hakimiyeti"
          subtitle={`${CITY_UNLOCK_DAY}. Günde Açılacak Yeni Bölüm`}
          icon={<Building2 className="w-4 h-4 text-amber-300" />}
          maxWidthClass="max-w-md"
          onClose={() => setShowCityLockedInfo(false)}
        >
          <div className="space-y-3 text-xs sm:text-sm text-[#4A4132]">
            <p>
              <strong className="text-[#1E1B18]">{CITY_UNLOCK_DAY}. güne</strong> ulaştığında
              kendi metropolündeki 6 bölgeye hakim olma mücadelesi başlayacak.
            </p>
            <div className="rounded-xl bg-[#FAF4E4] border border-[#E5DAC1] p-2.5 text-xs space-y-1">
              <div>
                • Her bölgede giriş şartını sağla, 3 hisse topla ve rakip patronu{' '}
                <strong>3 Kart Düellosu</strong>nda yen.
              </div>
              <div>
                • 6 bölgenin tamamını fetheden patronlar{' '}
                <strong>{TURKEY_UNLOCK_DAY}. günde Türkiye Haritası</strong>na geçmeye hak kazanır!
              </div>
            </div>
          </div>
        </StageOverlayModal>
      )}

      {/* Locked Hint Modal if Turkey Clicked Before Day 55 or Before 6/6 City Domination */}
      {showTurkeyLockedInfo && (
        <StageOverlayModal
          title="Türkiye Şehir Yönetimi"
          subtitle={`${TURKEY_UNLOCK_DAY}. Gün + Şehir Hakimiyeti (6/6) Şartı`}
          icon={<Sparkles className="w-4 h-4 text-amber-300" />}
          maxWidthClass="max-w-md"
          onClose={() => setShowTurkeyLockedInfo(false)}
        >
          <div className="space-y-3 text-xs sm:text-sm text-[#4A4132]">
            <p>
              81 ilin yer aldığı Türkiye haritasının kilidini açmak için iki şartı tamamlamalısın:
            </p>
            <div className="rounded-xl bg-[#FAF4E4] border border-[#E5DAC1] p-2.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span>1. Gün İlerlemesi ({TURKEY_UNLOCK_DAY}. Gün)</span>
                <strong
                  className={
                    gameState.day >= TURKEY_UNLOCK_DAY ? 'text-emerald-700' : 'text-amber-800'
                  }
                >
                  {gameState.day >= TURKEY_UNLOCK_DAY
                    ? 'Tamamlandı ✓'
                    : `${gameState.day}/${TURKEY_UNLOCK_DAY}`}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span>2. Şehir Hakimiyeti (6 Bölge Fethi)</span>
                <strong
                  className={cityPortfolio.completed ? 'text-emerald-700' : 'text-rose-700'}
                >
                  {cityPortfolio.completed
                    ? '6/6 Tamam ✓'
                    : `${cityPortfolio.conqueredCount}/6 Bölge`}
                </strong>
              </div>
            </div>
            {gameState.cityDomination?.unlocked && !cityPortfolio.completed && (
              <button
                type="button"
                onClick={() => {
                  setShowTurkeyLockedInfo(false);
                  setShowCityScreen(true);
                }}
                className="hud-gold-cta w-full min-h-[42px] px-4 py-2 rounded-xl text-[#3B1E08] font-bold font-display text-xs cursor-pointer"
              >
                Şehir Haritasına Git ({cityPortfolio.conqueredCount}/6)
              </button>
            )}
          </div>
        </StageOverlayModal>
      )}

      {/* Victory (Residential Tier 1-3 Choice) / Game Over Modal */}
      {(gameState.phase === 'GAME_OVER' ||
        (gameState.phase === 'VICTORY' &&
          (gameState.propertyTier ?? 0) < PROPERTY_MILESTONES.length)) && (
        <EndGameModal
          state={gameState}
          onRestart={() => handleStartNewGame(gameState.playerName, gameState.playerGender)}
          onContinueFreePlay={handleContinueFreePlay}
        />
      )}

      {/* Cloud vs Local Save Resolution Modal */}
      {cloudConflictState && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#071B2E]/82"
        >
          <div className="w-full max-w-sm max-h-[94dvh] overflow-y-auto hud-cream-panel text-[#1E1B18] rounded-3xl p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2.5 text-sky-700">
              <Cloud className="w-5 h-5 shrink-0" />
              <h3 className="text-base sm:text-lg font-bold text-[#1E1B18]">Bulut Kaydı Bulundu</h3>
            </div>
            <p className="text-xs sm:text-sm text-[#5C513D]">
              Google hesabında kayıtlı bir oyun var ({cloudConflictState.day}. Gün · Net{' '}
              <strong className="font-mono-num text-[#1E1B18]">
                {formatGold(getNetWorth(cloudConflictState))}
              </strong>
              ). Hangisiyle devam etmek istersin?
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleLoadCloudConflict}
                className="hud-gold-cta min-h-[42px] w-full px-4 py-2 rounded-xl text-[#3B1E08] font-bold text-xs sm:text-sm transition-all cursor-pointer"
              >
                Bulut Kaydını Yükle ({cloudConflictState.day}. Gün)
              </button>
              <button
                type="button"
                onClick={handleKeepLocalConflict}
                className="hud-blue-rail-btn min-h-[42px] w-full px-4 py-2 rounded-xl text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer"
              >
                Mevcut Oyunu Buluta Kaydet ({gameState.day}. Gün)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#071B2E]/82"
        >
          <div className="w-full max-w-sm max-h-[94dvh] overflow-y-auto hud-cream-panel text-[#1E1B18] rounded-3xl p-4 sm:p-6 space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-[#1E1B18]">Yeni Oyun Başlatılsın mı?</h3>
            <p className="text-xs sm:text-sm text-[#5C513D]">
              Mevcut ilerlemen sıfırlanacak ve 1. günden yeni bir oyun başlayacak.
            </p>
            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#EAE0CA] hover:bg-[#DFD2B4] text-[#1E1B18] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => handleStartNewGame(gameState.playerName, gameState.playerGender)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Evet, Sıfırla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
