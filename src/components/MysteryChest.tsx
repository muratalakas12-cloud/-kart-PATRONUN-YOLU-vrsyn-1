import { motion } from 'motion/react';
import { StorageUnitTier } from '../types/game';

interface MysteryChestProps {
  tier: StorageUnitTier;
  isOpen?: boolean;
  isShaking?: boolean;
  isSelected?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'lg';
  index?: number;
  onClick?: () => void;
}

const CHEST_PALETTES: Record<
  StorageUnitTier,
  {
    woodTop: string;
    woodMid: string;
    woodBot: string;
    woodDark: string;
    trimLight: string;
    trimMid: string;
    trimDark: string;
    glowColor: string;
    emblem: 'clover' | 'star' | 'crown';
  }
> = {
  small: {
    woodTop: '#2DD4BF',
    woodMid: '#0F766E',
    woodBot: '#115E59',
    woodDark: '#042F2E',
    trimLight: '#E2E8F0',
    trimMid: '#94A3B8',
    trimDark: '#475569',
    glowColor: 'rgba(45, 212, 191, 0.55)',
    emblem: 'clover',
  },
  medium: {
    woodTop: '#60A5FA',
    woodMid: '#1D4ED8',
    woodBot: '#1E3A8A',
    woodDark: '#172554',
    trimLight: '#FEF08A',
    trimMid: '#F59E0B',
    trimDark: '#92400E',
    glowColor: 'rgba(59, 130, 246, 0.6)',
    emblem: 'star',
  },
  vip: {
    woodTop: '#F87171',
    woodMid: '#B91C1C',
    woodBot: '#7F1D1D',
    woodDark: '#450A0A',
    trimLight: '#FEF9C3',
    trimMid: '#FACC15',
    trimDark: '#B45309',
    glowColor: 'rgba(250, 204, 21, 0.72)',
    emblem: 'crown',
  },
};

const SPARK_OFFSETS = [
  { x: -64, y: -56 },
  { x: 64, y: -52 },
  { x: -82, y: -12 },
  { x: 82, y: -10 },
  { x: -32, y: -78 },
  { x: 34, y: -76 },
  { x: 0, y: -88 },
];

