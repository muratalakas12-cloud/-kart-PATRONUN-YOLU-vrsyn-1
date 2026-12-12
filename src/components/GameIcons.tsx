import { useId } from 'react';

export function CashStackIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="6" y="18" width="34" height="20" rx="4" fill="#15803D" stroke="#052E16" strokeWidth="2" />
      <rect x="8" y="14" width="34" height="20" rx="4" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
      <rect x="10" y="10" width="34" height="20" rx="4" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
      <rect x="14" y="14" width="26" height="12" rx="2" fill="#86EFAC" stroke="#16A34A" strokeWidth="1.5" />
      <rect x="22" y="9" width="10" height="22" rx="1.5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
      <circle cx="27" cy="20" r="4" fill="#16A34A" />
    </svg>
  );
}

export function BlueBankIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M6 17 L24 6 L42 17 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M12 15 L24 8.5 L36 15 Z" fill="#93C5FD" />
      <rect x="7" y="17" width="34" height="4" rx="1.5" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.8" />
      <rect x="11" y="21" width="5" height="15" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.8" />
      <rect x="21.5" y="21" width="5" height="15" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.8" />
      <rect x="32" y="21" width="5" height="15" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.8" />
      <rect x="6" y="36" width="36" height="5" rx="2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
      <rect x="4" y="40" width="40" height="4" rx="1.5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.8" />
    </svg>
  );
}

export function RedWarningIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M21.2 8.2 C22.5 5.9 25.5 5.9 26.8 8.2 L42.8 36.2 C44.1 38.5 42.5 41.5 39.8 41.5 L8.2 41.5 C5.5 41.5 3.9 38.5 5.2 36.2 Z"
        fill="#EF4444"
        stroke="#991B1B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 12.5 L38.5 37.5 L9.5 37.5 Z"
        fill="#F87171"
        fillOpacity="0.45"
      />
      <rect x="21.7" y="18" width="4.6" height="11.5" rx="2.3" fill="#FFFFFF" />
      <circle cx="24" cy="34" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}

export function CalendarBadgeIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="6" y="10" width="36" height="32" rx="6" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.2" />
      <path d="M6 16 C6 12.7 8.7 10 12 10 L36 10 C39.3 10 42 12.7 42 16 L42 20 L6 20 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
      <rect x="13" y="6" width="4.5" height="8" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
      <rect x="30.5" y="6" width="4.5" height="8" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
      <g fill="#3B82F6">
        <rect x="11" y="24" width="5" height="4" rx="1" />
        <rect x="18.5" y="24" width="5" height="4" rx="1" />
        <rect x="26" y="24" width="5" height="4" rx="1" />
        <rect x="33.5" y="24" width="4" height="4" rx="1" />
        <rect x="11" y="30" width="5" height="4" rx="1" />
        <rect x="18.5" y="30" width="5" height="4" rx="1" />
        <rect x="26" y="30" width="5" height="4" rx="1" />
        <rect x="33.5" y="30" width="4" height="4" rx="1" />
        <rect x="11" y="36" width="5" height="3.5" rx="1" />
        <rect x="18.5" y="36" width="5" height="3.5" rx="1" />
      </g>
    </svg>
  );
}

export function QuestClipboardIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="10" y="9" width="28" height="34" rx="5" fill="#FDE68A" stroke="#92400E" strokeWidth="2.2" />
      <rect x="14" y="13" width="20" height="26" rx="3" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.4" />
      <rect x="17" y="5" width="14" height="7" rx="3" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
      <path d="M18 22 L22.5 26.5 L31 18" fill="none" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="18" y1="31" x2="30" y2="31" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="18" y1="35" x2="26" y2="35" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function TrophyLaurelIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {/* Laurel leaves */}
      <path d="M11 33 C7 27 8 18 13 13" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
      <path d="M37 33 C41 27 40 18 35 13" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
      {/* Cup */}
      <path d="M15 11 H33 V20 C33 26 29 30 24 30 C19 30 15 26 15 20 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="2.2" />
      <path d="M15 14 H10 C9.5 19 12 22 15 22" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
      <path d="M33 14 H38 C38.5 19 36 22 33 22" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
      <rect x="21.5" y="29" width="5" height="6" fill="#D97706" />
      <rect x="16" y="35" width="16" height="5" rx="2" fill="#92400E" stroke="#FDE047" strokeWidth="1.5" />
    </svg>
  );
}

export function GiftBoxIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="9" y="21" width="30" height="21" rx="3.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
      <rect x="7" y="15" width="34" height="8" rx="2.5" fill="#F87171" stroke="#7F1D1D" strokeWidth="2.2" />
      <rect x="21" y="15" width="6" height="27" fill="#FACC15" stroke="#92400E" strokeWidth="1.4" />
      <path d="M24 15 C20 9 13 9 14 14 C14.5 16 20 15.5 24 15 Z" fill="#FDE047" stroke="#92400E" strokeWidth="1.8" />
      <path d="M24 15 C28 9 35 9 34 14 C33.5 16 28 15.5 24 15 Z" fill="#FDE047" stroke="#92400E" strokeWidth="1.8" />
    </svg>
  );
}

