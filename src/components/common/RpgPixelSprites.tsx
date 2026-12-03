import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BossId, CharacterClass, RpgTargetId } from '../../types/apice';

export type BattlefieldBiomeId =
  | 'meadow'
  | 'forest'
  | 'sunset_canyon'
  | 'autumn_grove'
  | 'crystal_cavern'
  | 'snow_peaks'
  | 'night_ruins'
  | 'volcano_ridge'
  | 'boss_citadel';

const ROUND_BIOME_CYCLE: readonly BattlefieldBiomeId[] = [
  'meadow',
  'forest',
  'sunset_canyon',
  'autumn_grove',
  'crystal_cavern',
  'snow_peaks',
  'night_ruins',
  'volcano_ridge',
];

export function getBiomeForRound(
  roundIndex: number,
  isFinalBoss: boolean
): BattlefieldBiomeId {
  if (isFinalBoss) return 'boss_citadel';
  const idx = Math.max(0, Math.floor(roundIndex)) % ROUND_BIOME_CYCLE.length;
  return ROUND_BIOME_CYCLE[idx];
}

interface BiomeTheme {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  hillBack: string;
  hillFront: string;
  horizonStrip: string;
  horizonHighlight: string;
  groundBase: string;
  groundTop: string;
  groundTile: string;
  groundDeep: string;
  pathColor: string;
  ambientGlow: string;
  borderTint: string;
  detailType:
    | 'meadow'
    | 'forest'
    | 'canyon'
    | 'autumn'
    | 'crystal'
    | 'snow'
    | 'night'
    | 'volcano'
    | 'citadel';
}

