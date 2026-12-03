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

/**
 * 2D RPG Maker VX Ace Side-View Pixel-Art Battlefield Backdrop with Dynamic Biomes & Lighting
 */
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
      {/* Crisp Pixel-Art Sky, Lighting, Horizon, Trees/Landmarks & Ground */}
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

        {/* Sky */}
        <rect x="0" y="0" width="320" height="84" fill={`url(#${gradId})`} />

        {/* Sky Celestial / Light Source per Biome */}
        {(theme.detailType === 'meadow' ||
          theme.detailType === 'autumn' ||
          theme.detailType === 'canyon') && (
          <g>
            <rect
              x={theme.detailType === 'canyon' ? '146' : '256'}
              y={theme.detailType === 'canyon' ? '26' : '12'}
              width="20"
              height="20"
              fill={theme.detailType === 'canyon' ? '#FDBA74' : '#FEF08A'}
              opacity="0.35"
            />
            <rect
              x={theme.detailType === 'canyon' ? '150' : '260'}
              y={theme.detailType === 'canyon' ? '30' : '16'}
              width="12"
              height="12"
              fill={theme.detailType === 'canyon' ? '#FDE047' : '#FFFBEB'}
            />
          </g>
        )}

        {(theme.detailType === 'night' || theme.detailType === 'citadel') && (
          <g>
            {/* Stars */}
            <rect x="24" y="12" width="2" height="2" fill="#E0F2FE" />
            <rect x="64" y="22" width="2" height="2" fill="#BAE6FD" />
            <rect x="112" y="9" width="2" height="2" fill="#FFFFFF" />
            <rect x="168" y="18" width="2" height="2" fill="#E0F2FE" />
            <rect x="210" y="10" width="2" height="2" fill="#FFFFFF" />
            <rect x="292" y="16" width="2" height="2" fill="#BAE6FD" />
            {/* Pixel Moon */}
            <rect
              x="256"
              y="10"
              width="16"
              height="16"
              fill={theme.detailType === 'citadel' ? '#FCA5A5' : '#FEF9C3'}
              opacity="0.28"
            />
            <rect
              x="260"
              y="13"
              width="10"
              height="10"
              fill={theme.detailType === 'citadel' ? '#FECACA' : '#FEFCE8'}
            />
          </g>
        )}

        {/* Pixel Clouds (for outdoor daytime/snow/sunset biomes) */}
        {(theme.detailType === 'meadow' ||
          theme.detailType === 'snow' ||
          theme.detailType === 'canyon' ||
          theme.detailType === 'autumn') && (
          <g
            fill={theme.detailType === 'canyon' ? '#FED7AA' : '#FFFFFF'}
            opacity="0.85"
          >
            <rect x="26" y="14" width="24" height="5" />
            <rect x="20" y="18" width="36" height="5" />
            <rect x="32" y="10" width="12" height="4" />

            <rect x="138" y="11" width="26" height="5" />
            <rect x="132" y="15" width="38" height="5" />
            <rect x="145" y="8" width="12" height="3" />
          </g>
        )}

        {/* Distant Hills / Peaks */}
        <g fill={theme.hillBack}>
          <rect x="0" y="52" width="58" height="24" />
          <rect x="12" y="45" width="34" height="7" />
          <rect x="64" y="48" width="76" height="28" />
          <rect x="82" y="40" width="40" height="8" />
          <rect x="150" y="52" width="84" height="24" />
          <rect x="172" y="44" width="40" height="8" />
          <rect x="240" y="47" width="80" height="29" />
          <rect x="260" y="39" width="42" height="8" />
        </g>

        {/* Snow caps on Snow Peaks */}
        {theme.detailType === 'snow' && (
          <g fill="#F8FAFC">
            <rect x="12" y="45" width="34" height="5" />
            <rect x="82" y="40" width="40" height="6" />
            <rect x="172" y="44" width="40" height="5" />
            <rect x="260" y="39" width="42" height="6" />
          </g>
        )}

        {/* Glowing Volcano Crater on Volcano Ridge */}
        {theme.detailType === 'volcano' && (
          <g>
            <rect x="82" y="40" width="40" height="3" fill="#FB923C" />
            <rect x="92" y="38" width="20" height="3" fill="#FACC15" />
            <rect x="260" y="39" width="42" height="3" fill="#EF4444" />
          </g>
        )}

        {/* Midground Landmarks per Biome */}
        {(theme.detailType === 'meadow' ||
          theme.detailType === 'forest' ||
          theme.detailType === 'snow' ||
          theme.detailType === 'autumn') && (
          <g>
            {/* Left Pine */}
            <rect x="14" y="54" width="4" height="16" fill="#5D3A1A" />
            <rect
              x="6"
              y="46"
              width="20"
              height="8"
              fill={
                theme.detailType === 'autumn'
                  ? '#9A3412'
                  : theme.detailType === 'snow'
                  ? '#334155'
                  : '#1F5F31'
              }
            />
            <rect
              x="8"
              y="38"
              width="16"
              height="8"
              fill={
                theme.detailType === 'autumn'
                  ? '#C2410C'
                  : theme.detailType === 'snow'
                  ? '#475569'
                  : '#2A7A3E'
              }
            />
            <rect
              x="11"
              y="31"
              width="10"
              height="7"
              fill={
                theme.detailType === 'autumn'
                  ? '#EA580C'
                  : theme.detailType === 'snow'
                  ? '#E2E8F0'
                  : '#3B9B4E'
              }
            />

            {/* Center Oak */}
            <rect x="92" y="55" width="6" height="15" fill="#633D1B" />
            <rect
              x="80"
              y="39"
              width="30"
              height="16"
              fill={
                theme.detailType === 'autumn'
                  ? '#B45309'
                  : theme.detailType === 'snow'
                  ? '#475569'
                  : '#226835'
              }
            />
            <rect
              x="84"
              y="33"
              width="22"
              height="8"
              fill={
                theme.detailType === 'autumn'
                  ? '#F59E0B'
                  : theme.detailType === 'snow'
                  ? '#CBD5E1'
                  : '#2E8643'
              }
            />
            <rect
              x="88"
              y="29"
              width="14"
              height="5"
              fill={
                theme.detailType === 'autumn'
                  ? '#FACC15'
                  : theme.detailType === 'snow'
                  ? '#FFFFFF'
                  : '#46A656'
              }
            />

            {/* Right Pine */}
            <rect x="276" y="54" width="5" height="16" fill="#5D3A1A" />
            <rect
              x="266"
              y="45"
              width="24"
              height="9"
              fill={
                theme.detailType === 'autumn'
                  ? '#9A3412'
                  : theme.detailType === 'snow'
                  ? '#334155'
                  : '#1F5F31'
              }
            />
            <rect
              x="269"
              y="37"
              width="18"
              height="8"
              fill={
                theme.detailType === 'autumn'
                  ? '#EA580C'
                  : theme.detailType === 'snow'
                  ? '#CBD5E1'
                  : '#2A7A3E'
              }
            />
            <rect
              x="273"
              y="31"
              width="10"
              height="6"
              fill={
                theme.detailType === 'autumn'
                  ? '#FACC15'
                  : theme.detailType === 'snow'
                  ? '#FFFFFF'
                  : '#3B9B4E'
              }
            />
          </g>
        )}

        {/* Crystal Cavern Stalactites & Crystals */}
        {theme.detailType === 'crystal' && (
          <g>
            <rect x="18" y="0" width="8" height="22" fill="#1E293B" />
            <rect x="20" y="22" width="4" height="8" fill="#38BDF8" />
            <rect x="104" y="0" width="10" height="18" fill="#1E293B" />
            <rect x="106" y="18" width="6" height="8" fill="#A855F7" />
            <rect x="230" y="0" width="8" height="24" fill="#1E293B" />
            <rect x="232" y="24" width="4" height="9" fill="#22D3EE" />
            {/* Ground Crystal Clusters */}
            <rect x="12" y="56" width="5" height="14" fill="#0EA5E9" />
            <rect x="17" y="60" width="4" height="10" fill="#38BDF8" />
            <rect x="282" y="54" width="6" height="16" fill="#9333EA" />
            <rect x="288" y="59" width="4" height="11" fill="#C084FC" />
          </g>
        )}

        {/* Night Ruins & Boss Citadel Pillars / Torches */}
        {(theme.detailType === 'night' || theme.detailType === 'citadel') && (
          <g>
            <rect x="16" y="34" width="10" height="36" fill="#334155" />
            <rect x="14" y="30" width="14" height="4" fill="#475569" />
            <rect x="19" y="25" width="4" height="5" fill="#F97316" />
            <rect x="20" y="23" width="2" height="3" fill="#FEF08A" />

            <rect x="146" y="42" width="10" height="28" fill="#1E293B" />
            <rect x="168" y="38" width="10" height="32" fill="#1E293B" />

            <rect x="292" y="32" width="10" height="38" fill="#334155" />
            <rect x="290" y="28" width="14" height="4" fill="#475569" />
            <rect x="295" y="23" width="4" height="5" fill="#F97316" />
            <rect x="296" y="21" width="2" height="3" fill="#FEF08A" />
          </g>
        )}

        {/* Horizon Strip */}
        <rect x="0" y="66" width="320" height="8" fill={theme.horizonStrip} />
        <rect x="0" y="68" width="320" height="6" fill={theme.horizonHighlight} />

        {/* Battle Meadow / Arena Ground */}
        <rect x="0" y="72" width="320" height="108" fill={theme.groundBase} />
        <rect x="0" y="72" width="320" height="5" fill={theme.groundTop} />
        <rect x="0" y="158" width="320" height="22" fill={theme.groundDeep} />

        {/* Pixelated Tile Checker */}
        <g fill={theme.groundTile} opacity="0.8">
          <rect x="0" y="84" width="32" height="10" />
          <rect x="64" y="84" width="32" height="10" />
          <rect x="128" y="84" width="32" height="10" />
          <rect x="192" y="84" width="32" height="10" />
          <rect x="256" y="84" width="32" height="10" />

          <rect x="32" y="106" width="32" height="10" />
          <rect x="96" y="106" width="32" height="10" />
          <rect x="160" y="106" width="32" height="10" />
          <rect x="224" y="106" width="32" height="10" />
          <rect x="288" y="106" width="32" height="10" />

          <rect x="0" y="132" width="32" height="10" />
          <rect x="64" y="132" width="32" height="10" />
          <rect x="128" y="132" width="32" height="10" />
          <rect x="192" y="132" width="32" height="10" />
          <rect x="256" y="132" width="32" height="10" />
        </g>

        {/* Battle Arena Trampled Path */}
        <g fill={theme.pathColor} opacity="0.52">
          <rect x="28" y="114" width="264" height="22" />
          <rect x="44" y="108" width="232" height="6" />
          <rect x="52" y="136" width="216" height="6" />
        </g>

        {/* Subtle Ground Details / Wildflowers / Embers / Snowflakes */}
        {theme.detailType === 'volcano' || theme.detailType === 'citadel' ? (
          <g fill="#FB923C" opacity="0.75">
            <rect x="32" y="90" width="2" height="2" />
            <rect x="116" y="140" width="2" height="2" />
            <rect x="208" y="86" width="2" height="2" />
            <rect x="272" y="148" width="2" height="2" />
          </g>
        ) : theme.detailType === 'snow' ? (
          <g fill="#FFFFFF" opacity="0.85">
            <rect x="42" y="34" width="2" height="2" />
            <rect x="112" y="48" width="2" height="2" />
            <rect x="184" y="28" width="2" height="2" />
            <rect x="242" y="54" width="2" height="2" />
          </g>
        ) : (
          <g>
            <rect x="28" y="144" width="3" height="3" fill="#FFE066" />
            <rect x="116" y="88" width="3" height="3" fill="#FFFFFF" />
            <rect x="188" y="150" width="3" height="3" fill="#FF8FA3" />
            <rect x="276" y="140" width="3" height="3" fill="#FFE066" />
          </g>
        )}
      </svg>

      {/* Atmospheric Directional Lighting Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 25%, ${theme.ambientGlow}, transparent 68%)`,
        }}
      />

      {/* Foreground Battle Content */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};

