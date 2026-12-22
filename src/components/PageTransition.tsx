import React, { startTransition, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface PageTransitionProps {
  /** Key định danh trang hiện tại (ví dụ: activeTab). Hiệu ứng chỉ chạy khi giá trị này thay đổi. */
  pageKey: string;
  children: React.ReactNode;
}

interface CurtainStar {
  id: number;
  shape: 'star4' | 'star5';
  top: number;   // %
  left: number;  // %
  size: number;  // px (lớn / vừa / nhỏ)
  color: string;
  delay: number; // ms
}

/**
 * 14 ngôi sao to – vừa – nhỏ bố trí thoáng mắt trên 4 dải màu Trắng → Xanh biển
 * (Màu sao tự tương phản rõ với từng dải nền bên dưới)
 */
const BASIC_CURTAIN_STARS: CurtainStar[] = [
  // Dải 1 (Trắng xanh nhạt #F0F9FF) → sao xanh biển nổi bật
  { id: 1, shape: 'star4', top: 20, left: 10, size: 42, color: '#2563EB', delay: 40 },
  { id: 2, shape: 'star5', top: 64, left: 16, size: 18, color: '#38BDF8', delay: 140 },
  { id: 3, shape: 'star4', top: 82, left: 8, size: 13, color: '#3B82F6', delay: 200 },

  // Dải 2 (Xanh trời #93C5FD) → sao trắng & xanh đậm
  { id: 4, shape: 'star4', top: 15, left: 36, size: 22, color: '#FFFFFF', delay: 80 },
  { id: 5, shape: 'star4', top: 48, left: 32, size: 46, color: '#FFFFFF', delay: 110 },
  { id: 6, shape: 'star5', top: 76, left: 41, size: 15, color: '#1D4ED8', delay: 180 },
  { id: 7, shape: 'star4', top: 32, left: 44, size: 12, color: '#EFF6FF', delay: 220 },

  // Dải 3 (Xanh biển sáng #3B82F6) → sao trắng tinh khiết
  { id: 8, shape: 'star4', top: 24, left: 62, size: 44, color: '#FFFFFF', delay: 60 },
  { id: 9, shape: 'star5', top: 58, left: 57, size: 20, color: '#E0F2FE', delay: 150 },
  { id: 10, shape: 'star4', top: 84, left: 66, size: 26, color: '#FFFFFF', delay: 190 },
  { id: 11, shape: 'star4', top: 42, left: 70, size: 12, color: '#BAE6FD', delay: 240 },

  // Dải 4 (Xanh biển đậm #1D4ED8) → sao trắng & xanh băng sáng
  { id: 12, shape: 'star4', top: 18, left: 86, size: 26, color: '#BAE6FD', delay: 90 },
  { id: 13, shape: 'star4', top: 52, left: 84, size: 48, color: '#FFFFFF', delay: 120 },
  { id: 14, shape: 'star5', top: 78, left: 91, size: 16, color: '#93C5FD', delay: 210 },
];

const renderStar = (shape: 'star4' | 'star5', size: number, color: string) => {
  if (shape === 'star4') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 1.5 C13 8 16 11 22.5 12 C16 13 13 16 12 22.5 C11 16 8 13 1.5 12 C8 11 11 8 12 1.5 Z"
          fill={color}
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2 L14.8 8.6 L22 9.2 L16.5 13.9 L18.2 21 L12 17.2 L5.8 21 L7.5 13.9 L2 9.2 L9.2 8.6 Z"
        fill={color}
      />
    </svg>
  );
};

/**
 * TrustNet AI — BASIC 4-BAND OCEAN BLUE & WHITE WIPE TRANSITION
 * - 4 dải màu phẳng chuyển sắc Trắng → Xanh trời → Xanh biển → Xanh đậm lướt êm ngang toàn màn hình
 * - Kết hợp các ngôi sao to/vừa/nhỏ dịu mắt, không rối, tốc độ mượt vừa phải (~1020ms)
 * - Đổi nội dung trang ngay lúc màn che kín 100%, không nháy màn hình
 * - Tôn trọng prefers-reduced-motion và sử dụng pointer-events: none
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ pageKey, children }) => {
  const [displayedKey, setDisplayedKey] = useState<string>(pageKey);
  const [sweepId, setSweepId] = useState<number>(0);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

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

    // Đổi trang & cuộn lên đầu trang bằng startTransition đúng lúc 4 dải màu vừa phủ kín màn hình (300ms)
    // Không chặn GPU animation của tấm màn, giúp khi màn lướt qua bên phải trang mới đã sẵn sàng mượt mà
    const swapTimer = window.setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      startTransition(() => {
        setDisplayedKey(pageKey);
      });
    }, 300);

    // Dọn dẹp lớp chuyển cảnh ngay khi lướt hết qua mép phải (880ms)
    const endTimer = window.setTimeout(() => {
      setIsSweeping(false);
    }, 880);

    return () => {
      window.clearTimeout(swapTimer);
      window.clearTimeout(endTimer);
    };
  }, [pageKey, displayedKey]);

  const wipeOverlay =
    isSweeping && typeof document !== 'undefined'
      ? createPortal(
          <div
            key={`basic-wipe-${sweepId}`}
            aria-hidden="true"
            className="fixed inset-0 w-screen h-screen pointer-events-none z-[9990] overflow-hidden"
          >
            {/* Tấm nền 4 dải màu phẳng Trắng → Xanh biển lướt êm toàn màn hình */}
            <div className="basic-ocean-curtain">
              <div className="basic-ocean-band" style={{ backgroundColor: '#F0F9FF' }} />
              <div className="basic-ocean-band" style={{ backgroundColor: '#93C5FD' }} />
              <div className="basic-ocean-band" style={{ backgroundColor: '#3B82F6' }} />
              <div className="basic-ocean-band" style={{ backgroundColor: '#1D4ED8' }} />

              {/* Các ngôi sao to – vừa – nhỏ lấp lánh nhẹ nhàng */}
              {BASIC_CURTAIN_STARS.map((star) => (
                <div
                  key={star.id}
                  className="basic-curtain-star"
                  style={{
                    top: `${star.top}%`,
                    left: `${star.left}%`,
                    animationDelay: `${star.delay}ms`,
                  }}
                >
                  {renderStar(star.shape, star.size, star.color)}
                </div>
              ))}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {wipeOverlay}

      <div key={displayedKey} className="cyber-page-enter">
        {pageKey === displayedKey ? children : frozenChildrenRef.current}
      </div>
    </>
  );
};