const BIOME_THEMES: Record<BattlefieldBiomeId, BiomeTheme> = {
  meadow: {
    skyTop: '#4A9DF5',
    skyMid: '#89C8FF',
    skyBottom: '#D6EEFF',
    hillBack: '#68B076',
    hillFront: '#539B62',
    horizonStrip: '#2A7234',
    horizonHighlight: '#3A9442',
    groundBase: '#48AB44',
    groundTop: '#63CD5B',
    groundTile: '#55BC4E',
    groundDeep: '#368733',
    pathColor: '#8CA752',
    ambientGlow: 'rgba(254, 240, 138, 0.14)',
    borderTint: 'border-[#255294]',
    detailType: 'meadow',
  },
  forest: {
    skyTop: '#1A4B45',
    skyMid: '#2B6E5C',
    skyBottom: '#5FA881',
    hillBack: '#1B523F',
    hillFront: '#144030',
    horizonStrip: '#0F3325',
    horizonHighlight: '#1D593F',
    groundBase: '#276B3C',
    groundTop: '#35854D',
    groundTile: '#2F7945',
    groundDeep: '#1B4E2A',
    pathColor: '#5B7042',
    ambientGlow: 'rgba(134, 239, 172, 0.16)',
    borderTint: 'border-emerald-700/80',
    detailType: 'forest',
  },
  sunset_canyon: {
    skyTop: '#7C2D12',
    skyMid: '#EA580C',
    skyBottom: '#FDE047',
    hillBack: '#B45309',
    hillFront: '#9A3412',
    horizonStrip: '#7C2D12',
    horizonHighlight: '#C2410C',
    groundBase: '#D97706',
    groundTop: '#F59E0B',
    groundTile: '#EAB308',
    groundDeep: '#92400E',
    pathColor: '#B45309',
    ambientGlow: 'rgba(251, 146, 60, 0.2)',
    borderTint: 'border-amber-600/80',
    detailType: 'canyon',
  },
  autumn_grove: {
    skyTop: '#4C1D95',
    skyMid: '#BE185D',
    skyBottom: '#FDBA74',
    hillBack: '#7C2D12',
    hillFront: '#5B21B6',
    horizonStrip: '#78350F',
    horizonHighlight: '#B45309',
    groundBase: '#65833B',
    groundTop: '#84A34C',
    groundTile: '#759344',
    groundDeep: '#4B632B',
    pathColor: '#B45309',
    ambientGlow: 'rgba(253, 186, 116, 0.16)',
    borderTint: 'border-orange-500/75',
    detailType: 'autumn',
  },
  crystal_cavern: {
    skyTop: '#0B0F29',
    skyMid: '#1E1B4B',
    skyBottom: '#312E81',
    hillBack: '#1E293B',
    hillFront: '#0F172A',
    horizonStrip: '#1E1B4B',
    horizonHighlight: '#3730A3',
    groundBase: '#1E293B',
    groundTop: '#334155',
    groundTile: '#273549',
    groundDeep: '#0F172A',
    pathColor: '#3B4A66',
    ambientGlow: 'rgba(56, 189, 248, 0.2)',
    borderTint: 'border-cyan-500/70',
    detailType: 'crystal',
  },
  snow_peaks: {
    skyTop: '#1E3A8A',
    skyMid: '#60A5FA',
    skyBottom: '#E0F2FE',
    hillBack: '#94A3B8',
    hillFront: '#64748B',
    horizonStrip: '#334155',
    horizonHighlight: '#475569',
    groundBase: '#CFE6F7',
    groundTop: '#F0F9FF',
    groundTile: '#DCEEFB',
    groundDeep: '#93C5FD',
    pathColor: '#94B8D8',
    ambientGlow: 'rgba(186, 230, 253, 0.2)',
    borderTint: 'border-sky-400/80',
    detailType: 'snow',
  },
  night_ruins: {
    skyTop: '#060B1E',
    skyMid: '#0F172A',
    skyBottom: '#1E293B',
    hillBack: '#162033',
    hillFront: '#0D1526',
    horizonStrip: '#1B2D2A',
    horizonHighlight: '#27403B',
    groundBase: '#27383B',
    groundTop: '#364E52',
    groundTile: '#2F4347',
    groundDeep: '#1A2629',
    pathColor: '#475569',
    ambientGlow: 'rgba(147, 197, 253, 0.14)',
    borderTint: 'border-indigo-500/75',
    detailType: 'night',
  },
  volcano_ridge: {
    skyTop: '#1F060B',
    skyMid: '#7F1D1D',
    skyBottom: '#EA580C',
    hillBack: '#450A0A',
    hillFront: '#2A0808',
    horizonStrip: '#451A03',
    horizonHighlight: '#9A3412',
    groundBase: '#292524',
    groundTop: '#44403C',
    groundTile: '#36322E',
    groundDeep: '#1C1917',
    pathColor: '#7C2D12',
    ambientGlow: 'rgba(239, 68, 68, 0.22)',
    borderTint: 'border-red-600/80',
    detailType: 'volcano',
  },
  boss_citadel: {
    skyTop: '#120524',
    skyMid: '#3B0764',
    skyBottom: '#9F1239',
    hillBack: '#2E1065',
    hillFront: '#1E1B4B',
    horizonStrip: '#18181B',
    horizonHighlight: '#4C1D95',
    groundBase: '#1F1A2E',
    groundTop: '#312A4A',
    groundTile: '#28213D',
    groundDeep: '#110D1C',
    pathColor: '#581C87',
    ambientGlow: 'rgba(232, 121, 249, 0.22)',
    borderTint: 'border-purple-500/85',
    detailType: 'citadel',
  },
};

export const BattlefieldPixelScene: React.FC<{
  biome?: BattlefieldBiomeId;
  children: React.ReactNode;
  className?: string;
}> = ({ biome = 'meadow', children, className = '' }) => {
  const theme = BIOME_THEMES[biome] ?? BIOME_THEMES.meadow;
  const gradId = `rpgSky-${biome}`;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border-2 ${theme.borderTint} bg-[#091326] shadow-[inset_0_0_24px_rgba(0,0,0,0.35)] ${className}`}
    >
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full pixelated"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyTop} />
            <stop offset="55%" stopColor={theme.skyMid} />
            <stop offset="100%" stopColor={theme.skyBottom} />
          </linearGradient>
        </defs>

        <rect width="320" height="180" fill={`url(#${gradId})`} />

        {theme.detailType === 'meadow' && (
          <g opacity="0.35">
            <rect x="40" y="45" width="24" height="24" fill="#FFFFFF" rx="4" />
            <rect x="180" y="30" width="36" height="18" fill="#FFFFFF" rx="4" />
          </g>
        )}

        <path
          d="M0,90 Q80,75 160,88 T320,85 L320,115 L0,115 Z"
          fill={theme.hillBack}
        />
        <path
          d="M0,105 Q110,95 220,108 T320,102 L320,135 L0,135 Z"
          fill={theme.hillFront}
        />
        <rect x="0" y="132" width="320" height="48" fill={theme.groundBase} />
        <rect x="0" y="132" width="320" height="8" fill={theme.groundTop} />
        <path d="M0,132 L320,132" stroke={theme.horizonHighlight} strokeWidth="2" />
      </svg>

      <div className="absolute inset-0 z-10">{children}</div>
    </div>
  );
};