/**
 * Original RPG Maker Pixel-Art Boss Sprite (Polished 3-tone shading + Aura Shadow)
 */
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
            <rect x="12" y="19" width="2" height="1" fill="#E0F2FE" />
            <rect x="16" y="19" width="2" height="1" fill="#E0F2FE" />
          </g>
        );

      case 'procrastinacao':
        return (
          <g>
            <rect x="6" y="5" width="16" height="18" fill="#18151E" />
            <rect x="4" y="9" width="20" height="13" fill="#18151E" />
            <rect x="7" y="6" width="14" height="14" fill="#334155" />
            <rect x="8" y="7" width="11" height="11" fill="#475569" />
            <rect x="10" y="8" width="8" height="4" fill="#64748B" />
            <rect x="11" y="9" width="6" height="2" fill="#F59E0B" />
            <rect x="12" y="11" width="4" height="2" fill="#FDE047" />
            <rect x="12" y="13" width="4" height="2" fill="#FDE047" />
            <rect x="11" y="15" width="6" height="2" fill="#F59E0B" />
            <rect x="20" y="14" width="6" height="8" fill="#18151E" />
            <rect x="20" y="15" width="5" height="6" fill="#94A3B8" />
            <rect x="23" y="16" width="2" height="2" fill="#FACC15" />
            <rect x="7" y="23" width="3" height="3" fill="#334155" />
            <rect x="13" y="23" width="3" height="3" fill="#334155" />
            <rect x="19" y="23" width="3" height="3" fill="#334155" />
          </g>
        );

      case 'caos_financeiro':
        return (
          <g>
            <rect x="8" y="3" width="3" height="4" fill="#FACC15" />
            <rect x="15" y="4" width="3" height="3" fill="#FACC15" />
            <rect x="5" y="6" width="19" height="18" fill="#2A0810" />
            <rect x="3" y="10" width="23" height="12" fill="#2A0810" />
            <rect x="6" y="7" width="17" height="15" fill="#9F1239" />
            <rect x="8" y="8" width="13" height="11" fill="#E11D48" />
            <rect x="13" y="14" width="9" height="7" fill="#FBBF24" />
            <rect x="15" y="16" width="5" height="4" fill="#FEF08A" />
            <rect x="17" y="9" width="4" height="3" fill="#FEF08A" />
            <rect x="19" y="10" width="2" height="2" fill="#18181B" />
            <rect x="16" y="13" width="7" height="2" fill="#2A0810" />
            <rect x="17" y="13" width="2" height="1" fill="#FFFFFF" />
            <rect x="20" y="13" width="2" height="1" fill="#FFFFFF" />
            <rect x="7" y="24" width="4" height="2" fill="#FACC15" />
            <rect x="17" y="24" width="4" height="2" fill="#FACC15" />
          </g>
        );

      case 'caos_final':
        return (
          <g>
            <rect x="9" y="1" width="2" height="3" fill="#FACC15" />
            <rect x="13" y="0" width="3" height="4" fill="#FEF08A" />
            <rect x="18" y="1" width="2" height="3" fill="#FACC15" />
            <rect x="9" y="3" width="11" height="2" fill="#EAB308" />
            <rect x="4" y="5" width="22" height="19" fill="#0F0720" />
            <rect x="6" y="6" width="18" height="17" fill="#2E1065" />
            <rect x="8" y="8" width="14" height="12" fill="#5B21B6" />
            <rect x="13" y="14" width="5" height="5" fill="#F43F5E" />
            <rect x="14" y="15" width="3" height="3" fill="#FDA4AF" />
            <rect x="13" y="9" width="3" height="2" fill="#38BDF8" />
            <rect x="18" y="9" width="3" height="2" fill="#38BDF8" />
            <rect x="3" y="9" width="4" height="6" fill="#7C3AED" />
            <rect x="23" y="9" width="4" height="6" fill="#7C3AED" />
            <rect x="7" y="24" width="5" height="3" fill="#1E1B4B" />
            <rect x="18" y="24" width="5" height="3" fill="#1E1B4B" />
          </g>
        );

      case 'preguica':
      default:
        return (
          <g>
            <rect x="23" y="1" width="4" height="1" fill="#E9D5FF" />
            <rect x="25" y="2" width="1" height="1" fill="#E9D5FF" />
            <rect x="24" y="3" width="1" height="1" fill="#E9D5FF" />
            <rect x="23" y="4" width="4" height="1" fill="#E9D5FF" />
            <rect x="6" y="5" width="16" height="3" fill="#1B1528" />
            <rect x="4" y="8" width="20" height="15" fill="#1B1528" />
            <rect x="3" y="12" width="23" height="11" fill="#1B1528" />
            <rect x="6" y="23" width="5" height="3" fill="#1B1528" />
            <rect x="16" y="23" width="5" height="3" fill="#1B1528" />
            <rect x="7" y="6" width="14" height="4" fill="#685E82" />
            <rect x="5" y="9" width="18" height="13" fill="#5B5175" />
            <rect x="7" y="11" width="14" height="11" fill="#7C709C" />
            <rect x="11" y="15" width="9" height="7" fill="#9E94BA" />
            <rect x="13" y="16" width="6" height="5" fill="#C4BBE0" />
            <rect x="6" y="8" width="4" height="2" fill="#4D8B55" />
            <rect x="5" y="10" width="3" height="2" fill="#3D7044" />
            <rect x="14" y="7" width="9" height="7" fill="#8C82A8" />
            <rect x="16" y="8" width="7" height="5" fill="#D4CCE8" />
            <rect x="16" y="9" width="3" height="2" fill="#2A223B" />
            <rect x="20" y="9" width="3" height="2" fill="#2A223B" />
            <rect x="17" y="10" width="2" height="1" fill="#E2D9F3" />
            <rect x="21" y="10" width="2" height="1" fill="#E2D9F3" />
            <rect x="18" y="12" width="3" height="1" fill="#2A223B" />
            <rect x="19" y="13" width="1" height="1" fill="#67E8F9" />
            <rect x="21" y="15" width="4" height="6" fill="#4E4566" />
            <rect x="24" y="19" width="2" height="2" fill="#CBD5E1" />
            <rect x="4" y="14" width="3" height="7" fill="#4E4566" />
            <rect x="7" y="23" width="4" height="2" fill="#443C59" />
            <rect x="17" y="23" width="4" height="2" fill="#443C59" />
            <rect x="11" y="24" width="1" height="1" fill="#E2E8F0" />
            <rect x="21" y="24" width="1" height="1" fill="#E2E8F0" />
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

          {isHit && (
            <g>
              <rect x="6" y="18" width="3" height="2" fill="#FEF08A" />
              <rect x="9" y="15" width="3" height="3" fill="#FFFFFF" />
              <rect x="12" y="12" width="4" height="3" fill="#FEF08A" />
              <rect x="16" y="9" width="3" height="3" fill="#FFFFFF" />
              <rect x="19" y="7" width="3" height="2" fill="#EF4444" />
            </g>
          )}
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="-mt-1.5 w-12 sm:w-16 h-2 rounded-full bg-black/55 blur-[1.5px]"
      />
    </div>
  );
};