export function QuestClipboard3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`qb-board-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`qb-paper-${uid}`} x1="0%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#FFFBEB" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id={`qb-clip-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`qb-check-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="45%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
      </defs>

      {/* Soft ambient ground shadow */}
      <ellipse cx="29" cy="50" rx="17" ry="3.2" fill="#0F172A" fillOpacity="0.32" />

      {/* 3D extruded board thickness */}
      <rect x="13" y="13" width="32" height="37" rx="7" fill="#78350F" />
      <rect x="11" y="11" width="32" height="37" rx="7" fill="#92400E" />

      {/* Main glossy board face */}
      <rect
        x="10"
        y="9.5"
        width="32"
        height="36.5"
        rx="6.5"
        fill={`url(#qb-board-${uid})`}
        stroke="#78350F"
        strokeWidth="1.8"
      />
      {/* Top-left inner specular bevel */}
      <path
        d="M14 11.5 H38 C40 11.5 40.5 13 40.5 15"
        fill="none"
        stroke="#FEF3C7"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />

      {/* Raised paper sheet shadow + sheet */}
      <rect x="15" y="15.5" width="23.5" height="27.5" rx="3.5" fill="#92400E" fillOpacity="0.32" />
      <rect
        x="14"
        y="14"
        width="23.5"
        height="27.5"
        rx="3.5"
        fill={`url(#qb-paper-${uid})`}
        stroke="#D97706"
        strokeWidth="1.2"
      />

      {/* 3D Gold metallic clip */}
      <rect x="19" y="6.5" width="14" height="8" rx="3.5" fill="#78350F" />
      <rect
        x="18.5"
        y="5"
        width="14.5"
        height="8"
        rx="3.5"
        fill={`url(#qb-clip-${uid})`}
        stroke="#78350F"
        strokeWidth="1.6"
      />
      <circle cx="25.75" cy="8.4" r="1.7" fill="#78350F" />
      <line x1="21" y1="6.8" x2="30.5" y2="6.8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.85" />

      {/* 3D Green Check Badge */}
      <circle cx="26.5" cy="24" r="6.8" fill="#14532D" fillOpacity="0.28" />
      <circle
        cx="25.8"
        cy="23.2"
        r="6.5"
        fill={`url(#qb-check-${uid})`}
        stroke="#14532D"
        strokeWidth="1.3"
      />
      <path
        d="M22.7 23.4 L25 25.7 L29.2 21"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 3D Checklist Bars */}
      <rect x="18" y="32.5" width="15.5" height="2.6" rx="1.3" fill="#CBD5E1" />
      <rect x="18" y="32" width="15.5" height="2.4" rx="1.2" fill="#3B82F6" />
      <rect x="18" y="36.5" width="11.5" height="2.4" rx="1.2" fill="#94A3B8" />

      {/* Tiny golden sparkle */}
      <path d="M44 10 L45 12.6 L47.6 13.6 L45 14.6 L44 17.2 L43 14.6 L40.4 13.6 L43 12.6 Z" fill="#FEF08A" />
    </svg>
  );
}

