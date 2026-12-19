import React from 'react';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Sparkles,
  Fingerprint,
  Globe,
  Cpu,
  SearchCheck,
  CheckCircle2
} from 'lucide-react';

interface FloatingIconItem {
  id: number;
  kind: 'shield' | 'lock' | 'key' | 'sparkles' | 'fingerprint' | 'globe' | 'cpu' | 'search' | 'check' | 'code01' | 'code2fa';
  left: number;      // % chiều ngang màn hình
  size: number;      // px (nhỏ li ti 13-19px)
  duration: number;  // giây (chậm rãi 18-30s)
  delay: number;     // giây (âm để phân bố đều ngay khi mở trang)
  driftX: number;    // px (lắc ngang rất nhẹ)
  tone: 'blue' | 'cyan' | 'amber';
}

const FLOATING_ITEMS: FloatingIconItem[] = [
  { id: 1, kind: 'shield', left: 6, size: 17, duration: 22, delay: -4, driftX: 16, tone: 'blue' },
  { id: 2, kind: 'code01', left: 14, size: 12, duration: 26, delay: -15, driftX: -12, tone: 'amber' },
  { id: 3, kind: 'lock', left: 22, size: 15, duration: 20, delay: -9, driftX: 14, tone: 'cyan' },
  { id: 4, kind: 'sparkles', left: 30, size: 14, duration: 24, delay: -19, driftX: -16, tone: 'blue' },
  { id: 5, kind: 'key', left: 38, size: 16, duration: 28, delay: -6, driftX: 12, tone: 'amber' },
  { id: 6, kind: 'code2fa', left: 46, size: 11, duration: 25, delay: -12, driftX: -10, tone: 'cyan' },
  { id: 7, kind: 'fingerprint', left: 54, size: 18, duration: 27, delay: -22, driftX: 15, tone: 'blue' },
  { id: 8, kind: 'search', left: 62, size: 16, duration: 21, delay: -3, driftX: -14, tone: 'cyan' },
  { id: 9, kind: 'shield', left: 70, size: 15, duration: 23, delay: -17, driftX: 18, tone: 'amber' },
  { id: 10, kind: 'globe', left: 77, size: 17, duration: 29, delay: -8, driftX: -12, tone: 'blue' },
  { id: 11, kind: 'code01', left: 84, size: 12, duration: 24, delay: -20, driftX: 10, tone: 'amber' },
  { id: 12, kind: 'lock', left: 90, size: 16, duration: 19, delay: -11, driftX: -15, tone: 'cyan' },
  { id: 13, kind: 'cpu', left: 95, size: 15, duration: 26, delay: -5, driftX: -10, tone: 'blue' },
  { id: 14, kind: 'check', left: 49, size: 15, duration: 30, delay: -25, driftX: 12, tone: 'cyan' },
];

const getToneClass = (tone: FloatingIconItem['tone']) => {
  if (tone === 'amber') {
    return 'text-blue-600/30 dark:text-amber-400/35';
  }
  if (tone === 'cyan') {
    return 'text-cyan-700/30 dark:text-cyan-400/35';
  }
  return 'text-blue-700/28 dark:text-sky-400/30';
};

const renderIcon = (item: FloatingIconItem) => {
  const props = {
    size: item.size,
    strokeWidth: 1.8,
  };

  switch (item.kind) {
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'key':
      return <KeyRound {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'fingerprint':
      return <Fingerprint {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'cpu':
      return <Cpu {...props} />;
    case 'search':
      return <SearchCheck {...props} />;
    case 'check':
      return <CheckCircle2 {...props} />;
    case 'code01':
      return <span className="font-mono font-bold tracking-widest text-[11px]">01</span>;
    case 'code2fa':
      return <span className="font-mono font-bold tracking-widest text-[10px]">2FA</span>;
  }
};

/**
 * Các icon bảo mật nhỏ li ti mờ bay chậm liên tục từ dưới lên trên ở lớp nền phía sau
 * - GPU-accelerated pure CSS transform (0 React re-render)
 * - pointer-events: none, nằm sau toàn bộ nội dung (z-0)
 * - Tự động tắt khi bật prefers-reduced-motion
 */
export const FloatingBackgroundIcons: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {FLOATING_ITEMS.map((item) => (
        <span
          key={item.id}
          className={`tn-bg-floating-icon ${getToneClass(item.tone)}`}
          style={
            {
              left: `${item.left}%`,
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
              '--drift-x': `${item.driftX}px`,
            } as React.CSSProperties
          }
        >
          {renderIcon(item)}
        </span>
      ))}
    </div>
  );
};