const MINION_TYPE_PALETTES: readonly {
  primary: string;
  secondary: string;
  highlight: string;
  eye: string;
}[] = [
  { primary: '#64748B', secondary: '#94A3B8', highlight: '#CBD5E1', eye: '#FDE047' },
  { primary: '#0284C7', secondary: '#38BDF8', highlight: '#BAE6FD', eye: '#FDE047' },
  { primary: '#0D9488', secondary: '#2DD4BF', highlight: '#99F6E4', eye: '#F43F5E' },
  { primary: '#16A34A', secondary: '#4ADE80', highlight: '#BBF7D0', eye: '#FACC15' },
  { primary: '#CA8A04', secondary: '#FACC15', highlight: '#FEF08A', eye: '#EF4444' },
  { primary: '#EA580C', secondary: '#FB923C', highlight: '#FED7AA', eye: '#FEF08A' },
  { primary: '#7C3AED', secondary: '#A78BFA', highlight: '#DDD6FE', eye: '#38BDF8' },
  { primary: '#C026D3', secondary: '#E879F9', highlight: '#F5D0FE', eye: '#FACC15' },
  { primary: '#E11D48', secondary: '#FB7185', highlight: '#FECDD3', eye: '#FEF08A' },
  { primary: '#991B1B', secondary: '#F87171', highlight: '#FCA5A5', eye: '#38BDF8' },
];

