import React from 'react';
import {
  Code2,
  Cpu,
  Rocket,
  Sparkles,
  Terminal,
  Zap,
  Flame,
  Shield
} from 'lucide-react';
import { AVATAR_COLORS } from '../utils/profileStorage.js';

export const AVATAR_ICON_MAP = {
  Code2,
  Cpu,
  Rocket,
  Sparkles,
  Terminal,
  Zap,
  Flame,
  Shield
};

export const AVATAR_ICON_NAMES = Object.keys(AVATAR_ICON_MAP);

export default function AvatarBadge({
  icon = 'Code2',
  color = 'indigo',
  size = 'md',
  className = ''
}) {
  const Icon = AVATAR_ICON_MAP[icon] || Code2;
  const theme = AVATAR_COLORS[color] || AVATAR_COLORS.indigo;
  const sizeClass =
    size === 'lg'
      ? 'h-14 w-14 rounded-2xl'
      : size === 'sm'
        ? 'h-8 w-8 rounded-lg'
        : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div
      className={`flex shrink-0 items-center justify-center text-white shadow-xs ${sizeClass} ${theme.bg} ${className}`}
    >
      <Icon className={iconSize} />
    </div>
  );
}
