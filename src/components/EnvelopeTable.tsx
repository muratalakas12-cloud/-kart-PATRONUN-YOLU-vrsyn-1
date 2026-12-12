import { memo, useCallback, useEffect, useRef } from 'react';
import { AlertTriangle, ArrowRight, Clock, Gavel, Sparkles, Star, Zap } from 'lucide-react';
import { ENVELOPES_PER_DAY, GameState, MAX_ENERGY } from '../types/game';
import { formatGold } from '../utils/format';
import { soundFX } from '../utils/sound';
import { EnvelopeCard } from './EnvelopeCard';
import { getLevelEconomyMultiplier } from '../engine/levelTiers';
import { formatCountdownMs, getEnvelopeEntryFee } from '../engine/gameEngine';
import { getOutcomeVisualTheme } from './OutcomeArtwork';

interface EnvelopeTableProps {
  state: GameState;
  energy: number;
  nextEnergyRefillMs: number;
  unlimited?: boolean;
  modalOpen?: boolean;
  onSelectEnvelope: (slotIndex: number) => void;
  onNextRound: () => void;
  onOpenAuctionArena?: () => void;
}

export const EnvelopeTable = memo(function EnvelopeTable({
  state,
  energy,
  nextEnergyRefillMs,
  unlimited = false,
  modalOpen = false,
  onSelectEnvelope,
  onNextRound,
  onOpenAuctionArena,
}: EnvelopeTableProps) {
  const opened = state.lastOpenedEnvelope;
  const isDayComplete = state.envelopesOpenedToday >= ENVELOPES_PER_DAY;
  const hasEnforcement = state.debts.some((d) => d.daysUnpaid >= 11);
  const outOfEnergy = !unlimited && !opened && energy <= 0;
  const { effectiveFee } = getEnvelopeEntryFee(state.level ?? 1, state.cash);

  const openedAtRef = useRef<number>(0);

  // Track exact timestamp when a luck card flips open
  useEffect(() => {
    if (opened?.id) {
      openedAtRef.current = performance.now();
    }
  }, [opened?.id]);

  const triggerCardFlip = useCallback(
    (slotIndex: number) => {
      if (opened || isDayComplete || (!unlimited && energy <= 0)) return;
      soundFX.playClick();
      onSelectEnvelope(slotIndex);
    },
    [opened, isDayComplete, unlimited, energy, onSelectEnvelope]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (state.phase !== 'PLAYING' || modalOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (!opened && (unlimited || energy > 0)) {
        if (e.key === '1') triggerCardFlip(0);
        else if (e.key === '2') triggerCardFlip(1);
        else if (e.key === '3') triggerCardFlip(2);
      } else if (opened && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNextRound();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.phase, modalOpen, opened, unlimited, energy, triggerCardFlip, onNextRound]);

  // Clicking anywhere on the screen (outside HUD controls) dismisses the flipped card and deals new cards
  useEffect(() => {
    if (state.phase !== 'PLAYING' || modalOpen || !opened) return;

    const handleScreenClick = (e: MouseEvent) => {
      if (performance.now() - openedAtRef.current < 320) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-next-round-cta]')) return;
      if (target.closest('header, aside, nav, footer, [role="dialog"]')) return;
      onNextRound();
    };

    window.addEventListener('click', handleScreenClick);
    return () => window.removeEventListener('click', handleScreenClick);
  }, [state.phase, modalOpen, opened, onNextRound]);

  const outcomeTheme = opened ? getOutcomeVisualTheme(opened.outcome) : null;
  const isNegativeOutcome = outcomeTheme?.isNegative ?? false;

  const cashBigThreshold = 3400 * getLevelEconomyMultiplier(state.level ?? 1);
  const isBigCelebration =
    opened !== null &&
    (opened.outcome.surpriseKind === 'jackpot' ||
      opened.outcome.surpriseKind === 'crisis_hedge' ||
      opened.outcome.type === 'ITEM' ||
      (opened.outcome.type === 'CASH' && opened.outcome.amount >= cashBigThreshold));

  const handlePrimaryCtaClick = () => {
    if (!opened) {
      if (!unlimited && energy <= 0) return;
      const randomSlot = Math.floor(Math.random() * state.currentEnvelopes.length);
      triggerCardFlip(state.currentEnvelopes[randomSlot]?.slotIndex ?? 0);
    } else {
      onNextRound();
    }
  };

  const isSpouseOutcome =
    opened !== null &&
    (opened.outcome.surpriseKind === 'luxury_spouse' ||
      opened.outcome.surpriseKind === 'gambler_spouse');

  const bannerHeadline = opened
    ? isBigCelebration
      ? opened.outcome.surpriseKind === 'jackpot'
        ? 'Büyük İkramiye!'
        : opened.outcome.surpriseKind === 'crisis_hedge'
        ? 'Stratejik Kriz Kalkanı!'
        : opened.outcome.type === 'ITEM'
        ? 'Değerli Eşya Çıktı!'
        : 'Harika Kazanç!'
      : isSpouseOutcome
      ? 'Eyvah! Yeni Masraf Ortağı'
      : opened.outcome.surpriseKind === 'economic_crisis'
      ? 'EKONOMİK KRİZ DARBESİ!'
      : opened.outcome.surpriseKind === 'market_shift'
      ? isNegativeOutcome
        ? 'ANİ PİYASA ŞOKU!'
        : 'PİYASA RÜZGARI DÖNDÜ!'
      : opened.outcome.surpriseKind === 'credit_crunch'
      ? isNegativeOutcome
        ? 'KREDİ SIKILAŞMASI!'
        : 'BORÇSUZ PATRON ÖDÜLÜ!'
      : opened.outcome.surpriseKind === 'liquidity_freeze'
      ? 'ENFLASYON & NAKİT BASKISI!'
      : isNegativeOutcome
      ? 'Dikkat! Beklenmedik Gider'
      : 'Kısmetin Açıldı!'
    : outOfEnergy
    ? 'Enerjin Tükendi (0/20)'
    : '3 Şans Kartından Birini Seç';

  const bannerSubtitle = opened
    ? opened.outcome.title
    : outOfEnergy
    ? `Her 30 dakikada +1 enerji dolar · Sonraki enerji: ${formatCountdownMs(nextEnergyRefillMs)}`
    : unlimited
    ? effectiveFee > 0
      ? `Masa katılımı: ${formatGold(effectiveFee)} · Sınırsız Enerji`
      : `Sınırsız Enerji · Katılım bedeli muaf`
    : effectiveFee > 0
    ? `Masa katılımı: ${formatGold(effectiveFee)} · 1 ⚡ Enerji (${energy}/${MAX_ENERGY})`
    : `1 ⚡ Enerji (${energy}/${MAX_ENERGY}) · Nakit az olduğu için katılım bedeli muaf`;

  const outcomeDetailNote = opened
    ? opened.outcome.strategicTag
      ? opened.outcome.strategicTag
      : isSpouseOutcome
      ? 'Her 10 kartta bir para harcar!'
      : opened.outcome.seizedAmount && opened.outcome.seizedAmount > 0
      ? `İcra kesintisi: -${formatGold(opened.outcome.seizedAmount)}`
      : opened.outcome.type === 'ITEM'
      ? 'Otomatik satıldı · nakde eklendi'
      : opened.outcome.type === 'DEBT'
      ? `Günlük %${Math.round((opened.outcome.interestRate ?? 0.04) * 100)} faiz`
      : null
    : null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-between pt-0.5 pb-1 relative">
      {/* Top Golden Ribbon Banner */}
      <div className="relative flex flex-col items-center z-10 w-full max-w-[460px]">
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
            <h2 className="text-[18px] font-bold font-display text-[#3B1E08] leading-tight tracking-tight">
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

      {/* Center Stage: Sunburst Glow + Pedestal + 3 Gold-Foil 3D Flipping Luck Cards */}
      <div className="relative w-full max-w-[490px] flex-1 flex flex-col items-center justify-center">
        {/* Radial Sunburst Glow behind cards (gradient instead of costly CSS blur-2xl) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-1/2 -translate-y-1/2 h-52 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(252, 211, 77, 0.44) 0%, rgba(252, 211, 77, 0.14) 48%, rgba(252, 211, 77, 0) 74%)',
          }}
        />

        {/* Subtle Marble Pedestal Plinth Anchor under the 3 cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0.5 w-[90%] h-13 rounded-[100%] bg-gradient-to-b from-[#FFFDF8] via-[#F5E8CE] to-[#D4BE98] border-2 border-amber-300/90 shadow-[inset_0_2px_6px_rgba(255,255,255,0.9),0_12px_26px_rgba(15,23,42,0.48)]"
        />

        {/* Out-of-Energy Overlay Notice */}
        {outOfEnergy && (
          <div className="pointer-events-auto absolute top-2 z-30 bg-[#0F2442]/95 border-2 border-amber-300 rounded-2xl px-4 py-2.5 text-center text-white shadow-xl max-w-[305px]">
            <div className="inline-flex items-center gap-1.5 text-amber-300 font-bold text-xs">
              <Zap className="w-4 h-4 fill-amber-300" />
              <span>Enerji Bekleniyor</span>
            </div>
            <div className="mt-1 font-mono-num text-xl font-bold text-white">
              {formatCountdownMs(nextEnergyRefillMs)}
            </div>
            {onOpenAuctionArena && (
              <button
                type="button"
                onClick={onOpenAuctionArena}
                className="hud-gold-cta mt-2 w-full h-9 px-3 rounded-xl font-bold text-xs text-[#3B1E08] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Gavel className="w-3.5 h-3.5 shrink-0" />
                <span>Gizemli Depo Savaşlarına Git</span>
              </button>
            )}
            <p className="text-[10px] text-sky-100/90 mt-1.5 leading-snug">
              Her 30 dakikada +1 enerji dolar. Beklerken banka faizin işler, dilersen depo mezatına katılabilirsin!
            </p>
          </div>
        )}

        {/* 3 Luxury Gold-Foil Luck Cards Row */}
        <div
          className={`relative z-10 w-full grid grid-cols-3 gap-4 px-3 pb-3 items-center ${
            opened || outOfEnergy ? 'pointer-events-none' : ''
          }`}
        >
          {state.currentEnvelopes.map((env, idx) => {
            const isCardSelected = opened?.id === env.id;
            return (
              <EnvelopeCard
                key={env.id}
                envelope={env}
                index={idx}
                disabled={Boolean(opened) || isDayComplete || outOfEnergy}
                paused={modalOpen}
                isSelected={isCardSelected}
                anyActive={Boolean(opened)}
                outcomeDetailNote={isCardSelected ? outcomeDetailNote : null}
                onSelect={triggerCardFlip}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom Pedestal Primary Golden CTA */}
      <div className="relative z-20 flex items-center justify-center">
        <button
          type="button"
          data-next-round-cta="true"
          disabled={outOfEnergy}
          onClick={handlePrimaryCtaClick}
          className="hud-gold-cta relative h-[44px] min-w-[235px] px-7 rounded-2xl inline-flex items-center justify-center gap-2.5 text-[#3B1E08] font-bold font-display text-[17px] tracking-tight transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Sparkles
            aria-hidden="true"
            className="w-4 h-4 text-amber-100 fill-amber-100 absolute -left-2 top-1/2 -translate-y-1/2 drop-shadow"
          />
          <Sparkles
            aria-hidden="true"
            className="w-4 h-4 text-amber-100 fill-amber-100 absolute -right-2 top-1/2 -translate-y-1/2 drop-shadow"
          />
          {outOfEnergy ? (
            <>
              <Clock className="w-4 h-4 text-[#92400E]" />
              <span className="font-mono-num text-[15px]">
                Yeni Enerji: {formatCountdownMs(nextEnergyRefillMs)}
              </span>
            </>
          ) : !opened ? (
            <>
              <svg viewBox="0 0 32 30" className="w-6 h-5 shrink-0 drop-shadow-xs" aria-hidden="true">
                <rect
                  x="3"
                  y="4"
                  width="17"
                  height="22"
                  rx="3.5"
                  transform="rotate(-10 11 15)"
                  fill="#B45309"
                  stroke="#FEF08A"
                  strokeWidth="1.6"
                />
                <rect
                  x="11"
                  y="3"
                  width="17"
                  height="22"
                  rx="3.5"
                  fill="#991B1B"
                  stroke="#FEF08A"
                  strokeWidth="2"
                />
                <circle cx="19.5" cy="14" r="4" fill="#FACC15" stroke="#FEF9C3" strokeWidth="1" />
              </svg>
              <span>Kart Aç</span>
              <span className="text-[11px] font-mono-num font-bold px-1.5 py-0.5 rounded-lg bg-amber-900/15 text-[#5C340D]">
                -1 ⚡
              </span>
            </>
          ) : (
            <>
              <span>{isDayComplete ? 'Gün Özeti' : 'Yeni Kartlar'}</span>
              <ArrowRight className="w-5 h-5 text-[#92400E]" strokeWidth={2.6} />
            </>
          )}
        </button>
      </div>
    </div>
  );
});