/**
 * Polished Pixel-Art Campaign Enemy Sprite (3 distinct silhouettes + 10 tier palettes)
 */
export const PixelMinionSprite: React.FC<{
  variant?: 1 | 2;
  typeIndex?: number;
  label?: string;
  isHit: boolean;
  defeated: boolean;
}> = ({ variant = 1, typeIndex, label, isHit, defeated }) => {
  const safeTier =
    typeof typeIndex === 'number'
      ? Math.max(0, Math.min(MINION_TYPE_PALETTES.length - 1, typeIndex))
      : variant === 1
      ? 6
      : 1;
  const palette = MINION_TYPE_PALETTES[safeTier];
  const silhouette = safeTier % 3;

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
          {silhouette === 1 ? (
            /* Silhouette 1: Spiked Shadow Wraith */
            <g>
              <rect x="6" y="1" width="2" height="2" fill={palette.highlight} />
              <rect x="10" y="1" width="2" height="2" fill={palette.highlight} />
              <rect x="4" y="3" width="10" height="11" fill="#140E26" />
              <rect x="2" y="6" width="14" height="6" fill="#140E26" />
              <rect x="5" y="4" width="8" height="9" fill={palette.primary} />
              <rect x="3" y="7" width="12" height="4" fill={palette.secondary} />
              <rect x="6" y="5" width="6" height="2" fill={palette.highlight} />
              <rect x="8" y="7" width="2" height="2" fill="#FFFFFF" />
              <rect x="9" y="7" width="1" height="2" fill={palette.eye} />
              <rect x="12" y="7" width="2" height="2" fill="#FFFFFF" />
              <rect x="13" y="7" width="1" height="2" fill={palette.eye} />
              <rect x="5" y="14" width="2" height="2" fill={palette.primary} />
              <rect x="11" y="14" width="2" height="2" fill={palette.primary} />
            </g>
          ) : silhouette === 2 ? (
            /* Silhouette 2: Armored Heavy Imp */
            <g>
              <rect x="7" y="1" width="4" height="2" fill={palette.highlight} />
              <rect x="3" y="3" width="12" height="12" fill="#140E26" />
              <rect x="4" y="4" width="10" height="10" fill={palette.primary} />
              <rect x="5" y="5" width="8" height="5" fill={palette.secondary} />
              <rect x="6" y="5" width="5" height="2" fill={palette.highlight} />
              <rect x="8" y="8" width="2" height="2" fill="#FFFFFF" />
              <rect x="9" y="8" width="1" height="2" fill={palette.eye} />
              <rect x="12" y="8" width="2" height="2" fill="#FFFFFF" />
              <rect x="13" y="8" width="1" height="2" fill={palette.eye} />
              <rect x="9" y="12" width="4" height="1" fill="#140E26" />
              <rect x="4" y="15" width="4" height="2" fill="#1E293B" />
              <rect x="10" y="15" width="4" height="2" fill="#1E293B" />
            </g>
          ) : (
            /* Silhouette 0: Classic Horned Imp */
            <g>
              <rect x="7" y="1" width="2" height="2" fill={palette.highlight} />
              <rect x="10" y="2" width="2" height="1" fill={palette.secondary} />
              <rect x="4" y="3" width="10" height="11" fill="#140E26" />
              <rect x="3" y="5" width="12" height="8" fill="#140E26" />
              <rect x="5" y="4" width="8" height="9" fill={palette.primary} />
              <rect x="4" y="6" width="10" height="6" fill={palette.primary} />
              <rect x="6" y="5" width="6" height="4" fill={palette.secondary} />
              <rect x="7" y="5" width="4" height="1" fill={palette.highlight} />
              <rect x="9" y="7" width="2" height="2" fill="#FFFFFF" />
              <rect x="10" y="7" width="1" height="2" fill={palette.eye} />
              <rect x="12" y="7" width="2" height="2" fill="#FFFFFF" />
              <rect x="13" y="7" width="1" height="2" fill={palette.eye} />
              <rect x="5" y="14" width="3" height="2" fill="#140E26" />
              <rect x="10" y="14" width="3" height="2" fill="#140E26" />
            </g>
          )}

          {isHit && (
            <g>
              <rect x="4" y="11" width="3" height="2" fill="#FEF08A" />
              <rect x="7" y="8" width="3" height="3" fill="#FFFFFF" />
              <rect x="10" y="5" width="3" height="2" fill="#EF4444" />
            </g>
          )}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="-mt-1 w-7 sm:w-8 h-1.5 rounded-full bg-black/50 blur-[1px]"
      />
    </div>
  );
};

