import { Box, Text } from '@chakra-ui/react';
import type { Player, ThemeKey } from '../types';
import { THEMES } from '../constants';

interface RugbyPitchProps {
  theme: ThemeKey;
  format: number;
  players: Player[];
  team: 'A' | 'B';
}

export const getPositionNumber = (format: number, index: number): number => {
  const layouts: Record<number, number[]> = {
    15: [15, 11, 14, 12, 13, 10, 9, 6, 7, 8, 4, 5, 1, 2, 3],
    10: [15, 11, 14, 10, 9, 6, 7, 8, 4, 5],
    7: [7, 11, 13, 5, 1, 2, 3]
  };
  return layouts[format]?.[index] ?? index + 1;
};

const layouts: Record<number, Array<{ pos: number; x: number; y: number }>> = {
  15: [
    { pos: 15, x: 50, y: 12 },
    { pos: 11, x: 10, y: 23 },
    { pos: 14, x: 90, y: 23 },
    { pos: 12, x: 34, y: 31 },
    { pos: 13, x: 66, y: 31 },
    { pos: 10, x: 38, y: 40 },
    { pos: 9, x: 52, y: 48 },
    { pos: 6, x: 30, y: 58 },
    { pos: 7, x: 70, y: 58 },
    { pos: 8, x: 50, y: 63 },
    { pos: 4, x: 40, y: 72 },
    { pos: 5, x: 60, y: 72 },
    { pos: 1, x: 34, y: 82 },
    { pos: 2, x: 50, y: 82 },
    { pos: 3, x: 66, y: 82 }
  ],
  10: [
    { pos: 15, x: 50, y: 10 },
    { pos: 11, x: 15, y: 28 },
    { pos: 14, x: 85, y: 28 },
    { pos: 10, x: 50, y: 38 },
    { pos: 9, x: 50, y: 48 },
    { pos: 6, x: 30, y: 60 },
    { pos: 7, x: 70, y: 60 },
    { pos: 8, x: 50, y: 70 },
    { pos: 4, x: 40, y: 82 },
    { pos: 5, x: 60, y: 82 }
  ],
  7: [
    { pos: 7, x: 50, y: 10 },
    { pos: 11, x: 20, y: 28 },
    { pos: 13, x: 80, y: 28 },
    { pos: 5, x: 50, y: 42 },
    { pos: 1, x: 30, y: 70 },
    { pos: 2, x: 50, y: 70 },
    { pos: 3, x: 70, y: 70 }
  ]
};

const RugbyPitch = ({ theme, format, players, team }: RugbyPitchProps) => {
  const primary = THEMES[theme].P;
  const positions = layouts[format] ?? layouts[15];

  return (
    <Box w="100%" overflow="hidden" borderRadius="24px" bg="#0b1d11" p={3}>
      <svg viewBox="0 0 100 140" width="100%" height="auto">
        <defs>
          <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2d7a3a" />
            <stop offset="100%" stopColor="#2a7236" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="100" height="140" fill="url(#grass)" />
        {Array.from({ length: 7 }).map((_, index) => (
          <rect
            key={index}
            x="0"
            y={index * 20}
            width="100"
            height="10"
            fill={index % 2 === 0 ? '#2d7a3a' : '#2a7236'}
          />
        ))}
        <rect x="0" y="0" width="100" height="14" fill="#163d1d" />
        <rect x="0" y="126" width="100" height="14" fill="#163d1d" />
        <line x1="5" y1="5" x2="95" y2="5" stroke="#fff" strokeWidth="0.8" />
        <line x1="5" y1="135" x2="95" y2="135" stroke="#fff" strokeWidth="0.8" />
        <line x1="20" y1="0" x2="20" y2="140" stroke="#fff" strokeWidth="0.6" strokeDasharray="2 2" />
        <line x1="80" y1="0" x2="80" y2="140" stroke="#fff" strokeWidth="0.6" strokeDasharray="2 2" />
        <line x1="50" y1="0" x2="50" y2="140" stroke="#fff" strokeWidth="0.8" />
        <circle cx="50" cy="70" r="8" fill="none" stroke="#fff" strokeWidth="0.8" />
        <rect x="47" y="0" width="6" height="18" fill="#ffd800" />
        <rect x="47" y="122" width="6" height="18" fill="#ffd800" />
        {positions.map((position, index) => {
          const player = players[index] || { num: '', name: '' };
          const label = player.num || String(position.pos);
          return (
            <g key={`${team}-${position.pos}`} transform={`translate(${position.x}, ${position.y})`}>
              <circle cx="0" cy="0" r="6" fill={primary} stroke="#fff" strokeWidth="0.8" />
              <text x="0" y="1.5" textAnchor="middle" fontSize="4" fill="#fff" fontWeight="700">
                {label}
              </text>
              {player.name ? (
                <text x="0" y="10" textAnchor="middle" fontSize="2.6" fill="#fff">
                  {player.name.split(' ')[0]}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </Box>
  );
};

export default RugbyPitch;
