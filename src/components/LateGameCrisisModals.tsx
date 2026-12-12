import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  Flag,
  Gavel,
  HeartCrack,
  MapPin,
  Route,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Trophy,
} from 'lucide-react';
import {
  CITY_UNLOCK_DAY,
  DivorceEventState,
  MAX_GAME_DAY,
  OwnedVenture,
  TURKEY_UNLOCK_DAY,
} from '../types/game';
import { formatGold, roundCurrency } from '../utils/format';

interface DivorceShockModalProps {
  divorce: DivorceEventState;
  onAcknowledge: () => void;
}

export function DivorceShockModal({ divorce, onAcknowledge }: DivorceShockModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#09030C]/86"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-rose-500/80 bg-gradient-to-b from-[#1E0B18] via-[#170914] to-[#0D060D] text-rose-50 shadow-[0_24px_70px_rgba(225,29,72,0.38)]"
      >
        {/* Top Ribbon */}
        <div className="bg-gradient-to-r from-rose-700 via-pink-700 to-rose-700 px-3.5 sm:px-4 py-2 sm:py-2.5 border-b border-rose-300/40 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Scale className="w-5 h-5 text-amber-200 shrink-0" />
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-100 truncate">
              {divorce.triggeredDay}. GÜN · AİLE MAHKEMESİ TEBLİGATI
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-black/35 text-[10px] font-bold text-rose-100 shrink-0">
            %80 PAYLAŞIM
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 p-3 sm:p-5 space-y-2.5 sm:space-y-3.5 overflow-y-auto overscroll-contain">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/60 flex items-center justify-center text-rose-300 shrink-0">
              <HeartCrack className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-white leading-tight">
                Boşanma Davası Açıldı!
              </h2>
              <p className="text-xs text-rose-200 mt-0.5">
                {divorce.spouseName} tüm birikiminin %80&apos;ini nafaka ve mal paylaşımıyla aldı.
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed bg-black/30 border border-rose-500/30 rounded-2xl p-3">
            Sabah kapına gelen mahkeme tebligatıyla evliliğin sona erdiği ve hesaplarına tedbir
            konulduğu bildirildi. Nakit ve banka varlıklarının %80&apos;i karşı tarafa aktarıldı.
          </p>

          <div className="rounded-2xl bg-black/40 border border-rose-500/40 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-rose-200">Nakitten Kesilen (%80)</span>
              <span className="font-mono-num font-bold text-rose-400">
                -{formatGold(divorce.takenCash)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-rose-200">Bankadan Kesilen (%80)</span>
              <span className="font-mono-num font-bold text-rose-400">
                -{formatGold(divorce.takenBank)}
              </span>
            </div>
            <div className="pt-1.5 border-t border-rose-500/30 flex items-center justify-between gap-2 text-sm font-extrabold">
              <span className="text-white">Toplam Alınan Tutar</span>
              <span className="font-mono-num text-rose-300">-{formatGold(divorce.totalTaken)}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-300">
              <span>Elinde Kalan Toplam Bakiye (%20)</span>
              <span className="font-mono-num">{formatGold(divorce.remainingBalance)}</span>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-rose-500/30 bg-black/40 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onAcknowledge}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 border border-rose-300/40 text-white font-bold text-sm cursor-pointer shadow-lg"
          >
            Tebligatı Kabullen &amp; Devam Et
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface VentureCollapseSaleModalProps {
  day: number;
  venture: OwnedVenture;
  onSellAtLoss: () => void;
}

export function VentureCollapseSaleModal({
  day,
  venture,
  onSellAtLoss,
}: VentureCollapseSaleModalProps) {
  const isFootball = venture.kind === 'football';
  const salvagePrice =
    venture.salvagePrice ??
    Math.max(1000, Math.round((venture.purchasePrice * 0.2) / 100) * 100);
  const lossAmount = Math.max(0, roundCurrency(venture.purchasePrice - salvagePrice));

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0B0504]/86"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-orange-500/80 bg-gradient-to-b from-[#1E1008] via-[#170C07] to-[#0D0705] text-orange-50 shadow-[0_24px_70px_rgba(234,88,12,0.35)]"
      >
        {/* Top Ribbon */}
        <div className="bg-gradient-to-r from-orange-700 via-red-700 to-orange-700 px-3.5 sm:px-4 py-2 sm:py-2.5 border-b border-orange-300/40 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-5 h-5 text-amber-200 shrink-0" />
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-100 truncate">
              {day}. GÜN · YATIRIM KRİZİ &amp; İFLAS
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-black/35 text-[10px] font-bold text-orange-100 shrink-0">
            ACİL SATIŞ
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 p-3 sm:p-5 space-y-2.5 sm:space-y-3.5 overflow-y-auto overscroll-contain">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-400/60 flex items-center justify-center text-orange-300 shrink-0">
              {isFootball ? <Trophy className="w-7 h-7" /> : <Building2 className="w-7 h-7" />}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-white leading-tight">
                {venture.name} Battı!
              </h2>
              <p className="text-xs text-orange-200 mt-0.5">
                Yeni yatırım alamadığı için kurumu zararına acil satışa çıkarmak zorundasın.
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-orange-100/90 leading-relaxed bg-black/30 border border-orange-500/30 rounded-2xl p-3">
            Beklenen sponsor ve sermaye yatırımları iptal oldu; vadesi gelen borçlar yüzünden kurum
            faaliyetlerini durdurdu. Haciz gelmeden elindeki tek teklife razı olup zararına
            tasfiye etmelisin.
          </p>

          <div className="rounded-2xl bg-black/40 border border-orange-500/40 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-orange-200">Ödediğin Alış Bedeli</span>
              <span className="font-mono-num font-bold text-slate-200">
                {formatGold(venture.purchasePrice)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-orange-200 inline-flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                <span>Zararına Satış Kaybı (-%80)</span>
              </span>
              <span className="font-mono-num font-bold text-rose-400">
                -{formatGold(lossAmount)}
              </span>
            </div>
            <div className="pt-1.5 border-t border-orange-500/30 flex items-center justify-between gap-2 text-sm font-extrabold">
              <span className="text-white inline-flex items-center gap-1.5">
                <Gavel className="w-4 h-4 text-amber-300" />
                <span>Hurda / Tasfiye Satış Bedeli</span>
              </span>
              <span className="font-mono-num text-emerald-400">+{formatGold(salvagePrice)}</span>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-orange-500/30 bg-black/40 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onSellAtLoss}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 border border-orange-300/40 text-white font-bold text-sm cursor-pointer shadow-lg"
          >
            Zararına Sat &amp; Tasfiye Et (+{formatGold(salvagePrice)})
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface TurkeyUnlockModalProps {
  day: number;
  onGoToTurkeyMap: () => void;
  onContinue: () => void;
}

export function TurkeyUnlockModal({
  day,
  onGoToTurkeyMap,
  onContinue,
}: TurkeyUnlockModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#071B2E]/84"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-[#0F2442] via-[#13325C] to-[#0B1B33] text-white shadow-[0_24px_70px_rgba(245,158,11,0.35)]"
      >
        <div className="bg-gradient-to-r from-red-700 via-rose-600 to-red-700 px-3.5 sm:px-4 py-2 sm:py-2.5 border-b border-amber-300/60 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Flag className="w-5 h-5 text-amber-200 shrink-0" />
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-100 truncate">
              {Math.max(TURKEY_UNLOCK_DAY, day)}. GÜN · YENİ BÖLÜM AÇILDI
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-black/30 text-[10px] font-bold text-amber-200 shrink-0">
            GÜN {MAX_GAME_DAY}&apos;E KADAR DEVAM
          </span>
        </div>

        <div className="flex-1 min-h-0 p-3 sm:p-5 space-y-2.5 sm:space-y-3.5 overflow-y-auto overscroll-contain">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-red-700 border-2 border-amber-300 flex items-center justify-center text-white shrink-0 shadow">
              <MapPin className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-amber-200 leading-tight">
                Türkiye Şehir Yönetimi Açıldı!
              </h2>
              <p className="text-xs text-sky-100 mt-0.5">
                Şehir Hakimiyeti&apos;ndeki 6 bölgeyi fethedip Ulusal Lisansı kazandın. Artık 81 ili
                satın alıp dev bir yatırım imparatorluğu kurabilirsin!
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-black/30 border border-amber-300/30 p-3 space-y-2 text-xs text-sky-100">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">81 İl &amp; Yatırım Zorunluluğu:</strong> Satın alınan
                şehir tek başına gelir üretmez. Önce 🏭 Fabrika, 🏠 Ev, 🏫 Okul, 🏥 Hastane, 🛣️ Yol
                ve 🏬 AVM yatırımları kurmalısın.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Route className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Şehir Seviyesi &amp; Yol Ağı:</strong> Yatırımlar
                şehrini Sv.5&apos;e taşır. Sahip olduğun şehirleri birbirine bağlayarak verimi +%15
                artırabilirsin.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Crown className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Alt Menüde Yeni Sekme:</strong> Eski eş sekmesinin
                yerine <strong className="text-amber-200">Türkiye</strong> bayrağı sekmesi eklendi.
                Oyun şimdi <strong className="text-amber-200">{MAX_GAME_DAY}. Güne</strong> kadar
                devam ediyor!
              </span>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-amber-300/30 bg-black/35 flex flex-col sm:flex-row items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onContinue}
            className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs cursor-pointer"
          >
            Masada Kal
          </button>
          <button
            type="button"
            onClick={onGoToTurkeyMap}
            className="hud-gold-cta w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl text-[#3B1E08] font-bold font-display text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Türkiye Haritasına Git</span>
            <ArrowRight className="w-4 h-4 text-[#92400E]" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface Day100CelebrationModalProps {
  ownedCitiesCount: number;
  totalCityIncomeCollected: number;
  netWorth: number;
  onAcknowledge: () => void;
}

export function Day100CelebrationModal({
  ownedCitiesCount,
  totalCityIncomeCollected,
  netWorth,
  onAcknowledge,
}: Day100CelebrationModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#071B2E]/86"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-[#162C50] via-[#0F2442] to-[#091529] text-white shadow-[0_24px_80px_rgba(250,204,21,0.4)]"
      >
        <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 px-3.5 sm:px-4 py-2 sm:py-2.5 border-b border-amber-200 flex items-center justify-between gap-2 text-[#3B1E08] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="w-5 h-5 shrink-0" />
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider truncate">
              {MAX_GAME_DAY}. GÜN · BÜYÜK ZİRVE TAMAMLANDI
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#3B1E08]/15 text-[10px] font-bold shrink-0">
            EFSANE BAŞARI
          </span>
        </div>

        <div className="flex-1 min-h-0 p-3 sm:p-5 space-y-2.5 sm:space-y-3.5 overflow-y-auto overscroll-contain">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center text-amber-300 shrink-0">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-amber-200 leading-tight">
                {MAX_GAME_DAY}. Güne Ulaştın!
              </h2>
              <p className="text-xs text-sky-100 mt-0.5">
                Üç Kart: Patronun Yolu ve Türkiye Şehir Yönetimi maratonunu başarıyla tamamladın.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-black/35 border border-amber-300/30 p-2.5">
              <div className="text-[10px] text-sky-200 font-semibold">Şehir Sayısı</div>
              <div className="text-base font-mono-num font-extrabold text-emerald-300 mt-0.5">
                {ownedCitiesCount} / 81
              </div>
            </div>
            <div className="rounded-2xl bg-black/35 border border-amber-300/30 p-2.5">
              <div className="text-[10px] text-sky-200 font-semibold">Şehir Kazancı</div>
              <div className="text-sm font-mono-num font-extrabold text-amber-300 mt-0.5">
                {formatGold(totalCityIncomeCollected)}
              </div>
            </div>
            <div className="rounded-2xl bg-black/35 border border-amber-300/30 p-2.5">
              <div className="text-[10px] text-sky-200 font-semibold">Net Servet</div>
              <div className="text-sm font-mono-num font-extrabold text-white mt-0.5">
                {formatGold(netWorth)}
              </div>
            </div>
          </div>

          <p className="text-xs text-sky-100/90 leading-relaxed bg-black/25 border border-white/10 rounded-2xl p-3">
            İstersen 81 şehrin tamamını fethetmek ve tüm yatırımları maksimum seviyeye çıkarmak için
            serbest modda oynamaya devam edebilirsin!
          </p>
        </div>

        <div className="px-4 py-3 border-t border-amber-300/30 bg-black/35 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onAcknowledge}
            className="hud-gold-cta w-full sm:w-auto min-h-[44px] px-6 py-2 rounded-xl text-[#3B1E08] font-bold font-display text-sm cursor-pointer"
          >
            Serbest Modda Devam Et
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface CityUnlockModalProps {
  day: number;
  onGoToCityMap: () => void;
  onContinue: () => void;
}

export function CityUnlockModal({
  day,
  onGoToCityMap,
  onContinue,
}: CityUnlockModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#04111F]/84"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18]"
      >
        <div className="relative overflow-hidden modal-header-3d text-white px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-[2px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/75 to-transparent"
          />
          <div className="relative z-10 flex items-center gap-2 min-w-0">
            <Building2 className="w-5 h-5 text-amber-300 shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-200 truncate">
              {Math.max(CITY_UNLOCK_DAY, day)}. Gün · Yeni Bölüm Açıldı
            </span>
          </div>
          <span className="relative z-10 font-mono-num text-[11px] font-bold text-amber-100 shrink-0">
            6 Bölge
          </span>
        </div>

        <div className="flex-1 min-h-0 p-4 sm:p-5 space-y-3 overflow-y-auto overscroll-contain modal-body-3d">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl modal-icon-plaque-3d flex items-center justify-center text-amber-300 shrink-0">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-[#1E1B18] leading-tight">
                Şehir Hakimiyeti Başladı!
              </h2>
              <p className="text-xs text-[#5C513D] mt-0.5">
                Türkiye Haritası&apos;na açılmadan önce kendi metropolündeki 6 bölgeyi fethedip
                Ulusal Genişleme Lisansı kazanmalısın.
              </p>
            </div>
          </div>

          <div className="modal-card-3d rounded-2xl p-3 space-y-2 text-xs text-[#4A4132]">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#1E1B18]">3 Aşamalı Fetih:</strong> Her bölgenin giriş
                şartını sağla, 3 kademeli hissesini topla (kriz günlerinde %20 indirimli!) ve
                yerel rakip patronu <strong className="text-[#1E1B18]">3 Kart Düellosu</strong>nda yen.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <TrendingDown className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#1E1B18]">Kalıcı Güçler &amp; Temettü:</strong> Ele
                geçirdiğin her bölge her gün sana düzenli Gold öder; kart kazancı, depo kârı, banka
                faizi ve kriz kalkanı sağlar.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Flag className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#1E1B18]">Türkiye Kapısı:</strong> {TURKEY_UNLOCK_DAY}.
                günde Türkiye Haritası ancak <strong className="text-[#1E1B18]">6/6 bölgeyi
                fetheden</strong> patronlara açılır.
              </span>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-[#E5DAC1] bg-[#FAF1DA] flex flex-col sm:flex-row items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onContinue}
            className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl modal-btn-3d bg-white border border-[#DEC998] text-[#4A4132] font-bold text-xs cursor-pointer"
          >
            Masada Kal
          </button>
          <button
            type="button"
            onClick={onGoToCityMap}
            className="hud-gold-cta w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-xl text-[#3B1E08] font-bold font-display text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Şehir Haritasına Git</span>
            <ArrowRight className="w-4 h-4 text-[#92400E]" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface CityLicenseModalProps {
  day: number;
  dailyDividend: number;
  onAcknowledge: () => void;
}

export function CityLicenseModal({
  day,
  dailyDividend,
  onAcknowledge,
}: CityLicenseModalProps) {
  const daysRemaining = Math.max(0, TURKEY_UNLOCK_DAY - day);
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#04111F]/84"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="w-full max-w-lg max-h-[95dvh] flex flex-col hud-cream-panel rounded-2xl sm:rounded-3xl overflow-hidden text-[#1E1B18]"
      >
        <div className="relative overflow-hidden panel-gold-header-3d px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-800 shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#3B1E08] truncate">
              6/6 Bölge Fethedildi · Şehrin Patronu
            </span>
          </div>
          <span className="font-mono-num text-[11px] font-bold text-[#5C340D] shrink-0">
            +{formatGold(dailyDividend)}/gün
          </span>
        </div>

        <div className="flex-1 min-h-0 p-4 sm:p-5 space-y-3 overflow-y-auto overscroll-contain modal-body-3d">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 border-2 border-[#78350F] flex items-center justify-center text-[#3B1E08] shrink-0 shadow">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-[#1E1B18] leading-tight">
                Ulusal Genişleme Lisansı Kazanıldı!
              </h2>
              <p className="text-xs text-[#5C513D] mt-0.5">
                Şehirdeki tüm rakip patronları devirdin! Artık günlük toplam{' '}
                <strong className="font-mono-num text-emerald-700">{formatGold(dailyDividend)}</strong>{' '}
                şehir temettüsü ve tüm bölge güçlendirmeleri aktif.
              </p>
            </div>
          </div>

          <div className="modal-card-3d rounded-2xl p-3 text-xs text-[#4A4132] leading-relaxed">
            {daysRemaining > 0
              ? `Türkiye Haritası geçiş hakkın onaylandı! ${TURKEY_UNLOCK_DAY}. güne (${daysRemaining} gün sonra) ulaştığında 81 il otomatik olarak açılacak.`
              : `Türkiye Haritası geçiş hakkın onaylandı!`}
          </div>
        </div>

        <div className="px-4 py-3 border-t border-[#E5DAC1] bg-[#FAF1DA] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onAcknowledge}
            className="hud-gold-cta w-full sm:w-auto min-h-[44px] px-6 py-2 rounded-xl text-[#3B1E08] font-bold font-display text-sm cursor-pointer"
          >
            Harika, Devam Et
          </button>
        </div>
      </motion.div>
    </div>
  );
}

