import { motion } from 'motion/react';
import { AlertCircle, CreditCard, Landmark, Wallet } from 'lucide-react';
import { SpouseExpenseEvent } from '../types/game';
import { formatGold } from '../utils/format';
import { SpousePortraitArtwork, SpousePurchaseArtwork } from './OutcomeArtwork';

interface SpouseEventModalProps {
  event: SpouseExpenseEvent;
  onDismiss: () => void;
}

export function SpouseEventModal({ event, onDismiss }: SpouseEventModalProps) {
  const isKokos = event.spouseType === 'kokos';
  const isDirectDebt =
    event.paidFromCash === 0 && event.paidFromBank === 0 && event.addedAsDebt > 0;
  const itemCategoryLabel =
    event.itemKind === 'car_crash'
      ? 'Kaza Borcu'
      : event.itemKind === 'mafia_debt'
      ? 'Mafya / Senet Borcu'
      : event.itemKind === 'gold_day'
      ? 'Altın Günü Masrafı'
      : event.itemKind === 'vacation'
      ? 'Lüks Tatil'
      : isKokos
      ? 'Lüks Harcama'
      : 'Oyun / Masraf';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#04111F]/82"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 410, damping: 27 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18]"
      >
        {/* Top 3D Sculpted Colored Ribbon Header */}
        <div
          className={`relative overflow-hidden px-3.5 sm:px-4 py-2 [@media(max-height:480px)]:py-1.5 sm:py-2.5 flex items-center justify-between gap-2 text-white shrink-0 ${
            isKokos ? 'modal-header-kokos-3d' : 'modal-header-kumarbaz-3d'
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-[2px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/75 to-transparent"
          />
          <div className="relative z-10 flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-lg bg-white/20 border border-amber-200/80 text-[10px] font-bold uppercase tracking-wide shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_0_rgba(0,0,0,0.28)]">
              {event.day}. Gün · {event.envelopeNumber}. Kart
            </span>
            <h3 className="text-sm sm:text-base font-bold font-display truncate drop-shadow-[0_2px_2px_rgba(40,5,15,0.6)]">
              {event.spouseName} Sahneye Çıktı!
            </h3>
          </div>
          <span className="relative z-10 px-2 py-0.5 rounded-lg bg-black/25 border border-amber-300/60 font-mono-num font-bold text-xs sm:text-sm text-[#FEF08A] shrink-0 shadow-[0_2px_0_rgba(0,0,0,0.3)]">
            -{formatGold(event.amount)}
          </span>
        </div>

        {/* Compact 3D Body */}
        <div className="flex-1 min-h-0 p-2.5 sm:p-4 [@media(max-height:480px)]:p-2.5 space-y-2 sm:space-y-2.5 overflow-y-auto overscroll-contain modal-body-3d">
          {/* Character + Speech Bubble Row */}
          <div className="grid grid-cols-[88px_1fr] sm:grid-cols-[116px_1fr] gap-2 sm:gap-2.5 items-center">
            <div
              className={`relative rounded-2xl border-2 p-1 sm:p-1.5 flex items-center justify-center overflow-hidden ${
                isKokos
                  ? 'bg-gradient-to-b from-pink-50 via-pink-100 to-rose-200 border-pink-300 shadow-[inset_0_2px_2px_rgba(255,255,255,0.85),0_4px_0_#f472b6,0_8px_16px_rgba(190,24,93,0.18)]'
                  : 'bg-gradient-to-b from-rose-50 via-rose-100 to-amber-100 border-rose-300 shadow-[inset_0_2px_2px_rgba(255,255,255,0.85),0_4px_0_#fb7185,0_8px_16px_rgba(159,18,57,0.18)]'
              }`}
            >
              <SpousePortraitArtwork
                type={event.spouseType}
                itemKind={event.itemKind}
                variant="card"
                className="w-20 h-20 [@media(max-height:480px)]:w-16 [@media(max-height:480px)]:h-16 sm:w-28 sm:h-28 drop-shadow-[0_4px_6px_rgba(0,0,0,0.22)]"
              />
            </div>

            <div className="relative modal-card-3d rounded-2xl px-3 sm:px-3.5 py-2 sm:py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#857860] mb-0.5">
                {event.spouseName} diyor ki:
              </div>
              <p className="text-xs sm:text-[13px] font-semibold text-[#1E1B18] leading-snug">
                &ldquo;{event.speech}&rdquo;
              </p>
            </div>
          </div>

          {/* Itemized 3D Expense / Gambling Loss Card */}
          <div
            className={`rounded-2xl border-2 px-3 py-2.5 flex items-center justify-between gap-3 ${
              isKokos
                ? 'bg-gradient-to-b from-white via-pink-50/75 to-amber-50/80 border-pink-300 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3.5px_0_#f472b6,0_6px_12px_rgba(190,24,93,0.1)]'
                : 'bg-gradient-to-b from-white via-rose-50/75 to-amber-50/80 border-rose-300 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3.5px_0_#fb7185,0_6px_12px_rgba(159,18,57,0.1)]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-12 h-11 rounded-xl modal-card-3d flex items-center justify-center shrink-0">
                <SpousePurchaseArtwork kind={event.itemKind} className="w-10 h-9 drop-shadow-[0_2px_2px_rgba(0,0,0,0.18)]" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-[#6E624C] uppercase tracking-wide">
                  {itemCategoryLabel}
                </div>
                <div className="text-sm font-bold font-display text-[#1E1B18] truncate">
                  {event.itemTitle}
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] font-bold text-[#6E624C]">Tutar</div>
              <div className="text-base sm:text-lg font-bold font-mono-num text-rose-600 whitespace-nowrap">
                -{formatGold(event.amount)}
              </div>
            </div>
          </div>

          {/* Deduction Source Breakdown */}
          <div className="panel-row-3d flex flex-wrap items-center justify-between gap-1.5 rounded-xl px-3 py-2 text-[11px]">
            <span className="font-bold text-[#5C513D]">
              {isDirectDebt ? 'Borç Kaydı:' : 'Hesaptan Kesinti:'}
            </span>
            <div className="flex flex-wrap items-center gap-2 font-mono-num font-bold">
              {event.paidFromCash > 0 && (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <Wallet className="w-3.5 h-3.5" />
                  Nakit -{formatGold(event.paidFromCash)}
                </span>
              )}
              {event.paidFromBank > 0 && (
                <span className="inline-flex items-center gap-1 text-sky-700">
                  <Landmark className="w-3.5 h-3.5" />
                  Banka -{formatGold(event.paidFromBank)}
                </span>
              )}
              {event.addedAsDebt > 0 && (
                <span className="inline-flex items-center gap-1 text-rose-600">
                  <CreditCard className="w-3.5 h-3.5" />
                  Borç +{formatGold(event.addedAsDebt)}
                </span>
              )}
            </div>
          </div>

          {event.addedAsDebt > 0 && (
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-rose-700 px-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isDirectDebt
                  ? 'Bu olay doğrudan faizli borç olarak Borçlar listene eklendi.'
                  : 'Nakit ve banka yetmediği için kalan tutar faizli borca eklendi.'}
              </span>
            </div>
          )}

          {/* Dismiss CTA */}
          <button
            type="button"
            onClick={onDismiss}
            className="hud-gold-cta w-full min-h-[44px] px-5 py-2 rounded-2xl text-[#3B1E08] font-bold font-display text-sm sm:text-base cursor-pointer"
          >
            {isDirectDebt ? 'Tamam, Borca Yaz' : 'Tamam, Hesaptan Düş'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