function usePixelatedAvatarUrl(avatarUrl?: string): string | null {
  const [pixelUrl, setPixelUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!avatarUrl) {
      setPixelUrl(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const size = 10;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        const minSide = Math.min(img.width, img.height);
        const sx = Math.max(0, Math.floor((img.width - minSide) / 2));
        const sy = Math.max(0, Math.floor((img.height - minSide) / 2.6));
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setPixelUrl(canvas.toDataURL('image/png'));
      } catch {
        setPixelUrl(null);
      }
    };
    img.onerror = () => {
      if (!cancelled) setPixelUrl(null);
    };
    img.src = avatarUrl;
    return () => {
      cancelled = true;
    };
  }, [avatarUrl]);

  return pixelUrl;
}

const CLASS_OUTFIT_PALETTE: Record<
  CharacterClass,
  { main: string; shade: string; trim: string; cape: string; band: string }
> = {
  Atleta: {
    main: '#16A34A',
    shade: '#15803D',
    trim: '#4ADE80',
    cape: '#14532D',
    band: '#EF4444',
  },
  Empreendedor: {
    main: '#1D4ED8',
    shade: '#1E3A8A',
    trim: '#FACC15',
    cape: '#172554',
    band: '#F59E0B',
  },
  Estudioso: {
    main: '#7C3AED',
    shade: '#5B21B6',
    trim: '#C084FC',
    cape: '#4C1D95',
    band: '#38BDF8',
  },
  Disciplinado: {
    main: '#2563EB',
    shade: '#1D4ED8',
    trim: '#93C5FD',
    cape: '#1E293B',
    band: '#60A5FA',
  },
};

/**
 * Polished Chibi RPG Maker Hero Sprite with Running Motion Dust & Shaded Armor
 */