export const PixelBossSprite: React.FC<{
  bossId: BossId;
  bossName: string;
  isHit: boolean;
  defeated: boolean;
  facing?: 'left' | 'right';
  sizeClass?: string;
}> = ({
  bossId,
  bossName,
  isHit,
  defeated,
  facing = 'left',
  sizeClass = 'w-14 h-14 sm:w-20 sm:h-20',
}) => {
  const renderMonsterPixels = () => {
    switch (bossId) {
      case 'distracao':
        return (
          <g>
            <rect x="3" y="7" width="2" height="2" fill="#38BDF8" />
            <rect x="25" y="6" width="2" height="2" fill="#E879F9" />
            <rect x="2" y="19" width="2" height="2" fill="#FACC15" />
            <rect x="8" y="4" width="14" height="2" fill="#140E26" />
            <rect x="6" y="6" width="18" height="16" fill="#140E26" />
            <rect x="8" y="22" width="14" height="3" fill="#140E26" />
            <rect x="8" y="6" width="14" height="16" fill="#5B21B6" />
            <rect x="9" y="7" width="11" height="13" fill="#7C3AED" />
            <rect x="11" y="8" width="7" height="5" fill="#A78BFA" />
            <rect x="10" y="10" width="3" height="3" fill="#FFFFFF" />
            <rect x="12" y="11" width="1" height="2" fill="#06B6D4" />
            <rect x="16" y="9" width="4" height="4" fill="#FFFFFF" />
            <rect x="18" y="10" width="2" height="2" fill="#F43F5E" />
            <rect x="13" y="15" width="4" height="3" fill="#FFFFFF" />
            <rect x="15" y="16" width="2" height="2" fill="#FACC15" />
            <rect x="11" y="19" width="8" height="2" fill="#18122B" />
          </g>
        );
      case 'procrastinacao':
        return (
          <g>
            <rect x="6" y="5" width="16" height="18" fill="#18151E" />
            <rect x="7" y="6" width="14" height="14" fill="#334155" />
            <rect x="8" y="7" width="11" height="11" fill="#475569" />
            <rect x="11" y="9" width="6" height="2" fill="#F59E0B" />
            <rect x="12" y="11" width="4" height="2" fill="#FDE047" />
          </g>
        );
      case 'caos_financeiro':
        return (
          <g>
            <rect x="5" y="6" width="19" height="18" fill="#2A0810" />
            <rect x="6" y="7" width="17" height="15" fill="#9F1239" />
            <rect x="8" y="8" width="13" height="11" fill="#E11D48" />
            <rect x="13" y="14" width="9" height="7" fill="#FBBF24" />
          </g>
        );
      case 'caos_final':
        return (
          <g>
            <rect x="4" y="5" width="22" height="19" fill="#0F0720" />
            <rect x="6" y="6" width="18" height="17" fill="#2E1065" />
            <rect x="8" y="8" width="14" height="12" fill="#5B21B6" />
          </g>
        );
      case 'preguica':
      default:
        return (
          <g>
            <rect x="6" y="5" width="16" height="3" fill="#1B1528" />
            <rect x="4" y="8" width="20" height="15" fill="#1B1528" />
            <rect x="7" y="11" width="14" height="11" fill="#7C709C" />
          </g>
        );
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative transition-all duration-100 ${
          defeated ? 'grayscale opacity-65' : ''
        }`}
        style={
          isHit
            ? {
                filter:
                  'brightness(1.4) sepia(1) hue-rotate(-50deg) saturate(6) drop-shadow(0 0 10px rgba(255,40,65,0.95))',
              }
            : {
                filter:
                  'drop-shadow(0 3px 0 rgba(0,0,0,0.48)) drop-shadow(0 0 8px rgba(244,63,94,0.25))',
              }
        }
      >
        <svg
          viewBox="0 0 28 28"
          shapeRendering="crispEdges"
          role="img"
          aria-label={bossName}
          className={`${sizeClass} pixelated ${
            facing === 'left' ? '-scale-x-100' : ''
          }`}
        >
          {renderMonsterPixels()}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="-mt-1.5 w-12 sm:w-16 h-2 rounded-full bg-black/55 blur-[1.5px]"
      />
    </div>
  );
};

const MINION_PALETTES = [
  { primary: '#64748B', secondary: '#94A3B8', highlight: '#CBD5E1', eye: '#FDE047' },
  { primary: '#0284C7', secondary: '#38BDF8', highlight: '#BAE6FD', eye: '#FDE047' },
  { primary: '#16A34A', secondary: '#4ADE80', highlight: '#BBF7D0', eye: '#FACC15' },
  { primary: '#CA8A04', secondary: '#FACC15', highlight: '#FEF08A', eye: '#EF4444' },
];

export const PixelMinionSprite: React.FC<{
  variant?: 1 | 2;
  typeIndex?: number;
  label?: string;
  isHit: boolean;
  defeated: boolean;
}> = ({ typeIndex = 0, label, isHit, defeated }) => {
  const palette = MINION_PALETTES[typeIndex % MINION_PALETTES.length];

  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative transition-all duration-100 ${
          defeated ? 'grayscale opacity-45' : ''
        }`}
        style={
          isHit
            ? {
                filter:
                  'brightness(1.4) sepia(1) hue-rotate(-50deg) saturate(6) drop-shadow(0 0 7px rgba(255,40,65,0.95))',
              }
            : { filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.45))' }
        }
      >
        <svg
          viewBox="0 0 18 18"
          shapeRendering="crispEdges"
          role="img"
          aria-label={label ?? `Inimigo`}
          className="w-8 h-8 sm:w-9 sm:h-9 pixelated -scale-x-100"
        >
          <g>
            <rect x="4" y="3" width="10" height="11" fill="#140E26" />
            <rect x="5" y="4" width="8" height="9" fill={palette.primary} />
            <rect x="3" y="7" width="12" height="4" fill={palette.secondary} />
            <rect x="8" y="7" width="2" height="2" fill="#FFFFFF" />
            <rect x="9" y="7" width="1" height="2" fill={palette.eye} />
          </g>
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="-mt-1 w-7 sm:w-8 h-1.5 rounded-full bg-black/50 blur-[1px]"
      />
    </div>
  );
};

