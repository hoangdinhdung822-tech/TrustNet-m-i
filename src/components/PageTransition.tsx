import React, { useEffect, useRef, useState } from 'react';

interface PageTransitionProps {
  /** Key định danh trang hiện tại (ví dụ: activeTab). Hiệu ứng chỉ chạy khi giá trị này thay đổi. */
  pageKey: string;
  children: React.ReactNode;
}

type StarShape = 'star4' | 'star5' | 'diamond' | 'mote';

interface StarlightParticle {
  id: number;
  shape: StarShape;
  top: number;       // % theo chiều dọc màn hình
  size: number;      // px
  delay: number;     // ms
  duration: number;  // ms
  driftY: number;    // px (bay chéo nhẹ lên/xuống)
  color: string;
  trailLength: number; // px (độ dài vệt sáng phía sau)
  heroFlash?: boolean; // Ngôi sao lớn bùng sáng rồi thu nhỏ biến mất
}

/**
 * Bộ 22 hạt ánh sáng được bố trí cân bằng về mật độ, kích thước và độ sâu
 * Bảng màu Digital Magic: Cyan (#00E5FF), Electric Blue (#2563EB), Light Blue (#93C5FD), White (#FFFFFF)
 */
const STARLIGHT_STREAM: StarlightParticle[] = [
  // 3 Ngôi sao 4 cánh lớn bùng sáng (Hero Flash Stars)
  { id: 1, shape: 'star4', top: 18, size: 26, delay: 15, duration: 600, driftY: -22, color: '#00E5FF', trailLength: 110, heroFlash: true },
  { id: 2, shape: 'star4', top: 48, size: 30, delay: 55, duration: 620, driftY: 16, color: '#FFFFFF', trailLength: 130, heroFlash: true },
  { id: 3, shape: 'star4', top: 76, size: 24, delay: 95, duration: 590, driftY: -18, color: '#93C5FD', trailLength: 100, heroFlash: true },

  // Ngôi sao 4 cánh cỡ vừa
  { id: 4, shape: 'star4', top: 10, size: 16, delay: 40, duration: 540, driftY: 14, color: '#93C5FD', trailLength: 75 },
  { id: 5, shape: 'star4', top: 34, size: 18, delay: 0, duration: 560, driftY: -12, color: '#00E5FF', trailLength: 88 },
  { id: 6, shape: 'star4', top: 62, size: 17, delay: 80, duration: 550, driftY: 20, color: '#2563EB', trailLength: 82 },
  { id: 7, shape: 'star4', top: 88, size: 15, delay: 120, duration: 530, driftY: -15, color: '#00E5FF', trailLength: 70 },

  // Ngôi sao 5 cánh xoay nhẹ
  { id: 8, shape: 'star5', top: 24, size: 15, delay: 70, duration: 580, driftY: 18, color: '#FFFFFF', trailLength: 64 },
  { id: 9, shape: 'star5', top: 55, size: 16, delay: 25, duration: 570, driftY: -24, color: '#93C5FD', trailLength: 72 },
  { id: 10, shape: 'star5', top: 82, size: 14, delay: 110, duration: 560, driftY: 12, color: '#00E5FF', trailLength: 60 },

  // Hình thoi phát sáng (Diamond Sparkle)
  { id: 11, shape: 'diamond', top: 14, size: 14, delay: 90, duration: 520, driftY: -10, color: '#00E5FF', trailLength: 78 },
  { id: 12, shape: 'diamond', top: 30, size: 18, delay: 35, duration: 550, driftY: 22, color: '#2563EB', trailLength: 92 },
  { id: 13, shape: 'diamond', top: 44, size: 13, delay: 130, duration: 500, driftY: -16, color: '#FFFFFF', trailLength: 68 },
  { id: 14, shape: 'diamond', top: 68, size: 17, delay: 45, duration: 560, driftY: -20, color: '#00E5FF', trailLength: 86 },
  { id: 15, shape: 'diamond', top: 91, size: 12, delay: 65, duration: 510, driftY: 10, color: '#93C5FD', trailLength: 62 },

  // Hạt sáng li ti tạo chiều sâu (Stardust Micro-Motes)
  { id: 16, shape: 'mote', top: 8, size: 5, delay: 20, duration: 480, driftY: 12, color: '#FFFFFF', trailLength: 36 },
  { id: 17, shape: 'mote', top: 27, size: 4, delay: 105, duration: 470, driftY: -18, color: '#00E5FF', trailLength: 32 },
  { id: 18, shape: 'mote', top: 40, size: 6, delay: 60, duration: 510, driftY: 15, color: '#93C5FD', trailLength: 42 },
  { id: 19, shape: 'mote', top: 52, size: 4, delay: 140, duration: 460, driftY: -12, color: '#FFFFFF', trailLength: 30 },
  { id: 20, shape: 'mote', top: 64, size: 5, delay: 10, duration: 500, driftY: 20, color: '#00E5FF', trailLength: 38 },
  { id: 21, shape: 'mote', top: 74, size: 4, delay: 125, duration: 490, driftY: -14, color: '#2563EB', trailLength: 34 },
  { id: 22, shape: 'mote', top: 85, size: 5, delay: 50, duration: 520, driftY: 16, color: '#FFFFFF', trailLength: 36 },
];

