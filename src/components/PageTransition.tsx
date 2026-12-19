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
  top: number;        // % chiều dọc
  left: number;       // % vị trí trên tấm màn chuyển cảnh
  size: number;       // px
  delay: number;      // ms
  driftY: number;     // px
  fill: string;
  stroke: string;
  glow: string;
  trailLength: number;
  heroFlash?: boolean;
}

/**
 * 28 ngôi sao 4 cánh, 5 cánh, hình thoi phát sáng & hạt stardust
 * rải đều trên toàn bộ tấm nền Starlight Backdrop chuyển cảnh
 */
const CURTAIN_STARS: StarlightParticle[] = [
  // 4 Ngôi sao 4 cánh Hero phát sáng mạnh
  { id: 1, shape: 'star4', top: 16, left: 26, size: 44, delay: 0, driftY: -18, fill: '#FFFFFF', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 160, heroFlash: true },
  { id: 2, shape: 'star4', top: 44, left: 54, size: 52, delay: 40, driftY: 16, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#FFFFFF', trailLength: 190, heroFlash: true },
  { id: 3, shape: 'star4', top: 70, left: 36, size: 42, delay: 70, driftY: -20, fill: '#FFFFFF', stroke: '#93C5FD', glow: '#00E5FF', trailLength: 150, heroFlash: true },
  { id: 4, shape: 'star4', top: 84, left: 68, size: 38, delay: 90, driftY: 14, fill: '#93C5FD', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 140, heroFlash: true },

  // Ngôi sao 4 cánh cỡ vừa
  { id: 5, shape: 'star4', top: 8, left: 48, size: 24, delay: 20, driftY: 12, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 110 },
  { id: 6, shape: 'star4', top: 28, left: 72, size: 28, delay: 50, driftY: -14, fill: '#FFFFFF', stroke: '#00E5FF', glow: '#93C5FD', trailLength: 125 },
  { id: 7, shape: 'star4', top: 56, left: 20, size: 26, delay: 30, driftY: 18, fill: '#93C5FD', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 115 },
  { id: 8, shape: 'star4', top: 78, left: 16, size: 22, delay: 80, driftY: -12, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 100 },

  // Ngôi sao 5 cánh xoay lấp lánh
  { id: 9, shape: 'star5', top: 22, left: 14, size: 24, delay: 35, driftY: 16, fill: '#FFFFFF', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 95 },
  { id: 10, shape: 'star5', top: 50, left: 78, size: 26, delay: 15, driftY: -20, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#FFFFFF', trailLength: 110 },
  { id: 11, shape: 'star5', top: 88, left: 46, size: 22, delay: 65, driftY: 12, fill: '#93C5FD', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 90 },

  // Hình thoi phát sáng (Diamond Sparkle)
  { id: 12, shape: 'diamond', top: 12, left: 66, size: 22, delay: 55, driftY: -10, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 120 },
  { id: 13, shape: 'diamond', top: 34, left: 38, size: 26, delay: 25, driftY: 20, fill: '#FFFFFF', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 135 },
  { id: 14, shape: 'diamond', top: 48, left: 30, size: 20, delay: 85, driftY: -14, fill: '#93C5FD', stroke: '#FFFFFF', glow: '#FFFFFF', trailLength: 105 },
  { id: 15, shape: 'diamond', top: 62, left: 62, size: 25, delay: 45, driftY: -18, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 130 },
  { id: 16, shape: 'diamond', top: 74, left: 82, size: 20, delay: 95, driftY: 16, fill: '#FFFFFF', stroke: '#93C5FD', glow: '#00E5FF', trailLength: 100 },
  { id: 17, shape: 'diamond', top: 92, left: 26, size: 19, delay: 50, driftY: -10, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#93C5FD', trailLength: 95 },

  // Hạt stardust li ti tạo chiều sâu ngân hà công nghệ
  { id: 18, shape: 'mote', top: 6, left: 20, size: 6, delay: 10, driftY: 10, fill: '#FFFFFF', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 52 },
  { id: 19, shape: 'mote', top: 18, left: 84, size: 7, delay: 70, driftY: -14, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 58 },
  { id: 20, shape: 'mote', top: 30, left: 56, size: 8, delay: 40, driftY: 12, fill: '#FFFFFF', stroke: '#93C5FD', glow: '#FFFFFF', trailLength: 64 },
  { id: 21, shape: 'mote', top: 38, left: 12, size: 6, delay: 95, driftY: -12, fill: '#93C5FD', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 48 },
  { id: 22, shape: 'mote', top: 54, left: 44, size: 7, delay: 15, driftY: 16, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 60 },
  { id: 23, shape: 'mote', top: 64, left: 86, size: 6, delay: 80, driftY: -12, fill: '#FFFFFF', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 50 },
  { id: 24, shape: 'mote', top: 76, left: 52, size: 7, delay: 30, driftY: 14, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#FFFFFF', trailLength: 56 },
  { id: 25, shape: 'mote', top: 82, left: 32, size: 5, delay: 60, driftY: -10, fill: '#FFFFFF', stroke: '#93C5FD', glow: '#00E5FF', trailLength: 46 },
  { id: 26, shape: 'mote', top: 90, left: 76, size: 7, delay: 75, driftY: 8, fill: '#93C5FD', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 54 },
  { id: 27, shape: 'mote', top: 42, left: 88, size: 6, delay: 25, driftY: -16, fill: '#FFFFFF', stroke: '#00E5FF', glow: '#00E5FF', trailLength: 52 },
  { id: 28, shape: 'mote', top: 68, left: 10, size: 6, delay: 55, driftY: 12, fill: '#00E5FF', stroke: '#FFFFFF', glow: '#00E5FF', trailLength: 50 },
];

const renderStarSvg = (shape: StarShape, size: number, fill: string, stroke: string, glow: string) => {
  if (shape === 'star4') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path
          d="M12 1 C13 7.8 16.2 11 23 12 C16.2 13 13 16.2 12 23 C11 16.2 7.8 13 1 12 C7.8 11 11 7.8 12 1 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.2"
        />
        <circle cx="12" cy="12" r="2.6" fill="#FFFFFF" />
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
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="1.8" fill="#FFFFFF" />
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
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M12 6 L16 12 L12 18 L8 12 Z" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
    );
  }

  return (
    <span
      className="block rounded-full shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: fill,
        border: `1.5px solid ${stroke}`,
        boxShadow: `0 0 ${size * 2.5}px ${glow}, 0 0 ${size}px #FFFFFF`
      }}
    />
  );
};