export function TrophyLaurel3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`tr-cup-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="28%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="88%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={`tr-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="40%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`tr-base-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="55%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <linearGradient id={`tr-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>

      {/* Ambient ground shadow */}
      <ellipse cx="28" cy="50" rx="17" ry="3.2" fill="#0F172A" fillOpacity="0.34" />

      {/* 3D Sculpted Laurel Wreaths */}
      <g fill={`url(#tr-leaf-${uid})`} stroke="#78350F" strokeWidth="1">
        <ellipse cx="11.5" cy="34" rx="3.4" ry="1.9" transform="rotate(35 11.5 34)" />
        <ellipse cx="9" cy="28" rx="3.5" ry="1.9" transform="rotate(15 9 28)" />
        <ellipse cx="9" cy="21.5" rx="3.5" ry="1.9" transform="rotate(-12 9 21.5)" />
        <ellipse cx="11.8" cy="15.5" rx="3.3" ry="1.8" transform="rotate(-38 11.8 15.5)" />

        <ellipse cx="44.5" cy="34" rx="3.4" ry="1.9" transform="rotate(-35 44.5 34)" />
        <ellipse cx="47" cy="28" rx="3.5" ry="1.9" transform="rotate(-15 47 28)" />
        <ellipse cx="47" cy="21.5" rx="3.5" ry="1.9" transform="rotate(12 47 21.5)" />
        <ellipse cx="44.2" cy="15.5" rx="3.3" ry="1.8" transform="rotate(38 44.2 15.5)" />
      </g>

      {/* Trophy Handles with shadow */}
      <path d="M18 14 H12.5 C10.5 14 10 23 15 25 L19 25" fill="none" stroke="#92400E" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M18 13.5 H12.5 C10.5 13.5 10 22.5 15 24.5 L19 24.5" fill="none" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M38 14 H43.5 C45.5 14 46 23 41 25 L37 25" fill="none" stroke="#92400E" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M38 13.5 H43.5 C45.5 13.5 46 22.5 41 24.5 L37 24.5" fill="none" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />

      {/* Pedestal Stem & Base */}
      <rect x="24.5" y="32" width="7" height="8" rx="1.5" fill={`url(#tr-cup-${uid})`} stroke="#78350F" strokeWidth="1.5" />
      <rect x="19" y="39" width="18" height="4.2" rx="1.8" fill={`url(#tr-rim-${uid})`} stroke="#78350F" strokeWidth="1.5" />
      <rect x="16" y="42.5" width="24" height="6.2" rx="2.5" fill={`url(#tr-base-${uid})`} stroke="#FDE047" strokeWidth="1.3" />
      <rect x="22" y="44.3" width="12" height="2.4" rx="1" fill="#FDE047" />

      {/* Main 3D Gold Cup */}
      <path
        d="M17 11 H39 V21 C39 28.5 34 33.5 28 33.5 C22 33.5 17 28.5 17 21 Z"
        fill={`url(#tr-cup-${uid})`}
        stroke="#78350F"
        strokeWidth="1.8"
      />
      {/* 3D Rim Lip */}
      <ellipse cx="28" cy="11" rx="11.5" ry="2.8" fill={`url(#tr-rim-${uid})`} stroke="#78350F" strokeWidth="1.5" />
      <ellipse cx="28" cy="10.8" rx="8.5" ry="1.4" fill="#92400E" fillOpacity="0.55" />

      {/* Vertical Glossy Specular Highlight */}
      <path
        d="M21 15 V22 C21 25.5 22.8 28.5 24.5 30"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />

      {/* Embossed Star Emblem */}
      <path
        d="M28 16.5 L29.6 19.7 L33.1 20.2 L30.5 22.7 L31.2 26.2 L28 24.5 L24.8 26.2 L25.5 22.7 L22.9 20.2 L26.4 19.7 Z"
        fill="#FEF9C3"
        stroke="#B45309"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GiftBox3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gb-front-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="50%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id={`gb-side-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
        <linearGradient id={`gb-lid-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="45%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id={`gb-ribbon-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="28" cy="49.5" rx="18" ry="3.4" fill="#0F172A" fillOpacity="0.34" />

      {/* Isometric 3D Box Body: Front-Left illuminated face + Right shadowed depth face */}
      <path
        d="M11 24 L28 28.5 V47 L11 41.5 Z"
        fill={`url(#gb-front-${uid})`}
        stroke="#7F1D1D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M28 28.5 L45 24 V41.5 L28 47 Z"
        fill={`url(#gb-side-${uid})`}
        stroke="#7F1D1D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Gold Vertical Ribbons wrapping both 3D planes */}
      <path
        d="M17.5 25.7 L21.8 26.9 V45 L17.5 43.6 Z"
        fill={`url(#gb-ribbon-${uid})`}
        stroke="#92400E"
        strokeWidth="1"
      />
      <path
        d="M34.2 26.9 L38.5 25.7 V43.6 L34.2 45 Z"
        fill={`url(#gb-ribbon-${uid})`}
        stroke="#92400E"
        strokeWidth="1"
      />

      {/* Cast shadow from overhanging lid */}
      <path d="M11 24 L28 28.5 L45 24 L45 27 L28 31.5 L11 27 Z" fill="#450A0A" fillOpacity="0.45" />

      {/* 3D Overhanging Lid Top & Side Faces */}
      <path
        d="M8.5 18.5 L28 23.5 V29.5 L8.5 24 Z"
        fill={`url(#gb-lid-${uid})`}
        stroke="#7F1D1D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M28 23.5 L47.5 18.5 V24 L28 29.5 Z"
        fill={`url(#gb-side-${uid})`}
        stroke="#7F1D1D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 18.5 L28 13.5 L47.5 18.5 L28 23.5 Z"
        fill="#FCA5A5"
        stroke="#7F1D1D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Crossed Gold Ribbon on Lid Top & Rim */}
      <path
        d="M16.5 20.6 L36 15.6 L40 16.6 L20.5 21.6 Z"
        fill={`url(#gb-ribbon-${uid})`}
        stroke="#92400E"
        strokeWidth="0.9"
      />
      <path
        d="M16 16.6 L20 15.6 L39.5 20.6 L35.5 21.6 Z"
        fill={`url(#gb-ribbon-${uid})`}
        stroke="#92400E"
        strokeWidth="0.9"
      />
      <path d="M16.5 20.6 L20.5 21.6 V27.3 L16.5 26.2 Z" fill={`url(#gb-ribbon-${uid})`} stroke="#92400E" strokeWidth="0.9" />
      <path d="M35.5 21.6 L39.5 20.6 V26.2 L35.5 27.3 Z" fill={`url(#gb-ribbon-${uid})`} stroke="#92400E" strokeWidth="0.9" />

      {/* Puffy 3D Ribbon Bow */}
      <path
        d="M27.5 17.5 C21 8 11.5 10.5 14.5 16.5 C16.2 19.5 23.5 18.5 27.5 17.5 Z"
        fill={`url(#gb-ribbon-${uid})`}
        stroke="#92400E"
        strokeWidth="1.5"
      />
      <path
        d="M28.5 17.5 C35 8 44.5 10.5 41.5 16.5 C39.8 19.5 32.5 18.5 28.5 17.5 Z"
        fill={`url(#gb-ribbon-${uid})`}
        stroke="#92400E"
        strokeWidth="1.5"
      />
      {/* Bow Specular Loops */}
      <path d="M17.5 13.5 C19.5 12 22.5 12.8 24.5 15" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.8" />
      <path d="M38.5 13.5 C36.5 12 33.5 12.8 31.5 15" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.8" />
      {/* Center Knot */}
      <ellipse cx="28" cy="17.5" rx="3.4" ry="2.8" fill="#FEF08A" stroke="#92400E" strokeWidth="1.4" />

      {/* Glossy Sparkle */}
      <path d="M46 9 L47 11.5 L49.5 12.5 L47 13.5 L46 16 L45 13.5 L42.5 12.5 L45 11.5 Z" fill="#FEF08A" />
    </svg>
  );
}

export function GoldCrownIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M7 35 L4 15 L15 23 L24 9 L33 23 L44 15 L41 35 Z"
        fill="#FACC15"
        stroke="#92400E"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="8" y="34" width="32" height="5" rx="2" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
      <circle cx="24" cy="24" r="3" fill="#EF4444" />
      <circle cx="14" cy="27" r="2.2" fill="#3B82F6" />
      <circle cx="34" cy="27" r="2.2" fill="#3B82F6" />
    </svg>
  );
}

export function GoldCoinsIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <ellipse cx="18" cy="34" rx="11" ry="4.5" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
      <ellipse cx="18" cy="28" rx="11" ry="4.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
      <ellipse cx="18" cy="22" rx="11" ry="4.5" fill="#FACC15" stroke="#78350F" strokeWidth="1.8" />
      <ellipse cx="30" cy="36" rx="11" ry="4.5" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
      <ellipse cx="30" cy="30" rx="11" ry="4.5" fill="#FACC15" stroke="#78350F" strokeWidth="1.8" />
      <ellipse cx="30" cy="24" rx="11" ry="4.5" fill="#FEF08A" stroke="#78350F" strokeWidth="1.8" />
    </svg>
  );
}

