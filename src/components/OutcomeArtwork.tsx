import { useId, useState } from 'react';
import { EnvelopeOutcome, SpouseItemKind, SpouseType } from '../types/game';
import { formatGold } from '../utils/format';
import kokosSpousePortrait from '../assets/images/kokos_glam_portrait_1797001110205.jpg';
import kokosPoseShopping from '../assets/images/kokos_pose_shopping_1797001227629.jpg';
import kokosPoseVacation from '../assets/images/kokos_pose_vacation_1797001227028.jpg';
import kokosPoseCar from '../assets/images/kokos_pose_car_1797001228943.jpg';
import kumarbazSpousePortrait from '../assets/images/kumarbaz_spouse_portrait_1797001110631.jpg';
import kumarbazPoseCasino from '../assets/images/kumarbaz_pose_casino_1797001229615.jpg';
import kumarbazPoseCrypto from '../assets/images/kumarbaz_pose_crypto_1797001229376.jpg';
import kumarbazPoseCar from '../assets/images/kumarbaz_pose_car_1797001229605.jpg';

export interface OutcomeVisualTheme {
  categoryLabel: string;
  cardBgClass: string;
  borderClass: string;
  pillBgClass: string;
  amountTextClass: string;
  glowColor: string;
  isNegative: boolean;
}

export function getOutcomeVisualTheme(outcome: EnvelopeOutcome): OutcomeVisualTheme {
  if (outcome.type === 'CASH') {
    const isBig =
      outcome.title.includes('Büyük') ||
      outcome.title.includes('Dev') ||
      outcome.title.includes('VIP') ||
      outcome.title.includes('Yüklü');
    return {
      categoryLabel: isBig ? 'Büyük Nakit' : 'Nakit Para',
      cardBgClass: 'from-[#4ADE80] via-[#22C55E] to-[#15803D]',
      borderClass: 'border-[#FEF08A]',
      pillBgClass: 'bg-[#052E16]/85 border-[#86EFAC]/50',
      amountTextClass: 'text-[#FEF08A]',
      glowColor: 'rgba(74, 222, 128, 0.75)',
      isNegative: false,
    };
  }

  if (outcome.type === 'DEBT') {
    return {
      categoryLabel: 'Borç',
      cardBgClass: 'from-[#F87171] via-[#DC2626] to-[#991B1B]',
      borderClass: 'border-[#FECACA]',
      pillBgClass: 'bg-[#450A0A]/85 border-[#FCA5A5]/50',
      amountTextClass: 'text-[#FDE047]',
      glowColor: 'rgba(248, 113, 113, 0.75)',
      isNegative: true,
    };
  }

  if (outcome.type === 'ITEM') {
    switch (outcome.itemCategory) {
      case 'phone':
        return {
          categoryLabel: 'Eşya',
          cardBgClass: 'from-[#38BDF8] via-[#2563EB] to-[#1E3A8A]',
          borderClass: 'border-[#BAE6FD]',
          pillBgClass: 'bg-[#0F172A]/85 border-[#7DD3FC]/50',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(56, 189, 248, 0.75)',
          isNegative: false,
        };
      case 'watch':
        return {
          categoryLabel: 'Değerli Eşya',
          cardBgClass: 'from-[#E879F9] via-[#9333EA] to-[#581C87]',
          borderClass: 'border-[#F5D0FE]',
          pillBgClass: 'bg-[#2E1065]/85 border-[#E9D5FF]/50',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(216, 180, 254, 0.75)',
          isNegative: false,
        };
      case 'laptop':
        return {
          categoryLabel: 'Teknoloji',
          cardBgClass: 'from-[#60A5FA] via-[#1D4ED8] to-[#1E3A8A]',
          borderClass: 'border-[#FEF08A]',
          pillBgClass: 'bg-[#0F172A]/85 border-[#93C5FD]/50',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(96, 165, 250, 0.75)',
          isNegative: false,
        };
      case 'jewelry':
        return {
          categoryLabel: 'Mücevher',
          cardBgClass: 'from-[#2DD4BF] via-[#0D9488] to-[#115E59]',
          borderClass: 'border-[#CCFBF1]',
          pillBgClass: 'bg-[#042F2E]/85 border-[#99F6E4]/50',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(45, 212, 191, 0.75)',
          isNegative: false,
        };
      case 'gold':
        return {
          categoryLabel: 'Külçe Altın',
          cardBgClass: 'from-[#818CF8] via-[#4F46E5] to-[#312E81]',
          borderClass: 'border-[#FDE047]',
          pillBgClass: 'bg-[#1E1B4B]/85 border-[#FDE047]/60',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(250, 204, 21, 0.78)',
          isNegative: false,
        };
      case 'car':
        return {
          categoryLabel: 'Araç',
          cardBgClass: 'from-[#FB923C] via-[#EA580C] to-[#9A3412]',
          borderClass: 'border-[#FEF08A]',
          pillBgClass: 'bg-[#431407]/85 border-[#FDBA74]/55',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(251, 146, 60, 0.78)',
          isNegative: false,
        };
      case 'art':
        return {
          categoryLabel: 'Sanat Eseri',
          cardBgClass: 'from-[#C084FC] via-[#7E22CE] to-[#4C1D95]',
          borderClass: 'border-[#F3E8FF]',
          pillBgClass: 'bg-[#2E1065]/85 border-[#D8B4FE]/55',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(192, 132, 252, 0.75)',
          isNegative: false,
        };
      case 'crypto_rig':
        return {
          categoryLabel: 'Kripto Kasa',
          cardBgClass: 'from-[#22D3EE] via-[#0284C7] to-[#1E3A8A]',
          borderClass: 'border-[#CFFAFE]',
          pillBgClass: 'bg-[#082F49]/85 border-[#67E8F9]/55',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(34, 211, 238, 0.78)',
          isNegative: false,
        };
      case 'yacht':
        return {
          categoryLabel: 'Lüks Yat',
          cardBgClass: 'from-[#38BDF8] via-[#0369A1] to-[#0C4A6E]',
          borderClass: 'border-[#E0F2FE]',
          pillBgClass: 'bg-[#082F49]/85 border-[#7DD3FC]/55',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(56, 189, 248, 0.78)',
          isNegative: false,
        };
      case 'villa':
        return {
          categoryLabel: 'Gayrimenkul',
          cardBgClass: 'from-[#34D399] via-[#059669] to-[#064E3B]',
          borderClass: 'border-[#FEF08A]',
          pillBgClass: 'bg-[#022C22]/85 border-[#6EE7B7]/55',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(52, 211, 153, 0.78)',
          isNegative: false,
        };
      case 'helicopter':
        return {
          categoryLabel: 'Hava Aracı',
          cardBgClass: 'from-[#FBBF24] via-[#D97706] to-[#78350F]',
          borderClass: 'border-[#FEF9C3]',
          pillBgClass: 'bg-[#451A03]/85 border-[#FDE047]/65',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(251, 191, 36, 0.85)',
          isNegative: false,
        };
      case 'antique':
      default:
        return {
          categoryLabel: 'Antika Eşya',
          cardBgClass: 'from-[#FBBF24] via-[#D97706] to-[#92400E]',
          borderClass: 'border-[#FEF9C3]',
          pillBgClass: 'bg-[#451A03]/85 border-[#FDE047]/60',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(251, 191, 36, 0.78)',
          isNegative: false,
        };
    }
  }

  // SURPRISE variants
  switch (outcome.surpriseKind) {
    case 'luxury_spouse':
      return {
        categoryLabel: 'Kokoş Eş',
        cardBgClass: 'from-[#F472B6] via-[#DB2777] to-[#831843]',
        borderClass: 'border-[#FDE047]',
        pillBgClass: 'bg-[#500724]/85 border-[#F9A8D4]/60',
        amountTextClass: 'text-[#FEF08A]',
        glowColor: 'rgba(244, 114, 182, 0.78)',
        isNegative: true,
      };
    case 'gambler_spouse':
      return {
        categoryLabel: 'Vurdumduymaz Eş',
        cardBgClass: 'from-[#EF4444] via-[#B91C1C] to-[#450A0A]',
        borderClass: 'border-[#FDE047]',
        pillBgClass: 'bg-[#2A0505]/90 border-[#FCA5A5]/60',
        amountTextClass: 'text-[#FDE047]',
        glowColor: 'rgba(239, 68, 68, 0.78)',
        isNegative: true,
      };
    case 'economic_crisis':
      return {
        categoryLabel: 'Ekonomik Kriz',
        cardBgClass: 'from-[#EF4444] via-[#991B1B] to-[#450A0A]',
        borderClass: 'border-[#FCA5A5]',
        pillBgClass: 'bg-[#2A0505]/90 border-[#FCA5A5]/65',
        amountTextClass: 'text-[#FDE047]',
        glowColor: 'rgba(239, 68, 68, 0.85)',
        isNegative: true,
      };
    case 'market_shift':
      if (outcome.isPositiveOutcome) {
        return {
          categoryLabel: 'Piyasa Dalgası',
          cardBgClass: 'from-[#10B981] via-[#0284C7] to-[#1E3A8A]',
          borderClass: 'border-[#FEF08A]',
          pillBgClass: 'bg-[#082F49]/85 border-[#67E8F9]/60',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(16, 185, 129, 0.8)',
          isNegative: false,
        };
      }
      return {
        categoryLabel: 'Piyasa Şoku',
        cardBgClass: 'from-[#F97316] via-[#DC2626] to-[#7F1D1D]',
        borderClass: 'border-[#FDBA74]',
        pillBgClass: 'bg-[#450A0A]/85 border-[#FCA5A5]/60',
        amountTextClass: 'text-[#FDE047]',
        glowColor: 'rgba(249, 115, 22, 0.82)',
        isNegative: true,
      };
    case 'crisis_hedge':
      return {
        categoryLabel: 'Kriz Kalkanı',
        cardBgClass: 'from-[#F59E0B] via-[#059669] to-[#064E3B]',
        borderClass: 'border-[#FEF08A]',
        pillBgClass: 'bg-[#022C22]/85 border-[#FDE047]/65',
        amountTextClass: 'text-[#FEF08A]',
        glowColor: 'rgba(250, 204, 21, 0.82)',
        isNegative: false,
      };
    case 'credit_crunch':
      if (outcome.isPositiveOutcome) {
        return {
          categoryLabel: 'Kredibilite Primi',
          cardBgClass: 'from-[#38BDF8] via-[#0284C7] to-[#1E3A8A]',
          borderClass: 'border-[#FEF08A]',
          pillBgClass: 'bg-[#0F172A]/85 border-[#7DD3FC]/60',
          amountTextClass: 'text-[#FEF08A]',
          glowColor: 'rgba(56, 189, 248, 0.82)',
          isNegative: false,
        };
      }
      return {
        categoryLabel: 'Kredi Sıkılaşması',
        cardBgClass: 'from-[#EF4444] via-[#B91C1C] to-[#450A0A]',
        borderClass: 'border-[#FECACA]',
        pillBgClass: 'bg-[#2A0505]/90 border-[#FCA5A5]/60',
        amountTextClass: 'text-[#FDE047]',
        glowColor: 'rgba(239, 68, 68, 0.82)',
        isNegative: true,
      };
    case 'liquidity_freeze':
      return {
        categoryLabel: 'Enflasyon Şoku',
        cardBgClass: 'from-[#F59E0B] via-[#DC2626] to-[#7F1D1D]',
        borderClass: 'border-[#FED7AA]',
        pillBgClass: 'bg-[#450A0A]/85 border-[#FDBA74]/60',
        amountTextClass: 'text-[#FDE047]',
        glowColor: 'rgba(245, 158, 11, 0.8)',
        isNegative: true,
      };
    case 'traffic_fine':
    case 'rent_hike':
    case 'penalty':
      return {
        categoryLabel:
          outcome.surpriseKind === 'traffic_fine'
            ? 'Trafik Cezası'
            : outcome.surpriseKind === 'rent_hike'
            ? 'Kira Artışı'
            : 'Acil Masraf',
        cardBgClass: 'from-[#FB923C] via-[#DC2626] to-[#991B1B]',
        borderClass: 'border-[#FED7AA]',
        pillBgClass: 'bg-[#450A0A]/85 border-[#FCA5A5]/50',
        amountTextClass: 'text-[#FDE047]',
        glowColor: 'rgba(248, 113, 113, 0.75)',
        isNegative: true,
      };
    case 'bank_bonus':
    case 'grace_period':
      return {
        categoryLabel: outcome.surpriseKind === 'bank_bonus' ? 'Banka Primi' : 'Ek Süre',
        cardBgClass: 'from-[#38BDF8] via-[#2563EB] to-[#1E3A8A]',
        borderClass: 'border-[#FDE047]',
        pillBgClass: 'bg-[#0F172A]/85 border-[#7DD3FC]/50',
        amountTextClass: 'text-[#FEF08A]',
        glowColor: 'rgba(56, 189, 248, 0.75)',
        isNegative: false,
      };
    case 'debt_relief':
    case 'tax_refund':
      return {
        categoryLabel: outcome.surpriseKind === 'debt_relief' ? 'Borç Affı' : 'Vergi İadesi',
        cardBgClass: 'from-[#34D399] via-[#059669] to-[#065F46]',
        borderClass: 'border-[#FEF08A]',
        pillBgClass: 'bg-[#022C22]/85 border-[#6EE7B7]/50',
        amountTextClass: 'text-[#FEF08A]',
        glowColor: 'rgba(52, 211, 153, 0.75)',
        isNegative: false,
      };
    case 'jackpot':
    default:
      return {
        categoryLabel: 'Özel Sürpriz',
        cardBgClass: 'from-[#2DD4BF] via-[#059669] to-[#0F766E]',
        borderClass: 'border-[#FEF08A]',
        pillBgClass: 'bg-[#042F2E]/85 border-[#FDE047]/60',
        amountTextClass: 'text-[#FEF08A]',
        glowColor: 'rgba(250, 204, 21, 0.85)',
        isNegative: false,
      };
  }
}