export function MysteryChest({
  tier,
  isOpen = false,
  isShaking = false,
  isSelected = false,
  disabled = false,
  size = 'lg',
  index = 0,
  onClick,
}: MysteryChestProps) {
  const palette = CHEST_PALETTES[tier];
  const gradWood = `chest-wood-${tier}-${size}-${index}`;
  const gradTrim = `chest-trim-${tier}-${size}-${index}`;
  const gradGlow = `chest-glow-${tier}-${size}-${index}`;

  const content = (
    <motion.div
      animate={
        isOpen
          ? { y: 4, scale: 1.02, rotate: 0 }
          : isShaking
          ? {
              y: [0, -5, 0],
              rotate: [0, -2.5, 2.5, -1.5, 1.5, 0],
              scale: [1, 1.03, 1],
            }
          : {
              y: [0, -5, 0],
              rotate: 0,
              scale: isSelected ? 1.06 : 1,
            }
      }
      whileHover={!disabled && onClick && !isOpen ? { y: -10, scale: 1.07 } : undefined}
      whileTap={!disabled && onClick && !isOpen ? { scale: 0.95 } : undefined}
      transition={
        isShaking
          ? { duration: 0.45, ease: 'easeInOut' }
          : isOpen
          ? { type: 'spring', stiffness: 320, damping: 20 }
          : {
              y: {
                type: 'tween',
                repeat: Infinity,
                repeatType: 'mirror',
                duration: 2.3 + index * 0.25,
                ease: 'easeInOut',
              },
              scale: { type: 'spring', stiffness: 340, damping: 22 },
            }
      }
      className="relative w-full aspect-[4/3] flex items-center justify-center select-none"
      style={{
        filter: isSelected || isOpen
          ? `drop-shadow(0 0 22px ${palette.glowColor})`
          : `drop-shadow(0 12px 14px rgba(7, 18, 36, 0.55))`,
      }}
    >
      {/* Opening Burst Sparks */}
      {isOpen && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
          {SPARK_OFFSETS.map((sp, sIdx) => (
            <motion.span
              key={sIdx}
              initial={{ opacity: 1, scale: 0.4, x: 0, y: 0 }}
              animate={{ opacity: 0, scale: 1.35, x: sp.x, y: sp.y }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-3 h-3 rounded-full bg-amber-300 shadow-[0_0_8px_#FDE047]"
            />
          ))}
        </div>
      )}

      <svg viewBox="0 0 280 215" className="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={gradWood} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.woodTop} />
            <stop offset="48%" stopColor={palette.woodMid} />
            <stop offset="100%" stopColor={palette.woodBot} />
          </linearGradient>
          <linearGradient id={gradTrim} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.trimLight} />
            <stop offset="55%" stopColor={palette.trimMid} />
            <stop offset="100%" stopColor={palette.trimDark} />
          </linearGradient>
          <radialGradient id={gradGlow} cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#FACC15" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Golden Inner Treasure Glow When Open */}
        {isOpen && (
          <motion.ellipse
            cx="140"
            cy="95"
            rx="108"
            ry="52"
            fill={`url(#${gradGlow})`}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1.05 }}
            transition={{ duration: 0.35 }}
            style={{ transformOrigin: '140px 95px' }}
          />
        )}

        {/* CHEST LID (Hinges Up & Back When Open) */}
        <motion.g
          animate={
            isOpen
              ? { y: -32, scaleY: 0.68, rotate: -4 }
              : { y: 0, scaleY: 1, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          style={{ transformOrigin: '140px 88px' }}
        >
          {/* Domed Lid Main Body */}
          <path
            d="M32 94 C32 42 74 28 140 28 C206 28 248 42 248 94 Z"
            fill={`url(#${gradWood})`}
            stroke={palette.woodDark}
            strokeWidth="4"
          />

          {/* Horizontal Plank Seam */}
          <path
            d="M42 64 Q140 54 238 64"
            fill="none"
            stroke={palette.woodDark}
            strokeOpacity="0.45"
            strokeWidth="2.5"
          />

          {/* Glossy Highlight on Lid */}
          <path
            d="M54 56 Q140 38 226 56"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.32"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Lid Metal Straps (Left, Right & Center) */}
          <path
            d="M66 36 C64 56 64 74 64 94 L82 94 C82 74 82 54 84 33 Z"
            fill={`url(#${gradTrim})`}
            stroke={palette.trimDark}
            strokeWidth="2"
          />
          <path
            d="M196 33 C198 54 198 74 198 94 L216 94 C216 74 216 56 214 36 Z"
            fill={`url(#${gradTrim})`}
            stroke={palette.trimDark}
            strokeWidth="2"
          />
          <path
            d="M128 28 L152 28 L152 94 L128 94 Z"
            fill={`url(#${gradTrim})`}
            stroke={palette.trimDark}
            strokeWidth="2"
          />

          {/* Lid Bottom Rim Trim */}
          <rect
            x="24"
            y="84"
            width="232"
            height="16"
            rx="6"
            fill={`url(#${gradTrim})`}
            stroke={palette.trimDark}
            strokeWidth="3"
          />
        </motion.g>

        {/* CHEST DARK INTERIOR CAVITY WHEN OPEN */}
        {isOpen && (
          <path
            d="M36 96 L244 96 L236 116 L44 116 Z"
            fill="#1E1004"
            stroke={palette.trimDark}
            strokeWidth="2.5"
          />
        )}

        {/* CHEST LOWER BASE */}
        <path
          d="M30 98 L250 98 L242 182 C240 190 232 196 222 196 L58 196 C48 196 40 190 38 182 Z"
          fill={`url(#${gradWood})`}
          stroke={palette.woodDark}
          strokeWidth="4"
        />

        {/* Lower Plank Lines */}
        <line
          x1="36"
          y1="132"
          x2="244"
          y2="132"
          stroke={palette.woodDark}
          strokeOpacity="0.4"
          strokeWidth="2.5"
        />
        <line
          x1="38"
          y1="162"
          x2="242"
          y2="162"
          stroke={palette.woodDark}
          strokeOpacity="0.4"
          strokeWidth="2.5"
        />

        {/* Base Vertical Metal Straps */}
        <path
          d="M64 98 L82 98 L82 196 L66 196 Z"
          fill={`url(#${gradTrim})`}
          stroke={palette.trimDark}
          strokeWidth="2"
        />
        <path
          d="M198 98 L216 98 L214 196 L198 196 Z"
          fill={`url(#${gradTrim})`}
          stroke={palette.trimDark}
          strokeWidth="2"
        />

        {/* Base Bottom Trim */}
        <rect
          x="36"
          y="182"
          width="208"
          height="14"
          rx="6"
          fill={`url(#${gradTrim})`}
          stroke={palette.trimDark}
          strokeWidth="2.5"
        />

        {/* Rivet Dots */}
        {[73, 207].map((rx) => (
          <g key={rx} fill={palette.trimLight} stroke={palette.trimDark} strokeWidth="1.2">
            <circle cx={rx} cy="116" r="3" />
            <circle cx={rx} cy="148" r="3" />
            <circle cx={rx} cy="174" r="3" />
          </g>
        ))}

        {/* CENTER LOCK PLATE / EMBLEM */}
        <g transform="translate(140, 118)">
          <path
            d="M-24 -22 L24 -22 L24 10 C24 22 0 32 0 32 C0 32 -24 22 -24 10 Z"
            fill={`url(#${gradTrim})`}
            stroke={palette.trimDark}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle
            cx="0"
            cy="2"
            r="16"
            fill={palette.woodDark}
            stroke={palette.trimLight}
            strokeWidth="1.8"
          />

          {isOpen ? (
            <path
              d="M-7 2 L-2 7 L8 -4"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : palette.emblem === 'crown' ? (
            <path
              d="M-9 7 L-11 -4 L-4 1 L0 -7 L4 1 L11 -4 L9 7 Z"
              fill="#FEF08A"
              stroke="#B45309"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          ) : palette.emblem === 'star' ? (
            <path
              d="M0 -9 L3 -2 L10 -1 L5 4 L6 11 L0 7 L-6 11 L-5 4 L-10 -1 L-3 -2 Z"
              fill="#FDE047"
              stroke="#92400E"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          ) : (
            <g>
              <circle cx="0" cy="-2" r="4" fill="#A7F3D0" />
              <path d="M-2.5 1 L2.5 1 L4 9 L-4 9 Z" fill="#A7F3D0" />
            </g>
          )}
        </g>
      </svg>
    </motion.div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`w-full focus-visible:outline-2 focus-visible:outline-amber-300 focus-visible:outline-offset-2 ${
          disabled ? 'cursor-default opacity-60' : 'cursor-pointer'
        }`}
      >
        {content}
      </button>
    );
  }

  return content;
}
