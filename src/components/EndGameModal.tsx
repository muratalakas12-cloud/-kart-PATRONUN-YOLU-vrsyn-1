import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertOctagon,
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  Home,
  KeyRound,
  RotateCcw,
  Sparkles,
  Wallet,
} from 'lucide-react';
import apartmentImg from '../assets/images/cozy_modern_apartment_1796849078489.jpg';
import {
  ApartmentMode,
  GameState,
  PROPERTY_MILESTONES,
  RESIDENTIAL_PROPERTY_MAX_TIER,
} from '../types/game';
import { formatGold } from '../utils/format';
import {
  getApartmentDailyRentIncome,
  getDailyExpensesForDay,
  getNetWorth,
  getNextPropertyMilestone,
  getSinglePropertyDailyRent,
  getTotalDebt,
  resolveLivingPropertyTier,
} from '../engine/gameEngine';

interface EndGameModalProps {
  state: GameState;
  onRestart: () => void;
  onContinueFreePlay: (choice: {
    apartmentMode: ApartmentMode;
    livingPropertyTier: number;
  }) => void;
}

const CELEBRATION_SPARKS = [
  { x: -92, y: -28, delay: 0.1, color: 'bg-amber-300' },
  { x: 96, y: -24, delay: 0.16, color: 'bg-emerald-300' },
  { x: -110, y: 18, delay: 0.22, color: 'bg-orange-400' },
  { x: 108, y: 14, delay: 0.28, color: 'bg-sky-300' },
  { x: -56, y: -48, delay: 0.34, color: 'bg-amber-200' },
  { x: 60, y: -46, delay: 0.4, color: 'bg-emerald-200' },
];