export function CozyHouseIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="10" y="22" width="28" height="20" rx="2" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
      <path d="M5 24 L24 8 L43 24 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="20" y="29" width="8" height="13" rx="1.5" fill="#B45309" />
      <rect x="13" y="26" width="5" height="5" rx="1" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.2" />
      <rect x="30" y="26" width="5" height="5" rx="1" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.2" />
    </svg>
  );
}

export function BalanceScaleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="22" y="10" width="4" height="28" fill="#B45309" />
      <rect x="14" y="38" width="20" height="4" rx="2" fill="#92400E" />
      <line x1="9" y1="15" x2="39" y2="15" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M9 15 L5 27 H13 Z" fill="none" stroke="#D97706" strokeWidth="1.8" />
      <path d="M4 27 Q9 32 14 27 Z" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
      <path d="M39 15 L35 27 H43 Z" fill="none" stroke="#D97706" strokeWidth="1.8" />
      <path d="M34 27 Q39 32 44 27 Z" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
    </svg>
  );
}

export function JudgeGavelIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="18" y="36" width="22" height="5" rx="2.5" fill="#92400E" stroke="#451A03" strokeWidth="1.8" />
      <g transform="rotate(-35 22 20)">
        <rect x="11" y="12" width="20" height="10" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <rect x="13" y="11" width="3" height="12" rx="1" fill="#FACC15" />
        <rect x="26" y="11" width="3" height="12" rx="1" fill="#FACC15" />
        <rect x="19" y="22" width="4.5" height="18" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

export function RedWalletIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="6" y="12" width="34" height="26" rx="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
      <path d="M8 14 Q24 8 38 14" fill="none" stroke="#FCA5A5" strokeWidth="2" />
      <rect x="28" y="21" width="14" height="9" rx="3" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
      <circle cx="33" cy="25.5" r="2.2" fill="#FDE047" />
    </svg>
  );
}

export function ScrollReceiptIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M12 8 H36 C38.5 8 40 10 40 12.5 V34 C40 37 37.5 39 34.5 39 H12 C9.5 39 8 37 8 34.5 V12.5 C8 10 9.5 8 12 8 Z"
        fill="#FEF9C3"
        stroke="#2563EB"
        strokeWidth="2.2"
      />
      <line x1="15" y1="16" x2="33" y2="16" stroke="#3B82F6" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="15" y1="22" x2="31" y2="22" stroke="#60A5FA" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="15" y1="28" x2="29" y2="28" stroke="#60A5FA" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="15" y1="34" x2="25" y2="34" stroke="#93C5FD" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function ChartBarsIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="8" y="26" width="7" height="14" rx="1.5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.6" />
      <rect x="17" y="20" width="7" height="20" rx="1.5" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
      <rect x="26" y="23" width="7" height="17" rx="1.5" fill="#F97316" stroke="#9A3412" strokeWidth="1.6" />
      <rect x="35" y="14" width="7" height="26" rx="1.5" fill="#22C55E" stroke="#14532D" strokeWidth="1.6" />
      <path d="M8 21 L20 13 L29 17 L41 7" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35 7 H41 V13" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MegaphoneIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M10 20 L34 10 V34 L10 26 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="6" y="19" width="7" height="9" rx="2" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
      <rect x="13" y="27" width="5" height="11" rx="2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
      <ellipse cx="35" cy="22" rx="4" ry="12" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
    </svg>
  );
}

export function BlueBank3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`bk-roof-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`bk-col-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="35%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
        <linearGradient id={`bk-base-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`bk-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Ambient ground shadow */}
      <ellipse cx="28" cy="50.5" rx="21" ry="3.2" fill="#0F172A" fillOpacity="0.3" />

      {/* Recessed shadowy portico behind columns */}
      <rect x="10.5" y="21" width="35" height="20" fill="#1E3A8A" />
      <rect x="11" y="21" width="34" height="5" fill="#0F172A" fillOpacity="0.32" />

      {/* 3D Cylindrical Fluted Columns */}
      {[13.5, 25, 36.5].map((cx) => (
        <g key={cx}>
          <rect
            x={cx}
            y="22.5"
            width="6"
            height="17.5"
            rx="1.2"
            fill={`url(#bk-col-${uid})`}
            stroke="#1E3A8A"
            strokeWidth="1.4"
          />
          <rect x={cx - 1} y="21.5" width="8" height="2.4" rx="1" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.2" />
          <rect x={cx - 1} y="38.5" width="8" height="2.4" rx="1" fill="#BFDBFE" stroke="#1E3A8A" strokeWidth="1.2" />
        </g>
      ))}

      {/* Stepped 3D Marble & Sapphire Base */}
      <rect x="7.5" y="40.5" width="41" height="4.8" rx="1.8" fill={`url(#bk-base-${uid})`} stroke="#1E3A8A" strokeWidth="1.6" />
      <line x1="9" y1="41.8" x2="46.5" y2="41.8" stroke="#BFDBFE" strokeWidth="1.1" strokeOpacity="0.7" />
      <rect x="4.5" y="44.8" width="47" height="5" rx="2" fill="#1E3A8A" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="5.5" y="45.3" width="45" height="2" rx="1" fill="#3B82F6" fillOpacity="0.5" />

      {/* 3D Pediment Roof + Entablature */}
      <path d="M7.5 19.5 L28 7.5 L48.5 19.5 Z" fill="#1E3A8A" transform="translate(0, 1.5)" />
      <path
        d="M6.5 19 L28 6.5 L49.5 19 Z"
        fill={`url(#bk-roof-${uid})`}
        stroke="#1E3A8A"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M13 17 L28 8.8 L43 17 Z" fill="#DBEAFE" fillOpacity="0.45" />
      <rect x="7" y="18.8" width="42" height="3.8" rx="1.5" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.5" />
      <line x1="9" y1="19.8" x2="47" y2="19.8" stroke="#EFF6FF" strokeWidth="1" strokeOpacity="0.8" />

      {/* Gold Coin Emblem in Pediment */}
      <circle cx="28" cy="14" r="3" fill={`url(#bk-gold-${uid})`} stroke="#78350F" strokeWidth="1.1" />
    </svg>
  );
}

