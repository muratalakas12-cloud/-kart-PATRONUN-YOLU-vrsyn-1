import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Flag,
  Landmark,
  Lock,
  Scale,
  Sparkles,
  Swords,
  TrendingDown,
  Trophy,
  X,
} from 'lucide-react';
import {
  CITY_UNLOCK_DAY,
  CityDistrictId,
  GameState,
  MAX_ENERGY,
  TURKEY_UNLOCK_DAY,
} from '../types/game';
import {
  CITY_DISTRICT_CATALOG,
  CITY_DISTRICT_IDS,
  CityDuelCardOption,
  CityDuelRoundSpec,
  checkCityDistrictRequirement,
  checkDistrictPrerequisites,
  generateCityDuelRounds,
  getCityPortfolioSummary,
  getCityShareCost,
  getPlayerDuelTacticalBonus,
} from '../engine/cityEngine';
import { getMarketConditionMeta, getTotalDebt } from '../engine/gameEngine';
import { formatGold } from '../utils/format';
import { soundFX } from '../utils/sound';
import { BlueBankIcon, CashStack3DIcon, EnergyBolt3DIcon, GoldCoinsIcon, RedWalletIcon } from './GameIcons';

interface CityDominationScreenProps {
  state: GameState;
  energy: number;
  unlimitedEnergy: boolean;
  avatarSrc: string;
  onBackToTable: () => void;
  onOpenBank: () => void;
  onOpenDebts: () => void;
  onBuyShare: (districtId: CityDistrictId) => void;
  onResolveDuel: (districtId: CityDistrictId, won: boolean) => void;
  onGoToTurkeyMap: () => void;
}

