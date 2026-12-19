import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface PageTransitionProps {
  /** Key định danh trang hiện tại (ví dụ: activeTab). Hiệu ứng chỉ chạy khi giá trị này thay đổi. */
  pageKey: string;
  children: React.ReactNode;
}

type StarShape = 'star4' | 'star5' | 'diamond' | 'mote';

interface StarlightParticle {
  id: number;
  shape: StarShape;
  top: number;        // % theo chiều dọc toàn màn hình
  size: number;       // px
  delay: number;      // ms
  duration: number;   // ms
  driftY: number;     // px (bay chéo nhẹ lên/xuống)
  fill: string;       // màu lõi đậm rõ nét
  stroke: string;     // viền tương phản
  glow: string;       // màu hào quang phát sáng
  trailLength: number; // px (độ dài vệt sáng phía sau)
  heroFlash?: boolean;
}

/**
 * 26 hạt ánh sáng sắc nét, độ tương phản cao (rõ ràng trên cả nền sáng Light Mode lẫn Dark Mode)
 * Bảng màu đậm chất Digital Magic: Electric Blue (#2563EB / #1D4ED8), Cyan (#00D8FF), Sky (#0284C7), White (#FFFFFF)
 */
const STARLIGHT_STREAM: StarlightParticle[] = [
  // 4 Ngôi sao 4 cánh lớn bùng sáng (Hero Flash Stars)
  { id: 1, shape: 'star4', top: 15, size: 38, delay: 10, duration: 680, driftY: -26, fill: '#00E5FF', stroke: '#1D4ED8', glow: '#2563EB', trailLength: 165, heroFlash: true },
  { id: 2, shape: 'star4', top: 42, size: 44, delay: 45, duration: 710, driftY: 20, fill: '#2563EB', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 195, heroFlash: true },
  { id: 3, shape: 'star4', top: 68, size: 36, delay: 80, duration: 690, driftY: -22, fill: '#00D8FF', stroke: '#1E40AF', glow: '#0284C7', trailLength: 155, heroFlash: true },
  { id: 4, shape: 'star4', top: 88, size: 32, delay: 115, duration: 660, driftY: 16, fill: '#1D4ED8', stroke: '#00E5FF', glow: '#2563EB', trailLength: 140, heroFlash: true },

  // Ngôi sao 4 cánh cỡ vừa
  { id: 5, shape: 'star4', top: 7, size: 22, delay: 30, duration: 620, driftY: 16, fill: '#2563EB', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 115 },
  { id: 6, shape: 'star4', top: 28, size: 26, delay: 0, duration: 640, driftY: -14, fill: '#00E5FF', stroke: '#1D4ED8', glow: '#2563EB', trailLength: 130 },
  { id: 7, shape: 'star4', top: 55, size: 24, delay: 65, duration: 630, driftY: 24, fill: '#0284C7', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 120 },
  { id: 8, shape: 'star4', top: 78, size: 22, delay: 100, duration: 610, driftY: -18, fill: '#2563EB', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 110 },

  // Ngôi sao 5 cánh xoay lấp lánh
  { id: 9, shape: 'star5', top: 21, size: 22, delay: 55, duration: 660, driftY: 22, fill: '#00E5FF', stroke: '#1D4ED8', glow: '#2563EB', trailLength: 105 },
  { id: 10, shape: 'star5', top: 50, size: 24, delay: 20, duration: 650, driftY: -26, fill: '#2563EB', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 115 },
  { id: 11, shape: 'star5', top: 82, size: 20, delay: 95, duration: 640, driftY: 14, fill: '#0284C7', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 96 },

  // Hình thoi phát sáng (Diamond Sparkle) sắc nét
  { id: 12, shape: 'diamond', top: 12, size: 20, delay: 75, duration: 600, driftY: -12, fill: '#00E5FF', stroke: '#1D4ED8', glow: '#2563EB', trailLength: 125 },
  { id: 13, shape: 'diamond', top: 34, size: 24, delay: 25, duration: 630, driftY: 26, fill: '#1D4ED8', stroke: '#00E5FF', glow: '#2563EB', trailLength: 140 },
  { id: 14, shape: 'diamond', top: 47, size: 19, delay: 110, duration: 590, driftY: -18, fill: '#00D8FF', stroke: '#FFFFFF', glow: '#0284C7', trailLength: 110 },
  { id: 15, shape: 'diamond', top: 62, size: 23, delay: 40, duration: 640, driftY: -22, fill: '#2563EB', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 135 },
  { id: 16, shape: 'diamond', top: 73, size: 18, delay: 125, duration: 580, driftY: 18, fill: '#00E5FF', stroke: '#1E40AF', glow: '#2563EB', trailLength: 105 },
  { id: 17, shape: 'diamond', top: 93, size: 18, delay: 60, duration: 600, driftY: -12, fill: '#2563EB', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 100 },

  // Hạt sáng stardust tạo chiều sâu
  { id: 18, shape: 'mote', top: 5, size: 7, delay: 15, duration: 560, driftY: 14, fill: '#2563EB', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 60 },
  { id: 19, shape: 'mote', top: 19, size: 6, delay: 90, duration: 550, driftY: -20, fill: '#00E5FF', stroke: '#1D4ED8', glow: '#2563EB', trailLength: 55 },
  { id: 20, shape: 'mote', top: 31, size: 8, delay: 50, duration: 590, driftY: 16, fill: '#0284C7', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 68 },
  { id: 21, shape: 'mote', top: 39, size: 6, delay: 130, duration: 540, driftY: -14, fill: '#1D4ED8', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 52 },
  { id: 22, shape: 'mote', top: 58, size: 7, delay: 8, duration: 580, driftY: 22, fill: '#00E5FF', stroke: '#1D4ED8', glow: '#2563EB', trailLength: 64 },
  { id: 23, shape: 'mote', top: 66, size: 6, delay: 115, duration: 570, driftY: -16, fill: '#2563EB', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 56 },
  { id: 24, shape: 'mote', top: 76, size: 7, delay: 38, duration: 600, driftY: 18, fill: '#00D8FF', stroke: '#1E40AF', glow: '#2563EB', trailLength: 62 },
  { id: 25, shape: 'mote', top: 86, size: 6, delay: 85, duration: 560, driftY: -14, fill: '#2563EB', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 54 },
  { id: 26, shape: 'mote', top: 96, size: 7, delay: 105, duration: 580, driftY: 10, fill: '#00E5FF', stroke: '#1D4ED8', glow: '#2563EB', trailLength: 58 },
];

