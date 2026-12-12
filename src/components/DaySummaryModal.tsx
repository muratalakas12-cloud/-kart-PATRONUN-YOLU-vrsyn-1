import { ArrowRight, CalendarCheck, TrendingDown, TrendingUp } from 'lucide-react';
import { DaySummaryReport } from '../types/game';
import { formatGold, roundCurrency } from '../utils/format';
import { getMarketConditionMeta } from '../engine/gameEngine';

interface DaySummaryModalProps {
  report: DaySummaryReport;
  onContinue: () => void;
}

export function DaySummaryModal({ report, onContinue }: DaySummaryModalProps) {
  const cashDelta = roundCurrency(report.cashAfter - report.cashBefore);
  const bankDelta = roundCurrency(report.bankAfter - report.bankBefore);
  const debtDelta = roundCurrency(report.debtAfter - report.debtBefore);
  const netDelta = roundCurrency(report.netWorthAfter - report.netWorthBefore);
  const nextMarketMeta = report.nextMarketCondition
    ? getMarketConditionMeta(report.nextMarketCondition)
    : null;

  const summaryRows = [
    {
      label: 'Nakit Para',
      before: report.cashBefore,
      delta: cashDelta,
      after: report.cashAfter,
      positiveIsGood: true,
    },
    {
      label: 'Banka Bakiyesi',
      before: report.bankBefore,
      delta: bankDelta,
      after: report.bankAfter,
      positiveIsGood: true,
    },
    {
      label: 'Toplam Borç',
      before: report.debtBefore,
      delta: debtDelta,
      after: report.debtAfter,
      positiveIsGood: false,
    },
    {
      label: 'Net Servet',
      before: report.netWorthBefore,
      delta: netDelta,
      after: report.netWorthAfter,
      positiveIsGood: true,
      highlight: true,
    },
  ];

  const formatDelta = (delta: number) => {
    const sign = delta > 0 ? '+' : '';
    return `${sign}${formatGold(delta, true)}`;
  };

  return (
    <section
      aria-labelledby="day-summary-title"
      className="w-full max-h-[95dvh] flex flex-col hud-cream-panel text-[#1E1B18] rounded-2xl sm:rounded-3xl overflow-hidden"
    >
      {/* Top 3D Sculpted Modal Header */}
      <div className="relative overflow-hidden modal-header-3d text-white px-3.5 py-2 sm:px-5 sm:py-3 [@media(max-height:480px)]:py-1.5 flex items-center justify-between gap-3 shrink-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-[2px] h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/70 to-transparent"
        />

        <div className="relative z-10 min-w-0">
          <div className="text-[10.5px] sm:text-[11px] font-bold text-amber-300 drop-shadow-[0_1px_1px_rgba(7,17,36,0.55)]">
            Gün Bitti · 10/10 Kart Tamamlandı
          </div>
          <h2
            id="day-summary-title"
            className="text-base sm:text-xl font-bold font-display leading-tight drop-shadow-[0_2px_2px_rgba(7,17,36,0.68)]"
          >
            {report.completedDay}. Gün Özeti
          </h2>
        </div>

        <div className="relative z-10 modal-icon-plaque-3d w-9 h-9 sm:w-10 sm:h-10 [@media(max-height:480px)]:w-8 [@media(max-height:480px)]:h-8 rounded-xl flex items-center justify-center shrink-0">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 top-0.5 h-1.5 rounded-full bg-white/35"
          />
          <CalendarCheck className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]" />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2.5 sm:p-4 [@media(max-height:480px)]:p-2.5 space-y-2.5 sm:space-y-3 [@media(max-height:480px)]:space-y-2 modal-body-3d">
        {/* Main Financial Comparison Table */}
        <div className="border-2 border-amber-300/90 rounded-2xl overflow-hidden bg-white shadow-xs">
          <div className="w-full">
            <table className="w-full table-fixed text-left border-collapse text-[11px] sm:text-xs">
              <thead>
                <tr className="bg-gradient-to-r from-[#FEF3C7] via-[#FDE68A] to-[#FCD34D] text-[#5C340D] border-b-2 border-amber-300 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.85)]">
                  <th className="w-[26%] py-2 px-2 sm:px-3 font-bold">Kalem</th>
                  <th className="w-[24%] py-2 px-1.5 sm:px-3 font-bold text-right">
                    Önceki
                  </th>
                  <th className="w-[25%] py-2 px-1.5 sm:px-3 font-bold text-right">
                    Değişim
                  </th>
                  <th className="w-[25%] py-2 px-2 sm:px-3 font-bold text-right">
                    Yeni
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE0CA]">
                {summaryRows.map((row) => {
                  const isGood = row.positiveIsGood ? row.delta >= 0 : row.delta <= 0;
                  const shortLabel =
                    row.label === 'Nakit Para'
                      ? 'Nakit'
                      : row.label === 'Banka Bakiyesi'
                      ? 'Banka'
                      : row.label === 'Toplam Borç'
                      ? 'Borç'
                      : 'Net Servet';
                  const roundedDelta = Math.round(row.delta);
                  const deltaStr =
                    roundedDelta === 0
                      ? '0 Gold'
                      : `${roundedDelta > 0 ? '+' : ''}${formatGold(roundedDelta)}`;

                  return (
                    <tr
                      key={row.label}
                      className={
                        row.highlight
                          ? 'bg-gradient-to-r from-[#FFF7E0] to-[#FEF0C7] font-bold'
                          : 'bg-[#FFFDF7]'
                      }
                    >
                      <td className="py-1.5 px-2 sm:px-3 text-[#1E1B18] truncate">
                        {shortLabel}
                      </td>
                      <td className="py-1.5 px-1.5 sm:px-3 text-right font-mono-num text-[#6E624C] truncate">
                        {formatGold(row.before)}
                      </td>
                      <td
                        className={`py-1.5 px-1.5 sm:px-3 text-right font-mono-num font-bold truncate ${
                          roundedDelta === 0
                            ? 'text-[#A0947C]'
                            : isGood
                            ? 'text-emerald-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {deltaStr}
                      </td>
                      <td className="py-1.5 px-2 sm:px-3 text-right font-mono-num font-bold text-[#1E1B18] truncate">
                        {formatGold(row.after)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3D Day Envelope Breakdown Tiles */}
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="bg-gradient-to-b from-white via-emerald-50 to-emerald-100/90 border-2 border-emerald-300 rounded-xl py-1.5 px-1.5 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3px_0_#6ee7b7,0_5px_10px_rgba(6,78,59,0.1)]">
            <div className="text-[10px] text-emerald-800 font-bold leading-tight">Nakit</div>
            <div className="text-sm font-bold font-mono-num text-emerald-700 leading-tight mt-0.5">
              {report.todayCounts.cash}
            </div>
          </div>
          <div className="bg-gradient-to-b from-white via-sky-50 to-sky-100/90 border-2 border-sky-300 rounded-xl py-1.5 px-1.5 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3px_0_#7dd3fc,0_5px_10px_rgba(12,74,110,0.1)]">
            <div className="text-[10px] text-sky-800 font-bold leading-tight">Eşya</div>
            <div className="text-sm font-bold font-mono-num text-sky-700 leading-tight mt-0.5">
              {report.todayCounts.item}
            </div>
          </div>
          <div className="bg-gradient-to-b from-white via-rose-50 to-rose-100/90 border-2 border-rose-300 rounded-xl py-1.5 px-1.5 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3px_0_#fda4af,0_5px_10px_rgba(136,19,55,0.1)]">
            <div className="text-[10px] text-rose-800 font-bold leading-tight">Borç</div>
            <div className="text-sm font-bold font-mono-num text-rose-700 leading-tight mt-0.5">
              {report.todayCounts.debt}
            </div>
          </div>
          <div className="bg-gradient-to-b from-white via-amber-50 to-amber-100/90 border-2 border-amber-300 rounded-xl py-1.5 px-1.5 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),0_3px_0_#fcd34d,0_5px_10px_rgba(120,53,15,0.1)]">
            <div className="text-[10px] text-amber-800 font-bold leading-tight">Sürpriz</div>
            <div className="text-sm font-bold font-mono-num text-amber-700 leading-tight mt-0.5">
              {report.todayCounts.surprise}
            </div>
          </div>
        </div>

        {/* End-of-Day Breakdown */}
        <div className="modal-card-3d rounded-2xl p-2.5 sm:p-3 space-y-1 text-[11px] sm:text-xs">
          <div className="font-bold text-[#1E1B18] text-xs mb-1 pb-1 border-b border-[#EAE0CA]">
            Gün Sonu Otomatik İşlemler
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#5C513D]">Banka Faizi Kazancı (günlük bileşik)</span>
            <span className="font-mono-num font-bold text-sky-700 whitespace-nowrap shrink-0">
              +{formatGold(report.bankInterestEarned, true)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#5C513D]">Borçlara İşleyen Faiz</span>
            <span className="font-mono-num font-bold text-rose-600 whitespace-nowrap shrink-0">
              {report.debtInterestAdded > 0
                ? `+${formatGold(report.debtInterestAdded, true)}`
                : '0 Gold'}
            </span>
          </div>
          {report.apartmentRentEarned !== undefined && report.apartmentRentEarned > 0 && (
            <div className="flex items-center justify-between gap-2 text-emerald-700 font-bold">
              <span>Gayrimenkul Kira Geliri</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                +{formatGold(report.apartmentRentEarned)}
              </span>
            </div>
          )}
          {report.ventureReport && (
            <div className="space-y-0.5">
              <div
                className={`flex items-center justify-between gap-2 font-bold ${
                  report.ventureReport.netDelta >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                <span className="truncate">
                  Kurum Bilançosu ({report.ventureReport.eventBadge})
                </span>
                <span className="font-mono-num whitespace-nowrap shrink-0">
                  {report.ventureReport.netDelta >= 0 ? '+' : ''}
                  {formatGold(report.ventureReport.netDelta)}
                </span>
              </div>
              {report.ventureReport.netDelta > 0 && (
                <div className="text-[10.5px] font-semibold text-amber-800">
                  ★ Kurum başarısı Günlük Görevler&apos;de ekstra ödül açtı!
                </div>
              )}
            </div>
          )}
          {report.mysteryFundProfit !== undefined && report.mysteryFundProfit > 0 && (
            <div className="flex items-center justify-between gap-2 text-emerald-700 font-bold">
              <span className="truncate">
                Gizemli Özel Fon ({report.mysteryFundDayIndex ?? 1}/3. Gün Kârı)
              </span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                +{formatGold(report.mysteryFundProfit)}
              </span>
            </div>
          )}
          {report.mysteryFundCrashed && (
            <div className="flex items-center justify-between gap-2 text-rose-700 font-bold">
              <span className="truncate">Gizemli Özel Fon · SON DAKİKA</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                Acil Bülten!
              </span>
            </div>
          )}
          {report.divorceTakenTotal !== undefined && report.divorceTakenTotal > 0 && (
            <div className="flex items-center justify-between gap-2 text-rose-700 font-bold">
              <span className="truncate">Boşanma Davası Mal Paylaşımı (%80)</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                -{formatGold(report.divorceTakenTotal)}
              </span>
            </div>
          )}
          {report.ventureCollapsedToday && (
            <div className="flex items-center justify-between gap-2 text-orange-700 font-bold">
              <span className="truncate">Kurum Yatırım Bulamadı</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                Acil Satış Bekliyor!
              </span>
            </div>
          )}
          {report.turkeyShockStarted && (
            <div
              className={`rounded-xl border px-2.5 py-2 space-y-1 ${
                report.turkeyShockStarted.isPositive
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-bold">
                <span className="truncate">
                  {report.turkeyShockStarted.isPositive ? '📈' : '⚡'} {report.turkeyShockStarted.title}
                </span>
                <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-white/80 border border-black/10 whitespace-nowrap shrink-0">
                  {report.turkeyShockStarted.startDay}–{report.turkeyShockStarted.endDay}. Gün
                </span>
              </div>
              <div className="text-[10.5px] leading-snug opacity-90">
                {report.turkeyShockStarted.headline}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                <span className="px-1.5 py-0.5 rounded bg-white/80 border border-black/10">
                  Hedef: {report.turkeyShockStarted.targetLabel}
                </span>
                {report.turkeyShockStarted.primaryIncomeDeltaPct !== 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-white/80 border border-black/10 font-mono-num">
                    Vergi Geliri:{' '}
                    {report.turkeyShockStarted.primaryIncomeDeltaPct > 0 ? '+' : ''}
                    %{report.turkeyShockStarted.primaryIncomeDeltaPct}
                  </span>
                )}
                {report.turkeyShockStarted.primaryCostDeltaPct !== 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-white/80 border border-black/10 font-mono-num">
                    Yatırım Maliyeti:{' '}
                    {report.turkeyShockStarted.primaryCostDeltaPct > 0 ? '+' : ''}
                    %{report.turkeyShockStarted.primaryCostDeltaPct}
                  </span>
                )}
              </div>
            </div>
          )}
          {report.turkeyShockExpiredTitle && (
            <div className="flex items-center justify-between gap-2 text-[#5C513D] font-semibold">
              <span className="truncate">Ekonomik Etki Sona Erdi: {report.turkeyShockExpiredTitle}</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">Normale Döndü</span>
            </div>
          )}
          {report.turkeyIncomeAccrued !== undefined && report.turkeyIncomeAccrued > 0 && (
            <div className="flex items-center justify-between gap-2 text-emerald-700 font-bold">
              <span className="truncate">Türkiye Şehir Geliri Birikti</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                +{formatGold(report.turkeyIncomeAccrued)}
              </span>
            </div>
          )}
          {report.turkeyBotReport && (
            <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-2.5 py-1.5 space-y-0.5 text-amber-950">
              <div className="flex items-center justify-between gap-2 font-bold">
                <span className="truncate">👷 {report.turkeyBotReport.botName}</span>
                <span className="font-mono-num whitespace-nowrap shrink-0 text-amber-900">
                  {report.turkeyBotReport.upgradesCount > 0
                    ? `${report.turkeyBotReport.upgradesCount} Yatırım`
                    : 'Beklemede'}
                </span>
              </div>
              <div className="text-[10.5px] leading-snug text-amber-900">
                {report.turkeyBotReport.summary}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-num font-semibold text-[#5C340D]">
                {report.turkeyBotReport.investmentCost > 0 && (
                  <span>Yatırım: -{formatGold(report.turkeyBotReport.investmentCost)}</span>
                )}
                {report.turkeyBotReport.commissionCost > 0 && (
                  <span>Komisyon (%10): -{formatGold(report.turkeyBotReport.commissionCost)}</span>
                )}
                {report.turkeyBotReport.dailySalaryPaid > 0 && (
                  <span>Günlük Maaş: -{formatGold(report.turkeyBotReport.dailySalaryPaid)}</span>
                )}
              </div>
            </div>
          )}
          {report.cityIncomeEarned !== undefined && report.cityIncomeEarned > 0 && (
            <div className="flex items-center justify-between gap-2 text-emerald-700 font-bold">
              <span className="truncate">Şehir Hakimiyeti Temettüsü</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                +{formatGold(report.cityIncomeEarned)}
              </span>
            </div>
          )}
          {report.cityUnlockedToday && (
            <div className="flex items-center justify-between gap-2 text-sky-800 font-bold">
              <span className="truncate">🏙️ Şehir Hakimiyeti Açıldı!</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                6 Bölge · Türkiye Kapısı
              </span>
            </div>
          )}
          {report.cityBlockedTurkeyHint && (
            <div className="flex items-center justify-between gap-2 text-amber-800 font-bold">
              <span className="truncate">🔒 Türkiye Kapısı Bekliyor</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                Şehir 6/6 Tamamlanmalı
              </span>
            </div>
          )}
          {report.turkeyUnlockedToday && (
            <div className="flex items-center justify-between gap-2 text-red-700 font-bold">
              <span className="truncate">🇹🇷 Türkiye Şehir Yönetimi Açıldı!</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                81 İl · 100. Güne Kadar
              </span>
            </div>
          )}
          {report.day100ReachedToday && (
            <div className="flex items-center justify-between gap-2 text-amber-800 font-bold">
              <span className="truncate">🏆 100. Gün Büyük Hedef Tamamlandı!</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                Zirve Ödülü
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#5C513D] truncate">Günlük Giderler (Kira, Yemek, Ulaşım, Faturalar)</span>
            <span className="font-mono-num font-bold text-[#1E1B18] whitespace-nowrap shrink-0">
              -{formatGold(report.expensesPaidFromCash)}
              {report.expensesUnpaidDebtCreated > 0
                ? ` (+${formatGold(report.expensesUnpaidDebtCreated)} borç)`
                : ''}
            </span>
          </div>
          {report.wealthTaxPaid !== undefined && report.wealthTaxPaid > 0 && (
            <div className="flex items-center justify-between gap-2 text-amber-800 font-semibold">
              <span>Varlık Bakım Vergisi</span>
              <span className="font-mono-num font-bold whitespace-nowrap shrink-0">
                -{formatGold(report.wealthTaxPaid)}
              </span>
            </div>
          )}
          {report.nextDayExpenseAmount !== undefined && (
            <div className="flex items-center justify-between gap-2 text-orange-700 font-semibold">
              <span>{report.nextDay}. Gün Güncel Yaşam Gideri</span>
              <span className="font-mono-num font-bold whitespace-nowrap shrink-0">
                {formatGold(report.nextDayExpenseAmount)}
              </span>
            </div>
          )}
          {report.trafficFineAmount !== undefined && report.trafficFineAmount > 0 && (
            <div className="flex items-center justify-between text-rose-700 font-bold gap-2">
              <span className="truncate">{report.trafficFineTitle ?? 'Trafik Cezası'}</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                {report.trafficFinePaidCash && report.trafficFinePaidCash > 0
                  ? `-${formatGold(report.trafficFinePaidCash)} (%25 indirimli)`
                  : `+${formatGold(report.trafficFineAddedDebt ?? report.trafficFineAmount)} borç`}
              </span>
            </div>
          )}
          {(report.enforcementSeizedCash > 0 || report.enforcementSeizedBank > 0) && (
            <div className="flex items-center justify-between gap-2 text-rose-700 font-bold">
              <span>İcra Otomatik Tahsilatı</span>
              <span className="font-mono-num whitespace-nowrap shrink-0">
                -{formatGold(report.enforcementSeizedCash + report.enforcementSeizedBank)}
              </span>
            </div>
          )}
          {report.creditScoreAfter !== undefined && (
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#EAE0CA]">
              <span className="text-[#5C513D]">Güncel Kredi Notu</span>
              <span
                className={`font-mono-num font-bold whitespace-nowrap shrink-0 ${
                  (report.creditDelta ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {report.creditScoreAfter}/100 (
                {(report.creditDelta ?? 0) >= 0 ? `+${report.creditDelta ?? 0}` : report.creditDelta})
              </span>
            </div>
          )}
          {nextMarketMeta && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#5C513D]">{report.nextDay}. Gün Piyasa</span>
              <span
                className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${nextMarketMeta.badgeClass}`}
              >
                {nextMarketMeta.label}
              </span>
            </div>
          )}
        </div>

        {report.dailyEvents.length > 0 && (
          <div className="bg-gradient-to-b from-amber-50 to-amber-100/80 border-2 border-amber-300 rounded-2xl p-2.5 space-y-0.5 shadow-xs">
            <div className="text-[11px] font-bold text-amber-950">Günün Notları</div>
            <ul className="space-y-0.5 text-[11px] text-amber-900 list-disc pl-3.5 leading-snug">
              {report.dailyEvents.map((ev, i) => (
                <li key={i}>{ev}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="border-t-2 border-amber-300 bg-gradient-to-r from-[#FFF8E6] via-[#FDECC8] to-[#FCE3B4] shadow-[inset_0_2px_0_rgba(255,255,255,0.85)] px-3.5 py-2 [@media(max-height:480px)]:py-1.5 sm:px-5 sm:py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
          <span
            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg border flex items-center justify-center shrink-0 shadow-[0_2px_0_rgba(0,0,0,0.12)] ${
              netDelta >= 0
                ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                : 'bg-rose-100 border-rose-300 text-rose-700'
            }`}
          >
            {netDelta >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            )}
          </span>
          <span className="text-[#5C340D] font-bold">Günlük Net:</span>
          <span
            className={`font-mono-num font-bold ${
              netDelta >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {formatDelta(netDelta)}
          </span>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="hud-gold-cta min-h-[40px] [@media(max-height:480px)]:min-h-[36px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-2xl text-[#3B1E08] font-bold font-display text-xs sm:text-base transition-all cursor-pointer whitespace-nowrap shrink-0 ml-auto"
        >
          <span>{report.nextDay}. Güne Başla</span>
          <ArrowRight className="w-4 h-4 text-[#92400E]" strokeWidth={2.5} />
        </button>
      </div>
    </section>
  );
}