function DistrictEmblemArtwork({
  id,
  conquered,
  className = 'w-11 h-11',
}: {
  id: CityDistrictId;
  conquered: boolean;
  className?: string;
}) {
  const strokeMain = conquered ? '#065F46' : '#3B1E08';

  if (id === 'carsi') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="10" y="30" width="44" height="24" rx="4" fill="#FDE68A" stroke={strokeMain} strokeWidth="2.4" />
        <path d="M14 30 C14 16 26 14 32 14 C38 14 50 16 50 30 Z" fill="#F59E0B" stroke={strokeMain} strokeWidth="2.4" />
        <path d="M22 30 C22 20 27 16 32 16 C37 16 42 20 42 30" fill="#FEF3C7" stroke={strokeMain} strokeWidth="1.8" />
        <rect x="25" y="38" width="14" height="16" rx="3" fill="#92400E" />
        <circle cx="32" cy="11" r="3" fill="#FEF08A" stroke={strokeMain} strokeWidth="1.6" />
      </svg>
    );
  }
  if (id === 'sanayi') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="12" y="12" width="8" height="20" rx="2" fill="#FB923C" stroke={strokeMain} strokeWidth="2" />
        <rect x="24" y="16" width="8" height="16" rx="2" fill="#F97316" stroke={strokeMain} strokeWidth="2" />
        <path d="M10 30 L24 24 L24 30 L38 24 L38 30 L54 24 V52 H10 Z" fill="#FED7AA" stroke={strokeMain} strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="44" cy="41" r="6" fill="#EA580C" stroke={strokeMain} strokeWidth="2" />
        <circle cx="44" cy="41" r="2.2" fill="#FFF7ED" />
      </svg>
    );
  }
  if (id === 'liman') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M12 42 H52 L47 51 H17 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="18" y="31" width="14" height="11" rx="2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
        <rect x="34" y="31" width="12" height="11" rx="2" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" />
        <path d="M16 28 V14 H42" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="39" y1="14" x2="39" y2="27" stroke="#FACC15" strokeWidth="2.4" />
        <path d="M8 54 Q20 50 32 54 T56 54" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'teknokent') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="14" y="22" width="36" height="30" rx="6" fill="#DDD6FE" stroke="#4C1D95" strokeWidth="2.4" />
        <path d="M10 24 L32 11 L54 24 Z" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="32" cy="36" r="8" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="32" cy="36" r="3" fill="#FEF08A" />
        <line x1="32" y1="24" x2="32" y2="28" stroke="#4C1D95" strokeWidth="2" />
        <line x1="20" y1="36" x2="24" y2="36" stroke="#4C1D95" strokeWidth="2" />
        <line x1="40" y1="36" x2="44" y2="36" stroke="#4C1D95" strokeWidth="2" />
      </svg>
    );
  }
  if (id === 'finans') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M10 24 L32 10 L54 24 Z" fill="#10B981" stroke="#064E3B" strokeWidth="2.4" strokeLinejoin="round" />
        <rect x="13" y="24" width="38" height="24" fill="#ECFDF5" stroke="#064E3B" strokeWidth="2.2" />
        <rect x="18" y="27" width="5" height="18" rx="1" fill="#34D399" stroke="#064E3B" strokeWidth="1.4" />
        <rect x="29.5" y="27" width="5" height="18" rx="1" fill="#34D399" stroke="#064E3B" strokeWidth="1.4" />
        <rect x="41" y="27" width="5" height="18" rx="1" fill="#34D399" stroke="#064E3B" strokeWidth="1.4" />
        <rect x="9" y="48" width="46" height="6" rx="2" fill="#059669" stroke="#064E3B" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="18" y="16" width="28" height="38" rx="4" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.4" />
      <rect x="23" y="22" width="6" height="6" rx="1.2" fill="#FEF08A" />
      <rect x="35" y="22" width="6" height="6" rx="1.2" fill="#FEF08A" />
      <rect x="23" y="32" width="6" height="6" rx="1.2" fill="#E0F2FE" />
      <rect x="35" y="32" width="6" height="6" rx="1.2" fill="#E0F2FE" />
      <rect x="27" y="43" width="10" height="11" rx="2" fill="#0F172A" />
      <path d="M22 15 L25 7 L32 12 L39 7 L42 15 Z" fill="#FACC15" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function RivalPatronPortrait({
  id,
  className = 'w-14 h-14',
}: {
  id: CityDistrictId;
  className?: string;
}) {
  const palette: Record<CityDistrictId, { bg: string; suit: string; hair: string; accent: string }> = {
    carsi: { bg: '#FEF3C7', suit: '#92400E', hair: '#451A03', accent: '#F59E0B' },
    sanayi: { bg: '#FFEDD5', suit: '#334155', hair: '#64748B', accent: '#F97316' },
    liman: { bg: '#E0F2FE', suit: '#0F172A', hair: '#1E293B', accent: '#38BDF8' },
    teknokent: { bg: '#EDE9FE', suit: '#5B21B6', hair: '#3B0764', accent: '#A78BFA' },
    finans: { bg: '#D1FAE5', suit: '#064E3B', hair: '#0F172A', accent: '#10B981' },
    merkez_plaza: { bg: '#FFE4E6', suit: '#7F1D1D', hair: '#E2E8F0', accent: '#FACC15' },
  };
  const p = palette[id];

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="16" fill={p.bg} stroke={p.accent} strokeWidth="2.5" />
      {/* Suit & Tie */}
      <path d="M12 60 C14 44 22 40 32 40 C42 40 50 44 52 60 Z" fill={p.suit} />
      <polygon points="32,40 28,48 32,58 36,48" fill={p.accent} />
      {/* Face */}
      <circle cx="32" cy="26" r="11.5" fill="#FDE2C8" stroke="#92400E" strokeWidth="1.4" />
      {/* Hair / Hat */}
      {id === 'liman' ? (
        <path d="M18 22 C20 13 44 13 46 22 Z" fill="#0F172A" stroke="#FACC15" strokeWidth="1.5" />
      ) : id === 'merkez_plaza' ? (
        <>
          <path d="M20 23 C22 14 42 14 44 23 Z" fill={p.hair} />
          <path d="M23 14 L26 8 L32 12 L38 8 L41 14 Z" fill="#FACC15" stroke="#78350F" strokeWidth="1.3" />
        </>
      ) : (
        <path d="M20 24 C20 13 44 13 44 24 C40 19 24 19 20 24 Z" fill={p.hair} />
      )}
      {/* Eyes & Expression */}
      <circle cx="27.5" cy="26.5" r="1.6" fill="#1E1B18" />
      <circle cx="36.5" cy="26.5" r="1.6" fill="#1E1B18" />
      {id === 'teknokent' && (
        <g stroke="#1E1B18" strokeWidth="1.4" fill="none">
          <rect x="23.5" y="23.5" width="7.5" height="5.5" rx="1.5" />
          <rect x="33" y="23.5" width="7.5" height="5.5" rx="1.5" />
          <line x1="31" y1="26" x2="33" y2="26" />
        </g>
      )}
      {id === 'carsi' && (
        <path d="M26 31 Q32 29 38 31" stroke="#451A03" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      )}
      <path d="M28 32.5 Q32 35 36 32.5" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

interface DuelModalProps {
  districtId: CityDistrictId;
  tacticalBonus: number;
  isRetry: boolean;
  retryCost: number;
  onFinish: (won: boolean) => void;
  onClose: () => void;
}

function CityDuelModal({
  districtId,
  tacticalBonus,
  isRetry,
  retryCost,
  onFinish,
  onClose,
}: DuelModalProps) {
  const meta = CITY_DISTRICT_CATALOG[districtId];
  const [rounds] = useState<CityDuelRoundSpec[]>(() => generateCityDuelRounds(districtId));
  const [roundIdx, setRoundIdx] = useState(0);
  const [history, setHistory] = useState<
    Array<{
      roundNumber: number;
      picked: CityDuelCardOption;
      playerTotal: number;
      bossPower: number;
      wonRound: boolean;
    }>
  >([]);

  const playerWins = history.filter((h) => h.wonRound).length;
  const bossWins = history.filter((h) => !h.wonRound).length;
  const duelFinished = playerWins >= 2 || bossWins >= 2 || history.length >= 3;
  const didWinDuel = playerWins >= 2;
  const currentRound = rounds[Math.min(roundIdx, rounds.length - 1)];

  const handlePickCard = (opt: CityDuelCardOption) => {
    if (duelFinished) return;
    soundFX.playEnvelopeOpen();
    const playerTotal = opt.basePower + tacticalBonus;
    const wonRound = playerTotal >= currentRound.bossPower;
    const nextHist = [
      ...history,
      {
        roundNumber: currentRound.roundNumber,
        picked: opt,
        playerTotal,
        bossPower: currentRound.bossPower,
        wonRound,
      },
    ];
    setHistory(nextHist);

    const nextPlayerWins = nextHist.filter((h) => h.wonRound).length;
    const nextBossWins = nextHist.filter((h) => !h.wonRound).length;
    const isNowDone = nextPlayerWins >= 2 || nextBossWins >= 2 || nextHist.length >= 3;

    if (isNowDone) {
      if (nextPlayerWins >= 2) {
        soundFX.playVictory();
      } else {
        soundFX.playDebtAlert();
      }
    } else {
      setRoundIdx((prev) => prev + 1);
    }
  };

  const lastEntry = history[history.length - 1] ?? null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#04111F]/84"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
        className="w-full max-w-xl max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18]"
      >
        <div className="relative overflow-hidden modal-header-3d text-white px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Swords className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                3 Kartlı Patron Düellosu · {meta.shortName}
              </div>
              <h3 className="text-sm sm:text-base font-bold font-display truncate">
                Rakip: {meta.rivalName}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono-num text-xs font-extrabold px-2.5 py-1 rounded-lg bg-black/30 border border-amber-300/60 text-amber-200">
              Sen {playerWins} — {bossWins} Rakip
            </span>
            {!duelFinished && history.length === 0 && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Düellodan Vazgeç"
                className="modal-close-3d w-8 h-8 rounded-full flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0 p-3.5 sm:p-4 space-y-3 overflow-y-auto overscroll-contain modal-body-3d">
          {/* Rival Header & Tactical Bonus Row */}
          <div className="modal-card-3d rounded-2xl p-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <RivalPatronPortrait id={districtId} className="w-12 h-12 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1E1B18] truncate">
                  {meta.rivalName} · {meta.rivalTitle}
                </div>
                <p className="text-[11px] text-[#5C513D] leading-snug line-clamp-2">
                  &ldquo;{meta.rivalQuote}&rdquo;
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] font-bold text-[#6E624C]">Taktik Avantajın</div>
              <div className="text-sm font-mono-num font-extrabold text-emerald-700">
                +{tacticalBonus} Güç
              </div>
            </div>
          </div>

          {lastEntry && (
            <div
              className={`rounded-xl border-2 px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                lastEntry.wonRound
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <span className="font-bold truncate">
                {lastEntry.roundNumber}. Tur: {lastEntry.picked.suitSymbol} {lastEntry.picked.label}
              </span>
              <span className="font-mono-num font-extrabold whitespace-nowrap shrink-0">
                {lastEntry.playerTotal} vs {lastEntry.bossPower} ·{' '}
                {lastEntry.wonRound ? 'Tur Senin!' : 'Rakip Aldı'}
              </span>
            </div>
          )}

          {!duelFinished ? (
            <>
              {/* Active Round Boss Hamle */}
              <div className="rounded-2xl bg-gradient-to-r from-[#172554] via-[#1E3A8A] to-[#0F2442] border-2 border-amber-300/80 px-3.5 py-2.5 text-white flex items-center justify-between gap-3 shadow-md">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    {currentRound.roundNumber}. Tur · Rakip Hamlesi
                  </div>
                  <div className="text-sm font-bold font-display">
                    {currentRound.bossCardTitle}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] text-sky-200 font-semibold">Hedef Güç</div>
                  <div className="text-lg font-mono-num font-extrabold text-amber-300">
                    {currentRound.bossPower}
                  </div>
                </div>
              </div>

              {/* 3 Selectable Strategy Cards */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#4A4132] flex items-center justify-between">
                  <span>{currentRound.roundNumber}. Tur Kartını Seç (2 Tur Alan Kazanır)</span>
                  {isRetry && history.length === 0 && retryCost > 0 && (
                    <span className="font-mono-num text-[11px] text-rose-700">
                      Masa Ücreti: -{formatGold(retryCost)}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {currentRound.playerOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePickCard(opt)}
                      className="group modal-card-3d rounded-2xl p-2.5 flex flex-col items-center justify-between gap-2 text-center hover:-translate-y-1 hover:border-amber-500 active:translate-y-0.5 transition-all cursor-pointer min-h-[128px]"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#172554] to-[#1E3A8A] border-2 border-amber-300 flex items-center justify-center text-lg font-bold text-amber-300 shadow">
                        {opt.suitSymbol}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold font-display text-[#1E1B18] leading-tight">
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-[#6E624C] leading-tight">
                          {opt.styleHint}
                        </div>
                      </div>
                      <span className="text-[10.5px] font-bold text-amber-800 group-hover:text-amber-600">
                        Kartı Aç →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div
              className={`rounded-2xl border-2 p-4 text-center space-y-2 ${
                didWinDuel
                  ? 'bg-gradient-to-b from-emerald-50 to-amber-50 border-emerald-400'
                  : 'bg-gradient-to-b from-rose-50 to-amber-50 border-rose-300'
              }`}
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white border-2 border-amber-300 shadow">
                {didWinDuel ? (
                  <Trophy className="w-6 h-6 text-emerald-600" />
                ) : (
                  <Swords className="w-6 h-6 text-rose-600" />
                )}
              </div>
              <h4 className="text-lg font-extrabold font-display text-[#1E1B18]">
                {didWinDuel ? `${meta.shortName} Fethedildi!` : 'Rakip Masayı Kazandı'}
              </h4>
              <p className="text-xs text-[#4A4132]">
                {didWinDuel
                  ? `Tebrikler! +${formatGold(
                      Math.round((meta.dailyDividend * 1.5) / 100) * 100
                    )} fetih bonusu ve günlük +${formatGold(meta.dailyDividend)} şehir temettüsü açıldı.`
                  : 'Hisselerin (%100) sende kalmaya devam ediyor. İstediğin zaman tekrar meydan okuyabilirsin.'}
              </p>
              <button
                type="button"
                onClick={() => onFinish(didWinDuel)}
                className="hud-gold-cta w-full min-h-[44px] px-5 py-2 rounded-xl text-[#3B1E08] font-bold font-display text-sm cursor-pointer"
              >
                {didWinDuel ? 'Zaferi Onayla ve Ödülü Al' : 'Haritaya Dön'}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export function CityDominationScreen({
  state,
  energy,
  unlimitedEnergy,
  avatarSrc,
  onBackToTable,
  onOpenBank,
  onOpenDebts,
  onBuyShare,
  onResolveDuel,
  onGoToTurkeyMap,
}: CityDominationScreenProps) {
  const [selectedId, setSelectedId] = useState<CityDistrictId>('carsi');
  const [activeDuelId, setActiveDuelId] = useState<CityDistrictId | null>(null);

  const city = state.cityDomination;
  const marketCondition = state.marketCondition ?? 'NORMAL';
  const marketMeta = getMarketConditionMeta(marketCondition);
  const totalDebt = getTotalDebt(state.debts);
  const portfolio = useMemo(
    () => getCityPortfolioSummary(city, marketCondition),
    [city, marketCondition]
  );

  const selectedMeta = CITY_DISTRICT_CATALOG[selectedId];
  const selectedProg = city?.districts[selectedId] ?? {
    id: selectedId,
    sharesBought: 0,
    conquered: false,
    duelAttempts: 0,
  };
  const prereq = checkDistrictPrerequisites(city, selectedId);
  const req = checkCityDistrictRequirement(state, selectedId);
  const { cost: shareCost, isCrisisDiscount } = getCityShareCost(selectedId, marketCondition);
  const totalLiquid = state.cash + state.bankBalance;
  const canAffordShare = totalLiquid >= shareCost;
  const retryCost = selectedProg.duelAttempts > 0 ? selectedMeta.duelRetryCost : 0;
  const canAffordDuel = totalLiquid >= retryCost;
  const tacticalBonus = getPlayerDuelTacticalBonus(state);

  const activeDuelProg = activeDuelId ? city?.districts[activeDuelId] : null;
  const activeDuelRetryCost =
    activeDuelId && (activeDuelProg?.duelAttempts ?? 0) > 0
      ? CITY_DISTRICT_CATALOG[activeDuelId].duelRetryCost
      : 0;

  return (
    <div className="flex flex-col justify-between h-full w-full gap-2">
      {/* TOP CITY HUD BAR */}
      <header className="flex items-center justify-between gap-2 shrink-0 h-[50px]">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onBackToTable();
            }}
            className="hud-dark-btn-3d h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-amber-200 text-xs font-bold cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Masaya Dön</span>
          </button>

          <div className="hud-profile-3d h-9 pl-1 pr-3 rounded-full flex items-center gap-2 text-white shrink-0">
            <img
              src={avatarSrc}
              alt={state.playerName}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-amber-300"
            />
            <span className="text-xs font-bold font-display whitespace-nowrap">
              Şehir Hakimiyeti · {portfolio.conqueredCount}/{portfolio.totalCount}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenBank();
            }}
            className="hud-capsule-3d h-9 px-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
            title="Bankayı Aç"
          >
            <CashStack3DIcon className="w-4 h-4 shrink-0" />
            <span className="font-mono-num text-[11px] font-bold text-[#1E1B18]">
              {formatGold(state.cash)}
            </span>
            <span className="text-[#857860] text-[10px]">·</span>
            <BlueBankIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono-num text-[11px] font-bold text-sky-800">
              {formatGold(state.bankBalance)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenDebts();
            }}
            className="hud-capsule-3d h-9 px-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
            title="Borçları Aç"
          >
            <RedWalletIcon className="w-4 h-4 shrink-0" />
            <span
              className={`font-mono-num text-[11px] font-bold ${
                totalDebt > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {formatGold(totalDebt)}
            </span>
          </button>

          <div className="hud-capsule h-9 px-2.5 rounded-full flex items-center gap-1.5">
            <EnergyBolt3DIcon
              mode={unlimitedEnergy ? 'unlimited' : energy <= 0 ? 'empty' : 'normal'}
              className="w-4 h-4 shrink-0"
            />
            <span className="font-mono-num text-[11px] font-bold text-[#1E1B18]">
              {unlimitedEnergy ? '∞' : `${energy}/${MAX_ENERGY}`}
            </span>
          </div>
        </div>
      </header>

      {/* MAIN 2-COLUMN CITY STAGE */}
      <main className="flex-1 min-h-0 grid grid-cols-[1fr_312px] gap-3 items-stretch">
        {/* LEFT: METROPOLIS 6-DISTRICT MAP BOARD */}
        <section className="relative rounded-3xl border-2 border-amber-300/75 bg-[#07261C]/72 backdrop-blur-[2px] shadow-[0_8px_0_#041510,0_18px_36px_rgba(0,0,0,0.42)] p-3 flex flex-col justify-between overflow-hidden">
          {/* Top Map Strip */}
          <div className="flex items-center justify-between gap-2 text-white shrink-0">
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold text-amber-300">
                {state.day}. Gün · Piyasa: {marketMeta.shortLabel}
                {isCrisisDiscount ? ' (-%20 Hisse İndirimi Aktif)' : ''}
              </div>
              <h2 className="text-base font-extrabold font-display leading-tight">
                Metropol Bölge Haritası
              </h2>
            </div>

            <div className="flex items-center gap-3 shrink-0 text-right">
              <div>
                <div className="text-[10px] text-emerald-200 font-semibold">Günlük Temettü</div>
                <div className="font-mono-num text-sm font-extrabold text-emerald-300">
                  +{formatGold(portfolio.effectiveDailyDividend)}
                </div>
              </div>
              {state.turkey?.unlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onGoToTurkeyMap();
                  }}
                  className="hud-gold-cta px-3 py-1.5 rounded-xl text-[#3B1E08] font-bold font-display text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5 text-red-700" />
                  <span>Türkiye Haritası</span>
                </button>
              ) : (
                <div className="text-[10.5px] font-semibold text-amber-100/90 max-w-[160px] leading-tight">
                  {portfolio.completed
                    ? `6/6 Tamam ✓ · ${TURKEY_UNLOCK_DAY}. Günde Türkiye Açılır`
                    : `Türkiye Kapısı: 6/6 Bölge (${portfolio.conqueredCount}/6)`}
                </div>
              )}
            </div>
          </div>

          {/* 6 District Interactive Grid with Progression Flow */}
          <div className="relative flex-1 min-h-0 grid grid-cols-3 grid-rows-2 gap-2.5 py-2">
            {CITY_DISTRICT_IDS.map((id) => {
              const meta = CITY_DISTRICT_CATALOG[id];
              const prog = city?.districts[id] ?? {
                id,
                sharesBought: 0,
                conquered: false,
                duelAttempts: 0,
              };
              const distPrereq = checkDistrictPrerequisites(city, id);
              const isSelected = selectedId === id;
              const isReadyForDuel = !prog.conquered && prog.sharesBought >= 3;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setSelectedId(id);
                  }}
                  className={`relative rounded-2xl p-2.5 flex flex-col justify-between text-left transition-all cursor-pointer border-2 ${
                    prog.conquered
                      ? 'bg-gradient-to-b from-[#ECFDF5] via-[#D1FAE5] to-[#A7F3D0] border-emerald-400 text-[#064E3B] shadow-[0_4px_0_#059669]'
                      : !distPrereq.unlocked
                      ? 'bg-gradient-to-b from-[#FFFDF7]/90 to-[#EDE2C9]/90 border-[#D5C6A5] text-[#5C513D] opacity-85 shadow-[0_3px_0_#B5A584]'
                      : isReadyForDuel
                      ? 'bg-gradient-to-b from-[#FEF9C3] via-[#FEF08A] to-[#FDE047] border-amber-500 text-[#3B1E08] shadow-[0_4px_0_#B45309]'
                      : 'bg-gradient-to-b from-[#FFFFFF] via-[#FFF9EB] to-[#FDEAC5] border-amber-300 text-[#1E1B18] shadow-[0_4px_0_#C2841B]'
                  } ${isSelected ? 'ring-3 ring-white scale-[1.015]' : 'hover:brightness-103'}`}
                >
                  {/* Top Row: Index + District Artwork */}
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold opacity-75">
                        0{meta.order} · {prog.conquered ? 'Fethedildi' : !distPrereq.unlocked ? 'Kilitli' : isReadyForDuel ? 'Düelloya Hazır' : `Hisse ${prog.sharesBought}/3`}
                      </div>
                      <div className="text-xs font-extrabold font-display leading-tight line-clamp-2 mt-0.5">
                        {meta.shortName}
                      </div>
                    </div>

                    <div className="relative shrink-0">
                      <DistrictEmblemArtwork
                        id={id}
                        conquered={prog.conquered}
                        className="w-10 h-10 drop-shadow-sm"
                      />
                      {prog.conquered ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 fill-white absolute -top-1 -right-1" />
                      ) : !distPrereq.unlocked ? (
                        <Lock className="w-4 h-4 text-[#6E624C] fill-[#FFFDF7] absolute -top-1 -right-1" />
                      ) : null}
                    </div>
                  </div>

                  {/* Bottom Row: 3-Segment Share Bar + Dividend */}
                  <div className="w-full space-y-1">
                    <div className="grid grid-cols-3 gap-1">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full ${
                            prog.conquered
                              ? 'bg-emerald-600'
                              : prog.sharesBought >= step
                              ? 'bg-amber-500'
                              : 'bg-black/15'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono-num font-bold">
                      <span>+{formatGold(meta.dailyDividend)}/gün</span>
                      <span>
                        {prog.conquered
                          ? 'Aktif ✓'
                          : isReadyForDuel
                          ? `Güç ${meta.bossPower}`
                          : meta.rivalName.split(' ')[0]}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Buff Summary Bar */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-amber-100/95 border-t border-white/15 pt-1.5 shrink-0">
            <span className="truncate">
              {portfolio.conqueredCount === 0
                ? `${CITY_UNLOCK_DAY}. Gün ve sonrası: İlk olarak Eski Çarşı hissesi alarak şehir fethine başla.`
                : `Aktif Güçler: Kart Nakit +%${portfolio.cashBonusPct} · Depo +%${portfolio.auctionLootBonusPct} · XP +%${portfolio.xpBonusPct} · Banka +%${portfolio.bankInterestBonusPct} · Kriz Kalkanı -%${portfolio.crisisDamageReductionPct}`}
            </span>
            <span className="font-mono-num font-bold text-amber-300 shrink-0">
              Toplam Kazanç: {formatGold(city?.totalIncomeCollected ?? 0)}
            </span>
          </div>
        </section>

        {/* RIGHT: SELECTED DISTRICT INSPECTOR & ACTION PANEL */}
        <aside className="hud-cream-panel rounded-3xl overflow-hidden flex flex-col text-[#1E1B18]">
          <div
            className={`relative overflow-hidden px-3.5 py-2.5 flex items-center justify-between gap-2 text-white shrink-0 ${
              selectedProg.conquered
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 border-b-2 border-amber-300'
                : 'modal-header-3d'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                0{selectedMeta.order}. Bölge Dosyası
              </div>
              <h3 className="text-sm font-extrabold font-display truncate">
                {selectedMeta.name}
              </h3>
            </div>
            <DistrictEmblemArtwork
              id={selectedId}
              conquered={selectedProg.conquered}
              className="w-9 h-9 shrink-0"
            />
          </div>

          <div className="flex-1 min-h-0 p-3 space-y-2.5 overflow-y-auto modal-body-3d flex flex-col justify-between">
            <div className="space-y-2.5">
              {/* Rival Patron Strip */}
              <div className="modal-card-3d rounded-2xl p-2.5 flex items-center gap-2.5">
                <RivalPatronPortrait id={selectedId} className="w-12 h-12 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#6E624C]">
                    {selectedMeta.rivalTitle}
                  </div>
                  <div className="text-xs font-extrabold text-[#1E1B18] truncate">
                    {selectedMeta.rivalName}
                  </div>
                  <p className="text-[10.5px] text-[#5C513D] leading-snug line-clamp-2 mt-0.5">
                    &ldquo;{selectedMeta.rivalQuote}&rdquo;
                  </p>
                </div>
              </div>

              {/* 3-Step Conquest Checklist */}
              <div className="modal-card-3d rounded-2xl p-2.5 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#4A4132]">1. Ön Koşul</span>
                  <span
                    className={`font-bold text-right ${
                      prereq.unlocked ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {prereq.unlocked ? 'Hazır ✓' : prereq.reason}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#4A4132]">2. Bölge Şartı</span>
                  <span
                    className={`font-mono-num font-bold text-right ${
                      req.met ? 'text-emerald-700' : 'text-amber-800'
                    }`}
                  >
                    {req.currentLabel}
                  </span>
                </div>
                {!req.met && (
                  <div className="text-[10px] text-[#6E624C] leading-tight">
                    Gereken: {selectedMeta.requirementLabel}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#EAE0CA]">
                  <span className="font-bold text-[#4A4132]">3. Hisse Kontrolü</span>
                  <span className="font-mono-num font-bold text-[#1E1B18]">
                    {selectedProg.sharesBought} / 3 Pay
                  </span>
                </div>
              </div>

              {/* Reward & Passive Buff Box */}
              <div className="panel-row-3d rounded-2xl p-2.5 space-y-1 text-[11px]">
                <div className="flex items-center justify-between font-bold text-emerald-800">
                  <span className="inline-flex items-center gap-1">
                    <GoldCoinsIcon className="w-4 h-4" />
                    <span>Günlük Şehir Temettüsü</span>
                  </span>
                  <span className="font-mono-num">+{formatGold(selectedMeta.dailyDividend)}</span>
                </div>
                <div className="text-[10.5px] font-semibold text-[#4A4132] leading-snug">
                  <Sparkles className="w-3 h-3 inline text-amber-600 mr-1" />
                  {selectedMeta.buffLabel}
                </div>
              </div>
            </div>

            {/* Primary CTA */}
            <div className="space-y-1.5 pt-1 shrink-0">
              {selectedProg.conquered ? (
                <div className="w-full rounded-2xl bg-emerald-100 border-2 border-emerald-400 px-3 py-2.5 text-center text-xs font-extrabold text-emerald-900">
                  ✓ Bölge Senin Kontrolünde (Gün {selectedProg.conqueredDay ?? state.day})
                </div>
              ) : selectedProg.sharesBought >= 3 ? (
                <button
                  type="button"
                  disabled={!prereq.unlocked || !canAffordDuel}
                  onClick={() => {
                    soundFX.playClick();
                    setActiveDuelId(selectedId);
                  }}
                  className="hud-gold-cta w-full min-h-[44px] px-4 py-2 rounded-2xl text-[#3B1E08] font-bold font-display text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Swords className="w-4 h-4 text-[#92400E]" />
                  <span>
                    {retryCost > 0
                      ? `Tekrar Düello (-${formatGold(retryCost)})`
                      : 'Patron Düellosuna Başla!'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!prereq.unlocked || !req.met || !canAffordShare}
                  onClick={() => {
                    soundFX.playTreasureChime();
                    onBuyShare(selectedId);
                  }}
                  className="hud-gold-cta w-full min-h-[44px] px-4 py-2 rounded-2xl text-[#3B1E08] font-bold font-display text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Coins className="w-4 h-4 text-[#92400E]" />
                  <span>
                    Hisse Al ({selectedProg.sharesBought + 1}/3) · -{formatGold(shareCost)}
                  </span>
                </button>
              )}

              {!selectedProg.conquered && isCrisisDiscount && selectedProg.sharesBought < 3 && (
                <div className="text-center text-[10px] font-bold text-emerald-700 flex items-center justify-center gap-1">
                  <TrendingDown className="w-3 h-3" />
                  <span>Kriz Fırsatı: Hisse bedeli %20 indirimli!</span>
                </div>
              )}

              {!selectedProg.conquered && selectedProg.sharesBought < 3 && (!prereq.unlocked || !req.met || !canAffordShare) && (
                <div className="text-center text-[10px] font-semibold text-rose-700">
                  {!prereq.unlocked
                    ? prereq.reason
                    : !req.met
                    ? 'Bölge şartı henüz sağlanmadı.'
                    : 'Nakit + Banka bakiyen bu hisse için yetersiz.'}
                </div>
              )}

              {selectedId === 'finans' && !selectedProg.conquered && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={onOpenBank}
                    className="modal-btn-3d bg-white border border-[#DEC998] rounded-xl py-1.5 text-[10.5px] font-bold text-[#1E1B18] inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Landmark className="w-3 h-3 text-sky-700" />
                    <span>Bankaya Git</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenDebts}
                    className="modal-btn-3d bg-white border border-[#DEC998] rounded-xl py-1.5 text-[10.5px] font-bold text-[#1E1B18] inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Scale className="w-3 h-3 text-rose-700" />
                    <span>Borç Öde</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>

      <AnimatePresence>
        {activeDuelId && (
          <CityDuelModal
            districtId={activeDuelId}
            tacticalBonus={tacticalBonus}
            isRetry={(activeDuelProg?.duelAttempts ?? 0) > 0}
            retryCost={activeDuelRetryCost}
            onFinish={(won) => {
              const target = activeDuelId;
              setActiveDuelId(null);
              onResolveDuel(target, won);
            }}
            onClose={() => setActiveDuelId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
