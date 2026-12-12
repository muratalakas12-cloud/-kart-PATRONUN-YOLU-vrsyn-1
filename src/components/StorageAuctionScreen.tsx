import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Car,
  Cloud,
  Cpu,
  Crown,
  Eye,
  EyeOff,
  Gavel,
  Gem,
  Landmark,
  Lock,
  Megaphone,
  Music,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  TrendingUp,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  AuctionLootItem,
  GameState,
  MAX_AUCTIONS_PER_DAY,
  MAX_ENERGY,
  StorageAuctionRound,
  StorageUnitTier,
} from '../types/game';
import {
  formatCountdownMs,
  getAuctionsRemainingToday,
  getMarketConditionMeta,
  getTotalDebt,
  getXpNeededForNextLevel,
  StorageAuctionResolutionResult,
} from '../engine/gameEngine';
import { getLevelTierInfo } from '../engine/levelTiers';
import {
  generateStorageAuctionRound,
  getAuctionCommissionRate,
  getStorageTierPresets,
} from '../engine/storageAuctionEngine';
import { formatGold } from '../utils/format';
import { soundFX } from '../utils/sound';
import {
  BlueBankIcon,
  CashStackIcon,
  GoldCrownIcon,
  JudgeGavelIcon,
  RedWarningIcon,
} from './GameIcons';
import { MysteryChest } from './MysteryChest';
import playerAvatarFallback from '../assets/images/player_avatar_1796889936416.jpg';
import imgVehicle from '../assets/images/auction_item_vehicle_1796910470356.jpg';
import imgAntique from '../assets/images/auction_item_antique_1796910470937.jpg';
import imgGold from '../assets/images/auction_item_gold_1796910472039.jpg';
import imgElectronics from '../assets/images/auction_item_electronics_1796910472180.jpg';
import imgJunk from '../assets/images/auction_item_junk_1796910471051.jpg';
import imgEnergy from '../assets/images/auction_item_energy_1796910472375.jpg';

function AuctionMusicToggleButton() {
  const [musicActive, setMusicActive] = useState(
    () => soundFX.isMusicEnabled() && !soundFX.isMuted()
  );

  useEffect(() => {
    return soundFX.subscribe(() => {
      setMusicActive(soundFX.isMusicEnabled() && !soundFX.isMuted());
    });
  }, []);

  const handleToggleMusic = () => {
    const next = !soundFX.isMusicEnabled();
    if (soundFX.isMuted() && next) {
      soundFX.setMuted(false);
    }
    soundFX.setMusicEnabled(next);
    if (next) {
      soundFX.ensureMusicStarted();
      soundFX.playClick();
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleMusic}
      aria-label={musicActive ? 'Arka Plan Müziğini Kapat' : 'Arka Plan Müziğini Aç'}
      title={musicActive ? 'Müzik Açık (Kapat)' : 'Müzik Kapalı (Aç)'}
      className={`relative hud-capsule w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95 shrink-0 ${
        musicActive ? 'text-amber-700' : 'text-slate-400'
      }`}
    >
      <Music className="w-4 h-4" strokeWidth={2.3} />
      {!musicActive && (
        <span className="pointer-events-none absolute w-4 h-0.5 bg-rose-500 rotate-45 rounded-full" />
      )}
    </button>
  );
}

interface LootVisualMeta {
  image: string;
  categoryLabel: string;
  badgeBg: string;
  labelColor: string;
  priceColor: string;
  fallbackGradient: string;
  Icon: typeof Gem;
}

function getLootVisualMeta(item: AuctionLootItem): LootVisualMeta {
  if (item.category === 'energy') {
    return {
      image: imgEnergy,
      categoryLabel: 'Enerji',
      badgeBg: 'from-[#164E63] to-[#0F2442] border-amber-300',
      labelColor: 'text-amber-300',
      priceColor: 'text-amber-200',
      fallbackGradient: 'from-sky-900 to-amber-900',
      Icon: Zap,
    };
  }
  if (item.category === 'vehicle') {
    return {
      image: imgVehicle,
      categoryLabel: 'Araç',
      badgeBg: 'from-[#7F1D1D] to-[#450A0A] border-rose-300',
      labelColor: 'text-rose-200',
      priceColor: 'text-emerald-300',
      fallbackGradient: 'from-rose-950 to-slate-900',
      Icon: Car,
    };
  }
  if (item.category === 'antique') {
    return {
      image: imgAntique,
      categoryLabel: 'Antika',
      badgeBg: 'from-[#78350F] to-[#451A03] border-amber-300',
      labelColor: 'text-amber-200',
      priceColor: 'text-emerald-300',
      fallbackGradient: 'from-amber-950 to-slate-900',
      Icon: Landmark,
    };
  }
  if (item.category === 'gold' || item.category === 'cash') {
    return {
      image: imgGold,
      categoryLabel: item.category === 'cash' ? 'Nakit' : 'Altın',
      badgeBg: 'from-[#065F46] to-[#022C22] border-emerald-300',
      labelColor: 'text-emerald-200',
      priceColor: 'text-amber-300',
      fallbackGradient: 'from-emerald-950 to-slate-900',
      Icon: Gem,
    };
  }
  if (item.category === 'junk' || item.isTrap) {
    return {
      image: imgJunk,
      categoryLabel: 'Hurda',
      badgeBg: 'from-[#334155] to-[#0F172A] border-slate-400',
      labelColor: 'text-rose-300',
      priceColor: 'text-rose-200',
      fallbackGradient: 'from-slate-800 to-zinc-900',
      Icon: AlertTriangle,
    };
  }
  return {
    image: imgElectronics,
    categoryLabel: 'Elektronik',
    badgeBg: 'from-[#1E3A8A] to-[#0F172A] border-sky-300',
    labelColor: 'text-sky-200',
    priceColor: 'text-emerald-300',
    fallbackGradient: 'from-sky-950 to-slate-900',
    Icon: Cpu,
  };
}

function RivalAvatarIcon({ rivalId }: { rivalId: 'selin' | 'berk' | 'kemal' }) {
  if (rivalId === 'selin') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2" />
        <path d="M10 18 C10 10 30 10 30 18 C28 14 12 14 10 18 Z" fill="#831843" />
        <circle cx="20" cy="20" r="7" fill="#FDBA74" />
        <path d="M11 33 C12 26 28 26 29 33" fill="#EC4899" />
        <circle cx="17.5" cy="19.5" r="1.2" fill="#1E1B18" />
        <circle cx="22.5" cy="19.5" r="1.2" fill="#1E1B18" />
      </svg>
    );
  }
  if (rivalId === 'berk') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
        <path d="M11 16 L15 11 L20 13 L26 11 L29 16 Z" fill="#1E293B" />
        <circle cx="20" cy="20" r="7" fill="#FDBA74" />
        <rect x="13.5" y="17.5" width="5.5" height="3.5" rx="1" fill="#0F172A" />
        <rect x="21" y="17.5" width="5.5" height="3.5" rx="1" fill="#0F172A" />
        <line x1="19" y1="19" x2="21" y2="19" stroke="#0F172A" strokeWidth="1.2" />
        <path d="M11 33 C12 26 28 26 29 33" fill="#2563EB" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
      <circle cx="20" cy="19" r="7" fill="#FDBA74" />
      <path d="M12 15 C14 11 26 11 28 15" fill="#475569" />
      <path d="M14 23 Q20 27 26 23" fill="#475569" />
      <path d="M11 33 C12 26 28 26 29 33" fill="#92400E" />
      <circle cx="17.5" cy="18.5" r="1.2" fill="#1E1B18" />
      <circle cx="22.5" cy="18.5" r="1.2" fill="#1E1B18" />
    </svg>
  );
}