export function OutcomeArtwork({
  outcome,
  className = 'w-20 h-20',
}: {
  outcome: EnvelopeOutcome;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');

  // 1. CASH — Volumetric 3D Stacked Gold Coins & Crisp Banknote Bundle
  if (outcome.type === 'CASH') {
    const coinTopId = `cTop-${uid}`;
    const coinSideId = `cSide-${uid}`;
    const billId = `bill-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={coinTopId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="45%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </radialGradient>
          <linearGradient id={coinSideId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#92400E" />
            <stop offset="40%" stopColor="#F59E0B" />
            <stop offset="75%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id={billId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="50%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>
        {/* Floor Contact Shadow */}
        <ellipse cx="60" cy="87" rx="46" ry="7.5" fill="#020617" fillOpacity="0.38" />
        {/* 3D Stacked Banknote Bundle Behind */}
        <g transform="rotate(-11 56 46)">
          <rect x="16" y="27" width="76" height="42" rx="6" fill="#052E16" />
          <rect x="16" y="24" width="76" height="42" rx="6" fill="#15803D" stroke="#052E16" strokeWidth="1.8" />
          <rect x="18" y="21" width="76" height="42" rx="6" fill={`url(#${billId})`} stroke="#052E16" strokeWidth="2.2" />
          <rect x="24" y="27" width="64" height="30" rx="3.5" fill="#BBF7D0" fillOpacity="0.72" stroke="#15803D" strokeWidth="1.6" />
          {/* Golden Currency Strap */}
          <rect x="46" y="21" width="18" height="42" fill="#FACC15" stroke="#92400E" strokeWidth="1.4" />
          <circle cx="55" cy="42" r="8.5" fill="#16A34A" stroke="#FEF08A" strokeWidth="1.5" />
          <text x="55" y="46.5" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#FFFBEB">G</text>
          <path d="M20 23 H88 L72 34 H20 Z" fill="#FFFFFF" fillOpacity="0.22" />
        </g>
        {/* Left 3D Coin Stack */}
        {[77, 68, 59, 50].map((cy, i) => (
          <g key={`l-${i}`}>
            <path d={`M19 ${cy} V${cy + 4.5} A17 6.2 0 0 0 53 ${cy + 4.5} V${cy} Z`} fill={`url(#${coinSideId})`} stroke="#78350F" strokeWidth="1.4" />
            <ellipse cx="36" cy={cy} rx="17" ry="6.2" fill={`url(#${coinTopId})`} stroke="#92400E" strokeWidth="1.6" />
            <ellipse cx="36" cy={cy} rx="12" ry="3.8" fill="none" stroke="#FFFBEB" strokeOpacity="0.55" strokeWidth="1" />
          </g>
        ))}
        {/* Center Tall 3D Coin Stack */}
        {[82, 73, 64, 55, 46, 37].map((cy, i) => (
          <g key={`c-${i}`}>
            <path d={`M46 ${cy} V${cy + 4.8} A18.5 6.8 0 0 0 83 ${cy + 4.8} V${cy} Z`} fill={`url(#${coinSideId})`} stroke="#78350F" strokeWidth="1.4" />
            <ellipse cx="64.5" cy={cy} rx="18.5" ry="6.8" fill={`url(#${coinTopId})`} stroke="#92400E" strokeWidth="1.6" />
            <ellipse cx="64.5" cy={cy} rx="13" ry="4.2" fill="none" stroke="#FFFBEB" strokeOpacity="0.6" strokeWidth="1" />
          </g>
        ))}
        {/* Right 3D Coin Stack */}
        {[80, 71, 62].map((cy, i) => (
          <g key={`r-${i}`}>
            <path d={`M73 ${cy} V${cy + 4.5} A16 5.8 0 0 0 105 ${cy + 4.5} V${cy} Z`} fill={`url(#${coinSideId})`} stroke="#78350F" strokeWidth="1.4" />
            <ellipse cx="89" cy={cy} rx="16" ry="5.8" fill={`url(#${coinTopId})`} stroke="#92400E" strokeWidth="1.6" />
          </g>
        ))}
        {/* Star Glints */}
        <path d="M21 17 L24 23 L30 25 L24 27 L21 33 L18 27 L12 25 L18 23 Z" fill="#FFFBEB" />
        <path d="M98 18 L100 23 L105 25 L100 27 L98 32 L96 27 L91 25 L96 23 Z" fill="#FEF08A" />
      </svg>
    );
  }

  // 2. DEBT — 3D Extruded Stacked Invoice Slab + Glossy 3D Spherical Red Warning Orb
  if (outcome.type === 'DEBT') {
    const docGradId = `doc-${uid}`;
    const orbGradId = `orb-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={docGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <radialGradient id={orbGradId} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="40%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
        </defs>
        <ellipse cx="58" cy="89" rx="38" ry="6.5" fill="#020617" fillOpacity="0.38" />
        <g transform="rotate(-7 54 54)">
          {/* Thick 3D Paper Slab Extrusion */}
          <rect x="20" y="16" width="64" height="74" rx="7" fill="#475569" stroke="#1E293B" strokeWidth="2" />
          <rect x="22.5" y="13.5" width="64" height="74" rx="7" fill="#94A3B8" stroke="#334155" strokeWidth="1.8" />
          <rect x="25" y="11" width="64" height="74" rx="7" fill={`url(#${docGradId})`} stroke="#475569" strokeWidth="2.2" />
          {/* Embossed 3D BORÇ Stamp */}
          <rect x="33" y="22.5" width="48" height="18" rx="4" fill="#991B1B" />
          <rect x="33" y="20.5" width="48" height="18" rx="4" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
          <text x="57" y="33.5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#B91C1C" letterSpacing="1">BORÇ</text>
          {/* Document Lines */}
          <line x1="34" y1="48" x2="78" y2="48" stroke="#64748B" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="34" y1="57" x2="72" y2="57" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <line x1="34" y1="66" x2="66" y2="66" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <line x1="34" y1="75" x2="56" y2="75" stroke="#EF4444" strokeWidth="3.4" strokeLinecap="round" />
        </g>
        {/* 3D Spherical Warning Orb */}
        <circle cx="91" cy="33" r="16.5" fill="#450A0A" />
        <circle cx="91" cy="30" r="16.5" fill={`url(#${orbGradId})`} stroke="#FFFFFF" strokeWidth="2.8" />
        <ellipse cx="85" cy="22" rx="6" ry="3.2" transform="rotate(-25 85 22)" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="88.5" y="19.5" width="5" height="12.5" rx="2.5" fill="#FFFFFF" />
        <circle cx="91" cy="37" r="2.9" fill="#FFFFFF" />
      </svg>
    );
  }

  // 3. ITEMS
  if (outcome.type === 'ITEM') {
    if (outcome.itemCategory === 'phone') {
      const screenId = `phScr-${uid}`;
      const bodyId = `phBdy-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={screenId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="48%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <linearGradient id={bodyId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="90" rx="28" ry="5.5" fill="#020617" fillOpacity="0.38" />
          <g transform="rotate(-12 60 50)">
            {/* Extruded Titanium 3D Side Chassis */}
            <rect x="32" y="11" width="50" height="84" rx="10" fill="#020617" stroke="#38BDF8" strokeWidth="1.5" />
            <rect x="35" y="8" width="50" height="84" rx="10" fill={`url(#${bodyId})`} stroke="#BAE6FD" strokeWidth="2.5" />
            {/* Glossy Screen */}
            <rect x="39" y="13" width="42" height="74" rx="7" fill={`url(#${screenId})`} />
            <circle cx="60" cy="48" r="17" fill="#38BDF8" fillOpacity="0.4" />
            <path d="M40 16 L79 14 L40 68 Z" fill="#FFFFFF" fillOpacity="0.24" />
            {/* 3D Camera Island */}
            <rect x="42" y="17" width="14" height="23" rx="4" fill="#0F172A" stroke="#7DD3FC" strokeWidth="1.2" />
            <circle cx="49" cy="23.5" r="3.6" fill="#020617" stroke="#38BDF8" strokeWidth="1.2" />
            <circle cx="48" cy="22.5" r="1.1" fill="#BAE6FD" />
            <circle cx="49" cy="33" r="3.6" fill="#020617" stroke="#38BDF8" strokeWidth="1.2" />
            <circle cx="48" cy="32" r="1.1" fill="#BAE6FD" />
          </g>
          <path d="M92 15 L95 21 L101 23 L95 25 L92 31 L89 25 L83 23 L89 21 Z" fill="#FFFBEB" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'watch') {
      const goldId = `gw-${uid}`;
      const dialId = `dl-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="40%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <radialGradient id={dialId} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="91" rx="28" ry="5.5" fill="#020617" fillOpacity="0.38" />
          {/* 3D Gold Straps */}
          <rect x="46" y="7" width="28" height="22" rx="4" fill={`url(#${goldId})`} stroke="#78350F" strokeWidth="2.2" />
          <line x1="47" y1="15" x2="73" y2="15" stroke="#92400E" strokeWidth="1.6" />
          <rect x="46" y="72" width="28" height="22" rx="4" fill={`url(#${goldId})`} stroke="#78350F" strokeWidth="2.2" />
          <line x1="47" y1="84" x2="73" y2="84" stroke="#92400E" strokeWidth="1.6" />
          {/* Extruded 3D Watch Case */}
          <rect x="85" y="45" width="8" height="10" rx="2.5" fill={`url(#${goldId})`} stroke="#78350F" strokeWidth="1.8" />
          <circle cx="60" cy="53.5" r="27" fill="#78350F" />
          <circle cx="60" cy="50" r="27" fill={`url(#${goldId})`} stroke="#78350F" strokeWidth="2.6" />
          <circle cx="60" cy="50" r="21" fill={`url(#${dialId})`} stroke="#FEF08A" strokeWidth="2" />
          {/* Hour Ticks & Hands */}
          <line x1="60" y1="32" x2="60" y2="36" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="60" y1="64" x2="60" y2="68" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="42" y1="50" x2="46" y2="50" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="74" y1="50" x2="78" y2="50" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="60" y1="50" x2="60" y2="37" stroke="#FFFBEB" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="60" y1="50" x2="71" y2="54" stroke="#FACC15" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="60" cy="50" r="3.2" fill="#FFFBEB" />
          {/* Sapphire Crystal Glint */}
          <path d="M43 44 C46 33 60 28 73 34 L45 58 Z" fill="#FFFFFF" fillOpacity="0.16" />
          <path d="M23 20 L26 25 L31 27 L26 29 L23 34 L20 29 L15 27 L20 25 Z" fill="#FFFBEB" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'laptop') {
      const lapScrId = `lapS-${uid}`;
      const lapBaseId = `lapB-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={lapScrId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
            <linearGradient id={lapBaseId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="87" rx="46" ry="6" fill="#020617" fillOpacity="0.38" />
          {/* Lid Shell */}
          <rect x="23" y="14" width="74" height="48" rx="6" fill="#0F172A" stroke="#BAE6FD" strokeWidth="2.4" />
          <rect x="28" y="19" width="64" height="38" rx="3" fill={`url(#${lapScrId})`} />
          <path d="M28 19 L76 19 L28 53 Z" fill="#FFFFFF" fillOpacity="0.26" />
          {/* 3D Extruded Aluminum Base */}
          <path d="M12 81 H108 V85 Q108 87 104 87 H16 Q12 87 12 85 Z" fill="#475569" stroke="#1E293B" strokeWidth="2" />
          <path d="M22 62 H98 L108 81 H12 Z" fill={`url(#${lapBaseId})`} stroke="#334155" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M28 66 H92 L96 73 H24 Z" fill="#1E293B" />
          <rect x="49" y="75" width="22" height="4" rx="1.5" fill="#64748B" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'jewelry') {
      const gemId = `gem-${uid}`;
      const ringId = `rng-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={ringId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id={gemId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="45%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="87" rx="32" ry="6" fill="#020617" fillOpacity="0.35" />
          {/* 3D Gold Ring Band */}
          <ellipse cx="60" cy="67" rx="26" ry="19" fill="none" stroke="#78350F" strokeWidth="9" />
          <ellipse cx="60" cy="64" rx="26" ry="19" fill="none" stroke={`url(#${ringId})`} strokeWidth="7" />
          {/* Multi-Faceted 3D Diamond */}
          <polygon points="44,28 76,28 89,42 60,65 31,42" fill={`url(#${gemId})`} stroke="#0E7490" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="44,28 76,28 68,42 52,42" fill="#ECFEFF" />
          <polygon points="52,42 68,42 60,65" fill="#38BDF8" />
          <polygon points="31,42 52,42 60,65" fill="#0284C7" />
          <polygon points="68,42 89,42 60,65" fill="#06B6D4" />
          {/* Sparkles */}
          <path d="M24 19 L27 25 L33 27 L27 29 L24 35 L21 29 L15 27 L21 25 Z" fill="#FFFFFF" />
          <path d="M94 21 L96 26 L101 28 L96 30 L94 35 L92 30 L87 28 L92 26 Z" fill="#FEF9C3" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'gold') {
      const barTopId = `bt-${uid}`;
      const barSideId = `bs-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={barTopId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="45%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#EAB308" />
            </linearGradient>
            <linearGradient id={barSideId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="86" rx="46" ry="7" fill="#020617" fillOpacity="0.38" />
          {/* Bottom Left 3D Bullion */}
          <polygon points="14,76 26,56 58,56 50,76" fill={`url(#${barTopId})`} stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="50,76 58,56 64,63 56,83 18,83 14,76" fill={`url(#${barSideId})`} stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          {/* Bottom Right 3D Bullion */}
          <polygon points="58,78 70,58 102,58 94,78" fill={`url(#${barTopId})`} stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="94,78 102,58 108,65 100,85 62,85 58,78" fill={`url(#${barSideId})`} stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          {/* Top Crown 3D Bullion */}
          <polygon points="34,54 46,32 82,32 72,54" fill={`url(#${barTopId})`} stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="72,54 82,32 88,40 78,62 38,62 34,54" fill={`url(#${barSideId})`} stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          <line x1="48" y1="43" x2="66" y2="43" stroke="#B45309" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
          {/* Sparkles */}
          <path d="M27 22 L30 28 L36 30 L30 32 L27 38 L24 32 L18 30 L24 28 Z" fill="#FFFFFF" />
          <path d="M93 20 L95 25 L100 27 L95 29 L93 34 L91 29 L86 27 L91 25 Z" fill="#FEF9C3" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'car') {
      const carBodyId = `cb-${uid}`;
      const carGlassId = `cg-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={carBodyId} x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="48%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
            <linearGradient id={carGlassId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="82" rx="48" ry="7.5" fill="#020617" fillOpacity="0.4" />
          {/* 3D Sculpted Supercar */}
          <path
            d="M14 66 C14 54 24 48 34 46 L46 31 C52 25 72 25 82 32 L96 47 C106 49 110 56 108 66 L104 72 H16 Z"
            fill={`url(#${carBodyId})`}
            stroke="#7F1D1D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Hood Specular Reflection */}
          <path d="M19 56 C24 49 34 48 44 47 L38 54 H18 Z" fill="#FFFFFF" fillOpacity="0.26" />
          <path
            d="M40 46 L50 32 C55 29 70 29 78 34 L88 46 Z"
            fill={`url(#${carGlassId})`}
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="64" y1="31" x2="64" y2="46" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="22" cy="57" rx="5.5" ry="3.6" fill="#FFFBEB" stroke="#CA8A04" strokeWidth="1.4" />
          <path d="M34 60 H96" stroke="#FEF08A" strokeWidth="2.8" strokeLinecap="round" />
          {/* Deep 3D Alloy Wheels */}
          <circle cx="34" cy="70" r="12" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2.2" />
          <circle cx="34" cy="70" r="6.5" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
          <circle cx="34" cy="70" r="2.2" fill="#0F172A" />
          <circle cx="88" cy="70" r="12" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2.2" />
          <circle cx="88" cy="70" r="6.5" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
          <circle cx="88" cy="70" r="2.2" fill="#0F172A" />
          <path d="M98 20 L100 25 L105 27 L100 29 L98 34 L96 29 L91 27 L96 25 Z" fill="#FEF9C3" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'art') {
      const frameId = `af-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={frameId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="89" rx="38" ry="6" fill="#020617" fillOpacity="0.38" />
          {/* 3D Mitered Gold Frame */}
          <rect x="20" y="16" width="76" height="72" rx="6" fill="#78350F" />
          <rect x="22" y="13" width="76" height="72" rx="6" fill={`url(#${frameId})`} stroke="#78350F" strokeWidth="2.5" />
          <rect x="30" y="21" width="60" height="56" rx="3" fill="#0F172A" stroke="#FEF08A" strokeWidth="1.8" />
          <rect x="32" y="23" width="56" height="52" fill="#38BDF8" />
          <circle cx="72" cy="37" r="9" fill="#FDE047" />
          <path d="M32 61 L50 41 L66 55 L78 45 L88 59 V75 H32 Z" fill="#1E293B" />
          <path d="M32 67 Q60 59 88 67 V75 H32 Z" fill="#10B981" />
          {/* Gallery Glass Glint */}
          <path d="M32 23 H74 L32 63 Z" fill="#FFFFFF" fillOpacity="0.2" />
          <path d="M24 14 L27 19 L32 21 L27 23 L24 28 L21 23 L16 21 L21 19 Z" fill="#FFFBEB" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'crypto_rig') {
      const vaultId = `cv-${uid}`;
      const coinId = `cc-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={vaultId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <radialGradient id={coinId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="88" rx="40" ry="6" fill="#020617" fillOpacity="0.4" />
          {/* 3D Armored Vault Body */}
          <rect x="19" y="18" width="78" height="68" rx="10" fill="#020617" stroke="#0EA5E9" strokeWidth="1.6" />
          <rect x="22" y="15" width="76" height="68" rx="10" fill={`url(#${vaultId})`} stroke="#67E8F9" strokeWidth="2.5" />
          <rect x="30" y="23" width="60" height="52" rx="6" fill="#0F172A" stroke="#0284C7" strokeWidth="2" />
          {/* 3D Embossed Bitcoin Coin */}
          <circle cx="60" cy="52" r="19" fill="#78350F" />
          <circle cx="60" cy="49" r="19" fill={`url(#${coinId})`} stroke="#FEF08A" strokeWidth="2.2" />
          <text x="60" y="56" textAnchor="middle" fontSize="22" fontWeight="900" fill="#78350F">₿</text>
          <circle cx="38" cy="31" r="3" fill="#34D399" />
          <circle cx="47" cy="31" r="3" fill="#38BDF8" />
          <path d="M92 13 L95 18 L100 20 L95 22 L92 27 L89 22 L84 20 L89 18 Z" fill="#CFFAFE" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'yacht') {
      const hullId = `yh-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={hullId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <path d="M10 75 Q35 67 60 75 T110 75 V89 H10 Z" fill="#0369A1" />
          <path d="M14 66 Q40 59 64 66 T110 66" fill="none" stroke="#BAE6FD" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 56 L104 56 L92 74 H24 Z" fill={`url(#${hullId})`} stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21 63 H98" stroke="#0284C7" strokeWidth="3.8" />
          <path d="M34 56 L44 37 H84 L92 56 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="48" y="42" width="32" height="9" rx="2" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.6" />
          <line x1="62" y1="37" x2="62" y2="19" stroke="#FACC15" strokeWidth="2.6" />
          <polygon points="62,19 78,24 62,30" fill="#FACC15" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'villa') {
      const roofId = `vr-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={roofId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="89" rx="46" ry="6" fill="#020617" fillOpacity="0.35" />
          <rect x="18" y="44" width="84" height="40" rx="4" fill="#FFFBEB" stroke="#78350F" strokeWidth="2.4" />
          {/* Eaves Drop Shadow */}
          <rect x="18" y="44" width="84" height="6" fill="#78350F" fillOpacity="0.22" />
          <path d="M11 46 L60 15 L109 46 Z" fill={`url(#${roofId})`} stroke="#7C2D12" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="30" y="52" width="16" height="16" rx="2" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="1.8" />
          <rect x="74" y="52" width="16" height="16" rx="2" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="1.8" />
          <rect x="52" y="54" width="16" height="28" rx="2" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <rect x="18" y="79" width="84" height="9" rx="4.5" fill="#22D3EE" stroke="#0284C7" strokeWidth="2" />
          <path d="M96 17 L99 22 L104 24 L99 26 L96 31 L93 26 L88 24 L93 22 Z" fill="#FEF08A" />
        </svg>
      );
    }

    if (outcome.itemCategory === 'helicopter') {
      const heliId = `hl-${uid}`;
      return (
        <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={heliId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="55%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <ellipse cx="56" cy="86" rx="38" ry="5.5" fill="#020617" fillOpacity="0.38" />
          <ellipse cx="56" cy="25" rx="42" ry="4" fill="#FEF08A" fillOpacity="0.35" />
          <line x1="14" y1="25" x2="98" y2="25" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="25" x2="56" y2="38" stroke="#1E293B" strokeWidth="4" />
          <path d="M74 52 L106 44 L108 50 L74 60 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="106" cy="45" r="7" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="52" cy="54" rx="28" ry="18" fill={`url(#${heliId})`} stroke="#7F1D1D" strokeWidth="2.6" />
          <path d="M26 52 C26 42 36 38 48 38 V58 H26 Z" fill="#67E8F9" stroke="#1E293B" strokeWidth="2" />
          <path d="M48 56 H78" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="40" y1="72" x2="36" y2="82" stroke="#1E293B" strokeWidth="3" />
          <line x1="64" y1="72" x2="68" y2="82" stroke="#1E293B" strokeWidth="3" />
          <line x1="24" y1="82" x2="80" y2="82" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    }

    // Antique 3D Medallion Coin
    const antId = `ant-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={antId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="48%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="87" rx="30" ry="5.5" fill="#020617" fillOpacity="0.38" />
        <circle cx="60" cy="54" r="32" fill="#78350F" />
        <circle cx="60" cy="49" r="32" fill={`url(#${antId})`} stroke="#92400E" strokeWidth="2.5" />
        <circle cx="60" cy="49" r="24" fill="#FDE047" stroke="#B45309" strokeWidth="2" strokeDasharray="4 3" />
        <path d="M46 58 L43 42 L53 48 L60 36 L67 48 L77 42 L74 58 Z" fill="#92400E" stroke="#78350F" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M24 22 L27 27 L32 29 L27 31 L24 36 L21 31 L16 29 L21 27 Z" fill="#FFFFFF" />
      </svg>
    );
  }

  // 4. SURPRISE variants
  if (outcome.surpriseKind === 'traffic_fine') {
    const redLensId = `trl-${uid}`;
    const blueLensId = `tbl-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={redLensId} cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FECACA" />
            <stop offset="45%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
          <radialGradient id={blueLensId} cx="60%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="45%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="88" rx="36" ry="5.5" fill="#020617" fillOpacity="0.4" />
        {/* Extruded 3D Steel Lightbar Base */}
        <rect x="28" y="73" width="64" height="14" rx="5" fill="#020617" />
        <rect x="30" y="69" width="60" height="14" rx="5" fill="#334155" stroke="#0F172A" strokeWidth="2.4" />
        {/* 3D Glass Red & Blue Domes */}
        <path d="M36 69 V44 C36 30 47 22 60 22 V69 Z" fill={`url(#${redLensId})`} stroke="#7F1D1D" strokeWidth="2.2" />
        <path d="M60 22 C73 22 84 30 84 44 V69 H60 Z" fill={`url(#${blueLensId})`} stroke="#1E3A8A" strokeWidth="2.2" />
        <rect x="57.5" y="22" width="5" height="47" fill="#CBD5E1" stroke="#334155" strokeWidth="1" />
        {/* Glass Specular Arc */}
        <path d="M40 42 C42 30 50 26 57 26 V46 H40 Z" fill="#FFFFFF" fillOpacity="0.28" />
        <line x1="22" y1="30" x2="11" y2="21" stroke="#FCA5A5" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="98" y1="30" x2="109" y2="21" stroke="#93C5FD" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="60" y1="14" x2="60" y2="5" stroke="#FEF08A" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'rent_hike') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <ellipse cx="56" cy="87" rx="38" ry="6" fill="#020617" fillOpacity="0.38" />
        {/* 3D House */}
        <rect x="26" y="46" width="54" height="38" rx="3" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
        <rect x="26" y="46" width="54" height="6" fill="#92400E" fillOpacity="0.22" />
        <path d="M17 50 L53 19 L89 50 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="46" y="60" width="14" height="24" rx="2" fill="#B45309" />
        {/* 3D Extruded Price Hike Arrow */}
        <path d="M92 77 V37 M82 47 L92 35 L102 47" fill="none" stroke="#7F1D1D" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M90 74 V34 M80 44 L90 32 L100 44" fill="none" stroke="#FEF08A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M90 74 V34 M80 44 L90 32 L100 44" fill="none" stroke="#EF4444" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'economic_crisis') {
    const crisisBgId = `crBg-${uid}`;
    const crisisBoltId = `crBt-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={crisisBgId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={crisisBoltId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="89" rx="44" ry="6" fill="#020617" fillOpacity="0.45" />
        {/* Extruded Dark Market Screen */}
        <rect x="16" y="18" width="84" height="66" rx="8" fill="#450A0A" stroke="#7F1D1D" strokeWidth="2" />
        <rect x="18" y="14" width="84" height="66" rx="8" fill={`url(#${crisisBgId})`} stroke="#FCA5A5" strokeWidth="2.4" />
        {/* Subtle Grid Lines */}
        <line x1="24" y1="32" x2="96" y2="32" stroke="#334155" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="24" y1="48" x2="96" y2="48" stroke="#334155" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="24" y1="64" x2="96" y2="64" stroke="#334155" strokeWidth="1.2" strokeDasharray="3 3" />
        {/* Crashing Jagged Market Line */}
        <path
          d="M25 28 L42 36 L54 27 L68 51 L78 44 L91 68"
          fill="none"
          stroke="#EF4444"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="93,72 80,69 91,57" fill="#EF4444" />
        {/* Shock Lightning Badge */}
        <circle cx="88" cy="24" r="14" fill="#7F1D1D" />
        <circle cx="88" cy="21" r="14" fill="#DC2626" stroke="#FEF08A" strokeWidth="2.4" />
        <polygon
          points="90,12 82,22 88,22 85,31 94,19 88,19"
          fill={`url(#${crisisBoltId})`}
          stroke="#78350F"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'market_shift') {
    const msBgId = `msBg-${uid}`;
    const isUp = Boolean(outcome.isPositiveOutcome);
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={msBgId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isUp ? '#064E3B' : '#1E293B'} />
            <stop offset="100%" stopColor={isUp ? '#0F172A' : '#450A0A'} />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="89" rx="44" ry="6" fill="#020617" fillOpacity="0.42" />
        <rect x="16" y="18" width="88" height="66" rx="9" fill="#0F172A" stroke={isUp ? '#6EE7B7' : '#FCA5A5'} strokeWidth="2.2" />
        <rect x="18" y="14" width="84" height="66" rx="8" fill={`url(#${msBgId})`} stroke={isUp ? '#A7F3D0' : '#FDBA74'} strokeWidth="2.4" />
        <line x1="25" y1="34" x2="95" y2="34" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="25" y1="54" x2="95" y2="54" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 3" />
        {isUp ? (
          <>
            <path d="M26 65 L45 55 L58 60 L74 37 L91 27" fill="none" stroke="#34D399" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="94,24 81,25 90,37" fill="#34D399" />
          </>
        ) : (
          <>
            <path d="M26 27 L44 37 L58 31 L74 56 L91 66" fill="none" stroke="#FB923C" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="94,69 81,68 90,56" fill="#FB923C" />
          </>
        )}
        <circle cx="31" cy="24" r="9" fill={isUp ? '#10B981' : '#EF4444'} stroke="#FEF08A" strokeWidth="2" />
        <text x="31" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">%</text>
      </svg>
    );
  }

  if (outcome.surpriseKind === 'crisis_hedge') {
    const chShdId = `chShd-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={chShdId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="91" rx="32" ry="5.5" fill="#020617" fillOpacity="0.4" />
        <path d="M60 16 L94 28 V54 C94 74 78 87 60 94 C42 87 26 74 26 54 V28 Z" fill="#064E3B" />
        <path d="M60 12 L94 24 V50 C94 70 78 83 60 90 C42 83 26 70 26 50 V24 Z" fill={`url(#${chShdId})`} stroke="#FEF9C3" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="60" cy="51" r="16" fill="#FFFBEB" stroke="#92400E" strokeWidth="2.4" />
        <text x="60" y="57" textAnchor="middle" fontSize="18" fontWeight="900" fill="#92400E">G</text>
        <path d="M24 19 L27 25 L33 27 L27 29 L24 35 L21 29 L15 27 L21 25 Z" fill="#FFFBEB" />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'credit_crunch') {
    const isGood = Boolean(outcome.isPositiveOutcome);
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <ellipse cx="60" cy="89" rx="40" ry="6" fill="#020617" fillOpacity="0.4" />
        <rect x="20" y="22" width="80" height="54" rx="9" fill="#0F172A" stroke={isGood ? '#7DD3FC' : '#FCA5A5'} strokeWidth="2.6" />
        <rect x="20" y="34" width="80" height="11" fill={isGood ? '#0284C7' : '#DC2626'} />
        <rect x="29" y="53" width="20" height="14" rx="3" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
        <circle cx="88" cy="24" r="14" fill={isGood ? '#10B981' : '#DC2626'} stroke="#FEF08A" strokeWidth="2.4" />
        <text x="88" y="29" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">
          {isGood ? '✓' : '%'}
        </text>
      </svg>
    );
  }

  if (outcome.surpriseKind === 'liquidity_freeze') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <ellipse cx="60" cy="89" rx="40" ry="6" fill="#020617" fillOpacity="0.4" />
        <rect x="18" y="24" width="76" height="44" rx="7" fill="#15803D" stroke="#052E16" strokeWidth="2.4" />
        <rect x="25" y="30" width="62" height="32" rx="4" fill="#86EFAC" fillOpacity="0.82" />
        <text x="56" y="51" textAnchor="middle" fontSize="17" fontWeight="900" fill="#052E16">G</text>
        {/* Flame / Inflation Erosion */}
        <path
          d="M84 18 C96 31 102 46 94 64 C90 73 78 78 70 72 C64 67 66 56 72 49 C74 55 79 57 82 52 C85 45 81 31 84 18 Z"
          fill="#F97316"
          stroke="#FEF08A"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'penalty') {
    const triId = `pen-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={triId} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#FCA5A5" />
            <stop offset="35%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="89" rx="38" ry="6" fill="#020617" fillOpacity="0.4" />
        {/* Extruded 3D Triangle Slab */}
        <path
          d="M54 20 C57 14 63 14 66 20 L98 78 C101 84 97 90 90 90 H30 C23 90 19 84 22 78 Z"
          fill="#7F1D1D"
        />
        <path
          d="M54 15 C57 9 63 9 66 15 L98 73 C101 79 97 85 90 85 H30 C23 85 19 79 22 73 Z"
          fill={`url(#${triId})`}
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="56.5" y="34" width="7" height="24" rx="3.5" fill="#FFFFFF" />
        <circle cx="60" cy="70" r="4.6" fill="#FFFFFF" />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'bank_bonus') {
    const pedId = `bkp-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={pedId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="87" rx="44" ry="6" fill="#020617" fillOpacity="0.38" />
        <path d="M22 36 L60 12 L98 36 Z" fill={`url(#${pedId})`} stroke="#1E3A8A" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="24" y="36" width="72" height="8" rx="2" fill="#BFDBFE" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="32" y="44" width="11" height="28" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2" />
        <rect x="54.5" y="44" width="11" height="28" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2" />
        <rect x="77" y="44" width="11" height="28" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2" />
        <rect x="20" y="75" width="80" height="8" rx="3" fill="#1E3A8A" />
        <rect x="20" y="71" width="80" height="9" rx="3" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
        {/* 3D Floating Gold % Coin */}
        <circle cx="90" cy="71" r="13" fill="#78350F" />
        <circle cx="90" cy="68" r="13" fill="#FACC15" stroke="#92400E" strokeWidth="2.2" />
        <text x="90" y="73" textAnchor="middle" fontSize="13" fontWeight="900" fill="#78350F">%</text>
      </svg>
    );
  }

  if (outcome.surpriseKind === 'debt_relief') {
    const shdId = `shd-${uid}`;
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={shdId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="91" rx="30" ry="5.5" fill="#020617" fillOpacity="0.38" />
        <path
          d="M60 16 L94 28 V54 C94 74 78 87 60 94 C42 87 26 74 26 54 V28 Z"
          fill="#064E3B"
        />
        <path
          d="M60 12 L94 24 V50 C94 70 78 83 60 90 C42 83 26 70 26 50 V24 Z"
          fill={`url(#${shdId})`}
          stroke="#FEF08A"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M60 15 L91 26 V48 L30 48 V26 Z" fill="#FFFFFF" fillOpacity="0.18" />
        <path d="M44 50 L55 61 L77 39" fill="none" stroke="#FFFFFF" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'grace_period') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <ellipse cx="60" cy="89" rx="32" ry="5.5" fill="#020617" fillOpacity="0.38" />
        <rect x="32" y="14" width="56" height="8" rx="3" fill="#FACC15" stroke="#92400E" strokeWidth="2.2" />
        <rect x="32" y="81" width="56" height="6" rx="3" fill="#78350F" />
        <rect x="32" y="77" width="56" height="8" rx="3" fill="#FACC15" stroke="#92400E" strokeWidth="2.2" />
        <path d="M38 22 H82 C82 39 66 45 64 50 C66 55 82 61 82 77 H38 C38 61 54 55 56 50 C54 45 38 39 38 22 Z" fill="#BAE6FD" stroke="#1E3A8A" strokeWidth="2.4" />
        <path d="M44 73 H76 C73 65 65 61 60 61 C55 61 47 65 44 73 Z" fill="#FACC15" />
      </svg>
    );
  }

  if (outcome.surpriseKind === 'luxury_spouse') {
    return <SpousePortraitArtwork type="kokos" className={className} />;
  }

  if (outcome.surpriseKind === 'gambler_spouse') {
    return <SpousePortraitArtwork type="kumarbaz" className={className} />;
  }

  // Default: Jackpot / Tax Refund -> 3D Overflowing Treasure Chest with Gems & Gold Coins
  const chestId = `ch-${uid}`;
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={chestId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="55%" stopColor="#7E22CE" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="88" rx="44" ry="6.5" fill="#020617" fillOpacity="0.4" />
      <path d="M22 40 C22 21 40 15 60 15 C80 15 98 21 98 40 Z" fill="#6B21A8" stroke="#FEF08A" strokeWidth="2.8" />
      <rect x="34" y="17" width="8" height="23" fill="#FACC15" />
      <rect x="78" y="17" width="8" height="23" fill="#FACC15" />
      <circle cx="42" cy="44" r="9.5" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
      <circle cx="58" cy="39" r="10.5" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.6" />
      <circle cx="75" cy="43" r="9.5" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
      <polygon points="50,35 58,35 61,43 54,49 47,43" fill="#38BDF8" stroke="#0284C7" strokeWidth="1" />
      <polygon points="64,38 72,38 75,44 68,50 61,44" fill="#F43F5E" stroke="#9F1239" strokeWidth="1" />
      <rect x="20" y="48" width="80" height="40" rx="7" fill="#3B0764" />
      <rect x="20" y="45" width="80" height="40" rx="7" fill={`url(#${chestId})`} stroke="#FEF08A" strokeWidth="3" />
      <rect x="34" y="45" width="8" height="40" fill="#FACC15" />
      <rect x="78" y="45" width="8" height="40" fill="#FACC15" />
      <rect x="52" y="43" width="16" height="18" rx="4" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
      <circle cx="60" cy="52" r="3.2" fill="#78350F" />
      <path d="M18 19 L21 24 L26 26 L21 28 L18 33 L15 28 L10 26 L15 24 Z" fill="#FFFBEB" />
      <path d="M102 21 L104 26 L109 28 L104 30 L102 35 L100 30 L95 28 L100 26 Z" fill="#FFFFFF" />
    </svg>
  );
}

interface SpousePoseConfig {
  src: string;
  poseLabel: string;
  imgClass: string;
  flipX?: boolean;
  ringClass: string;
}

function getSpousePoseConfig(type: SpouseType, itemKind?: SpouseItemKind): SpousePoseConfig {
  if (type === 'kokos') {
    switch (itemKind) {
      case 'bag':
        return {
          src: kokosPoseShopping,
          poseLabel: 'Butik & Çantalar',
          imgClass: 'object-[50%_40%] scale-105',
          ringClass: 'border-pink-400 ring-amber-300/80',
        };
      case 'dress':
        return {
          src: kokosPoseShopping,
          poseLabel: 'Özel İpek Elbise',
          imgClass: 'object-[50%_24%] scale-112',
          ringClass: 'border-fuchsia-400 ring-pink-300/80',
        };
      case 'gold_jewelry':
        return {
          src: kokosPoseShopping,
          poseLabel: 'Altın Bilezik Pozu',
          imgClass: 'object-[64%_28%] scale-120',
          ringClass: 'border-amber-400 ring-yellow-300/85',
        };
      case 'spouse_watch':
        return {
          src: kokosPoseShopping,
          poseLabel: 'Pırlanta Saat Pozu',
          imgClass: 'object-[68%_20%] scale-125',
          ringClass: 'border-amber-400 ring-pink-300/80',
        };
      case 'jewelry':
        return {
          src: kokosSpousePortrait,
          poseLabel: 'Mücevher Işıltısı',
          imgClass: 'object-[50%_12%] scale-115',
          ringClass: 'border-pink-400 ring-amber-300/90',
        };
      case 'spa':
        return {
          src: kokosSpousePortrait,
          poseLabel: 'VIP SPA Keyfi',
          imgClass: 'object-[50%_16%] scale-105',
          flipX: true,
          ringClass: 'border-rose-300 ring-pink-200/85',
        };
      case 'vacation':
        return {
          src: kokosPoseVacation,
          poseLabel: 'Yat & Tatil Pozu',
          imgClass: 'object-[48%_24%] scale-102',
          ringClass: 'border-sky-400 ring-amber-300/80',
        };
      case 'gold_day':
        return {
          src: kokosPoseVacation,
          poseLabel: 'Altın Günü Şıklığı',
          imgClass: 'object-[56%_14%] scale-116',
          ringClass: 'border-amber-400 ring-yellow-300/85',
        };
      case 'pony':
        return {
          src: kokosPoseVacation,
          poseLabel: 'Midilli & Çiftlik',
          imgClass: 'object-[46%_14%] scale-112',
          flipX: true,
          ringClass: 'border-emerald-400 ring-amber-300/80',
        };
      case 'spouse_car':
        return {
          src: kokosPoseCar,
          poseLabel: 'Cabrio Keyfi',
          imgClass: 'object-[52%_32%] scale-104',
          ringClass: 'border-rose-500 ring-amber-300/85',
        };
      case 'car_crash':
        return {
          src: kokosPoseCar,
          poseLabel: 'Ufak Kaza! Ups!',
          imgClass: 'object-[48%_14%] scale-118 rotate-2',
          ringClass: 'border-red-500 ring-rose-300/90',
        };
      case 'mafia_debt':
        return {
          src: kokosSpousePortrait,
          poseLabel: 'Butik Senet Pozu',
          imgClass: 'object-[50%_20%] scale-118 -rotate-2',
          ringClass: 'border-rose-600 ring-amber-300/85',
        };
      default:
        return {
          src: kokosSpousePortrait,
          poseLabel: 'Akşam Şıklığı',
          imgClass: 'object-top scale-105',
          ringClass: 'border-pink-400 ring-amber-300/75',
        };
    }
  }

  switch (itemKind) {
    case 'gamble_debt':
      return {
        src: kumarbazPoseCasino,
        poseLabel: 'Büyük Masa Pozu',
        imgClass: 'object-[50%_30%] scale-104',
        ringClass: 'border-rose-500 ring-amber-400/85',
      };
    case 'vip_table':
      return {
        src: kumarbazPoseCasino,
        poseLabel: 'VIP Masa Keyfi',
        imgClass: 'object-[50%_42%] scale-114',
        ringClass: 'border-amber-400 ring-yellow-300/85',
      };
    case 'mafia_debt':
      return {
        src: kumarbazPoseCasino,
        poseLabel: 'Arka Oda Oyunu',
        imgClass: 'object-[50%_14%] scale-122 -rotate-2',
        ringClass: 'border-red-600 ring-amber-400/85',
      };
    case 'horse_bet':
      return {
        src: kumarbazSpousePortrait,
        poseLabel: 'Yarış Oyunu Kuponu',
        imgClass: 'object-[50%_16%] scale-112',
        flipX: true,
        ringClass: 'border-emerald-500 ring-amber-400/85',
      };
    case 'crypto':
      return {
        src: kumarbazPoseCrypto,
        poseLabel: 'Kripto & Borsa',
        imgClass: 'object-[48%_36%] scale-104',
        ringClass: 'border-sky-400 ring-amber-300/85',
      };
    case 'spouse_watch':
      return {
        src: kumarbazPoseCrypto,
        poseLabel: 'Altın Saat Flexi',
        imgClass: 'object-[56%_44%] scale-118',
        ringClass: 'border-amber-400 ring-yellow-300/85',
      };
    case 'vacation':
      return {
        src: kumarbazPoseCrypto,
        poseLabel: 'Lüks Tatil Kaçamağı',
        imgClass: 'object-[54%_18%] scale-110',
        flipX: true,
        ringClass: 'border-cyan-400 ring-amber-300/85',
      };
    case 'spouse_car':
      return {
        src: kumarbazPoseCar,
        poseLabel: 'Spor Araba Pozu',
        imgClass: 'object-[52%_30%] scale-104',
        ringClass: 'border-amber-400 ring-rose-400/80',
      };
    case 'car_crash':
      return {
        src: kumarbazPoseCar,
        poseLabel: 'Otoban Kazası!',
        imgClass: 'object-[56%_14%] scale-120 rotate-2',
        ringClass: 'border-red-600 ring-rose-300/90',
      };
    default:
      return {
        src: kumarbazSpousePortrait,
        poseLabel: 'VIP Eğlence',
        imgClass: 'object-top scale-105',
        ringClass: 'border-rose-500 ring-amber-400/80',
      };
  }
}

export function SpousePortraitArtwork({
  type,
  itemKind,
  variant = 'circle',
  className = 'w-24 h-24',
}: {
  type: SpouseType;
  itemKind?: SpouseItemKind;
  variant?: 'circle' | 'card';
  className?: string;
}) {
  const [kokosImgError, setKokosImgError] = useState(false);
  const [kumarbazImgError, setKumarbazImgError] = useState(false);
  const pose = getSpousePoseConfig(type, itemKind);

  if (type === 'kokos') {
    if (!kokosImgError) {
      return (
        <div
          className={`relative overflow-hidden border-2 ring-2 ${pose.ringClass} ${
            variant === 'card'
              ? 'rounded-2xl shadow-[0_6px_16px_rgba(236,72,153,0.38)]'
              : 'rounded-full shadow-[0_4px_10px_rgba(236,72,153,0.35)]'
          } bg-gradient-to-br from-pink-100 to-amber-100 ${className}`}
        >
          <div className={`w-full h-full ${pose.flipX ? 'scale-x-[-1]' : ''}`}>
            <img
              src={pose.src}
              alt={`Kokoş Eş · ${pose.poseLabel}`}
              referrerPolicy="no-referrer"
              onError={() => setKokosImgError(true)}
              className={`w-full h-full object-cover ${pose.imgClass}`}
            />
          </div>
          {variant === 'card' && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-1.5 pt-3 pb-1 text-center">
              <span className="text-[9.5px] font-bold text-amber-200 tracking-tight leading-none block truncate">
                {pose.poseLabel}
              </span>
            </div>
          )}
        </div>
      );
    }

    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {/* Glamorous Voluminous Hair */}
        <path
          d="M28 52 C26 24 44 12 60 12 C76 12 94 24 92 52 C92 66 86 76 80 78 H40 C34 76 28 66 28 52 Z"
          fill="#78350F"
          stroke="#451A03"
          strokeWidth="2.4"
        />
        {/* Wide Sun Hat with Gold Ribbon */}
        <ellipse cx="60" cy="24" rx="40" ry="9" fill="#F472B6" stroke="#831843" strokeWidth="2.2" />
        <path d="M40 22 C42 10 78 10 80 22 Z" fill="#EC4899" stroke="#831843" strokeWidth="2" />
        <path d="M40 21 H80" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />

        {/* Shoulders / Dress */}
        <path
          d="M32 92 C35 74 46 68 60 68 C74 68 85 74 88 92 Z"
          fill="#EC4899"
          stroke="#831843"
          strokeWidth="2.4"
        />
        {/* Pearl Necklace */}
        {[46, 53, 60, 67, 74].map((cx, i) => (
          <circle
            key={i}
            cx={cx}
            cy={72 + (i === 2 ? 3 : i === 1 || i === 3 ? 2 : 0)}
            r="3.2"
            fill="#FFFDF8"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
        ))}

        {/* Face */}
        <ellipse cx="60" cy="46" rx="19" ry="21" fill="#FDE6D4" stroke="#9A3412" strokeWidth="2" />
        {/* Rosy Cheeks */}
        <circle cx="47" cy="51" r="3.5" fill="#FB7185" fillOpacity="0.45" />
        <circle cx="73" cy="51" r="3.5" fill="#FB7185" fillOpacity="0.45" />
        {/* Oversized Chic Sunglasses */}
        <rect x="42" y="38" width="16" height="11" rx="4.5" fill="#1E1B4B" stroke="#FACC15" strokeWidth="2" />
        <rect x="62" y="38" width="16" height="11" rx="4.5" fill="#1E1B4B" stroke="#FACC15" strokeWidth="2" />
        <line x1="58" y1="43" x2="62" y2="43" stroke="#FACC15" strokeWidth="2" />
        {/* Glossy Lipstick Smile */}
        <path d="M53 57 Q60 62 67 57" fill="none" stroke="#E11D48" strokeWidth="2.8" strokeLinecap="round" />
        {/* Gold Hoop Earrings */}
        <circle cx="40" cy="52" r="4" fill="none" stroke="#FACC15" strokeWidth="2.4" />
        <circle cx="80" cy="52" r="4" fill="none" stroke="#FACC15" strokeWidth="2.4" />

        {/* Cute Shopping Bag Side Accent */}
        <g transform="translate(82 54) rotate(8)">
          <rect x="0" y="8" width="22" height="24" rx="3" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
          <path d="M6 8 C6 1 16 1 16 8" fill="none" stroke="#831843" strokeWidth="2.2" />
          <text x="11" y="24" textAnchor="middle" fontSize="11" fontWeight="900" fill="#831843">G</text>
        </g>
        <path d="M20 26 L23 31 L28 33 L23 35 L20 40 L17 35 L12 33 L17 31 Z" fill="#FEF08A" />
      </svg>
    );
  }

  // Kumarbaz Eş Portrait
  if (!kumarbazImgError) {
    return (
      <div
        className={`relative overflow-hidden border-2 ring-2 ${pose.ringClass} ${
          variant === 'card'
            ? 'rounded-2xl shadow-[0_6px_16px_rgba(225,29,72,0.42)]'
            : 'rounded-full shadow-[0_4px_10px_rgba(225,29,72,0.38)]'
        } bg-[#0F172A] ${className}`}
      >
        <div className={`w-full h-full ${pose.flipX ? 'scale-x-[-1]' : ''}`}>
          <img
            src={pose.src}
            alt={`Vurdumduymaz Eş · ${pose.poseLabel}`}
            referrerPolicy="no-referrer"
            onError={() => setKumarbazImgError(true)}
            className={`w-full h-full object-cover ${pose.imgClass}`}
          />
        </div>
        {variant === 'card' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-1.5 pt-3 pb-1 text-center">
            <span className="text-[9.5px] font-bold text-amber-200 tracking-tight leading-none block truncate">
              {pose.poseLabel}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      {/* Suit & Open Collar */}
      <path
        d="M28 92 C32 72 44 66 60 66 C76 66 88 72 92 92 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="2.4"
      />
      <polygon points="50,67 60,84 70,67" fill="#FFFFFF" />
      <polygon points="57,72 63,72 62,90 58,90" fill="#DC2626" />

      {/* Head & Hair */}
      <ellipse cx="60" cy="44" rx="19" ry="21" fill="#FAD7BE" stroke="#7C2D12" strokeWidth="2" />
      <path
        d="M40 38 C40 20 52 14 64 14 C75 14 82 22 80 38 C76 28 65 26 56 28 C48 29 44 33 40 38 Z"
        fill="#0F172A"
      />
      {/* Cool Shades */}
      <rect x="43" y="36" width="15" height="9.5" rx="3" fill="#0F172A" stroke="#FACC15" strokeWidth="1.8" />
      <rect x="62" y="36" width="15" height="9.5" rx="3" fill="#0F172A" stroke="#FACC15" strokeWidth="1.8" />
      <line x1="58" y1="40" x2="62" y2="40" stroke="#FACC15" strokeWidth="1.8" />
      {/* Mustache & Cheeky Grin */}
      <path d="M51 52 Q56 49 60 52 Q64 49 69 52" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      <path d="M54 57 Q60 60 67 56" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />

      {/* Floating Playing Card & Red Dice */}
      <g transform="translate(12 48) rotate(-14)">
        <rect x="0" y="0" width="20" height="28" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <text x="10" y="18" textAnchor="middle" fontSize="13" fontWeight="900" fill="#DC2626">♥</text>
      </g>
      <g transform="translate(86 52) rotate(12)">
        <rect x="0" y="0" width="22" height="22" rx="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
        <circle cx="6.5" cy="6.5" r="2.2" fill="#FFFFFF" />
        <circle cx="15.5" cy="15.5" r="2.2" fill="#FFFFFF" />
        <circle cx="11" cy="11" r="2.2" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

export function SpousePurchaseArtwork({
  kind,
  className = 'w-16 h-16',
}: {
  kind: SpouseItemKind;
  className?: string;
}) {
  if (kind === 'pony') {
    // Cute Glossy Midilli Pony!
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {/* Pony Body */}
        <ellipse cx="64" cy="62" rx="26" ry="16" fill="#C27D48" stroke="#78350F" strokeWidth="2.4" />
        {/* Legs */}
        <rect x="44" y="70" width="7" height="19" rx="3" fill="#A16236" stroke="#78350F" strokeWidth="2" />
        <rect x="55" y="72" width="7" height="17" rx="3" fill="#B47240" stroke="#78350F" strokeWidth="2" />
        <rect x="70" y="72" width="7" height="17" rx="3" fill="#A16236" stroke="#78350F" strokeWidth="2" />
        <rect x="80" y="70" width="7" height="19" rx="3" fill="#B47240" stroke="#78350F" strokeWidth="2" />
        {/* Fluffy Pink-Gold Tail */}
        <path d="M89 58 C102 52 106 66 98 76 C92 72 90 66 89 58 Z" fill="#F472B6" stroke="#831843" strokeWidth="2" />
        {/* Neck & Head */}
        <path d="M36 58 L28 32 L46 28 L52 54 Z" fill="#C27D48" stroke="#78350F" strokeWidth="2.4" strokeLinejoin="round" />
        <ellipse cx="32" cy="34" rx="14" ry="11" transform="rotate(-20 32 34)" fill="#D4905B" stroke="#78350F" strokeWidth="2.4" />
        {/* Ears */}
        <polygon points="34,23 39,13 44,23" fill="#C27D48" stroke="#78350F" strokeWidth="2" />
        {/* Pink Mane & Bow */}
        <path d="M38 22 C48 24 52 38 48 48 C42 42 40 32 38 22 Z" fill="#F472B6" stroke="#831843" strokeWidth="2" />
        {/* Saddle */}
        <path d="M52 48 Q64 56 76 48 L74 58 Q64 62 54 58 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
        {/* Eye */}
        <circle cx="31" cy="31" r="2.6" fill="#0F172A" />
        <circle cx="30" cy="30" r="0.9" fill="#FFFFFF" />
      </svg>
    );
  }

  if (kind === 'bag') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <path d="M40 36 C40 16 80 16 80 36" fill="none" stroke="#FACC15" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M24 36 H96 L102 86 H18 Z" fill="#EC4899" stroke="#831843" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M24 36 L60 56 L96 36" fill="#F472B6" stroke="#831843" strokeWidth="2.4" />
        <rect x="52" y="50" width="16" height="14" rx="3" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'jewelry') {
    return (
      <OutcomeArtwork
        outcome={{ type: 'ITEM', title: '', subtitle: '', amount: 0, itemCategory: 'jewelry' }}
        className={className}
      />
    );
  }

  if (kind === 'spa') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <ellipse cx="60" cy="72" rx="36" ry="12" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
        <path d="M60 22 C72 36 74 54 60 66 C46 54 48 36 60 22 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="2.2" />
        <path d="M60 66 C40 62 32 46 38 32 C48 38 56 50 60 66 Z" fill="#F9A8D4" stroke="#9D174D" strokeWidth="2" />
        <path d="M60 66 C80 62 88 46 82 32 C72 38 64 50 60 66 Z" fill="#F9A8D4" stroke="#9D174D" strokeWidth="2" />
        <path d="M24 20 L27 25 L32 27 L27 29 L24 34 L21 29 L16 27 L21 25 Z" fill="#FEF08A" />
      </svg>
    );
  }

  if (kind === 'dress') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <path d="M44 18 L52 24 H68 L76 18 L72 42 L94 86 H26 L48 42 Z" fill="#E11D48" stroke="#881337" strokeWidth="2.6" strokeLinejoin="round" />
        <rect x="47" y="40" width="26" height="6" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
        <path d="M24 26 L27 31 L32 33 L27 35 L24 40 L21 35 L16 33 L21 31 Z" fill="#FEF08A" />
      </svg>
    );
  }

  if (kind === 'watch_impulse' || kind === 'spouse_watch') {
    return (
      <OutcomeArtwork
        outcome={{ type: 'ITEM', title: '', subtitle: '', amount: 0, itemCategory: 'watch' }}
        className={className}
      />
    );
  }

  if (kind === 'spouse_car') {
    return (
      <OutcomeArtwork
        outcome={{ type: 'ITEM', title: '', subtitle: '', amount: 0, itemCategory: 'car' }}
        className={className}
      />
    );
  }

  if (kind === 'car_crash') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {/* Dented Car */}
        <path
          d="M12 68 C12 56 20 50 32 48 L44 33 C52 28 70 28 78 36 L88 48 L100 54 L94 72 H14 Z"
          fill="#F97316"
          stroke="#7C2D12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M38 48 L47 35 H70 L80 48 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
        <circle cx="32" cy="72" r="10.5" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2" />
        <circle cx="80" cy="72" r="10.5" fill="#1E293B" stroke="#F8FAFC" strokeWidth="2" />
        {/* Crash Impact Burst & Exclamation */}
        <polygon
          points="94,20 100,30 112,26 105,37 115,45 102,47 104,58 94,49 85,54 88,43 78,36 89,32"
          fill="#EF4444"
          stroke="#FEF08A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <text x="95" y="44" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">!</text>
      </svg>
    );
  }

  if (kind === 'gold_day') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {/* Altın Günü Coin & Ribbon Tray */}
        <ellipse cx="60" cy="74" rx="44" ry="12" fill="#FDE68A" stroke="#B45309" strokeWidth="2.4" />
        <circle cx="42" cy="54" r="16" fill="#FACC15" stroke="#92400E" strokeWidth="2.4" />
        <circle cx="42" cy="54" r="10.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" strokeDasharray="3 2" />
        <circle cx="76" cy="56" r="16" fill="#F59E0B" stroke="#92400E" strokeWidth="2.4" />
        <circle cx="76" cy="56" r="10.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" strokeDasharray="3 2" />
        <circle cx="59" cy="40" r="17" fill="#FACC15" stroke="#92400E" strokeWidth="2.4" />
        <circle cx="59" cy="40" r="11" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.6" />
        <path d="M51 22 L59 14 L67 22" fill="none" stroke="#EC4899" strokeWidth="4" strokeLinecap="round" />
        <path d="M22 22 L25 27 L30 29 L25 31 L22 36 L19 31 L14 29 L19 27 Z" fill="#FFFFFF" />
      </svg>
    );
  }

  if (kind === 'gold_jewelry') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {/* Gleaming Gold Bracelets Stack */}
        <ellipse cx="48" cy="58" rx="24" ry="18" fill="none" stroke="#B45309" strokeWidth="8" />
        <ellipse cx="48" cy="56" rx="24" ry="18" fill="none" stroke="#FACC15" strokeWidth="5.5" />
        <ellipse cx="72" cy="60" rx="24" ry="18" fill="none" stroke="#B45309" strokeWidth="8" />
        <ellipse cx="72" cy="58" rx="24" ry="18" fill="none" stroke="#FDE047" strokeWidth="5.5" />
        <circle cx="60" cy="34" r="14" fill="#FACC15" stroke="#92400E" strokeWidth="2.4" />
        <text x="60" y="39" textAnchor="middle" fontSize="13" fontWeight="900" fill="#78350F">22K</text>
        <path d="M94 20 L97 25 L102 27 L97 29 L94 34 L91 29 L86 27 L91 25 Z" fill="#FFFFFF" />
      </svg>
    );
  }

  if (kind === 'vacation') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {/* Tropical Sun, Sea & Palm Vacation */}
        <circle cx="80" cy="34" r="16" fill="#FACC15" stroke="#EA580C" strokeWidth="2" />
        <path d="M16 74 Q38 66 60 74 T104 74 V86 H16 Z" fill="#0EA5E9" />
        <ellipse cx="46" cy="76" rx="28" ry="8" fill="#FDE68A" stroke="#CA8A04" strokeWidth="2" />
        {/* Palm Trunk */}
        <path d="M40 74 Q36 52 46 34" fill="none" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
        {/* Palm Leaves */}
        <path d="M46 34 Q28 24 22 36 Q34 34 46 34 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.6" />
        <path d="M46 34 Q64 22 72 34 Q58 34 46 34 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.6" />
        <path d="M46 34 Q42 16 54 16 Q50 26 46 34 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="1.6" />
        {/* Suitcase */}
        <rect x="66" y="48" width="28" height="24" rx="4" fill="#EC4899" stroke="#831843" strokeWidth="2.2" />
        <path d="M74 48 V42 H86 V48" fill="none" stroke="#831843" strokeWidth="2.2" />
      </svg>
    );
  }

  if (kind === 'mafia_debt') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {/* Dark Promissory Debt Note + Mafia Fedora Hat */}
        <rect x="26" y="34" width="68" height="52" rx="6" fill="#FFFFFF" stroke="#991B1B" strokeWidth="2.4" />
        <rect x="34" y="45" width="52" height="16" rx="3" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="60" y="57" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DC2626">SENET</text>
        <line x1="36" y1="71" x2="84" y2="71" stroke="#64748B" strokeWidth="2.8" strokeLinecap="round" />
        {/* Fedora Hat */}
        <ellipse cx="60" cy="28" rx="36" ry="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
        <path d="M38 26 L44 10 Q60 14 76 10 L82 26 Z" fill="#334155" stroke="#0F172A" strokeWidth="2" />
        <path d="M40 22 H80" stroke="#DC2626" strokeWidth="3.5" />
      </svg>
    );
  }

  if (kind === 'crypto') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <rect x="16" y="16" width="88" height="68" rx="10" fill="#1E293B" stroke="#F87171" strokeWidth="2.6" />
        <polyline points="26,34 44,44 58,38 74,64 94,72" fill="none" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="94" cy="72" r="5" fill="#EF4444" />
        <circle cx="34" cy="64" r="11" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
        <text x="34" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350F">₿</text>
      </svg>
    );
  }

  if (kind === 'horse_bet') {
    return (
      <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        <path
          d="M36 74 V42 C36 22 84 22 84 42 V74"
          fill="none"
          stroke="#FACC15"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M36 74 V42 C36 22 84 22 84 42 V74"
          fill="none"
          stroke="#92400E"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="46" y="44" width="38" height="26" rx="4" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.2" />
        <text x="65" y="61" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DC2626">KUPON</text>
      </svg>
    );
  }

  // gamble_debt / vip_table -> Playing Cards + Poker Chips
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <g transform="rotate(-12 46 48)">
        <rect x="24" y="16" width="42" height="58" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        <text x="45" y="51" textAnchor="middle" fontSize="24" fontWeight="900" fill="#DC2626">♦</text>
      </g>
      <g transform="rotate(10 70 50)">
        <rect x="48" y="18" width="42" height="58" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        <text x="69" y="53" textAnchor="middle" fontSize="24" fontWeight="900" fill="#0F172A">♠</text>
      </g>
      <circle cx="86" cy="72" r="16" fill="#EF4444" stroke="#FEF08A" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="86" cy="72" r="9" fill="#991B1B" />
    </svg>
  );
}

export function formatOutcomeAmountBadge(outcome: EnvelopeOutcome, isNegative: boolean): string {
  if (outcome.badgeText) {
    return outcome.badgeText;
  }
  if (isNegative) {
    return `-${formatGold(outcome.amount)}`;
  }
  if (outcome.amount > 0) {
    return `+${formatGold(outcome.netCashAdded ?? outcome.amount)}`;
  }
  return '+2 Gün';
}