const renderStarSvg = (shape: StarShape, size: number, fill: string, stroke: string, glow: string) => {
  if (shape === 'star4') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 1 C13 7.8 16.2 11 23 12 C16.2 13 13 16.2 12 23 C11 16.2 7.8 13 1 12 C7.8 11 11 7.8 12 1 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.35"
        />
        <circle cx="12" cy="12" r="2.8" fill="#FFFFFF" />
      </svg>
    );
  }

  if (shape === 'star5') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 1.8 L14.9 8.5 L22.2 9.1 L16.6 13.9 L18.3 21.2 L12 17.3 L5.7 21.2 L7.4 13.9 L1.8 9.1 L9.1 8.5 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (shape === 'diamond') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 1.5 L20 12 L12 22.5 L4 12 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M12 6 L16 12 L12 18 L8 12 Z" fill="#FFFFFF" fillOpacity="0.9" />
      </svg>
    );
  }

  // Bright Stardust Mote
  return (
    <span
      className="block rounded-full shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: fill,
        border: `1.5px solid ${stroke}`,
        boxShadow: `0 0 ${size * 2.4}px ${glow}, 0 0 ${size * 1.2}px #FFFFFF`
      }}
    />
  );
};

/**
 * TrustNet AI — FULL-VIEWPORT STARLIGHT SWEEP TRANSITION
 * - Render trực tiếp qua React Portal lên document.body (fixed inset-0 z-[9990])
 *   để luồng ngôi sao và dải ánh sáng lướt TRỌN TOÀN MÀN HÌNH (qua cả Sidebar, Navbar & Nội dung).
 * - Sắc độ đậm nét, tương phản rõ rệt trên cả Light Mode và Dark Mode.
 * - Chỉ chạy khi đổi trang (pageKey thay đổi), tự dọn dẹp hoàn toàn sau 820ms.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ pageKey, children }) => {
  const prevKeyRef = useRef<string>(pageKey);
  const [sweepId, setSweepId] = useState<number>(0);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  useEffect(() => {
    if (prevKeyRef.current === pageKey) {
      return;
    }
    prevKeyRef.current = pageKey;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return;
    }

    setSweepId((id) => id + 1);
    setIsSweeping(true);

    const timer = window.setTimeout(() => {
      setIsSweeping(false);
    }, 840);

    return () => window.clearTimeout(timer);
  }, [pageKey]);

  const starlightOverlay =
    isSweeping && typeof document !== 'undefined'
      ? createPortal(
          <div
            key={`starlight-${sweepId}`}
            aria-hidden="true"
            className="fixed inset-0 w-screen h-screen pointer-events-none z-[9990] overflow-hidden"
          >
            {/* Thanh scan ánh sáng đậm nét trên mép trên toàn màn hình */}
            <div className="cyber-top-scan-bar" />

            {/* Dải ánh sáng năng lượng chính quét trọn toàn màn hình từ trái sang phải */}
            <div className="starlight-ribbon" />

            {/* Vệt tia laser phụ tạo chiều sâu chuyển động */}
            <div className="starlight-ribbon-secondary" />

            {/* Luồng 26 ngôi sao 4 cánh, 5 cánh, hình thoi & hạt stardust bay trọn màn hình */}
            {STARLIGHT_STREAM.map((p) => (
              <div
                key={p.id}
                className={`starlight-particle ${p.heroFlash ? 'starlight-particle-hero' : ''}`}
                style={
                  {
                    top: `${p.top}%`,
                    animationDelay: `${p.delay}ms`,
                    animationDuration: `${p.duration}ms`,
                    '--drift-y': `${p.driftY}px`,
                  } as React.CSSProperties
                }
              >
                {/* Vệt sáng đuôi (Glow Trail) đậm nét chạy phía sau mỗi ngôi sao */}
                <span
                  className="starlight-trail"
                  style={{
                    width: `${p.trailLength}px`,
                    height: p.shape === 'mote' ? '2.5px' : p.heroFlash ? '4.5px' : '3.5px',
                    background: `linear-gradient(90deg, transparent 0%, ${p.glow}66 38%, ${p.fill} 82%, #FFFFFF 100%)`,
                    boxShadow: `0 0 10px ${p.glow}, 0 0 4px ${p.fill}`,
                  }}
                />
                {/* Hình ngôi sao / hình thoi phát sáng sắc nét */}
                <span
                  className={`starlight-core ${p.shape === 'star5' ? 'starlight-spin' : ''}`}
                  style={{
                    filter: `drop-shadow(0 0 ${p.heroFlash ? 12 : 7}px ${p.glow}) drop-shadow(0 0 4px ${p.fill})`,
                  }}
                >
                  {renderStarSvg(p.shape, p.size, p.fill, p.stroke, p.glow)}
                </span>
              </div>
            ))}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {starlightOverlay}

      {/* Nội dung trang mới: Slide-In rõ nét + Scale nhẹ + Stagger các khối con */}
      <div key={pageKey} className="cyber-page-enter cyber-page-stagger">
        {children}
      </div>
    </>
  );
};