export const PixelHeroSprite: React.FC<{
  avatarUrl?: string;
  userName: string;
  characterClass: CharacterClass;
  isAttacking: boolean;
  isRunning?: boolean;
  facing?: 'left' | 'right';
}> = ({
  userName,
  isAttacking,
  isRunning = false,
  facing = 'right',
}) => {
  return (
    <div className="relative flex flex-col items-center">
      {isRunning && (
        <motion.div
          animate={{ opacity: [0.2, 0.9, 0.2], x: [-6, -14, -20] }}
          transition={{ duration: 0.28, repeat: Infinity }}
          className="pointer-events-none absolute bottom-1.5 -left-2 flex gap-0.5"
          aria-hidden="true"
        >
          <span className="w-2 h-2 rounded-full bg-white/75" />
          <span className="w-1.5 h-1.5 rounded-full bg-white/55 mt-0.5" />
        </motion.div>
      )}

      <div
        className="relative"
        style={{
          filter:
            'drop-shadow(0 3px 0 rgba(0,0,0,0.48)) drop-shadow(0 0 6px rgba(96,165,250,0.22))',
        }}
      >
        <svg
          viewBox="0 0 24 24"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`Sprite pixel art de ${userName}`}
          className={`w-14 h-14 sm:w-20 sm:h-20 pixelated overflow-visible ${
            facing === 'right' ? '-scale-x-100' : ''
          }`}
        >
          {/* ATLETA VISUAL: Camiseta preta sem estampa, short preto, tênis branco, luvas de boxe vermelhas, cabelo curto */}
          {/* Cabelo curto */}
          <rect x="8" y="2" width="8" height="3" fill="#1E1B4B" />
          {/* Rosto */}
          <rect x="7" y="5" width="10" height="5" fill="#F4C7A1" />
          <rect x="9" y="6" width="1" height="2" fill="#111827" />
          <rect x="13" y="6" width="1" height="2" fill="#111827" />
          {/* Camiseta preta sem estampa */}
          <rect x="7" y="10" width="10" height="6" fill="#18181B" />
          {/* Luvas de boxe vermelhas */}
          <motion.g
            animate={
              isAttacking
                ? { x: [0, 8, 2, 0], rotate: [0, -15, 0] }
                : { x: 0, rotate: 0 }
            }
            transition={{ duration: 0.28 }}
          >
            <rect x="4" y="11" width="4" height="4" fill="#DC2626" />
            <rect x="16" y="11" width="4" height="4" fill="#DC2626" />
          </motion.g>
          {/* Short preto */}
          <rect x="8" y="16" width="8" height="3" fill="#09090B" />
          {/* Tênis branco */}
          <rect x="8" y="19" width="3" height="2" fill="#FFFFFF" />
          <rect x="13" y="19" width="3" height="2" fill="#FFFFFF" />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="-mt-1.5 w-14 sm:w-16 h-2.5 rounded-full bg-black/55 blur-[1.5px]"
      />
    </div>
  );
};