interface StorageAuctionScreenProps {
  state: GameState;
  energy: number;
  nextEnergyRefillMs: number;
  unlimited?: boolean;
  unlimitedEnergy?: boolean;
  avatarSrc?: string;
  onBackToTable: () => void;
  onPayAppraiser: (fee: number) => void;
  onResolveAuction: (
    round: StorageAuctionRound,
    didWin: boolean,
    winningBid: number
  ) => StorageAuctionResolutionResult;
}

type ArenaStage = 'LOBBY' | 'BIDDING' | 'RESULT';
type BidderId = 'player' | 'selin' | 'berk' | 'kemal';

const INITIAL_AUCTION_SECONDS = 8;
const BID_RESET_SECONDS = 6;

const DEFAULT_RIVALS_PREVIEW: {
  id: 'selin' | 'berk' | 'kemal';
  name: string;
  role: string;
}[] = [
  { id: 'selin', name: 'Antikacı Selin', role: 'Koleksiyoner' },
  { id: 'berk', name: 'Fırsatçı Berk', role: 'Agresif Blöf' },
  { id: 'kemal', name: 'Kuyumcu Kemal', role: 'Büyük Kasa' },
];

export function StorageAuctionScreen({
  state,
  energy,
  nextEnergyRefillMs,
  unlimited = false,
  unlimitedEnergy,
  avatarSrc,
  onBackToTable,
  onPayAppraiser,
  onResolveAuction,
}: StorageAuctionScreenProps) {
  const energyUnlimited = unlimitedEnergy ?? unlimited;
  const level = state.level ?? 1;
  const tierInfo = getLevelTierInfo(level);
  const playerXp = state.xp ?? 0;
  const xpNeeded = getXpNeededForNextLevel(level);
  const xpPercent = Math.min(100, Math.round((playerXp / xpNeeded) * 100));
  const totalDebt = getTotalDebt(state.debts);
  const creditScore = state.creditScore ?? 70;
  const marketCondition = state.marketCondition ?? 'NORMAL';
  const marketMeta = getMarketConditionMeta(marketCondition);
  const commissionPct = Math.round(getAuctionCommissionRate(creditScore) * 100);
  const auctionsRemaining = getAuctionsRemainingToday(state, unlimited);
  const hasEnforcement = state.debts.some((d) => d.daysUnpaid >= 11);

  const tierPresets = useMemo(
    () => getStorageTierPresets(level, marketCondition),
    [level, marketCondition]
  );

  const [selectedLobbyTier, setSelectedLobbyTier] = useState<StorageUnitTier>('medium');
  const [arenaStage, setArenaStage] = useState<ArenaStage>('LOBBY');
  const [activeRound, setActiveRound] = useState<StorageAuctionRound | null>(null);
  const [currentBid, setCurrentBid] = useState<number>(0);
  const [highestBidder, setHighestBidder] = useState<BidderId | null>(null);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(INITIAL_AUCTION_SECONDS);
  const [foldedRivals, setFoldedRivals] = useState<Record<string, boolean>>({});
  const [rivalLastBids, setRivalLastBids] = useState<Record<string, number>>({});
  const [appraiserUnlocked, setAppraiserUnlocked] = useState<boolean>(false);
  const [bidFeed, setBidFeed] = useState<string[]>([
    'Sandık seç, teklif ver ve içindeki hazineyi kap!',
  ]);
  const [resolution, setResolution] = useState<StorageAuctionResolutionResult | null>(null);
  const [winnerLabel, setWinnerLabel] = useState<string>('');
  const [isChestShaking, setIsChestShaking] = useState<boolean>(false);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);

  const resolvedRoundIdRef = useRef<string | null>(null);
  const timeLeftRef = useRef<number>(timeLeftSec);
  timeLeftRef.current = timeLeftSec;
  const foldedRivalsRef = useRef<Record<string, boolean>>(foldedRivals);
  foldedRivalsRef.current = foldedRivals;
  const shakeTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(shakeTimerRef.current);
  }, []);

  const triggerChestShake = useCallback(() => {
    setIsChestShaking(true);
    window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setIsChestShaking(false), 480);
  }, []);

  const getBidderDisplayName = useCallback(
    (id: BidderId | null, round: StorageAuctionRound | null): string => {
      if (!id) return 'Henüz teklif yok';
      if (id === 'player') return state.playerName || 'Sen';
      const rival = round?.rivals.find((r) => r.id === id);
      return rival ? rival.name : 'Rakip';
    },
    [state.playerName]
  );

  const finalizeRound = useCallback(
    (
      round: StorageAuctionRound,
      didWin: boolean,
      finalBid: number,
      finalHolder: BidderId | null
    ) => {
      if (resolvedRoundIdRef.current === round.id) return;
      resolvedRoundIdRef.current = round.id;

      soundFX.playAuctionGavel();
      const res = onResolveAuction(round, didWin, finalBid);
      setResolution(res);
      setWinnerLabel(
        didWin
          ? `${state.playerName || 'Sen'} (${formatGold(finalBid)})`
          : finalHolder
          ? `${getBidderDisplayName(finalHolder, round)} (${formatGold(finalBid)})`
          : 'Kimse Almadı'
      );
      setArenaStage('RESULT');

      if (didWin) {
        if (res.netProfit >= 1500) {
          soundFX.playJackpotFanfare();
        } else if (res.netProfit >= 0) {
          soundFX.playTreasureChime();
        } else {
          soundFX.playDebtAlert();
        }
      }
    },
    [getBidderDisplayName, onResolveAuction, state.playerName]
  );

  const handleStartAuction = (tier: StorageUnitTier) => {
    if (auctionsRemaining <= 0) return;
    const preset = tierPresets.find((p) => p.tier === tier);
    if (!preset || state.cash < preset.openingBid) return;

    soundFX.playClick();
    const round = generateStorageAuctionRound(tier, level, marketCondition);
    resolvedRoundIdRef.current = null;
    setActiveRound(round);
    setCurrentBid(0);
    setHighestBidder(null);
    setTimeLeftSec(INITIAL_AUCTION_SECONDS);
    setFoldedRivals({});
    setRivalLastBids({});
    setAppraiserUnlocked(false);
    setResolution(null);
    setWinnerLabel('');
    setBidFeed([`Mezat açıldı! Açılış: ${formatGold(round.openingBid)}`]);
    setArenaStage('BIDDING');
  };

  const nextBidRequired = activeRound
    ? highestBidder === null
      ? activeRound.openingBid
      : currentBid + activeRound.bidStep
    : 0;

  const doubleBidRequired = activeRound
    ? highestBidder === null
      ? activeRound.openingBid + activeRound.bidStep
      : currentBid + activeRound.bidStep * 2
    : 0;

  const handlePlayerBid = (multiplier: 1 | 2) => {
    if (arenaStage !== 'BIDDING' || !activeRound) return;
    const targetBid = multiplier === 1 ? nextBidRequired : doubleBidRequired;
    if (state.cash < targetBid) return;
    if (highestBidder === 'player' && multiplier === 1) return;

    soundFX.playAuctionBid();
    triggerChestShake();
    setCurrentBid(targetBid);
    setHighestBidder('player');
    setTimeLeftSec(BID_RESET_SECONDS);
    setBidFeed((prev) =>
      [`Sen: ${formatGold(targetBid)}${multiplier === 2 ? ' (Bastırdın!)' : ''}`, ...prev].slice(0, 4)
    );
  };

  const handleHireAppraiser = () => {
    if (arenaStage !== 'BIDDING' || !activeRound || appraiserUnlocked) return;
    if (state.cash < activeRound.appraiserFee) return;
    soundFX.playSurprise();
    onPayAppraiser(activeRound.appraiserFee);
    setAppraiserUnlocked(true);
    setBidFeed((prev) =>
      [`Eksper açıldı (-${formatGold(activeRound.appraiserFee)})`, ...prev].slice(0, 4)
    );
  };

  const handlePlayerFold = () => {
    if (arenaStage !== 'BIDDING' || !activeRound) return;
    if (highestBidder === 'player') return;
    soundFX.playClick();
    const fallbackHolder: BidderId =
      highestBidder ?? (activeRound.rivals[0]?.id ?? 'berk');
    const fallbackPrice = currentBid > 0 ? currentBid : activeRound.openingBid;
    finalizeRound(activeRound, false, fallbackPrice, fallbackHolder);
  };

  // 1-second auction gavel countdown
  useEffect(() => {
    if (arenaStage !== 'BIDDING' || !activeRound) return;
    const timer = window.setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [arenaStage, activeRound]);

  // Trigger resolution when countdown reaches 0
  useEffect(() => {
    if (arenaStage !== 'BIDDING' || !activeRound || timeLeftSec > 0) return;
    const didPlayerWin = highestBidder === 'player' && currentBid > 0;
    const effectiveBid = currentBid > 0 ? currentBid : activeRound.openingBid;
    finalizeRound(activeRound, didPlayerWin, effectiveBid, highestBidder);
  }, [arenaStage, activeRound, timeLeftSec, highestBidder, currentBid, finalizeRound]);

  // Rival AI bidding reaction loop
  useEffect(() => {
    if (arenaStage !== 'BIDDING' || !activeRound) return;

    const delayMs =
      highestBidder === null
        ? 700 + Math.floor(Math.random() * 450)
        : 900 + Math.floor(Math.random() * 750);

    const timeout = window.setTimeout(() => {
      if (timeLeftRef.current <= 0) return;

      const bidToPlace =
        highestBidder === null
          ? activeRound.openingBid
          : currentBid + activeRound.bidStep;

      const curFolded = foldedRivalsRef.current;
      const newlyFolded: Record<string, boolean> = {};
      const eligibleRivals = activeRound.rivals.filter((r) => {
        if (curFolded[r.id]) return false;
        if (r.id === highestBidder) return false;
        if (bidToPlace > r.maxBid) {
          newlyFolded[r.id] = true;
          return false;
        }
        return true;
      });

      if (Object.keys(newlyFolded).length > 0) {
        setFoldedRivals((prev) => ({ ...prev, ...newlyFolded }));
      }

      if (eligibleRivals.length === 0) return;

      if (highestBidder !== null && highestBidder !== 'player') {
        const botVsBotEligible = eligibleRivals.filter(
          (r) => bidToPlace <= r.maxBid * 0.92
        );
        if (botVsBotEligible.length === 0 || Math.random() > 0.78) return;
        const chosen =
          botVsBotEligible[Math.floor(Math.random() * botVsBotEligible.length)];
        soundFX.playAuctionBid();
        triggerChestShake();
        setCurrentBid(bidToPlace);
        setHighestBidder(chosen.id);
        setRivalLastBids((prev) => ({ ...prev, [chosen.id]: bidToPlace }));
        setTimeLeftSec(BID_RESET_SECONDS);
        setBidFeed((prev) => [`${chosen.name}: ${formatGold(bidToPlace)}`, ...prev].slice(0, 4));
        return;
      }

      const chosen = eligibleRivals[Math.floor(Math.random() * eligibleRivals.length)];
      soundFX.playAuctionBid();
      triggerChestShake();
      setCurrentBid(bidToPlace);
      setHighestBidder(chosen.id);
      setRivalLastBids((prev) => ({ ...prev, [chosen.id]: bidToPlace }));
      setTimeLeftSec(BID_RESET_SECONDS);
      setBidFeed((prev) => [`${chosen.name}: ${formatGold(bidToPlace)}`, ...prev].slice(0, 4));
    }, delayMs);

    return () => window.clearTimeout(timeout);
  }, [arenaStage, activeRound, currentBid, highestBidder, triggerChestShake]);

  const selectedPreset =
    tierPresets.find((p) => p.tier === selectedLobbyTier) ?? tierPresets[1] ?? tierPresets[0];
  const canStartSelected =
    auctionsRemaining > 0 && state.cash >= selectedPreset.openingBid;

  const bannerHeadline =
    arenaStage === 'LOBBY'
      ? 'Gizemli Depo Savaşları'
      : arenaStage === 'BIDDING' && activeRound
      ? activeRound.title
      : resolution?.didWin
      ? 'Sandık Senin Oldu!'
      : 'Sandık Açıldı!';

  const bannerSubtitle =
    arenaStage === 'LOBBY'
      ? `${selectedPreset.title} · Açılış ${formatGold(selectedPreset.openingBid)} · Bir sandık seç ve mezata başla`
      : arenaStage === 'BIDDING'
      ? `Canlı Mezat · Teklif geldikçe sayaç ${BID_RESET_SECONDS} sn yenilenir`
      : `Kazanan: ${winnerLabel}`;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-1.5 relative">
      {/* 1. TOP HUD BAR (Exact visual match to main game's Top Bar) */}
      <header className="flex items-center justify-between gap-1.5 shrink-0 h-[54px]">
        {/* Top-Left Player Profile + XP */}
        <div className="flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full bg-gradient-to-r from-[#1E3A5F]/95 to-[#0F2442]/90 border-2 border-amber-300 shadow-lg shrink-0">
          <div className="relative shrink-0">
            <img
              src={avatarSrc || playerAvatarFallback}
              alt={state.playerName || 'Oyuncu'}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border-2 border-amber-300 object-cover shadow"
            />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 border border-amber-100 flex items-center justify-center shadow">
              <Crown className="w-2.5 h-2.5 text-[#78350F]" />
            </span>
          </div>
          <div className="text-left w-[94px]">
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-bold text-white leading-tight truncate">
                {state.playerName || 'Oyuncu'}
              </span>
              <Cloud className="w-2.5 h-2.5 text-emerald-300 shrink-0" />
            </div>
            <div className="flex items-center gap-1 text-[9px] font-bold text-amber-300 leading-tight">
              <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300 shrink-0" />
              <span className="truncate">
                Sv. {level} · {tierInfo.title}
              </span>
            </div>
            <div className="relative mt-0.5 w-full h-2.5 rounded-full bg-[#091526] border border-amber-300/60 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono-num font-bold text-white drop-shadow">
                {playerXp} / {xpNeeded}
              </span>
            </div>
          </div>
        </div>

        {/* Center 5 Cream-Gold Capsules */}
        <div className="flex items-center gap-1 flex-1 justify-center min-w-0">
          <div className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0">
            <CashStackIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight">
              <div className="text-[11px] font-bold font-mono-num text-[#1E1B18] whitespace-nowrap">
                {formatGold(state.cash)}
              </div>
              <div className="text-[8.5px] font-bold text-[#6E624C]">Nakit</div>
            </div>
          </div>

          <div className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0">
            <BlueBankIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight">
              <div className="text-[11px] font-bold font-mono-num text-[#1E1B18] whitespace-nowrap">
                {formatGold(state.bankBalance, true)}
              </div>
              <div className="text-[8.5px] font-bold text-emerald-700 whitespace-nowrap">
                Banka
              </div>
            </div>
          </div>

          <div className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0">
            <RedWarningIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight">
              <div
                className={`text-[11px] font-bold font-mono-num whitespace-nowrap ${
                  totalDebt > 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {formatGold(totalDebt)}
              </div>
              <div className="text-[8.5px] font-bold text-[#6E624C]">Borç</div>
            </div>
          </div>

          <div className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0">
            <JudgeGavelIcon className="w-5 h-5 shrink-0" />
            <div className="leading-tight">
              <div
                className={`text-[11px] font-bold font-mono-num whitespace-nowrap ${
                  !unlimited && auctionsRemaining <= 0 ? 'text-rose-600' : 'text-[#1E1B18]'
                }`}
              >
                {unlimited ? 'Sınırsız' : `${auctionsRemaining}/${MAX_AUCTIONS_PER_DAY}`}
              </div>
              <div className="text-[8.5px] font-bold text-[#6E624C]">İhale</div>
            </div>
          </div>

          <div className="hud-capsule rounded-full px-2 py-1 flex items-center gap-1 shrink-0">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                !energyUnlimited && energy <= 0
                  ? 'bg-rose-500 text-white'
                  : 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B1E08]'
              }`}
            >
              <Zap className="w-3 h-3 fill-current" />
            </div>
            <div className="leading-tight">
              <div
                className={`text-[11px] font-bold font-mono-num whitespace-nowrap ${
                  energyUnlimited
                    ? 'text-emerald-700'
                    : energy <= 0
                    ? 'text-rose-600'
                    : 'text-[#1E1B18]'
                }`}
              >
                {energyUnlimited ? 'Sınırsız' : `${energy}/${MAX_ENERGY}`}
              </div>
              <div className="text-[8.5px] font-bold font-mono-num text-[#5C513D] whitespace-nowrap">
                {energyUnlimited
                  ? 'Limit Yok'
                  : energy >= MAX_ENERGY
                  ? 'Enerji Dolu'
                  : `+1: ${formatCountdownMs(nextEnergyRefillMs)}`}
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right Music Toggle & Back Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <AuctionMusicToggleButton />
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onBackToTable();
            }}
            className="hud-capsule h-9 px-2.5 rounded-full flex items-center gap-1 text-[11px] font-bold text-[#3B1E08] hover:brightness-105 transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
            <span>Kart Masası</span>
          </button>
        </div>
      </header>

      {/* 2. MIDDLE 3-COLUMN STAGE (Exact 100px | 1fr | 242px Grid of Üç Zarf) */}
      <main className="flex-1 min-h-0 grid grid-cols-[100px_1fr_242px] gap-3 items-center">
        {/* Left Vertical Blue Action Rail */}
        <aside className="flex flex-col gap-2.5 items-stretch justify-center">
          <button
            type="button"
            disabled={
              arenaStage === 'BIDDING' &&
              activeRound !== null &&
              (appraiserUnlocked || state.cash < activeRound.appraiserFee)
            }
            onClick={() => {
              if (arenaStage === 'BIDDING' && activeRound && !appraiserUnlocked) {
                handleHireAppraiser();
              } else {
                soundFX.playClick();
                setShowRulesModal(true);
              }
            }}
            className="hud-blue-rail-btn relative rounded-2xl px-2 py-2 flex flex-col items-center justify-center gap-1 text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
          >
            {arenaStage === 'BIDDING' && activeRound && !appraiserUnlocked && (
              <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 border border-[#3B1E08] text-[#3B1E08] text-[9px] font-mono-num font-bold leading-none shadow">
                {formatGold(activeRound.appraiserFee)}
              </span>
            )}
            <Search className="w-7 h-7 text-amber-300 shrink-0" />
            <span className="text-[11px] font-bold font-display leading-[1.1] text-center">
              {arenaStage === 'BIDDING'
                ? appraiserUnlocked
                  ? 'Eksper Açık'
                  : 'Eksper Çağır'
                : 'Eksper Bilgi'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setShowRulesModal(true);
            }}
            className="hud-blue-rail-btn rounded-2xl px-2 py-2 flex flex-col items-center justify-center gap-1 text-white cursor-pointer"
          >
            <BookOpen className="w-7 h-7 text-amber-300 shrink-0" />
            <span className="text-[11px] font-bold font-display leading-[1.1] text-center">
              Sandık Rehberi
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onBackToTable();
            }}
            className="hud-blue-rail-btn rounded-2xl px-2 py-2 flex flex-col items-center justify-center gap-1 text-white cursor-pointer"
          >
            <ArrowLeft className="w-7 h-7 text-amber-300 shrink-0" />
            <span className="text-[11px] font-bold font-display leading-[1.1] text-center">
              Masaya Dön
            </span>
          </button>
        </aside>

        {/* Center Pedestal Arena (Sandık Seçimi / Canlı Teklif / Sandık Açılışı) */}
        <section className="h-full min-h-0 flex flex-col items-center justify-between pt-0.5 pb-1 relative">
          {/* Top Golden Ribbon Banner */}
          <div className="relative flex flex-col items-center z-20 w-full max-w-[475px]">
            <div className="relative w-full flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -left-5 top-2.5 w-8 h-10 bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-200 rounded-l-lg -skew-y-6 shadow-md"
              />
              <div
                aria-hidden="true"
                className="absolute -right-5 top-2.5 w-8 h-10 bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-200 rounded-r-lg skew-y-6 shadow-md"
              />
              <div className="relative z-10 w-full bg-gradient-to-b from-[#FFF3B0] via-[#FDE047] to-[#F59E0B] border-2 border-[#FEF9C3] rounded-2xl px-4 py-1.5 text-center shadow-[0_5px_0_#B45309,0_10px_22px_rgba(15,23,42,0.3)]">
                <Star
                  aria-hidden="true"
                  className="w-5 h-5 text-amber-400 fill-amber-300 stroke-amber-700 absolute -left-2.5 top-1/2 -translate-y-1/2 drop-shadow"
                />
                <Star
                  aria-hidden="true"
                  className="w-5 h-5 text-amber-400 fill-amber-300 stroke-amber-700 absolute -right-2.5 top-1/2 -translate-y-1/2 drop-shadow"
                />
                <h2 className="text-[18px] font-bold font-display text-[#3B1E08] leading-tight tracking-tight truncate">
                  {bannerHeadline}
                </h2>
                <p className="text-[11px] font-semibold text-[#5C340D] truncate mt-0.5">
                  {bannerSubtitle}
                </p>
              </div>
            </div>

            {hasEnforcement && (
              <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-600/95 border border-rose-200 text-white text-[10px] font-bold shadow-md">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>İcra Aktif: Kazançların %40&apos;ına el konulur</span>
              </div>
            )}
          </div>

          {/* Center Marble Pedestal + Sunburst Glow + Active Chest Stage */}
          <div className="relative w-full max-w-[530px] flex-1 flex flex-col items-center justify-center">
            {/* Radial Sunburst Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-1/2 -translate-y-1/2 h-40 rounded-full bg-amber-300/35 blur-2xl"
            />

            {/* Marble Oval Pedestal Anchor (Matches Main Table) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 w-[88%] h-12 rounded-[100%] bg-gradient-to-b from-[#FFFDF8]/95 via-[#F3E7D3]/95 to-[#D6C3A3]/95 border-2 border-amber-300/80 shadow-[0_10px_24px_rgba(15,23,42,0.45)]"
            />

            {/* STAGE A: LOBBY — 3 Chests on the Pedestal */}
            {arenaStage === 'LOBBY' && (
              <div className="relative z-10 w-full grid grid-cols-3 gap-3 px-4 items-end pb-2">
                {tierPresets.map((preset, idx) => {
                  const isSelected = selectedLobbyTier === preset.tier;
                  const canAfford =
                    state.cash >= preset.openingBid && auctionsRemaining > 0;
                  return (
                    <div
                      key={preset.tier}
                      className="flex flex-col items-center gap-1"
                    >
                      {/* Floating Price Pill Above Chest */}
                      <div
                        className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold whitespace-nowrap shadow transition-all ${
                          isSelected
                            ? 'bg-[#0F2442] border-amber-300 text-amber-300 scale-105'
                            : 'bg-[#FFFDF7]/95 border-amber-400 text-[#3B1E08]'
                        }`}
                      >
                        {preset.title} · {formatGold(preset.openingBid)}
                      </div>

                      <div className="w-[144px]">
                        <MysteryChest
                          tier={preset.tier}
                          size="sm"
                          index={idx}
                          isSelected={isSelected}
                          onClick={() => {
                            soundFX.playClick();
                            if (isSelected && canAfford) {
                              handleStartAuction(preset.tier);
                            } else {
                              setSelectedLobbyTier(preset.tier);
                            }
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* STAGE B: BIDDING — 1 Hero Chest in Center + Live Bid Callout + Blurred Loot Previews */}
            {arenaStage === 'BIDDING' && activeRound && (
              <div className="relative z-10 w-full h-full flex items-center justify-center pb-2">
                {/* Live Countdown & Price Card Above Chest */}
                <div className="absolute -top-0.5 z-30 flex items-center gap-2 bg-[#0F2442]/95 border-2 border-amber-300 rounded-2xl px-3.5 py-1.5 text-white shadow-xl">
                  <div className="text-left leading-tight">
                    <div className="text-[9.5px] font-semibold text-sky-200">
                      {highestBidder === null
                        ? 'Açılış Teklifi'
                        : highestBidder === 'player'
                        ? 'Teklif Sende!'
                        : `${getBidderDisplayName(highestBidder, activeRound)} Önde`}
                    </div>
                    <div className="font-mono-num text-base font-bold text-amber-300">
                      {formatGold(currentBid > 0 ? currentBid : activeRound.openingBid)}
                    </div>
                  </div>
                  <div
                    className={`px-2.5 py-1 rounded-xl border font-mono-num font-bold text-xs whitespace-nowrap ${
                      timeLeftSec <= 2
                        ? 'bg-rose-600 border-rose-200 text-white'
                        : 'bg-[#091526] border-amber-300/70 text-amber-200'
                    }`}
                  >
                    {timeLeftSec} sn
                  </div>
                </div>

                {/* Flanking Mystery Item Silhouettes (Left & Right of Chest) */}
                <div className="w-full flex items-center justify-between px-3 gap-2 mt-4">
                  {/* Left Side Mystery Items */}
                  <div className="flex flex-col gap-1.5 w-[124px]">
                    {activeRound.lootItems.slice(0, 2).map((item, idx) => {
                      const meta = getLootVisualMeta(item);
                      return (
                        <div
                          key={item.id}
                          className="relative h-[58px] rounded-xl overflow-hidden border-2 border-amber-300/70 bg-[#0F2442]/92 shadow-lg flex items-center gap-2 p-1.5"
                        >
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/20">
                            <img
                              src={meta.image}
                              alt={`Gizli eşya ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover transition-[filter] duration-300 ${
                                appraiserUnlocked
                                  ? 'blur-[3px] brightness-95'
                                  : 'blur-[8px] brightness-85'
                              }`}
                            />
                          </div>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[9.5px] font-bold text-sky-100 truncate">
                              {appraiserUnlocked ? `${meta.categoryLabel}?` : `Eşya #${idx + 1}`}
                            </div>
                            <div className="font-mono-num text-[11px] font-bold text-amber-300">
                              ? Gold
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Center Hero Mystery Chest on the Pedestal */}
                  <div className="w-[188px] shrink-0">
                    <MysteryChest
                      tier={activeRound.tier}
                      size="lg"
                      isShaking={isChestShaking}
                      isSelected={highestBidder === 'player'}
                    />
                  </div>

                  {/* Right Side Mystery Items */}
                  <div className="flex flex-col gap-1.5 w-[124px]">
                    {(activeRound.lootItems.length > 2
                      ? activeRound.lootItems.slice(2, 4)
                      : []
                    ).map((item, idx) => {
                      const meta = getLootVisualMeta(item);
                      return (
                        <div
                          key={item.id}
                          className="relative h-[58px] rounded-xl overflow-hidden border-2 border-amber-300/70 bg-[#0F2442]/92 shadow-lg flex items-center gap-2 p-1.5"
                        >
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/20">
                            <img
                              src={meta.image}
                              alt={`Gizli eşya ${idx + 3}`}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover transition-[filter] duration-300 ${
                                appraiserUnlocked
                                  ? 'blur-[3px] brightness-95'
                                  : 'blur-[8px] brightness-85'
                              }`}
                            />
                          </div>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[9.5px] font-bold text-sky-100 truncate">
                              {appraiserUnlocked ? `${meta.categoryLabel}?` : `Eşya #${idx + 3}`}
                            </div>
                            <div className="font-mono-num text-[11px] font-bold text-amber-300">
                              ? Gold
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {activeRound.lootItems.length < 4 && (
                      <div className="h-[58px] rounded-xl border-2 border-amber-300/45 bg-[#0F2442]/80 px-2 flex flex-col items-center justify-center text-center shadow">
                        <EyeOff className="w-4 h-4 text-amber-300 mb-0.5" />
                        <span className="text-[9.5px] font-bold text-sky-100 leading-tight">
                          {appraiserUnlocked ? 'Eksper Aktif' : 'Gizli Kasa'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STAGE C: RESULT — Open Chest + Popping-Out Revealed Items */}
            {arenaStage === 'RESULT' && activeRound && resolution && (
              <div className="relative z-10 w-full h-full flex flex-col items-center justify-end pb-1">
                {/* Revealed Items Popping Out Above Open Chest */}
                <motion.div
                  initial={{ opacity: 0, y: 28, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                  className="z-30 grid grid-cols-2 gap-1.5 w-full max-w-[430px] mb-1"
                >
                  {activeRound.lootItems.map((item, idx) => {
                    const meta = getLootVisualMeta(item);
                    const FallbackIcon = meta.Icon;
                    const spanFull = activeRound.lootItems.length === 3 && idx === 0;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl bg-gradient-to-br ${meta.badgeBg} border-2 p-1.5 flex items-center gap-2 shadow-lg ${
                          spanFull ? 'col-span-2' : ''
                        }`}
                      >
                        <div
                          className={`relative w-11 h-11 rounded-lg overflow-hidden border border-white/30 bg-gradient-to-br ${meta.fallbackGradient} shrink-0 flex items-center justify-center`}
                        >
                          <FallbackIcon className="w-5 h-5 text-white/40" />
                          <img
                            src={meta.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className={`text-[9.5px] font-bold ${meta.labelColor} truncate`}>
                            {meta.categoryLabel}
                          </div>
                          <div className="text-[11px] font-bold text-white truncate">
                            {item.name}
                          </div>
                          <div className={`font-mono-num font-bold text-xs ${meta.priceColor}`}>
                            {formatGold(item.estimatedValue)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </motion.div>

                {/* Open Chest Sitting on Pedestal */}
                <div className="w-[140px] -mb-1">
                  <MysteryChest tier={activeRound.tier} isOpen size="sm" />
                </div>
              </div>
            )}
          </div>

          {/* Bottom Center Action Bar (Right Below Marble Pedestal — Matches "Yeni Zarflar →") */}
          <div className="relative z-20 flex items-center justify-center gap-2 mt-0.5">
            {arenaStage === 'LOBBY' && (
              <button
                type="button"
                disabled={!canStartSelected}
                onClick={() => handleStartAuction(selectedPreset.tier)}
                className="hud-gold-cta h-10 px-6 rounded-full flex items-center justify-center gap-2 text-sm font-bold font-display text-[#3B1E08] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Gavel className="w-4 h-4 shrink-0" />
                <span>
                  {auctionsRemaining <= 0
                    ? 'Günlük İhale Limiti Doldu'
                    : state.cash < selectedPreset.openingBid
                    ? `Nakit Yetersiz (${formatGold(selectedPreset.openingBid)})`
                    : `${selectedPreset.title} İhalesine Başla (${formatGold(selectedPreset.openingBid)})`}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}

            {arenaStage === 'BIDDING' && activeRound && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={
                    state.cash < nextBidRequired || highestBidder === 'player'
                  }
                  onClick={() => handlePlayerBid(1)}
                  className="hud-gold-cta h-10 px-5 rounded-full flex items-center justify-center gap-1.5 text-[13px] font-bold font-display text-[#3B1E08] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Gavel className="w-4 h-4 shrink-0" />
                  <span>
                    {highestBidder === 'player'
                      ? 'Teklif Sende!'
                      : highestBidder === null
                      ? `Açılış (${formatGold(nextBidRequired)})`
                      : `Teklif Ver (${formatGold(nextBidRequired)})`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={state.cash < doubleBidRequired}
                  onClick={() => handlePlayerBid(2)}
                  className="hud-blue-rail-btn h-10 px-4 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  <span>Bastır ({formatGold(doubleBidRequired)})</span>
                </button>

                <button
                  type="button"
                  disabled={highestBidder === 'player'}
                  onClick={handlePlayerFold}
                  title={
                    highestBidder === 'player'
                      ? 'En yüksek teklif sendeyken çekilemezsin'
                      : 'Teklif vermeden çekil ve içindekileri gör'
                  }
                  className="hud-capsule h-10 px-3.5 rounded-full flex items-center justify-center text-xs font-bold text-rose-700 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Pas Geç
                </button>
              </div>
            )}

            {arenaStage === 'RESULT' && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!unlimited && auctionsRemaining <= 0}
                  onClick={() => {
                    soundFX.playClick();
                    setArenaStage('LOBBY');
                  }}
                  className="hud-gold-cta h-10 px-6 rounded-full flex items-center justify-center gap-2 text-sm font-bold font-display text-[#3B1E08] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {unlimited || auctionsRemaining > 0 ? (
                    <>
                      <RotateCcw className="w-4 h-4 shrink-0" />
                      <span>
                        {unlimited
                          ? 'Yeni Sandık Seç'
                          : `Yeni Sandık (${auctionsRemaining} Hak)`}
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>Günlük Limit Doldu</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onBackToTable();
                  }}
                  className="hud-blue-rail-btn h-10 px-4 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>Kart Masası</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Sandık / Mezat Bilgileri Card (Matches Günlük Bilgiler 1:1) */}
        <aside className="hud-cream-panel rounded-2xl overflow-hidden text-[#1E1B18]">
          <div className="bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] border-b-2 border-amber-500 px-3 py-1 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <GoldCrownIcon className="w-5 h-5 shrink-0" />
              <h3 className="text-[13px] font-bold font-display text-[#3B1E08]">
                {arenaStage === 'RESULT' ? 'Hesap Özeti' : 'Sandık Bilgileri'}
              </h3>
            </span>
            <span
              title={marketMeta.description}
              className={`px-1.5 py-0.5 rounded-md border text-[9.5px] font-bold leading-none ${marketMeta.badgeClass}`}
            >
              {marketMeta.shortLabel}
            </span>
          </div>

          {/* LOBBY PANEL INFO */}
          {arenaStage === 'LOBBY' && (
            <div className="p-2.5 space-y-1.5 text-[10.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#3B1E08]">{selectedPreset.title}</span>
                <span className="font-semibold text-[#B45309]">{selectedPreset.riskLabel}</span>
              </div>

              <p className="text-[10px] text-[#5C513D] leading-snug">
                {selectedPreset.subtitle}
              </p>

              <div className="space-y-1 pt-1 border-t border-[#E5DAC1]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#4A4132]">Açılış Teklifi</span>
                  <span className="font-mono-num font-bold text-[#B45309]">
                    {formatGold(selectedPreset.openingBid)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#4A4132]">Artış Adımı</span>
                  <span className="font-mono-num font-bold text-[#1E1B18]">
                    +{formatGold(selectedPreset.bidStep)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#4A4132]">Tahmini Değer</span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    {formatGold(selectedPreset.estimatedMin)} – {formatGold(selectedPreset.estimatedMax)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#4A4132]">Enerji Şansı</span>
                  <span className="font-mono-num font-bold text-amber-700">
                    +%{selectedPreset.energyChancePct} ⚡
                  </span>
                </div>
              </div>

              <div className="pt-1 border-t border-[#E5DAC1] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#4A4132]">
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                    <span>Komisyon (Kredi {creditScore})</span>
                  </span>
                  <span className="font-mono-num font-bold text-emerald-700">%{commissionPct}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#4A4132]">Olası İçerik</span>
                  <span className="font-semibold text-[#3B1E08]">Araç · Altın · Antika</span>
                </div>
              </div>
            </div>
          )}

          {/* BIDDING PANEL INFO */}
          {arenaStage === 'BIDDING' && activeRound && (
            <div className="p-2.5 space-y-1.5 text-[10.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#4A4132]">Güncel Teklif</span>
                <span className="font-mono-num font-bold text-[#B45309]">
                  {formatGold(currentBid > 0 ? currentBid : activeRound.openingBid)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#4A4132]">Artış · Komisyon</span>
                <span className="font-mono-num font-bold text-[#1E1B18]">
                  +{formatGold(activeRound.bidStep)} · %{commissionPct}
                </span>
              </div>

              {/* Visible Clues */}
              <div className="bg-[#FAF4E4] border border-[#E5DAC1] rounded-xl px-2 py-1.5 space-y-1">
                <div className="text-[10px] font-bold text-[#3B1E08] flex items-center gap-1">
                  <Eye className="w-3 h-3 text-[#B45309] shrink-0" />
                  <span>Sandık İpuçları</span>
                </div>
                <ul className="space-y-0.5 text-[9.5px] text-[#4A4132]">
                  {activeRound.visibleClues.map((clue, idx) => (
                    <li key={idx} className="leading-snug flex items-start gap-1">
                      <span className="font-mono-num font-bold text-[#B45309] shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="line-clamp-2">{clue}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Appraiser Report or Button */}
              {appraiserUnlocked ? (
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-2 py-1.5 space-y-0.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-emerald-800">Eksper Tahmini</span>
                    <span className="font-mono-num font-bold text-emerald-700">
                      {activeRound.estimatedRangeText}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-emerald-900 leading-snug line-clamp-2">
                    {activeRound.appraiserHint}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={state.cash < activeRound.appraiserFee}
                  onClick={handleHireAppraiser}
                  className="hud-gold-cta w-full h-8 rounded-xl text-[10.5px] font-bold text-[#3B1E08] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Search className="w-3.5 h-3.5 shrink-0" />
                  <span>Eksper Çağır ({formatGold(activeRound.appraiserFee)})</span>
                </button>
              )}
            </div>
          )}

          {/* RESULT PANEL INFO */}
          {arenaStage === 'RESULT' && resolution && (
            <div className="p-2.5 space-y-1.5 text-[10.5px]">
              {resolution.didWin ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#4A4132]">Ödenen Teklif</span>
                    <span className="font-mono-num font-bold text-rose-600">
                      -{formatGold(resolution.winningBid)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#4A4132]">Eşya Satışı</span>
                    <span className="font-mono-num font-bold text-emerald-700">
                      +{formatGold(resolution.grossValue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#4A4132]">
                      Komisyon (%{commissionPct})
                    </span>
                    <span className="font-mono-num font-bold text-[#B45309]">
                      -{formatGold(resolution.commissionFee)}
                    </span>
                  </div>
                  {resolution.seizedAmount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-rose-700">İcra (%40)</span>
                      <span className="font-mono-num font-bold text-rose-600">
                        -{formatGold(resolution.seizedAmount)}
                      </span>
                    </div>
                  )}
                  <div className="pt-1 border-t border-[#E5DAC1] flex items-center justify-between text-xs">
                    <span className="font-bold text-[#3B1E08]">Net Sonuç</span>
                    <span
                      className={`font-mono-num font-bold ${
                        resolution.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {resolution.netProfit >= 0
                        ? `+${formatGold(resolution.netProfit)}`
                        : formatGold(resolution.netProfit)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#4A4132]">Ödenen</span>
                    <span className="font-mono-num font-bold text-[#1E1B18]">0 Gold</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#4A4132]">Rakibin Teklifi</span>
                    <span className="font-mono-num font-bold text-[#B45309]">
                      {formatGold(resolution.winningBid)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#4A4132]">Sandık Değeri</span>
                    <span className="font-mono-num font-bold text-emerald-700">
                      {formatGold(resolution.grossValue)}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#5C513D] leading-snug pt-1 border-t border-[#E5DAC1]">
                    {resolution.grossValue < resolution.winningBid
                      ? 'Harika hamle! Rakip zarar etti, paran cebinde kaldı.'
                      : 'Temkinli davrandın ve nakdin güvende kaldı.'}
                  </p>
                </div>
              )}

              <div className="pt-1 border-t border-[#E5DAC1] flex items-center justify-between">
                <span className="font-semibold text-[#4A4132]">Kazanılan XP</span>
                <span className="font-mono-num font-bold text-[#B45309]">
                  +{resolution.xpGained} XP
                </span>
              </div>

              {resolution.energyGained > 0 && (
                <div className="rounded-lg bg-amber-100 border border-amber-400 px-2 py-1 text-[10px] font-bold text-[#78350F] flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600 shrink-0" />
                  <span>+1 Enerji Takviyesi Kazandın!</span>
                </div>
              )}
            </div>
          )}
        </aside>
      </main>

      {/* 3. BOTTOM NAVIGATION DOCK (3 Rivals + Player Status) & SON TEKLİFLER */}
      <footer className="shrink-0 flex items-end justify-between gap-3 h-[84px]">
        {/* Left-Center 4 Glossy Cards: 3 Rivals + Your Bid Status */}
        <div className="grid grid-cols-4 gap-2.5 shrink-0">
          {DEFAULT_RIVALS_PREVIEW.map((rivalMeta) => {
            const activeRival = activeRound?.rivals.find((r) => r.id === rivalMeta.id);
            const isLeader = arenaStage !== 'LOBBY' && highestBidder === rivalMeta.id;
            const isFolded = arenaStage !== 'LOBBY' && Boolean(foldedRivals[rivalMeta.id]);
            const lastBid = rivalLastBids[rivalMeta.id];

            return (
              <div
                key={rivalMeta.id}
                className={`w-[126px] h-[74px] rounded-2xl px-2 py-1.5 flex items-center gap-1.5 border-2 transition-all ${
                  isLeader
                    ? 'bg-gradient-to-b from-[#1E3A5F] to-[#0F2442] border-amber-300 text-white shadow-[0_4px_0_#92400E,0_8px_18px_rgba(15,23,42,0.35)]'
                    : isFolded
                    ? 'hud-dock-card opacity-55'
                    : 'hud-dock-card'
                }`}
              >
                <RivalAvatarIcon rivalId={rivalMeta.id} />
                <div className="min-w-0 leading-tight text-left">
                  <div
                    className={`text-[10.5px] font-bold font-display truncate ${
                      isLeader ? 'text-amber-300' : 'text-[#1E1B18]'
                    }`}
                  >
                    {activeRival?.name ?? rivalMeta.name}
                  </div>
                  <div
                    className={`text-[9.5px] font-mono-num font-bold truncate mt-0.5 ${
                      isLeader
                        ? 'text-emerald-300'
                        : isFolded
                        ? 'text-rose-600'
                        : 'text-[#B45309]'
                    }`}
                  >
                    {arenaStage === 'LOBBY'
                      ? rivalMeta.role
                      : isLeader
                      ? `Önde · ${formatGold(currentBid)}`
                      : isFolded
                      ? 'Çekildi'
                      : lastBid
                      ? formatGold(lastBid)
                      : 'Hazır'}
                  </div>
                </div>
              </div>
            );
          })}

          {/* 4th Card: Player Status Card */}
          <div
            className={`w-[126px] h-[74px] rounded-2xl px-2 py-1.5 flex items-center gap-1.5 border-2 transition-all ${
              arenaStage !== 'LOBBY' && highestBidder === 'player'
                ? 'bg-gradient-to-b from-[#065F46] to-[#064E3B] border-amber-300 text-white shadow-[0_4px_0_#022C22,0_8px_18px_rgba(15,23,42,0.35)]'
                : 'hud-dock-card'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-amber-400 border-2 border-amber-100 flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4 text-[#3B1E08]" />
            </div>
            <div className="min-w-0 leading-tight text-left">
              <div
                className={`text-[10.5px] font-bold font-display truncate ${
                  arenaStage !== 'LOBBY' && highestBidder === 'player'
                    ? 'text-amber-300'
                    : 'text-[#1E1B18]'
                }`}
              >
                {state.playerName || 'Sen'}
              </div>
              <div
                className={`text-[9.5px] font-mono-num font-bold truncate mt-0.5 ${
                  arenaStage !== 'LOBBY' && highestBidder === 'player'
                    ? 'text-emerald-200'
                    : 'text-emerald-700'
                }`}
              >
                {arenaStage === 'LOBBY'
                  ? 'Teklife Hazır'
                  : highestBidder === 'player'
                  ? `Önde · ${formatGold(currentBid)}`
                  : 'Sıranı Bekle'}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-Right Son Teklifler Feed (Exact match to Son Olaylar) */}
        <div className="hud-cream-panel w-[275px] rounded-2xl overflow-hidden shrink-0">
          <div className="w-full bg-gradient-to-r from-[#7C3AED] to-[#4C1D95] text-white px-3 py-1 flex items-center justify-between gap-2 border-b border-amber-300/60">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold font-display">
              <Megaphone className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Son Teklifler</span>
            </span>
            <span className="text-[10px] font-mono-num text-amber-200 font-bold">
              {arenaStage === 'BIDDING' ? `${timeLeftSec} sn` : 'Canlı'}
            </span>
          </div>

          <div className="px-2.5 py-1.5 h-[48px] flex flex-col justify-center space-y-0.5 text-[10px]">
            {bidFeed.slice(0, 2).map((entry, idx) => (
              <div
                key={idx}
                className={`truncate ${
                  idx === 0 ? 'font-bold text-[#3B1E08]' : 'font-medium text-[#6E624C]'
                }`}
              >
                {entry}
              </div>
            ))}
          </div>
        </div>
      </footer>

      {/* Optional Sandık Rehberi Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {showRulesModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-2.5 sm:p-4"
                onClick={() => setShowRulesModal(false)}
              >
                <motion.div
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.96, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="hud-cream-panel w-full max-w-md max-h-[95dvh] overflow-y-auto overscroll-contain rounded-2xl sm:rounded-3xl p-4 sm:p-5 text-[#1E1B18] space-y-2.5 sm:space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-bold font-display text-[#3B1E08] flex items-center gap-2">
                      <Gavel className="w-5 h-5 text-[#B45309] shrink-0" />
                      <span>Gizemli Depo Savaşları Rehberi</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowRulesModal(false)}
                      className="w-8 h-8 rounded-full bg-[#EFE5CE] hover:bg-[#E5DAC1] flex items-center justify-center text-[#3B1E08] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <ul className="space-y-1.5 sm:space-y-2 text-xs text-[#4A4132] leading-relaxed">
                    <li>
                      <strong>1. Sandık Seçimi:</strong> Ortadaki 3 gizemli sandıktan bütçene uygun olanı seçip açık artırmayı başlatırsın.
                    </li>
                    <li>
                      <strong>2. Canlı Teklif:</strong> Her yeni teklifte süre <strong>{BID_RESET_SECONDS} sn</strong> yenilenir. Sadece elindeki <strong>Nakit</strong> ile teklif verebilirsin.
                    </li>
                    <li>
                      <strong>3. Eksper & İpuçları:</strong> Sağdaki ipuçlarını okuyabilir veya <strong>Eksper Çağır</strong> ile sandığın tahmini değer aralığını açabilirsin.
                    </li>
                    <li>
                      <strong>4. Rakipler & Blöf:</strong> Fırsatçı Berk sık blöf yapar; Antikacı Selin ve Kuyumcu Kemal değerli sandıklarda sona kadar yarışır.
                    </li>
                  </ul>
                  <button
                    type="button"
                    onClick={() => setShowRulesModal(false)}
                    className="hud-gold-cta w-full h-10 rounded-xl font-bold text-xs text-[#3B1E08] cursor-pointer"
                  >
                    Anladım, Sandığa Dön
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
