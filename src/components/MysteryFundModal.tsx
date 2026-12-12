import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertOctagon,
  Eye,
  Lock,
  Newspaper,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { GameState, MysteryFundState } from '../types/game';
import { formatGold, roundCurrency } from '../utils/format';
import { getMysteryFundInvestAmount } from '../engine/mysteryFundEngine';

function MysteriousFigureArtwork() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 drop-shadow-[0_8px_18px_rgba(0,0,0,0.6)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="mf-aura" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#0F172A" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#020617" stopOpacity="1" />
        </radialGradient>
        <linearGradient id="mf-coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#mf-aura)" stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="2.5" />
      {/* Trenchcoat Shoulders */}
      <path d="M18 106 C24 76 38 69 60 69 C82 69 96 76 102 106 Z" fill="url(#mf-coat)" stroke="#334155" strokeWidth="1.5" />
      {/* Lapels */}
      <path d="M44 71 L60 95 L76 71 L69 67 L60 79 L51 67 Z" fill="#0F172A" stroke="#475569" strokeWidth="1.2" />
      {/* Gold Tie */}
      <path d="M57 78 L63 78 L61.5 96 L58.5 96 Z" fill="#FBBF24" />
      {/* Shadowed Face */}
      <ellipse cx="60" cy="48" rx="15" ry="17" fill="#0F172A" stroke="#334155" strokeWidth="1.2" />
      {/* Fedora Hat */}
      <path d="M35 37 C45 33 75 33 85 37 C76 41 44 41 35 37 Z" fill="#090D16" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1" />
      <path d="M44 36 L48 19 C54 17 66 17 72 19 L76 36 Z" fill="#1E293B" />
      <rect x="45.5" y="31.5" width="29" height="3.5" rx="1" fill="#F59E0B" opacity="0.85" />
      {/* Glinting Glasses */}
      <rect x="48" y="45" width="10" height="5" rx="2" fill="#020617" stroke="#38BDF8" strokeWidth="1.1" />
      <rect x="62" y="45" width="10" height="5" rx="2" fill="#020617" stroke="#38BDF8" strokeWidth="1.1" />
      <line x1="58" y1="47.5" x2="62" y2="47.5" stroke="#38BDF8" strokeWidth="1.1" />
      <line x1="50" y1="46.5" x2="54" y2="49" stroke="#BAE6FD" strokeWidth="1" opacity="0.9" />
      <line x1="64" y1="46.5" x2="68" y2="49" stroke="#BAE6FD" strokeWidth="1" opacity="0.9" />
      {/* Floating Profit Chart Accent */}
      <path d="M79 90 L86 84 L92 87 L101 76" fill="none" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="101" cy="76" r="2.2" fill="#34D399" />
    </svg>
  );
}

interface MysteryFundOfferModalProps {
  state: GameState;
  onAccept: (ratio: number) => void;
  onDecline: () => void;
}

const RATIO_PRESETS = [
  { label: '%20', value: 0.2 },
  { label: '%35', value: 0.35 },
  { label: '%50', value: 0.5 },
  { label: '%65', value: 0.65 },
];