function getTargetAnchor(targetId: RpgTargetId): { leftPct: number; topPct: number } {
  switch (targetId) {
    case 'minion2':
      return { leftPct: 83, topPct: 31 };
    case 'minion3':
      return { leftPct: 83, topPct: 73 };
    case 'boss':
      return { leftPct: 79, topPct: 52 };
    case 'minion1':
    default:
      return { leftPct: 68, topPct: 52 };
  }
}

const COIN_RAIN_DROPS = [
  { dx: -22, delay: 0.0, size: 11 },
  { dx: 12, delay: 0.04, size: 12 },
  { dx: -8, delay: 0.08, size: 10 },
  { dx: 24, delay: 0.11, size: 11 },
  { dx: -16, delay: 0.14, size: 12 },
  { dx: 4, delay: 0.17, size: 11 },
  { dx: 18, delay: 0.21, size: 10 },
  { dx: -26, delay: 0.24, size: 11 },
  { dx: 8, delay: 0.27, size: 12 },
  { dx: -4, delay: 0.3, size: 11 },
] as const;

export const ClassAttackEffectOverlay: React.FC<{
  attackId: string;
  characterClass: CharacterClass;
  targetId: RpgTargetId;
  skillName?: string;
}> = ({ attackId, targetId, skillName }) => {
  const { leftPct, topPct } = getTargetAnchor(targetId);

  return (
    <div
      key={`fx-${attackId}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 0.95 }}
        animate={{ scaleX: [0, 1, 0.2], opacity: [0.95, 1, 0] }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
        style={{
          left: '22%',
          top: `${topPct}%`,
          width: `${Math.max(30, leftPct - 24)}%`,
          transformOrigin: 'left center',
        }}
        className="absolute -translate-y-1/2 h-2 rounded-full bg-gradient-to-r from-cyan-400 via-yellow-300 to-white shadow-[0_0_16px_rgba(34,211,238,0.95)]"
      />

      <motion.div
        initial={{ scale: 0.45, opacity: 0 }}
        animate={{ scale: [0.5, 1.25, 1], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 0.56, ease: 'easeOut' }}
        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
      >
        <svg
          viewBox="0 0 48 48"
          shapeRendering="crispEdges"
          className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_0_10px_rgba(250,204,21,0.95)]"
        >
          <polygon points="27,2 17,19 24,19 16,35 32,16 25,16" fill="#FDE047" />
          <polygon points="26,5 19,18 25,18 19,31 29,17 24,17" fill="#FFFFFF" />
          <circle
            cx="24"
            cy="24"
            r="14"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        </svg>
        {skillName && (
          <span className="font-pixel text-[10px] text-[#FFE135] pixel-outline-thick whitespace-nowrap mt-1">
            {skillName}
          </span>
        )}
      </motion.div>
    </div>
  );
};
