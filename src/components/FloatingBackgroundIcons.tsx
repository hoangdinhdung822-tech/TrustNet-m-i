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
  CheckCircle2,
  Wifi,
  Eye,
  Bot
} from 'lucide-react';

interface FloatingIconItem {
  id: number;
  kind:
    | 'shield'
    | 'lock'
    | 'key'
    | 'sparkles'
    | 'fingerprint'
    | 'globe'
    | 'cpu'
    | 'search'
    | 'check'
    | 'wifi'
    | 'eye'
    | 'bot';
  left: number;      // % chiều ngang màn hình
  size: number;      // px (nhỏ li ti 12-19px)
  duration: number;  // giây (18-30s)
  delay: number;     // giây âm để phân bố đều khắp màn hình ngay lập tức
  driftX: number;    // px
  blur: number;      // px (độ mờ chiều sâu 0.5 - 1.2px)
  tone: 'blue' | 'cyan' | 'amber';
}

const FLOATING_ITEMS: FloatingIconItem[] = [
  { id: 1, kind: 'shield', left: 3, size: 16, duration: 22, delay: -2, driftX: 14, blur: 0.6, tone: 'blue' },
  { id: 2, kind: 'lock', left: 6, size: 13, duration: 26, delay: -14, driftX: -12, blur: 1.0, tone: 'cyan' },
  { id: 3, kind: 'sparkles', left: 9, size: 15, duration: 20, delay: -8, driftX: 10, blur: 0.5, tone: 'amber' },
  { id: 4, kind: 'key', left: 12, size: 14, duration: 25, delay: -19, driftX: -14, blur: 0.8, tone: 'blue' },
  { id: 5, kind: 'fingerprint', left: 15, size: 17, duration: 28, delay: -5, driftX: 16, blur: 1.1, tone: 'cyan' },
  { id: 6, kind: 'globe', left: 18, size: 14, duration: 23, delay: -17, driftX: -10, blur: 0.7, tone: 'amber' },
  { id: 7, kind: 'bot', left: 21, size: 16, duration: 21, delay: -11, driftX: 12, blur: 0.6, tone: 'blue' },
  { id: 8, kind: 'wifi', left: 24, size: 13, duration: 27, delay: -23, driftX: -15, blur: 1.0, tone: 'cyan' },
  { id: 9, kind: 'shield', left: 27, size: 15, duration: 24, delay: -3, driftX: 14, blur: 0.5, tone: 'amber' },
  { id: 10, kind: 'search', left: 30, size: 16, duration: 19, delay: -15, driftX: -12, blur: 0.9, tone: 'blue' },
  { id: 11, kind: 'check', left: 33, size: 14, duration: 29, delay: -9, driftX: 10, blur: 0.7, tone: 'cyan' },
  { id: 12, kind: 'cpu', left: 36, size: 15, duration: 22, delay: -20, driftX: -16, blur: 1.1, tone: 'amber' },
  { id: 13, kind: 'lock', left: 39, size: 14, duration: 25, delay: -6, driftX: 12, blur: 0.6, tone: 'blue' },
  { id: 14, kind: 'eye', left: 42, size: 15, duration: 21, delay: -13, driftX: -10, blur: 0.8, tone: 'cyan' },
  { id: 15, kind: 'sparkles', left: 45, size: 13, duration: 26, delay: -1, driftX: 14, blur: 1.0, tone: 'amber' },
  { id: 16, kind: 'shield', left: 48, size: 18, duration: 23, delay: -18, driftX: -12, blur: 0.6, tone: 'blue' },
  { id: 17, kind: 'key', left: 51, size: 14, duration: 28, delay: -10, driftX: 16, blur: 0.9, tone: 'cyan' },
  { id: 18, kind: 'fingerprint', left: 54, size: 16, duration: 20, delay: -24, driftX: -14, blur: 0.7, tone: 'amber' },
  { id: 19, kind: 'bot', left: 57, size: 15, duration: 24, delay: -4, driftX: 10, blur: 1.1, tone: 'blue' },
  { id: 20, kind: 'globe', left: 60, size: 16, duration: 27, delay: -16, driftX: -12, blur: 0.5, tone: 'cyan' },
  { id: 21, kind: 'lock', left: 63, size: 13, duration: 22, delay: -7, driftX: 14, blur: 0.8, tone: 'amber' },
  { id: 22, kind: 'search', left: 66, size: 15, duration: 25, delay: -21, driftX: -16, blur: 1.0, tone: 'blue' },
  { id: 23, kind: 'wifi', left: 69, size: 14, duration: 19, delay: -12, driftX: 12, blur: 0.6, tone: 'cyan' },
  { id: 24, kind: 'shield', left: 72, size: 17, duration: 29, delay: -2, driftX: -10, blur: 0.9, tone: 'amber' },
  { id: 25, kind: 'sparkles', left: 75, size: 14, duration: 21, delay: -15, driftX: 15, blur: 0.7, tone: 'blue' },
  { id: 26, kind: 'cpu', left: 78, size: 16, duration: 26, delay: -8, driftX: -14, blur: 1.1, tone: 'cyan' },
  { id: 27, kind: 'check', left: 81, size: 13, duration: 23, delay: -19, driftX: 10, blur: 0.6, tone: 'amber' },
  { id: 28, kind: 'eye', left: 84, size: 15, duration: 27, delay: -5, driftX: -12, blur: 0.8, tone: 'blue' },
  { id: 29, kind: 'key', left: 87, size: 14, duration: 20, delay: -14, driftX: 16, blur: 1.0, tone: 'cyan' },
  { id: 30, kind: 'lock', left: 90, size: 16, duration: 24, delay: -11, driftX: -14, blur: 0.5, tone: 'amber' },
  { id: 31, kind: 'shield', left: 93, size: 15, duration: 28, delay: -22, driftX: 12, blur: 0.9, tone: 'blue' },
  { id: 32, kind: 'sparkles', left: 96, size: 14, duration: 22, delay: -6, driftX: -10, blur: 0.7, tone: 'cyan' },
  { id: 33, kind: 'fingerprint', left: 25, size: 15, duration: 26, delay: -17, driftX: 14, blur: 1.0, tone: 'blue' },
  { id: 34, kind: 'bot', left: 74, size: 15, duration: 25, delay: -23, driftX: -12, blur: 0.8, tone: 'amber' },
];

const getToneClass = (tone: FloatingIconItem['tone']) => {
  if (tone === 'amber') {
    return 'text-blue-500/25 dark:text-amber-400/25';
  }
  if (tone === 'cyan') {
    return 'text-cyan-600/25 dark:text-cyan-400/25';
  }
  return 'text-blue-600/22 dark:text-sky-400/22';
};

const renderIcon = (item: FloatingIconItem) => {
  const props = {
    size: item.size,
    strokeWidth: 1.6,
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
    case 'wifi':
      return <Wifi {...props} />;
    case 'eye':
      return <Eye {...props} />;
    case 'bot':
      return <Bot {...props} />;
  }
};

/**
 * 34 icon bảo mật nhỏ li ti mờ (kèm độ blur mềm tạo chiều sâu) bay chậm liên tục từ dưới lên trên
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
              filter: `blur(${item.blur}px)`,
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