export const PixelHeroSprite: React.FC<{
  avatarUrl?: string;
  userName: string;
  characterClass: CharacterClass;
  isAttacking: boolean;
  isRunning?: boolean;
  facing?: 'left' | 'right';
}> = ({
  avatarUrl,
  userName,
  characterClass,
  isAttacking,
  isRunning = false,
  facing = 'right',
}) => {
  const pixelHeadUrl = usePixelatedAvatarUrl(avatarUrl);
  const outfit =
    CLASS_OUTFIT_PALETTE[characterClass] ?? CLASS_OUTFIT_PALETTE.Disciplinado;

  return (
    <div className="relative flex flex-col items-center">
      {/* Running dust puffs behind hero when transitioning rounds */}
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
          {/* Flowing Cape */}
          <rect x="15" y="13" width="3" height="6" fill="#140E26" />
          <rect x="15" y="14" width="2" height="4" fill={outfit.cape} />

          {/* Chibi Head Dark Pixel Outline */}
          <rect x="7" y="2" width="10" height="10" fill="#140E26" />
          <rect x="6" y="4" width="12" height="7" fill="#140E26" />

          {/* Fallback Pixel Chibi Hair & Face */}
          <rect x="8" y="3" width="8" height="3" fill="#2C1E1A" />
          <rect x="13" y="4" width="4" height="5" fill="#2C1E1A" />
          <rect x="7" y="5" width="7" height="6" fill="#F4C7A1" />

          {/* Pixelated User Avatar Head */}
          {pixelHeadUrl && (
            <image
              href={pixelHeadUrl}
              x="7.5"
              y="3.5"
              width="9"
              height="7.5"
              preserveAspectRatio="xMidYMid slice"
              style={{ imageRendering: 'pixelated' }}
            />
          )}

          {/* Hair Crown & Class Headband */}
          <rect x="7" y="3" width="10" height="2" fill="#2C1E1A" />
          <rect x="7" y="4" width="10" height="1" fill={outfit.band} />

          {/* Crisp Eyes */}
          <rect x="8" y="7" width="1" height="2" fill="#111827" />
          <rect x="11" y="7" width="1" height="2" fill="#111827" />

          {/* Tunic / Shaded Armor */}
          <rect x="8" y="12" width="8" height="7" fill="#140E26" />
          <rect x="9" y="13" width="6" height="5" fill={outfit.main} />
          <rect x="12" y="13" width="3" height="5" fill={outfit.shade} />
          <rect x="9" y="16" width="6" height="1" fill={outfit.trim} />
          <rect x="11" y="13" width="2" height="2" fill={outfit.trim} />

          {/* Hand */}
          <rect x="7" y="14" width="2" height="3" fill="#F4C7A1" />

          {/* Boots with step animation while running */}
          <rect x="8" y={isRunning ? 18 : 19} width="3" height="3" fill="#140E26" />
          <rect x="13" y={isRunning ? 19 : 19} width="3" height="3" fill="#140E26" />
          <rect x="9" y={isRunning ? 18 : 19} width="2" height="2" fill="#64748B" />
          <rect x="13" y="19" width="2" height="2" fill="#475569" />

          {/* Pixel Sword */}
          <motion.g
            animate={
              isAttacking
                ? { rotate: [0, -72, -18, 0], x: [0, -3, 0] }
                : { rotate: 0, x: 0 }
            }
            transition={{ duration: 0.35, ease: 'easeOut' }}
            style={{ transformOrigin: '7px 15px' }}
          >
            <rect x="5" y="14" width="3" height="1" fill="#FACC15" />
            <rect x="6" y="15" width="1" height="2" fill="#92400E" />
            <rect x="5" y="11" width="2" height="3" fill="#CBD5E1" />
            <rect x="4" y="8" width="2" height="3" fill="#F8FAFC" />
            <rect x="3" y="6" width="2" height="2" fill="#FFFFFF" />
            <rect x="2" y="5" width="1" height="1" fill="#38BDF8" />
          </motion.g>
        </svg>
      </div>

      {/* Crisp Ground Shadow */}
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

/**
 * Class-exclusive Standard Attack Visual Effects (NO damage pop-ups):
 * - Atleta: Soco Relâmpago
 * - Empreendedor: Chuva de Moedas
 * - Estudioso: Tacada de Livro
 * - Disciplinado: Soco Certo
 */
export const ClassAttackEffectOverlay: React.FC<{
  attackId: string;
  characterClass: CharacterClass;
  targetId: RpgTargetId;
}> = ({ attackId, characterClass, targetId }) => {
  const { leftPct, topPct } = getTargetAnchor(targetId);

  if (characterClass === 'Atleta') {
    // SOCO RELÂMPAGO
    return (
      <div
        key={`fx-atleta-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {/* Electric dash streak across the arena */}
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

        {/* Lightning Strike + Electric Shockwave at Target */}
        <motion.div
          initial={{ scale: 0.45, opacity: 0 }}
          animate={{ scale: [0.5, 1.25, 1], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.56, ease: 'easeOut' }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <svg
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_0_10px_rgba(250,204,21,0.95)]"
          >
            {/* Sky-to-target lightning bolt */}
            <polygon
              points="27,2 17,19 24,19 16,35 32,16 25,16"
              fill="#FDE047"
            />
            <polygon
              points="26,5 19,18 25,18 19,31 29,17 24,17"
              fill="#FFFFFF"
            />
            {/* Fist impact spark rays */}
            <rect x="6" y="22" width="7" height="3" fill="#22D3EE" />
            <rect x="35" y="22" width="7" height="3" fill="#22D3EE" />
            <rect x="22" y="37" width="3" height="7" fill="#38BDF8" />
            <rect x="11" y="10" width="4" height="4" fill="#FACC15" />
            <rect x="34" y="32" width="4" height="4" fill="#22D3EE" />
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
        </motion.div>
      </div>
    );
  }

  if (characterClass === 'Empreendedor') {
    // CHUVA DE MOEDAS
    return (
      <div
        key={`fx-emp-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {/* Golden impact aura on target */}
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.5, 1.35, 1.1], opacity: [0, 0.9, 0] }}
          transition={{ duration: 0.62, ease: 'easeOut' }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-radial from-amber-300/60 via-yellow-400/30 to-transparent"
        />

        {/* Cascading Pixel Gold Coins */}
        {COIN_RAIN_DROPS.map((drop, i) => (
          <motion.div
            key={`coin-drop-${i}`}
            initial={{ y: -56, x: drop.dx - 10, opacity: 0, rotateY: 0, scale: 0.8 }}
            animate={{
              y: [-52, 8, 18],
              x: [drop.dx - 10, drop.dx, drop.dx + (i % 2 === 0 ? 5 : -5)],
              opacity: [0, 1, 1, 0],
              rotateY: [0, 360, 720],
              scale: [0.85, 1.15, 0.9],
            }}
            transition={{
              duration: 0.48,
              delay: drop.delay,
              ease: 'easeIn',
            }}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <svg
              width={drop.size}
              height={drop.size}
              viewBox="0 0 10 10"
              shapeRendering="crispEdges"
              className="drop-shadow-[0_0_5px_rgba(250,204,21,0.9)]"
            >
              <rect x="2" y="1" width="6" height="8" fill="#B45309" />
              <rect x="1" y="2" width="8" height="6" fill="#B45309" />
              <rect x="2" y="2" width="6" height="6" fill="#FACC15" />
              <rect x="3" y="2" width="3" height="2" fill="#FEF08A" />
              <rect x="4" y="3" width="2" height="4" fill="#D97706" />
            </svg>
          </motion.div>
        ))}
      </div>
    );
  }

  if (characterClass === 'Estudioso') {
    // TACADA DE LIVRO
    return (
      <div
        key={`fx-est-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {/* Flying spinning pixel Tome from Hero to Target */}
        <motion.div
          initial={{ left: '22%', top: '54%', rotate: -20, scale: 0.75, opacity: 0.9 }}
          animate={{
            left: ['22%', `${(22 + leftPct) / 2}%`, `${leftPct}%`],
            top: ['54%', `${Math.max(14, topPct - 24)}%`, `${topPct}%`],
            rotate: [0, 360, 720],
            scale: [0.8, 1.25, 1.05],
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <svg
            viewBox="0 0 20 20"
            shapeRendering="crispEdges"
            className="w-9 h-9 sm:w-11 sm:h-11 drop-shadow-[0_0_10px_rgba(168,85,247,0.95)]"
          >
            <rect x="3" y="2" width="14" height="16" fill="#1E1B4B" />
            <rect x="4" y="3" width="12" height="14" fill="#7C3AED" />
            <rect x="4" y="3" width="3" height="14" fill="#5B21B6" />
            <rect x="7" y="14" width="9" height="2" fill="#F8FAFC" />
            <rect x="9" y="6" width="4" height="5" fill="#FDE047" />
            <rect x="10" y="7" width="2" height="3" fill="#FFFFFF" />
          </svg>
        </motion.div>

        {/* Arcane Tome Impact Ring + Scattering Pages/Runes */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.4, 1.3, 1.4], opacity: [0, 0, 1, 0] }}
          transition={{ duration: 0.56, times: [0, 0.45, 0.65, 1] }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <svg
            viewBox="0 0 44 44"
            shapeRendering="crispEdges"
            className="w-18 h-18 sm:w-22 sm:h-22 drop-shadow-[0_0_10px_rgba(192,132,252,0.95)]"
          >
            <circle
              cx="22"
              cy="22"
              r="15"
              fill="none"
              stroke="#C084FC"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <rect x="6" y="11" width="5" height="4" fill="#F8FAFC" />
            <rect x="33" y="9" width="5" height="4" fill="#E9D5FF" />
            <rect x="8" y="31" width="5" height="4" fill="#38BDF8" />
            <rect x="32" y="30" width="5" height="4" fill="#FDE047" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // DISCIPLINADO: SOCO CERTO
  return (
    <div
      key={`fx-disc-${attackId}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {/* Razor-sharp kinetic strike line */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0.9 }}
        animate={{ scaleX: [0, 1, 0], opacity: [0.9, 1, 0] }}
        transition={{ duration: 0.38, ease: 'easeOut' }}
        style={{
          left: '22%',
          top: `${topPct}%`,
          width: `${Math.max(30, leftPct - 24)}%`,
          transformOrigin: 'left center',
        }}
        className="absolute -translate-y-1/2 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-white shadow-[0_0_14px_rgba(96,165,250,0.95)]"
      />

      {/* Precision Crosshair + Diamond Shockwave */}
      <motion.div
        initial={{ scale: 1.4, opacity: 0 }}
        animate={{ scale: [1.35, 0.9, 1.2], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 0.52, ease: 'easeOut' }}
        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
        className="absolute -translate-x-1/2 -translate-y-1/2"
      >
        <svg
          viewBox="0 0 44 44"
          shapeRendering="crispEdges"
          className="w-18 h-18 sm:w-22 sm:h-22 drop-shadow-[0_0_10px_rgba(96,165,250,0.95)]"
        >
          {/* Lock-on crosshair corners */}
          <rect x="7" y="7" width="8" height="2" fill="#93C5FD" />
          <rect x="7" y="7" width="2" height="8" fill="#93C5FD" />
          <rect x="29" y="7" width="8" height="2" fill="#93C5FD" />
          <rect x="35" y="7" width="2" height="8" fill="#93C5FD" />
          <rect x="7" y="35" width="8" height="2" fill="#93C5FD" />
          <rect x="7" y="29" width="2" height="8" fill="#93C5FD" />
          <rect x="29" y="35" width="8" height="2" fill="#93C5FD" />
          <rect x="35" y="29" width="2" height="8" fill="#93C5FD" />
          {/* Precision center impact diamond */}
          <polygon points="22,11 33,22 22,33 11,22" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="20" y="20" width="4" height="4" fill="#60A5FA" />
        </svg>
      </motion.div>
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

/**
 * Class-exclusive Standard Attack Visual Effects (NO damage pop-ups):
 * - Atleta: Soco Relâmpago
 * - Empreendedor: Chuva de Moedas
 * - Estudioso: Tacada de Livro
 * - Disciplinado: Soco Certo
 */
export const ClassAttackEffectOverlay: React.FC<{
  attackId: string;
  characterClass: CharacterClass;
  targetId: RpgTargetId;
}> = ({ attackId, characterClass, targetId }) => {
  const { leftPct, topPct } = getTargetAnchor(targetId);

  if (characterClass === 'Atleta') {
    // SOCO RELÂMPAGO
    return (
      <div
        key={`fx-atleta-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {/* Electric dash streak across the arena */}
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

        {/* Lightning Strike + Electric Shockwave at Target */}
        <motion.div
          initial={{ scale: 0.45, opacity: 0 }}
          animate={{ scale: [0.5, 1.25, 1], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.56, ease: 'easeOut' }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <svg
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_0_10px_rgba(250,204,21,0.95)]"
          >
            {/* Sky-to-target lightning bolt */}
            <polygon
              points="27,2 17,19 24,19 16,35 32,16 25,16"
              fill="#FDE047"
            />
            <polygon
              points="26,5 19,18 25,18 19,31 29,17 24,17"
              fill="#FFFFFF"
            />
            {/* Fist impact spark rays */}
            <rect x="6" y="22" width="7" height="3" fill="#22D3EE" />
            <rect x="35" y="22" width="7" height="3" fill="#22D3EE" />
            <rect x="22" y="37" width="3" height="7" fill="#38BDF8" />
            <rect x="11" y="10" width="4" height="4" fill="#FACC15" />
            <rect x="34" y="32" width="4" height="4" fill="#22D3EE" />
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
        </motion.div>
      </div>
    );
  }

  if (characterClass === 'Empreendedor') {
    // CHUVA DE MOEDAS
    return (
      <div
        key={`fx-emp-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {/* Golden impact aura on target */}
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.5, 1.35, 1.1], opacity: [0, 0.9, 0] }}
          transition={{ duration: 0.62, ease: 'easeOut' }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-radial from-amber-300/60 via-yellow-400/30 to-transparent"
        />

        {/* Cascading Pixel Gold Coins */}
        {COIN_RAIN_DROPS.map((drop, i) => (
          <motion.div
            key={`coin-drop-${i}`}
            initial={{ y: -56, x: drop.dx - 10, opacity: 0, rotateY: 0, scale: 0.8 }}
            animate={{
              y: [-52, 8, 18],
              x: [drop.dx - 10, drop.dx, drop.dx + (i % 2 === 0 ? 5 : -5)],
              opacity: [0, 1, 1, 0],
              rotateY: [0, 360, 720],
              scale: [0.85, 1.15, 0.9],
            }}
            transition={{
              duration: 0.48,
              delay: drop.delay,
              ease: 'easeIn',
            }}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <svg
              width={drop.size}
              height={drop.size}
              viewBox="0 0 10 10"
              shapeRendering="crispEdges"
              className="drop-shadow-[0_0_5px_rgba(250,204,21,0.9)]"
            >
              <rect x="2" y="1" width="6" height="8" fill="#B45309" />
              <rect x="1" y="2" width="8" height="6" fill="#B45309" />
              <rect x="2" y="2" width="6" height="6" fill="#FACC15" />
              <rect x="3" y="2" width="3" height="2" fill="#FEF08A" />
              <rect x="4" y="3" width="2" height="4" fill="#D97706" />
            </svg>
          </motion.div>
        ))}
      </div>
    );
  }

  if (characterClass === 'Estudioso') {
    // TACADA DE LIVRO
    return (
      <div
        key={`fx-est-${attackId}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {/* Flying spinning pixel Tome from Hero to Target */}
        <motion.div
          initial={{ left: '22%', top: '54%', rotate: -20, scale: 0.75, opacity: 0.9 }}
          animate={{
            left: ['22%', `${(22 + leftPct) / 2}%`, `${leftPct}%`],
            top: ['54%', `${Math.max(14, topPct - 24)}%`, `${topPct}%`],
            rotate: [0, 360, 720],
            scale: [0.8, 1.25, 1.05],
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <svg
            viewBox="0 0 20 20"
            shapeRendering="crispEdges"
            className="w-9 h-9 sm:w-11 sm:h-11 drop-shadow-[0_0_10px_rgba(168,85,247,0.95)]"
          >
            <rect x="3" y="2" width="14" height="16" fill="#1E1B4B" />
            <rect x="4" y="3" width="12" height="14" fill="#7C3AED" />
            <rect x="4" y="3" width="3" height="14" fill="#5B21B6" />
            <rect x="7" y="14" width="9" height="2" fill="#F8FAFC" />
            <rect x="9" y="6" width="4" height="5" fill="#FDE047" />
            <rect x="10" y="7" width="2" height="3" fill="#FFFFFF" />
          </svg>
        </motion.div>

        {/* Arcane Tome Impact Ring + Scattering Pages/Runes */}
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.4, 1.3, 1.4], opacity: [0, 0, 1, 0] }}
          transition={{ duration: 0.56, times: [0, 0.45, 0.65, 1] }}
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <svg
            viewBox="0 0 44 44"
            shapeRendering="crispEdges"
            className="w-18 h-18 sm:w-22 sm:h-22 drop-shadow-[0_0_10px_rgba(192,132,252,0.95)]"
          >
            <circle
              cx="22"
              cy="22"
              r="15"
              fill="none"
              stroke="#C084FC"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <rect x="6" y="11" width="5" height="4" fill="#F8FAFC" />
            <rect x="33" y="9" width="5" height="4" fill="#E9D5FF" />
            <rect x="8" y="31" width="5" height="4" fill="#38BDF8" />
            <rect x="32" y="30" width="5" height="4" fill="#FDE047" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // DISCIPLINADO: SOCO CERTO
  return (
    <div
      key={`fx-disc-${attackId}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {/* Razor-sharp kinetic strike line */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0.9 }}
        animate={{ scaleX: [0, 1, 0], opacity: [0.9, 1, 0] }}
        transition={{ duration: 0.38, ease: 'easeOut' }}
        style={{
          left: '22%',
          top: `${topPct}%`,
          width: `${Math.max(30, leftPct - 24)}%`,
          transformOrigin: 'left center',
        }}
        className="absolute -translate-y-1/2 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-white shadow-[0_0_14px_rgba(96,165,250,0.95)]"
      />

      {/* Precision Crosshair + Diamond Shockwave */}
      <motion.div
        initial={{ scale: 1.4, opacity: 0 }}
        animate={{ scale: [1.35, 0.9, 1.2], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 0.52, ease: 'easeOut' }}
        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
        className="absolute -translate-x-1/2 -translate-y-1/2"
      >
        <svg
          viewBox="0 0 44 44"
          shapeRendering="crispEdges"
          className="w-18 h-18 sm:w-22 sm:h-22 drop-shadow-[0_0_10px_rgba(96,165,250,0.95)]"
        >
          {/* Lock-on crosshair corners */}
          <rect x="7" y="7" width="8" height="2" fill="#93C5FD" />
          <rect x="7" y="7" width="2" height="8" fill="#93C5FD" />
          <rect x="29" y="7" width="8" height="2" fill="#93C5FD" />
          <rect x="35" y="7" width="2" height="8" fill="#93C5FD" />
          <rect x="7" y="35" width="8" height="2" fill="#93C5FD" />
          <rect x="7" y="29" width="2" height="8" fill="#93C5FD" />
          <rect x="29" y="35" width="8" height="2" fill="#93C5FD" />
          <rect x="35" y="29" width="2" height="8" fill="#93C5FD" />
          {/* Precision center impact diamond */}
          <polygon points="22,11 33,22 22,33 11,22" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="20" y="20" width="4" height="4" fill="#60A5FA" />
        </svg>
      </motion.div>
    </div>
  );
};