export function RedWallet3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`rw-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="48%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id={`rw-strap-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
        <linearGradient id={`rw-bill-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
        <radialGradient id={`rw-snap-${uid}`} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>

      {/* Ambient ground shadow */}
      <ellipse cx="28" cy="49.5" rx="19" ry="3.2" fill="#0F172A" fillOpacity="0.3" />

      {/* Peeking Crisp Emerald Banknote */}
      <path
        d="M15 17 L34 7 L43 17 L18 22 Z"
        fill={`url(#rw-bill-${uid})`}
        stroke="#14532D"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="31" cy="14" r="2.6" fill="#DCFCE7" fillOpacity="0.7" />

      {/* 3D Extruded Back Spine & Depth Rim */}
      <rect x="9" y="16.5" width="38" height="29.5" rx="6.5" fill="#7F1D1D" />
      <rect x="7" y="14.5" width="38" height="29" rx="6.5" fill="#991B1B" />

      {/* Main Rounded Crimson Leather Body */}
      <rect
        x="7"
        y="15"
        width="37.5"
        height="28.5"
        rx="6"
        fill={`url(#rw-body-${uid})`}
        stroke="#7F1D1D"
        strokeWidth="1.8"
      />

      {/* Top Folded Leather Specular Lip & Stitched Seam */}
      <path d="M10.5 18 Q25 14 40 18" fill="none" stroke="#FECACA" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
      <rect
        x="10.5"
        y="18.5"
        width="30.5"
        height="21.5"
        rx="4"
        fill="none"
        stroke="#FCA5A5"
        strokeWidth="1.1"
        strokeDasharray="2.8 2.2"
        strokeOpacity="0.7"
      />

      {/* Cast Shadow under Clasp Strap */}
      <rect x="30.5" y="24.5" width="18" height="12.5" rx="4.5" fill="#450A0A" fillOpacity="0.45" />

      {/* 3D Clasp Strap */}
      <rect
        x="31"
        y="23"
        width="18"
        height="12"
        rx="4.5"
        fill={`url(#rw-strap-${uid})`}
        stroke="#7F1D1D"
        strokeWidth="1.8"
      />
      <line x1="33" y1="25" x2="46.5" y2="25" stroke="#FCA5A5" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />

      {/* 3D Metallic Gold Snap Button */}
      <circle cx="37.5" cy="29" r="3.6" fill="#78350F" fillOpacity="0.45" />
      <circle cx="37" cy="28.8" r="3.4" fill={`url(#rw-snap-${uid})`} stroke="#78350F" strokeWidth="1.2" />
    </svg>
  );
}

export function ScrollReceipt3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sr-paper-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id={`sr-curl-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`sr-badge-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Ambient ground shadow */}
      <ellipse cx="28" cy="50" rx="18" ry="3.2" fill="#0F172A" fillOpacity="0.3" />

      {/* 3D Extruded Back Page Edge */}
      <rect x="13" y="11" width="32" height="36" rx="5.5" fill="#1E40AF" fillOpacity="0.35" />

      {/* Rolled Top Scroll Cylinder */}
      <rect x="8.5" y="7" width="36" height="8.5" rx="4.2" fill={`url(#sr-curl-${uid})`} stroke="#92400E" strokeWidth="1.6" />
      <line x1="12" y1="9" x2="41" y2="9" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.75" />

      {/* Main Cream Parchment Receipt Sheet */}
      <path
        d="M11 12.5 H42 V41.5 C42 44.5 39.5 47 36.5 47 H14.5 C12.5 47 11 45 11 43 Z"
        fill={`url(#sr-paper-${uid})`}
        stroke="#2563EB"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Shadow cast by top scroll roll */}
      <rect x="12" y="13" width="29" height="3.2" fill="#92400E" fillOpacity="0.22" />

      {/* Ledger Text Lines with Depth */}
      <rect x="16" y="19.5" width="20.5" height="3" rx="1.5" fill="#2563EB" />
      <rect x="16" y="25.5" width="18" height="2.7" rx="1.35" fill="#60A5FA" />
      <rect x="16" y="31.2" width="15.5" height="2.7" rx="1.35" fill="#60A5FA" />
      <rect x="16" y="36.8" width="11.5" height="2.7" rx="1.35" fill="#93C5FD" />

      {/* 3D Rolled Bottom Lip */}
      <rect x="14" y="41.5" width="32" height="6.8" rx="3.4" fill={`url(#sr-curl-${uid})`} stroke="#92400E" strokeWidth="1.6" />
      <line x1="17" y1="43.3" x2="43" y2="43.3" stroke="#FEF9C3" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.8" />

      {/* Corner 3D Blue Stamp Badge */}
      <circle cx="38.5" cy="34.5" r="5.5" fill={`url(#sr-badge-${uid})`} stroke="#FFFFFF" strokeWidth="1.3" />
      <text
        x="38.5"
        y="37"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="7.5"
        fontWeight="900"
        fontFamily="sans-serif"
      >
        G
      </text>
    </svg>
  );
}