const renderStarSvg = (shape: StarShape, size: number, color: string) => {
  if (shape === 'star4') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 1.5 C12.9 7.8 16.2 11.1 22.5 12 C16.2 12.9 12.9 16.2 12 22.5 C11.1 16.2 7.8 12.9 1.5 12 C7.8 11.1 11.1 7.8 12 1.5 Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.1"
        />
        <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (shape === 'star5') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 2 L14.7 8.6 L21.8 9.2 L16.4 13.9 L18 21 L12 17.3 L6 21 L7.6 13.9 L2.2 9.2 L9.3 8.6 Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (shape === 'diamond') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 2 L19.5 12 L12 22 L4.5 12 Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M12 6.5 L15.5 12 L12 17.5 L8.5 12 Z" fill="#FFFFFF" fillOpacity="0.85" />
      </svg>
    );
  }

  // Micro stardust mote
  return (
    <span
      className="block rounded-full shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: color,
        boxShadow: `0 0 ${size * 2.2}px ${color}, 0 0 ${size}px #FFFFFF`
      }}
    />
  );
};

/**
 * TrustNet AI — STARLIGHT SWEEP TRANSITION
 * - Khi chuyển trang: luồng ngôi sao 4 cánh, 5 cánh, hình thoi phát sáng & hạt stardust
 *   kèm vệt sáng (Glow Trail) và dải sáng mỏng bay lướt từ trái sang phải (500–700ms).
 * - Trang mới xuất hiện bằng hiệu ứng Slide-In rõ nét kết hợp Scale nhẹ và Stagger các khối con.
 * - Chỉ chạy khi đổi trang (pageKey thay đổi), tự dọn dẹp hoàn toàn sau 700ms.
 * - Tôn trọng prefers-reduced-motion và sử dụng pointer-events: none.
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
    }, 720);

    return () => window.clearTimeout(timer);
  }, [pageKey]);

  return (
    <>
      {/* Lớp hiệu ứng Starlight Sweep (chỉ tồn tại trong ~700ms khi chuyển trang) */}
      {isSweeping && (
        <div
          key={`starlight-${sweepId}`}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[60] overflow-hidden"
        >
          {/* Thanh scan ánh sáng 2.5px trên đỉnh */}
          <div className="cyber-top-scan-bar" />

          {/* Vệt sáng mảnh năng lượng công nghệ lướt theo dòng sao */}
          <div className="starlight-ribbon" />

          {/* Luồng ngôi sao 4 cánh, 5 cánh, hình thoi & hạt sáng bay từ trái sang phải */}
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
              {/* Vệt sáng đuôi (Glow Trail) chạy phía sau ngôi sao */}
              <span
                className="starlight-trail"
                style={{
                  width: `${p.trailLength}px`,
                  height: p.shape === 'mote' ? '1.5px' : '2.5px',
                  background: `linear-gradient(90deg, transparent 0%, ${p.color}55 55%, ${p.color} 90%, #FFFFFF 100%)`,
                  boxShadow: `0 0 8px ${p.color}`,
                }}
              />
              {/* Hình ngôi sao / hình thoi phát sáng */}
              <span
                className={`starlight-core ${p.shape === 'star5' ? 'starlight-spin' : ''}`}
                style={{
                  filter: `drop-shadow(0 0 ${p.heroFlash ? 10 : 6}px ${p.color}) drop-shadow(0 0 3px #FFFFFF)`,
                }}
              >
                {renderStarSvg(p.shape, p.size, p.color)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Nội dung trang mới: Slide-In rõ nét + Scale nhẹ + Stagger các khối con */}
      <div key={pageKey} className="cyber-page-enter cyber-page-stagger">
        {children}
      </div>
    </>
  );
};