export function EndGameModal({ state, onRestart, onContinueFreePlay }: EndGameModalProps) {
  const [imgError, setImgError] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<'move_in' | 'rent_out'>('move_in');
  const [rentAllHouses, setRentAllHouses] = useState(false);

  const isVictory = state.phase === 'VICTORY';
  const netWorth = getNetWorth(state);
  const totalDebt = getTotalDebt(state.debts);

  const unlockedTier = Math.max(1, state.propertyTier || (state.ownsApartment ? 1 : 1));
  const achievedMilestone =
    PROPERTY_MILESTONES.find((m) => m.tier === unlockedTier) ?? PROPERTY_MILESTONES[0];
  const nextMilestone = getNextPropertyMilestone(unlockedTier);
  const isTierOne = achievedMilestone.tier === 1;
  const isResidentialHouse = achievedMilestone.tier <= RESIDENTIAL_PROPERTY_MAX_TIER;
  const isFinalTier = achievedMilestone.tier >= PROPERTY_MILESTONES.length;

  const prevLivingTier =
    unlockedTier > 1
      ? resolveLivingPropertyTier(unlockedTier - 1, state.livingPropertyTier, state.apartmentMode)
      : 0;
  const prevLivingHouse =
    prevLivingTier > 0 ? PROPERTY_MILESTONES.find((m) => m.tier === prevLivingTier) ?? null : null;

  const thisHouseRent = getSinglePropertyDailyRent(state.day, state.level ?? 1, unlockedTier);
  const rentIfMoveIntoThis = getApartmentDailyRentIncome(
    state.day,
    state.level ?? 1,
    unlockedTier,
    'live_in',
    unlockedTier
  );
  const rentIfRentAll = getApartmentDailyRentIncome(
    state.day,
    state.level ?? 1,
    unlockedTier,
    'rent_out',
    0
  );
  const rentIfKeepPrev =
    prevLivingTier > 0
      ? getApartmentDailyRentIncome(
          state.day,
          state.level ?? 1,
          unlockedTier,
          'live_in',
          prevLivingTier
        )
      : rentIfRentAll;

  const holdingKeptLivingTier = resolveLivingPropertyTier(
    unlockedTier,
    state.livingPropertyTier,
    state.apartmentMode
  );
  const totalDailyRentWithHolding = getApartmentDailyRentIncome(
    state.day,
    state.level ?? 1,
    unlockedTier,
    holdingKeptLivingTier > 0 ? 'live_in' : 'rent_out',
    holdingKeptLivingTier
  );

  const currentRentExpense =
    getDailyExpensesForDay(
      state.day,
      state.rentMultiplier ?? 1,
      state.level ?? 1,
      'rent_out'
    ).find((e) => e.id === 'rent')?.amount ?? 3600;

  const resolvedChoicePayload = (() => {
    if (!isResidentialHouse) {
      return {
        apartmentMode: (holdingKeptLivingTier > 0 ? 'live_in' : 'rent_out') as ApartmentMode,
        livingPropertyTier: holdingKeptLivingTier,
      };
    }
    if (selectedChoice === 'move_in') {
      return {
        apartmentMode: 'live_in' as ApartmentMode,
        livingPropertyTier: unlockedTier,
      };
    }
    if (prevLivingTier > 0 && !rentAllHouses) {
      return {
        apartmentMode: 'live_in' as ApartmentMode,
        livingPropertyTier: prevLivingTier,
      };
    }
    return {
      apartmentMode: 'rent_out' as ApartmentMode,
      livingPropertyTier: 0,
    };
  })();

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#071B2E]/82"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-xl max-h-[95dvh] flex flex-col overflow-hidden hud-cream-panel text-[#1E1B18] rounded-2xl sm:rounded-3xl"
      >
        {isVictory ? (
          <>
            {/* Cinematic Property Milestone Showcase */}
            <div className="relative h-24 [@media(min-height:500px)]:h-32 sm:h-36 shrink-0 bg-[#0F2442] text-white overflow-hidden border-b-2 border-amber-300">
              {!imgError ? (
                <motion.img
                  src={apartmentImg}
                  alt={`Ödül olarak kazanılan ${achievedMilestone.title}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  initial={{ scale: 1.14, opacity: 0.4 }}
                  animate={{ scale: [1.08, 1.0, 1.06], x: [-6, 6, -6], opacity: 1 }}
                  transition={{
                    opacity: { duration: 0.55, ease: 'easeOut' },
                    scale: {
                      type: 'tween',
                      duration: 14,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                    x: {
                      type: 'tween',
                      duration: 14,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#134E3B] via-[#0E3C2D] to-[#08241B] flex items-center justify-center">
                  <Building2 className="w-20 h-20 text-emerald-300/70" />
                </div>
              )}

              {/* Warm Golden Hour Sunlight Shimmer Sweep */}
              <motion.div
                aria-hidden="true"
                initial={{ x: '-120%', opacity: 0 }}
                animate={{ x: ['-120%', '220%'], opacity: [0, 0.38, 0] }}
                transition={{
                  type: 'tween',
                  duration: 2.8,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/40 to-transparent"
              />

              {/* Contrast Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#061D15] via-[#061D15]/45 to-black/25" />

              {/* Floating Sparks */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {CELEBRATION_SPARKS.map((sp, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.5, 1.25, 0.8], x: sp.x, y: sp.y }}
                    transition={{
                      type: 'tween',
                      duration: 1.8,
                      repeat: Infinity,
                      repeatDelay: 1.1,
                      delay: sp.delay,
                      ease: 'easeOut',
                    }}
                    className={`absolute w-2 h-2 rounded-full shadow-sm ${sp.color}`}
                  />
                ))}
              </div>

              {/* Animated Floating Key Delivery Emblem */}
              <motion.div
                initial={{ scale: 0, rotate: -30, y: 12 }}
                animate={{ scale: 1, rotate: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.25 }}
                className="absolute top-2.5 right-3"
              >
                <motion.div
                  animate={{ y: [0, -4, 0], rotate: [0, -6, 6, 0] }}
                  transition={{
                    type: 'tween',
                    duration: 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-400 text-[#1E1B18] font-bold text-[11px] shadow-lg border border-amber-200"
                >
                  {isFinalTier ? <Crown className="w-3.5 h-3.5" /> : <KeyRound className="w-3.5 h-3.5" />}
                  <span>
                    {achievedMilestone.tier}. Aşama · {achievedMilestone.title}
                  </span>
                </motion.div>
              </motion.div>

              {/* Headline Overlay */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.3 }}
                className="absolute bottom-0 left-0 right-0 p-3 sm:p-4"
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 tracking-wide">
                  <Sparkles className="w-3 h-3" />
                  <span>
                    {formatGold(achievedMilestone.targetNetWorth)} Borçsuz Hedefi Tamamlandı!
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white drop-shadow-sm mt-0.5 leading-tight">
                  {isTierOne ? '1+1 Ev Kazandın!' : `${achievedMilestone.title} Kazandın!`}
                </h2>
                <p className="text-[11px] sm:text-xs text-emerald-100/95 mt-0.5">
                  {state.day}. günde Kredi Notu {state.creditScore ?? 70}/100 ile{' '}
                  <strong className="text-white">{achievedMilestone.title}</strong> tapusunu aldın.
                </p>
              </motion.div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2.5 sm:p-4 space-y-2 sm:space-y-2.5">
              {isResidentialHouse ? (
                /* Choice: Bu Eve Taşın vs Kiraya Ver for ALL residential houses (1+1, 2+1, Boğaz Manzaralı Villa) */
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#3B1E08]">
                    {achievedMilestone.title} Mülkünü Nasıl Kullanmak İstersin?
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedChoice('move_in')}
                      className={`text-left rounded-2xl p-3 border-2 transition-all cursor-pointer ${
                        selectedChoice === 'move_in'
                          ? 'bg-emerald-50 border-emerald-500 shadow-sm ring-2 ring-emerald-200'
                          : 'bg-white border-[#E5DAC1] hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-sm text-[#1E1B18]">
                          <Home className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Bu Eve Taşın</span>
                        </span>
                        {selectedChoice === 'move_in' && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#5C513D] mt-1 leading-snug">
                        {unlockedTier === 1
                          ? 'Kendi evine taşın. Artık günlük kira giderin tamamen sıfırlanır.'
                          : `${achievedMilestone.title} evine taşınırsın (kira giderin 0 Gold olur). Sahip olduğun diğer ${
                              unlockedTier === 2 ? '1+1 Daire' : '2 ev (1+1 ve 2+1)'
                            } otomatik kiraya verilir!`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-mono-num font-bold text-[10.5px]">
                          Kira: 0 Gold (-{formatGold(currentRentExpense)}/gün)
                        </span>
                        {rentIfMoveIntoThis > 0 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 font-mono-num font-bold text-[10.5px]">
                            Diğer Evler: +{formatGold(rentIfMoveIntoThis)}/gün
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedChoice('rent_out')}
                      className={`text-left rounded-2xl p-3 border-2 transition-all cursor-pointer ${
                        selectedChoice === 'rent_out'
                          ? 'bg-amber-50 border-amber-500 shadow-sm ring-2 ring-amber-200'
                          : 'bg-white border-[#E5DAC1] hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-sm text-[#1E1B18]">
                          <Wallet className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Kiraya Ver</span>
                        </span>
                        {selectedChoice === 'rent_out' && (
                          <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#5C513D] mt-1 leading-snug">
                        {prevLivingHouse && !rentAllHouses
                          ? `Mevcut evin (${prevLivingHouse.title}) içinde kalırsın; ${achievedMilestone.title} kiraya verilir.`
                          : unlockedTier === 1
                          ? 'Evi kiraya ver; kira giderin sürer ama her gün kira geliri alırsın.'
                          : `${achievedMilestone.title} dahil tüm evlerin kiraya verilir ve her gün kira geliri üretir.`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-mono-num font-bold text-[10.5px]">
                          Bu Ev: +{formatGold(thisHouseRent)}/gün
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-mono-num font-bold text-[10.5px]">
                          Toplam: +
                          {formatGold(
                            prevLivingHouse && !rentAllHouses ? rentIfKeepPrev : rentIfRentAll
                          )}
                          /gün
                        </span>
                      </div>
                    </button>
                  </div>

                  {prevLivingHouse && selectedChoice === 'rent_out' && (
                    <label className="flex items-center gap-2 bg-[#FAF4E4] border border-[#E5DAC1] rounded-xl px-3 py-2 text-[11px] font-semibold text-[#4A4132] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rentAllHouses}
                        onChange={(e) => setRentAllHouses(e.target.checked)}
                        className="rounded border-amber-400 text-amber-600 focus:ring-amber-400"
                      />
                      <span>
                        Oturduğum <strong>{prevLivingHouse.title}</strong> evini de kiraya ver (tüm
                        evlerden +{formatGold(rentIfRentAll)}/gün gelir)
                      </span>
                    </label>
                  )}
                </div>
              ) : (
                <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                    <span>Holding Geliri Eklendi (+{formatGold(thisHouseRent)}/gün)</span>
                    <span className="font-mono-num text-emerald-700">
                      Toplam +{formatGold(totalDailyRentWithHolding)}/gün
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    {achievedMilestone.title} portföyüne eklendi ve tüm kiradaki evlerinle birlikte
                    her gün sonu otomatik gelir üretiyor.
                  </p>
                </div>
              )}

              {nextMilestone && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-xs">
                  <div className="font-bold text-[#3B1E08]">
                    Sıradaki Büyük Hedef: {nextMilestone.title}
                  </div>
                  <div className="text-[11px] text-[#5C513D] mt-0.5">
                    Borçsuz{' '}
                    <strong className="font-mono-num">
                      {formatGold(nextMilestone.targetNetWorth)}
                    </strong>{' '}
                    · En az <strong className="font-mono-num">{nextMilestone.minDay}. Gün</strong> ·
                    Kredi Notu <strong className="font-mono-num">{nextMilestone.minCredit}+</strong>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#FAF4E4] border border-[#E5DAC1] rounded-xl p-2.5 text-xs">
                <div>
                  <div className="text-[10px] text-[#6E624C]">Net Servet</div>
                  <div className="font-bold font-mono-num text-[#1E1B18] truncate">{formatGold(netWorth)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#6E624C]">Kredi Notu</div>
                  <div className="font-bold font-mono-num text-emerald-700">
                    {state.creditScore ?? 70} / 100
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#6E624C]">Açılan Kart</div>
                  <div className="font-bold font-mono-num text-[#1E1B18]">
                    {state.stats.totalEnvelopesOpened}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#6E624C]">Banka Faizi</div>
                  <div className="font-bold font-mono-num text-sky-700 truncate">
                    {formatGold(state.stats.totalBankInterestEarned)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => onContinueFreePlay(resolvedChoicePayload)}
                  className="hud-gold-cta min-h-[42px] min-w-0 flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl text-[#3B1E08] font-bold font-display text-xs sm:text-sm text-center leading-tight transition-all cursor-pointer"
                >
                  <span>
                    {isResidentialHouse
                      ? selectedChoice === 'move_in'
                        ? nextMilestone
                          ? 'Taşın ve Devam Et'
                          : 'Bu Eve Taşın ve Devam Et'
                        : 'Kiraya Ver ve Devam Et'
                      : 'Devam Et'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#92400E] shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="hud-blue-rail-btn min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl text-white font-bold text-xs sm:text-sm transition-all cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Yeni Oyun</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-7 space-y-4 sm:space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-rose-100 border border-rose-200 text-rose-600">
                <AlertOctagon className="w-8 h-8" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#6E624C]">Oyun Bitti</div>
                <h2 className="text-2xl font-bold text-[#1E1B18] mt-0.5">İflas Ettin</h2>
                <p className="text-sm text-[#5C513D] mt-1">
                  {state.day}. günde nakit ve banka bakiyen tükendi, borçlar yönetilemez seviyeye
                  çıktı.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#FAF4E4] border border-[#E5DAC1] rounded-2xl p-4 text-sm">
              <div>
                <div className="text-xs text-[#6E624C]">Net Servet</div>
                <div className="font-bold font-mono-num text-[#1E1B18]">{formatGold(netWorth)}</div>
              </div>
              <div>
                <div className="text-xs text-[#6E624C]">Kalan Borç</div>
                <div className="font-bold font-mono-num text-rose-600">{formatGold(totalDebt)}</div>
              </div>
              <div>
                <div className="text-xs text-[#6E624C]">Açılan Kart</div>
                <div className="font-bold font-mono-num text-[#1E1B18]">
                  {state.stats.totalEnvelopesOpened}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6E624C]">Kazanılan Banka Faizi</div>
                <div className="font-bold font-mono-num text-sky-700">
                  {formatGold(state.stats.totalBankInterestEarned)}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 font-semibold">
              Oyun sona erdi. Tekrar denemek için başa dönebilirsin.
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onRestart}
                className="hud-gold-cta min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl text-[#3B1E08] font-bold font-display text-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4 text-[#92400E]" />
                <span>Başa Dön</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