export function JudgeGavel3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`jg-wood-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="48%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={`jg-band-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`jg-pad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="55%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>

      {/* Ambient ground shadow */}
      <ellipse cx="32" cy="50" rx="18" ry="3.2" fill="#0F172A" fillOpacity="0.32" />

      {/* 3D Beveled Sounding Block */}
      <ellipse cx="33.5" cy="45.5" rx="15" ry="4.5" fill="#451A03" stroke="#271002" strokeWidth="1.4" />
      <rect x="18.5" y="40.5" width="30" height="5" fill="#78350F" />
      <ellipse cx="33.5" cy="40.5" rx="15" ry="4.4" fill={`url(#jg-pad-${uid})`} stroke="#451A03" strokeWidth="1.5" />
      <ellipse cx="33.5" cy="39.8" rx="11" ry="2.5" fill="#F59E0B" fillOpacity="0.32" />

      {/* Angled 3D Judge Mallet */}
      <g transform="rotate(-34 25 23)">
        {/* Turned Wooden Handle with Shadow & Highlight */}
        <rect x="21" y="23" width="6.5" height="23" rx="3" fill="#451A03" transform="translate(1,1)" />
        <rect
          x="21"
          y="22.5"
          width="6.5"
          height="23"
          rx="3"
          fill={`url(#jg-wood-${uid})`}
          stroke="#451A03"
          strokeWidth="1.5"
        />
        <line x1="23" y1="25" x2="23" y2="43" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />

        {/* Cylindrical Mallet Head */}
        <rect x="11.5" y="10.5" width="25" height="13" rx="4" fill="#451A03" transform="translate(1.2, 1.4)" />
        <rect
          x="11"
          y="10"
          width="25"
          height="13"
          rx="4"
          fill={`url(#jg-wood-${uid})`}
          stroke="#451A03"
          strokeWidth="1.6"
        />
        {/* Specular wood gleam */}
        <line x1="14" y1="12.5" x2="33" y2="12.5" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />

        {/* Metallic Brass End Rings */}
        <rect x="13" y="8.8" width="4.4" height="15.4" rx="1.6" fill={`url(#jg-band-${uid})`} stroke="#78350F" strokeWidth="1.3" />
        <rect x="29.6" y="8.8" width="4.4" height="15.4" rx="1.6" fill={`url(#jg-band-${uid})`} stroke="#78350F" strokeWidth="1.3" />
      </g>
    </svg>
  );
}