export function MysteryFundOfferModal({
  state,
  onAccept,
  onDecline,
}: MysteryFundOfferModalProps) {
  const [selectedRatio, setSelectedRatio] = useState<number>(0.35);
  const totalBalance = roundCurrency(state.cash + state.bankBalance);
  const investAmount = getMysteryFundInvestAmount(totalBalance, selectedRatio);
  const remainingBalance = Math.max(0, roundCurrency(totalBalance - investAmount));
  const canInvest = totalBalance >= 1000 && investAmount >= 1000;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#020612]/86"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className="w-full max-w-xl max-h-[95dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-amber-400/70 bg-gradient-to-b from-[#0F172A] via-[#111C33] to-[#0B1222] text-slate-100 shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
      >
        {/* Top Mysterious Header */}
        <div className="px-3.5 sm:px-4 py-2 [@media(max-height:480px)]:py-1.5 sm:py-3 border-b border-amber-400/30 bg-[#080F1E]/95 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Eye className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                {state.day}. Gün · Gizli Temas
              </div>
              <h2 className="text-sm sm:text-lg font-bold font-display text-white truncate">
                Gizemli Yatırımcının Özel Teklifi
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onDecline}
            aria-label="Reddet"
            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-2.5 sm:space-y-3">
          {/* Character & Speech */}
          <div className="rounded-2xl bg-[#0A1120] border border-slate-700/80 p-3 flex items-center gap-3.5">
            <MysteriousFigureArtwork />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
                <TrendingUp className="w-3 h-3" />
                Kapalı Devre Özel Fon
              </div>
              <p className="text-xs sm:text-sm text-slate-100 leading-snug font-medium">
                &ldquo;Çok iyi kâr edeceğimiz özel bir fonum var. Herkese açmıyorum... İstersen
                paranın bir kısmını oraya yatırabilirsin; 3 gün üst üste yüksek kâr biriktirir, 4. gün
                hesaba geçer.&rdquo;
              </p>
            </div>
          </div>

          {/* Ratio Picker */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-700/80 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-amber-300">Yatırılacak Payı Seç</span>
              <span className="text-slate-300 font-mono-num">
                Mevcut Bakiye: <strong className="text-white">{formatGold(totalBalance)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {RATIO_PRESETS.map((preset) => {
                const active = selectedRatio === preset.value;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSelectedRatio(preset.value)}
                    className={`py-2 rounded-xl border text-xs font-bold font-mono-num transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-[#1E1B18] border-amber-200 shadow-md'
                        : 'bg-slate-800/90 text-slate-200 border-slate-600 hover:border-amber-400/60'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center bg-[#080E1B] border border-slate-700/70 rounded-xl p-2 text-xs">
              <div>
                <div className="text-[10px] text-slate-400">Fona Aktarılacak</div>
                <div className="font-mono-num font-bold text-amber-300 truncate">
                  {formatGold(investAmount)}
                </div>
              </div>
              <div className="border-x border-slate-700/70 px-1">
                <div className="text-[10px] text-slate-400">Sende Kalan</div>
                <div className="font-mono-num font-bold text-sky-300 truncate">
                  {formatGold(remainingBalance)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Vaat Edilen Kâr</div>
                <div className="font-mono-num font-bold text-emerald-400 truncate">
                  +%20 ~ +%35/gün
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-2 text-[11px] text-amber-200">
            <Lock className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              Fon 4 günlük vadelidir. Katıldığın an tutar bakiyenden fona aktarılır ve fon durumunu
              Sağ Panelden canlı takip edebilirsin.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 border-t border-slate-700/80 bg-[#080F1E]/95 flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-xs sm:text-sm cursor-pointer"
          >
            Reddet
          </button>
          <button
            type="button"
            disabled={!canInvest}
            onClick={() => onAccept(selectedRatio)}
            className="hud-gold-cta min-h-[42px] px-5 py-2 rounded-xl text-[#3B1E08] font-bold text-xs sm:text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Kabul Et &amp; Yatır ({formatGold(investAmount)})
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface MysteryFundStatusPanelProps {
  fund: MysteryFundState;
}

export function MysteryFundStatusPanel({ fund }: MysteryFundStatusPanelProps) {
  const isCrashed = fund.status === 'crashed';
  const progressPct = Math.min(100, Math.round(((fund.daysElapsed ?? 0) / 4) * 100));
  const profitPct =
    fund.investedAmount > 0
      ? Math.round((fund.totalFakeProfit / fund.investedAmount) * 100)
      : 0;

  return (
    <div className="space-y-3">
      <div
        className={`rounded-2xl p-3 border-2 space-y-2.5 ${
          isCrashed
            ? 'bg-rose-50 border-rose-300'
            : 'bg-gradient-to-br from-[#0F172A] to-[#13223E] border-amber-400 text-white'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div
              className={`text-[10.5px] font-bold uppercase ${
                isCrashed ? 'text-rose-700' : 'text-amber-300'
              }`}
            >
              {isCrashed ? 'Fon İflas Etti (Dolandırıcılık)' : 'Aktif Yüksek Getirili Fon'}
            </div>
            <div className="text-base font-bold font-display">
              {isCrashed ? 'Gizemli Özel Fon · KAPANDI' : 'Gizemli Özel Fon'}
            </div>
          </div>
          <div className="text-right">
            <div className={`text-[10px] ${isCrashed ? 'text-rose-700' : 'text-slate-300'}`}>
              Güncel Fon Değeri
            </div>
            <div
              className={`text-lg font-bold font-mono-num ${
                isCrashed ? 'text-rose-700' : 'text-emerald-400'
              }`}
            >
              {formatGold(fund.currentBalance)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div
            className={`rounded-xl p-2 border ${
              isCrashed ? 'bg-white border-rose-200' : 'bg-white/5 border-white/15'
            }`}
          >
            <div className={`text-[10px] ${isCrashed ? 'text-rose-700' : 'text-slate-300'}`}>
              Yatırılan Ana Para
            </div>
            <div className="font-mono-num font-bold">{formatGold(fund.investedAmount)}</div>
          </div>
          <div
            className={`rounded-xl p-2 border ${
              isCrashed ? 'bg-white border-rose-200' : 'bg-white/5 border-white/15'
            }`}
          >
            <div className={`text-[10px] ${isCrashed ? 'text-rose-700' : 'text-slate-300'}`}>
              {isCrashed ? 'Buharlaşan Kâr' : 'Biriken Kâr'}
            </div>
            <div
              className={`font-mono-num font-bold ${
                isCrashed ? 'text-rose-600' : 'text-emerald-400'
              }`}
            >
              {isCrashed ? `-${formatGold(fund.totalFakeProfit)}` : `+${formatGold(fund.totalFakeProfit)} (+%${profitPct})`}
            </div>
          </div>
          <div
            className={`rounded-xl p-2 border ${
              isCrashed ? 'bg-white border-rose-200' : 'bg-white/5 border-white/15'
            }`}
          >
            <div className={`text-[10px] ${isCrashed ? 'text-rose-700' : 'text-slate-300'}`}>
              Vade Süreci
            </div>
            <div className="font-mono-num font-bold text-amber-400">
              {fund.daysElapsed} / 4 Gün
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="w-full h-2 rounded-full bg-black/30 overflow-hidden border border-white/15">
            <div
              className={`h-full transition-all duration-300 ${
                isCrashed
                  ? 'bg-rose-500'
                  : 'bg-gradient-to-r from-amber-400 to-emerald-400'
              }`}
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
          <div
            className={`text-[10.5px] ${
              isCrashed ? 'text-rose-700 font-semibold' : 'text-slate-300'
            }`}
          >
            {isCrashed
              ? '4. gün dolandırıcılık patlamasıyla tüm fon bakiyesi sıfırlandı.'
              : fund.daysElapsed === 0
              ? 'İlk günlük getiri bu günün sonunda fona eklenecek.'
              : `Fon büyüyor! Vade bitimine ${Math.max(0, 4 - fund.daysElapsed)} gün kaldı.`}
          </div>
        </div>
      </div>

      {/* History */}
      <div className="bg-white border-2 border-[#E5DAC1] rounded-2xl p-3 space-y-2">
        <div className="text-xs font-bold text-[#1E1B18]">Fon Günlük Hareket Geçmişi</div>
        {(fund.history ?? []).length === 0 ? (
          <p className="text-xs text-[#6E624C]">
            Henüz gün sonu işlemi gerçekleşmedi. İlk getiri gün sonunda burada görünecek.
          </p>
        ) : (
          <div className="divide-y divide-[#EAE0CA] text-xs">
            {fund.history.map((h) => {
              const isGain = h.profit >= 0;
              return (
                <div key={`${h.day}-${h.dayIndex}`} className="py-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-1.5">
                    {isGain ? (
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    )}
                    <span className="font-mono-num font-bold text-[#1E1B18] shrink-0">
                      {h.day}. Gün ({h.dayIndex}/4)
                    </span>
                    <span className="text-[#5C513D] truncate">{h.note}</span>
                  </div>
                  <div className="text-right shrink-0 font-mono-num">
                    <span className={`font-bold ${isGain ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {isGain ? `+${formatGold(h.profit)} (+%${h.ratePct})` : formatGold(h.profit)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface MysteryFundCrashModalProps {
  fund: MysteryFundState;
  onAcknowledge: () => void;
}

export function MysteryFundCrashModal({
  fund,
  onAcknowledge,
}: MysteryFundCrashModalProps) {
  const crashFee = fund.crashFeePaid ?? 0;
  const totalRealLoss = roundCurrency(fund.investedAmount + crashFee);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#090206]/88"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-rose-500 bg-gradient-to-b from-[#1E0910] via-[#170910] to-[#0E060A] text-rose-50 shadow-[0_24px_70px_rgba(225,29,72,0.38)]"
      >
        {/* Breaking News Banner */}
        <div className="bg-gradient-to-r from-rose-700 via-red-600 to-rose-700 px-3.5 sm:px-4 py-2 sm:py-2.5 border-b border-rose-300/40 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Newspaper className="w-5 h-5 text-amber-200 shrink-0" />
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-100 truncate">
              SON DAKİKA HABERİ · PİYASA ŞOKU
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-black/35 text-[10px] font-bold text-rose-100 shrink-0">
            4. GÜN
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 p-3 sm:p-5 space-y-2.5 sm:space-y-3.5 overflow-y-auto overscroll-contain">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/60 flex items-center justify-center text-rose-300 shrink-0">
              <AlertOctagon className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-white leading-tight">
                FONDAKİ PARALAR PATLADI!
              </h2>
              <p className="text-xs text-rose-200 mt-0.5">
                Gizemli fon yöneticisi ortadan kayboldu — dolandırıcılık ortaya çıktı!
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed bg-black/30 border border-rose-500/30 rounded-2xl p-3">
            Sabah ajanslara düşen acil habere göre 3 gündür yüksek kâr gösteren özel fonun bir
            saadet zinciri olduğu anlaşıldı. Şirket hesapları boşaltıldı, fon tamamen battı ve
            yatırımlar sıfırlandı!
          </p>

          <div className="rounded-2xl bg-black/40 border border-rose-500/40 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-rose-200">Fona Yatırılan Ana Para (Battı)</span>
              <span className="font-mono-num font-bold text-rose-400">
                -{formatGold(fund.investedAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-rose-200">3 Günlük Sahte Fon Kârı (Buharlaştı)</span>
              <span className="font-mono-num font-bold text-rose-400">
                -{formatGold(fund.totalFakeProfit)}
              </span>
            </div>
            {crashFee > 0 && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-rose-200">Takas &amp; Bloke Kesintisi (Bakiyenden Düştü)</span>
                <span className="font-mono-num font-bold text-rose-400">
                  -{formatGold(crashFee)}
                </span>
              </div>
            )}
            <div className="pt-1.5 border-t border-rose-500/30 flex items-center justify-between gap-2 text-sm font-extrabold">
              <span className="text-white inline-flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Toplam Gerçek Kayıp
              </span>
              <span className="font-mono-num text-rose-300">-{formatGold(totalRealLoss)}</span>
            </div>
          </div>
        </div>

        {/* Action */}
        <div className="px-4 py-3 border-t border-rose-500/30 bg-black/40 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onAcknowledge}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 border border-rose-300/40 text-white font-bold text-sm cursor-pointer shadow-lg"
          >
            Haberi Kapat &amp; Devam Et
          </button>
        </div>
      </motion.div>
    </div>
  );
}