/**
 * TrustNet AI — FULL-SCREEN STARLIGHT CURTAIN WIPE TRANSITION
 * - Một tấm background công nghệ phát sáng (full màn hình) mang theo các ngôi sao 4 cánh,
 *   5 cánh, hình thoi & vệt sáng quét phủ kín 100% màn hình từ trái sang phải (~680ms).
 * - Nội dung trang mới được đổi mượt ngay khoảnh khắc màn sáng che kín màn hình (không giật, không nháy).
 * - Khi tấm nền lướt qua bên phải, trang mới xuất hiện rõ nét bằng Slide-In + Scale nhẹ + Stagger.
 * - Khi thao tác bên trong cùng một trang, render live `children` trực tiếp (0 độ trễ, không phát lại hiệu ứng).
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ pageKey, children }) => {
  const [displayedKey, setDisplayedKey] = useState<string>(pageKey);
  const [sweepId, setSweepId] = useState<number>(0);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  // Giữ snapshot nội dung trang cũ trong 250ms đầu khi tấm màn đang quét vào che kín màn hình
  const frozenChildrenRef = useRef<React.ReactNode>(children);

  if (pageKey === displayedKey) {
    frozenChildrenRef.current = children;
  }

  useEffect(() => {
    if (pageKey === displayedKey) {
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayedKey(pageKey);
      return;
    }

    setSweepId((id) => id + 1);
    setIsSweeping(true);

    // Đổi sang trang mới đúng khoảnh khắc tấm màn Starlight che phủ 100% màn hình
    const swapTimer = window.setTimeout(() => {
      setDisplayedKey(pageKey);
    }, 250);

    // Dọn dẹp hoàn toàn lớp chuyển cảnh sau khi quét xong ra khỏi mép phải
    const endTimer = window.setTimeout(() => {
      setIsSweeping(false);
    }, 720);

    return () => {
      window.clearTimeout(swapTimer);
      window.clearTimeout(endTimer);
    };
  }, [pageKey, displayedKey]);

  const starlightCurtain =
    isSweeping && typeof document !== 'undefined'
      ? createPortal(
          <div
            key={`curtain-${sweepId}`}
            aria-hidden="true"
            className="fixed inset-0 w-screen h-screen pointer-events-none z-[9990] overflow-hidden"
          >
            {/* Thanh ánh sáng scan trên đỉnh toàn màn hình */}
            <div className="cyber-top-scan-bar" />

            {/* Tấm Background Starlight che phủ toàn màn hình quét từ trái sang phải */}
            <div className="starlight-curtain-backdrop">
              {/* Lưới công nghệ mờ tinh tế trên nền tấm màn */}
              <div className="starlight-curtain-grid" />

              {/* Dải hào quang trung tâm */}
              <div className="starlight-curtain-glow" />

              {/* Biểu tượng Khiên công nghệ TrustNet lóe sáng tinh tế ở tâm tấm màn */}
              <div className="starlight-curtain-emblem">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                  <path
                    d="M32 6 L54 14 V31 C54 45 44.5 54 32 59 C19.5 54 10 45 10 31 V14 L32 6 Z"
                    fill="rgba(0, 229, 255, 0.16)"
                    stroke="#00E5FF"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M23 32.5 L29.5 39 L42 25"
                    stroke="#FFFFFF"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* 28 Ngôi sao 4 cánh, 5 cánh, hình thoi phát sáng & hạt stardust bay cùng tấm màn */}
              {CURTAIN_STARS.map((p) => (
                <div
                  key={p.id}
                  className={`starlight-curtain-star ${p.heroFlash ? 'starlight-curtain-star-hero' : ''}`}
                  style={
                    {
                      top: `${p.top}%`,
                      left: `${p.left}%`,
                      animationDelay: `${p.delay}ms`,
                      '--drift-y': `${p.driftY}px`,
                    } as React.CSSProperties
                  }
                >
                  <span
                    className="starlight-trail"
                    style={{
                      width: `${p.trailLength}px`,
                      height: p.shape === 'mote' ? '2px' : p.heroFlash ? '4px' : '3px',
                      background: `linear-gradient(90deg, transparent 0%, ${p.glow}66 42%, ${p.fill} 85%, #FFFFFF 100%)`,
                      boxShadow: `0 0 10px ${p.glow}`,
                    }}
                  />
                  <span
                    className={`starlight-core ${p.shape === 'star5' ? 'starlight-spin' : ''}`}
                    style={{
                      filter: `drop-shadow(0 0 ${p.heroFlash ? 14 : 8}px ${p.glow}) drop-shadow(0 0 4px #FFFFFF)`,
                    }}
                  >
                    {renderStarSvg(p.shape, p.size, p.fill, p.stroke, p.glow)}
                  </span>
                </div>
              ))}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {starlightCurtain}

      {/* Khi đang giữ trang cũ trong 250ms đầu thì hiển thị snapshot cũ; khi đã swap thì render live children */}
      <div key={displayedKey} className="cyber-page-enter cyber-page-stagger">
        {pageKey === displayedKey ? children : frozenChildrenRef.current}
      </div>
    </>
  );
};