export function TurkeyFlag3DIcon({ className = 'w-11 h-8' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 46" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`trf-bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="38%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id={`trf-gloss-${uid}`} x1="0%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ambient ground shadow */}
      <ellipse cx="32" cy="42.5" rx="26" ry="2.8" fill="#0F172A" fillOpacity="0.28" />

      {/* 3D Extruded Bottom & Right Tablet Rim */}
      <rect x="4" y="6.5" width="56" height="35" rx="8" fill="#7F1D1D" />
      <rect x="3" y="4.5" width="56" height="35" rx="8" fill="#991B1B" />

      {/* Main Beveled Flag Face */}
      <rect
        x="3"
        y="3"
        width="56"
        height="34.5"
        rx="7.5"
        fill={`url(#trf-bg-${uid})`}
        stroke="#FCA5A5"
        strokeWidth="1.5"
      />

      {/* Glossy Top-Left Specular Sheen */}
      <path d="M5 10 C5 6.5 7.5 4.5 11 4.5 H51 C44 15 22 22 5 26 Z" fill={`url(#trf-gloss-${uid})`} />

      {/* Subtle Crescent & Star Drop Shadow */}
      <g transform="translate(1, 1.3)" opacity="0.28">
        <circle cx="23.5" cy="20.2" r="8.2" fill="#450A0A" />
        <path
          d="M36.5 16.2 L37.7 19.4 L41 19.4 L38.3 21.3 L39.3 24.4 L36.5 22.5 L33.7 24.4 L34.7 21.3 L32 19.4 L35.3 19.4 Z"
          fill="#450A0A"
        />
      </g>

      {/* Crisp White Crescent & 5-Pointed Star */}
      <circle cx="23.5" cy="20.2" r="8.2" fill="#FFFFFF" />
      <circle cx="25.7" cy="20.2" r="6.5" fill={`url(#trf-bg-${uid})`} />
      <path
        d="M36.5 16.2 L37.7 19.4 L41 19.4 L38.3 21.3 L39.3 24.4 L36.5 22.5 L33.7 24.4 L34.7 21.3 L32 19.4 L35.3 19.4 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function CashStack3DIcon({ className = 'w-6 h-6' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`cs-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="50%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
        <linearGradient id={`cs-band-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>

      <ellipse cx="29" cy="48.5" rx="20" ry="3.2" fill="#0F172A" fillOpacity="0.3" />

      {/* Bottom 2 Stacked Bills with 3D Edge */}
      <rect x="6" y="25" width="38" height="20" rx="4.5" fill="#14532D" stroke="#052E16" strokeWidth="1.6" />
      <rect x="8.5" y="19" width="38" height="20" rx="4.5" fill="#16A34A" stroke="#052E16" strokeWidth="1.6" />

      {/* Top Glossy Banknote */}
      <rect
        x="11"
        y="12.5"
        width="38"
        height="20.5"
        rx="4.5"
        fill={`url(#cs-top-${uid})`}
        stroke="#052E16"
        strokeWidth="1.6"
      />
      <rect
        x="14.5"
        y="16"
        width="31"
        height="13.5"
        rx="2.5"
        fill="#BBF7D0"
        fillOpacity="0.45"
        stroke="#15803D"
        strokeWidth="1.2"
      />
      <line x1="14" y1="14.5" x2="46" y2="14.5" stroke="#DCFCE7" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.85" />

      {/* 3D Gold Currency Band */}
      <rect x="24" y="11" width="11.5" height="23.5" rx="2" fill={`url(#cs-band-${uid})`} stroke="#92400E" strokeWidth="1.3" />
      <circle cx="29.75" cy="22.75" r="4.2" fill="#16A34A" stroke="#FEF08A" strokeWidth="1.1" />
      <text x="29.75" y="25.2" textAnchor="middle" fill="#FEF9C3" fontSize="6.5" fontWeight="900" fontFamily="sans-serif">
        G
      </text>
    </svg>
  );
}

export function RedWarning3DIcon({ className = 'w-6 h-6' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`rwg-face-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="40%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>

      <ellipse cx="28" cy="49.5" rx="19" ry="3.2" fill="#0F172A" fillOpacity="0.3" />

      {/* 3D Extruded Bottom Rim */}
      <path
        d="M24.8 9.8 C26.2 7.2 29.8 7.2 31.2 9.8 L48.8 41.2 C50.2 43.8 48.3 47 45.3 47 L10.7 47 C7.7 47 5.8 43.8 7.2 41.2 Z"
        fill="#7F1D1D"
        transform="translate(0, 2)"
      />

      {/* Main Beveled Ruby Triangle */}
      <path
        d="M24.8 9 C26.2 6.4 29.8 6.4 31.2 9 L48.8 40.4 C50.2 43 48.3 46.2 45.3 46.2 L10.7 46.2 C7.7 46.2 5.8 43 7.2 40.4 Z"
        fill={`url(#rwg-face-${uid})`}
        stroke="#7F1D1D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Top Glossy Specular Plane */}
      <path
        d="M28 11.5 L42 36.5 L14 36.5 Z"
        fill="#FEE2E2"
        fillOpacity="0.22"
      />
      {/* Raised 3D Exclamation Mark with Shadow */}
      <rect x="25.8" y="20.5" width="5.2" height="13" rx="2.6" fill="#7F1D1D" fillOpacity="0.45" />
      <circle cx="28.4" cy="39.2" r="2.9" fill="#7F1D1D" fillOpacity="0.45" />
      <rect x="25.4" y="19.5" width="5.2" height="13" rx="2.6" fill="#FFFFFF" />
      <circle cx="28" cy="38.2" r="2.9" fill="#FFFFFF" />
    </svg>
  );
}

export function CalendarBadge3DIcon({ className = 'w-6 h-6' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`cb-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="45%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id={`cb-page-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="75%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <linearGradient id={`cb-ring-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="45%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>

      <ellipse cx="28" cy="50" rx="19" ry="3" fill="#0F172A" fillOpacity="0.28" />

      {/* 3D Extruded Back Slab */}
      <rect x="9" y="14" width="38" height="34" rx="6.5" fill="#1E3A8A" />

      {/* Main Calendar Block */}
      <rect
        x="8"
        y="11"
        width="38"
        height="34.5"
        rx="6.5"
        fill={`url(#cb-page-${uid})`}
        stroke="#1E3A8A"
        strokeWidth="1.8"
      />
      <path
        d="M8 17.5 C8 13.9 10.9 11 14.5 11 H39.5 C43.1 11 46 13.9 46 17.5 V22.5 H8 Z"
        fill={`url(#cb-top-${uid})`}
        stroke="#991B1B"
        strokeWidth="1.6"
      />
      <line x1="12" y1="13" x2="42" y2="13" stroke="#FEE2E2" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7" />

      {/* 3D Metallic Binding Rings */}
      <rect x="16" y="6" width="5" height="9.5" rx="2.5" fill={`url(#cb-ring-${uid})`} stroke="#334155" strokeWidth="1.3" />
      <rect x="33" y="6" width="5" height="9.5" rx="2.5" fill={`url(#cb-ring-${uid})`} stroke="#334155" strokeWidth="1.3" />

      {/* 3D Raised Blue Day Tiles */}
      <g fill="#3B82F6">
        <rect x="13" y="26.5" width="5.8" height="4.8" rx="1.3" />
        <rect x="20.7" y="26.5" width="5.8" height="4.8" rx="1.3" />
        <rect x="28.4" y="26.5" width="5.8" height="4.8" rx="1.3" />
        <rect x="36.1" y="26.5" width="5" height="4.8" rx="1.3" fill="#F59E0B" />
        <rect x="13" y="33.5" width="5.8" height="4.8" rx="1.3" />
        <rect x="20.7" y="33.5" width="5.8" height="4.8" rx="1.3" />
        <rect x="28.4" y="33.5" width="5.8" height="4.8" rx="1.3" />
        <rect x="36.1" y="33.5" width="5" height="4.8" rx="1.3" fill="#60A5FA" />
      </g>
    </svg>
  );
}

export function EnergyBolt3DIcon({
  mode = 'normal',
  className = 'w-6 h-6',
}: {
  mode?: 'normal' | 'empty' | 'unlimited';
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const discTop = mode === 'empty' ? '#FDA4AF' : mode === 'unlimited' ? '#6EE7B7' : '#FEF08A';
  const discMid = mode === 'empty' ? '#EF4444' : mode === 'unlimited' ? '#10B981' : '#F59E0B';
  const discBot = mode === 'empty' ? '#991B1B' : mode === 'unlimited' ? '#047857' : '#B45309';
  const rim = mode === 'empty' ? '#7F1D1D' : mode === 'unlimited' ? '#064E3B' : '#92400E';

  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`eb-disc-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={discTop} />
          <stop offset="50%" stopColor={discMid} />
          <stop offset="100%" stopColor={discBot} />
        </linearGradient>
        <linearGradient id={`eb-bolt-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FEF9C3" />
        </linearGradient>
      </defs>

      {/* 3D Coin Depth Edge */}
      <circle cx="28" cy="30" r="21" fill={rim} />
      <circle cx="28" cy="27" r="21" fill={`url(#eb-disc-${uid})`} stroke={rim} strokeWidth="1.8" />
      {/* Glossy Top Rim Specular Arc */}
      <path d="M13 18 A18 18 0 0 1 43 18" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.6" />

      {/* Bolt Shadow & Raised Bolt */}
      <path
        d="M31 13 L18.5 29.5 H27 L24.5 42 L37.5 24.5 H29 Z"
        fill={rim}
        fillOpacity="0.45"
        transform="translate(1, 1.5)"
      />
      <path
        d="M31 13 L18.5 29.5 H27 L24.5 42 L37.5 24.5 H29 Z"
        fill={`url(#eb-bolt-${uid})`}
        stroke={rim}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SettingsGear3DIcon({ className = 'w-6 h-6' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sg-metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="45%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`sg-core-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Extruded 3D Gear Shadow Depth */}
      <g transform="translate(0, 2.2)" fill="#0F172A">
        <path d="M24.2 6 H31.8 L33.2 12.2 A16.5 16.5 0 0 1 37.8 14.1 L43 10.6 L48.4 16 L44.9 21.2 A16.5 16.5 0 0 1 46.8 25.8 L53 27.2 V34.8 L46.8 36.2 A16.5 16.5 0 0 1 44.9 40.8 L48.4 46 L43 51.4 L37.8 47.9 A16.5 16.5 0 0 1 33.2 49.8 L31.8 56 H24.2 L22.8 49.8 A16.5 16.5 0 0 1 18.2 47.9 L13 51.4 L7.6 46 L11.1 40.8 A16.5 16.5 0 0 1 9.2 36.2 L3 34.8 V27.2 L9.2 25.8 A16.5 16.5 0 0 1 11.1 21.2 L7.6 16 L13 10.6 L18.2 14.1 A16.5 16.5 0 0 1 22.8 12.2 Z" transform="scale(0.92) translate(2.4, 0)" />
      </g>

      {/* Main Brushed Steel Cogwheel */}
      <g transform="scale(0.92) translate(2.4, 0)">
        <path
          d="M24.2 6 H31.8 L33.2 12.2 A16.5 16.5 0 0 1 37.8 14.1 L43 10.6 L48.4 16 L44.9 21.2 A16.5 16.5 0 0 1 46.8 25.8 L53 27.2 V34.8 L46.8 36.2 A16.5 16.5 0 0 1 44.9 40.8 L48.4 46 L43 51.4 L37.8 47.9 A16.5 16.5 0 0 1 33.2 49.8 L31.8 56 H24.2 L22.8 49.8 A16.5 16.5 0 0 1 18.2 47.9 L13 51.4 L7.6 46 L11.1 40.8 A16.5 16.5 0 0 1 9.2 36.2 L3 34.8 V27.2 L9.2 25.8 A16.5 16.5 0 0 1 11.1 21.2 L7.6 16 L13 10.6 L18.2 14.1 A16.5 16.5 0 0 1 22.8 12.2 Z"
          fill={`url(#sg-metal-${uid})`}
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="31" r="10.5" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
        <circle cx="28" cy="31" r="6" fill={`url(#sg-core-${uid})`} stroke="#92400E" strokeWidth="1.6" />
      </g>
    </svg>
  );
}

export function CitySkyline3DIcon({ className = 'w-10 h-10' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`cs-tower-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="48%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`cs-left-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`cs-right-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`cs-crown-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      <ellipse cx="28" cy="50" rx="21" ry="3.2" fill="#0F172A" fillOpacity="0.32" />

      {/* Left District Building */}
      <rect x="6" y="24" width="14" height="23" rx="2.5" fill={`url(#cs-left-${uid})`} stroke="#064E3B" strokeWidth="1.5" />
      <rect x="9" y="28" width="3" height="3" rx="0.8" fill="#DCFCE7" />
      <rect x="14" y="28" width="3" height="3" rx="0.8" fill="#DCFCE7" />
      <rect x="9" y="34" width="3" height="3" rx="0.8" fill="#DCFCE7" />
      <rect x="14" y="34" width="3" height="3" rx="0.8" fill="#DCFCE7" />

      {/* Right District Building */}
      <rect x="36" y="21" width="14" height="26" rx="2.5" fill={`url(#cs-right-${uid})`} stroke="#78350F" strokeWidth="1.5" />
      <rect x="39" y="25" width="3" height="3" rx="0.8" fill="#FEF9C3" />
      <rect x="44" y="25" width="3" height="3" rx="0.8" fill="#FEF9C3" />
      <rect x="39" y="31" width="3" height="3" rx="0.8" fill="#FEF9C3" />
      <rect x="44" y="31" width="3" height="3" rx="0.8" fill="#FEF9C3" />
      <rect x="39" y="37" width="3" height="3" rx="0.8" fill="#FEF9C3" />
      <rect x="44" y="37" width="3" height="3" rx="0.8" fill="#FEF9C3" />

      {/* Center Plaza Skyscraper */}
      <rect x="19" y="13" width="18" height="34" rx="3" fill={`url(#cs-tower-${uid})`} stroke="#0F172A" strokeWidth="1.6" />
      <line x1="21.5" y1="15.5" x2="34.5" y2="15.5" stroke="#BAE6FD" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.8" />
      <rect x="22.5" y="19" width="4" height="4" rx="1" fill="#FEF08A" />
      <rect x="29.5" y="19" width="4" height="4" rx="1" fill="#FEF08A" />
      <rect x="22.5" y="26" width="4" height="4" rx="1" fill="#E0F2FE" />
      <rect x="29.5" y="26" width="4" height="4" rx="1" fill="#E0F2FE" />
      <rect x="22.5" y="33" width="4" height="4" rx="1" fill="#E0F2FE" />
      <rect x="29.5" y="33" width="4" height="4" rx="1" fill="#E0F2FE" />
      <rect x="25.5" y="40" width="5" height="7" rx="1.2" fill="#0F172A" />

      {/* Golden Crown Topper */}
      <path
        d="M21 12 L23 6 L28 9.5 L33 6 L35 12 Z"
        fill={`url(#cs-crown-${uid})`}
        stroke="#78350F"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

